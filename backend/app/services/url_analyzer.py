import re
from dataclasses import dataclass
from ipaddress import ip_address
from urllib.parse import SplitResult, urlsplit, urlunsplit


class InvalidURL(ValueError):
    pass


@dataclass(frozen=True)
class AnalyzedURL:
    original_url: str
    normalized_url: str
    features: dict[str, int | float]
    indicators: list[str]


SUSPICIOUS_KEYWORDS = (
    "account",
    "authenticate",
    "billing",
    "confirm",
    "credential",
    "invoice",
    "login",
    "password",
    "recover",
    "secure",
    "signin",
    "verify",
    "wallet",
)
SHORTENING_HOSTS = {
    "bit.ly",
    "cutt.ly",
    "is.gd",
    "lnkd.in",
    "rb.gy",
    "rebrand.ly",
    "tiny.cc",
    "tinyurl.com",
    "t.co",
    "shorturl.at",
}
SUSPICIOUS_EXTENSIONS = {
    ".apk",
    ".bat",
    ".cmd",
    ".exe",
    ".hta",
    ".iso",
    ".js",
    ".msi",
    ".ps1",
    ".scr",
    ".vbs",
}
SPECIAL_CHARACTERS = set("!$%&()*+,;=[]^_`{|}~")


def _parse_url(value: str) -> tuple[SplitResult, str, str, str]:
    if not isinstance(value, str) or not value:
        raise InvalidURL("Enter a non-empty http or https URL")
    if len(value) > 2048:
        raise InvalidURL("URL must be 2048 characters or fewer")
    if any(ord(character) < 32 or ord(character) == 127 for character in value):
        raise InvalidURL("URL must not contain control characters")
    if any(character.isspace() for character in value):
        raise InvalidURL("URL must not contain whitespace")

    candidate = value if "://" in value else f"https://{value}"
    try:
        parsed = urlsplit(candidate)
        hostname = parsed.hostname
        port = parsed.port
    except ValueError as exc:
        raise InvalidURL("URL contains an invalid host or port") from exc

    if parsed.scheme.lower() not in {"http", "https"} or not hostname:
        raise InvalidURL("Only absolute http and https URLs are supported")
    if "%" in hostname:
        raise InvalidURL("Scoped IP addresses are not supported")

    try:
        host = hostname.encode("idna").decode("ascii").lower().rstrip(".")
    except UnicodeError as exc:
        raise InvalidURL("URL contains an invalid internationalized hostname") from exc
    if not host or len(host) > 253:
        raise InvalidURL("URL contains an invalid hostname")

    try:
        ip_address(host)
    except ValueError:
        labels = host.split(".")
        if any(
            not re.fullmatch(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", label) for label in labels
        ):
            raise InvalidURL("URL contains an invalid hostname")

    authority = f"[{host}]" if ":" in host else host
    if port is not None and not (
        (parsed.scheme.lower() == "https" and port == 443)
        or (parsed.scheme.lower() == "http" and port == 80)
    ):
        authority = f"{authority}:{port}"
    if parsed.username is not None or parsed.password is not None:
        authority = f"redacted@{authority}"

    original_url = value
    if parsed.username is not None or parsed.password is not None:
        scheme_end = candidate.find("://") + 3
        authority_end = min(
            (
                position
                for delimiter in "/?#"
                if (position := candidate.find(delimiter, scheme_end)) >= 0
            ),
            default=len(candidate),
        )
        raw_authority = candidate[scheme_end:authority_end]
        original_authority = f"redacted@{raw_authority.rsplit('@', 1)[-1]}"
        redacted_candidate = candidate[:scheme_end] + original_authority + candidate[authority_end:]
        original_url = redacted_candidate if "://" in value else redacted_candidate[8:]

    normalized = urlunsplit(
        (parsed.scheme.lower(), authority, parsed.path or "/", parsed.query, parsed.fragment)
    )
    return parsed, host, normalized, original_url


def analyze_url(value: str) -> AnalyzedURL:
    parsed, host, normalized, original_url = _parse_url(value)
    labels = host.split(".")
    try:
        ip_address(host)
        is_ip = 1
    except ValueError:
        is_ip = 0

    full_url = value.lower()
    path = parsed.path.lower()
    extension = next(
        (suffix for suffix in SUSPICIOUS_EXTENSIONS if path.endswith(suffix)),
        "",
    )
    shortener = int(host in SHORTENING_HOSTS)
    keyword_count = sum(full_url.count(keyword) for keyword in SUSPICIOUS_KEYWORDS)
    query_count = sum(1 for part in parsed.query.split("&") if part) if parsed.query else 0
    features: dict[str, int | float] = {
        "url_length": len(value),
        "host_length": len(host),
        "dot_count": host.count("."),
        "subdomain_count": max(0, len(labels) - 2) if not is_ip else 0,
        "hyphen_count": host.count("-"),
        "special_character_count": sum(character in SPECIAL_CHARACTERS for character in value),
        "uses_ip_address": is_ip,
        "uses_private_ip": int(is_ip and not ip_address(host).is_global),
        "uses_local_hostname": int(
            host == "localhost"
            or host.endswith(
                (
                    ".localhost",
                    ".local",
                    ".internal",
                    ".test",
                    ".invalid",
                    ".example",
                    ".home.arpa",
                    ".onion",
                )
            )
        ),
        "uses_https": int(parsed.scheme.lower() == "https"),
        "suspicious_keyword_count": keyword_count,
        "has_at_symbol": int("@" in value),
        "uses_shortener": shortener,
        "unusual_domain_structure": int(
            host.startswith("xn--")
            or any(label.startswith("xn--") for label in labels)
            or (not is_ip and len(labels) > 6)
            or len(host) > 45
            or (not is_ip and all(label.isdigit() for label in labels))
        ),
        "suspicious_extension": int(bool(extension)),
        "query_parameter_count": query_count,
        "has_nonstandard_port": int(
            parsed.port is not None
            and parsed.port not in ({443} if parsed.scheme.lower() == "https" else {80})
        ),
        "path_depth": sum(1 for segment in parsed.path.split("/") if segment),
    }

    indicators: list[str] = []
    if is_ip:
        indicators.append("The URL uses a literal IP address instead of a domain name.")
    if features["uses_private_ip"]:
        indicators.append("The IP address is not globally routable.")
    if features["uses_local_hostname"]:
        indicators.append("The hostname uses a local or reserved domain suffix.")
    if len(value) >= 75:
        indicators.append("The URL is unusually long.")
    if features["host_length"] > 45:
        indicators.append("The hostname is unusually long.")
    if features["subdomain_count"] >= 4:
        indicators.append("The hostname contains multiple subdomain levels.")
    if features["hyphen_count"] >= 3:
        indicators.append("The hostname contains several hyphens.")
    if keyword_count:
        indicators.append("The URL contains account or credential-related keywords.")
    if features["has_at_symbol"]:
        indicators.append("The URL contains an @ symbol, which can obscure the actual host.")
    if shortener:
        indicators.append("The hostname belongs to a known URL-shortening service.")
    if features["unusual_domain_structure"]:
        indicators.append("The hostname has an unusual structure or internationalized label.")
    if extension:
        indicators.append(f"The URL path ends in a potentially risky {extension} file extension.")
    if query_count >= 6:
        indicators.append("The URL contains many query parameters.")
    if features["has_nonstandard_port"]:
        indicators.append("The URL uses a non-standard web port.")
    return AnalyzedURL(
        original_url=original_url,
        normalized_url=normalized,
        features=features,
        indicators=indicators,
    )

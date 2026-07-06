import base64
from ipaddress import ip_address
from urllib.parse import urlsplit

import httpx

from app.core.config import settings


class UnsafeExternalCheck(ValueError):
    pass


def _validate_public_target(url: str) -> None:
    host = urlsplit(url).hostname
    if not host:
        raise UnsafeExternalCheck("A valid public hostname is required")
    try:
        address = ip_address(host)
    except ValueError:
        host = host.lower().rstrip(".")
        blocked_suffixes = (
            ".localhost",
            ".local",
            ".internal",
            ".test",
            ".invalid",
            ".example",
            ".home.arpa",
            ".onion",
        )
        if "." not in host or host == "localhost" or host.endswith(blocked_suffixes):
            raise UnsafeExternalCheck("Local or reserved hostnames cannot be submitted externally")
        return
    if not address.is_global:
        raise UnsafeExternalCheck(
            "Private, loopback, and reserved IP addresses cannot be submitted"
        )


async def check_provider(url: str, provider: str) -> tuple[str, dict[str, int | str | bool | None]]:
    _validate_public_target(url)
    if provider == "virustotal":
        if not settings.virustotal_api_key:
            return "not_configured", {"message": "VirusTotal API key is not configured."}
        url_id = base64.urlsafe_b64encode(url.encode()).decode().rstrip("=")
        endpoint = f"https://www.virustotal.com/api/v3/urls/{url_id}"
        headers = {"x-apikey": settings.virustotal_api_key}
        params = None
    elif provider == "google_safe_browsing":
        if not settings.google_safe_browsing_api_key:
            return "not_configured", {"message": "Google Safe Browsing API key is not configured."}
        endpoint = "https://safebrowsing.googleapis.com/v4/threatMatches:find"
        headers = {}
        params = {"key": settings.google_safe_browsing_api_key}
    else:
        raise ValueError("Unsupported threat intelligence provider")

    payload = {
        "client": {"clientId": "phishshield-ai", "clientVersion": "0.1.0"},
        "threatInfo": {
            "threatTypes": ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE"],
            "platformTypes": ["ANY_PLATFORM"],
            "threatEntryTypes": ["URL"],
            "threatEntries": [{"url": url}],
        },
    }

    try:
        async with httpx.AsyncClient(timeout=8.0, follow_redirects=False) as client:
            if provider == "virustotal":
                response = await client.get(endpoint, headers=headers)
            else:
                response = await client.post(endpoint, params=params, json=payload)
    except httpx.TimeoutException:
        return "provider_timeout", {"message": "Threat intelligence provider timed out."}
    except httpx.RequestError:
        return "provider_unavailable", {"message": "Threat intelligence provider is unavailable."}

    if response.status_code == 429:
        return "rate_limited", {"message": "Provider rate limit reached; no verdict was returned."}
    if response.status_code == 404 and provider == "virustotal":
        return "not_found", {"message": "No VirusTotal report was found for this URL."}
    if response.status_code != 200:
        return "provider_unavailable", {"message": "Provider returned no usable verdict."}

    try:
        data = response.json()
    except ValueError:
        return "provider_unavailable", {"message": "Provider returned an unreadable response."}
    if not isinstance(data, dict):
        return "provider_unavailable", {"message": "Provider returned an unreadable response."}
    if provider == "virustotal":
        result_data = data.get("data")
        attributes = result_data.get("attributes") if isinstance(result_data, dict) else None
        stats = attributes.get("last_analysis_stats", {}) if isinstance(attributes, dict) else {}
        if not isinstance(stats, dict):
            return "provider_unavailable", {"message": "Provider returned an unreadable report."}
        malicious = int(stats.get("malicious", 0))
        suspicious = int(stats.get("suspicious", 0))
        details: dict[str, int | str | bool | None] = {
            "malicious_detections": malicious,
            "suspicious_detections": suspicious,
        }
        return (
            "malicious" if malicious else "suspicious" if suspicious else "no_detections"
        ), details

    matches = data.get("matches", [])
    if not isinstance(matches, list):
        return "provider_unavailable", {"message": "Provider returned an unreadable report."}
    details = {
        "threat_match_count": len(matches),
        "threat_types": ", ".join(
            sorted({str(item.get("threatType", "unknown")) for item in matches})
        ),
    }
    return ("malicious" if matches else "no_detections"), details

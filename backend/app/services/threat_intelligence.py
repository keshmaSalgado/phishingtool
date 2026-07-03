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


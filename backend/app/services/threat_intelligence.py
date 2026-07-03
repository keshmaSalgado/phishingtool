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

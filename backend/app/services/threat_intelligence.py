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

import pytest

from app.core.security import create_access_token, hash_password, read_access_token, verify_password
from app.services.threat_intelligence import UnsafeExternalCheck, _validate_public_target
from app.services.url_analyzer import analyze_url



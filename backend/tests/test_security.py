import pytest

from app.core.security import create_access_token, hash_password, read_access_token, verify_password
from app.services.threat_intelligence import UnsafeExternalCheck, _validate_public_target
from app.services.url_analyzer import analyze_url


def test_password_hash_is_not_plaintext_and_verifies() -> None:
    password = "a-unique-long-password"
    hashed = hash_password(password)

    assert hashed != password
    assert verify_password(password, hashed)
    assert not verify_password("incorrect-password", hashed)


def test_access_token_round_trip() -> None:
    from uuid import uuid4

    user_id = uuid4()
    assert read_access_token(create_access_token(user_id)) == user_id
    assert read_access_token("not-a-token") is None


@pytest.mark.parametrize(
    "url",
    [
        "http://127.0.0.1/admin",
        "http://10.2.3.4/",
        "http://localhost/",

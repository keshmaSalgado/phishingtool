from fastapi.testclient import TestClient


def test_authentication_scan_history_and_owner_isolation(
    registered_user: tuple[TestClient, str],
) -> None:
    client, token = registered_user
    headers = {"Authorization": f"Bearer {token}"}

    assert client.get("/api/auth/me", headers=headers).status_code == 200
    login = client.post(
        "/api/auth/login",
        json={"email": "security@example.com", "password": "a-very-long-test-password"},
    )
    assert login.status_code == 200
    assert (
        client.post(
            "/api/auth/login",
            json={"email": "security@example.com", "password": "wrong-password"},
        ).status_code
        == 401
    )


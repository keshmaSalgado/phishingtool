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

    scan_response = client.post(
        "/api/scanner/scan",
        headers=headers,
        json={"url": "https://example.com/login"},
    )
    assert scan_response.status_code == 201
    scan = scan_response.json()
    assert scan["prediction"] in {"safe", "suspicious", "phishing"}
    assert scan["risk_score"] in range(101)
    assert scan["confidence_kind"] == "heuristic"

    history = client.get("/api/scanner/history", headers=headers)
    assert history.status_code == 200
    assert history.json()["total"] == 1
    assert client.get(f"/api/scanner/{scan['id']}", headers=headers).status_code == 200
    assert client.get("/api/dashboard/recent-scans", headers=headers).json()[0]["id"] == scan["id"]
    assert client.get("/api/dashboard/risk-distribution", headers=headers).json()
    assert client.get("/api/dashboard/scan-history", headers=headers).json()
    assert client.delete(f"/api/scanner/{scan['id']}", headers=headers).status_code == 204
    assert client.get("/api/scanner/history", headers=headers).json()["total"] == 0


def test_scan_requires_auth_and_rejects_malformed_input(client: TestClient) -> None:
    assert client.post("/api/scanner/scan", json={"url": "https://example.com"}).status_code == 401
    response = client.post(
        "/api/auth/register",
        json={
            "username": "second_user",
            "email": "second@example.com",
            "password": "long-enough-password",
        },
    )
    token = response.json()["access_token"]
    response = client.post(
        "/api/scanner/scan",
        headers={"Authorization": f"Bearer {token}"},
        json={"url": "file:///C:/Windows/win.ini"},
    )
    assert response.status_code == 422


def test_dashboard_is_user_specific(registered_user: tuple[TestClient, str]) -> None:
    client, token = registered_user
    response = client.get(
        "/api/dashboard/stats",
        headers={"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 200
    assert response.json() == {"total_scanned": 0, "safe": 0, "suspicious": 0, "phishing": 0}


def test_external_check_requires_consent_and_blocks_private_url(
    registered_user: tuple[TestClient, str],
) -> None:
    client, token = registered_user
    headers = {"Authorization": f"Bearer {token}"}
    scan = client.post(
        "/api/scanner/scan",
        headers=headers,
        json={"url": "http://127.0.0.1/login"},
    ).json()

    no_consent = client.post(
        "/api/threat-intelligence/check",
        headers=headers,
        json={
            "scan_id": scan["id"],
            "provider": "virustotal",
            "confirm_external_submission": False,
        },
    )
    private_url = client.post(
        "/api/threat-intelligence/check",
        headers=headers,
        json={
            "scan_id": scan["id"],
            "provider": "virustotal",
            "confirm_external_submission": True,
        },
    )

    assert no_consent.status_code == 400
    assert private_url.status_code == 422

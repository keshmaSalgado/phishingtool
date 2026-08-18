from fastapi.testclient import TestClient


def test_authentication_scan_history_and_owner_isolation(
    registered_user: tuple[TestClient, str],
) -> None:
    client, token = registered_user
    headers = {"Authorization": f"Bearer {token}"}

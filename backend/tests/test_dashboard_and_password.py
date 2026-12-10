"""Dashboard overview respects the care team; users can change their own password."""

from tests.conftest import PASSWORD, auth, login, make_user
from tests.test_patients import H, register, share, team  # noqa: F401
from tests.test_recordings import isolated_storage, make_edf, upload  # noqa: F401

API = "/api/v1"
NEW_PASSWORD = "Brand-New-Passw0rd-77"


def test_dashboard_counts_only_the_users_own_patients(client, team):  # noqa: F811
    a = register(client, team, full_name="Jane Doe", mrn=None)
    upload(client, team, "clin_a", a["id"], make_edf())
    mine = client.get(f"{API}/overview/dashboard", headers=H(team, "clin_a")).json()
    assert mine["counts"]["patients"] == 1 and mine["counts"]["recordings"] == 1
    assert mine["counts"]["qc_pending"] == 1 and mine["qc"]["pending"] == 1
    assert len(mine["recent_recordings"]) == 1 and mine["patients"][0]["n_recordings"] == 1
    other = client.get(f"{API}/overview/dashboard", headers=H(team, "clin_b")).json()
    assert other["counts"]["patients"] == 0 and other["counts"]["recordings"] == 0 and other["recent_recordings"] == []
    share(client, team, a["id"], "viewer")
    assert client.get(f"{API}/overview/dashboard", headers=H(team, "viewer")).json()["counts"]["recordings"] == 1


def test_dashboard_needs_login_and_a_clinical_role(client, team):  # noqa: F811
    assert client.get(f"{API}/overview/dashboard").status_code == 401
    assert client.get(f"{API}/overview/dashboard", headers=H(team, "admin")).status_code == 403


def test_user_can_change_own_password(client):
    u = make_user("clinician")
    token = login(client, u)
    other_session = client.post(f"{API}/auth/login", json={"email": u["email"], "password": PASSWORD})
    assert other_session.status_code == 200
    r = client.post(f"{API}/auth/password", headers=auth(token),
                    json={"current_password": PASSWORD, "new_password": NEW_PASSWORD})
    assert r.status_code == 204
    assert client.post(f"{API}/auth/login", json={"email": u["email"], "password": PASSWORD}).status_code == 401
    assert client.post(f"{API}/auth/login", json={"email": u["email"], "password": NEW_PASSWORD}).status_code == 200


def test_password_change_rejects_wrong_current_weak_and_same(client):
    u = make_user("clinician")
    token = login(client, u)
    url = f"{API}/auth/password"
    assert client.post(url, headers=auth(token), json={"current_password": "wrong", "new_password": NEW_PASSWORD}).status_code == 403
    assert client.post(url, headers=auth(token), json={"current_password": PASSWORD, "new_password": "short"}).status_code == 422
    assert client.post(url, headers=auth(token), json={"current_password": PASSWORD, "new_password": PASSWORD}).status_code == 422
    assert client.post(url, json={"current_password": PASSWORD, "new_password": NEW_PASSWORD}).status_code == 401
    assert client.post(f"{API}/auth/login", json={"email": u["email"], "password": PASSWORD}).status_code == 200

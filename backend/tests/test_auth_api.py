"""Auth + per-user isolation tests for Edukasi Gizi app."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ["EXPO_PUBLIC_BACKEND_URL"].rstrip("/")
API = f"{BASE_URL}/api"


def _client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def anon():
    return _client()


def _auth_client(token):
    s = _client()
    s.headers.update({"Authorization": f"Bearer {token}"})
    return s


# ---- Auth ----
class TestAuth:
    admin_token = None
    userA = {"email": f"TEST_a_{uuid.uuid4().hex[:6]}@test.com", "password": "passA123", "name": "User A"}
    userB = {"email": f"TEST_b_{uuid.uuid4().hex[:6]}@test.com", "password": "passB123", "name": "User B"}
    tokenA = None
    tokenB = None

    def test_admin_login(self, anon):
        r = anon.post(f"{API}/auth/login", json={"email": "admin@edukasigizi.id", "password": "admin123"})
        assert r.status_code == 200, r.text
        d = r.json()
        assert "access_token" in d and d["access_token"]
        assert d["user"]["email"] == "admin@edukasigizi.id"
        TestAuth.admin_token = d["access_token"]

    def test_register_userA(self, anon):
        r = anon.post(f"{API}/auth/register", json=TestAuth.userA)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["user"]["email"] == TestAuth.userA["email"].lower()
        assert d["user"]["name"] == TestAuth.userA["name"]
        assert "access_token" in d
        TestAuth.tokenA = d["access_token"]

    def test_register_duplicate(self, anon):
        r = anon.post(f"{API}/auth/register", json=TestAuth.userA)
        assert r.status_code == 400

    def test_register_userB(self, anon):
        r = anon.post(f"{API}/auth/register", json=TestAuth.userB)
        assert r.status_code == 200
        TestAuth.tokenB = r.json()["access_token"]

    def test_login_wrong_password(self, anon):
        r = anon.post(f"{API}/auth/login", json={"email": TestAuth.userA["email"], "password": "wrong"})
        assert r.status_code == 401

    def test_login_success(self, anon):
        r = anon.post(f"{API}/auth/login", json={"email": TestAuth.userA["email"], "password": TestAuth.userA["password"]})
        assert r.status_code == 200
        assert r.json()["user"]["email"] == TestAuth.userA["email"].lower()

    def test_me_with_token(self, anon):
        c = _auth_client(TestAuth.tokenA)
        r = c.get(f"{API}/auth/me")
        assert r.status_code == 200
        d = r.json()
        assert d["email"] == TestAuth.userA["email"].lower()
        assert "password_hash" not in d
        assert "_id" not in d

    def test_me_without_token(self, anon):
        r = anon.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_me_invalid_token(self, anon):
        c = _client()
        c.headers.update({"Authorization": "Bearer invalid.token.here"})
        r = c.get(f"{API}/auth/me")
        assert r.status_code == 401


# ---- Protected resources + isolation ----
class TestIsolation:
    childA_id = None

    def test_children_requires_auth(self, anon):
        r = anon.get(f"{API}/children")
        assert r.status_code == 401

    def test_create_child_requires_auth(self, anon):
        r = anon.post(f"{API}/children", json={"name": "X", "birth_date": "2023-01-01", "gender": "perempuan"})
        assert r.status_code == 401

    def test_userA_creates_child(self):
        c = _auth_client(TestAuth.tokenA)
        r = c.post(f"{API}/children", json={"name": "TEST_ChildA", "birth_date": "2022-05-01", "gender": "perempuan"})
        assert r.status_code == 200
        d = r.json()
        assert d["name"] == "TEST_ChildA"
        assert "_id" not in d
        TestIsolation.childA_id = d["id"]
        # list for A returns it
        r2 = c.get(f"{API}/children")
        assert r2.status_code == 200
        ids = [x["id"] for x in r2.json()]
        assert TestIsolation.childA_id in ids

    def test_userB_cannot_see_userA_children(self):
        cB = _auth_client(TestAuth.tokenB)
        r = cB.get(f"{API}/children")
        assert r.status_code == 200
        ids = [x["id"] for x in r.json()]
        assert TestIsolation.childA_id not in ids

    def test_userB_cannot_get_userA_child(self):
        cB = _auth_client(TestAuth.tokenB)
        r = cB.get(f"{API}/children/{TestIsolation.childA_id}")
        assert r.status_code == 404

    def test_userB_cannot_update_userA_child(self):
        cB = _auth_client(TestAuth.tokenB)
        r = cB.put(f"{API}/children/{TestIsolation.childA_id}", json={"name": "HACK"})
        assert r.status_code == 404

    def test_userB_cannot_delete_userA_child(self):
        cB = _auth_client(TestAuth.tokenB)
        r = cB.delete(f"{API}/children/{TestIsolation.childA_id}")
        # Owner-scoped delete silently succeeds but nothing is removed; verify child still exists for A
        assert r.status_code in (200, 404)
        cA = _auth_client(TestAuth.tokenA)
        g = cA.get(f"{API}/children/{TestIsolation.childA_id}")
        assert g.status_code == 200

    def test_userB_cannot_post_weight_on_userA_child(self):
        cB = _auth_client(TestAuth.tokenB)
        r = cB.post(f"{API}/weights", json={"child_id": TestIsolation.childA_id, "date": "2024-01-01", "weight_kg": 10.0})
        assert r.status_code == 404

    def test_userB_cannot_list_weights_of_userA_child(self):
        cB = _auth_client(TestAuth.tokenB)
        r = cB.get(f"{API}/children/{TestIsolation.childA_id}/weights")
        assert r.status_code == 404

    def test_userA_can_manage_weights(self):
        cA = _auth_client(TestAuth.tokenA)
        r = cA.post(f"{API}/weights", json={"child_id": TestIsolation.childA_id, "date": "2024-01-01", "weight_kg": 10.0})
        assert r.status_code == 200
        r2 = cA.get(f"{API}/children/{TestIsolation.childA_id}/weights")
        assert r2.status_code == 200
        assert len(r2.json()) >= 1

    def test_cleanup(self):
        cA = _auth_client(TestAuth.tokenA)
        cA.delete(f"{API}/children/{TestIsolation.childA_id}")


# ---- Education still public ----
class TestPublicEducation:
    def test_education_no_auth(self, anon):
        r = anon.get(f"{API}/education")
        assert r.status_code == 200
        assert len(r.json()) == 4

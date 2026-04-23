"""Backend API tests for Edukasi Gizi app."""
import os
import pytest
import requests

BASE_URL = os.environ.get("EXPO_PUBLIC_BACKEND_URL", "https://android-app-builder-67.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"


@pytest.fixture(scope="module")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---- Education ----
class TestEducation:
    def test_list_education(self, client):
        r = client.get(f"{API}/education")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) == 4
        ids = {m["id"] for m in data}
        assert {"gizi-seimbang", "makanan-bergizi", "stimulasi-tumbuh", "pencegahan-stunting"} == ids
        for m in data:
            for k in ("id", "title", "subtitle", "icon", "color"):
                assert k in m

    def test_education_detail(self, client):
        r = client.get(f"{API}/education/gizi-seimbang")
        assert r.status_code == 200
        d = r.json()
        assert d["id"] == "gizi-seimbang"
        assert "body" in d and d["body"]
        assert "reminder" in d and d["reminder"]
        assert isinstance(d["tips"], list) and len(d["tips"]) > 0

    def test_education_not_found(self, client):
        r = client.get(f"{API}/education/nonexistent")
        assert r.status_code == 404


# ---- Children CRUD ----
class TestChildren:
    created_ids = []

    def test_create_child(self, client):
        payload = {"name": "TEST_Anak", "birth_date": "2022-03-15", "gender": "perempuan"}
        r = client.post(f"{API}/children", json=payload)
        assert r.status_code == 200
        d = r.json()
        assert "id" in d
        assert "_id" not in d
        assert d["name"] == "TEST_Anak"
        assert d["gender"] == "perempuan"
        assert d["birth_date"] == "2022-03-15"
        TestChildren.created_ids.append(d["id"])

    def test_list_children_contains_created(self, client):
        r = client.get(f"{API}/children")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        for item in data:
            assert "_id" not in item
        ids = [c["id"] for c in data]
        assert TestChildren.created_ids[0] in ids

    def test_get_child_by_id(self, client):
        cid = TestChildren.created_ids[0]
        r = client.get(f"{API}/children/{cid}")
        assert r.status_code == 200
        d = r.json()
        assert d["id"] == cid
        assert "_id" not in d

    def test_update_child(self, client):
        cid = TestChildren.created_ids[0]
        r = client.put(f"{API}/children/{cid}", json={"name": "TEST_Anak_Updated"})
        assert r.status_code == 200
        assert r.json()["name"] == "TEST_Anak_Updated"
        # Verify persistence
        g = client.get(f"{API}/children/{cid}")
        assert g.json()["name"] == "TEST_Anak_Updated"

    def test_get_child_not_found(self, client):
        r = client.get(f"{API}/children/nonexistent-id")
        assert r.status_code == 404


# ---- Weights ----
class TestWeights:
    weight_ids = []
    child_id = None

    def test_setup_child(self, client):
        payload = {"name": "TEST_WeightChild", "birth_date": "2023-01-10", "gender": "laki-laki"}
        r = client.post(f"{API}/children", json=payload)
        assert r.status_code == 200
        TestWeights.child_id = r.json()["id"]

    def test_create_weight(self, client):
        payload = {"child_id": TestWeights.child_id, "date": "2024-01-15",
                   "weight_kg": 10.5, "height_cm": 75.0, "note": "sehat"}
        r = client.post(f"{API}/weights", json=payload)
        assert r.status_code == 200
        d = r.json()
        assert d["child_id"] == TestWeights.child_id
        assert d["weight_kg"] == 10.5
        assert "_id" not in d
        TestWeights.weight_ids.append(d["id"])

    def test_create_weight_minimal(self, client):
        payload = {"child_id": TestWeights.child_id, "date": "2024-02-15", "weight_kg": 11.2}
        r = client.post(f"{API}/weights", json=payload)
        assert r.status_code == 200
        TestWeights.weight_ids.append(r.json()["id"])

    def test_list_weights_sorted(self, client):
        r = client.get(f"{API}/children/{TestWeights.child_id}/weights")
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 2
        dates = [w["date"] for w in data]
        assert dates == sorted(dates)
        for w in data:
            assert "_id" not in w

    def test_delete_weight(self, client):
        wid = TestWeights.weight_ids[0]
        r = client.delete(f"{API}/weights/{wid}")
        assert r.status_code == 200
        # Verify delete
        r2 = client.get(f"{API}/children/{TestWeights.child_id}/weights")
        ids = [w["id"] for w in r2.json()]
        assert wid not in ids

    def test_delete_child_cascades_weights(self, client):
        r = client.delete(f"{API}/children/{TestWeights.child_id}")
        assert r.status_code == 200
        r2 = client.get(f"{API}/children/{TestWeights.child_id}/weights")
        assert r2.status_code == 200
        assert r2.json() == []
        # Ensure child deleted
        g = client.get(f"{API}/children/{TestWeights.child_id}")
        assert g.status_code == 404


# ---- Cleanup ----
class TestZCleanup:
    def test_cleanup(self, client):
        for cid in TestChildren.created_ids:
            client.delete(f"{API}/children/{cid}")

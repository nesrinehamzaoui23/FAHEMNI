import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
import pytest
from app import create_app

GOOD = {"name": "Sara Benali", "email": "Sara@Example.com", "password": "password123"}


@pytest.fixture
def client():
    app = create_app({"TESTING": True, "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:"})
    return app.test_client()


def test_register_ok(client):
    r = client.post("/api/auth/register", json=GOOD)
    assert r.status_code == 201
    body = r.get_json()
    assert body["token"] and body["user"]["email"] == "sara@example.com"
    assert "password" not in str(body)


def test_register_validation(client):
    r = client.post("/api/auth/register", json={"name": "a", "email": "bad", "password": "123"})
    assert r.status_code == 400
    assert set(r.get_json()["fields"]) == {"name", "email", "password"}


def test_register_duplicate_email(client):
    client.post("/api/auth/register", json=GOOD)
    r = client.post("/api/auth/register", json={**GOOD, "email": "sara@example.com"})
    assert r.status_code == 409


def test_login_ok(client):
    client.post("/api/auth/register", json=GOOD)
    r = client.post("/api/auth/login", json={"email": "SARA@example.com", "password": "password123"})
    assert r.status_code == 200 and r.get_json()["token"]


def test_login_wrong_password_and_unknown_email_same_message(client):
    client.post("/api/auth/register", json=GOOD)
    a = client.post("/api/auth/login", json={"email": "sara@example.com", "password": "wrongpass1"})
    b = client.post("/api/auth/login", json={"email": "nobody@example.com", "password": "password123"})
    assert a.status_code == b.status_code == 401
    assert a.get_json() == b.get_json()


def test_login_missing_fields(client):
    r = client.post("/api/auth/login", json={})
    assert r.status_code == 400 and "email" in r.get_json()["fields"]


def test_invalid_json_and_wrong_types(client):
    r = client.post("/api/auth/login", data="not json", content_type="application/json")
    assert r.status_code == 400
    r = client.post("/api/auth/register", json={"name": 1, "email": ["x"], "password": None})
    assert r.status_code == 400


def test_me_requires_token_and_works_with_token(client):
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/auth/me", headers={"Authorization": "Bearer abc"}).status_code == 401
    token = client.post("/api/auth/register", json=GOOD).get_json()["token"]
    r = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200 and r.get_json()["user"]["name"] == "Sara Benali"


def test_unknown_route_and_method_return_json(client):
    assert client.get("/nope").get_json()["error"]
    assert client.get("/api/auth/login").status_code == 405

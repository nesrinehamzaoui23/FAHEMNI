import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
import pytest
from app import create_app
from services import mailer

USER = {"name": "Taha Test", "email": "taha@test.com", "password": "password123"}


@pytest.fixture
def client():
    app = create_app({"TESTING": True, "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:"})
    c = app.test_client()
    c.post("/api/auth/register", json=USER)
    return c


@pytest.fixture
def outbox(monkeypatch):
    """Remplace l'envoi reel : garde les e-mails dans une liste."""
    sent = []
    monkeypatch.setattr(mailer, "send_email", lambda to, subject, body: sent.append((to, body)) or True)
    return sent


def code_from(body):
    return body.split("code is: ")[1][:6]


def test_full_reset_flow(client, outbox):
    r = client.post("/api/auth/forgot-password", json={"email": "TAHA@test.com"})
    assert r.status_code == 200 and len(outbox) == 1
    code = code_from(outbox[0][1])

    r = client.post("/api/auth/reset-password", json={"email": "taha@test.com", "code": code, "password": "nouveau123"})
    assert r.status_code == 200

    assert client.post("/api/auth/login", json={"email": "taha@test.com", "password": "nouveau123"}).status_code == 200
    assert client.post("/api/auth/login", json={"email": "taha@test.com", "password": "password123"}).status_code == 401

    # le code ne marche qu'une fois
    r = client.post("/api/auth/reset-password", json={"email": "taha@test.com", "code": code, "password": "encore1234"})
    assert r.status_code == 400


def test_unknown_email_same_answer(client, outbox):
    r = client.post("/api/auth/forgot-password", json={"email": "inconnu@test.com"})
    assert r.status_code == 200 and outbox == []


def test_wrong_code_and_attempt_limit(client, outbox):
    client.post("/api/auth/forgot-password", json={"email": "taha@test.com"})
    code = code_from(outbox[0][1])
    wrong = "000000" if code != "000000" else "111111"
    for _ in range(5):
        r = client.post("/api/auth/reset-password", json={"email": "taha@test.com", "code": wrong, "password": "nouveau123"})
        assert r.status_code == 400
    # apres 5 erreurs, meme le bon code est refuse
    r = client.post("/api/auth/reset-password", json={"email": "taha@test.com", "code": code, "password": "nouveau123"})
    assert r.status_code == 400


def test_resend_too_fast(client, outbox):
    client.post("/api/auth/forgot-password", json={"email": "taha@test.com"})
    r = client.post("/api/auth/forgot-password", json={"email": "taha@test.com"})
    assert r.status_code == 429


def test_validation(client):
    assert client.post("/api/auth/forgot-password", json={"email": "pas-un-email"}).status_code == 400
    r = client.post("/api/auth/reset-password", json={"email": "taha@test.com", "code": "12", "password": "court"})
    assert r.status_code == 400 and set(r.get_json()["fields"]) == {"code", "password"}


def test_smtp_failure_returns_503(client, monkeypatch):
    def boom(*a):
        raise OSError("smtp down")
    monkeypatch.setattr(mailer, "send_email", boom)
    assert client.post("/api/auth/forgot-password", json={"email": "taha@test.com"}).status_code == 503


def test_without_mail_config_prints_code(client, monkeypatch, capsys):
    monkeypatch.delenv("MAIL_USERNAME", raising=False)
    monkeypatch.delenv("MAIL_PASSWORD", raising=False)
    assert client.post("/api/auth/forgot-password", json={"email": "taha@test.com"}).status_code == 200
    assert "reset code is:" in capsys.readouterr().out

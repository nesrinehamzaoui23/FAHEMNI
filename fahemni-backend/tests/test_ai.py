import io
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
import pytest
from app import create_app
from services import ai_service

USER = {"name": "Taha Test", "email": "taha@test.com", "password": "password123"}


def png_bytes(color=(0, 0, 0)):
    Image = pytest.importorskip("PIL.Image")  # tests IA ignores si pillow n'est pas installe
    buf = io.BytesIO()
    Image.new("RGB", (64, 64), color).save(buf, format="PNG")
    return buf.getvalue()


@pytest.fixture
def client(tmp_path):
    app = create_app({"TESTING": True, "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:"})
    app.instance_path = str(tmp_path)  # les photos de test vont dans un dossier temporaire
    return app.test_client()


@pytest.fixture
def token(client):
    return client.post("/api/auth/register", json=USER).get_json()["token"]


def send(client, token, data=None, name="photo.png"):
    data = png_bytes() if data is None else data
    return client.post(
        "/api/ai/predict",
        data={"image": (io.BytesIO(data), name)},
        headers={"Authorization": f"Bearer {token}"},
        content_type="multipart/form-data",
    )


def test_signs_catalog(client):
    signs = client.get("/api/ai/signs").get_json()["signs"]
    assert len(signs) == 47
    assert all(s["title"] and s["title_ar"] and s["meaning"] for s in signs)


def test_predict_requires_token(client):
    r = client.post("/api/ai/predict")
    assert r.status_code == 401


def test_predict_without_image(client, token):
    r = client.post("/api/ai/predict", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 400


def test_predict_bad_image(client, token):
    pytest.importorskip("PIL")
    r = send(client, token, data=b"pas une image", name="x.jpg")
    assert r.status_code == 400


def test_predict_ok_saves_history(client, token, monkeypatch):
    # Modele simule : renvoie "limitation 50 km/h" (classe 36)
    monkeypatch.setattr(ai_service, "_get_model", lambda: None)
    monkeypatch.setattr(ai_service, "detect",
                        lambda data: [{"class_id": 36, "confidence": 0.93, "box": [1, 2, 3, 4]}])
    r = send(client, token)
    assert r.status_code == 200
    body = r.get_json()
    assert body["detected"] is True
    assert body["sign"]["value"] == "50" and body["sign"]["reliability"] == 93

    hist = client.get("/api/ai/history", headers={"Authorization": f"Bearer {token}"}).get_json()["history"]
    assert len(hist) == 1 and hist[0]["sign"]["class_id"] == 36


def test_predict_nothing_found(client, token, monkeypatch):
    monkeypatch.setattr(ai_service, "detect", lambda data: [])
    body = send(client, token).get_json()
    assert body["detected"] is False


def test_model_unavailable_does_not_crash(client, token, monkeypatch):
    def boom(data):
        raise ai_service.AIUnavailable("absent")
    monkeypatch.setattr(ai_service, "detect", boom)
    assert send(client, token).status_code == 503
    # le reste de l'app marche toujours
    assert client.get("/api/health").status_code == 200


def test_real_model_runs(client, token, monkeypatch):
    pytest.importorskip("ultralytics")
    monkeypatch.setenv("AI_PROVIDER", "yolo")
    r = send(client, token)  # image noire : le vrai modele ne doit rien trouver
    assert r.status_code == 200 and r.get_json()["detected"] is False
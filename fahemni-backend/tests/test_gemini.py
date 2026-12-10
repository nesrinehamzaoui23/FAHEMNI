import io
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
import pytest
from PIL import Image

pytest.importorskip("google.genai")
from google.genai import errors

from app import create_app
from services import ai_service, gemini_service
from services.errors import AIBusy, AIUnavailable

USER = {"name": "Sara Benali", "email": "sara@test.com", "password": "password123"}


class FakeResponse:
    def __init__(self, parsed=None, text=None):
        self.parsed, self.text = parsed, text


class FakeModels:
    def __init__(self, outcome):
        self.outcome, self.calls = outcome, []

    def generate_content(self, **kwargs):
        self.calls.append(kwargs)
        if isinstance(self.outcome, Exception):
            raise self.outcome
        return self.outcome


class FakeClient:
    def __init__(self, outcome):
        self.models = FakeModels(outcome)


def install(monkeypatch, outcome):
    """Remplace le vrai client Gemini par un faux (aucun appel réseau)."""
    from google.genai import types

    client = FakeClient(outcome)
    monkeypatch.setattr(gemini_service, "_client", lambda: (client, types))
    return client


def det(label, box=(100, 200, 300, 400), certainty="high"):
    return gemini_service._detection_model()(label=label, box_2d=list(box), certainty=certainty)


def photo(size=(400, 200)):
    return Image.new("RGB", size, (10, 20, 30))


def test_schema_is_accepted_by_the_sdk_and_limits_labels_to_47_classes():
    from google import genai
    from google.genai import _transformers as t

    client = genai.Client(api_key="fake-key")
    schema = t.t_schema(client, list[gemini_service._detection_model()])
    label = schema.items.properties["label"]
    assert len(label.enum) == 47 and "Att-STOP" in label.enum


def test_detect_converts_boxes_confidence_and_class_id(monkeypatch):
    client = install(monkeypatch, FakeResponse(parsed=[
        det("Inter-vitesse limitee a -80km-h-", box=(100, 200, 300, 400), certainty="medium"),
        det("Att-STOP", box=(0, 0, 500, 1000), certainty="high"),
    ]))
    out = gemini_service.detect(photo((400, 200)))
    assert [d["class_id"] for d in out] == [0, 38]  # triés : STOP (0.95) puis 80 km/h (0.80)
    assert out[0]["confidence"] == 0.95 and out[1]["confidence"] == 0.80
    assert out[1]["box"] == [80.0, 20.0, 160.0, 60.0]  # x: 200..400/1000*400 ; y: 100..300/1000*200
    sent = client.models.calls[0]
    assert sent["config"].temperature == 0 and sent["config"].response_mime_type == "application/json"


def test_low_certainty_is_dropped_by_default_and_kept_on_request(monkeypatch):
    install(monkeypatch, FakeResponse(parsed=[det("Att-STOP", certainty="low")]))
    assert gemini_service.detect(photo()) == []
    monkeypatch.setenv("GEMINI_MIN_CERTAINTY", "low")
    assert len(gemini_service.detect(photo())) == 1


def test_empty_answer_and_text_fallback(monkeypatch):
    install(monkeypatch, FakeResponse(parsed=[]))
    assert gemini_service.detect(photo()) == []
    install(monkeypatch, FakeResponse(parsed=None, text='[{"label":"Att-STOP","box_2d":[0,0,1000,1000],"certainty":"high"}]'))
    assert gemini_service.detect(photo())[0]["class_id"] == 0
    install(monkeypatch, FakeResponse(parsed=None, text="pas du json"))
    with pytest.raises(AIUnavailable):
        gemini_service.detect(photo())


def test_invalid_box_falls_back_to_full_image(monkeypatch):
    bad = gemini_service._detection_model()(label="Att-STOP", box_2d=[1, 2], certainty="high")
    install(monkeypatch, FakeResponse(parsed=[bad]))
    assert gemini_service.detect(photo((400, 200)))[0]["box"] == [0.0, 0.0, 400.0, 200.0]


def test_api_errors_are_translated(monkeypatch):
    install(monkeypatch, errors.APIError(429, {"error": {"code": 429, "message": "quota", "status": "RESOURCE_EXHAUSTED"}}))
    with pytest.raises(AIBusy):
        gemini_service.detect(photo())
    install(monkeypatch, errors.APIError(403, {"error": {"code": 403, "message": "denied", "status": "PERMISSION_DENIED"}}))
    with pytest.raises(AIUnavailable):
        gemini_service.detect(photo())
    install(monkeypatch, TimeoutError("trop long"))
    with pytest.raises(AIUnavailable):
        gemini_service.detect(photo())


def test_missing_key_is_reported(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("GOOGLE_API_KEY", raising=False)
    assert gemini_service.is_configured() is False
    with pytest.raises(AIUnavailable):
        gemini_service.detect(photo())


def test_large_photo_is_shrunk_before_sending():
    jpeg = gemini_service._to_jpeg(photo((4000, 3000)))
    assert max(Image.open(io.BytesIO(jpeg)).size) <= gemini_service.MAX_SIDE


# ---------- de bout en bout : route /api/ai/predict avec AI_PROVIDER=gemini ----------
@pytest.fixture
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("AI_PROVIDER", "gemini")
    app = create_app({"TESTING": True, "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:"})
    app.instance_path = str(tmp_path)
    return app.test_client()


@pytest.fixture
def token(client):
    return client.post("/api/auth/register", json=USER).get_json()["token"]


def send(client, token):
    buf = io.BytesIO()
    photo().save(buf, "PNG")
    buf.seek(0)
    return client.post("/api/ai/predict", data={"image": (buf, "photo.png")},
                       headers={"Authorization": f"Bearer {token}"}, content_type="multipart/form-data")


def test_predict_route_with_gemini(client, token, monkeypatch):
    install(monkeypatch, FakeResponse(parsed=[det("Att-STOP", certainty="high")]))
    r = send(client, token)
    assert r.status_code == 200
    body = r.get_json()
    assert body["detected"] and body["sign"]["title"] == "Arrêt obligatoire (STOP)" and body["sign"]["reliability"] == 95
    hist = client.get("/api/ai/history", headers={"Authorization": f"Bearer {token}"}).get_json()["history"]
    assert len(hist) == 1
    assert client.get("/api/ai/status").get_json() == {"model": "gemini", "available": ai_service.is_available()}


def test_predict_route_quota_and_nothing_found(client, token, monkeypatch):
    install(monkeypatch, errors.APIError(429, {"error": {"code": 429, "message": "q", "status": "RESOURCE_EXHAUSTED"}}))
    r = send(client, token)
    assert r.status_code == 429 and "Réessaie" in r.get_json()["error"]
    install(monkeypatch, FakeResponse(parsed=[]))
    assert send(client, token).get_json()["detected"] is False

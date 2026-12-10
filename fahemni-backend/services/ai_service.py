"""Reconnaissance des panneaux. Deux moteurs au choix (variable AI_PROVIDER dans .env) :

- "yolo"   : modèle entraîné par nous (models/fahemni_yolo_best.pt), tourne sur le serveur ;
- "gemini" : API Gemini de Google (palier gratuit), aucun modèle à entraîner ni à héberger.

Dans les deux cas, detect() renvoie la même liste, donc les routes et l'application ne changent pas.
"""
import io
import os
import threading

from services.errors import AIBusy, AIUnavailable, BadImage  # noqa: F401  (réexportés pour les routes et les tests)

_BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.getenv("YOLO_MODEL_PATH", os.path.join(_BASE, "models", "fahemni_yolo_best.pt"))
MIN_CONFIDENCE = float(os.getenv("AI_MIN_CONFIDENCE", "0.40"))

_model = None
_lock = threading.Lock()


def provider():
    """Moteur actif. Lu à chaque appel : le fichier .env est chargé après les imports."""
    value = os.getenv("AI_PROVIDER", "yolo").strip().lower()
    return value if value in ("yolo", "gemini") else "yolo"


def _get_model():
    global _model
    if _model is not None:
        return _model
    with _lock:
        if _model is None:
            if not os.path.exists(MODEL_PATH):
                raise AIUnavailable(f"Fichier modele introuvable : {MODEL_PATH}")
            try:
                from ultralytics import YOLO  # import ici : le serveur demarre meme sans ultralytics
            except ImportError as e:
                raise AIUnavailable("ultralytics n'est pas installe (pip install -r requirements-ai.txt)") from e
            _model = YOLO(MODEL_PATH)
    return _model


def is_available():
    if provider() == "gemini":
        from services import gemini_service

        return gemini_service.is_configured()
    try:
        _get_model()
        return True
    except AIUnavailable:
        return False


def detect(image_bytes):
    """Analyse une image. Renvoie une liste triee (meilleure confiance d'abord) :
    [{"class_id": 36, "confidence": 0.93, "box": [x1, y1, x2, y2]}, ...]
    """
    try:
        from PIL import Image, ImageOps
    except ImportError as e:
        raise AIUnavailable("pillow n'est pas installe (pip install -r requirements-ai.txt)") from e
    try:
        img = Image.open(io.BytesIO(image_bytes))
        img = ImageOps.exif_transpose(img).convert("RGB")  # photos de telephone parfois tournees
    except Exception as e:
        raise BadImage("Image illisible.") from e

    if provider() == "gemini":
        from services import gemini_service

        return gemini_service.detect(img)

    model = _get_model()
    result = model.predict(img, conf=MIN_CONFIDENCE, verbose=False)[0]

    detections = []
    for box in result.boxes:
        detections.append({
            "class_id": int(box.cls[0]),
            "confidence": round(float(box.conf[0]), 4),
            "box": [round(v, 1) for v in box.xyxy[0].tolist()],
        })
    detections.sort(key=lambda d: d["confidence"], reverse=True)
    return detections

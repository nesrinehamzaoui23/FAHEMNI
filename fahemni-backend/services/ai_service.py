"""Reconnaissance des panneaux avec le modele YOLO (models/fahemni_yolo_best.pt).

- Le modele est charge une seule fois, au premier appel (pas au demarrage du serveur).
- Si ultralytics n'est pas installe ou si le modele est absent, on leve AIUnavailable :
  le reste de l'application (login, register...) continue de fonctionner.
"""
import io
import os
import threading

_BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.getenv("YOLO_MODEL_PATH", os.path.join(_BASE, "models", "fahemni_yolo_best.pt"))
MIN_CONFIDENCE = float(os.getenv("AI_MIN_CONFIDENCE", "0.40"))

_model = None
_lock = threading.Lock()


class AIUnavailable(Exception):
    """Le modele ne peut pas etre utilise (librairie ou fichier manquant)."""


class BadImage(Exception):
    """Le fichier envoye n'est pas une image lisible."""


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
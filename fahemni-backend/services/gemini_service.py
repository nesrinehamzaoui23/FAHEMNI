"""Reconnaissance des panneaux avec l'API Gemini de Google (palier gratuit) : aucun modèle à entraîner.

Le serveur Flask envoie la photo à Gemini et lui impose de répondre dans un format JSON strict :
un panneau = un identifiant pris dans la liste des 47 classes (services/sign_catalog.py), une boîte et un niveau
de certitude. Le reste de l'application (fiches FR/AR, historique, écrans) ne change donc pas.

La clé API reste sur le serveur (fichier .env). Elle ne doit JAMAIS être mise dans l'application mobile.
"""
import io
import os
from functools import lru_cache
from typing import Literal

from services.errors import AIBusy, AIUnavailable
from services.sign_catalog import load_classes

MAX_SIDE = 1280  # on réduit la photo avant l'envoi : plus rapide et moins de quota
CERTAINTY_SCORE = {"high": 0.95, "medium": 0.80, "low": 0.55}  # estimation du modèle, pas une probabilité mesurée
_RANK = {"low": 0, "medium": 1, "high": 2}
_cache = {}


# Les réglages sont lus au moment de l'appel (le fichier .env est chargé après les imports de app.py)
def _model_name():
    return os.getenv("GEMINI_MODEL", "gemini-3.8-flash")


def _min_certainty():
    value = os.getenv("GEMINI_MIN_CERTAINTY", "medium").lower()
    return value if value in _RANK else "medium"


def _timeout_ms():
    return int(float(os.getenv("GEMINI_TIMEOUT_S", "25")) * 1000)


def _api_key():
    return os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")


def is_configured():
    """Vrai si la clé est présente et la librairie installée (sans appeler l'API)."""
    if not _api_key():
        return False
    try:
        import google.genai  # noqa: F401
    except ImportError:
        return False
    return True


def _client():
    key = _api_key()
    if not key:
        raise AIUnavailable("GEMINI_API_KEY manquante dans le fichier .env")
    try:
        from google import genai
        from google.genai import types
    except ImportError as e:
        raise AIUnavailable("google-genai n'est pas installé (pip install -r requirements-gemini.txt)") from e
    if "client" not in _cache or _cache.get("key") != key:
        _cache["client"] = genai.Client(api_key=key, http_options=types.HttpOptions(timeout=_timeout_ms()))
        _cache["key"] = key
    return _cache["client"], types


@lru_cache(maxsize=1)
def _detection_model():
    """Format de réponse imposé à Gemini : label = l'un des 47 identifiants exacts."""
    from pydantic import create_model

    names = tuple(c["raw"] for c in load_classes())
    return create_model(
        "Detection",
        label=(Literal[names], ...),
        box_2d=(list[int], ...),  # [ymin, xmin, ymax, xmax] normalisé de 0 à 1000
        certainty=(Literal["high", "medium", "low"], ...),
    )


def _prompt():
    names = "\n".join(f"- {c['raw']}" for c in load_classes())
    return (
        "Tu es un expert du code de la route algérien. Analyse cette photo et repère les panneaux de "
        "signalisation et les feux tricolores visibles.\n"
        "Règles :\n"
        "- Utilise UNIQUEMENT les identifiants de la liste ci-dessous, copiés exactement.\n"
        "- Ignore les panneaux qui ne sont pas dans la liste et tout ce qui n'est pas un panneau.\n"
        "- box_2d = [ymin, xmin, ymax, xmax], coordonnées normalisées de 0 à 1000.\n"
        "- certainty : high si tu es sûr, medium si c'est probable, low si tu hésites.\n"
        "- Ne devine pas : s'il n'y a aucun panneau de la liste, renvoie une liste vide.\n\n"
        "Identifiants autorisés :\n" + names
    )


def _to_jpeg(img):
    img = img.copy()
    img.thumbnail((MAX_SIDE, MAX_SIDE))
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=85)
    return buf.getvalue()


def _pixel_box(box_2d, width, height):
    """[ymin, xmin, ymax, xmax] sur 0-1000 -> [x1, y1, x2, y2] en pixels (image entière si la boîte est invalide)."""
    try:
        ymin, xmin, ymax, xmax = (float(v) for v in box_2d)
        x1, x2 = sorted((min(max(xmin, 0), 1000), min(max(xmax, 0), 1000)))
        y1, y2 = sorted((min(max(ymin, 0), 1000), min(max(ymax, 0), 1000)))
        return [round(x1 / 1000 * width, 1), round(y1 / 1000 * height, 1),
                round(x2 / 1000 * width, 1), round(y2 / 1000 * height, 1)]
    except (TypeError, ValueError):
        return [0.0, 0.0, float(width), float(height)]


def detect(img):
    """img : image PIL RGB. Renvoie la même liste que le modèle YOLO :
    [{"class_id": 0, "confidence": 0.95, "box": [x1, y1, x2, y2]}, ...] triée par confiance."""
    client, types = _client()
    from google.genai import errors

    Detection = _detection_model()
    try:
        response = client.models.generate_content(
            model=_model_name(),
            contents=[types.Part.from_bytes(data=_to_jpeg(img), mime_type="image/jpeg"), _prompt()],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=list[Detection],
                temperature=0,
            ),
        )
    except errors.APIError as e:
        if e.code == 429:
            raise AIBusy("Quota gratuit Gemini atteint") from e
        if e.code in (400, 401, 403):
            raise AIUnavailable(f"Clé API Gemini refusée ou région non autorisée ({e.code})") from e
        raise AIUnavailable(f"Erreur Gemini {e.code}") from e
    except Exception as e:  # délai dépassé, réseau coupé...
        raise AIUnavailable(f"Appel Gemini impossible : {e}") from e

    items = response.parsed
    if items is None:  # secours : on lit le texte JSON nous-mêmes
        import json

        try:
            items = [Detection(**d) for d in json.loads(response.text or "[]")]
        except Exception as e:
            raise AIUnavailable("Réponse Gemini illisible") from e

    ids = {c["raw"]: c["id"] for c in load_classes()}
    wanted = _RANK[_min_certainty()]
    detections = []
    for it in items:
        if it.label not in ids or _RANK[it.certainty] < wanted:
            continue
        detections.append({
            "class_id": ids[it.label],
            "confidence": CERTAINTY_SCORE[it.certainty],
            "box": _pixel_box(it.box_2d, img.width, img.height),
        })
    detections.sort(key=lambda d: d["confidence"], reverse=True)
    return detections

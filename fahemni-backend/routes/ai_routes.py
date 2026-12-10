"""Routes IA : /api/ai/...

POST /api/ai/predict   (token)  champ multipart "image"  -> panneau reconnu + enregistrement historique
GET  /api/ai/history   (token)                           -> historique de l'utilisateur
GET  /api/ai/signs                                        -> catalogue des 47 panneaux
GET  /api/ai/status                                       -> le modele est-il utilisable ?
"""
import os
import uuid

from flask import Blueprint, current_app, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from extensions import db
from models import History, Sign
from services import ai_service
from services.sign_catalog import all_signs, class_info

ai_bp = Blueprint("ai", __name__, url_prefix="/api/ai")

MAX_IMAGE_BYTES = 10 * 1024 * 1024  # 10 Mo
ALLOWED_EXT = {".jpg", ".jpeg", ".png", ".webp", ".heic"}


def _error(message, status):
    return jsonify({"error": message}), status


def _to_app_sign(info, confidence):
    """Format attendu par l'ecran Resultat (meme forme que src/signs.js)."""
    return {
        "id": f"yolo-{info['class_id']}",
        "value": info["short"],
        "category": info["category"],
        "title": info["title"],
        "titleAr": info["title_ar"],
        "reliability": round(confidence * 100),
        "meaning": info["meaning"],
        "tips": info["tips"],
        "meaningAr": info["meaning_ar"],
        "tipsAr": info["tips_ar"],
    }


def _get_or_create_sign(info):
    sign = Sign.query.filter_by(class_id=info["class_id"], model_type="yolo").first()
    if sign is None:
        sign = Sign(class_id=info["class_id"], model_type="yolo", name=info["title"],
                    raw_label=info["raw"], category=info["category"], description=info["meaning"])
        db.session.add(sign)
        db.session.flush()
    return sign


def _save_upload(data, ext):
    folder = os.path.join(current_app.instance_path, "uploads")
    os.makedirs(folder, exist_ok=True)
    name = f"{uuid.uuid4().hex}{ext}"
    with open(os.path.join(folder, name), "wb") as f:
        f.write(data)
    return f"uploads/{name}"


@ai_bp.get("/status")
def status():
    return jsonify({"model": ai_service.provider(), "available": ai_service.is_available()})


@ai_bp.get("/signs")
def signs():
    return jsonify({"signs": all_signs()})


@ai_bp.post("/predict")
@jwt_required()
def predict():
    file = request.files.get("image")
    if file is None or not file.filename:
        return _error("Aucune image envoyée (champ 'image').", 400)

    ext = os.path.splitext(file.filename)[1].lower() or ".jpg"
    if ext not in ALLOWED_EXT:
        return _error("Format d'image non supporté.", 400)

    data = file.read(MAX_IMAGE_BYTES + 1)
    if len(data) > MAX_IMAGE_BYTES:
        return _error("Image trop lourde (10 Mo maximum).", 413)

    try:
        detections = ai_service.detect(data)
    except ai_service.BadImage:
        return _error("Image illisible.", 400)
    except ai_service.AIBusy as e:
        current_app.logger.warning("Quota IA atteint : %s", e)
        return _error("Le service d'analyse est très sollicité (quota gratuit atteint). Réessaie dans une minute.", 429)
    except ai_service.AIUnavailable as e:
        current_app.logger.error("IA indisponible : %s", e)
        return _error("La reconnaissance n'est pas disponible sur le serveur.", 503)

    if not detections:
        return jsonify({"detected": False, "message": "Aucun panneau reconnu sur cette image."}), 200

    # Enregistre toutes les detections de cette photo dans l'historique
    user_id = int(get_jwt_identity())
    analysis_id = uuid.uuid4().hex
    image_path = _save_upload(data, ext)
    results = []
    for d in detections:
        info = class_info(d["class_id"])
        sign = _get_or_create_sign(info)
        db.session.add(History(user_id=user_id, sign_id=sign.id, analysis_id=analysis_id,
                               model_type="yolo", confidence=d["confidence"], image_path=image_path))
        results.append({**_to_app_sign(info, d["confidence"]), "box": d["box"]})
    db.session.commit()

    return jsonify({
        "detected": True,
        "analysis_id": analysis_id,
        "sign": results[0],      # le plus sur -> affiche par l'ecran Resultat
        "detections": results,   # tous les panneaux trouves sur la photo
    }), 200


@ai_bp.get("/history")
@jwt_required()
def history():
    user_id = int(get_jwt_identity())
    rows = (History.query.filter_by(user_id=user_id)
            .order_by(History.created_at.desc()).limit(50).all())
    items = []
    for h in rows:
        item = h.to_dict()
        if h.sign is not None:
            item["app_sign"] = _to_app_sign(class_info(h.sign.class_id), h.confidence)
        items.append(item)
    return jsonify({"history": items})
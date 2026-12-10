"""Mot de passe oublie : /api/auth/forgot-password et /api/auth/reset-password

1. POST /api/auth/forgot-password  {email}
   -> si le compte existe, un code a 6 chiffres (valable 15 min) est envoye par e-mail.
   -> la reponse est toujours la meme (on ne revele pas quels e-mails ont un compte).
2. POST /api/auth/reset-password   {email, code, password}
   -> change le mot de passe si le code est bon. 5 essais maximum par code.
"""
import secrets
from datetime import datetime, timedelta, timezone

from flask import Blueprint, current_app, jsonify, request
from werkzeug.security import check_password_hash, generate_password_hash

from extensions import db
from models import User
from services import mailer
from validators import validate_email, validate_password

reset_bp = Blueprint("reset", __name__, url_prefix="/api/auth")

CODE_TTL = timedelta(minutes=15)
RESEND_DELAY = timedelta(seconds=60)
MAX_ATTEMPTS = 5
GENERIC_MESSAGE = "If an account exists for this email, a reset code has been sent."


class PasswordReset(db.Model):
    """Un code de reinitialisation (le code est stocke hache, jamais en clair)."""
    __tablename__ = "password_resets"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    code_hash = db.Column(db.String(255), nullable=False)
    expires_at = db.Column(db.DateTime, nullable=False)
    attempts = db.Column(db.Integer, default=0, nullable=False)
    used = db.Column(db.Boolean, default=False, nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)


def _now():
    # SQLite ne garde pas le fuseau : on compare en UTC "naif"
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _error(message, status, fields=None):
    body = {"error": message}
    if fields:
        body["fields"] = fields
    return jsonify(body), status


def _json():
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else None


def _text(data, key):
    value = data.get(key, "")
    return value.strip() if isinstance(value, str) else ""


@reset_bp.post("/forgot-password")
def forgot_password():
    data = _json()
    if data is None:
        return _error("Request body must be valid JSON.", 400)
    email = _text(data, "email").lower()
    err = validate_email(email)
    if err:
        return _error("Validation failed.", 400, {"email": err})

    user = User.query.filter_by(email=email).first()
    if user is None:
        return jsonify({"message": GENERIC_MESSAGE}), 200

    last = (PasswordReset.query.filter_by(user_id=user.id)
            .order_by(PasswordReset.created_at.desc()).first())
    if last and last.created_at.replace(tzinfo=None) > _now() - RESEND_DELAY:
        return _error("Please wait a minute before requesting a new code.", 429)

    # Un seul code valide a la fois
    PasswordReset.query.filter_by(user_id=user.id, used=False).update({"used": True})

    code = f"{secrets.randbelow(1_000_000):06d}"
    db.session.add(PasswordReset(user_id=user.id, code_hash=generate_password_hash(code),
                                 expires_at=_now() + CODE_TTL))
    db.session.commit()

    body = (
        f"Hello {user.name},\n\n"
        f"Your FAHEMNI password reset code is: {code}\n\n"
        "This code expires in 15 minutes.\n"
        "If you did not request this, you can ignore this email.\n\n"
        "— FAHEMNI"
    )
    try:
        mailer.send_email(user.email, "FAHEMNI - Password reset code", body)
    except Exception as e:  # SMTP refuse : on ne plante pas, on le dit clairement
        current_app.logger.error("Envoi e-mail impossible : %s", e)
        return _error("Could not send the email. Please try again later.", 503)

    return jsonify({"message": GENERIC_MESSAGE}), 200


@reset_bp.post("/reset-password")
def reset_password():
    data = _json()
    if data is None:
        return _error("Request body must be valid JSON.", 400)
    email = _text(data, "email").lower()
    code = _text(data, "code")
    password = data.get("password") if isinstance(data.get("password"), str) else ""

    fields = {
        "email": validate_email(email),
        "code": "" if (len(code) == 6 and code.isdigit()) else "Enter the 6-digit code.",
        "password": validate_password(password),
    }
    fields = {k: v for k, v in fields.items() if v}
    if fields:
        return _error("Validation failed.", 400, fields)

    invalid = ("Invalid or expired code.", 400, {"code": "Invalid or expired code."})
    user = User.query.filter_by(email=email).first()
    if user is None:
        return _error(*invalid)

    reset = (PasswordReset.query.filter_by(user_id=user.id, used=False)
             .order_by(PasswordReset.created_at.desc()).first())
    if reset is None or reset.expires_at < _now() or reset.attempts >= MAX_ATTEMPTS:
        return _error(*invalid)

    if not check_password_hash(reset.code_hash, code):
        reset.attempts += 1
        db.session.commit()
        return _error(*invalid)

    user.set_password(password)
    reset.used = True
    db.session.commit()
    return jsonify({"message": "Password updated. You can now log in."}), 200

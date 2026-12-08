from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from sqlalchemy.exc import IntegrityError
from extensions import db
from models import User
from validators import validate_name, validate_email, validate_password

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


def error(message, status, fields=None):
    body = {"error": message}
    if fields:
        body["fields"] = fields
    return jsonify(body), status


def get_json_body():
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else None


def as_text(data, key):
    value = data.get(key, "")
    return value if isinstance(value, str) else ""


@auth_bp.post("/register")
def register():
    data = get_json_body()
    if data is None:
        return error("Request body must be valid JSON.", 400)

    name, email, password = as_text(data, "name"), as_text(data, "email"), as_text(data, "password")
    fields = {
        "name": validate_name(name),
        "email": validate_email(email),
        "password": validate_password(password),
    }
    fields = {k: v for k, v in fields.items() if v}
    if fields:
        return error("Validation failed.", 400, fields)

    email = email.strip().lower()
    if User.query.filter_by(email=email).first():
        return error("An account with this email already exists.", 409, {"email": "Email already registered."})

    user = User(name=name.strip(), email=email)
    user.set_password(password)
    db.session.add(user)
    try:
        db.session.commit()
    except IntegrityError:  # two requests with the same email at the same time
        db.session.rollback()
        return error("An account with this email already exists.", 409, {"email": "Email already registered."})

    token = create_access_token(identity=str(user.id))
    return jsonify({"token": token, "user": user.to_dict()}), 201


@auth_bp.post("/login")
def login():
    data = get_json_body()
    if data is None:
        return error("Request body must be valid JSON.", 400)

    email, password = as_text(data, "email"), as_text(data, "password")
    fields = {"email": validate_email(email), "password": "" if password else "Password is required."}
    fields = {k: v for k, v in fields.items() if v}
    if fields:
        return error("Validation failed.", 400, fields)

    user = User.query.filter_by(email=email.strip().lower()).first()
    # Same message for unknown email and wrong password (do not reveal which accounts exist)
    if user is None or not user.check_password(password):
        return error("Incorrect email or password.", 401)

    token = create_access_token(identity=str(user.id))
    return jsonify({"token": token, "user": user.to_dict()}), 200


@auth_bp.get("/me")
@jwt_required()
def me():
    user = db.session.get(User, int(get_jwt_identity()))
    if user is None:
        return error("User not found.", 404)
    return jsonify({"user": user.to_dict()}), 200

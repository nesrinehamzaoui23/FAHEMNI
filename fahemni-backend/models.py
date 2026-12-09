
from datetime import datetime, timezone
from werkzeug.security import generate_password_hash, check_password_hash
from extensions import db


# =========================
# USER
# =========================
class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )

    # Relations
    history = db.relationship("History", back_populates="user",
                              cascade="all, delete-orphan")

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email
        }


# =========================
# SIGN
# =========================
class Sign(db.Model):
    __tablename__ = "signs"

    id = db.Column(db.Integer, primary_key=True)

    # Identifiant de la classe dans le modèle
    class_id = db.Column(db.Integer, nullable=False)

    # keras ou yolo
    model_type = db.Column(db.String(20), nullable=False)

    name = db.Column(db.String(150), nullable=False)
    raw_label = db.Column(db.String(150))
    category = db.Column(db.String(100))
    description = db.Column(db.Text)
    image = db.Column(db.String(255))

    __table_args__ = (
        db.UniqueConstraint(
            "class_id", "model_type",
            name="unique_sign_class_per_model"
        ),
    )

    history = db.relationship("History", back_populates="sign")

    def to_dict(self):
        return {
            "id": self.id,
            "class_id": self.class_id,
            "model_type": self.model_type,
            "name": self.name,
            "category": self.category,
            "description": self.description,
            "image": self.image
        }


# =========================
# HISTORY
# =========================
class History(db.Model):
    __tablename__ = "history"

    id = db.Column(db.Integer, primary_key=True)

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=False
    )

    sign_id = db.Column(
        db.Integer,
        db.ForeignKey("signs.id"),
        nullable=True
    )

    # Identifie une analyse commune, utile pour plusieurs détections YOLO
    analysis_id = db.Column(db.String(100), nullable=True, index=True)

    model_type = db.Column(db.String(20), nullable=False)
    confidence = db.Column(db.Float, nullable=False)

    image_path = db.Column(db.String(500))

    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    # Relations
    user = db.relationship("User", back_populates="history")
    sign = db.relationship("Sign", back_populates="history")

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "sign_id": self.sign_id,
            "analysis_id": self.analysis_id,
            "model_type": self.model_type,
            "confidence": self.confidence,
            "image_path": self.image_path,
            "created_at": self.created_at.isoformat(),
            "sign": self.sign.to_dict() if self.sign else None
        }

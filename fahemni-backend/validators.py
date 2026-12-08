import re

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")

# Same rules as the React Native app (src/validation.js)


def validate_name(v):
    return "" if len(v.strip()) >= 3 else "Enter your full name (3+ characters)."


def validate_email(v):
    if not v.strip():
        return "Email is required."
    return "" if EMAIL_RE.match(v.strip()) else "Enter a valid email address."


def validate_password(v):
    if not v:
        return "Password is required."
    return "" if len(v) >= 8 else "Use at least 8 characters."

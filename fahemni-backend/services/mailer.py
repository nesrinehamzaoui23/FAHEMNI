"""Envoi d'e-mails (SMTP). Utilise un compte Gmail avec un "mot de passe d'application".

Variables a mettre dans fahemni-backend/.env :
    MAIL_USERNAME=ton.adresse@gmail.com
    MAIL_PASSWORD=xxxx xxxx xxxx xxxx      (mot de passe d'application Google, PAS ton mot de passe Gmail)
    MAIL_FROM=FAHEMNI <ton.adresse@gmail.com>   (optionnel)
    MAIL_SERVER=smtp.gmail.com                  (optionnel)
    MAIL_PORT=587                               (optionnel)

Si MAIL_USERNAME / MAIL_PASSWORD sont absents, l'e-mail n'est pas envoye :
son contenu est affiche dans le terminal Flask (pratique pour tester).
"""
import logging
import os
import smtplib
import ssl
from email.message import EmailMessage

log = logging.getLogger(__name__)


def is_configured():
    return bool(os.getenv("MAIL_USERNAME") and os.getenv("MAIL_PASSWORD"))


def send_email(to, subject, body):
    """Envoie un e-mail texte. Renvoie True si envoye, False si affiche dans le terminal.
    Leve une exception si le serveur SMTP refuse (mauvais identifiants, pas d'internet...)."""
    if not is_configured():
        print("\n" + "=" * 60)
        print(f"[MAIL NON CONFIGURE] E-mail pour {to}")
        print(f"Sujet : {subject}\n\n{body}")
        print("=" * 60 + "\n", flush=True)
        return False

    username = os.getenv("MAIL_USERNAME")
    msg = EmailMessage()
    msg["From"] = os.getenv("MAIL_FROM", f"FAHEMNI <{username}>")
    msg["To"] = to
    msg["Subject"] = subject
    msg.set_content(body)

    server = os.getenv("MAIL_SERVER", "smtp.gmail.com")
    port = int(os.getenv("MAIL_PORT", "587"))
    with smtplib.SMTP(server, port, timeout=15) as smtp:
        smtp.starttls(context=ssl.create_default_context())
        smtp.login(username, os.getenv("MAIL_PASSWORD").replace(" ", ""))
        smtp.send_message(msg)
    log.info("E-mail envoye a %s", to)
    return True

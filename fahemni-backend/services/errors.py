"""Exceptions partagées par les services de reconnaissance (YOLO local ou API Gemini)."""


class AIUnavailable(Exception):
    """Le moteur de reconnaissance ne peut pas être utilisé (clé, librairie ou fichier manquant, API en panne)."""


class AIBusy(AIUnavailable):
    """Quota gratuit atteint : il faut réessayer un peu plus tard."""


class BadImage(Exception):
    """Le fichier envoyé n'est pas une image lisible."""

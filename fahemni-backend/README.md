#Fahmni frontend (react native /expo)
## telecharger les packages 
  npx expo install expo-secure-store expo-image-picker

  ## execution 
    npx expo start -c 






# Fahmni backend (Flask + SQLite)

## Lancer
    python -m venv venv
    venv\Scripts\activate
    pip install -r requirements.txt
    copy .env.example .env
    python app.py

API: http://localhost:5000  (le fichier SQLite `instance/fahmni.db` est cree automatiquement)

## Tests automatiques
    python -m pytest -v

## Endpoints
| Methode | URL | Corps | Succes |
|---|---|---|---|
| POST | /api/auth/register | name, email, password | 201 {token, user} |
| POST | /api/auth/login | email, password | 200 {token, user} |
| GET | /api/auth/me | header Authorization: Bearer <token> | 200 {user} |
| GET | /api/health | - | 200 {status} |

## Erreurs (toujours en JSON)
- 400 {"error", "fields": {"email": "..."}}  validation
- 401 {"error"}  mauvais identifiants / token manquant, invalide ou expire
- 409 {"error", "fields": {"email": "..."}}  email deja utilise
- 404 / 405 / 500 {"error"}

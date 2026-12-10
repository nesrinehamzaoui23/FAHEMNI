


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

# FAHEMNI — Mot de passe oublié + Terms and Conditions

**Auteur :** Taha BOUGUERROUMI
**Contenu :** 2 fonctionnalités qui ne marchaient pas dans l'app :

1. le lien **« Forgot Password? »** de l'écran Login ne faisait rien ;
2. le lien **« Terms and Conditions »** de l'écran Register ne faisait rien.

Les deux fonctionnent maintenant. **Ton code n'a presque pas été touché** : 1 ligne dans `login.js`, 1 ligne dans `register.js`, quelques lignes dans `app.py` et `App.js`. Tout le reste est dans de nouveaux fichiers.

---

## 1. Les fichiers

### Nouveaux fichiers

| Fichier | Rôle |
|---|---|
| `fahemni-backend/services/mailer.py` | Envoie un e-mail via Gmail (SMTP). Si Gmail n'est pas configuré, affiche l'e-mail dans le terminal Flask au lieu de l'envoyer |
| `fahemni-backend/routes/reset_routes.py` | Les 2 routes du mot de passe oublié, plus la table `password_resets` |
| `fahemni-backend/tests/test_reset.py` | 7 tests automatiques |
| `fahemni-frontend/src/passwordReset.js` | Appels au serveur depuis l'app |
| `fahemni-frontend/src/pages/forgotPassword.js` | Écran « Forgot Password » en 2 étapes |
| `fahemni-frontend/src/pages/terms.js` | Écran « Terms and Conditions » |

### Tes fichiers modifiés (changements repérés par `[RESET]` ou `[TERMS]`)

| Fichier | Changement |
|---|---|
| `fahemni-backend/app.py` | +2 lignes : import et enregistrement de `reset_bp` |
| `fahemni-frontend/src/pages/login.js` | 1 ligne : ajout de `onPress` sur « Forgot Password? » |
| `fahemni-frontend/src/pages/register.js` | 1 ligne : ajout de `onPress` sur « Terms and Conditions » |
| `fahemni-frontend/App.js` | +4 lignes : import et enregistrement des écrans `ForgotPassword` et `Terms` |

---

## 2. Comment marche « Forgot Password »

### Le parcours dans l'app

1. **Login :** l'utilisateur appuie sur **Forgot Password?**.
2. **Étape 1 :** il saisit son e-mail et appuie sur **Send code**.
3. **Étape 2 :** il reçoit un **code à 6 chiffres** par e-mail. Il saisit ce code, son nouveau mot de passe et sa confirmation, puis appuie sur **Change password**.
4. Il revient à l'écran Login, avec son e-mail déjà rempli, et se connecte avec le nouveau mot de passe.

### Les 2 routes du serveur

**`POST /api/auth/forgot-password`**
- **Corps :** `{ "email": "..." }`
- **Ce que fait le serveur :**
  1. Si le compte existe, il crée un code à 6 chiffres valable **15 minutes**.
  2. Il enregistre ce code **haché** (jamais en clair) dans la table `password_resets`.
  3. Il envoie le code par e-mail.
- **Réponse :** toujours le même message, que le compte existe ou non (`If an account exists for this email, a reset code has been sent.`). Ça évite de révéler quels e-mails ont un compte.

**`POST /api/auth/reset-password`**
- **Corps :** `{ "email": "...", "code": "123456", "password": "nouveau123" }`
- **Ce que fait le serveur :** il vérifie le code, puis change le mot de passe avec `user.set_password()` (la même fonction que pour l'inscription).

### Sécurité

| Règle | Pourquoi |
|---|---|
| Code de 6 chiffres aléatoire (`secrets`) | Impossible à deviner à l'avance |
| Code stocké haché | Même en lisant la base, on ne voit pas le code |
| Valable 15 minutes | Un vieux code ne sert plus |
| Utilisable une seule fois | Impossible de le réutiliser |
| 5 essais maximum par code | Empêche de tester les codes un par un |
| 1 demande par minute maximum | Empêche d'envoyer 100 e-mails d'un coup |
| Même réponse si l'e-mail n'existe pas | Ne révèle pas qui a un compte |
| Nouveau mot de passe d'au moins 8 caractères | La même règle (`validate_password`) que pour l'inscription |

### Codes de réponse

| Code | Signification |
|---|---|
| `200` | OK |
| `400` | Champ invalide, ou code faux ou expiré |
| `429` | Nouvelle demande trop rapide (moins d'une minute) |
| `503` | Gmail a refusé d'envoyer l'e-mail |

---

## 3. Configurer l'envoi d'e-mails (Gmail)

**Sans configuration, ça marche quand même :** le code s'affiche dans le terminal Flask.
```
============================================================
[MAIL NON CONFIGURE] E-mail pour test@test.com
Sujet : FAHEMNI - Password reset code

Hello Taha,
Your FAHEMNI password reset code is: 519404
...
```

**Pour un vrai envoi par e-mail :**
1. Sur le compte Gmail qui enverra les e-mails, active la **validation en deux étapes** (https://myaccount.google.com/security).
2. Crée un **mot de passe d'application** nommé « FAHEMNI » sur https://myaccount.google.com/apppasswords. Google donne alors un code de 16 lettres.
3. Ajoute ces lignes dans `fahemni-backend/.env` :
   ```
   MAIL_USERNAME=adresse@gmail.com
   MAIL_PASSWORD=abcd efgh ijkl mnop
   ```
4. Relance `python app.py`.

> **Important :** ne mets **jamais** ton vrai mot de passe Gmail, seulement le mot de passe d'application. Le fichier `.env` n'est jamais poussé sur GitHub (il est dans `.gitignore`).

---

## 4. L'écran « Terms and Conditions »

- **Accès :** depuis Register, appuyer sur le lien souligné **Terms and Conditions**.
- **Contenu :** 7 sections courtes, en anglais comme l'écran Register :
  1. présentation de l'app ;
  2. compte ;
  3. photos et historique ;
  4. fiabilité de l'IA (« ne remplace pas le code de la route ; ne pas utiliser en conduisant ») ;
  5. données personnelles ;
  6. usage correct ;
  7. modifications.
- **Retour :** le bouton **I understand** ramène au formulaire.
- **Case à cocher :** son fonctionnement ne change pas. Elle reste obligatoire pour créer un compte.

> **À relire ensemble avant la soutenance :** les textes sont dans le tableau `SECTIONS` de `src/pages/terms.js`. On peut ajouter le nom de l'université ou un e-mail de contact.

---

## 5. Installation

### Copier les fichiers

Dézippe, puis copie le contenu du dossier dans le projet, en remplaçant les fichiers existants.

> **Attention à `app.py` et `App.js`.** Ces deux fichiers contiennent aussi les lignes de ma partie **reconnaissance des panneaux** (`[IA]` : `ai_bp`, écrans `History` et `Signs`).
> - **Si tu as déjà ma partie IA**, remplace-les directement.
> - **Sinon**, ne les remplace pas : ajoute seulement les lignes `[RESET]` et `[TERMS]` à la main (section 6).

### Lancer

```powershell
# Serveur
cd fahemni-backend
venv\Scripts\activate
python -m pytest -v
python app.py

# App (autre terminal)
cd fahemni-frontend
npx expo start -c
```

Aucun nouveau package n'est à installer : tout utilise des librairies déjà présentes (`smtplib` est inclus dans Python).

---

## 6. Si tu dois ajouter les lignes à la main

**`fahemni-backend/app.py`**
```python
# en haut, avec les autres imports
from routes.reset_routes import reset_bp  # [RESET] mot de passe oublie

# dans create_app(), après app.register_blueprint(auth_bp)
    app.register_blueprint(reset_bp)  # [RESET]
```

**`fahemni-frontend/App.js`**
```js
// en haut, avec les autres imports
import ForgotPasswordScreen from './src/pages/forgotPassword'; // [RESET]
import TermsScreen from './src/pages/terms'; // [TERMS]

// dans <Stack.Navigator>, avec les autres écrans
<Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
<Stack.Screen name="Terms" component={TermsScreen} />
```

**`fahemni-frontend/src/pages/login.js`**, ligne du lien « Forgot Password? » :
```js
<Pressable style={styles.forgot} onPress={() => navigation.navigate('ForgotPassword', { email })}>
```

**`fahemni-frontend/src/pages/register.js`**, ligne du lien « Terms and Conditions » :
```js
I agree to the <Text style={styles.link} onPress={() => navigation.navigate('Terms')}>Terms and Conditions</Text>
```

---

## 7. Comment vérifier que tout marche

| Test | Résultat attendu |
|---|---|
| `python -m pytest -v` | Tous les tests passent, dont les 7 de `test_reset.py` |
| Login → Forgot Password? → ton e-mail → Send code | Passage à l'étape 2. Le code arrive par e-mail, ou s'affiche dans le terminal Flask |
| Saisir le bon code et un nouveau mot de passe | Message « Password updated », puis retour au Login |
| Se connecter avec le nouveau mot de passe | Ça marche (et l'ancien ne marche plus) |
| Saisir un mauvais code | « Invalid or expired code. » |
| Redemander un code tout de suite | « Please wait a minute… » |
| Register → Terms and Conditions | La page s'ouvre, et « I understand » ramène au formulaire |

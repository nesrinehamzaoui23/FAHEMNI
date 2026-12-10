# CHANGES — Sélecteur FR/AR, « Écouter » et catalogue

## Cause du bug FR/AR

L'app n'avait **aucun mécanisme i18n**. La langue était un `useState('FR')` **local** à l'écran Scanner (`scan.js`) : elle se perdait dès qu'on quittait l'écran et n'était jamais sauvegardée. Elle n'était transmise qu'à l'écran Résultat, par un paramètre de navigation, et n'y servait qu'au bouton Écouter, qui ne lisait que le titre arabe. Le Catalogue et l'Historique l'ignoraient complètement (`lang: 'FR'` et `fr-FR` en dur). De plus, le backend ne fournissait que le **titre** en arabe : il n'y avait ni description ni conseils.

## Fichiers modifiés ou créés

| Fichier | Type |
|---|---|
| `fahemni-frontend/src/i18n.js` | **créé** |
| `fahemni-frontend/src/speech.js` | **créé** |
| `fahemni-frontend/App.js` | modifié |
| `fahemni-frontend/src/pages/scan.js` | modifié |
| `fahemni-frontend/src/pages/result.js` | modifié |
| `fahemni-frontend/src/pages/signsList.js` | modifié (langue + style) |
| `fahemni-frontend/src/pages/history.js` | modifié |
| `fahemni-frontend/src/components/signBadge.js` | modifié (1 mot) |
| `fahemni-frontend/src/signs.js` | modifié (panneau de démo) |
| `fahemni-backend/services/sign_catalog.py` | modifié (ajouts, option 1 validée) |
| `fahemni-backend/routes/ai_routes.py` | modifié (2 lignes ajoutées) |

Aucune dépendance ajoutée, aucun fichier, composant, route ou variable renommé.

## Détail par fichier

### `src/i18n.js` (nouveau)
- `LanguageProvider` + hook `useLang()`, sur le même modèle que `theme.js`. Le hook donne `lang`, `setLang`, `t(key)`, `tCat(categorie)`, `isRTL`, ainsi que `dir` (styles `text`, `row` et `start` qui suivent le sens de lecture).
- Dictionnaires `STRINGS.FR` / `STRINGS.AR` : libellés des écrans, boutons et catégories.
- `signText(sign, lang)` : renvoie le titre, la description et les conseils dans la langue choisie, avec le français comme secours. Accepte les deux formats du serveur (`title_ar` et `titleAr`).
- Langue mémorisée sous la clé `fahmni_lang` : SecureStore sur mobile (via `storage.js`), `localStorage` sur le web. Sur le web, l'attribut `<html lang>` est aussi mis à jour.

### `src/speech.js` (nouveau)
- `normalizeForSpeech(text, lang)` : appliquée **uniquement** au texte envoyé à la voix.
  - `km/h` est traité avant `km` ; `m` et `t` ne sont remplacés qu'après un nombre.
  - En arabe, `كم/س`, `كم` et `م` sont aussi gérés, puisque le texte arabe affiché utilise ces unités.
  ```
  FR  "Limitation de vitesse à 60 km/h"  →  "Limitation de vitesse à 60 kilomètres par heure"
  AR  "تحديد السرعة بـ 60 كم/س"           →  "تحديد السرعة بـ 60 كيلومتر في الساعة"
  ```
- `speak(text, lang, { onStart, onEnd })` :
  - appelle d'abord `Speech.stop()` (pas de voix qui se chevauchent) ;
  - choisit la voix via `Speech.getAvailableVoicesAsync()` (`fr-FR`, ou `ar-SA` / toute voix `ar-*`), avec quelques nouvelles tentatives tant que la liste des voix n'est pas encore chargée (web : `voiceschanged`) ;
  - si aucune voix arabe n'est installée, affiche un message clair (`Alert`) au lieu de rester silencieux.

### `App.js`
```diff
+import { LanguageProvider } from './src/i18n';
 ...
-        <AuthProvider>
-          <Root />
-        </AuthProvider>
+        <LanguageProvider>
+          <AuthProvider>
+            <Root />
+          </AuthProvider>
+        </LanguageProvider>
```

### `src/pages/scan.js`
```diff
-  const [lang, setLang] = useState('FR');
+  const { lang, setLang, t } = useLang(); // langue globale (partagée et mémorisée)
```
Les libellés visibles (« Vise un panneau », la consigne, la caméra et les onglets) passent par `t()`.

### `src/pages/result.js`
```diff
-  const listen = () => {
-    Speech.stop();
-    if (lang === 'AR') Speech.speak(sign.titleAr, { language: 'ar' });
-    else Speech.speak(`${sign.title}. ${sign.meaning}`, { language: 'fr-FR' });
-  };
+  const txt = signText(sign, lang);
+  const listen = () => {
+    if (speaking) { stop(); setSpeaking(false); return; }
+    speak(`${txt.title}. ${txt.meaning}`, lang, { onStart: ..., onEnd: ... });
+  };
```
- Catégorie, titre, description, conseils, « Fiabilité », boutons et partage sont dans la langue choisie. Sous le titre, le nom s'affiche en petit dans l'autre langue.
- En arabe : texte aligné à droite et `writingDirection: 'rtl'`, lignes en `row-reverse`.
- Le bouton Écouter devient « Arrêter » sur fond jaune pendant la lecture. La voix s'arrête quand on quitte l'écran.

### `src/pages/signsList.js` (Catalogue)
Langue :
```diff
-  Speech.speak(`${s.title}. ${s.meaning}`, { language: 'fr-FR' });
+  const txt = signText(s, lang);
+  speak(`${txt.title}. ${txt.meaning}`, lang, { onStart: ..., onEnd: ... });
```
Le titre, les filtres de catégorie (`tCat`), la description, les conseils et les boutons sont traduits, avec le sens RTL en arabe.

Style :
- **Grille responsive** : `numColumns = floor((largeur + 12) / (220 + 12))`, soit 1 colonne sur mobile, 3 sur tablette (768 px) et 4 ou plus sur desktop. Écart régulier de 12 px.
- **Cartes** : fond `surface` (blanc en thème clair), coins arrondis de 14 px, ombre douce (`boxShadow`), padding de 14 px.
- **Survol / appui** : `translateY(-4)` et ombre plus forte, avec une transition de 180 ms sur le web.
- **Panneau** : centré dans une case de taille fixe (64×64), badge de taille homogène (52).
- **Textes et catégorie** : nom en gras (800), description et conseils en gris ; la catégorie devient un badge coloré (rouge, bleu ou nuit selon la catégorie).
- **Bouton 🔊 Écouter** : fond jaune, bien visible. Pendant la lecture, il passe en « Arrêter » sur fond nuit.

### `src/pages/history.js`
```diff
-      onPress={() => navigation.navigate('Result', { sign: item.app_sign, lang: 'FR' })}
+      onPress={() => navigation.navigate('Result', { sign: item.app_sign, lang })}
```
Le titre du panneau, l'en-tête, la date (« à » / « على الساعة »), le message vide et le bouton Réessayer suivent la langue.

### `src/components/signBadge.js`
```diff
-const BORDER = {
+export const BORDER = {
```
Ce changement permet de réutiliser les couleurs par catégorie pour les badges du catalogue.

### `src/signs.js` (panneau de démo)
Ajout de `meaningAr` et `tipsAr`.

### Backend : `services/sign_catalog.py` et `routes/ai_routes.py`
Ce ne sont que des ajouts, et aucun champ existant n'est modifié :
```diff
  "Att-STOP": {
      ...
      "tips": ["L'arrêt doit être total, même si la route semble libre."],
+     "meaning_ar": "توقف تام إجباري عند الخط، ثم إفساح الطريق للعربات القادمة على الطريق التي ستدخلها.",
+     "tips_ar": ["يجب أن يكون التوقف تامًا حتى وإن بدت الطريق خالية."],
  },
```
- Tous les panneaux sont couverts : 39 entrées, plus `_speed()` pour les 8 limitations de vitesse, soit 47 au total.
- `class_info()` renvoie `meaning_ar` et `tips_ar`, et `_to_app_sign()` renvoie `meaningAr` et `tipsAr`.
- ⚠️ Les textes arabes sont à relire avant la soutenance, comme le reste du catalogue (voir la docstring du fichier).

## Vérifications effectuées
- `npx expo export --platform web` : compile sans erreur.
- `npx expo lint` : aucune nouvelle erreur. Les 13 erreurs restantes existaient déjà (`splash.js` et `load()` dans `signsList.js`).
- `pytest tests/test_ai.py` : 8/8 OK.
- `normalizeForSpeech` testée sur `50 km/h`, `60km/h`, `2 km`, `150 m`, `3,5 t`, `60 كم/س`. Les textes déjà en toutes lettres et le mot « كم » sans nombre ne sont pas modifiés.
- **Non testé par moi** : le rendu à l'écran et la voix sur un vrai appareil (à faire avec les étapes ci-dessous).

## Comment tester
1. Redémarrer le backend (pour qu'il serve les nouveaux champs arabes), puis lancer `npx expo start` dans `fahemni-frontend`.
2. Écran **Scanner** : appuyer sur `FR | عربي`. Les libellés et les onglets passent en arabe.
3. Onglet **Panneaux** : les titres, filtres, descriptions et le bouton « استمع » sont en arabe et alignés à droite. Revenir, repasser en FR et vérifier que tout redevient français.
4. Dans le catalogue, ouvrir **« Limitation de vitesse à 60 km/h »** et appuyer sur Écouter :
   - en FR, on doit entendre « 60 kilomètres par heure » ;
   - en AR, on doit entendre « 60 كيلومتر في الساعة » ;
   - la voix n'épelle jamais « k-m-h ».
5. Appuyer sur Écouter d'une carte, puis d'une autre : la première lecture s'arrête. Le bouton actif affiche « Arrêter ».
6. Si aucune voix arabe n'est installée : un message s'affiche. L'installer via Réglages → Synthèse vocale.
7. Fermer puis rouvrir l'app : la langue choisie est conservée.
8. Scanner ou importer une photo (ou utiliser le mode démo) : l'écran **Résultat** est dans la langue choisie. Même chose quand on ouvre un élément de l'**Historique**.
9. Catalogue sur tablette ou sur le web (`npx expo start --web`) : la grille affiche plusieurs colonnes, et les cartes se soulèvent au survol.

---

# Mise à jour 2 — Panneau affiché identique au panneau scanné

## Cause
L'écran Résultat dessinait **toujours le même rond rouge** (`SpeedSign`) et y écrivait le symbole court. Un panneau de danger (triangle) ressemblait donc à une limitation de vitesse. `SignBadge` (catalogue et historique) était lui aussi un simple rond. Le serveur renvoyait pourtant déjà la position du panneau dans la photo (`box`), mais le frontend ne s'en servait pas. Le modèle et le backend n'ont **pas** été modifiés.

## Fichiers
| Fichier | Type |
|---|---|
| `fahemni-frontend/src/components/detectedSign.js` | **créé** |
| `fahemni-frontend/src/components/signBadge.js` | modifié (dessin réécrit, mêmes nom et props, plus `id` en option) |
| `fahemni-frontend/src/pages/result.js` | modifié |
| `fahemni-frontend/src/pages/scan.js` | modifié |
| `fahemni-frontend/src/pages/signsList.js` | modifié (1 ligne) |
| `fahemni-frontend/src/pages/history.js` | modifié (1 ligne) |

## Détail
### `src/components/detectedSign.js` (nouveau)
- Affiche **la zone de la photo où le modèle a trouvé le panneau** : un carré centré sur `box`, avec 15 % de marge.
- Le recadrage se fait à l'affichage (`Image` dans une `View` en `overflow: hidden`), sans librairie.
- Les dimensions viennent de la caméra ou de la galerie, sinon de `Image.getSize`. Si la photo est tournée (EXIF), largeur et hauteur sont inversées automatiquement.

### `src/components/signBadge.js`
Avant, le composant dessinait un rond pour tous les panneaux. Maintenant, la forme suit le numéro de classe (avec la catégorie en secours) :

| Panneaux | Forme |
|---|---|
| Danger | triangle blanc à bord rouge |
| Cédez le passage | triangle pointe en bas |
| STOP | octogone rouge |
| Route prioritaire | losange jaune et blanc |
| Interdictions et vitesses | rond blanc à bord rouge |
| Sens interdit | disque rouge avec barre blanche |
| Stationnement et arrêt interdits | disque bleu à bord rouge, barre ou croix |
| Obligations | disque bleu |
| Indications | carré bleu |
| Feux | boîtier avec lampe rouge ou verte |

Tout est dessiné avec des `View`, sans librairie.

### `src/pages/result.js`
```diff
-function SpeedSign({ value, size = 120, styles }) {
-  return ( <View style={styles.signOuter}> ... rond rouge ... </View> );
-}
+function SpeedSign({ sign, size = 120 }) {
+  return <SignBadge value={sign.value} category={sign.category} id={sign.id} size={size} />;
+}
 ...
-            <SpeedSign value={sign.value} styles={styles} />
+            {imageUri && sign.box ? (
+              <DetectedSign uri={imageUri} box={sign.box} width={imageSize?.width} height={imageSize?.height}
+                size={150} style={styles.detected} fallback={<SpeedSign sign={sign} />} />
+            ) : (
+              <SpeedSign sign={sign} />
+            )}
```
- Après un scan, l'en-tête montre **la vraie plaque détectée**. Pour l'Historique et le mode démo, il n'y a pas de position disponible : c'est le dessin réaliste qui s'affiche.
- La petite icône à côté du titre utilise le dessin réaliste.

### `src/pages/scan.js`
```diff
-  const analyze = async (uri) => {
+  const analyze = async (uri, imageSize) => {
 ...
-        navigation.navigate('Result', { sign: data.sign, lang, imageUri: uri });
+        navigation.navigate('Result', { sign: data.sign, lang, imageUri: uri, imageSize });
```
Les appels passent `{ width, height }` de la photo (caméra) ou de l'image choisie (galerie).

### `signsList.js` / `history.js`
Ajout de `id={...}` sur `<SignBadge>`, pour que chaque panneau ait sa bonne forme.

## Vérifications
- Compilation web OK. Lint : aucune erreur dans les fichiers modifiés.
- Les 47 formes ont été vérifiées visuellement sur un aperçu web temporaire (supprimé ensuite).
- **Non testé par moi** : le recadrage sur une vraie photo de téléphone. Voir l'étape 1 ci-dessous.

## Comment tester
1. Scanner ou importer la photo d'un panneau de danger : en haut de l'écran Résultat, on doit voir **le panneau découpé dans la photo**. L'icône à côté du titre doit être un **triangle**.
2. Faire de même avec un STOP (octogone), une limitation de vitesse (rond rouge) et un panneau d'obligation (disque bleu).
3. Ouvrir le Catalogue et l'Historique : chaque panneau a sa forme réelle.
4. Mode démo et Historique : pas de position disponible, donc le dessin réaliste s'affiche à la place de la photo.

## Limite
Les symboles intérieurs (flèches, « ! », « P ») restent des caractères. Sans librairie de dessin vectoriel, impossible de reproduire les pictogrammes officiels (enfants, rochers, animal…). Sur l'écran Résultat après un scan, la photo recadrée montre le vrai pictogramme.

---

# Mise à jour 3 — Icône à côté du titre retirée

- `src/pages/result.js` : retrait de la petite icône dessinée à côté du titre. Le dessin ne peut pas reproduire fidèlement le pictogramme de chaque panneau (par exemple le « + » au lieu du symbole d'intersection). La vraie plaque reste affichée en haut de l'écran.
  ```diff
   <View style={[styles.titleRow, dir.row]}>
  -  <SpeedSign sign={sign} size={40} />
     <Text style={[styles.title, dir.text]}>{txt.title}</Text>
  ```
- Correction de l'affichage arabe : `letterSpacing` séparait les lettres liées (« ا لمعنى »).
  - Les titres de section de `result.js` passent à `letterSpacing: 0` en arabe.
  - Le badge de catégorie de `signsList.js` n'a plus de `letterSpacing`.

**Tester** : scanner un panneau en arabe. Le titre s'affiche seul, sans icône, et « المعنى » / « تذكّر » sont écrits sans coupure.

---

# Mise à jour 4 — Toute l'application en FR / AR

## Avant
Seuls le Scanner, le Résultat, le Catalogue et l'Historique suivaient la langue, et elle ne se choisissait que depuis le Scanner. Les autres écrans avaient leurs textes en dur :
- Connexion, Inscription, Mot de passe oublié, Profil et CGU en **anglais** ;
- Accueil et Splash en **français** ;
- les alertes du Scanner et les messages d'erreur (formulaires, réseau, serveur) en anglais ou en français.

## Fichiers
| Fichier | Type |
|---|---|
| `src/components/langSwitch.js` | **créé** : sélecteur `FR \| عربي` |
| `src/i18n.js` | clés de tous les écrans, CGU FR/AR, table `MESSAGES` + `tMsg()`, styles `dir.end` / `dir.back` / `dir.noSpacing` |
| `src/components/input.js` | sens de droite à gauche + erreurs traduites |
| `src/pages/login.js`, `register.js`, `forgotPassword.js`, `profile.js`, `welcome.js`, `splash.js`, `terms.js` | textes traduits + sens de droite à gauche |
| `src/pages/scan.js` | alertes traduites, en-tête et onglets inversés en arabe |
| `src/pages/result.js`, `signsList.js`, `history.js` | bouton retour inversé en arabe, erreurs traduites |

`validation.js`, `api.js`, `passwordReset.js` et le backend ne sont **pas** modifiés.

## Détail
### Choix de la langue
- Nouveau composant `LangSwitch`, affiché sur **Connexion**, **Inscription**, **Accueil** et **Profil** (ligne « Langue / اللغة »).
- Le bouton de l'écran Scanner reste en place.
- La langue est commune à toute l'app et mémorisée.

### Traductions
Exemple sur l'écran de connexion :
```diff
-              <Text style={styles.title}>Welcome Back!</Text>
+              <Text style={[styles.title, dir.text]}>{t('login.title')}</Text>
 ...
-              <Button label={loading ? 'Please wait...' : 'Login'} onPress={submit} />
+              <Button label={loading ? t('wait') : t('login.submit')} onPress={submit} />
```
- Les écrans qui étaient en anglais passent en **français** ou en **arabe**.
- **Messages d'erreur** : `tMsg(message)` traduit à l'affichage les messages connus de `validation.js`, du réseau et du serveur. Exemple : « Incorrect email or password. » devient « E-mail ou mot de passe incorrect. » / « البريد الإلكتروني أو كلمة المرور غير صحيحة. ». Un message inconnu s'affiche tel quel.
- **CGU** : le texte anglais est déplacé dans `i18n.js` (clé `terms.sections`) et traduit en FR et en AR. Les constantes `SECTIONS` et `LAST_UPDATE` de `terms.js`, devenues inutiles, sont supprimées.
  ```diff
  -        {SECTIONS.map((s) => (
  +        {t('terms.sections').map((s) => (
  ```
  ⚠️ Les CGU en arabe sont à relire.

### Arabe : sens de droite à gauche
- Textes alignés à droite et lignes inversées.
- Bouton retour à droite, avec la flèche vers la droite.
- `Input` : libellé à droite, icône à droite. L'e-mail, le mot de passe et le code restent saisis de gauche à droite.

## Vérifications
- Compilation web OK.
- Lint : aucune nouvelle erreur. La seule erreur restante dans les fichiers modifiés existait déjà (`load()` dans `signsList.js`).
- Écran de connexion en arabe vérifié sur un aperçu web.

## Comment tester
1. Sur l'écran de **Connexion**, appuyer sur `عربي` : tout l'écran passe en arabe, aligné à droite. Revenir sur `FR`.
2. Se tromper de mot de passe : le message d'erreur s'affiche dans la langue choisie.
3. Ouvrir **Inscription**, puis les **CGU** et **Mot de passe oublié** : tout est traduit.
4. Une fois connecté : **Accueil**, puis **Profil**. Changer la langue dans la ligne « Langue » : toute l'app change immédiatement (Scanner, Catalogue, Historique, Résultat).
5. Fermer et rouvrir l'app : la langue est conservée, y compris sur le Splash et la Connexion.

---

# Mise à jour 5 — Logo de l'écran Accueil recentré

**Cause** : le sélecteur `FR | عربي` ajouté en haut de `welcome.js` prenait de la place dans la mise en page et poussait le logo vers le bas.

**Correction** (`src/pages/welcome.js`) : le sélecteur flotte en haut (position absolue, sous la barre d'état) et ne pousse plus rien. Le logo retrouve sa place d'origine.
```diff
-      <LangSwitch style={{ marginTop: 10 }} />
+      <View style={[styles.langBar, { top: insets.top + 10 }]}>
+        <LangSwitch />
+      </View>
 ...
+    langBar: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 2 },
```

**Tester** : ouvrir l'écran Accueil après la connexion. Le logo est centré, et le sélecteur reste en haut et cliquable.

---

# Mise à jour 6 — Logo centré dans le cadre de détection (Splash)

**Cause** : `scanFrame.js` centrait son contenu avec `...StyleSheet.absoluteFillObject`. Cette constante n'existe plus dans React Native 0.88 (il ne reste que `absoluteFill`), donc le style ne contenait rien. Le conteneur du logo ne remplissait plus le cadre et le logo restait collé en haut.

**Correction** (`src/components/scanFrame.js`) :
```diff
-  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
+  center: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
```

**Tester** : lancer l'app. Sur le Splash, le logo est au centre des 4 coins jaunes.

⚠️ Même problème non corrigé dans `src/pages/login.js` (style `overlay`) : le voile sombre sur l'image de fond de la connexion ne s'affiche probablement pas sur téléphone.

---

## Non inclus (volontairement)
- ~~Les messages d'alerte du Scanner et les messages d'erreur renvoyés par le serveur restent en français.~~ Traduits dans la mise à jour 4.
- ~~Les écrans Connexion, Inscription, Profil, Accueil et CGU ne sont pas traduits.~~ Traduits dans la mise à jour 4.
- Police « Cairo » : il faudrait ajouter `expo-font` / `@expo-google-fonts`, c'est-à-dire une nouvelle dépendance. C'est la police système qui est utilisée (elle gère bien l'arabe).
- Pas de `I18nManager.forceRTL` (il oblige à redémarrer l'app) : le RTL est appliqué par les styles de chaque écran.

# CLAUDE.md — Consignes pour Claude Code

## Contexte du projet
Application de panneaux de signalisation routière avec un **frontend** qui propose :
- la **traduction des panneaux** (nom + description),
- un **catalogue** des panneaux,
- un bouton **« Écouter »** (lecture vocale, synthèse vocale / TTS),
- un sélecteur de langue **Français / Arabe (FR/AR)**, qui **ne fonctionne plus**.

## Règles strictes (à respecter avant tout)
1. **Ne pas modifier la structure du projet** : pas de fichiers ou dossiers déplacés ou renommés, pas de composants, fonctions, routes ou variables renommés.
2. **Changements minimaux** : on corrige et on complète le code existant, on ne le réécrit pas.
3. **Pas de nouvelle dépendance** (npm ou autre) sans m'avoir demandé d'abord.
4. **Ne pas toucher au backend**, sauf si le bug vient de là. Dans ce cas, me le signaler et attendre mon accord.
5. Garder le style de code existant (indentation, nommage, framework déjà utilisé).
6. **Explorer d'abord, proposer un plan, attendre mon « OK », puis modifier.**

## Tâche 1 — Remettre en marche le sélecteur FR/AR
Le changement de langue doit s'appliquer **partout** :
- **Traduction des panneaux** : nom et description affichés dans la langue choisie.
- **Catalogue** : titres, libellés, catégories, boutons et cartes des panneaux.
- **Écouter** : la voix lit le texte **dans la langue choisie**.

À vérifier :
- Trouver le mécanisme i18n existant (fichiers de traduction, contexte/store de langue, service…) et expliquer **pourquoi** il ne marche pas.
- Le choix de langue doit être **propagé** à tous les composants concernés (état global, pas une variable locale perdue).
- Si l'arabe est actif : `dir="rtl"` et `lang="ar"` sur la racine ou le conteneur, alignement à droite. Revenir en `ltr` / `fr` pour le français.
- Mémoriser la langue choisie (localStorage) si ce n'est pas déjà fait.
- Clés de traduction manquantes : compléter les fichiers FR et AR existants au lieu de mettre du texte en dur.

## Tâche 2 — Fonction « Écouter » : unités lues en toutes lettres
La voix ne doit **jamais épeler les lettres** d'une unité (« k-m-h »). Elle doit dire la **phrase complète**.

- Créer une petite fonction de normalisation, par exemple `normalizeForSpeech(text, lang)`, appliquée **uniquement au texte envoyé à la synthèse vocale**. Le texte affiché à l'écran reste inchangé.
- Correspondances minimales :

| Affiché | FR (lu) | AR (lu) |
|---|---|---|
| `km/h` | kilomètres par heure | كيلومتر في الساعة |
| `km` | kilomètres | كيلومتر |
| `m` (après un nombre) | mètres | متر |
| `t` (après un nombre, tonnage) | tonnes | طن |

  Exemple : `50 km/h` → FR « 50 kilomètres par heure », AR « 50 كيلومتر في الساعة ».
- Remplacer `km/h` **avant** `km` (sinon `km/h` devient « kilomètres/h »). Utiliser des regex avec frontières de mot.
- Voix : `lang = "fr-FR"` pour le français et `lang = "ar-SA"` (ou une autre voix `ar-*` disponible) pour l'arabe. Choisir la voix via `speechSynthesis.getVoices()` (attendre l'événement `voiceschanged`). Si aucune voix arabe n'est installée, afficher un message clair au lieu d'échouer en silence.
- Appeler `speechSynthesis.cancel()` avant une nouvelle lecture, pour éviter que les voix se chevauchent.

## Tâche 3 — Embellir l'affichage des panneaux dans le catalogue
Uniquement du **style** (CSS/classes), sans changer la logique ni la structure des composants :
- Grille responsive (`grid`, `repeat(auto-fill, minmax(220px, 1fr))`, gap régulier).
- Cartes : fond blanc, coins arrondis (12–16px), ombre douce, padding confortable.
- Image du panneau centrée, taille homogène (`object-fit: contain`, hauteur fixe).
- Nom du panneau en gras, description en gris plus discret, catégorie sous forme de badge coloré.
- Effet au survol : légère élévation (`transform: translateY(-4px)`, ombre plus forte, transition).
- Bouton « Écouter » bien visible (icône 🔊 + texte), état actif pendant la lecture.
- Compatible **RTL** : utiliser `margin-inline` / `padding-inline` / `text-align: start` plutôt que left/right.
- Police lisible pour l'arabe (ex. `"Cairo", "Noto Naskh Arabic", sans-serif`) si une police est déjà chargée ou facile à ajouter via CSS.
- Mobile : 1 colonne, tablette : 2–3, desktop : 4+.

## Tâche 4 — Me montrer ce qui a changé
À la fin, **obligatoirement** :
1. Créer un fichier `CHANGES.md` à la racine qui contient :
   - la **cause du bug** FR/AR en 2–3 phrases,
   - la **liste des fichiers modifiés** ou créés,
   - pour chaque fichier, **ce qui a été ajouté ou modifié** (extrait avant/après ou diff court),
   - comment **tester** (étapes simples).
2. Me donner un résumé dans le chat, au même format.

## Vérification avant de finir
- Lancer le frontend et vérifier qu'il compile sans erreur.
- Tester : FR → AR → FR sur la traduction, le catalogue et Écouter.
- Tester la lecture d'un panneau de limitation de vitesse (ex. 60 km/h) dans les deux langues.

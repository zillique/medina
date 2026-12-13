# Journal du projet MEDINA

Dates = horloge du bac à sable (13/12/2026), non vérifiée par rapport à la date réelle.

## 13/12/2026 — Session 1 (avant création du dépôt)
- Test three.js 0.187 (fichiers fournis) : REVISION 187, OK.
- Étape 1 : Zone 2 « Ruelle » + M4A1 + HUD + commandes ZQSD/WASD + sons générés. Critique : **42/100**.
- Passage en **fichier HTML unique** `medina_fps.html` (three.js intégré). Test Chromium sans écran : démarrage, déplacement, tir, rechargement, accroupi OK. 20 i/s en rendu logiciel (non représentatif).
- Zones 1 (Souk) et 3 (Kasbah) ajoutées (rendu non réévalué).
- Zone 4 « Toits » ajoutée + écran de fin. Critique : **34/100**. Enchaînement Kasbah → Toits écrit mais non testé en jeu.
- Essai nouvelle arme M4A1 + mains gantées (`viewmodel.js`, fichier `medina_fps_arme_essai.html`). Critique : **28/100** → non retenu, la référence reste `medina_fps.html`.

## 13/12/2026 — Création du dépôt
- Dépôt `zillique/medina` créé par l'utilisateur.
- Déposés : README, consigne, 4 images de référence, `src/index.html`, `tools/bundle.py`.
- **Non déposés** (outil de transfert du bac à sable inutilisable dans cette session) : `medina_fps.html`, `medina_fps_arme_essai.html`, `src/game.js`, `src/game_v4_backup.js`, `src/viewmodel.js`, captures. À déposer à la main par l'utilisateur (glisser-déposer sur GitHub) dans `jeu/`.

## Prochaine étape (en attente d'accord)
Améliorer nettement le rendu : textures et décors lointains générés en images + post-traitement (bloom, AO), et/ou modèles 3D externes si la consigne « sans ressources externes » est levée.

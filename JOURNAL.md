# Journal du projet MEDINA

Dates = horloge du bac à sable (13/12/2026), non vérifiée par rapport à la date réelle.

## 13/12/2026 — Session 1 (avant création du dépôt)
- Test three.js 0.187 (fichiers fournis) : REVISION 187, OK.
- Étape 1 : Zone 2 « Ruelle » + M4A1 + HUD + commandes ZQSD/WASD + sons générés. Critique : **42/100**.
- Passage en **fichier HTML unique** `medina_fps.html` (three.js intégré). Test Chromium sans écran : démarrage, déplacement, tir, rechargement, accroupi OK. 20 i/s en rendu logiciel (non représentatif).
- Zones 1 (Souk) et 3 (Kasbah) ajoutées (rendu non réévalué).
- Zone 4 « Toits » ajoutée + écran de fin. Critique : **34/100**. Enchaînement Kasbah → Toits écrit mais non testé en jeu.
- Essai nouvelle arme M4A1 + mains gantées (`viewmodel.js`, fichier `medina_fps_arme_essai.html`). Critique : **28/100**.

## 13/12/2026 — Création du dépôt
- Dépôt `zillique/medina` créé par l'utilisateur.
- Déposés : README, consigne, 4 images de référence, `src/index.html`, `tools/bundle.py`.
- **Non déposés** (outil de transfert du bac à sable inutilisable) : fichiers HTML du jeu, `game.js`, captures.

## 13/12/2026 19:21 — v6 : armes, lunettes, rendu (`medina_fps_v6.html`)
- **Lunette noire corrigée** : en visée, vue plein écran grossie (M4A1 ×4, PKM ×3,6) avec réticule, HUD gardé au-dessus. Vérifié par capture.
- **3 armes** : M4A1 TACTICAL (30/120), M249 PARA (100/200), PKM TACTICAL (150/150), chacune avec cadence, dégâts, recul, son et rechargement propres.
- **Molette** = arme suivante/précédente (+ touches 1-2-3).
- **Post-traitement** : god rays, netteté, aberration chromatique légère ; disque solaire en zone 4.
- Images générées : dépôt sur GitHub OK (`assets/gen/wall_plaster.png`), récupération dans le bac à sable en échec (404) → non intégrées.
- Critique : **52/100**. À corriger : coucher de soleil peu marqué, géométrie en blocs.
- Non testé : molette réelle, 60 i/s.

## 13/12/2026 19:40 — Préparation de la reprise (Claude Code desktop / application / API)
- Dépôt restructuré (archive `medina_repo.zip` livrée à l'utilisateur, à déposer à la racine du dépôt) : `jeu/`, `src/`, `src/archive/`, `vendor/three/`, `tools/`, `captures/`.
- `CLAUDE.md` ajouté : règles de travail, arborescence, commandes, état, backlog priorisé, méthode de boucle visuelle.
- `tools/bundle.py` rendu portable (chemins relatifs). **Vérifié** : reconstruit `jeu/medina_fps.html` identique à l'octet près à la v6 (même MD5).
- `src/index.html` pointe vers `vendor/three/` : mode développement **vérifié** (chargement sans erreur via `python3 -m http.server`).
- Ajoutés : `tools/shot.js`, `tools/test_play.js`, `package.json`, `.gitignore`. `test_play.js` **non validé** dans le bac à sable (navigateur logiciel planté) ; l'ancien script équivalent fonctionne.
- ⚠️ **Anomalie relevée** au test automatisé de la v6 (sans GPU, sans pointer lock) : avance ≈ 1 m en 8 s, 3 coups en 4 s, R sans effet. Une version antérieure passait ce test. Cause non identifiée (régression v6 ou artefact du test). À vérifier en jouant dans Chrome — 1re tâche de la reprise.
- Limite de l'ancien environnement : le jeu (2,3 Mo) et le code ne pouvaient pas être envoyés directement sur GitHub par l'outil ; d'où l'archive à déposer à la main.

## Prochaine étape
Voir le backlog de `CLAUDE.md` (1 : vérifier l'anomalie de tir/rechargement/déplacement).

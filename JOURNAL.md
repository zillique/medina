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
- Dépôt restructuré : `jeu/`, `src/`, `src/archive/`, `vendor/three/`, `tools/`, `captures/`.
- `CLAUDE.md` ajouté : règles de travail, arborescence, commandes, état, backlog priorisé, méthode de boucle visuelle.
- `tools/bundle.py` rendu portable. **Vérifié** : reconstruit `jeu/medina_fps.html` identique à l'octet près à la v6.
- Ajoutés : `tools/shot.js`, `tools/test_play.js`, `package.json`, `.gitignore`.
- ⚠️ **Anomalie relevée** au test automatisé de la v6 (sans GPU) : avance ≈ 1 m en 8 s, 3 coups en 4 s, R sans effet.

## Reprise (branche `reprise`) — analyse de l'anomalie v6
Fait et vérifié dans le bac à sable :
- Dépôt récupéré, three.js r187 (`vendor/three`) : REVISION 187. `game.js` (1596 lignes) : syntaxe OK. `bundle.py` reconstruit `jeu/medina_fps.html` sans erreur.
- Chromium logiciel (SwiftShader, 320×180) : **0,82 image/s réelle** mesurée.
- **Cause de l'anomalie = ralenti, pas une régression du gameplay** (déduit du code + mesure) :
  `frame()` plafonne `dt` à 0,05 s. À 0,82 i/s, 1 s réelle = 0,04 s de jeu.
  - Avance 8 s → ≈ 0,33 s de jeu × 4,2 m/s ≈ 1,4 m (observé ≈ 1 m, avec l'accélération).
  - Tir 4 s → au plus 1 coup par image → ≈ 3 coups (observé 3).
  - Rechargement M4A1 = 1,9 s de jeu → ≈ 46 s réelles nécessaires ; le test n'attend que 6 s (observé : chargeur à 27).
  La v6 est plus lourde (post-traitement) : la version antérieure tournait à ≈ 20 i/s, donc sans ralenti.
- **Vrai bug trouvé** : le compteur FPS additionnait le `dt` plafonné → il affichait ≈ 20 FPS même quand le jeu tournait à 1 i/s. Il masquait donc la lenteur.
- `tools/test_play.js` : mesure maintenant les i/s réels et signale « test non concluant » sous 20 i/s (déposé sur la branche).

Correctif du compteur, **fait et vérifié dans le bac à sable** (le HUD affiche maintenant « 1 FPS » en rendu logiciel), **pas encore déposé** sur GitHub (transfert du fichier impossible dans cette session). À appliquer dans `src/game.js`, fonction `frame()`, puis `python3 tools/bundle.py` :
```js
// avant
const dt = Math.min(clock.getDelta(), 0.05), now = performance.now();
fpsAcc += dt; fpsN++;
// après
const rawDt = clock.getDelta(), dt = Math.min(rawDt, 0.05), now = performance.now(); // dt plafonné pour le jeu, rawDt pour le compteur
fpsAcc += rawDt; fpsN++; window.__fps = fpsN / Math.max(fpsAcc, 1e-6);
```

Non testé : jeu sur vrai PC avec GPU (i/s réels de la v6, déplacement, tir, rechargement, molette, enchaînement Kasbah → Toits).

## Prochaine étape
1. Appliquer le correctif du compteur FPS (ci-dessus) et reconstruire le bundle.
2. William : jouer à `jeu/medina_fps.html` dans Chrome sur PC, noter le compteur FPS et vérifier avance / tir / R / molette.
3. Si < 60 i/s : alléger le post-traitement (option qualité) avant d'ajouter des graphismes.
4. Puis backlog graphique de `CLAUDE.md` (point 2 : géométrie moins « en blocs »).

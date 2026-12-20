# CLAUDE.md — reprise du projet MEDINA (Claude Code desktop, application Claude ou API)

Lis ce fichier en entier, puis `JOURNAL.md`, avant toute action.

## Règles de travail (demandées par l'utilisateur, William)
- Répondre **en français**, simplement et brièvement.
- **Sauvegarder régulièrement** sur `zillique/medina` (commit + push après chaque étape réelle).
- Tenir **`JOURNAL.md` daté** : une entrée par étape (ce qui a été fait, ce qui est vérifié, ce qui ne l'est pas, note du critique).
- **Ne jamais présenter comme vérifié** ce qui ne l'a pas été (rendu, 60 i/s, sensations de jeu). Dire « non testé ».
- **Ne pas écraser une version validée** : faire les essais à part (`jeu/*_essai.html`, branche git), puis remplacer seulement si c'est meilleur.
- Livrable final = **un seul fichier HTML** (`jeu/medina_fps.html`), sans ressource externe : modèles, textures et sons générés par code. Pas de téléchargement d'assets.

## 🎯 Objectif en cours : boucler les graphismes au plus près des références
But : rapprocher le rendu du jeu des 4 images de référence (`references/1_souk.jpeg`, `2_ruelle.jpeg`, `3_kasbah.jpeg`, `4_toits.jpeg`), passe par passe (v7, v8, v9…), jusqu'à validation par William.

### Boucle de travail (demandée par William)
1. Faire **une passe graphique** dans le bac à sable (`src/game.js`), puis `python3 tools/bundle.py`.
2. Capturer les zones (`tools/shot.js` / `tools/shot_all.js`) au cadrage des références.
3. Créer une image de comparaison **`cmp_vN.jpg`** : une ligne par zone, colonnes **version précédente | nouvelle version | référence**.
4. **Envoi :**
   - **si possible automatiquement** : déposer `cmp_vN.jpg` dans `captures/`, `game.js` dans `src/`, `medina_fps.html` dans `jeu/` (outil `write_sandbox_file` avec le `file_id`) ;
   - **sinon (cas actuel)** : copier les fichiers au premier niveau de `$OUTPUT_DIR` → ils apparaissent **en téléchargement dans le chat** → **William les télécharge et renvoie `cmp_vN.jpg` dans le chat** → Claude la voit, la juge, et la dépose dans `captures/` avec `write_binary_file` (asset_id de la pièce jointe : cette voie **fonctionne**, vérifié avec `cmp_v7.jpg`, commit e634fff).
   - Les fichiers texte lourds (`game.js` ~170 Ko, `medina_fps.html`) : William les dépose **à la main** sur github.com (branche `reprise`, *Add file → Upload files*), sinon ils ne restent que dans le bac à sable.
5. Claude juge **sur l'image** (jamais de mémoire ni par supposition), liste les écarts restants avec la référence, corrige, et recommence.
6. Consigner chaque passe dans `JOURNAL.md` (fait / vérifié / non vérifié / écarts restants).

### Pourquoi ce détour
Dans l'application Claude, le résultat de l'exécution de code ne montre pas le `file_id` des fichiers produits : `write_sandbox_file` échoue (constaté à chaque session). Claude ne voit pas non plus directement les captures du bac à sable. Les pièces jointes renvoyées par William, elles, sont visibles et déposables.
En **Claude Code desktop** (accès git direct), ce détour est inutile : committer et pousser directement.

### Écarts principaux v7 → références (jugés sur `captures/cmp_v7.jpg`)
1. Matières des murs : aplats lisses, taches bleues/vertes « peinture renversée » → viser enduit craquelé, briques apparentes, chaux bleue usée en bas des murs.
2. Rues vides → sacs, paniers, jarres, épices, tapis suspendus, sacs de sable, caisses, fils électriques (instancing pour garder les i/s).
3. Arme trop grosse, beige, « plastique » → noire, plus basse, plus petite, gants.
4. Pas de poussière ni brume dorée, pas d'ombres de contact.
5. Horizon vide → palmiers, minaret, antennes, linge.
6. Sol en dalles uniformes → terre + pavés irréguliers.

### Fait en v8 (bac à sable, voir JOURNAL)
Murs (enduit, plaques tombées, briques, éclats, fissures, relief), chaux bleue/verte en bas des murs, M4 noire, arme plus basse/plus loin + FOV un peu plus large.
**Reste** : gants, sol, encombrement des rues, poussière/brume, ombres de contact, horizon, zones 3 et 4.

## Le projet
FPS solo navigateur (three.js r187), mission « médina marocaine en guerre », joueur SGT. BENNETT, escouade IA.
Cahier des charges complet : `consigne.txt`. Cibles visuelles : `references/1_souk.jpeg` … `4_toits.jpeg`.
Zones dans l'ordre : 1 Souk (CLEAR THE MARKET SOUK) → 2 Ruelle (SECURE THE COURTYARD) → 3 Kasbah (DEFEND THE KASBAH GATE, vagues, CHECKPOINT SECURED) → 4 Toits (SECURE THE OVERLOOK, coucher de soleil) → écran de fin.

## Arborescence
| Chemin | Rôle |
|---|---|
| `src/game.js` | **Tout le jeu** (~1600 lignes) : textures procédurales (canvas), décors des 4 zones, soldats, armes vue FPS + mains, IA, HUD, post-traitement, sons WebAudio |
| `src/index.html` | Page : HUD (DOM/CSS), menus, overlay lunette. Importmap → `../vendor/three/three.module.js` |
| `vendor/three/` | three.js r187 (`three.module.js` + `three.core.js`), fournis par l'utilisateur. Pas d'addons : le post-traitement est écrit à la main dans `game.js` |
| `tools/bundle.py` | Assemble `vendor` + `src` → `jeu/medina_fps.html` (fichier unique) |
| `tools/shot.js` | Capture d'une zone en mode `?shot&zone=N` (caméra placée par code) |
| `tools/shot_all.js` | Capture de plusieurs zones d'affilée (créé en v7, **pas encore déposé**) |
| `tools/test_play.js` | Test fonctionnel automatisé (Playwright) ; mesure les i/s réels, « non concluant » sous 20 i/s |
| `tools/patches/` | Scripts de patch historiques (pour mémoire, ne pas relancer) |
| `src/archive/` | Anciennes versions de `game.js`, essai `viewmodel.js` |
| `jeu/medina_fps.html` | Version de référence sur GitHub (**v6** tant que v7/v8 ne sont pas déposées) |
| `jeu/medina_fps_arme_essai.html` | Essai d'arme non retenu (28/100) |
| `captures/` | Captures et comparaisons (`cmp_vN.jpg`) |

## Commandes
```bash
python3 tools/bundle.py          # reconstruit jeu/medina_fps.html
python3 -m http.server 8000      # dev : http://localhost:8000/src/index.html
npm i && npx playwright install chromium
node tools/shot.js captures/z4.png "" 4          # capture zone 4
node tools/shot.js captures/lunette.png "__aim(true)" 2
node tools/test_play.js                          # SWGL=1 si pas de GPU
```
Crochets de test exposés par `game.js` : `window.__ready`, `__switch(i)`, `__equip(i)`, `__aim(bool)`, `window.__fps` (après correctif) ; paramètres URL `?shot` et `zone=1..4`.

## Commandes du jeu
ZQSD et WASD (`e.code`), souris (pointer lock), clic gauche tir, clic droit viser, **molette / 1-2-3 = changer d'arme**, Maj sprint, Espace saut, Ctrl/C accroupi, R recharger, G grenade, 4 fumigène, E interagir, Échap pause/options.
Armes : M4A1 TACTICAL (30/120, lunette ×4), M249 PARA (100/200, holo + loupe), PKM TACTICAL (150/150, bois, lunette ×3,6).

## État
- Notes du critique visuel : 42 (Ruelle v1) → 34 (Toits) → 28 (essai arme) → **52/100 (v6)**. v7 et v8 non notées.
- Anomalie du test automatisé v6 (avance/tir/R trop lents) : **expliquée** = ralenti du rendu logiciel sans GPU (0,82 i/s), pas une régression. Vrai bug : compteur FPS faussé (corrigé en v7, voir JOURNAL).
- Non testés : jeu sur vrai PC avec GPU (i/s réels, molette, enchaînement Kasbah → Toits).

## Backlog priorisé (graphismes, sans ressource externe)
1. Finir les écarts listés ci-dessus (gants, sol, encombrement, poussière, ombres de contact, horizon).
2. Occlusion ambiante (AO précalculée dans les couleurs de sommets) + ombres de contact.
3. Textures : normal/roughness maps depuis les canvas (`heightToNormal` existe), zellige plus fin.
4. Coucher de soleil zone 4 : soleil dans le cadrage, ombres longues, contre-jour, brume.
5. Particules (poussière, fumée, étincelles), feux, drone plus lisible.
6. Mesurer les i/s réels (`#fps`) et garder 60 i/s (option qualité si besoin).

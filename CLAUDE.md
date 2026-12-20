# CLAUDE.md — reprise du projet MEDINA (Claude Code desktop, application Claude ou API)

Lis ce fichier en entier, puis `JOURNAL.md`, avant toute action.

## Règles de travail (demandées par l'utilisateur, William)
- Répondre **en français**, simplement et brièvement.
- **Sécuriser CHAQUE avancée, sans attendre qu'on le demande** (au cas où la session coupe) : après chaque étape réelle (correction, nouvelle zone, amélioration visuelle, test utilisateur), commit sur `zillique/medina` **ET** mise à jour de `CLAUDE.md` (section « État ») **ET** entrée datée dans `JOURNAL.md`. Jamais de travail laissé seulement dans le bac à sable.
- Tenir **`JOURNAL.md` daté** : une entrée par étape (ce qui a été fait, ce qui est vérifié, ce qui ne l'est pas, note du critique).
- **Ne jamais présenter comme vérifié** ce qui ne l'a pas été (rendu, i/s, sensations de jeu). Dire « non testé ».
- **Ne pas écraser une version validée** : travailler sur une branche (`v11`, `v12`…), fusionner dans `main` seulement après test.
- Proposer chaque fichier au téléchargement **une seule fois**, à la fin du travail (pas de copies répétées).
- Livrable final = **un seul fichier HTML** (`jeu/medina_fps.html`), sans ressource externe : modèles, textures et sons générés par code.
- **Gameplay voulu (style Call of Duty)** : zones ouvertes, on avance en atteignant la sortie ; tuer tous les ennemis n'est jamais obligatoire. Au moins 10 zones.
- **Boucle visuelle autonome voulue** : William souhaite que Claude juge et corrige le rendu seul, sans lui demander de captures (voir « Méthode de boucle visuelle »).

## Comment sauvegarder sur GitHub (important)
Dans l'application Claude, l'envoi direct d'un fichier du bac à sable (`write_sandbox_file`) **ne marche pas** (aucun identifiant de fichier fourni). Méthode qui marche :
1. Faire un **patch** court : `diff -U1 --label a/src/game.js --label b/src/game.js AVANT.js APRES.js > patches/vNN_sujet.diff` (base = résultat du patch précédent).
2. Le déposer avec `write_file` dans `patches/`.
3. **Vérifier** : appliquer le patch à la base avec `tools/apply_patch.py`, comparer (`cmp`) au fichier du bac à sable.
4. Le HTML (2,3 Mo) ne se dépose pas : il se reconstruit avec `tools/bundle.py`.
5. Contrôle de syntaxe : `cp src/game.js /tmp/g.mjs && node --check /tmp/g.mjs` (le `.mjs` est indispensable : `node --check src/game.js` laisse passer des erreurs).

**Pour reprendre** (branche `v12`) : récupérer `src/game.js` (= v10) et `src/index.html`, appliquer **dans l'ordre** tous les patches :
```bash
python3 tools/apply_patch.py patches/v11c_riad_porte.diff     src/game.js
python3 tools/apply_patch.py patches/v11d_riad_textures.diff  src/game.js
python3 tools/apply_patch.py patches/v12a_10zones.diff        src/game.js
python3 tools/apply_patch.py patches/v12b_vcanvas.diff        src/game.js
python3 tools/apply_patch.py patches/v12c_canvas_cpu.diff     src/game.js
python3 tools/apply_patch.py patches/v12a_index.diff          src/index.html
python3 tools/bundle.py                                        # reconstruit jeu/medina_fps.html
```
Quand un `src/game.js` complet pourra être déposé (Claude Code desktop, ou William à la main), le remplacer par la version patchée et vider `patches/` (le noter au journal).

## Le projet
FPS solo navigateur (three.js r187), mission « médina marocaine en guerre », joueur SGT. BENNETT, escouade IA.
Cahier des charges : `consigne.txt`. Cibles visuelles : `references/1_souk.jpeg` … `4_toits.jpeg`.

### Les 10 zones (ordre de jeu = `ORDER` dans `game.js`)
| N° (`?start=N`) | Zone | Indice `ZONES` (`?shot&zone=` = indice + 1) | Où | Sortie |
|---|---|---|---|---|
| 1 | Souk | 0 | carte principale | z < 6 |
| 2 | Ruelle → place | 1 | carte principale | z < -33 |
| 3 | Porte de la kasbah (ouverte, 3 vagues) | 2 | carte principale | z < -85,5 sous l'arche |
| 4 | Tanneries 15:00 | 5 | îlot (0, 400) | porte nord |
| 5 | Fondouk 15:45 | 6 | îlot (0, 700) | porte nord |
| 6 | Médersa 16:30 | 7 | îlot (0, 1000) | portail nord |
| 7 | Riad 17:30 | 4 | x = -300 | porte nord |
| 8 | Jardins de l'Agdal 17:55 | 8 | îlot (0, 1300) | porte nord-ouest |
| 9 | Remparts 18:15 (coucher de soleil) | 9 | îlot (0, 1600) | tour nord |
| 10 | Toits 18:40 (finale, 2 vagues) | 3 | x ≈ 297 | fin après la 2e vague ou 45 s |
Îlots : construits entre `islBegin()` et `islEnd()` (le groupe `world` est redirigé), cachés quand inactifs (`activateIsland`), bornes rectangulaires dans `bounds()`, config (sortie, ennemis, renforts, lumière) dans `islEnd(I, cfg)`. Après chaque îlot : une vague de renforts (35 s ou ≤ 2 ennemis).

## Arborescence
| Chemin | Rôle |
|---|---|
| `src/game.js` | **Tout le jeu** : textures procédurales (canvas), décors, soldats, armes + mains, IA, HUD, post-traitement, sons WebAudio. Sur `v12` : version v10, à compléter par `patches/` |
| `patches/` | Patches à appliquer, dans l'ordre : `v11c_riad_porte`, `v11d_riad_textures`, `v12a_10zones`, `v12b_vcanvas`, `v12c_canvas_cpu` (game.js), `v12a_index` (index.html) |
| `src/index.html` | Page : HUD, menus, overlay lunette. Importmap → `../vendor/three/three.module.js` |
| `vendor/three/` | three.js r187. Pas d'addons : post-traitement écrit à la main dans `game.js` |
| `tools/bundle.py` | Assemble `vendor` + `src` → `jeu/medina_fps.html` (fichier unique) |
| `tools/apply_patch.py` | Applique un patch de `patches/` sans git |
| `tools/viewer_cdn.html` | Visionneuse asynchrone (jsDelivr + patches, module) pour le navigateur de vérification |
| `tools/viewer_sync.html` | Visionneuse v3 synchrone (XHR synchrones, script classique, 40 images rendues avant la fin). OK en Playwright, expire dans Browserbase |
| `tools/shot.js` | Capture d'une zone en mode `?shot&zone=N` |
| `tools/test_play.js` | Test fonctionnel automatisé (Playwright) |
| `jeu/medina_fps.html` | Version jouable sur GitHub : **v10** (avec badge Lovable). Les versions suivantes n'existent que chez William et via les patches |
| `captures/` | Captures évaluées par le critique |

## Commandes
```bash
python3 tools/bundle.py          # reconstruit jeu/medina_fps.html
python3 -m http.server 8000      # dev : http://localhost:8000/src/index.html
node tools/shot.js captures/z4.png "" 4
node tools/test_play.js          # SWGL=1 si pas de GPU
```
Paramètres URL : `?start=N` (N = 1..10, **ordre de jeu**, voir tableau), `?shot&zone=N` (vue fixe, N = indice `ZONES` + 1 ; riad = 5 ; 6..10 = îlots).
Crochets de test : `window.__ready`, `__switch(i)`, `__equip(i)`, `__aim(bool)`, `window.__medina` (ORDER, ISL, goZone, nextZone, updateMission, zone, player, enemies, startZone, zoneIdx, gateOpen, wave, waveT). Sans GPU, cliquer « Play » fait planter l'onglet : tester la logique en appelant `__medina.updateMission(dt)` directement.

## Commandes du jeu
ZQSD et WASD, souris (pointer lock), clic gauche tir, clic droit viser, molette (rotation) / 1-2-3 = arme, **clic molette = recharger**, Maj sprint, Espace saut, Ctrl/C accroupi, R recharger, G grenade, 4 fumigène, E interagir, Échap pause.
Armes : M4A1 TACTICAL (30/120, lunette ×4), M249 PARA (100/200), PKM TACTICAL (150/150, lunette ×3,6).

## État au 20/12/2026 (horloge du bac à sable)
- **v10** (`main` / `reprise-v10`, PR ouverte) : testée par William dans Chrome, 24-26 i/s, tout fonctionne.
- **v11c** : riad + porte de la kasbah. Testé par William : riad 34 i/s, passage kasbah → riad OK.
- **v11d** (branche `v11`) : textures du riad. Rendu non vu.
- **v12a** (branche `v12`) : **10 zones ouvertes**, progression par sortie, **clic molette = recharger**. Vérifié sans GPU : enchaînement logique des 10 zones. **Non vérifié** : aspect, i/s, combats, collisions en marchant, clic molette réel.
- **v12b + v12c** (branche `v12`, patches vérifiés par `cmp`) : canvas de textures en mémoire CPU (`willReadFrequently`). Chargement de la vue riad dans le bac à sable : **34,3 s → 4,7 s**. Non testé chez William (chargement, i/s).
- **Boucle visuelle autonome : toujours bloquée** (5 essais Browserbase, aucune image 3D ; détails dans `JOURNAL.md`).
- Notes du critique : 42 → 34 → 28 → **52/100 (v6)**. v7-v12c non notés.
- Badge « Edit with Lovable » : seulement dans l'ancien HTML v10.

## Backlog priorisé
0. **Finir la boucle visuelle autonome** (voir ci-dessous), puis capturer et faire noter les 10 zones.
1. v12 : corriger les 5 nouvelles zones d'après les captures (cadrage, échelle, lumière, collisions).
2. Riad : juger la v11d ; zellige des autres zones (`T.zellige`) → `zelligeStarTex` si validé.
3. Souk et ruelle : murs moins « en blocs », sol moins bruité, toiles tendues au-dessus du souk, poussière dans l'air.
4. Occlusion ambiante + ombres de contact au pied des murs.
5. Textures : normal/roughness maps depuis les canvas, décals d'usure.
6. Coucher de soleil zones 9-10 : soleil dans le cadrage, ombres longues, contre-jour, brume.
7. Soldats plus fins, poses de couverture ; particules (poussière, fumée), drone plus lisible.
8. Garder ≥ 30 i/s sur le PC de William.
9. Fusionner `v11` puis `v12` dans `main` (à proposer à William).

## Méthode de boucle visuelle
**Constaté sur `browser_inspect` (Browserbase, GPU Intel UHD 630, 5 captures par réponse)** :
- sans `wait_for_text`, la capture est prise ≈ 0,2 s après le chargement de la page (trop tôt pour le jeu) ;
- avec `wait_for_text`, « Runtime.evaluate a expiré » dès que la page est bloquée longtemps (visionneuse asynchrone ET visionneuse synchrone) ;
- un module inséré par `document.write` ne retarde pas assez la capture.

**Essai suivant (a)** : visionneuse asynchrone + `wait_for_text`, avec le chargement du jeu **découpé** : insérer `await new Promise(r => setTimeout(r))` entre les instructions de premier niveau de `game.js` (liste par l'analyseur TypeScript, `npm root -g`/typescript, `createSourceFile`, `sf.statements`) pour qu'aucune tâche ne dépasse ~200 ms ; découper aussi la 1re image (`renderer.compile` avant `frame()`).

**Essai (b), voie de secours désormais rapide** : capture dans le bac à sable (Playwright + SwiftShader, `--use-angle=swiftshader --enable-unsafe-swiftshader`, ≈ 5 s par vue depuis v12c), réduite en JPEG (≈ 480 px) et intégrée en base64 (`<img src="data:...">`) dans une page passée au champ `html` de `browser_inspect` ; puis `review_visual` sur cette capture, avec la référence.

Ensuite : capture → `review_visual` (critique neuf, max 3 par réponse) avec la référence → corriger → recommencer. Noter chaque note dans `JOURNAL.md`.

**Toujours William** : les sensations (visée, recul, déplacements) et les i/s réels ne se jugent qu'en jouant.

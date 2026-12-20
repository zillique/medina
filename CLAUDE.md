# CLAUDE.md — reprise du projet MEDINA (Claude Code desktop, application Claude ou API)

Lis ce fichier en entier, puis `JOURNAL.md`, avant toute action.

## Règles de travail (demandées par l'utilisateur, William)
- Répondre **en français**, simplement et brièvement.
- **Sécuriser CHAQUE avancée, sans attendre qu'on le demande** (au cas où la session coupe) : après chaque étape réelle (correction, nouvelle zone, amélioration visuelle, test utilisateur, essai d'outil), commit sur `zillique/medina` **ET** mise à jour de `CLAUDE.md` (section « État ») **ET** entrée datée dans `JOURNAL.md`. Jamais de travail laissé seulement dans le bac à sable.
- Tenir **`JOURNAL.md` daté** : une entrée par étape (ce qui a été fait, ce qui est vérifié, ce qui ne l'est pas, note du critique).
- **Ne jamais présenter comme vérifié** ce qui ne l'a pas été (rendu, i/s, sensations de jeu). Dire « non testé ».
- **Ne pas écraser une version validée** : travailler sur une branche (`v11`, `v12`…), fusionner dans `main` seulement après test.
- Proposer chaque fichier au téléchargement **une seule fois**, à la fin du travail (pas de copies répétées).
- Livrable final = **un seul fichier HTML** (`jeu/medina_fps.html`), sans ressource externe : modèles, textures et sons générés par code.
- **Gameplay voulu (style Call of Duty)** : zones ouvertes, on avance en atteignant la sortie ; tuer tous les ennemis n'est jamais obligatoire. Au moins 10 zones.
- **Boucle visuelle autonome voulue** : « boucler tant que la qualité n'est pas équivalente aux références ». Claude fait ses captures lui-même (méthode ci-dessous, **qui marche**) et les fait noter par le critique.

## Comment sauvegarder sur GitHub (important)
Dans l'application Claude, l'envoi direct d'un fichier du bac à sable (`write_sandbox_file`) **ne marche pas** (aucun identifiant de fichier fourni). Méthode qui marche :
1. Faire un **patch** : `diff -u AVANT.js APRES.js` avec en-têtes `--- a/src/game.js` / `+++ b/src/game.js` (base = résultat du patch précédent).
2. Le déposer avec `write_file` dans `patches/`.
3. **Vérifier** : appliquer le patch à la base avec `tools/apply_patch.py`, comparer (`cmp`) au fichier du bac à sable.
4. Le HTML (2,3 Mo) ne se dépose pas : il se reconstruit avec `tools/bundle.py`.
5. Contrôle de syntaxe : `cp src/game.js /tmp/g.mjs && node --check /tmp/g.mjs`.

**Pour reprendre** (branche `v12`) : récupérer `src/game.js` (= v10) et `src/index.html`, appliquer **dans l'ordre** tous les patches :
```bash
python3 tools/apply_patch.py patches/v11c_riad_porte.diff      src/game.js
python3 tools/apply_patch.py patches/v11d_riad_textures.diff   src/game.js
python3 tools/apply_patch.py patches/v12a_10zones.diff         src/game.js
python3 tools/apply_patch.py patches/v12b_vcanvas.diff         src/game.js
python3 tools/apply_patch.py patches/v12c_canvas_cpu.diff      src/game.js
python3 tools/apply_patch.py patches/v12d_souk.diff            src/game.js
python3 tools/apply_patch.py patches/v12e_souk_facades.diff    src/game.js
python3 tools/apply_patch.py patches/v12a_index.diff           src/index.html
python3 tools/bundle.py                                         # reconstruit jeu/medina_fps.html
```
Quand un `src/game.js` complet pourra être déposé (Claude Code desktop, ou William à la main), le remplacer par la version patchée et vider `patches/` (le noter au journal).

## Le projet
FPS solo navigateur (three.js r187), mission « médina marocaine en guerre », joueur SGT. BENNETT, escouade IA.
Cahier des charges : `consigne.txt`. Cibles visuelles : `references/1_souk.jpeg` … `4_toits.jpeg` + **nouvelles références de William** (branche `main`) `references/Gemini_Generated_Image_c87b2456bc424a51*.jpeg` : sans numéro = toits au coucher du soleil (sniper), `(1)` = **souk**, `(2)` = cour de kasbah (zellige, arcades, palmiers), `(3)`–`(6)` pas encore regardées.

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
Îlots : construits entre `islBegin()` et `islEnd()`, cachés quand inactifs (`activateIsland`), bornes dans `bounds()`, config dans `islEnd(I, cfg)`.

## Arborescence
| Chemin | Rôle |
|---|---|
| `src/game.js` | **Tout le jeu**. Sur `v12` : version v10, à compléter par `patches/` |
| `patches/` | Patches, dans l'ordre : `v11c_riad_porte`, `v11d_riad_textures`, `v12a_10zones`, `v12b_vcanvas`, `v12c_canvas_cpu`, `v12d_souk`, `v12e_souk_facades` (game.js), `v12a_index` (index.html) |
| `src/index.html` | Page : HUD, menus, overlay lunette |
| `vendor/three/` | three.js r187 |
| `tools/bundle.py` | Assemble `vendor` + `src` → `jeu/medina_fps.html` |
| `tools/apply_patch.py` | Applique un patch sans git |
| `tools/shot_sandbox.js` | **Capture utilisée pour la boucle visuelle** (WebP base64, voir méthode) |
| `tools/viewer_*.html` | Anciennes visionneuses Browserbase (échec : « Runtime.evaluate a expiré »). Ne plus utiliser |
| `tools/shot.js`, `tools/test_play.js` | Capture PNG / test fonctionnel Playwright |
| `jeu/medina_fps.html` | Version jouable sur GitHub : **v10** |

## Commandes
```bash
python3 tools/bundle.py          # reconstruit jeu/medina_fps.html
node tools/test_play.js          # SWGL=1 si pas de GPU
```
Paramètres URL : `?start=N` (ordre de jeu), `?shot&zone=N` (vue fixe, N = indice `ZONES` + 1).
Crochets de test : `window.__ready`, `window.__medina` (ORDER, ISL, goZone, nextZone, updateMission, …). Sans GPU, cliquer « Play » fait planter l'onglet.

## Commandes du jeu
ZQSD/WASD, souris, clic gauche tir, clic droit viser, molette = arme, **clic molette = recharger**, Maj sprint, Espace saut, Ctrl/C accroupi, R recharger, G grenade, 4 fumigène, E interagir, Échap pause.

## État au 20/12/2026 (horloge du bac à sable)
- **v10** (`main`, PR `reprise-v10` ouverte) : testée par William, 24-26 i/s, OK.
- **v11c/v11d** (branche `v11`) : riad + porte. Riad 34 i/s chez William.
- **v12a–c** (branche `v12`) : 10 zones ouvertes, clic molette, chargement 7× plus rapide.
- **v12d** (branche `v12`) : souk — toiles, pavés clairs, tapis, toiles tendues, sacs/paniers/jarres, poussière. **Critique souk : 28 → 32/100.**
- **v12e** (branche `v12`, dernier patch) : souk — toiles transversales remontées (5,0-5,3 m) et aucune au-dessus de la vue fixe ; rais de lumière à bords flous ; soubassements humides, pilastres, climatiseurs + tuyaux, câbles le long des façades et en travers, boîtiers électriques, enseignes ; 5 étagères de poteries ; charrette de fruits ; 22 taches de saleté au sol. Capture vue par Claude (pas de note du critique : voir JOURNAL). i/s non mesurés.
- **Boucle visuelle autonome : OPÉRATIONNELLE** (piste B, voir méthode).

## Backlog priorisé
1. **Noter la v12e souk** avec le critique (référence à capturer d'abord, voir méthode point 4).
2. Souk : murs encore plats à l'œil (enduit écaillé, briques apparentes, volets) ; pavés trop réguliers ; HUD visible en mode shot.
3. Arme et mains : le modèle détaillé existe (`hand()`, `gloveM`, ~ligne 1087) mais à 480 px on ne voit qu'un bras-cylindre → revoir la pose / le cadrage en vue fixe avant de remodeler.
4. Ruelle (zone 2), kasbah (référence `(2)`), toits (référence sans numéro) ; regarder `(3)`–`(6)`.
5. Les 5 nouvelles zones (4, 5, 6, 8, 9) : capturer, noter, corriger.
6. Occlusion ambiante, ombres de contact ; normal/roughness maps.
7. Garder ≥ 30 i/s chez William.
8. Fusionner `v11` puis `v12` dans `main` (à proposer à William).

## Méthode de boucle visuelle (VALIDÉE le 20/12)
1. Reconstruire le jeu dans `/tmp/w` (patches + `bundle.py`).
2. `cd /tmp && W=480 H=270 Q=0.5 node shot_sandbox.js 1` → `/tmp/shots/z1.webp` (≈ 14-19 Ko, ≈ 10-20 s par vue).
3. `base64 -w0 /tmp/shots/z1.webp` (≈ 20 000-26 000 caractères), recopier dans `<img style="width:960px;height:540px" src="data:image/webp;base64,…">`, champ `html` de `browser_inspect` (960×540).
4. Référence : page `<img src="https://raw.githubusercontent.com/zillique/medina/main/references/…">` (espaces → `%20`). **Attention (20/12, v12e)** : l'URL brute `raw.githubusercontent.com/.../v12/references/1_souk.jpeg` passée en `url` → « Runtime.evaluate a expiré » ; la même image via jsDelivr dans une page `html` → **capture noire**. Utiliser la forme qui avait marché (branche `main`, balise `<img>` dans `html`) et la capturer **en premier**.
5. `review_visual(capture_id, reference_capture_id, critères)` — mêmes critères à chaque fois (voir JOURNAL v12d). Le `capture_id` n'est valable que dans la réponse en cours : capturer et noter dans le même message.
6. Corriger → patch → GitHub → recommencer. Budget par réponse : **5 captures, 3 critiques** → ≈ 1 référence + 2 itérations.
**Toujours William** : sensations de jeu et i/s réels.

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
- **Boucle visuelle autonome voulue** : « boucler tant que la qualité n'est pas équivalente aux références ». Claude fait ses captures lui-même (méthode en bas de ce fichier, **qui marche**) et les fait noter par le critique, sans solliciter William. À la fin d'un tour : envoyer à William le HTML complet mis à jour (10 zones), une seule fois.

## Comment sauvegarder sur GitHub (important)
Dans l'application Claude, l'envoi direct d'un fichier du bac à sable (`write_sandbox_file`) **ne marche pas** (aucun identifiant de fichier fourni). Méthode qui marche :
1. Faire un **patch** : `diff -u --label a/src/game.js --label b/src/game.js AVANT.js APRES.js` (base = résultat du patch précédent).
2. Le déposer avec `write_file` dans `patches/` (afficher le patch avec `cat`, puis le recopier dans `content`).
3. **Vérifier** : appliquer le patch à la base avec `tools/apply_patch.py`, comparer (`cmp`) au fichier du bac à sable.
4. Le HTML (2,3 Mo) ne se dépose pas : il se reconstruit avec `tools/bundle.py`.
5. Contrôle de syntaxe : `cp src/game.js /tmp/g.mjs && node --check /tmp/g.mjs` (un `node --check` sur `.js` ne voit pas toutes les erreurs).

**Pour reprendre** (branche `v12`) : récupérer `src/game.js` (= v10) et `src/index.html`, appliquer **dans l'ordre** tous les patches :
```bash
python3 tools/apply_patch.py patches/v11c_riad_porte.diff      src/game.js
python3 tools/apply_patch.py patches/v11d_riad_textures.diff   src/game.js
python3 tools/apply_patch.py patches/v12a_10zones.diff         src/game.js
python3 tools/apply_patch.py patches/v12b_vcanvas.diff         src/game.js
python3 tools/apply_patch.py patches/v12c_canvas_cpu.diff      src/game.js
python3 tools/apply_patch.py patches/v12d_souk.diff            src/game.js
python3 tools/apply_patch.py patches/v12e_souk_facades.diff    src/game.js
python3 tools/apply_patch.py patches/v12f_souk_surfaces.diff   src/game.js
python3 tools/apply_patch.py patches/v12f2_souk_tons.diff      src/game.js
python3 tools/apply_patch.py patches/v12a_index.diff           src/index.html
python3 tools/bundle.py                                         # reconstruit jeu/medina_fps.html
```
Quand un `src/game.js` complet pourra être déposé (Claude Code desktop, ou William à la main), le remplacer par la version patchée et vider `patches/` (le noter au journal).

## Le projet
FPS solo navigateur (three.js r187), mission « médina marocaine en guerre », joueur SGT. BENNETT, escouade IA.
Cahier des charges : `consigne.txt`. Cibles visuelles : `references/1_souk.jpeg` … `4_toits.jpeg` + **nouvelles références de William** (branche `main` uniquement) `references/Gemini_Generated_Image_c87b2456bc424a51*.jpeg` : sans numéro = toits au coucher du soleil (sniper), `(1)` = **souk**, `(2)` = cour de kasbah (zellige, arcades, palmiers), `(3)`–`(6)` pas encore regardées.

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
⚠️ `shot_sandbox.js 1` utilise `?shot&zone=1` = **indice ZONES + 1** (souk = 1, ruelle = 2, kasbah = 3, toits = 4, riad = 5, tanneries = 6 … remparts = 10), pas l'ordre de jeu.

## Arborescence
| Chemin | Rôle |
|---|---|
| `src/game.js` | **Tout le jeu**. Sur `v12` : version v10, à compléter par `patches/` |
| `patches/` | Patches, dans l'ordre : `v11c_riad_porte`, `v11d_riad_textures`, `v12a_10zones`, `v12b_vcanvas`, `v12c_canvas_cpu`, `v12d_souk`, `v12e_souk_facades`, `v12f_souk_surfaces`, `v12f2_souk_tons` (game.js), `v12a_index` (index.html) |
| `src/index.html` | Page : HUD, menus, overlay lunette |
| `vendor/three/` | three.js r187 |
| `tools/bundle.py` | Assemble `vendor` + `src` → `jeu/medina_fps.html` |
| `tools/apply_patch.py` | Applique un patch sans git |
| `tools/shot_sandbox.js` | **Capture utilisée pour la boucle visuelle** (WebP, voir méthode) |
| `tools/viewer_*.html` | Anciennes visionneuses Browserbase (échec : « Runtime.evaluate a expiré »). **Ne plus utiliser** |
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
- **v12e** (branche `v12`) : souk — toiles transversales remontées, rais de lumière à bords flous, soubassements, pilastres, climatiseurs, câbles, boîtiers, enseignes, étagères de poteries, charrette de fruits, taches au sol. **Critique : 32/100** (comme v12d).
- **v12f** (`v12f_souk_surfaces`) : façades du souk en enduit (`M.ochre`, `M.ochre2`), plaques d'enduit tombé (briques), coulures, salissures plus marquées sur TOUS les murs (`irregular()`), tapis kilim (`rugTex` refait), toile rayée plissée (`clothTex` refait, utilisée partout), toiles transversales affaissées, pavés plus irréguliers et chauds. Critique : **32** (1re version) puis **22** (version ocre trop orange/saturée : régression).
- **v12f2** (`v12f2_souk_tons`, **dernier patch**) : enduit chaux chaud moins orange, tapis drapés sur tringles et moins nombreux, souk `expo 1.04 / sat 0.55` (couleur moyenne mesurée ≈ référence). Critique : **32/100** (retour au niveau v12e, pas de gain). Seul « toiles, tapis suspendus » validé. i/s non mesurés chez William. HTML complet v12f2 envoyé à William le 20/12.
- **Boucle visuelle autonome : OPÉRATIONNELLE** (méthode ci-dessous).

## Backlog priorisé
1. **Leçon v12e→v12f2 : la note plafonne à 32.** Ajouter des objets ou retoucher les textures ne la fait pas bouger. Les reproches constants : bras-cylindre au premier plan, murs « grands plans » sans relief géométrique, pavés en grille, lumière terne sans contraste soleil/ombre, pas de HUD, image floue (480 px).
2. Prochain essai prioritaire (plus gros effet attendu) : (a) **bras/main** visibles en mode shot (voir 3) ; (b) **contraste soleil/ombre** dans le souk (trouées de toiles plus larges → taches de soleil franches au sol et sur les murs) ; (c) **relief géométrique** des façades (encadrements de portes/fenêtres en saillie, balcons, volets) ; (d) **HUD** visible en mode shot.
3. Arme et mains : le modèle détaillé existe (`hand()`, `gloveM`, ~ligne 1100) mais à 480 px on ne voit qu'un bras-cylindre → revoir la pose / le cadrage en vue fixe avant de remodeler.
4. Ruelle (zone 2), kasbah (référence `(2)`), toits (référence sans numéro) ; regarder `(3)`–`(6)`.
5. Les 5 nouvelles zones (4, 5, 6, 8, 9) : capturer, noter, corriger.
6. Occlusion ambiante, ombres de contact ; normal/roughness maps.
7. Garder ≥ 30 i/s chez William.
8. Fusionner `v11` puis `v12` dans `main` (à proposer à William).

## Boucle visuelle autonome — PAS À PAS (validée le 20/12 : souk v12c, v12d, v12e, v12f, v12f2 notés ainsi)

### A. Installer le jeu dans le bac à sable (une fois par session)
1. Récupérer depuis la branche `v12` avec `download_repo_file` : `src/game.js`, `src/index.html`, tous les `patches/*.diff`, `tools/apply_patch.py`, `tools/bundle.py`, `tools/shot_sandbox.js`, `vendor/three/three.module.js`, `vendor/three/three.core.js`. Ils arrivent dans `/files/input/<dossier>/` : les retrouver avec `find /files/input -type f`.
   (Alternative pour three.js : les fichiers téléversés par William dans `/files/input/*/three.module.js` et `three.core.js`.)
2. Recréer l'arborescence dans `/tmp/w` (`src/`, `patches/`, `tools/`, `vendor/three/`, `jeu/`), appliquer les patches dans l'ordre (section « Pour reprendre »), puis `cd /tmp/w && python3 tools/bundle.py` → `/tmp/w/jeu/medina_fps.html`.
3. `cp /tmp/w/tools/shot_sandbox.js /tmp/` (le script lit `file:///tmp/w/jeu/medina_fps.html` et utilise Playwright + SwiftShader, présents dans le bac à sable le 20/12).

### B. Capturer une zone du jeu
```bash
cd /tmp/w && python3 tools/bundle.py                     # TOUJOURS avant une capture (voir piège en E)
cd /tmp && W=480 H=270 Q=0.5 node shot_sandbox.js 1      # 1 = souk (indice ZONES + 1)
base64 -w0 /tmp/shots/z1.webp > /tmp/shots/z1.b64        # ≈ 20 000-26 000 caractères
```
Puis `browser_inspect` (largeur 960, hauteur 540) avec le champ `html` :
`<html><body style="margin:0;background:#000"><img style="width:960px;height:540px;display:block" src="data:image/webp;base64,CONTENU_DE_z1.b64"></body></html>`
→ on voit la capture + on obtient un `capture_id`.

### C. Capturer la référence (À FAIRE EN PREMIER dans la réponse)
✅ **Méthode sûre (v12f)** : télécharger la référence avec `download_repo_file` (branche `main`), la réduire `convert REF -resize 480x270^ -gravity center -extent 480x270 -quality 45 ref.webp`, puis l'afficher en base64 comme en B (≈ 20 000 caractères).
Références (branche **main**) :
- souk : `references/Gemini_Generated_Image_c87b2456bc424a51 (1).jpeg` (utilisée pour v12e, v12f, v12f2)
- kasbah (cour) : `references/Gemini_Generated_Image_c87b2456bc424a51 (2).jpeg`
- toits : `references/Gemini_Generated_Image_c87b2456bc424a51.jpeg`
- anciennes : `references/1_souk.jpeg`, `2_ruelle.jpeg`, `3_kasbah.jpeg`, `4_toits.jpeg`
⚠️ Échecs connus : URL raw.githubusercontent dans `<img>` → a marché pour v12e mais **capture noire** pour v12f (20/12) ; URL dans le champ `url` → « Runtime.evaluate a expiré » ; image via jsDelivr → capture noire.

### D. Faire noter par le critique
`review_visual(capture_id = jeu, reference_capture_id = référence, criteria = …)`. **Toujours les mêmes critères** (souk ; adapter seulement le nom de la scène pour les autres zones) :
1. Qualité graphique globale équivalente à l'image de référence (rue de souk marocain, jeu de tir à la première personne)
2. Murs : enduit et matériaux crédibles, pas d'aspect en blocs plats
3. Sol : pavés ou dalles lisibles et crédibles
4. Toiles tendues au-dessus de la rue, tapis et marchandises suspendus
5. Étals garnis (paniers, sacs d'épices, poteries, caisses)
6. Lumière chaude et poussière dans l'air comparables à la référence
7. Arme et mains du joueur crédibles
Les `capture_id` ne valent que **dans la réponse en cours** : référence + capture + note dans le même message.

### E. Corriger et sécuriser
⚠️ **Piège (v12f)** : `shot_sandbox.js` lit `jeu/medina_fps.html` → **relancer `python3 tools/bundle.py` après CHAQUE modification de `src/game.js`**, sinon on capture l'ancienne version.
💡 Contrôle gratuit avant de dépenser une capture : `convert z1.webp -format "%[fx:mean.r] %[fx:mean.g] %[fx:mean.b]" info:` et `convert z1.webp -colorspace HSL -format "%[fx:mean.g]" info:` (saturation) ; référence souk ≈ 0,36 / 0,31 / 0,25, saturation ≈ 0,28 ; v12f2 ≈ 0,33 / 0,29 / 0,22, saturation ≈ 0,26.
Modifier `/tmp/w/src/game.js` → `node --check` sur copie `.mjs` → bundle → recapturer (B) → renoter (D) → patch (base = patch précédent) → `write_file` dans `patches/` → vérifier par `apply_patch.py` + `cmp` → mettre à jour « État », l'ordre des patches et le backlog ici → entrée `JOURNAL.md` (note obtenue, défauts restants).

### Budget par réponse
**5 captures, 3 critiques** → 1 référence + 2 itérations (capture + note). Garder la dernière capture/critique pour ne pas finir au milieu d'un tour. **Toujours William** : sensations de jeu et i/s réels.

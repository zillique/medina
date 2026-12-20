# CLAUDE.md — reprise du projet MEDINA (Claude Code desktop, application Claude ou API)

Lis ce fichier en entier, puis `JOURNAL.md`, avant toute action.

## ▶ DÉMARRAGE RAPIDE D'UNE NOUVELLE SESSION (écrit le 20/12 à la clôture de la discussion)
**Phrase à donner à Claude** : « Récupère le dépôt zillique/medina, branche `v13`, lis `CLAUDE.md` puis `JOURNAL.md`, reconstruis la v13a dans le bac à sable et reprends le backlog. »
1. **Branche de travail = `v13`** (la plus récente ; elle contient tout : v11 + v12 + v13). `main` = v10. PR ouverte : `reprise-v10` → `main`. Branches `v11`, `v12` = étapes intermédiaires, déjà incluses dans `v13`.
2. **Reconstruire le jeu** : section « Boucle visuelle autonome — PAS À PAS », étape A (télécharger, appliquer les 11 patches dans l'ordre, `bundle.py`).
3. **Contrôle obligatoire** : après les 10 patches de `game.js`, on doit obtenir **264 241 octets, md5 `1d6f1006fb763dd96755503cc7c092f8`** (= v13a, vérifié le 20/12 en rejouant toute la chaîne depuis GitHub). Si ce n'est pas le cas, ne pas travailler dessus : chercher le patch fautif (`apply_patch.py` dit la ligne).
4. **Lire le backlog** (plus bas) et la dernière entrée de `JOURNAL.md`, puis demander à William ses résultats de test de la v13a s'il ne les a pas donnés.
5. **Gauntlet Loop (boucle visuelle)** : étapes A à E plus bas. Résumé : capture du jeu dans le bac à sable (`shot_sandbox.js`, WebP 480×270) → affichée en base64 dans `browser_inspect` ; référence de William (branche `main`) réduite pareil et affichée de la même façon **en premier** ; `review_visual` avec les 7 critères fixes et `reference_capture_id` ; corriger ; recapturer ; renoter. Budget par réponse : 5 captures, 3 notes. Ne jamais baisser les critères. Dernière note : **souk 32/100** (plafond depuis v12d).
6. **Sécuriser après chaque étape** (règle de William) : patch → `write_file` dans `patches/` → **retélécharger depuis GitHub et rejouer la chaîne complète** (pas seulement le dernier patch) → `CLAUDE.md` + `JOURNAL.md`. Livrer le HTML complet à William **une seule fois** en fin de tour.

## Règles de travail (demandées par l'utilisateur, William)
- Répondre **en français**, simplement et brièvement.
- **Sécuriser CHAQUE avancée, sans attendre qu'on le demande** (au cas où la session coupe) : après chaque étape réelle (correction, nouvelle zone, amélioration visuelle, test utilisateur, essai d'outil), commit sur `zillique/medina` **ET** mise à jour de `CLAUDE.md` (section « État ») **ET** entrée datée dans `JOURNAL.md`. Jamais de travail laissé seulement dans le bac à sable.
- Tenir **`JOURNAL.md` daté** : une entrée par étape (ce qui a été fait, ce qui est vérifié, ce qui ne l'est pas, note du critique).
- **Ne jamais présenter comme vérifié** ce qui ne l'a pas été (rendu, i/s, sensations de jeu). Dire « non testé ».
- **Ne pas écraser une version validée** : travailler sur une branche (`v11`, `v12`, `v13`…), fusionner dans `main` seulement après test.
- Proposer chaque fichier au téléchargement **une seule fois**, à la fin du travail (pas de copies répétées).
- Livrable final = **un seul fichier HTML** (`jeu/medina_fps.html`), sans ressource externe : modèles, textures et sons générés par code.
- **Gameplay voulu (style Call of Duty)** : zones ouvertes, on avance en atteignant la sortie ; tuer tous les ennemis n'est jamais obligatoire. Au moins 10 zones.
- **Monde continu (demande du 20/12, v13)** : les zones forment **une seule grande carte** ; on passe de l'une à l'autre en marchant, **sans écran noir ni téléportation**. Ne jamais réintroduire de fondu entre zones (seuls `?start=N` et la réapparition après la mort téléportent).
- **Boucle visuelle autonome voulue** : « boucler tant que la qualité n'est pas équivalente aux références ». Claude fait ses captures lui-même (méthode en bas de ce fichier, **qui marche**) et les fait noter par le critique, sans solliciter William. À la fin d'un tour : envoyer à William le HTML complet mis à jour (10 zones), une seule fois.

## Comment sauvegarder sur GitHub (important)
Dans l'application Claude, l'envoi direct d'un fichier du bac à sable (`write_sandbox_file`) **ne marche pas** (aucun identifiant de fichier fourni ; encore constaté le 20/12 à la clôture). Méthode qui marche :
1. Faire un **patch** : `diff -U1 AVANT.js APRES.js`, puis remplacer les 2 lignes d'en-tête par `--- a/src/game.js` / `+++ b/src/game.js` (base = résultat du patch précédent). `-U1` réduit la taille (v13a : 30 Ko).
2. Le déposer avec `write_file` dans `patches/` (afficher le patch avec `cat`, puis le recopier dans `content`).
3. **Vérifier** : `download_repo_file` du patch, l'appliquer à la base avec `tools/apply_patch.py`, comparer (`cmp`) au fichier du bac à sable.
   ⚠️ **Incident du 20/12** : `v12f2_souk_tons.diff` avait été déposé avec **une ligne de contexte mal recopiée** (lignes `covers` de la zone 2 à la place de la zone 1) → la chaîne cassait à v12f2 et v13a. Le patch avait été vérifié contre une base locale, pas contre la chaîne GitHub. Corrigé (commit fb625f4). **Règle : après chaque dépôt, rejouer TOUTE la chaîne depuis les fichiers téléchargés de GitHub et vérifier le md5 final.** Recopier le patch avec `cat` intégral, jamais en le retapant.
4. Le HTML (2,4 Mo) ne se dépose pas : il se reconstruit avec `tools/bundle.py`.
5. Contrôle de syntaxe : `cp src/game.js /tmp/g.mjs && node --check /tmp/g.mjs` (un `node --check` sur `.js` ne voit pas toutes les erreurs).

**Pour reprendre** (branche `v13`) : récupérer `src/game.js` (= v10) et `src/index.html`, appliquer **dans l'ordre** tous les patches :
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
python3 tools/apply_patch.py patches/v13a_monde_continu.diff   src/game.js
python3 tools/apply_patch.py patches/v12a_index.diff           src/index.html
md5sum src/game.js                                              # attendu : 1d6f1006fb763dd96755503cc7c092f8 (v13a)
python3 tools/bundle.py                                         # reconstruit jeu/medina_fps.html
```
Quand un `src/game.js` complet pourra être déposé (Claude Code desktop, ou William à la main), le remplacer par la version patchée et vider `patches/` (le noter au journal).

## Le projet
FPS solo navigateur (three.js r187), mission « médina marocaine en guerre », joueur SGT. BENNETT, escouade IA.
Cahier des charges : `consigne.txt`. Cibles visuelles : `references/1_souk.jpeg` … `4_toits.jpeg` + **nouvelles références de William** (branche `main` uniquement) `references/Gemini_Generated_Image_c87b2456bc424a51*.jpeg` : sans numéro = toits au coucher du soleil (sniper), `(1)` = **souk**, `(2)` = cour de kasbah (zellige, arcades, palmiers), `(3)`–`(6)` pas encore regardées.

### La carte continue (v13a) — tout va vers le nord (z négatif), axe x = 0
Positions calculées par `LAY` (début de la section « ZONE 4 TOITS ») : chaque zone a une face sud (entrée) et une face nord (sortie), reliées par une **ruelle** (`lane()`, largeur 2,6 m) de 12 à 18 m.
| N° (`?start=N`) | Zone | Indice `ZONES` (`?shot&zone=` = indice + 1) | Centre z (v13a) | Passage vers la suivante |
|---|---|---|---|---|
| 1 | Souk | 0 | carte principale | z < 6 |
| 2 | Ruelle → place | 1 | carte principale | z < -33 |
| 3 | Porte de la kasbah (ouverte, 3 vagues) | 2 | carte principale | arche (z -81,5 à -86) → ruelle |
| 4 | Tanneries 15:00 | 5 | -116,8 | porte nord → ruelle |
| 5 | Fondouk 15:45 | 6 | -153,6 | porte nord → ruelle |
| 6 | Médersa 16:30 | 7 | -190,4 | portail nord → ruelle |
| 7 | Riad 17:30 | 4 | -240,75 (RX = 0) | porte nord (ouverte en v13a) → ruelle |
| 8 | Jardins de l'Agdal 17:55 | 8 | -289,75 | porte nord **centrale** → ruelle |
| 9 | Remparts 18:15 | 9 | -355,95 | tour nord percée → **passerelle** en hauteur (40 m vers l'est) |
| 10 | Toits 18:40 (finale, 2 vagues) | 3 | groupe `ROOFG` décalé de `LAY.DX = -250`, `LAY.DZ ≈ -395,65` | fin après la 2e vague ou 45 s |
- **Changement de zone** : `seamless()` (appelée en tête de `updateMission`) ; ennemis de la zone suivante créés dès qu'on approche de la sortie (`spawnFor`), zone activée en franchissant la face sud (`enterZone`) : objectif, munitions, retrait des ennemis de l'ancienne zone (`userData.zi`).
- **Lumière** : `zoneLight()` fait une transition douce (≈ 1,4 s) vers la lumière de la zone ; `setObjective` ne touche plus à la lumière ; ciel mélangé jour/crépuscule (`applySkyMix`).
- **Affichage** (`updateVis`) : îlots visibles = zone courante ± 1 ; décors > 80 m (montagnes, mer) = zone courante et suivante ; carte principale (`WORLD_MAIN`) jusqu'aux tanneries ; riad (`RIADG`) de la médersa aux jardins ; toits (`ROOFG`) remparts + toits.
- **Limites du joueur** : au-delà de z = -86,2, `rectClamp()` sur la liste `RECTS` (zones, ruelles, passerelle, toits) ; avant, ancienne logique (souk, ruelle, place, arche).
- **Nettoyage** : `carve()` enlève décors/colliders gênants dans les passages ; `cull()` a retiré 236 décors derrière la kasbah et 72 éléments de la ville des remparts (remplacée par la ville des toits). `window.__medina.CARVED` / `CULLED` pour contrôler.
⚠️ `shot_sandbox.js 1` utilise `?shot&zone=1` = **indice ZONES + 1** (souk = 1, ruelle = 2, kasbah = 3, toits = 4, riad = 5, tanneries = 6 … remparts = 10), pas l'ordre de jeu.

## Arborescence
| Chemin | Rôle |
|---|---|
| `src/game.js` | **Tout le jeu**. Sur `v13` : version v10, à compléter par `patches/` |
| `patches/` | Patches, dans l'ordre : `v11c_riad_porte`, `v11d_riad_textures`, `v12a_10zones`, `v12b_vcanvas`, `v12c_canvas_cpu`, `v12d_souk`, `v12e_souk_facades`, `v12f_souk_surfaces`, `v12f2_souk_tons`, `v13a_monde_continu` (game.js), `v12a_index` (index.html) |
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
Crochets de test : `window.__ready`, `window.__medina` (ORDER, ISL, LAY, RECTS, SEAM, collide, bounds, updateMission, startZone, enterZone, updateVis, THREE, scene, colliders…). Sans GPU, cliquer « Play » fait planter l'onglet.
**Test de marche v13** (sans GPU) : pour chaque zone, `startZone(i, true)`, placer le joueur 3 m avant la sortie, avancer par pas de 0,25 m avec `collide()` + `updateMission(0.05)` jusqu'à l'intérieur de la zone suivante ; vérifier le changement de `zoneIdx` et l'absence de blocage. Captures libres : `?shot&zone=1` puis `startZone`, `player.pos.set`, `player.yaw` (0 = nord) dans `page.evaluate`, attendre 5 s, `canvas.toDataURL`. Plusieurs vues en une seule capture : `montage … -tile 2x2 -geometry 320x180+1+1` (≈ 24 000 caractères base64).

## Commandes du jeu
ZQSD/WASD, souris, clic gauche tir, clic droit viser, molette = arme, **clic molette = recharger**, Maj sprint, Espace saut, Ctrl/C accroupi, R recharger, G grenade, 4 fumigène, E interagir, Échap pause.

## État au 20/12/2026 (horloge du bac à sable)
- **v10** (`main`, PR `reprise-v10` ouverte) : testée par William, 24-26 i/s, OK.
- **v11c/v11d** (branche `v11`) : riad + porte. Riad 34 i/s chez William.
- **v12a–c** (branche `v12`) : 10 zones ouvertes, clic molette, chargement 7× plus rapide.
- **v12d → v12f2** (branche `v12`) : souk retravaillé. **Critique souk : 28 → 32/100**, plafonne à 32. **William : 20 i/s dans le souk en v12f2** (contre 24-26 en v10).
- **v13a** (branche `v13`, `v13a_monde_continu`, **dernier patch**) : **monde continu** — 10 zones reliées par des ruelles et une passerelle, plus d'écran noir, lumière en transition douce, zones éloignées masquées. Vérifié sans GPU : les 7 passages à pied, sans blocage ni erreur ; vue de 4 passages (arche, ruelle, porte nord du riad, tour des remparts). Non vérifié : i/s, sensations, combats en chemin, écran de fin, aspect des autres endroits des zones.
- **Boucle visuelle autonome : OPÉRATIONNELLE** (méthode ci-dessous).
- **Clôture de la discussion du 20/12** : chaîne complète des patches rejouée depuis GitHub → v13a identique au fichier de travail (md5 ci-dessus). Rien n'est resté seulement dans le bac à sable. En attente : test de la v13a par William (i/s, passages, blocages).

## Backlog priorisé
1. **William** : tester la v13a (partie complète du souk aux toits) — passages, i/s (le souk était à 20 i/s), endroits où l'on reste bloqué.
2. **i/s** : le souk v12f2 est à 20 i/s → alléger (1 400 particules, ~80 plans, tapis/toiles) ou fusionner les géométries ; objectif ≥ 30 i/s.
3. **Ruelles de liaison** : les habiller (portes, fenêtres en relief, linge, lanternes) et vérifier en capture ; contrôler la maison voisine du riad qui touche la ruelle sud (`CARVED` : KEEP -8,8…-0,6 ; z -226,6…-217,5).
4. **Leçon v12e→v12f2 : la note plafonne à 32.** Pistes : (a) bras/main visibles en mode shot ; (b) contraste soleil/ombre dans le souk ; (c) relief géométrique des façades ; (d) HUD visible en mode shot.
5. Arme et mains : le modèle détaillé existe (`hand()`, `gloveM`, ~ligne 1100) mais à 480 px on ne voit qu'un bras-cylindre → revoir la pose / le cadrage en vue fixe avant de remodeler.
6. Ruelle (zone 2), kasbah (référence `(2)`), toits (référence sans numéro) ; regarder `(3)`–`(6)`.
7. Les 5 zones îlots (tanneries, fondouk, médersa, jardins, remparts) : capturer, noter, corriger.
8. Occlusion ambiante, ombres de contact ; normal/roughness maps.
9. Fusionner `v11`, `v12` puis `v13` dans `main` (à proposer à William).

## Boucle visuelle autonome — PAS À PAS (validée le 20/12 : souk v12c, v12d, v12e, v12f, v12f2 notés ainsi)

### A. Installer le jeu dans le bac à sable (une fois par session)
1. Récupérer depuis la branche `v13` avec `download_repo_file` : `src/game.js`, `src/index.html`, tous les `patches/*.diff`, `tools/apply_patch.py`, `tools/bundle.py`, `tools/shot_sandbox.js`, `vendor/three/three.module.js`, `vendor/three/three.core.js`. Ils arrivent dans `/files/input/<dossier>/` : les retrouver avec `find /files/input -type f`.
   (Alternative pour three.js : les fichiers téléversés par William dans `/files/input/*/three.module.js` et `three.core.js`.)
   ⚠️ Si un même nom a été téléchargé plusieurs fois, prendre le plus récent : `find /files/input -name X -printf '%T@ %p\n' | sort -n | tail -1`.
2. Recréer l'arborescence dans `/tmp/w` (`src/`, `patches/`, `tools/`, `vendor/three/`, `jeu/`), appliquer les patches dans l'ordre (section « Pour reprendre »), vérifier le md5, puis `cd /tmp/w && python3 tools/bundle.py` → `/tmp/w/jeu/medina_fps.html`.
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
Modifier `/tmp/w/src/game.js` → `node --check` sur copie `.mjs` → bundle → recapturer (B) → renoter (D) → patch (base = patch précédent) → `write_file` dans `patches/` → vérifier en **rejouant toute la chaîne** depuis GitHub + `cmp`/md5 → mettre à jour « État », l'ordre des patches, le md5 attendu et le backlog ici → entrée `JOURNAL.md` (note obtenue, défauts restants).

### Budget par réponse
**5 captures, 3 critiques** → 1 référence + 2 itérations (capture + note). Garder la dernière capture/critique pour ne pas finir au milieu d'un tour. **Toujours William** : sensations de jeu et i/s réels.

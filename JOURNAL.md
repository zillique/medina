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

## 20/12/2026 — Reprise : état constaté du dépôt (session Claude, application)
- Commits du 20/12 (« Add files via upload ») : la version présente est la **v10** (`jeu/medina_fps_v10.html`, `jeu/game_v10.js`, captures `v10_*`, `cmp_v10.jpg`). Aucune entrée de journal pour v7 à v10 : contenu de ces versions **non documenté**.
- **Vérifié** : `src/game.js` = `jeu/game_v10.js` (même MD5, 1763 lignes, syntaxe OK). `jeu/medina_fps.html` = `jeu/medina_fps_v10.html` (même MD5). three.js du dossier `vendor/` : REVISION 187.
- **Vérifié** : le HTML v10 contient en plus un **badge Lovable** injecté (CSS `#lovable-badge`), absent de `src/`. `python3 tools/bundle.py` produit donc un fichier un peu différent (sans badge), avec le même code de jeu.
- **Corrigé** : `tools/test_play.js` passait `{ timeout }` en 2e argument de `waitForFunction` (= argument de la fonction, pas option) → délai réel 30 s au lieu de 60 s. Désormais `waitForFunction(..., null, { timeout: 300000 })`.
- **Non testable ici** : en rendu logiciel (SwiftShader, sans GPU), le jeu démarre (`__ready`) mais tourne à ~0,1 i/s puis l'onglet plante après « Play ». L'anomalie v6 (déplacement/tir/rechargement) reste **non vérifiée** pour la v10.
- PR #1 ouverte (« cause de l'anomalie v6 + test_play qui mesure les i/s réels ») : contenu non relu.

## 20/12/2026 — Test utilisateur de la v10
- **Testé par William dans Chrome** : 24-26 i/s, déplacement, tir, R et molette fonctionnent. L'anomalie v6 n'existe pas en v10 (c'était un artefact du test sans GPU).
- PR `reprise-v10` → `main` ouverte.

## 20/12/2026 — v11c : zone 5 « Le Riad » + porte de la kasbah (branche `v11`)
- **Où est le code** : `patches/v11c_riad_porte.diff` = différence entre `src/game.js` (v10) et la v11c. L'outil d'envoi de fichiers du bac à sable vers GitHub (`write_sandbox_file`) ne fournit pas d'identifiant de fichier dans cette application → `src/game.js` (198 Ko) et `jeu/medina_fps.html` (2,3 Mo) n'ont **pas** pu être déposés directement.
- **Vérifié** : le patch téléchargé depuis GitHub, appliqué à `src/game.js` v10 avec `tools/apply_patch.py`, redonne **à l'identique** la v11c du bac à sable (`cmp` sans différence). Syntaxe OK (`node --check`).
- **Nouvelle zone « Le Riad »** (centre x = -300, z = 0) : patio à arcades sur 2 niveaux, fontaine octogonale en zellige, 4 orangers, sol en briquettes, tuiles vertes, portes cloutées, lanternes, jarres, banquettes, maisons voisines + minaret. Lumière 17:30 fixe. Combat : 6 ennemis + 1 vague de 6 renforts par 3 portes → « RIAD SECURED » → toits.
- **Porte de la kasbah** : après la vague 3, « GATE SECURED — ENTER THE KASBAH », la porte s'ouvre (halo doré dans l'arche), passage au centre de l'arche (|x| < 1,3), fondu « 17:30 — THE RIAD » au-delà de z = -85,5.
- **Guidage** : objectif « WAVE n / 3 — ENEMIES LEFT: n » ; repère sur les derniers ennemis après 8 s ; ennemis coincés retirés après 60 s ; message « THE GATE OPENS AFTER WAVE 3 / 3 » si on approche trop tôt.
- **Raccourcis** : `?start=N` (N = 1..5) démarre dans la zone N ; `?shot&zone=5` = vue du riad. Crochet de test `window.__medina`.
- **Vérifié (navigateur sans GPU)** : passage porte → riad à pied (touche W) après fin simulée des vagues ; `?start=5` OK ; texte de l'objectif OK.
- **Testé par William** : accès au riad avec `?start=5` OK, **34 i/s** dans le riad.

## 20/12/2026 — Retour de William sur la v11c
- **Passage kasbah → riad en partie normale : OK** (« WAVE 3 / 3 » puis « GATE SECURED » vus).
- **Capture du riad reçue** (menu ouvert, 30 i/s affichés). Défauts relevés par moi (pas par le critique) :
  1. zellige des bacs, de la fontaine et des soubassements : gros losanges clairsemés sur fond crème → effet « confettis », criard ;
  2. sol : chevrons mal dessinés + petits carrés blancs/bleus → sol très bruité ;
  3. orangers en éclats : la déformation aléatoire par sommet d'un `IcosahedronGeometry` (non indexé) ouvrait des fissures entre les faces, + ombrage plat ;
  4. badge « Edit with Lovable » toujours visible (vient de l'ancien HTML, pas de `src/`).

## 20/12/2026 — v11d : textures du riad (`patches/v11d_riad_textures.diff`, à appliquer après v11c)
- **Sol** : vrais chevrons (bejmat) en briquettes 2:1, joints fins, raccord parfait (période 4u), usure légère ; plus de carrés colorés.
- **Zellige** (riad seulement, `zelligeStarTex`) : étoiles à 8 branches + croix, joints sombres, émail légèrement varié, plus brillant (rugosité 0,28). Le zellige des autres zones (`T.zellige`) n'est pas touché.
- **Bande de zellige au sol** autour de la fontaine (anneau octogonal).
- **Orangers** : 9 touffes lisses au lieu de 5 éclats (déformation continue, normales lissées) + texture de petites feuilles.
- **Vérifié** : syntaxe OK ; `?shot&zone=5` rendu sans erreur dans le bac à sable (47 s, sans GPU) ; patch relu depuis GitHub, appliqué à la v11c → identique au fichier du bac à sable (`cmp`).
- **Non vérifié** : aspect réel (je ne peux pas voir l'image produite ; essai du navigateur de vérification via jsDelivr : échec « La page n'a pas pu être examinée »), i/s chez William, note du critique.

## 20/12/2026 — v12a : 10 zones ouvertes « style Call of Duty » + clic molette = recharger (branche `v12`)
- **Demande de William** : zones ouvertes sans obligation de tuer tous les ennemis ; au moins 10 zones ; recharger au clic molette.
- **Patches** (à appliquer après v11d) : `patches/v12a_10zones.diff` (`src/game.js`) et `patches/v12a_index.diff` (`src/index.html`, aide des commandes). **Vérifié** : téléchargés depuis GitHub, appliqués à v11d / index v10 → identiques au bac à sable (`cmp`).
- **Zones ouvertes** : souk → ruelle dès z < 6 ; ruelle → place dès z < -33 (ennemis restants conservés) ; porte de la kasbah **ouverte dès l'arrivée**, 3 vagues en pression, passage dès z < -85,5 ; riad et nouvelles zones : on passe en atteignant la **sortie nord** (halo doré, repère d'objectif) ; une vague de renforts arrive après 35 s ou s'il reste ≤ 2 ennemis. Toits (finale) : 2 vagues, fin quand la 2e est éliminée ou après 45 s (le toit ennemi est inaccessible).
- **5 nouvelles zones** (îlots séparés, affichés seulement quand actifs, lumière fixe) : 4 Tanneries (15:00, cuves de teinture, peaux qui sèchent), 5 Fondouk (15:45, caravansérail, puits, charrettes, foin), 6 Médersa (16:30, bassin, sol en marbre, portail, minaret), 8 Jardins de l'Agdal (17:55, grand bassin, pavillon, oliveraie, palmiers, Atlas au loin), 9 Remparts (18:15, chemin de ronde crénelé, tours, canons, océan, coucher de soleil).
- **Ordre de jeu** (10 zones) : Souk, Ruelle, Porte de la kasbah, Tanneries, Fondouk, Médersa, Riad, Jardins, Remparts, Toits. `?start=N` suit maintenant cet ordre (N = 1..10). `?shot&zone=N` reste par indice de `ZONES` (6..10 = nouvelles zones).
- **Clic molette = recharger** (`mousedown` bouton 1 + `auxclick` bloqué). La molette (rotation) change toujours d'arme.
- **Vérifié (navigateur sans GPU, par appel direct de la logique)** : enchaînement des 10 zones jusqu'à la finale sans tuer d'ennemis, aucune erreur de page ; 5 vues `?shot&zone=6..10` rendues sans erreur (contrôle grossier des couleurs : ciel, murs, sol présents, pas de vue noire).
- **Non vérifié** : aspect réel des nouvelles zones, i/s, combats, collisions en marchant, clic molette réel, écran de fin affiché.
- Erreur évitée : `node --check src/game.js` ne détecte pas toutes les erreurs (fichier traité hors module) → vérifier avec une copie `.mjs`.

## 20/12/2026 — Essai de boucle visuelle autonome (demande de William : « être parfaitement autonome »)
- **Constaté** (page de test dans le navigateur de vérification `browser_inspect`, Browserbase) : WebGL2 disponible avec un **vrai GPU** (« ANGLE (Intel, Mesa Intel UHD Graphics 630) ») ; WebGPU absent. jsDelivr sert le dépôt : `cdn.jsdelivr.net/gh/zillique/medina@<commit>/src/game.js` → 200, `application/javascript`. `raw.githubusercontent.com` → `text/plain` (inutilisable pour un module).
- **Ajouté** : `tools/viewer_cdn.html` (2,5 Ko, à coller dans le champ `html` du navigateur). Il télécharge `src/game.js` (v10) + `src/index.html` + patches à la révision `REV`, applique les patches en JavaScript (même algorithme que `apply_patch.py`), remplace `location.search` par `window.__Q` et `localStorage` par un faux stockage (page `about:blank` : `localStorage` interdit), puis lance la vue fixe.
- **Vérifié** : l'applicateur JavaScript, testé dans Node sur les patches locaux, redonne **exactement** `game_v12a.js` (comparaison de chaînes) et l'aide v12a de `index.html`. Dans le navigateur de vérification : patches appliqués, HUD et menu v12a affichés (texte « R / wheel click reload »), puis erreur `localStorage` → corrigée.
- **Échec** : après la correction, 2 essais (1280×720 puis 640×360) ont donné « Runtime.evaluate a expiré » : la construction de la scène bloque la page plus longtemps que l'attente de l'outil (`wait_for_text`). **Aucune capture du rendu 3D obtenue.** Limite de 5 captures par réponse atteinte.
- **Pistes pour la suite** (non testées) : (1) construire la scène par morceaux en rendant la main au navigateur (`await` entre zones / îlots) ou ne construire que la zone demandée en mode `shot` ; (2) essai sans `wait_for_text` ; (3) voie de secours : capture faite dans le bac à sable (SwiftShader, ≈ 1 min par vue), réduite en JPEG et intégrée en base64 dans une page montrée au navigateur (≈ 27 000 caractères à 480 px).

## 20/12/2026 — v12b + v12c : chargement 7 fois plus rapide ; boucle visuelle toujours bloquée
- **Mesure** (bac à sable, rendu logiciel, vue riad `?shot&zone=5`, chronométrage de chaque instruction de premier niveau de `game.js`) : chargement total **34,3 s**, dont **21,7 s** pour une seule ligne (`wornPaint`, textures de l'arme) et 22,8 s pour la 1re image (envoi des textures canvas au GPU).
- **Cause** : les canvas 2D étaient « accélérés » ; chaque `getImageData` (cartes de relief → normales) et chaque envoi de texture forçait une relecture GPU → CPU très lente.
- **Correction** : `getContext('2d', { willReadFrequently: true })` (canvas en mémoire CPU) dans `vcanvas` (**v12b**, `patches/v12b_vcanvas.diff`, commit 490a22b) puis dans `canvas` et `cnv` (**v12c**, `patches/v12c_canvas_cpu.diff`, commit 66e16dd). Résultat : `wornPaint` 21,7 s → 0,2 s ; vue riad prête en **4,7 s** au lieu de 34,3 s (même machine). Image non noire, couleurs moyennes inchangées (85/78/70).
- **Vérifié** : chaque patch appliqué à sa base avec `tools/apply_patch.py` → identique au fichier du bac à sable (`cmp`). **Non vérifié** : aspect identique à l'œil, effet sur les i/s et le temps de chargement chez William (devrait raccourcir le chargement).
- **Navigateur de vérification (5 essais, tous sans image 3D)** :
  1. `viewer_cdn.html` + `wait_for_text` (v12b puis v12c) : « Runtime.evaluate a expiré » (×2).
  2. Sans `wait_for_text` : capture prise **≈ 0,2 s après le chargement de la page**, avant l'exécution du jeu (seul le texte de statut visible). → l'outil n'attend pas.
  3. Module inséré par `document.write` (pour retarder l'événement `load`) : capture à « PATCHS OK @2396ms », jeu pas encore exécuté.
  4. **Visionneuse v3 synchrone** (`tools/viewer_sync.html`) : XHR synchrones, three.js + jeu assemblés en script classique (même logique que `bundle.py`), 40 images rendues avant la fin du script. **Marche dans le bac à sable** (Playwright : `load` à 4,9 s, `SHOT_OK`, image correcte) mais dans Browserbase : « Runtime.evaluate a expiré » (page bloquée trop longtemps pour l'outil).
- **Conclusion provisoire** : l'outil exige une page qui reste réactive ET une capture faite après le rendu ; il capture tout de suite sans `wait_for_text`, et `wait_for_text` expire si la page est bloquée longtemps. Durée exacte du délai de l'outil : inconnue.

## 20/12/2026 — Visionneuse v4 (iframe d'un autre site) + délai de l'outil mesuré
- **Idée** : faire tourner le jeu dans un `<iframe>` servi par un **autre site** (`raw.githack.com`) ; avec l'isolation des sites de Chrome, l'iframe tourne dans un autre processus, donc la page parente reste réactive pendant le chargement du jeu.
- **Ajouté** : `tools/viewer_frame.html` et `tools/viewer_parent.html`. Commits 1c1311c et 4cb0418.
- **Vérifié dans le bac à sable** (Playwright, isolation des sites forcée) : la page parente reste réactive pendant que 4 zones se construisent.
- **Navigateur de vérification (4 captures)** : grille de 4 zones → « Runtime.evaluate a expiré » ; minuteur `SHOT_FIN` à 25 s → échec ; à 10 s → **capture réussie** (attente maximale de `wait_for_text` entre 10 et 25 s) ; une seule zone en iframe → « Runtime.evaluate a expiré ».
- **Hypothèse (non prouvée)** : pas d'isolation des iframes d'un autre site dans ce navigateur.

## 20/12/2026 — ✅ Boucle visuelle autonome DÉBLOQUÉE (piste B) + v12d souk
- **Méthode qui marche** (1er essai réussi) : rendu dans le bac à sable (Playwright + SwiftShader) avec `tools/shot_sandbox.js` → **WebP 480×270, qualité 0,5 ≈ 14-16 Ko** → base64 ≈ 19-20 000 caractères → page `<img src="data:image/webp;base64,…" style="width:960px;height:540px">` passée au champ `html` de `browser_inspect` (960×540) → capture visible + `capture_id` → `review_visual` avec la référence. Vue souk prête en ≈ 10 s dans le bac à sable (v12c).
- **Référence** : capturée directement par URL (`<img src="https://raw.githubusercontent.com/zillique/medina/main/references/…">`), sans recopie. Nouvelles références de William (7 images `references/Gemini_Generated_Image_c87b2456bc424a51*.jpeg`, sur `main`). Vues : `.jpeg` = toits au coucher du soleil (sniper), `(1)` = **souk** (tapis suspendus, toiles, étals, poussière, HUD complet), `(2)` = cour de kasbah (zellige, arcades, palmiers). `(3)` à `(6)` non encore regardées.
- **Souk v12c, critique : 28/100.** Défauts : murs en grands aplats, sol sombre et uniforme, couverture en lattes sombres, étals pauvres, peu de tapis, pas de poussière, rayons en quads, arme et mains simplifiées, pas de HUD (mode shot).
- **v12d** (`patches/v12d_souk.diff`, après v12c) : couverture en **toiles** au lieu des nattes sombres (1 seule natte gardée) ; **nouveau sol en pavés** irréguliers clairs (canvas 1024, joints sombres, relief `bumpMap`) ; papiers au sol ; **~40 tapis/textiles suspendus** sur les façades (3,3-4,6 m, barre en bois) ; **toiles affaissées en travers de la rue** tous les ~3 m avec cordes ; **sacs d'épices, paniers, jarres** le long des murs (~30) ; **poussière** : 1 400 particules chaudes additives + voiles doux.
- **Vérifié** : syntaxe OK ; patch appliqué à v12c → identique au fichier du bac à sable (`cmp`). Capture vue (`toolu_01L1UBDDNyrwCZBwcKfaHx7w`) : toiles, tapis, pavés et poussière visibles.
- **Souk v12d, critique : 32/100** (+4). Restent : murs en aplats (pas d'enduit écaillé, briques, câbles, climatiseurs, volets) ; pavés trop réguliers, répétitifs ; **une toile rouge trop basse au 1er plan masque le haut de l'image** ; étals encore pauvres (pas d'étagères de poteries, de charrette) ; rayons de lumière = quads à bords nets ; arme/mains simplifiées (bras = cylindre) ; pas de HUD dans le mode shot.
- **Non vérifié** : i/s chez William (1 400 particules + ~80 plans ajoutés), aspect sur vrai GPU.

## 20/12/2026 — v12e : souk, façades et encombrement (`patches/v12e_souk_facades.diff`, après v12d, commit 2d1b1a5)
- **Toiles en travers** remontées de 4,4-4,9 m à **5,0-5,3 m** ; celles situées entre z = 28,5 et 33,5 (juste au-dessus de la vue fixe) masquées.
- **Rais de lumière** : la texture `shaftTex` reçoit enfin son dégradé horizontal (le code le créait sans l'appliquer) → bords latéraux flous.
- **Façades** (les deux côtés, z = 8 à 46) : soubassements humides en relief, pilastres/décrochements de 12-28 cm, climatiseurs avec grille et tuyau d'écoulement, 3 câbles le long de chaque façade, boîtiers électriques, enseignes en drapeau ; câbles en travers de la rue tous les 2,5-4,5 m.
- **Étals** : 5 étagères de poteries (3 niveaux, jarres terre cuite / bleues / vertes / ocre) ; une charrette de fruits (~90 fruits, roues, brancards, collision invisible).
- **Sol** : 22 taches de saleté semi-transparentes pour casser la répétition des pavés.
- **Vérifié** : syntaxe OK ; patch appliqué à v12d avec `apply_patch.py` → identique au fichier du bac à sable (`cmp`). Capture du souk (480×270 agrandie à 960×540) **vue par moi** : climatiseur, câbles, étagères de poteries visibles, plus de toile basse au premier plan.
- **Non vérifié** : **note du critique** (pas obtenue, voir ci-dessous) ; i/s chez William ; aspect sur vrai GPU.
- **Capture de la référence : 2 échecs.** (1) `url` = `raw.githubusercontent.com/zillique/medina/v12/references/1_souk.jpeg` → « Runtime.evaluate a expiré » ; (2) page `html` avec `<img src="https://cdn.jsdelivr.net/gh/zillique/medina@v12/references/1_souk.jpeg">` → **capture noire** (image non chargée ou chemin faux, non déterminé). Le `capture_id` du souk v12e n'étant plus disponible, aucune note n'a été demandée.
- **Constat sur l'arme et les mains** : le code contient déjà des mains gantées détaillées (`hand()`, doigts, manchette, `gloveM` texturé, ~ligne 1087). Le « bras-cylindre » vu par le critique tient probablement au cadrage / à la petite taille de la capture (hypothèse non vérifiée) → revoir la pose en vue fixe avant tout remodelage.

## 20/12/2026 — Contrôle de la documentation de reprise (question de William)
- **Relu** : `CLAUDE.md`, `JOURNAL.md`, `tools/shot_sandbox.js` (branche `v12`) ; arborescences `v12` et `main`.
- **Déjà présent** : méthode de capture (piste B), budget 5 captures / 3 critiques, ordre des patches, visionneuses Browserbase marquées obsolètes, échecs de capture de la référence.
- **Lacunes trouvées et comblées dans `CLAUDE.md`** (commit b175e00), section « Boucle visuelle autonome — PAS À PAS » :
  1. installation du jeu dans le bac à sable (fichiers à récupérer, `/tmp/w`, copie de `shot_sandbox.js`) — n'était pas écrite ;
  2. les **7 critères du critique** écrits en toutes lettres — `CLAUDE.md` renvoyait à « JOURNAL v12d », qui ne les contenait pas ;
  3. **URL exactes** des références (branche `main`, `%20`) et gabarits HTML à coller ;
  4. rappel : `shot_sandbox.js N` utilise `?shot&zone=N` (indice `ZONES` + 1), pas l'ordre de jeu.
- **Non retrouvé** : le nom exact de la référence utilisée pour les notes 28 et 32 (probablement `(1)`, non vérifié). Les images `Gemini_*` n'existent que sur `main`, pas sur `v12`.

## 20/12 — Notation de la v12e souk (boucle autonome, sans William)
- Référence `Gemini_Generated_Image_c87b2456bc424a51 (1).jpeg` (main) affichée via `<img>` raw.githubusercontent → **OK** (l'échec précédent ne s'est pas reproduit).
- Capture v12e : 640×360 dans le bac à sable (22 s), réduite à 480×270 WebP q55 (19 320 caractères base64), affichée 960×540 → OK.
- **Note du critique : 32/100**, identique à la v12d : climatiseurs, câbles, étagères, charrette n'ont rien apporté à la note.
- Seul critère validé : sol (pavés lisibles, mais répétitifs, sans débris).
- Défauts : murs en aplats beige-gris ; toiles = plans rigides ; tapis = quelques bannières à losanges ; étals clairsemés ; particules uniformes, pas d'ombres de contact ni de poussière au sol ; bras-cylindre, main simpliste, arme peu définie ; PNJ flous ; pas de HUD.
- Non vérifié : i/s chez William.

## 20/12/2026 — v12f / v12f2 : souk, grandes surfaces (boucle autonome, 3 notes)
- **Référence** : `Gemini_Generated_Image_c87b2456bc424a51 (1).jpeg` (souk). L'URL raw dans `<img>` a donné une capture noire cette fois ; méthode sûre = `download_repo_file` + réduction 480×270 + base64 (notée dans CLAUDE.md, étape C).
- **v12f** (`patches/v12f_souk_surfaces.diff`, commit f47b034) : plaques d'enduit tombé avec briques, coulures, salissures plus fortes sur tous les murs (`irregular()`), tapis kilim (`rugTex` refait), toile rayée plissée (`clothTex` refait), toiles transversales affaissées, pavés irréguliers plus chauds, façades du souk en enduit ocre (`M.ochre`).
  - 1re version : **32/100**. Version ocre : **22/100** (trop orange et saturée, tapis « posters » : régression).
- **v12f2** (`patches/v12f2_souk_tons.diff`, commit 1ff33ab) : enduit chaux chaud moins orange, tapis moins nombreux, drapés sur tringles, souk `expo 1.04 / sat 0.55`. Couleur moyenne mesurée ≈ référence. **32/100** : retour au niveau v12e, aucun gain. Seul critère validé : toiles et tapis suspendus.
- **Vérifié** : syntaxe (`node --check`), capture du souk, les 2 patches réappliqués donnent exactement le fichier de travail (`cmp`).
- **Non vérifié** : i/s chez William, rendu avec vraie carte graphique, autres zones (la toile et les salissures modifiées touchent aussi les autres zones : non recapturées).
- **Piège rencontré** : `shot_sandbox.js` lit le HTML assemblé → relancer `bundle.py` après chaque modification (deux mesures faites par erreur sur l'ancienne version, repérées grâce à la mesure de couleur, avant de dépenser une capture).
- **Leçon** : la note plafonne à 32 avec les retouches de textures et d'objets. Prochaines pistes à plus fort effet : bras/main visibles en vue fixe, contraste soleil/ombre franc, relief géométrique des façades, HUD visible en capture.
- HTML complet v12f2 (10 zones) envoyé à William.

## 20/12/2026 — Retour de William sur la v12f2
- **20 i/s dans le souk** (contre 24-26 en v10) : les ajouts du souk coûtent cher.
- **Demande** : les zones doivent communiquer **sans interruption ni écran noir** — une seule grande carte avec des parties, comme dans Call of Duty.

## 20/12/2026 — v13a : MONDE CONTINU (branche `v13`, `patches/v13a_monde_continu.diff`, après v12f2, commit 4576a6e)
- **Carte** : toutes les zones alignées vers le nord (x = 0) derrière la porte de la kasbah, chacune reliée à la suivante par une **ruelle** pavée à hauts murs (arcs, fenêtres sombres, lanterne) de 12 à 18 m. Positions dans `LAY` : tanneries z -116,8 ; fondouk -153,6 ; médersa -190,4 ; riad -240,75 (déplacé de x -300 à x 0) ; jardins -289,75 ; remparts -355,95. Les **toits** (construits en coordonnées fixes) sont placés dans un groupe `ROOFG` décalé (`LAY.DX = -250`, `LAY.DZ ≈ -395,65`) ; on y arrive par une **passerelle en hauteur** (piliers, parapets, lanternes) qui part de la tour nord des remparts, percée pour l'occasion.
- **Portes ouvertes** : mur nord du riad coupé (porte de 2,4 m), mur du fond du vestibule enlevé ; sortie des jardins = porte nord centrale (ancienne porte nord-ouest laissée en décor, halo retiré) ; fausses portes noires des passages enlevées par `carve()`.
- **Nettoyage** : `carve()` enlève décors et colliders dans les passages (petits objets et plans minces seulement, sauf passerelle) ; `cull()` a retiré **236** décors de la carte principale derrière la kasbah et **72** éléments de la ville des remparts (côté est, remplacée par la ville des toits). Maisons de fond des îlots (`skyline`) supprimées au nord et au sud. Sols extérieurs des îlots réduits (plus de plans de 320 m qui se chevauchent).
- **Jeu** : plus de fondu ni de téléportation entre zones. `seamless()` crée les ennemis de la zone suivante quand on approche de la sortie, puis active la zone en franchissant sa face sud (`enterZone` : objectif, munitions ≥ 120, grenade ≥ 1, ennemis de l'ancienne zone retirés). Les alliés suivent le joueur quand leur poste est à plus de 22 m. Les ennemis gardent les abris de leur propre zone (`userData.zc`).
- **Lumière** : transition douce (≈ 1,4 s) vers l'heure de chaque zone, ciel mélangé jour/crépuscule (`applySkyMix`).
- **Performance** : seuls la zone courante et ses voisines sont affichées ; le riad et la ville des toits ne sont plus dessinés pendant le souk (avant, ils faisaient partie du groupe toujours visible). Effet sur les i/s **non mesuré**.
- **Vérifié (bac à sable, sans GPU)** : syntaxe OK ; aucune erreur de page ; **test de marche** des 7 passages (porte → tanneries → fondouk → médersa → riad → jardins → remparts → passerelle → toits) par pas de 0,25 m avec les collisions : aucun blocage, changement de zone à chaque fois ; zone des toits : 2 vagues lancées (17 ennemis). Capture 2×2 vue par moi (arche vers la ruelle, ruelle vers le fondouk, porte nord du riad, tour des remparts) : passages ouverts, pas de mur ni de fausse porte noire. Patch relu depuis GitHub et appliqué à la v12f2 → identique au fichier de travail (`cmp`).
- **Non vérifié** : i/s chez William ; sensations de jeu ; combats pendant les passages ; écran de fin (non détecté par mon test) ; aspect des ruelles en détail ; une maison voisine du riad touche peut-être la ruelle sud (bord à x = -0,6, gardée par `carve`). Pas de note du critique (changement de structure, pas de graphisme).


## 20/12/2026 — Clôture de la discussion : sauvegarde pour reprise
- **Contrôle de la chaîne de patches depuis GitHub** (branche `v13`, fichiers retéléchargés) : v10 + 10 patches. **Problème trouvé** : `v12f2_souk_tons.diff` sur GitHub contenait une ligne de contexte mal recopiée (lignes `covers` de la zone 2 au lieu de la zone 1) → échec à v12f2, donc aussi à v13a. Une reprise aurait été bloquée.
- **Corrigé** : patch redéposé à l'identique du fichier local (commit fb625f4), retéléchargé, identique (`cmp`). Chaîne complète rejouée : les 10 patches passent, résultat **identique à la v13a de travail** (264 241 octets, md5 `1d6f1006fb763dd96755503cc7c092f8`) ; `v12a_index.diff` OK ; syntaxe OK.
- **`CLAUDE.md`** : ajout d'une section « Démarrage rapide d'une nouvelle session » (branche, phrase de reprise, contrôle md5, résumé de la Gauntlet Loop) et de la règle « rejouer toute la chaîne après chaque dépôt ».
- **Non fait** : aucun changement du jeu dans cette étape ; pas de capture ni de note du critique.

## Prochaine étape
1. William : jouer la v13a d'un bout à l'autre, donner les i/s (souk et autres zones) et les endroits bloquants.
2. i/s du souk (20) : alléger particules et plans, fusionner des géométries.
3. Habiller les ruelles de liaison et les capturer.
4. Souk : bras/main visibles en vue fixe, contraste soleil/ombre, relief des façades, HUD en mode shot. Puis ruelle, kasbah (référence `(2)`), toits, îlots.
5. Fusionner `v11`, `v12`, `v13` dans `main` après validation.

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

## Prochaine étape
1. William : capture du riad v11d (sans le menu si possible) + i/s.
2. Améliorer souk et ruelle : murs moins « en blocs », sol moins bruité, toiles tendues au-dessus du souk, poussière dans l'air.
3. Fusionner `v11` dans `main` (passage kasbah → riad confirmé) — à proposer à William.

# CLAUDE.md — reprise du projet MEDINA (Claude Code desktop, application Claude ou API)

Lis ce fichier en entier, puis `JOURNAL.md`, avant toute action.

## Règles de travail (demandées par l'utilisateur, William)
- Répondre **en français**, simplement et brièvement.
- **Sauvegarder régulièrement** sur `zillique/medina` (commit + push après chaque étape réelle).
- Tenir **`JOURNAL.md` daté** : une entrée par étape (ce qui a été fait, ce qui est vérifié, ce qui ne l'est pas, note du critique).
- **Ne jamais présenter comme vérifié** ce qui ne l'a pas été (rendu, 60 i/s, sensations de jeu). Dire « non testé ».
- **Ne pas écraser une version validée** : faire les essais à part (`jeu/*_essai.html`, branche git), puis remplacer seulement si c'est meilleur.
- Livrable final = **un seul fichier HTML** (`jeu/medina_fps.html`), sans ressource externe : modèles, textures et sons générés par code. Pas de téléchargement d'assets.

## Le projet
FPS solo navigateur (three.js r187), mission « médina marocaine en guerre », joueur SGT. BENNETT, escouade IA.
Cahier des charges complet : `consigne.txt`. Cibles visuelles : `references/1_souk.jpeg` … `4_toits.jpeg`.
Zones dans l'ordre : 1 Souk (CLEAR THE MARKET SOUK) → 2 Ruelle (SECURE THE COURTYARD) → 3 Kasbah (DEFEND THE KASBAH GATE, vagues, CHECKPOINT SECURED) → 4 Toits (SECURE THE OVERLOOK, coucher de soleil) → écran de fin.

## Arborescence
| Chemin | Rôle |
|---|---|
| `src/game.js` | **Tout le jeu** (~1600 lignes) : textures procédurales (canvas), décors des 4 zones, soldats, armes vue FPS + mains, IA, HUD, post-traitement, sons WebAudio |
| `src/index.html` | Page : HUD (DOM/CSS), menus, overlay lunette. Importmap → `../vendor/three/three.module.js` |
| `vendor/three/` | three.js r187 (`three.module.js` + `three.core.js`), fournis par l'utilisateur. Pas d'addons (pas d'EffectComposer/UnrealBloomPass/SSAOPass) : le post-traitement est écrit à la main dans `game.js` |
| `tools/bundle.py` | Assemble `vendor` + `src` → `jeu/medina_fps.html` (fichier unique). Vérifié : reproduit à l'octet près la v6 |
| `tools/shot.js` | Capture d'une zone en mode `?shot&zone=N` (caméra placée par code) |
| `tools/test_play.js` | Test fonctionnel automatisé (Playwright) |
| `tools/patches/` | Scripts de patch historiques (pour mémoire, ne pas relancer) |
| `src/archive/` | Anciennes versions de `game.js`, essai `viewmodel.js` (déjà intégré à `game.js`) |
| `jeu/medina_fps.html` | **Version de référence actuelle (v6)** |
| `jeu/medina_fps_arme_essai.html` | Essai d'arme non retenu (28/100) |
| `captures/` | Captures évaluées par le critique |

> Si `src/game.js`, `jeu/`, `vendor/` ou `captures/` manquent dans le dépôt : ils sont dans l'archive `medina_repo.zip` livrée à l'utilisateur le 13/12/2026, à décompresser à la racine puis à committer.

## Commandes
```bash
python3 tools/bundle.py          # reconstruit jeu/medina_fps.html
python3 -m http.server 8000      # dev : http://localhost:8000/src/index.html (modules ES non bundlés)
npm i && npx playwright install chromium
node tools/shot.js captures/z4.png "" 4          # capture zone 4
node tools/shot.js captures/lunette.png "__aim(true)" 2
node tools/test_play.js                          # SWGL=1 si pas de GPU
```
Crochets de test exposés par `game.js` : `window.__ready`, `__switch(i)`, `__equip(i)`, `__aim(bool)` ; paramètres URL `?shot` et `zone=1..4`.

## Commandes du jeu
ZQSD et WASD (lecture de `e.code`, donc indépendant AZERTY/QWERTY), souris (pointer lock), clic gauche tir, clic droit viser, **molette / 1-2-3 = changer d'arme**, Maj sprint, Espace saut, Ctrl/C accroupi, R recharger, G grenade, 4 fumigène, E interagir, Échap pause/options.
Armes : M4A1 TACTICAL (30/120, lunette ×4), M249 PARA (100/200, holo + loupe), PKM TACTICAL (150/150, bois, lunette ×3,6).

## État au 13/12/2026 (horloge du bac à sable, non vérifiée)
- Notes du critique visuel indépendant : 42 (Ruelle v1) → 34 (Toits) → 28 (essai arme) → **52/100 (v6)**.
- Validé par le critique : HUD, vue réelle dans la lunette, arme avec lunette et mains.
- Défauts principaux : bâtiments et soldats « en blocs », textures plates, coucher de soleil peu marqué, pas d'occlusion ambiante.

### ⚠️ À vérifier en premier (régression possible)
Test automatisé de la v6 dans un Chromium **sans GPU et sans pointer lock** (bac à sable) :
démarrage OK, aucune erreur de page, mais **avancer 8 s ≈ 1 m, tir 4 s = 3 coups seulement, R sans effet** (chargeur reste à 27).
Une version antérieure donnait 7 m, 16 coups et un rechargement correct dans le même test.
Cause **non identifiée** : soit une régression v6 (pistes : `swapTo`, `player.reloading`, boucle ralentie par le post-traitement / la lunette), soit un artefact du navigateur sans pointer lock. **Tester d'abord à la main dans Chrome sur PC**, puis corriger si besoin.
Non testés aussi : molette réelle, enchaînement Kasbah → Toits en jouant, 60 i/s sur vrai GPU.

## Backlog priorisé (graphismes, sans ressource externe)
1. Corriger l'anomalie ci-dessus si elle est confirmée.
2. Géométrie moins « en blocs » : murs irréguliers (déplacement de sommets, bords érodés), soldats articulés plus fins (casque, gilet, poches, genouillères), poses de couverture.
3. Occlusion ambiante (SSAO maison ou AO précalculée dans les couleurs de sommets) + ombres de contact au pied des murs.
4. Textures : normal/roughness maps générées depuis les canvas (`heightToNormal` existe déjà), décals d'usure, zellige plus fin.
5. Coucher de soleil zone 4 : soleil dans le cadrage de référence, ombres longues, silhouettes en contre-jour, brume plus dense.
6. Décors lointains peints (images générées) en fond de ciel, intégrés en base64 dans le bundle.
7. Particules (poussière, fumée noire, étincelles), feux visibles, drone plus lisible.
8. Mesurer les i/s réels (compteur `#fps`) et garder 60 i/s.

## Méthode de boucle visuelle (« gauntlet loop »)
Pour chaque élément : capture (`tools/shot.js`) au même cadrage que l'image de référence → un sous-agent critique **neuf**, qui ne voit ni le code ni le raisonnement, compare capture et référence (A/B à l'aveugle), note sur 100 et nomme le plus gros écart → corriger → recommencer. Consigner chaque note dans `JOURNAL.md`. Les sensations (visée, recul, déplacements) ne se jugent qu'en jouant : demander à l'utilisateur.

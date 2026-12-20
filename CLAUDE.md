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

## Comment sauvegarder sur GitHub (important)
Dans l'application Claude, l'envoi direct d'un fichier du bac à sable (`write_sandbox_file`) **ne marche pas** (aucun identifiant de fichier fourni). Méthode qui marche :
1. Faire un **patch** court : `diff -U1 --label a/src/game.js --label b/src/game.js AVANT.js APRES.js > patches/vNN_sujet.diff` (base = résultat du patch précédent).
2. Le déposer avec `write_file` dans `patches/`.
3. **Vérifier** : `download_repo_file` du patch, l'appliquer à la base avec `tools/apply_patch.py`, comparer (`cmp`) au fichier du bac à sable.
4. Le HTML (2,3 Mo) ne se dépose pas : il se reconstruit avec `tools/bundle.py`.

**Pour reprendre** : récupérer `src/game.js` de la branche (= v10), appliquer **dans l'ordre** tous les patches :
```bash
python3 tools/apply_patch.py patches/v11c_riad_porte.diff     src/game.js
python3 tools/apply_patch.py patches/v11d_riad_textures.diff  src/game.js
python3 tools/bundle.py                                        # reconstruit jeu/medina_fps.html
```
Quand un `src/game.js` complet pourra être déposé (Claude Code desktop, ou William à la main), le remplacer par la version patchée et vider `patches/` (le noter au journal).

## Le projet
FPS solo navigateur (three.js r187), mission « médina marocaine en guerre », joueur SGT. BENNETT, escouade IA.
Cahier des charges : `consigne.txt`. Cibles visuelles : `references/1_souk.jpeg` … `4_toits.jpeg`.
Zones dans l'ordre :
1 Souk (CLEAR THE MARKET SOUK) → 2 Ruelle (SECURE THE COURTYARD) → 3 Kasbah (DEFEND THE KASBAH GATE, 3 vagues, puis la porte s'ouvre) → **5 Riad** (CLEAR THE RIAD, 17:30, x = -300) → 4 Toits (SECURE THE OVERLOOK, coucher de soleil) → écran de fin.
(Le riad a l'indice 5 dans `ZONES` mais se joue en 4ᵉ position.)

## Arborescence
| Chemin | Rôle |
|---|---|
| `src/game.js` | **Tout le jeu** : textures procédurales (canvas), décors, soldats, armes + mains, IA, HUD, post-traitement, sons WebAudio. Sur `v11` : version v10, à compléter par `patches/` |
| `patches/` | Patches à appliquer à `src/game.js`, dans l'ordre : `v11c_riad_porte.diff`, `v11d_riad_textures.diff` |
| `src/index.html` | Page : HUD, menus, overlay lunette. Importmap → `../vendor/three/three.module.js` |
| `vendor/three/` | three.js r187. Pas d'addons : post-traitement écrit à la main dans `game.js` |
| `tools/bundle.py` | Assemble `vendor` + `src` → `jeu/medina_fps.html` (fichier unique) |
| `tools/apply_patch.py` | Applique un patch de `patches/` sans git |
| `tools/shot.js` | Capture d'une zone en mode `?shot&zone=N` |
| `tools/test_play.js` | Test fonctionnel automatisé (Playwright) |
| `jeu/medina_fps.html` | Version jouable sur GitHub : **v10** (avec badge Lovable). La v11d n'existe que chez William et via les patches |
| `captures/` | Captures évaluées par le critique |

## Commandes
```bash
python3 tools/bundle.py          # reconstruit jeu/medina_fps.html
python3 -m http.server 8000      # dev : http://localhost:8000/src/index.html
node tools/shot.js captures/z4.png "" 4
node tools/test_play.js          # SWGL=1 si pas de GPU
```
Paramètres URL : `?start=N` (N = 1..5, démarre dans la zone N), `?shot&zone=N` (vue fixe de capture).
Crochets de test : `window.__ready`, `__switch(i)`, `__equip(i)`, `__aim(bool)`, `window.__medina` (player, enemies, startZone, zoneIdx, gateOpen, wave, waveT).

## Commandes du jeu
ZQSD et WASD, souris (pointer lock), clic gauche tir, clic droit viser, molette / 1-2-3 = arme, Maj sprint, Espace saut, Ctrl/C accroupi, R recharger, G grenade, 4 fumigène, E interagir, Échap pause.
Armes : M4A1 TACTICAL (30/120, lunette ×4), M249 PARA (100/200), PKM TACTICAL (150/150, lunette ×3,6).

## État au 20/12/2026 (horloge du bac à sable)
- **v10** (`main` / `reprise-v10`, PR ouverte) : testée par William dans Chrome, 24-26 i/s, tout fonctionne.
- **v11c** (patch vérifié) : zone Riad + porte de la kasbah + guidage des vagues + `?start=N`. Testé par William : riad 34 i/s, **passage kasbah → riad en partie normale OK**.
- **v11d** (patch vérifié, branche `v11`) : riad — sol en chevrons propre, zellige en étoiles à 8 branches, bande de zellige autour de la fontaine, orangers lisses sans fissures. **Rendu jamais vu** (ni par moi ni par le critique) ; i/s non mesurés.
- Notes du critique : 42 → 34 → 28 → **52/100 (v6)**. v7-v11d non notés.
- Le bac à sable n'a pas de GPU : jeu à ~0,1 i/s ; je ne peux pas voir les images produites. Navigateur de vérification avec le jeu chargé depuis jsDelivr : **échec** (1 essai). Les captures viennent de William.
- Badge « Edit with Lovable » : présent seulement dans l'ancien HTML v10 ; absent des versions reconstruites par `bundle.py`.

## Backlog priorisé (graphismes, sans ressource externe)
1. Riad : juger la v11d sur la capture de William ; zellige des autres zones (`T.zellige`) à remplacer aussi par `zelligeStarTex` si validé.
2. Souk et ruelle : murs moins « en blocs » (déplacement de sommets, bords érodés), sol moins bruité, toiles tendues au-dessus du souk, poussière dans l'air.
3. Occlusion ambiante + ombres de contact au pied des murs.
4. Textures : normal/roughness maps depuis les canvas (`heightToNormal`), décals d'usure.
5. Coucher de soleil zone 4 : soleil dans le cadrage de référence, ombres longues, contre-jour, brume.
6. Soldats plus fins (casque, gilet, poches), poses de couverture.
7. Particules (poussière, fumée, étincelles), feux, drone plus lisible.
8. Garder ≥ 30 i/s sur le PC de William.
9. Fusionner `v11` dans `main` (à proposer à William).

## Méthode de boucle visuelle
Le bac à sable ne peut pas produire de capture visible par moi. Donc :
- à chaque version : William joue, envoie une capture (sans le menu si possible) + i/s ;
- un critique **neuf** (sans code ni raisonnement) compare capture et référence, note sur 100, nomme le plus gros écart → corriger → recommencer. Noter chaque note dans `JOURNAL.md`.
Les sensations (visée, recul, déplacements) ne se jugent qu'en jouant : demander à William.

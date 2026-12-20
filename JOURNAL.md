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
- **Vrai bug trouvé** : le compteur FPS additionnait le `dt` plafonné → il affichait ≈ 20 FPS même quand le jeu tournait à 1 i/s.
- `tools/test_play.js` : mesure maintenant les i/s réels et signale « test non concluant » sous 20 i/s (déposé sur la branche).

Correctif du compteur (appliqué en v7 dans le bac à sable, **pas encore sur GitHub**) — `src/game.js`, fonction `frame()` :
```js
// avant
const dt = Math.min(clock.getDelta(), 0.05), now = performance.now();
fpsAcc += dt; fpsN++;
// après
const rawDt = clock.getDelta(), dt = Math.min(rawDt, 0.05), now = performance.now(); // dt plafonné pour le jeu, rawDt pour le compteur
fpsAcc += rawDt; fpsN++; window.__fps = fpsN / Math.max(fpsAcc, 1e-6);
```

## v7 — première passe graphique (bac à sable)
- Correctif du compteur FPS appliqué.
- Murs légèrement bosselés, angles et haut usés, pied assombri, ombre douce au sol le long des bâtiments.
- Soldats refaits : genoux articulés, pose de tir à genou, gilet + porte-chargeurs, sac d'eau, radio, casque à rails, lunettes ; ennemis avec chèche et vêtements sombres.
- Ombres plus marquées, moins de brume zones 1-3, couleurs plus chaudes et contrastées.
- `tools/shot_all.js` créé (capture multi-zones, attente > 30 s corrigée).
- Vérifié : chargement sans erreur, captures zones 1-3. Zone 4 non capturée.
- Comparaison `captures/cmp_v7.jpg` (renvoyée par William, déposée commit e634fff).
- **Jugement sur image** : v6 → v7 presque aucune différence visible ; écarts avec les références listés dans `CLAUDE.md`.

## v8 — murs, chaux, arme (bac à sable)
- Enduit : plus de taches et traces de truelle ; 16 plaques d'enduit tombé (au lieu de 9) avec briques plus petites, bord en relief et ombre ; ~380 éclats ; fissures ramifiées ; coulures ; relief 1,5 → 2,6.
- Bas des murs bleu/vert : chaux au pinceau, couleurs atténuées, bord haut irrégulier, écaillures, bas sali.
- M4 noire (corps, crosse, poignée) ; arme plus basse et plus loin, FOV un peu plus large.
- **Pas fait** : gants (toujours couleur sable).
- Vérifié : syntaxe OK, bundle OK, zones 1 et 2 chargées sans erreur et capturées.
- **Non déposés sur GitHub** : `game.js` v8, `medina_fps.html` v8, `tools/shot_all.js`. Pas de `file_id` visible dans les résultats.
  *Correction* : une version précédente de ce journal disait « retesté, même résultat ». C'était trop fort : l'absence de `file_id` a été constatée, mais l'envoi lui-même n'a pas été relancé cette fois-là.
- `captures/cmp_v8.jpg` renvoyée par William, déposée (commit cc5d79e).
- **Jugement sur image (v7 | v8 | référence)** :
  - Mieux : arme noire, plus proche de la référence.
  - Pire : les plaques de briques sont trop nombreuses, trop contrastées, à bord clair → effet « autocollants » répétés.
  - Inchangé : image trop jaune-orangée et trop saturée ; chaux basse encore trop vive (surtout le bleu en zone 2) ; murs entièrement bleus vifs dans le souk ; sol clair uniforme ; gants et manches beige clair ; rues vides ; pas de poussière dans l'air.

## v9 — couleurs, enduit, sol, gants (bac à sable)
Modifié dans `src/game.js` (script `/tmp/patch_v9.py`, bac à sable) :
- Enduit plus gris-beige (moins orange) pour les 3 variantes.
- Plaques de briques : 16 → 7 par motif, plus petites, surtout en bas du mur, briques proches de la teinte de l'enduit, bord clair et ombre atténués.
- Chaux basse : bleu et vert plus pâles et passés, opacité 0,82, hauteur 1,5 → 1,15 m.
- Murs bleus du souk : bleu pâle délavé.
- Sol des ruelles : pavés irréguliers gris-brun sur toute la largeur, terre et sable accumulés sur les bords. Terre des cours plus grise avec cailloux.
- Gants coyote foncé, manches multicam plus sombres.
- Étalonnage : saturation 1,02 → 0,86, teinte moins jaune ; exposition zones 1-3 ≈ 1,3 → 1,2 ; brume de poussière plus dense (0,006-0,0075 → 0,009-0,012), couleur plus neutre.

Mesures v9 (méthode de la session v9) : Souk 0,34 / 0,33 / 0,109 (réf. 0,28 / 0,38 / 0,102) ; Ruelle 0,40 / 0,41 / 0,160 (réf. 0,41 / 0,31 / 0,122) — luminosité / saturation / chaleur.

- `captures/v9_1.jpg` et `captures/v9_2.jpg` renvoyées par William, déposées (commits 912e650, 6a6578b).
- **Jugement sur image v9** :
  - Mieux : auvents en toile beige, arme noire, rayons de lumière, chaux basse plus pâle.
  - Défaut principal : **relief des murs en vagues, effet « bois veiné »**. Cause trouvée dans le code : la carte de relief était la texture de couleur elle-même (traces de truelle en arcs), avec un relief fort (2,6).
  - Murs criblés de petits points bruns réguliers (effet « pois ») et de coulures verticales trop régulières.
  - Gants et manches encore clairs : l'arme et les mains sont éclairées par une lumière à part, trop forte (75 % du soleil).
  - Sol de la Ruelle surexposé (presque blanc) ; touffes d'herbe jaunes trop visibles ; rues encore peu encombrées.

## v10 — relief des murs, lumière de l'arme, Ruelle (bac à sable)
Modifié dans `src/game.js` :
- **Murs** : carte de relief séparée de la couleur (bosses douces, plaques de briques en creux, éclats), sans traces de truelle ni coulures ; relief 2,6 → 1,3 (bleu 1,5 → 1,1). Traces de truelle 160 → 40, très discrètes. Éclats 380 → 110, moins contrastés, surtout en bas. Coulures 60 → 22, plus légères. Grandes zones salies ou délavées et bas de mur assombri. Enduit un peu plus gris.
- **Mains et manches** : lumière de l'arme réduite (soleil 0,75 → 0,5 ; ciel 0,9 → 0,7) ; camouflage des manches plus sombre.
- **Couleurs par zone** : saturation réglable par zone (nouveau réglage `sat`, Ruelle 0,74, autres 0,86). Souk : exposition 1,17 → 1,0, brume plus neutre. Ruelle : exposition 1,2, soleil moins jaune, brume plus neutre.
- **Bug corrigé** : la lumière de la Ruelle ne s'appliquait qu'à partir de z = −6, alors que la Ruelle commence vers z = 4. Le début de la Ruelle était donc éclairé comme le Souk. Transition déplacée entre z = 9 et z = 4.
- **Sol** des pavés un peu assombri ; touffes d'herbe 18 → 8, plus petites et plus brunes.
- **Encombrement de la Ruelle** : 17 objets le long des murs (sacs de grain ouverts, jarres, paniers) + un muret de sacs de sable.

Vérifié : syntaxe OK, bundle OK, zones 1 à 4 chargées sans erreur, zones 1 et 2 capturées.
Mesures (zone de jeu sans le HUD, même méthode pour les 3 colonnes) :

| Zone | v9 | v10 | Référence |
|---|---|---|---|
| Souk (lum. / sat. / chaleur) | 0,33 / 0,35 / 0,108 | 0,30 / 0,37 / 0,109 | 0,28 / 0,38 / 0,104 |
| Ruelle | 0,38 / 0,43 / 0,154 | 0,41 / 0,37 / 0,131 | 0,43 / 0,30 / 0,111 |

Lecture : Souk très proche de la référence en couleurs ; Ruelle rapprochée, encore un peu trop saturée et chaude.
**Pas encore vu ni jugé sur image** : `cmp_v10.jpg` (v9 | v10 | référence), en attente du renvoi par William.
Non déposés sur GitHub (pas de `file_id` visible) : `game.js` v10, `medina_fps.html` v10.

## v11 — monde agrandi : quartier des terrasses et toits praticables (bac à sable)
Demande de William : développer les espaces, les toits accessibles, les aires de jeu, un monde plus vaste avec le même soin du détail.

**Nouveau quartier** à l'ouest de la place de la Kasbah (x −64 → −22, z −34 → −80, environ 40 × 46 m) :
- Accès depuis la place par un **passage couvert** (z −52 → −56) sous un **sabat** (pont habité) qui relie les deux bâtiments de la place.
- **Placette** avec fontaine octogonale en zellige, allée pavée, charrette, caisses, tonneaux, jarres, paniers, sacs de sable (couverts de combat), 3 palmiers, 180 gravats.
- **Galerie à arcades** (6 piliers, arcs, sol en zellige) devant la maison H6.
- **Enceinte** : hauts murs crénelés (9 à 10 m, non accessibles) + un second minaret.
- Détails : 11 portes à arc, environ 30 fenêtres (grilles, volets, trous), 2 moucharabiehs, tapis suspendus, linge, citernes, paraboles, antennes, câbles électriques.

**Toits praticables** (5 maisons à toits-terrasses avec parapets, ouverts aux arrivées d'escalier) :
- Sol → H1 (3,6 m) → pièce sur le toit H1b (6,2 m) → toit nord de la place (8 m) → sabat → toit sud de la place (8 m) → H3 (4,8 m) → sol.
- Sol → H4 (3,6 m) → **passerelle en planches** avec cordes → H1.
- **Échelle** en bois → H6 (6,6 m), point de vue.
- 6 escaliers maçonnés avec main courante.

**Physique modifiée** (`src/game.js`) :
- Le joueur tient maintenant sur toits, marches et passerelles sans trembler (détection du support : `p.y + 0.1` → `p.y - 0.02`).
- `onGround` remis à faux à chaque image → plus de saut dans le vide en quittant un toit.
- Caméra lissée à la montée des marches (`camYs`).
- Limite ouest de la place repoussée à x = −63,5 (`D11.x0`) ; les murs du quartier ferment le monde.
- Bâtiments de la place : hauteurs 8,5 / 7,5 → 8 / 8 (pour le sabat) ; bâtiment au bout de la Ruelle 8 → 9 m (empêche de sortir du monde par les toits).

**Outils** :
- Mode capture : zones 5 (passage, au sol), 6 (toit H1), 7 (toit de la place à 8 m) — `?shot&zone=5|6|7`.
- `window.__p = { player, collide, bounds }` exposé pour les tests.
- `tools/test_roofs.js` (déposé, commit ce2309c) : simule gravité + collisions sur 11 parcours.

**Vérifié** : syntaxe OK, bundle OK, zones 5-7 chargées sans erreur de page et capturées. **11 parcours sur 11 OK** au test des toits (montée, descente, passerelle, échelle, sabat, limite ouest).
**Non vérifié** : rendu jugé sur image (captures pas encore vues) ; jeu réel au clavier (la simulation reprend la physique du jeu mais pas le clavier) ; images/s sur PC avec GPU (≈ 300 objets en plus) ; les ennemis restent au sol (pas de combat sur les toits pour l'instant).
Non déposés sur GitHub (pas de `file_id` visible) : `game.js` v11, `medina_fps.html` v11, `cmp_v11.jpg`.

## Méthode retenue pour boucler les graphismes
Aller-retour des captures par William (détail dans `CLAUDE.md`, section « Objectif en cours ») :
Claude produit `cmp_vN.jpg` → téléchargement dans le chat → William le renvoie → Claude juge sur l'image, dépose dans `captures/`, corrige → passe suivante.
Les fichiers du jeu (`game.js`, `medina_fps.html`) sont déposés à la main par William sur la branche `reprise`.

## Prochaine étape
1. William renvoie `cmp_v11.jpg` (et `cmp_v10.jpg` s'il l'a) → jugement sur image + dépôt dans `captures/`.
2. William dépose `game_v11.js` → `src/game.js` et `medina_fps_v11.html` → `jeu/medina_fps.html` (la v11 contient aussi v7 à v10).
3. William teste au clavier sur PC : montée des escaliers, échelle, passerelle, sabat, FPS affichés.
4. Gameplay du quartier : ennemis sur les toits et dans la placette (nécessite une hauteur par ennemi), objectif dédié.
5. Même travail pour le Souk et la Ruelle (toits accessibles, cours latérales), puis zone 4.

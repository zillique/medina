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
- **Non déposés** (outil de transfert du bac à sable inutilisable) : fichiers HTML du jeu, `game.js`, captures. À déposer à la main dans `jeu/`.

## 13/12/2026 19:21 — v6 : armes, lunettes, rendu (`medina_fps_v6.html`)
Base : version avec la nouvelle arme (`viewmodel.js`).
- **Lunette noire corrigée** : la lentille arrière était cachée derrière le capuchon du tube de la lunette. En visée, les armes à lunette passent maintenant en vue plein écran grossie (M4A1 ×4 réticule ACOG, PKM ×3,6 réticule type PSO), le modèle de l'arme est masqué, HUD gardé au-dessus. Vérifié par capture : scène visible dans la lunette.
- **3 armes** : M4A1 TACTICAL (30/120), M249 PARA (100/200, viseur holographique avec réticule rouge, loupe basculée, sac et bande de cartouches), PKM TACTICAL (150/150, crosse et poignée bois, boîte à bande, lunette latérale). Cadence, dégâts, recul, son et temps de rechargement propres à chaque arme ; munitions gardées par arme.
- **Molette** = arme suivante/précédente (+ touches 1-2-3), avec animation de changement.
- **Post-traitement** ajouté : rayons de soleil volumétriques (god rays), netteté, légère aberration chromatique en bord ; disque solaire au coucher de soleil (zone 4).
- **Essai images générées** : la génération et le dépôt sur GitHub marchent (`assets/gen/wall_plaster.png`), mais la récupération dans le bac à sable échoue (erreur 404, 2 essais) → pas intégrées au jeu pour l'instant.
- Critique indépendant (capture zone 4 + vue lunette) : **52/100**. Validés : arme avec lunette/mains, vue réelle dans la lunette. À corriger : coucher de soleil peu marqué dans le cadrage testé, géométrie encore en blocs. HUD masqué par la lunette → corrigé ensuite (vérifié par mesure, pas réévalué).
- Non testé : la molette elle-même (le navigateur de test ne peut pas faire défiler) ; le changement d'arme est testé via la même fonction appelée par code. 60 i/s non mesuré.

## Prochaine étape proposée
Géométrie des bâtiments et des soldats (moins « en blocs »), occlusion ambiante, nouvel essai d'intégration d'images générées.

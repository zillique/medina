// Test des accès aux toits (v11) : simule la physique du joueur (gravité + collisions) sur chaque parcours. Usage : node tools/test_roofs.js
// Nécessite la v11 (window.__p exposé dans game.js).
const path = require('path'); const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 320, height: 200 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'jeu', 'medina_fps.html') + '?shot&zone=5');
  await p.waitForFunction('window.__ready===true', null, { timeout: 240000, polling: 1000 });
  const res = await p.evaluate(() => {
    const { player, collide, bounds } = window.__p; const out = [];
    // parcours : départ [x,y,z] puis points de passage [x,z] ; on avance à 4 m/s, pas de 1/60 s
    const run = (name, start, pts, expectY) => { player.pos.set(...start); player.vel.set(0, 0, 0); let maxY = 0;
      for (const [tx, tz] of pts) for (let i = 0; i < 900; i++) { const dx = tx - player.pos.x, dz = tz - player.pos.z, d = Math.hypot(dx, dz); if (d < 0.08) break;
        const dt = 1 / 60, v = Math.min(4, d / dt); player.onGround = false; player.vel.y -= 12 * dt; player.pos.x += dx / d * v * dt; player.pos.z += dz / d * v * dt; player.pos.y += player.vel.y * dt;
        collide(player.pos); bounds(player.pos); if (player.pos.y <= 0) { player.pos.y = 0; player.vel.y = 0; } maxY = Math.max(maxY, player.pos.y); }
      for (let i = 0; i < 60; i++) { player.vel.y -= 12 / 60; player.pos.y += player.vel.y / 60; collide(player.pos); if (player.pos.y <= 0) { player.pos.y = 0; player.vel.y = 0; } }
      out.push(`${name}: fin (${player.pos.x.toFixed(1)}, ${player.pos.y.toFixed(2)}, ${player.pos.z.toFixed(1)}) attendu y≈${expectY} -> ${Math.abs(player.pos.y - expectY) < 0.3 ? 'OK' : 'ECHEC'}`); };
    run('passage place->quartier', [-20, 0, -54], [[-36, -54]], 0);
    run('sol->H1 (3,6 m)', [-39.5, 0, -48.5], [[-39.2, -46.6], [-33.8, -46.6], [-33.8, -44.5]], 3.6);
    run('H1->H1b (6,2 m)', [-34.6, 3.6, -45.9], [[-34.6, -42.4], [-33, -41.5]], 6.2);
    run('H1b->toit place (8 m)', [-31, 6.2, -41.2], [[-28.6, -41.2], [-28.6, -39.4], [-25, -39.4]], 8.0);
    run('toit nord->sabat->toit sud', [-25, 8, -45], [[-25, -60]], 8.0);
    run('toit sud->H3 (descente)', [-25, 8, -69], [[-28.6, -69.4], [-28.6, -74.0], [-31, -70]], 4.8);
    run('sol->H4 (3,6 m)', [-58.2, 0, -53.6], [[-57.9, -52.6], [-52.8, -52.6], [-52.8, -50]], 3.6);
    run('H4->passerelle->H1', [-48, 3.6, -43], [[-37, -43]], 3.6);
    run('échelle->H6 (6,6 m)', [-52, 0, -53.2], [[-52, -57.5]], 6.6);
    run('sol->H3 (4,8 m)', [-40.5, 0, -64.6], [[-39.8, -65.4], [-33.2, -65.4], [-33.2, -68]], 4.8);
    run('limite ouest (pas de sortie)', [-44, 0, -60], [[-75, -60]], 0);
    out.push('x final limite ouest ' + player.pos.x.toFixed(2));
    return out; });
  console.log(res.join('\n')); console.log(errs.join('\n') || 'aucune erreur de page'); await b.close();
})();

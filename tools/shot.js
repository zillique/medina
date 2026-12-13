// Capture d'écran d'une zone. Prérequis : npm i -D playwright && npx playwright install chromium
// Usage : node tools/shot.js captures/z2.png "<js à exécuter avant capture>" <zone 1-4>
// ?shot = mode capture (caméra placée par code) ; zone = numéro de zone.
const path = require('path'); const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || 'captures/shot.png';
  const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-gpu'] }); // sans GPU : ajouter '--use-gl=swiftshader','--enable-unsafe-swiftshader'
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 300)); });
  const url = 'file://' + path.resolve(__dirname, '..', 'jeu', 'medina_fps.html') + '?shot&zone=' + (process.argv[4] || '2');
  await p.goto(url);
  await p.waitForFunction('window.__ready===true', { timeout: 240000 });
  await p.waitForTimeout(4000);
  if (process.argv[3]) await p.evaluate(process.argv[3]); // ex. "__switch(1)" ou "__aim(true)"
  await p.waitForTimeout(2500);
  await p.screenshot({ path: out });
  console.log(errs.slice(0, 8).join('\n') || 'no errors'); await b.close();
})();

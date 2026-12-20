// Test fonctionnel : démarrer, avancer, tirer, recharger, s'accroupir. Usage : node tools/test_play.js
const path = require('path'); const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--ignore-gpu-blocklist', ...(process.env.SWGL ? ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] : [])] });
  const p = await b.newPage({ viewport: process.env.SWGL ? { width: 360, height: 200 } : { width: 960, height: 540 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'jeu', 'medina_fps.html'));
  await p.waitForFunction('window.__ready===true', { timeout: 60000 });
  const st = () => p.evaluate(() => ['ammo', 'reserve', 'objdist', 'stance', 'fps'].map(i => document.getElementById(i)?.textContent).join(' | '));
  const fps = await p.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else r(n / ((performance.now() - t0) / 1000)); })(); }));
  console.log('images/s reelles', fps.toFixed(1)); if (fps < 20) console.log('ATTENTION : < 20 i/s -> le jeu tourne au ralenti (dt plafonne a 0,05 s) ; deplacement, cadence et rechargement seront sous-estimes. Test non concluant.');
  await p.click('#play', { timeout: 120000 }); await p.waitForTimeout(1500); console.log('play   ', await st());
  await p.keyboard.down('KeyW'); await p.waitForTimeout(8000); await p.keyboard.up('KeyW'); console.log('W 8s   ', await st());
  await p.mouse.down(); await p.waitForTimeout(4000); await p.mouse.up(); console.log('fire 4s', await st());
  await p.keyboard.press('KeyR'); await p.waitForTimeout(6000); console.log('R      ', await st());
  await p.mouse.wheel(0, 120); await p.waitForTimeout(1500); console.log('wheel  ', await p.evaluate(() => document.getElementById('wname')?.textContent));
  await p.keyboard.press('KeyC'); await p.waitForTimeout(800); console.log('C', await p.evaluate(() => document.getElementById('stance').style.transform));
  console.log(errs.join('\n') || 'no page errors'); await b.close();
})();


// =====================================================================
// v6 — ARSENAL : M4A1 / M249 PARA / PKM TACTICAL, molette, vraies lunettes
// =====================================================================
ocular.position.z = 0.0632; // l'oculaire était caché derrière le capuchon arrière de la lunette (=> lunette noire)
const woodGunM = new THREE.MeshStandardMaterial({ map: tex(woodTex('#6b3a1a')), roughness: 0.48, metalness: 0.05 });
const clothM = new THREE.MeshStandardMaterial({ color: 0x5b5a3e, roughness: 1, normalMap: blkT.normal, normalScale: new THREE.Vector2(2, 2) });
const brassM = new THREE.MeshStandardMaterial({ color: 0xd0a648, metalness: 0.95, roughness: 0.26 });
const odSteelM = new THREE.MeshStandardMaterial({ color: 0x3e4334, metalness: 0.55, roughness: 0.55, normalMap: blkT.normal });
const GRIP_PTS = [[-0.03, -0.044], [-0.046, -0.08], [-0.045, -0.095], [-0.056, -0.11], [-0.057, -0.124], [-0.068, -0.14], [-0.072, -0.162], [-0.115, -0.158], [-0.108, -0.1], [-0.078, -0.044]];
function gripAndGuard(g, mat) {
  side(roundPoly(GRIP_PTS, 0.007), 0.031, mat, g);
  const tg = roundPoly([[0.032, -0.044], [0.032, -0.074], [-0.03, -0.076], [-0.045, -0.06], [-0.05, -0.046]], 0.008);
  tg.holes.push(roundPoly([[0.026, -0.047], [0.026, -0.068], [-0.026, -0.069], [-0.038, -0.056], [-0.04, -0.047]], 0.005)); side(tg, 0.01, gunM, g);
  side(roundPoly([[0.004, -0.044], [0.0, -0.064], [-0.006, -0.062], [-0.004, -0.044]], 0.002), 0.006, steelM, g);
}
function belt(parent, pts, n) { // bande de cartouches maillons + ogives
  const c = new THREE.CatmullRomCurve3(pts), cg = new THREE.CylinderGeometry(0.0058, 0.0058, 0.05, 12), tg = new THREE.ConeGeometry(0.0058, 0.02, 12), lg = new THREE.BoxGeometry(0.017, 0.009, 0.014);
  for (let i = 0; i < n; i++) { const p = c.getPointAt(i / (n - 1));
    const cs = new THREE.Mesh(cg, brassM); cs.rotation.x = -Math.PI / 2; cs.position.copy(p); parent.add(cs);
    const tp = new THREE.Mesh(tg, brassM); tp.rotation.x = -Math.PI / 2; tp.position.set(p.x, p.y, p.z - 0.035); parent.add(tp);
    const lk = new THREE.Mesh(lg, gunM); lk.position.set(p.x, p.y, p.z + 0.004); parent.add(lk); }
}
function bipod(g, f0, f1, y) { for (const s of [-1, 1]) zcyl(0.0055, 0.0055, f0, f1, gunM, g, y, s * 0.013, 8); bx(0.04, 0.012, 0.03, gunM, g, 0, y + 0.006, f1 + 0.01); }
function reticleTex(kind) { const S = 256, [c, g] = vcanvas(S); g.clearRect(0, 0, S, S); g.strokeStyle = 'rgba(255,40,30,1)'; g.fillStyle = 'rgba(255,40,30,1)'; g.shadowColor = '#ff2010'; g.shadowBlur = 8;
  if (kind === 'holo') { g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 70, 0, 7); g.stroke(); g.beginPath(); g.arc(128, 128, 7, 0, 7); g.fill(); for (const [x, y] of [[128, 50], [128, 206], [50, 128], [206, 128]]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// ---------- M249 PARA ----------
const HOLO_Y = 0.097;
const m249 = new THREE.Group(); vm.add(m249); m249.visible = false;
{ const g = m249;
  side(roundPoly([[-0.13, -0.045], [0.2, -0.045], [0.2, 0.032], [-0.13, 0.032]], 0.006), 0.068, gunM, g); // boîte de culasse
  side(roundPoly([[-0.105, 0.032], [0.17, 0.032], [0.16, 0.06], [-0.085, 0.06]], 0.008), 0.064, gunM, g); // capot d'alimentation
  for (let i = 0; i < 5; i++) bx(0.003, 0.012, 0.012, steelM, g, -0.0345, -0.02, -0.08 + i * 0.06); // rivets
  bx(0.008, 0.018, 0.035, gunM, g, 0.036, 0.0, 0.1); // levier d'armement
  rail(-0.07, 0.15, 0.06, g);
  const hg = side(roundPoly([[0.2, -0.031], [0.47, -0.031], [0.47, 0.031], [0.2, 0.031]], 0.013), 0.064, polyM, g); // garde-main
  for (let i = 0; i < 6; i++) bx(0.066, 0.003, 0.01, polyM, g, 0, -0.032, 0.235 + i * 0.04);
  rail(0.21, 0.46, 0.031, g);
  zcyl(0.0125, 0.0125, 0.47, 0.8, steelM, g, 0.004); zcyl(0.018, 0.018, 0.47, 0.5, gunM, g, 0.004);
  zcyl(0.017, 0.017, 0.79, 0.87, gunM, g, 0.004); // cache-flamme
  zcyl(0.008, 0.008, 0.47, 0.66, gunM, g, -0.024); // tube d'emprunt
  bx(0.01, 0.05, 0.012, gunM, g, 0, 0.035, 0.76); // guidon
  bipod(g, 0.5, 0.74, -0.045);
  gripAndGuard(g, polyM);
  side(roundPoly([[-0.13, 0.03], [-0.38, 0.024], [-0.39, -0.1], [-0.335, -0.102], [-0.22, -0.05], [-0.13, -0.04]], [0.006, 0.012, 0.006, 0.02, 0.02, 0.006]), 0.05, polyM, g); // crosse
  side(roundPoly([[-0.39, 0.026], [-0.4, 0.026], [-0.4, -0.102], [-0.39, -0.102]], 0.004), 0.054, polyM, g);
  // sac de munitions souple 100 coups + bande visible
  const bag = bx(0.09, 0.12, 0.13, clothM, g, -0.022, -0.11, 0.1); bx(0.094, 0.012, 0.134, clothM, g, -0.022, -0.047, 0.1);
  bx(0.002, 0.08, 0.05, odSteelM, g, -0.068, -0.11, 0.1);
  belt(g, [V3(-0.058, -0.05, -0.13), V3(-0.07, -0.02, -0.12), V3(-0.058, 0.012, -0.105), V3(-0.04, 0.028, -0.095)], 9);
  // viseur holographique (type EXPS3) + loupe basculée
  bx(0.044, 0.014, 0.085, gunM, g, 0, 0.069, 0.02);
  bx(0.05, 0.03, 0.045, gunM, g, 0, 0.08, -0.005); // boîtier pile/électronique
  for (const s of [-1, 1]) bx(0.005, 0.052, 0.075, gunM, g, s * 0.026, 0.1, 0.025);
  bx(0.057, 0.006, 0.075, gunM, g, 0, 0.127, 0.025);
  bx(0.008, 0.006, 0.006, redM, g, 0.02, 0.085, -0.03); // bouton allumé
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.046, 0.042), new THREE.MeshPhysicalMaterial({ color: 0x8ab0a8, transparent: true, opacity: 0.12, roughness: 0, metalness: 0, clearcoat: 1, depthWrite: false })); glass.position.set(0, HOLO_Y, -0.06); g.add(glass);
  const ret = new THREE.Mesh(new THREE.PlaneGeometry(0.034, 0.034), new THREE.MeshBasicMaterial({ map: reticleTex('holo'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); ret.position.set(0, HOLO_Y, -0.061); g.add(ret);
  zcyl(0.019, 0.019, -0.12, -0.04, gunM, g, HOLO_Y, -0.052); zcyl(0.022, 0.019, -0.04, -0.025, gunM, g, HOLO_Y, -0.052); // loupe 3x basculée
  bx(0.034, 0.02, 0.03, gunM, g, -0.028, 0.072, -0.08);
  const ml = new THREE.Mesh(new THREE.CircleGeometry(0.016, 24), lensM); ml.position.set(-0.052, HOLO_Y, 0.1205); g.add(ml);
  g.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
}

// ---------- PKM TACTICAL ----------
const PSO_Y = 0.104;
const pkm = new THREE.Group(); vm.add(pkm); pkm.visible = false;
{ const g = pkm;
  side(roundPoly([[-0.13, -0.044], [0.21, -0.044], [0.21, 0.036], [-0.13, 0.036]], 0.007), 0.062, gunM, g);
  side(roundPoly([[-0.12, 0.036], [0.19, 0.036], [0.18, 0.056], [-0.1, 0.056]], 0.01), 0.058, gunM, g); // couvercle
  for (let i = 0; i < 7; i++) bx(0.06, 0.003, 0.006, steelM, g, 0, 0.057, -0.08 + i * 0.04); // nervures
  for (let i = 0; i < 6; i++) { bx(0.003, 0.009, 0.009, steelM, g, -0.0315, -0.03, -0.1 + i * 0.06); bx(0.003, 0.009, 0.009, steelM, g, -0.0315, 0.022, -0.1 + i * 0.06); }
  side(roundPoly([[0.21, -0.031], [0.45, -0.031], [0.45, 0.031], [0.21, 0.031]], 0.012), 0.062, fdeM, g); // garde-main tactique
  rail(0.22, 0.44, 0.031, g);
  zcyl(0.013, 0.013, 0.45, 0.88, steelM, g, 0.006);
  for (let i = 0; i < 4; i++) zcyl(0.0145, 0.0145, 0.48 + i * 0.07, 0.5 + i * 0.07, gunM, g, 0.006, 0, 16); // rainures
  zcyl(0.013, 0.018, 0.86, 0.95, gunM, g, 0.006); // cache-flamme conique
  zcyl(0.009, 0.009, 0.45, 0.64, gunM, g, -0.024);
  bx(0.008, 0.04, 0.008, gunM, g, 0, 0.03, 0.9);
  bipod(g, 0.55, 0.8, -0.05);
  bx(0.01, 0.03, 0.03, gunM, g, 0.034, 0.0, 0.12); // levier
  gripAndGuard(g, woodGunM);
  // crosse squelette en bois
  { const s = roundPoly([[-0.13, 0.03], [-0.43, -0.002], [-0.44, -0.12], [-0.37, -0.122], [-0.22, -0.055], [-0.13, -0.044]], [0.008, 0.018, 0.01, 0.025, 0.03, 0.008]);
    s.holes.push(roundPoly([[-0.2, -0.008], [-0.38, -0.025], [-0.39, -0.09], [-0.25, -0.04]], 0.015)); side(s, 0.042, woodGunM, g); }
  side(roundPoly([[-0.44, 0.0], [-0.452, 0.0], [-0.452, -0.124], [-0.44, -0.124]], 0.004), 0.046, gunM, g);
  // boîte à bande 100 coups + bande
  bx(0.085, 0.13, 0.125, odSteelM, g, -0.018, -0.115, 0.11); bx(0.09, 0.01, 0.13, gunM, g, -0.018, -0.048, 0.11); bx(0.02, 0.012, 0.03, steelM, g, -0.018, -0.04, 0.11);
  belt(g, [V3(-0.055, -0.055, -0.14), V3(-0.066, -0.02, -0.13), V3(-0.055, 0.014, -0.115), V3(-0.038, 0.03, -0.1)], 9);
  // lunette type PSO sur montage latéral
  bx(0.012, 0.07, 0.09, gunM, g, -0.04, 0.045, 0.02); bx(0.05, 0.014, 0.09, gunM, g, -0.016, 0.083, 0.02);
  for (const f of [-0.04, 0.07]) zcyl(0.021, 0.021, f - 0.012, f + 0.012, gunM, g, PSO_Y, 0, 20);
  zcyl(0.017, 0.017, -0.11, 0.11, gunM, g, PSO_Y); zcyl(0.017, 0.026, 0.11, 0.15, gunM, g, PSO_Y); zcyl(0.026, 0.026, 0.15, 0.175, gunM, g, PSO_Y);
  zcyl(0.021, 0.017, -0.15, -0.11, gunM, g, PSO_Y); zcyl(0.022, 0.022, -0.175, -0.15, polyM, g, PSO_Y); // œilleton caoutchouc
  bx(0.016, 0.02, 0.02, gunM, g, 0, PSO_Y + 0.02, 0.0); bx(0.02, 0.016, 0.02, gunM, g, 0.02, PSO_Y, 0.0); // tourelles
  for (const [f, r] of [[0.1755, 0.023], [-0.1755, 0.018]]) { const l = new THREE.Mesh(new THREE.CircleGeometry(r, 32), lensM); l.position.set(0, PSO_Y, -f); if (f < 0) l.rotation.y = 0; else l.rotation.y = Math.PI; g.add(l); }
  g.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
}

const SVG_M4 = document.querySelector('#wrow svg')?.outerHTML || '';
const svgGun = body => `<svg width="190" height="60" viewBox="0 0 190 60" fill="#fff">${body}</svg>`;
const SVG_M249 = svgGun('<rect x="8" y="20" width="118" height="14"/><rect x="0" y="25" width="12" height="5"/><rect x="62" y="8" width="26" height="12"/><rect x="40" y="34" width="26" height="20" rx="3"/><rect x="88" y="34" width="10" height="20" transform="rotate(12 93 44)"/><path d="M126 18h40l12 26h-14l-10-12h-28z"/><rect x="20" y="34" width="3" height="16" transform="rotate(25 20 34)"/>');
const SVG_PKM = svgGun('<rect x="2" y="22" width="126" height="9"/><rect x="74" y="8" width="44" height="9" rx="4"/><rect x="88" y="16" width="8" height="8"/><rect x="66" y="31" width="22" height="20" rx="2"/><rect x="92" y="31" width="9" height="20" transform="rotate(12 96 41)" fill="#d9c3a0"/><path d="M128 20h44l14 24h-12l-12-10h-34z" fill="#d9c3a0"/>');
const RET_ACOG = '<rect x="-1.3" y="6" width="2.6" height="94" fill="#0a0a0a"/><line x1="-100" y1="0" x2="-22" y2="0" stroke="#0a0a0a" stroke-width="0.8"/><line x1="22" y1="0" x2="100" y2="0" stroke="#0a0a0a" stroke-width="0.8"/>' +
  [16, 26, 36, 46].map((y, i) => `<line x1="${-7 + i}" y1="${y}" x2="${7 - i}" y2="${y}" stroke="#0a0a0a" stroke-width="0.8"/>`).join('') + '<path d="M0 -0.5 L-6.5 9 L-4.6 9 L0 2.6 L4.6 9 L6.5 9Z" fill="#ff2a18" style="filter:drop-shadow(0 0 2px #ff3010)"/>';
const RET_PSO = '<path d="M0 0 L-3 8 L3 8Z" fill="#ff3a20" style="filter:drop-shadow(0 0 2px #ff3010)"/>' + [12, 20, 28].map(y => `<path d="M0 ${y} L-2.5 ${y + 6} L2.5 ${y + 6}Z" fill="#111"/>`).join('') +
  '<line x1="-60" y1="0" x2="-10" y2="0" stroke="#111" stroke-width="1"/>' + [-50, -40, -30, -20].map(x => `<line x1="${x}" y1="-3" x2="${x}" y2="3" stroke="#111" stroke-width="0.8"/>`).join('') +
  '<path d="M-40 48 Q-10 30 40 22" stroke="#111" stroke-width="0.9" fill="none"/><text x="-44" y="60" font-size="5" fill="#111">2 4 6 8 10</text>';
const SCOPE_SVG = r => `<svg viewBox="-100 -100 200 200"><defs><radialGradient id="lv"><stop offset="74%" stop-color="#000" stop-opacity="0"/><stop offset="93%" stop-color="#000" stop-opacity=".55"/><stop offset="100%" stop-color="#000" stop-opacity="1"/></radialGradient>
  <radialGradient id="gl" cx="35%" cy="30%"><stop offset="0%" stop-color="#fff" stop-opacity=".06"/><stop offset="60%" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>${r}<circle r="100" fill="url(#gl)"/><circle r="100" fill="url(#lv)"/></svg>`;

const WEAPONS = [
  { name: 'M4A1 TACTICAL', grp: rifle, mag: 30, ammo: 30, res: 120, rate: 75, dmg: 34, sightY: SCOPE_Y, adsZ: -0.2, zoom: 4, ret: RET_ACOG, muzzle: 0.7, kick: 0.006, snd: 1, rl: 1.9, svg: SVG_M4 },
  { name: 'M249 PARA', grp: m249, mag: 100, ammo: 100, res: 200, rate: 70, dmg: 30, sightY: HOLO_Y, adsZ: -0.26, zoom: 1.45, ret: null, muzzle: 0.87, kick: 0.0045, snd: 0.8, rl: 3.4, svg: SVG_M249 },
  { name: 'PKM TACTICAL', grp: pkm, mag: 150, ammo: 150, res: 150, rate: 92, dmg: 46, sightY: PSO_Y, adsZ: -0.2, zoom: 3.6, ret: RET_PSO, muzzle: 0.95, kick: 0.008, snd: 0.62, rl: 3.8, svg: SVG_PKM },
];
let wi = 0, swapT = 0, swapTo = -1;
function equip(i) {
  const W = WEAPONS[i]; for (const w of WEAPONS) w.grp.visible = w === W;
  W.grp.add(lhand); W.grp.add(rhandG); W.grp.add(flash); W.grp.add(flashSide);
  flash.position.set(0, W === WEAPONS[0] ? 0 : 0.005, -W.muzzle); flashSide.position.set(0, flash.position.y, -W.muzzle - 0.06);
  player.ammo = W.ammo; player.reserve = W.res; wi = i;
  $('wname').textContent = W.name; const sv = document.querySelector('#wrow svg'); if (sv && W.svg) sv.outerHTML = W.svg;
  $('scopeOverlay').innerHTML = W.ret ? SCOPE_SVG(W.ret) : ''; hud();
}
function switchWeapon(i) {
  i = ((i % WEAPONS.length) + WEAPONS.length) % WEAPONS.length; if (i === wi || swapTo >= 0) return;
  const W = WEAPONS[wi]; W.ammo = player.ammo; W.res = player.reserve; player.reloading = 0; aiming = false;
  swapTo = i; swapT = 0.5; notify(WEAPONS[i].name, 700);
}
function updateSwap(dt) {
  if (swapTo < 0) return 0; swapT -= dt; if (swapT < 0.25 && WEAPONS[swapTo].grp.visible === false) equip(swapTo);
  if (swapT <= 0) { swapTo = -1; swapT = 0; return 0; } return Math.sin((1 - swapT / 0.5) * Math.PI);
}
addEventListener('wheel', e => { if (!locked) return; switchWeapon(wi + (e.deltaY > 0 ? 1 : -1)); }, { passive: true });
addEventListener('keydown', e => { if (e.code === 'Digit1') switchWeapon(0); if (e.code === 'Digit2') switchWeapon(1); if (e.code === 'Digit3') switchWeapon(2); });
window.__equip = equip; window.__switch = switchWeapon;

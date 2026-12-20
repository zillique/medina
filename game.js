import * as THREE from 'three';

// ---------- utilitaires ----------
const SHOT = new URLSearchParams(location.search).has('shot') || window.__SHOT;
let seed = 1337;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const rr = (a, b) => a + (b - a) * rnd();
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

function canvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, rep = 1, srgb = true) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep);
  t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
function noise(g, w, h, n, a, cols) { for (let i = 0; i < n; i++) { g.fillStyle = pick(cols); g.globalAlpha = rr(0, a); const s = rr(1, 3); g.fillRect(rnd() * w, rnd() * h, s, s); } g.globalAlpha = 1; }
function blob(g, x, y, r, pts = 14) { g.beginPath(); for (let i = 0; i <= pts; i++) { const a = i / pts * Math.PI * 2, k = r * rr(0.55, 1.15); g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k * rr(0.6, 1)); } g.closePath(); }

// enduit ocre écaillé avec briques visibles
function plasterTex(base = '#bcaa8c', light = '#d3c5aa', dark = '#958368') {
  const S = 1024, [c, g] = canvas(S), [hc, hg] = canvas(S);
  g.fillStyle = base; g.fillRect(0, 0, S, S); hg.fillStyle = '#808080'; hg.fillRect(0, 0, S, S);
  // relief basse fréquence (bosses douces de l'enduit), uniquement dans la carte de relief
  for (let i = 0; i < 260; i++) { hg.fillStyle = pick(['#8c8c8c', '#747474']); hg.globalAlpha = rr(0.08, 0.2); blob(hg, rnd() * S, rnd() * S, rr(20, 90)); hg.fill(); } hg.globalAlpha = 1;
  // variations douces de l'enduit (taches, reprises à la truelle)
  for (let i = 0; i < 420; i++) { g.fillStyle = pick([light, dark, base, '#bfa073', '#a88c64']); g.globalAlpha = rr(0.05, 0.2); blob(g, rnd() * S, rnd() * S, rr(12, 110)); g.fill(); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = pick([light, dark]); g.globalAlpha = rr(0.02, 0.05); g.lineWidth = rr(6, 22); const x = rnd() * S, y = rnd() * S; g.beginPath(); g.arc(x, y, rr(20, 60), rr(0, 3), rr(3, 6)); g.stroke(); }
  g.globalAlpha = 1;
  for (let i = 0; i < 26; i++) { g.fillStyle = pick(['#8a7456', '#d2c4a6', '#9c8a70']); g.globalAlpha = rr(0.06, 0.14); blob(g, rnd() * S, rnd() * S, rr(120, 260), 10); g.fill(); } g.globalAlpha = 1;
  { const gr = g.createLinearGradient(0, S * 0.6, 0, S); gr.addColorStop(0, 'rgba(80,62,42,0)'); gr.addColorStop(1, 'rgba(80,62,42,0.28)'); g.fillStyle = gr; g.fillRect(0, S * 0.6, S, S * 0.4); }
  // assises de briques crues devinées sous l'enduit
  for (let y = 0; y < S; y += 32) { g.fillStyle = 'rgba(90,66,42,0.07)'; g.fillRect(0, y, S, 3); }
  // plaques d'enduit tombé -> briques apparentes, avec bord en relief
  for (let i = 0; i < 7; i++) {
    const x = rnd() * S, y = rnd() < 0.6 ? rr(S * 0.55, S) : rnd() * S, r = rr(22, 75);
    g.fillStyle = 'rgba(60,42,26,0.3)'; blob(g, x + 2, y + 3, r * 1.03, 18); g.fill(); // ombre du bord d'enduit
    hg.fillStyle = '#4a4a4a'; blob(hg, x, y, r, 18); hg.fill();
    g.save(); blob(g, x, y, r, 18); g.clip();
    g.fillStyle = '#857058'; g.fillRect(x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6); // mortier
    for (let yy = y - r * 1.3; yy < y + r * 1.3; yy += 16) {
      const off = ((yy / 16) | 0) % 2 ? 0 : 17;
      for (let xx = x - r * 1.3 - off; xx < x + r * 1.3; xx += 34) {
        g.fillStyle = pick(['#a8957a', '#b29f84', '#9a876c', '#b8a488', '#a08466', '#bfae94']); g.fillRect(xx + 2, yy + 2, 31, 12);
        g.fillStyle = 'rgba(255,235,200,0.18)'; g.fillRect(xx + 2, yy + 2, 31, 2);
        g.fillStyle = 'rgba(40,25,10,0.25)'; g.fillRect(xx + 2, yy + 12, 31, 2);
      }
    }
    g.restore();
    g.strokeStyle = '#e2d6bf'; g.lineWidth = 2; g.globalAlpha = 0.35; blob(g, x - 1, y - 2, r * 1.02, 18); g.stroke(); g.globalAlpha = 1;
  }
  // petits éclats d'enduit
  for (let i = 0; i < 110; i++) { const x = rnd() * S, y = rnd() < 0.5 ? rr(S * 0.5, S) : rnd() * S, r = rr(2, 8); g.globalAlpha = 0.6; g.fillStyle = 'rgba(70,50,30,0.3)'; blob(g, x + 1, y + 1.5, r, 8); g.fill(); g.fillStyle = pick([dark, '#a08a6c', '#9a8466']); blob(g, x, y, r, 8); g.fill(); g.globalAlpha = 1; hg.fillStyle = '#606060'; blob(hg, x, y, r, 8); hg.fill(); }
  // coulures sombres verticales
  for (let i = 0; i < 22; i++) { const x = rnd() * S, y0 = rr(0, S * 0.5), gr = g.createLinearGradient(0, y0, 0, S); gr.addColorStop(0, 'rgba(70,52,34,0.12)'); gr.addColorStop(1, 'rgba(70,52,34,0)'); g.fillStyle = gr; g.fillRect(x, y0, rr(2, 14), S - y0); }
  // fissures ramifiées
  g.strokeStyle = 'rgba(55,38,22,0.6)';
  const crack = (x, y, n, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < n; k++) { x += rr(-14, 14); y += rr(4, 18); g.lineTo(x, y); if (rnd() < 0.15 && w > 0.6) { g.stroke(); crack(x, y, n - k, w * 0.6); g.beginPath(); g.moveTo(x, y); } } g.stroke(); };
  for (let i = 0; i < 45; i++) crack(rnd() * S, rnd() * S, 10, rr(0.8, 2));
  noise(hg, S, S, 40000, 0.3, ['#9a9a9a', '#666666']);
  c.h = hc;
  noise(g, S, S, 60000, 0.22, ['#6b5238', '#e8d5ae', '#a88a60', '#4e3a26']);
  return c;
}
// bande peinte écaillée (turquoise / bleu) : alpha irrégulier en haut
function bandTex(col1, col2) { // badigeon de chaux usé en bas de mur
  const W = 1024, H = 256, [c, g] = canvas(W, H);
  g.save(); g.beginPath(); g.moveTo(0, H); let y = rr(30, 60);
  for (let x = 0; x <= W; x += 8) { y = Math.max(10, Math.min(110, y + rr(-9, 9))); g.lineTo(x, y); }
  g.lineTo(W, H); g.closePath(); g.clip();
  g.fillStyle = col1; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 500; i++) { g.strokeStyle = pick([col2, col1, '#d8d4c8']); g.globalAlpha = rr(0.06, 0.22); g.lineWidth = rr(4, 14); const x = rnd() * W, yy = rnd() * H; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + rr(30, 90), yy + rr(-6, 6)); g.stroke(); }
  g.globalAlpha = 1;
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(90,70,45,0)'); gr.addColorStop(0.65, 'rgba(90,70,45,0.15)'); gr.addColorStop(1, 'rgba(80,60,38,0.55)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.restore();
  // usure : la chaux s'écaille, l'enduit réapparaît (semi-transparent)
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 110; i++) { g.globalAlpha = rr(0.35, 1); blob(g, rnd() * W, rr(20, H), rr(4, 34)); g.fill(); }
  for (let i = 0; i < 2500; i++) { g.globalAlpha = rr(0.3, 0.9); g.fillRect(rnd() * W, rnd() * H, rr(1, 4), rr(1, 3)); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  noise(g, W, H, 9000, 0.25, ['#ffffff', '#2a2a2a']);
  return c;
}
function woodTex(base = '#8a6a45') {
  const S = 512, [c, g] = canvas(S);
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 400; i++) { g.strokeStyle = pick(['#5e452b', '#a08058', '#6e5234', '#9a7a52']); g.globalAlpha = rr(0.1, 0.35); g.lineWidth = rr(0.5, 2); g.beginPath(); const y = rnd() * S; g.moveTo(0, y); g.bezierCurveTo(S / 3, y + rr(-6, 6), S * 2 / 3, y + rr(-6, 6), S, y + rr(-3, 3)); g.stroke(); }
  g.globalAlpha = 1; for (let y = 0; y < S; y += 64) { g.fillStyle = 'rgba(40,28,16,0.7)'; g.fillRect(0, y, S, 3); }
  noise(g, S, S, 6000, 0.3, ['#3b2a18', '#c9a679']);
  return c;
}
function crateTex() {
  const [c, g] = canvas(512); g.drawImage(woodTex('#8c6c46'), 0, 0);
  g.strokeStyle = '#5a4128'; g.lineWidth = 46; g.strokeRect(23, 23, 466, 466);
  g.fillStyle = '#9a7a50'; g.save(); g.translate(256, 256); g.rotate(Math.PI / 4); g.fillRect(-330, -24, 660, 48); g.restore();
  g.strokeStyle = 'rgba(30,20,10,0.6)'; g.lineWidth = 3; g.strokeRect(46, 46, 420, 420);
  return c;
}
function burlapTex() {
  const S = 256, [c, g] = canvas(S); g.fillStyle = '#a8916a'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < S; i += 3) { g.fillStyle = 'rgba(90,70,45,0.25)'; g.fillRect(i, 0, 1, S); g.fillRect(0, i, S, 1); }
  noise(g, S, S, 4000, 0.4, ['#6d5a3e', '#cdb98f']); return c;
}
function rugTex(main = '#8e1f1c', sec = '#d9b26a') {
  const W = 256, H = 512, [c, g] = canvas(W, H);
  g.fillStyle = main; g.fillRect(0, 0, W, H);
  g.strokeStyle = sec; g.lineWidth = 10; g.strokeRect(14, 14, W - 28, H - 28);
  g.strokeStyle = '#1c2a4a'; g.lineWidth = 6; g.strokeRect(30, 30, W - 60, H - 60);
  for (let k = 0; k < 3; k++) { const cy = 130 + k * 125; g.fillStyle = k % 2 ? '#1c2a4a' : sec; g.beginPath(); g.moveTo(W / 2, cy - 55); g.lineTo(W / 2 + 70, cy); g.lineTo(W / 2, cy + 55); g.lineTo(W / 2 - 70, cy); g.fill(); g.fillStyle = main; g.beginPath(); g.moveTo(W / 2, cy - 25); g.lineTo(W / 2 + 32, cy); g.lineTo(W / 2, cy + 25); g.lineTo(W / 2 - 32, cy); g.fill(); }
  for (let y = 40; y < H - 40; y += 12) { g.fillStyle = sec; g.fillRect(36, y, 6, 6); g.fillRect(W - 42, y, 6, 6); }
  noise(g, W, H, 9000, 0.35, ['#000000', '#f0d8a0']);
  g.fillStyle = '#e8dcc0'; for (let x = 0; x < W; x += 5) { g.fillRect(x, H - 8, 2, 8); }
  return c;
}
function latticeTex() { // moucharabieh / grille
  const S = 256, [c, g] = canvas(S); g.fillStyle = '#5b4026'; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'destination-out';
  for (let y = 0; y < S; y += 32) for (let x = 0; x < S; x += 32) { g.beginPath(); g.arc(x + 16, y + 16, 9, 0, 7); g.fill(); g.fillRect(x + 4, y + 13, 24, 6); g.fillRect(x + 13, y + 4, 6, 24); }
  return c;
}
function grilleTex() { // fer forgé
  const S = 256, [c, g] = canvas(S); g.strokeStyle = '#1d1a17'; g.lineWidth = 7;
  g.strokeRect(4, 4, S - 8, S - 8);
  for (let x = 32; x < S; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, S); g.stroke(); }
  g.lineWidth = 4; for (let y = 32; y < S; y += 64) for (let x = 16; x < S; x += 64) { g.beginPath(); g.arc(x + 16, y, 14, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(x + 16, y + 30, 14, Math.PI, Math.PI * 2); g.stroke(); }
  return c;
}
function zelligeTex() {
  const S = 256, [c, g] = canvas(S); g.fillStyle = '#e8dcc2'; g.fillRect(0, 0, S, S);
  const cols = ['#1f6f73', '#2b4f86', '#c69a3a', '#2f7a4f'];
  for (let y = 0; y < S; y += 32) for (let x = 0; x < S; x += 32) { g.fillStyle = cols[((x + y) / 32) % 4]; g.save(); g.translate(x + 16, y + 16); g.rotate(Math.PI / 4); g.fillRect(-9, -9, 18, 18); g.restore(); g.fillStyle = cols[(x / 32 + 2) % 4]; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  noise(g, S, S, 3000, 0.25, ['#000', '#fff']); return c;
}
function cobbleTex() { // sol : pavés irréguliers usés + terre et poussière
  const W = 512, H = 1024, [c, g] = canvas(W, H);
  g.fillStyle = '#8a7a64'; g.fillRect(0, 0, W, H); // joints terreux
  for (let y = 0; y < H; y += 26) for (let x = ((y / 26) % 2) * 14 - 14; x < W; x += 30) {
    if (rnd() < 0.08) continue; const w = rr(22, 30), h = rr(18, 24), cx = x + w / 2 + rr(-2, 2), cy = y + h / 2 + rr(-2, 2);
    g.fillStyle = 'rgba(50,38,26,0.45)'; blob(g, cx + 1.5, cy + 2, w * 0.55, 10); g.fill();
    g.fillStyle = pick(['#a39783', '#ad9f88', '#968a76', '#b5a790', '#9c8c72', '#bba98c']); blob(g, cx, cy, w * 0.52, 10); g.fill();
    g.fillStyle = 'rgba(235,222,195,0.18)'; blob(g, cx - 2, cy - 3, w * 0.3, 8); g.fill();
  }
  // terre / sable accumulés (surtout sur les bords), traces de passage
  for (let i = 0; i < 160; i++) { const edge = rnd() < 0.6, x = edge ? (rnd() < 0.5 ? rr(0, 120) : rr(392, W)) : rnd() * W; g.fillStyle = pick(['#b49c78', '#a68c68', '#c2aa84']); g.globalAlpha = rr(0.25, edge ? 0.8 : 0.45); blob(g, x, rnd() * H, rr(14, 70)); g.fill(); }
  g.globalAlpha = 1;
  for (let i = 0; i < 260; i++) { g.fillStyle = pick(['#6e5c46', '#cdb998', '#5a4a38', '#9a8a72']); g.beginPath(); g.arc(rnd() * W, rnd() * H, rr(1.5, 5), 0, 7); g.fill(); }
  noise(g, W, H, 50000, 0.35, ['#4e3e2c', '#e0d0b0', '#7d6b55']);
  return c;
}
function camoTex() {
  const S = 256, [c, g] = canvas(S); g.fillStyle = '#9a8c6a'; g.fillRect(0, 0, S, S);
  const cols = ['#b4a47c', '#7a6e4f', '#5d5a3e', '#c2b08a', '#6c5c40'];
  for (let i = 0; i < 70; i++) { g.fillStyle = pick(cols); blob(g, rnd() * S, rnd() * S, rr(6, 22), 10); g.fill(); }
  noise(g, S, S, 3000, 0.3, ['#3c3526', '#d8c9a0']); return c;
}
function leafTex() { // palme
  const W = 128, H = 512, [c, g] = canvas(W, H);
  g.strokeStyle = '#6b5a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke();
  for (let y = 10; y < H - 10; y += 7) { const L = (W / 2 - 4) * Math.sin(Math.PI * y / H) + 6; g.strokeStyle = pick(['#5f7a2c', '#6e8a35', '#4f6a24', '#869a45', '#a39a52']); g.lineWidth = 3;
    g.beginPath(); g.moveTo(W / 2, y); g.lineTo(W / 2 - L, y + 16); g.stroke(); g.beginPath(); g.moveTo(W / 2, y); g.lineTo(W / 2 + L, y + 16); g.stroke(); }
  return c;
}
function minaretTex() {
  const W = 256, H = 1024, [c, g] = canvas(W, H); g.drawImage(plasterTex('#d2b98f', '#e2cca3', '#b29a70'), 0, 0, W, H);
  g.strokeStyle = '#a8865a'; g.lineWidth = 5;
  for (let y = 120; y < H - 120; y += 260) { g.strokeRect(40, y, W - 80, 200); for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(40, y + k * 33); g.lineTo(W / 2, y + k * 33 + 33); g.lineTo(W - 40, y + k * 33); g.stroke(); } }
  g.fillStyle = '#2c6a6a'; g.fillRect(0, 30, W, 18); g.fillStyle = '#3a2a1a'; g.fillRect(W / 2 - 14, 60, 28, 50);
  return c;
}
function skyGradient() {
  const geo = new THREE.SphereGeometry(900, 32, 16);
  const mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color('#5d8fc4') }, mid: { value: new THREE.Color('#b9d0e2') }, bot: { value: new THREE.Color('#e9e2d0') }, sunDir: { value: new THREE.Vector3() } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top,mid,bot,sunDir; varying vec3 vP; void main(){ float h=vP.y; vec3 c = h>0.15? mix(mid,top,smoothstep(0.15,0.8,h)) : mix(bot,mid,smoothstep(-0.05,0.15,h)); float s=max(dot(vP,normalize(sunDir)),0.); c += vec3(1.,.9,.7)*(pow(s,600.)*4.+pow(s,8.)*.25); gl_FragColor=vec4(c,1.); }' });
  return new THREE.Mesh(geo, mat);
}

// UV monde pour les boîtes (texture à l'échelle réelle)
function worldUV(geo, s = 4) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv; const ox = rnd() * 10, oy = rnd() * 10;
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let u, v;
    if (ax >= ay && ax >= az) { u = p.getZ(i); v = p.getY(i); } else if (ay >= az) { u = p.getX(i); v = p.getZ(i); } else { u = p.getX(i); v = p.getY(i); }
    uv.setXY(i, u / s + ox, v / s + oy); }
  uv.needsUpdate = true; return geo;
}

// ---------- moteur ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!SHOT });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NoToneMapping; // tonemapping fait dans la passe finale
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.autoClear = false;
document.getElementById('app').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xdccfb2, 0.010);
const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.05, 1500);
const vmScene = new THREE.Scene(); const vmCam = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.01, 10);

const sky = skyGradient(); scene.add(sky);
const sun = new THREE.DirectionalLight(0xfff2e0, 4.6);
const sunOff = new THREE.Vector3(-12, 44, 14);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 160 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xa9c2e2, 0xb08a5e, 0.95); scene.add(hemi);
const bounce = new THREE.DirectionalLight(0xe0b483, 0.9); bounce.position.set(30, 6, -5); scene.add(bounce); // rebond chaud du mur éclairé
sky.material.uniforms.sunDir.value.copy(sunOff).normalize();

// matériaux
const T = {
  ...(() => { const o = {}; for (const [k, a] of [['plaster', ['#b5a587', '#cdc1a8', '#8f8068']], ['plaster2', ['#ac9c80', '#c4b69c', '#867660']], ['plasterL', ['#c4b89f', '#d8cfbb', '#a09480']]]) { const c = plasterTex(...a); o[k] = tex(c); o[k + 'H'] = tex(c.h, 1, false); } return o; })(),
  wood: tex(woodTex()), crate: tex(crateTex()), burlap: tex(burlapTex(), 2), cobble: tex(cobbleTex()), camo: tex(camoTex(), 2),
  lattice: tex(latticeTex(), 3), grille: tex(grilleTex()), zellige: tex(zelligeTex(), 4), leaf: tex(leafTex()), minaret: tex(minaretTex()),
  bandT: tex(bandTex('#86a39b', '#a9bdb5')), bandB: tex(bandTex('#8391ad', '#a8b2c6')),
};
const M = {
  plaster: new THREE.MeshStandardMaterial({ map: T.plaster, bumpMap: T.plasterH, bumpScale: 1.3, roughness: 0.95 }),
  plaster2: new THREE.MeshStandardMaterial({ map: T.plaster2, bumpMap: T.plaster2H, bumpScale: 1.3, roughness: 0.95 }),
  plasterL: new THREE.MeshStandardMaterial({ map: T.plasterL, bumpMap: T.plasterLH, bumpScale: 1.3, roughness: 0.95 }),
  wood: new THREE.MeshStandardMaterial({ map: T.wood, roughness: 0.85 }),
  darkwood: new THREE.MeshStandardMaterial({ map: T.wood, color: 0x6a5a48, roughness: 0.9 }),
  crate: new THREE.MeshStandardMaterial({ map: T.crate, roughness: 0.85 }),
  burlap: new THREE.MeshStandardMaterial({ map: T.burlap, bumpMap: T.burlap, bumpScale: 2, roughness: 1 }),
  ground: new THREE.MeshStandardMaterial({ color: 0xc4bcb0, map: T.cobble, bumpMap: T.cobble, bumpScale: 2.5, roughness: 1 }),
  lattice: new THREE.MeshStandardMaterial({ map: T.lattice, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }),
  grille: new THREE.MeshStandardMaterial({ map: T.grille, alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.6 }),
  hole: new THREE.MeshStandardMaterial({ color: 0x1a120c, roughness: 1 }),
  zellige: new THREE.MeshStandardMaterial({ map: T.zellige, roughness: 0.5 }),
  leaf: new THREE.MeshStandardMaterial({ map: T.leaf, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.8 }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x7a6248, roughness: 1 }),
  minaret: new THREE.MeshStandardMaterial({ map: T.minaret, roughness: 0.9 }),
  bandT: new THREE.MeshStandardMaterial({ map: T.bandT, transparent: true, alphaTest: 0.02, opacity: 0.82, bumpMap: T.bandT, bumpScale: 0.6, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }),
  bandB: new THREE.MeshStandardMaterial({ map: T.bandB, transparent: true, alphaTest: 0.02, opacity: 0.82, bumpMap: T.bandB, bumpScale: 0.6, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x2a2a2a, metalness: 0.7, roughness: 0.45 }),
  rust: new THREE.MeshStandardMaterial({ color: 0x3f5670, metalness: 0.4, roughness: 0.8 }),
  cable: new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.7 }),
  awning: new THREE.MeshStandardMaterial({ color: 0x9b3a2a, roughness: 0.9, side: THREE.DoubleSide }),
  canvas: new THREE.MeshStandardMaterial({ color: 0xc9b48a, roughness: 1, side: THREE.DoubleSide }),
  camo: new THREE.MeshStandardMaterial({ map: T.camo, roughness: 0.95 }),
  vest: new THREE.MeshStandardMaterial({ color: 0x8b7b58, roughness: 0.95 }),
  helmet: new THREE.MeshStandardMaterial({ color: 0x9a8a64, roughness: 0.8 }),
  skin: new THREE.MeshStandardMaterial({ color: 0xb08060, roughness: 0.7 }),
  glove: new THREE.MeshStandardMaterial({ color: 0x7d6a48, roughness: 0.9 }),
  boot: new THREE.MeshStandardMaterial({ color: 0x6b5638, roughness: 0.9 }),
  gun: new THREE.MeshStandardMaterial({ color: 0x23221f, metalness: 0.6, roughness: 0.5 }),
  enemy: new THREE.MeshStandardMaterial({ color: 0x4a4038, roughness: 0.95 }),
};
const PLASTERS = new Set(), vcMat = new Map(); for (const k of ['plaster', 'plaster2', 'plasterL']) PLASTERS.add(M[k]);
const rugMats = [rugTex(), rugTex('#7a2a20', '#c9a060'), rugTex('#9a3a2a', '#2a3a5a')].map(c => new THREE.MeshStandardMaterial({ map: tex(c), roughness: 1, side: THREE.DoubleSide }));

const world = new THREE.Group(); scene.add(world);
const colliders = []; // boîtes AABB {min,max}
const solid = []; // meshes pour raycast
function add(mesh, { shadow = true, collide = false, hit = true } = {}) {
  mesh.castShadow = shadow; mesh.receiveShadow = true; world.add(mesh); if (hit) solid.push(mesh);
  if (collide) { mesh.updateMatrixWorld(true); colliders.push(new THREE.Box3().setFromObject(mesh)); }
  return mesh;
}
// --- v7 : murs en pisé irréguliers (déplacement 3D continu = pas de fissures entre faces) + occlusion ambiante dans les couleurs de sommets
function vn3(x, y, z) { return Math.sin(x * 1.7 + Math.sin(z * 1.3) * 1.1) * Math.cos(z * 1.9 + y * 0.7) + 0.5 * Math.sin(y * 2.3 + x * 0.9 + z * 0.4); }
function irregular(g, w, h, d, cx, cy, cz) {
  const P = g.attributes.position, col = new Float32Array(P.count * 3), amp = Math.min(0.09, Math.min(w, d) * 0.06);
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const X = x + cx, Y = y + cy, Z = z + cz;
    const ex = Math.abs(Math.abs(x) - w / 2) < 1e-4, ez = Math.abs(Math.abs(z) - d / 2) < 1e-4, top = Math.abs(y - h / 2) < 1e-4;
    let dx = vn3(X * 0.8, Y * 0.8, Z * 0.8) * amp + vn3(X * 3.1, Y * 2.7, Z * 3.3) * amp * 0.35, dz = vn3(Z * 0.8 + 7, Y * 0.8, X * 0.8) * amp + vn3(Z * 2.9, Y * 3.1 + 3, X * 3.2) * amp * 0.35;
    // arêtes érodées : coins verticaux et rive haute rentrés
    if (ex && ez) { const k = 0.05 + 0.06 * (0.5 + 0.5 * vn3(X, Y * 2, Z)); x -= Math.sign(x) * k; z -= Math.sign(z) * k; }
    if (top && (ex || ez)) { const k = 0.04 + 0.05 * (0.5 + 0.5 * vn3(X * 2, Y, Z * 2)); if (ex) x -= Math.sign(x) * k; if (ez) z -= Math.sign(z) * k; y -= k * 0.6; }
    if (top) y += vn3(X * 1.3, 0, Z * 1.3) * 0.05;
    x += dx; z += dz; P.setXYZ(i, x, y, z);
    // AO : pied de mur sombre, léger assombrissement en haut, taches d'humidité/salissure à grande échelle
    const ao = 0.55 + 0.45 * Math.min(1, Math.max(0, Y / 1.6)), grime = 0.9 + 0.1 * vn3(X * 0.35, Y * 0.5, Z * 0.35);
    const v = ao * grime; col[i * 3] = v; col[i * 3 + 1] = v * 0.985; col[i * 3 + 2] = v * 0.96;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
}
let contactTex = null;
function contactShadow(cx, cz, w, d, ry = 0) { // bande d'ombre de contact au sol autour d'un volume posé
  if (!contactTex) { const [c, g2] = canvas(64, 8); const gr = g2.createLinearGradient(0, 0, 0, 8); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 64, 8); contactTex = new THREE.CanvasTexture(c); }
  const m = new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, opacity: 0.42, depthWrite: false, color: 0x2a1a0c, polygonOffset: true, polygonOffsetFactor: -4 });
  const W = 0.9, grp = new THREE.Group();
  for (const [len, px, pz, rot] of [[w, 0, d / 2, 0], [w, 0, -d / 2, Math.PI], [d, w / 2, 0, Math.PI / 2], [d, -w / 2, 0, -Math.PI / 2]]) {
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(len + W, W), m); pl.rotation.x = -Math.PI / 2; pl.rotation.z = rot;
    const dir = new THREE.Vector2(px, pz).normalize(); pl.position.set(px + dir.x * W / 2, 0.012, pz + dir.y * W / 2); grp.add(pl);
  }
  grp.position.set(cx, 0, cz); grp.rotation.y = ry; grp.renderOrder = 1; world.add(grp);
}
function box(w, h, d, mat, x, y, z, o = {}) {
  if (o.uv && PLASTERS.has(mat) && w * h * d > 0.05) {
    const sg = (L) => Math.max(1, Math.min(28, Math.round(L / 0.45)));
    const g = new THREE.BoxGeometry(w, h, d, sg(w), sg(h), sg(d)); worldUV(g, o.uv); irregular(g, w, h, d, x, y, z);
    if (!vcMat.has(mat)) { const c = mat.clone(); c.vertexColors = true; vcMat.set(mat, c); }
    const m = new THREE.Mesh(g, vcMat.get(mat)); m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry;
    if (Math.abs(y - h / 2) < 0.05 && h > 1.5 && w > 0.8 && d > 0.8 && !o.noContact) contactShadow(x, z, w, d, o.ry || 0);
    return add(m, o);
  }
  const g = new THREE.BoxGeometry(w, h, d); if (o.uv) worldUV(g, o.uv); const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry; return add(m, o); }

// ---------- niveau : ZONE 2 « LA RUELLE » ----------
const ALLEY = 3.6; // demi-largeur
const footprints = []; // pour la mini-carte
// sol
const ground = new THREE.Mesh(new THREE.PlaneGeometry(2 * ALLEY + 1, 40), M.ground); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -12);
T.cobble.repeat.set(1, 14); add(ground, { shadow: false });
const outer = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: 0xb39670, roughness: 1 })); outer.rotation.x = -Math.PI / 2; outer.position.y = -0.02; add(outer, { shadow: false, hit: false });

function catenary(a, b, sag = 0.8, r = 0.018) {
  const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; const p = a.clone().lerp(b, t); p.y -= Math.sin(Math.PI * t) * sag; pts.push(p); }
  return add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 4), M.cable), { hit: false });
}
function windowAt(side, x, y, z, w = 1, h = 1.3, type = 'grille') {
  const s = side; // -1 gauche, +1 droite ; façade vers l'intérieur
  box(0.3, h + 0.16, w + 0.16, M.darkwood, x - s * 0.02, y, z, { shadow: false });
  box(0.32, h, w, M.hole, x - s * 0.03, y, z, { shadow: false });
  if (type === 'grille') { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.grille); p.position.set(x - s * 0.2, y, z); p.rotation.y = -s * Math.PI / 2; add(p, { hit: false }); }
  if (type === 'shutter') { const p = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.9, h * 0.9), M.lattice); p.position.set(x - s * 0.18, y, z); p.rotation.y = -s * Math.PI / 2; add(p, { hit: false }); }
  box(0.18, 0.08, w + 0.4, M.wood, x - s * 0.2, y - h / 2 - 0.08, z, { shadow: true });
}
function mashrabiya(side, x, y, z) {
  const s = side, g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.9, 1.6), M.wood); g.add(frame);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.6), M.lattice); front.position.x = -s * 0.46; front.rotation.y = -s * Math.PI / 2; g.add(front);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 1.8), M.darkwood); roof.position.y = 1.0; g.add(roof);
  for (const dz of [-0.6, 0.6]) { const br = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.1), M.darkwood); br.position.set(0.05, -1.1, dz); br.rotation.z = s * 0.6; g.add(br); }
  frame.material = M.darkwood; g.position.set(x - s * 0.45, y, z);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); world.add(g);
}
function rug(side, x, y, z, i = 0) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.1, 1, 6), rugMats[i % 3]); const pos = p.geometry.attributes.position; for (let k = 0; k < pos.count; k++) pos.setZ(k, Math.sin(pos.getY(k) * 3) * 0.03); p.position.set(x - s0(side) * 0.08, y, z); p.rotation.y = -side * Math.PI / 2; add(p, { hit: false }); }
const s0 = (s) => s;
function beams(side, x, y, z0, z1) { for (let z = z0; z > z1; z -= rr(0.9, 1.4)) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.9, 6), M.darkwood); b.rotation.z = Math.PI / 2; b.position.set(x - side * 0.4, y + rr(-0.05, 0.05), z); add(b, { hit: false }); } }
function crenels(side, x, y, z0, z1, d) { for (let z = z0 - 0.3; z > z1 + 0.3; z -= 1.1) { box(0.5, 0.6, 0.55, M.plaster2, x - side * 0.25, y + 0.3, z, { uv: 3 }); if (rnd() < 0.5) box(0.4, 0.4, 0.4, M.plaster2, x - side * 0.25, y + 0.8, z, { uv: 3 }); } }
function antenna(x, y, z) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.2), M.metal); m.position.set(x, y + 1.1, z); add(m, { hit: false });
  for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.4 - i * 0.12), M.metal); r.rotation.z = Math.PI / 2; r.rotation.y = 0.4; r.position.set(x + i * 0.12 - 0.3, y + 2.1, z + i * 0.05); add(r, { hit: false }); }
}

// maison le long de la ruelle
function house(side, z0, z1, h, opts = {}) {
  const depth = 7, xf = side * ALLEY, cx = xf + side * depth / 2, cz = (z0 + z1) / 2, len = z0 - z1;
  const mat = opts.mat || pick([M.plaster, M.plaster2, M.plaster]);
  box(depth, h, len, mat, cx, h / 2, cz, { collide: true, uv: 4 });
  footprints.push({ x: cx, z: cz, w: depth, d: len });
  // bande peinte basse
  if (opts.band) { const b = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.15), opts.band === 'T' ? M.bandT : M.bandB); b.position.set(xf - side * 0.01, 0.575, cz); b.rotation.y = -side * Math.PI / 2; T.bandT.repeat.set(1, 1); add(b, { shadow: false, hit: false }); }
  // corniche + créneaux
  box(0.35, 0.22, len, mat, xf - side * 0.1, h - 0.1, cz, { uv: 4 });
  crenels(side, xf, h, z0, z1);
  if (opts.beams !== false) beams(side, xf, h - 0.55, z0 - 0.3, z1 + 0.3);
  // fenêtres
  const floors = Math.floor(h / 3.1);
  for (let f = 1; f < floors; f++) for (let z = z0 - rr(1.2, 2); z > z1 + 1; z -= rr(2.6, 4)) windowAt(side, xf, f * 3.1 + 0.9, z, rr(0.7, 1.1), rr(1, 1.5), pick(['grille', 'shutter', 'hole']));
  if (opts.roofAntenna) antenna(cx + rr(-1, 1), h, cz + rr(-1, 1));
}
// gauche
house(-1, 6, -2.5, 8.5, { band: 'T', mat: M.plaster, beams: true });
house(-1, -2.5, -9, 7.5, { band: 'T', roofAntenna: true });
house(-1, -9, -15, 9.5, { mat: M.plaster2, roofAntenna: true });
house(-1, -15, -22, 8 );
house(-1, -22, -30, 10, { mat: M.plaster2 });
// droite
house(1, 6, -1, 10.5, { band: 'B', mat: M.plaster2 });
house(1, -1, -9, 9, { band: 'B', mat: M.plaster, roofAntenna: true });
house(1, -9, -16, 11, { mat: M.plasterL, roofAntenna: true });
house(1, -16, -23, 8.5, { mat: M.plaster2 });
house(1, -23, -30, 9.5);

// fenêtre à grille au premier plan gauche (comme la référence)
windowAt(-1, -ALLEY, 2.1, 0.8, 1.6, 2.2, 'grille');
const elecBox = box(0.15, 0.45, 0.32, new THREE.MeshStandardMaterial({ color: 0xb8b2a0, roughness: 0.6 }), -ALLEY + 0.08, 3.4, -1.6);
box(0.16, 0.12, 2.4, M.darkwood, -ALLEY + 0.08, 3.9, 0.8);

// porte en arc outrepassé avec zellige (droite)
function horseshoeShape(w, h, r) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - r); s.absarc(0, h - r, r * 1.08, Math.PI + 0.35, -0.35, true); s.lineTo(w / 2, 0); s.lineTo(-w / 2, 0); return s; }
{
  const z = -5.0, xf = ALLEY;
  const frame = new THREE.Shape(); frame.moveTo(-1.8, 0); frame.lineTo(-1.8, 4.4); frame.lineTo(1.8, 4.4); frame.lineTo(1.8, 0); frame.lineTo(-1.8, 0);
  frame.holes.push(horseshoeShape(1.8, 3.2, 0.9));
  const zg = new THREE.ExtrudeGeometry(frame, { depth: 0.25, bevelEnabled: false }); const zt = T.zellige.clone(); zt.repeat.set(0.6, 0.6); zt.needsUpdate = true;
  const zm = new THREE.Mesh(zg, [new THREE.MeshStandardMaterial({ map: zt, roughness: 0.5 }), M.plasterL]); zm.position.set(xf - 0.2, 0, z); zm.rotation.y = -Math.PI / 2; add(zm);
  // arc sculpté (anneau)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.11, 6, 30, Math.PI * 1.25), M.plasterL); ring.position.set(xf - 0.32, 2.3, z); ring.rotation.set(0, -Math.PI / 2, -Math.PI * 0.125); add(ring);
  for (let i = 0; i < 18; i++) { const a = Math.PI * (-0.12 + i * 1.24 / 17); const k = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), M.plasterL); k.position.set(xf - 0.34, 2.3 + Math.sin(a) * 1.0, z + Math.cos(a) * 1.0); add(k, { hit: false }); }
  const dark = new THREE.Mesh(new THREE.ShapeGeometry(horseshoeShape(1.8, 3.2, 0.9)), M.hole); dark.position.set(xf + 0.4, 0, z); dark.rotation.y = -Math.PI / 2; add(dark);
  const door = box(0.08, 2.4, 0.9, M.darkwood, xf + 0.3, 1.2, z - 0.4);
}
// tapis suspendus (droite, au-dessus de la porte) + gauche
rug(1, ALLEY, 5.7, -2.2, 0); rug(1, ALLEY, 5.5, -3.4, 1); rug(-1, -ALLEY, 4.6, -17.5, 2);
mashrabiya(1, ALLEY, 7.3, -2.0); mashrabiya(1, ALLEY, 4.5, -13.5); mashrabiya(-1, -ALLEY, 5.2, -11.5);
// auvents
function awning(side, z, y, w, mat) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, w), mat); p.position.set(side * (ALLEY - 0.6), y, z); p.rotation.set(-Math.PI / 2, side * -0.45, 0); p.rotation.order = 'ZYX'; p.rotation.set(0, 0, 0); p.lookAt(p.position.x - side, y + 2.2, z); add(p); for (const dz of [-w / 2, w / 2]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.5), M.metal); st.position.set(side * (ALLEY - 0.6), y - 0.3, z + dz); st.rotation.z = side * 1.1; add(st, { hit: false }); } }
awning(-1, -14.5, 3.3, 2.4, M.awning); awning(1, -19, 3.1, 2.2, M.canvas); awning(-1, -24, 3.0, 2, M.canvas);

// arche au fond + passage vers la cour
{
  const z = -30, w = 2 * ALLEY + 2;
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(-w / 2, 8); sh.lineTo(w / 2, 8); sh.lineTo(w / 2, 0); sh.lineTo(-w / 2, 0); sh.holes.push(horseshoeShape(3.2, 5.0, 1.6));
  const g = new THREE.ExtrudeGeometry(sh, { depth: 1.6, bevelEnabled: false }); const t = T.plaster.clone(); t.repeat.set(0.25, 0.25); t.needsUpdate = true;
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.5, roughness: 0.95 })); m.position.set(0, 0, z - 1.6); add(m);
  for (let x = -w / 2 + 0.4; x < w / 2; x += 1.1) box(0.5, 0.6, 0.6, M.plaster2, x, 8.3, z - 0.8, { uv: 3 });
  // cour derrière


}
// minaret
{
  const g = new THREE.Group(), x = 21, z = -104;
  const b = new THREE.Mesh(new THREE.BoxGeometry(4, 24, 4), M.minaret); b.position.y = 12; g.add(b);
  const c = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.5, 4.5), M.plasterL); c.position.y = 24.2; g.add(c);
  for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.6, 0.4), M.plasterL); k.position.set(i * 1, 24.7, s * 2.05); g.add(k); const k2 = k.clone(); k2.position.set(s * 2.05, 24.7, i * 1); g.add(k2); }
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 4, 1.8), M.minaret); t2.position.y = 26.5; g.add(t2);
  const d = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x2f7a6a, roughness: 0.5 })); d.position.y = 28.5; g.add(d);
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2), M.metal); sp.position.y = 29.8; g.add(sp);
  for (const yy of [30.2, 30.6]) { const ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshStandardMaterial({ color: 0xc9a040, metalness: 0.8, roughness: 0.3 })); ball.position.y = yy; g.add(ball); }
  g.position.set(x, 0, z); g.traverse(o => { if (o.isMesh) { o.castShadow = true; } }); world.add(g);
  // ville lointaine
  for (let i = 0; i < 40; i++) { const h = rr(5, 13); box(rr(5, 10), h, rr(5, 10), pick([M.plaster, M.plaster2, M.plasterL]), rr(-60, 60), h / 2, rr(-92, -150), { uv: 4, hit: false }); }
}
// palmiers
function palm(x, z, h = 9, lean = 0.1) {
  const g = new THREE.Group(); let y = 0, px = 0;
  for (let i = 0; i < 8; i++) { const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.22 - i * 0.012, 0.26 - i * 0.012, h / 8, 7), M.trunk); px += lean * h / 8; seg.position.set(px, y + h / 16, 0); seg.rotation.z = -lean; y += h / 8; g.add(seg); }
  for (let i = 0; i < 14; i++) {
    const geo = new THREE.PlaneGeometry(1.0, 3.6, 1, 8); const pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) { const t = (pos.getY(k) + 1.8) / 3.6; pos.setZ(k, -t * t * 1.6); }
    geo.translate(0, 1.8, 0); geo.rotateX(-Math.PI / 2 + rr(0.2, 0.7));
    const f = new THREE.Mesh(geo, M.leaf); f.rotation.y = i / 14 * Math.PI * 2 + rr(-0.2, 0.2); f.position.set(px, y, 0); g.add(f);
  }
  g.position.set(x, 0, z); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); world.add(g); return g;
}
palm(-15, -77.5, 10, 0.06); palm(13, -76.5, 9.5, -0.08); palm(-18.5, -39.5, 9, 0.05); palm(10, -95, 12, 0.03); palm(-11, -92, 11, -0.04); palm(19.5, -71, 8, -0.1);
// câbles électriques
catenary(new THREE.Vector3(-ALLEY, 8, 4), new THREE.Vector3(ALLEY, 9.5, -12), 1.2);
catenary(new THREE.Vector3(-ALLEY, 7.5, 2), new THREE.Vector3(ALLEY, 8.8, -18), 1.6);
catenary(new THREE.Vector3(-ALLEY, 8.2, -6), new THREE.Vector3(ALLEY, 7.6, -24), 1.3);
catenary(new THREE.Vector3(ALLEY, 6.5, -2), new THREE.Vector3(ALLEY, 6.2, -16), 0.6, 0.015);
catenary(new THREE.Vector3(-ALLEY, 4.5, 3), new THREE.Vector3(-ALLEY, 4.3, -6), 0.5, 0.015);
catenary(new THREE.Vector3(-3, 11, 8), new THREE.Vector3(-ALLEY, 8, -20), 1.0);
antenna(-6, 8.5, -1); antenna(5.5, 10.5, -11); antenna(-5.5, 9.5, -12);

// accessoires de couverture
function crate(x, z, s = 1, ry = 0, y = 0) { return box(s, s * 0.85, s, M.crate, x, y + s * 0.425, z, { ry, collide: true }); }
function sandbags(x, z, n = 6, rows = 3, ry = 0) {
  const g = new THREE.Group();
  for (let r = 0; r < rows; r++) for (let i = 0; i < n - r; i++) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.42, 4, 8), M.burlap); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, 0.72 + rr(0, 0.1)); b.position.set((i - (n - r - 1) / 2) * 0.66 + rr(-0.05, 0.05), 0.15 + r * 0.25, rr(-0.04, 0.04)); b.rotation.y = rr(-0.1, 0.1); g.add(b); }
  g.position.set(x, 0, z); g.rotation.y = ry; g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; solid.push(o); } }); world.add(g);
  g.updateMatrixWorld(true); colliders.push(new THREE.Box3().setFromObject(g)); return g;
}
function barrel(x, z, mat = M.rust) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 14), mat); m.position.set(x, 0.45, z); add(m, { collide: true }); for (const y of [0.15, 0.75]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.305, 0.02, 4, 16), mat); r.rotation.x = Math.PI / 2; r.position.set(x, y, z); add(r, { hit: false }); } }
crate(2.6, -8.2, 1.3, 0.05); crate(2.6, -8.2, 1.1, -0.1, 1.1); crate(1.5, -9.6, 1.0, 0.3); crate(-3.0, 3.2, 1.2, 0.1);
sandbags(1.2, -11.5, 5, 3, 0.15); sandbags(2.8, -4.0, 3, 3, Math.PI / 2); sandbags(-1.5, -21, 4, 2, -0.1);
barrel(-2.3, -9.5); barrel(-2.9, -9.0, new THREE.MeshStandardMaterial({ color: 0x7a3a22, metalness: 0.3, roughness: 0.85 })); crate(-2.6, -16, 1, 0.2); crate(2.5, -18, 1.1, 0);
// gravats
const rubbleGeo = new THREE.DodecahedronGeometry(0.12, 0);
const rub = new THREE.InstancedMesh(rubbleGeo, new THREE.MeshStandardMaterial({ color: 0xa88f6c, roughness: 1 }), 260);
const dm = new THREE.Object3D(); for (let i = 0; i < 260; i++) { const side = rnd() < 0.5 ? -1 : 1; dm.position.set(side * rr(1.2, ALLEY - 0.1), 0.03, rr(-28, 5)); dm.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); const s = rr(0.3, 1.6); dm.scale.set(s, s * 0.6, s); dm.updateMatrix(); rub.setMatrixAt(i, dm.matrix); }
rub.castShadow = true; rub.receiveShadow = true; world.add(rub);
// touffes d'herbe sèche
for (let i = 0; i < 8; i++) { const side = rnd() < 0.5 ? -1 : 1; const g = new THREE.Group(); for (let k = 0; k < 9; k++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.03, rr(0.2, 0.4)), new THREE.MeshStandardMaterial({ color: 0x75694a, side: THREE.DoubleSide })); b.rotation.set(rr(-0.4, 0.4), rnd() * 3, rr(-0.4, 0.4)); b.position.y = 0.2; g.add(b); } g.position.set(side * (ALLEY - 0.2), 0, rr(-28, 4)); world.add(g); }


// =====================================================================
// v3 — EXTENSION DU MONDE : ZONE 1 SOUK (z 6→46) + ZONE 3 KASBAH (z -31→-82)
// =====================================================================
// --- textures supplémentaires ---
function reedTex() { // natte de roseau tressée, trouée
  const [c, g] = canvas(256); g.clearRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 8) for (let x = 0; x < 256; x += 16) { const o = ((y / 8) % 2) * 8; g.fillStyle = pick(['#a08458', '#8f7349', '#b09566', '#7d6440']); g.fillRect(x + o, y, 15, 7); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + o, y + 6, 15, 1); }
  for (let x = 0; x < 256; x += 32) { g.fillStyle = '#6a5434'; g.fillRect(x, 0, 3, 256); }
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 90; i++) { g.fillRect(rnd() * 256, rnd() * 256, rr(2, 7), rr(1, 4)); }
  for (let i = 0; i < 4; i++) { blob(g, rnd() * 256, rnd() * 256, rr(10, 26)); g.fill(); }
  g.globalCompositeOperation = 'source-over'; return c;
}
function clothTex(base = '#cdb88e') { // toile beige tachée et déchirée
  const [c, g] = canvas(512); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  noise(g, 512, 512, 9000, 0.18, ['#8a7650', '#e6d6b0', '#a08a60']);
  for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(90,70,40,${rr(0.05, 0.16)})`; blob(g, rnd() * 512, rnd() * 512, rr(20, 70)); g.fill(); }
  for (let y = 0; y < 512; y += 3) { g.fillStyle = 'rgba(0,0,0,0.035)'; g.fillRect(0, y, 512, 1); }
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 7; i++) { const x = rnd() * 512, y = rnd() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x + rr(-60, 60), y + rr(-60, 60)); g.closePath(); g.fill(); }
  for (let x = 0; x < 512; x += rr(6, 22)) { g.fillRect(x, 0, rr(2, 8), rr(4, 40)); g.fillRect(x, 512 - rr(4, 30), rr(2, 8), 40); }
  g.globalCompositeOperation = 'source-over'; return c;
}
function rustTex() {
  const [c, g] = canvas(256); g.fillStyle = '#6e3c22'; g.fillRect(0, 0, 256, 256);
  noise(g, 256, 256, 6000, 0.5, ['#8a4a26', '#4a2814', '#a0603a', '#3a2a20']);
  for (let i = 0; i < 10; i++) { g.fillStyle = pick(['rgba(60,80,100,.55)', 'rgba(40,50,60,.5)', 'rgba(150,90,50,.4)']); blob(g, rnd() * 256, rnd() * 256, rr(10, 40)); g.fill(); }
  for (let x = 0; x < 256; x += rr(4, 14)) { g.fillStyle = 'rgba(70,30,10,.35)'; g.fillRect(x, rr(0, 120), rr(1, 3), rr(40, 140)); }
  return c;
}
function weaveTex() {
  const [c, g] = canvas(128); g.fillStyle = '#8a6a3a'; g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 6) for (let x = 0; x < 128; x += 10) { g.fillStyle = pick(['#a5824c', '#b8935a', '#94713f']); g.fillRect(x + ((y / 6) % 2) * 5, y, 9, 5); }
  return c;
}
function dirtTex() {
  const [c, g] = canvas(512); g.fillStyle = '#b09c7e'; g.fillRect(0, 0, 512, 512);
  noise(g, 512, 512, 30000, 0.3, ['#9a8668', '#c9b796', '#857258', '#bba886']);
  for (let i = 0; i < 260; i++) { g.fillStyle = pick(['#a0927c', '#8d7f69', '#b2a48c']); g.globalAlpha = rr(0.4, 0.9); blob(g, rnd() * 512, rnd() * 512, rr(3, 9), 8); g.fill(); } g.globalAlpha = 1;
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${pick(['120,95,65', '215,195,160'])},${rr(0.05, 0.15)})`; blob(g, rnd() * 512, rnd() * 512, rr(15, 70)); g.fill(); }
  g.strokeStyle = 'rgba(110,88,60,.18)'; g.lineWidth = 9; for (const x of [150, 190, 330, 370]) { g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 30, 170, x - 30, 340, x + 10, 512); g.stroke(); }
  return c;
}
function stuccoBlue() { return plasterTex('#93a1ba', '#b2bdcf', '#b9a98e'); }
T.reed = tex(reedTex(), 1); T.cloth = tex(clothTex(), 1); T.cloth2 = tex(clothTex('#bda57a'), 1); T.rustT = tex(rustTex()); T.weave = tex(weaveTex(), 2); T.dirt = tex(dirtTex(), 6); { const c = stuccoBlue(); T.blue = tex(c); T.blueH = tex(c.h, 1, false); }
M.reed = new THREE.MeshStandardMaterial({ map: T.reed, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 });
M.cloth = new THREE.MeshStandardMaterial({ map: T.cloth, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 });
M.cloth2 = new THREE.MeshStandardMaterial({ map: T.cloth2, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 });
M.rustB = new THREE.MeshStandardMaterial({ map: T.rustT, bumpMap: T.rustT, bumpScale: 1, metalness: 0.45, roughness: 0.75 });
M.weave = new THREE.MeshStandardMaterial({ map: T.weave, roughness: 1 });
M.blue = new THREE.MeshStandardMaterial({ map: T.blue, bumpMap: T.blueH, bumpScale: 1.1, roughness: 0.95 });
M.dirt = new THREE.MeshStandardMaterial({ map: T.dirt, bumpMap: T.dirt, bumpScale: 2, roughness: 1 });
M.terra = new THREE.MeshStandardMaterial({ color: 0xa65a38, roughness: 0.85 });
M.brass = new THREE.MeshStandardMaterial({ color: 0xa8843c, metalness: 0.85, roughness: 0.35, emissive: 0x000000 });
M.glow = new THREE.MeshBasicMaterial({ color: 0xffd08a });
M.tan = new THREE.MeshStandardMaterial({ color: 0xbba57c, roughness: 0.7, metalness: 0.15 });
M.tire = new THREE.MeshStandardMaterial({ color: 0x1d1b19, roughness: 0.95 });
M.glass = new THREE.MeshStandardMaterial({ color: 0x1b2226, roughness: 0.15, metalness: 0.6 });
M.wire = new THREE.MeshStandardMaterial({ color: 0x8a8a84, metalness: 0.8, roughness: 0.4 });
M.rust = M.rustB; // bidons rouillés (ancien bleu uni)
const spiceCols = [0xc0451e, 0xd9a21b, 0x8a2a1a, 0xb86a2a, 0x6a7a2a, 0xe0c060, 0x9a3a20];
const spiceMats = spiceCols.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 1 }));
const shaftTex = (() => { const [c, g] = canvas(64, 256); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(0.3, 'rgba(255,240,200,1)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); const g2 = g.createLinearGradient(0, 0, 64, 0); return new THREE.CanvasTexture(c); })();
const shaftMat = new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: 0.11, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });

function lathe(pts, mat, x, y, z, seg = 16, o = {}) { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg), mat); m.position.set(x, y, z); return add(m, o); }
function jar(x, z, s = 1) { lathe([[0, 0], [0.16, 0], [0.26, 0.15], [0.3, 0.38], [0.24, 0.62], [0.12, 0.74], [0.1, 0.82], [0.14, 0.86], [0.13, 0.88]].map(p => [p[0] * s, p[1] * s]), M.terra, x, 0, z, 18, { collide: s > 1.2 }); }
function basket(x, z, r = 0.32, h = 0.5) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.8, h, 18, 1, true), M.weave); m.position.set(x, h / 2, z); add(m); const b = new THREE.Mesh(new THREE.CircleGeometry(r * 0.95, 14), M.burlap); b.rotation.x = -Math.PI / 2; b.position.set(x, h * 0.8, z); add(b, { shadow: false }); }
function lantern(x, y, z, light = false) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.09, 0.02], [0.14, 0.12], [0.14, 0.3], [0.1, 0.38], [0.04, 0.48], [0.01, 0.55]].map(p => new THREE.Vector2(p[0], p[1])), 8), M.brass); g.add(body);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), M.glow); core.position.y = 0.2; g.add(core);
  const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.6), M.metal); ch.position.y = 0.85; g.add(ch);
  g.position.set(x, y - 0.6, z); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); world.add(g);
  if (light) { const l = new THREE.PointLight(0xffb060, 2.5, 5, 2); l.position.set(x, y - 0.4, z); world.add(l); }
}
function spiceSack(x, z, col) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.45, 12, 1, true), M.burlap); s.position.set(x, 0.225, z); add(s); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 5, 12), M.burlap); rim.rotation.x = Math.PI / 2; rim.position.set(x, 0.45, z); add(rim, { hit: false }); const cone = new THREE.Mesh(new THREE.ConeGeometry(0.23, 0.22, 14), spiceMats[col % spiceMats.length]); cone.position.set(x, 0.53, z); add(cone, { hit: false }); }
function stall(side, z, len = 3.2) {
  const xi = side * (ALLEY - 1.55), xo = side * (ALLEY - 0.1), xc = side * (ALLEY - 0.85);
  for (const dz of [-len / 2, len / 2]) for (const x of [xi, xo]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.0, 6), M.darkwood); p.position.set(x, 1.5, z + dz); add(p); }
  box(0.12, 0.12, len + 0.3, M.darkwood, xi, 2.95, z); box(1.5, 0.12, 0.12, M.darkwood, (xi + xo) / 2, 2.95, z - len / 2); box(1.5, 0.12, 0.12, M.darkwood, (xi + xo) / 2, 2.95, z + len / 2);
  box(1.25, 0.85, len, M.wood, xc, 0.43, z, { collide: true });
  // étalage : cônes d'épices sur plateaux
  for (let i = 0; i < Math.floor(len / 0.5); i++) { const zz = z - len / 2 + 0.3 + i * 0.5; const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.08, 12), M.burlap); tray.position.set(xi + side * 0.35, 0.9, zz); add(tray, { hit: false }); const c = new THREE.Mesh(new THREE.ConeGeometry(0.19, rr(0.18, 0.3), 12), spiceMats[(i + (z | 0)) % spiceMats.length]); c.position.set(xi + side * 0.35, 1.04, zz); add(c, { hit: false }); }
  // auvent de toile incliné
  const cv = new THREE.Mesh(new THREE.PlaneGeometry(2.0, len + 0.6, 4, 4), pick([M.cloth, M.cloth2, M.awning])); const pos = cv.geometry.attributes.position; for (let k = 0; k < pos.count; k++) pos.setZ(k, Math.sin(pos.getX(k) * 2) * 0.06);
  cv.position.set(side * (ALLEY - 1.1), 3.15, z); cv.rotation.set(-Math.PI / 2, 0, 0); cv.rotateY(side * 0.32); add(cv, { hit: false });
  // sacs au sol + tapis + lanternes
  for (let i = 0; i < 3; i++) spiceSack(xi - side * 0.32, z - len / 2 + 0.45 + i * 1.05 + rr(-0.1, 0.1), i + (z | 0));
  rug(side, xo + side * 0.06, 1.9, z + rr(-0.5, 0.5), (z | 0) & 3);
  lantern(xi + side * 0.15, 2.85, z - len / 4, rnd() < 0.35); if (rnd() < 0.6) lantern(xi + side * 0.15, 2.75, z + len / 4);
  // fruits secs suspendus
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), spiceMats[(i + 2) % 7]); b.scale.y = 1.6; b.position.set(xi + side * 0.1, 2.3 - i * 0.15, z + len / 2 - 0.3 - i * 0.1); add(b, { hit: false }); }
}
// --- ZONE 1 : SOUK ---
{
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2 * ALLEY + 1, 42), M.ground); sg.rotation.x = -Math.PI / 2; sg.position.set(0, 0.001, 27); add(sg, { shadow: false, hit: true });
  house(-1, 46, 38, 7.5, { band: 'B', mat: M.blue }); house(-1, 38, 29, 8, { mat: M.plaster, band: 'B' }); house(-1, 29, 20, 7, { mat: M.blue }); house(-1, 20, 13, 8.5, { mat: M.plaster2, band: 'T' }); house(-1, 13, 6, 7.5, { mat: M.blue, roofAntenna: true });
  house(1, 46, 37, 8, { mat: M.plaster2 }); house(1, 37, 28, 7.5, { mat: M.blue, band: 'B' }); house(1, 28, 19, 8.5, { mat: M.plaster, roofAntenna: true }); house(1, 19, 12, 7.5, { mat: M.blue }); house(1, 12, 6, 9, { mat: M.plasterL });
  box(2 * ALLEY + 2, 9, 1.2, M.plaster, 0, 4.5, 47, { uv: 4, collide: true });
  for (const [s, z, l] of [[-1, 41, 3.4], [-1, 34.5, 3.2], [-1, 25, 3.6], [-1, 17, 3.0], [1, 42.5, 3.0], [1, 33, 3.4], [1, 23, 3.2], [1, 15.5, 3.0], [-1, 9.5, 2.6]]) stall(s, z, l);
  // toiture : nattes de roseau + toiles déchirées, avec des trouées (rais de lumière)
  const cover = [[44, 'reed', 4.2], [39.5, 'cloth', 3.4], [35, 'reed', 4.0], [30.2, 'cloth2', 3.0], [26, 'reed', 4.6], [21, 'cloth', 3.2], [16.5, 'reed', 4.4], [12, 'cloth2', 3.6], [8, 'reed', 3.2]];
  for (const [z, k, w] of cover) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(2 * ALLEY + 0.6, w, 8, 4), M[k]); const pos = p.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, -Math.cos(pos.getX(i) / ALLEY * 1.4) * (k === 'reed' ? 0.12 : 0.45) + rr(-0.04, 0.04));
    p.rotation.x = -Math.PI / 2 + rr(-0.06, 0.06); p.rotation.z = rr(-0.05, 0.05); p.position.set(rr(-0.2, 0.2), k === 'reed' ? 6.4 : 5.6, z); add(p, { hit: false });
    for (let x = -ALLEY; x <= ALLEY; x += ALLEY) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2 * ALLEY + 0.6, 6), M.darkwood); }
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2 * ALLEY + 0.4, 6), M.darkwood); beam.rotation.z = Math.PI / 2; beam.position.set(0, 6.3, z - w / 2); add(beam, { hit: false });
  }
  // rais de lumière obliques (passent dans les trouées)
  for (const z of [41.8, 37.2, 32.6, 28.1, 23.5, 18.7, 14.2, 10]) for (let i = 0; i < 2; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(rr(0.5, 1.3), 7.5), shaftMat); s.position.set(rr(-1.6, 1.6), 3.2, z + rr(-0.4, 0.4)); s.rotation.set(0, rr(-0.3, 0.3), -0.18); world.add(s); const s2 = s.clone(); s2.rotation.y += Math.PI / 2; world.add(s2); }
  // jarres, paniers, compteur électrique, câbles
  jar(2.9, 30.5, 1.4); jar(3.1, 29.6, 1.1); jar(-3.0, 22.6, 1.2); jar(2.8, 20.8, 1.0); jar(-2.9, 12.0, 1.3);
  basket(2.5, 31.4); basket(2.95, 32.1, 0.36, 0.6); basket(-2.7, 21.7, 0.3, 0.45); basket(2.6, 19.9); basket(-2.6, 30.6, 0.34, 0.55);
  box(0.16, 0.5, 0.36, new THREE.MeshStandardMaterial({ color: 0xc8c4b8, roughness: 0.5 }), ALLEY - 0.08, 2.4, 36.4);
  catenary(new THREE.Vector3(-ALLEY, 5.2, 44), new THREE.Vector3(ALLEY, 5.4, 30), 0.7, 0.014); catenary(new THREE.Vector3(ALLEY, 4.6, 40), new THREE.Vector3(ALLEY, 4.4, 26), 0.4, 0.012); catenary(new THREE.Vector3(-ALLEY, 5.0, 24), new THREE.Vector3(ALLEY, 5.3, 12), 0.8, 0.014);
  // couverture de combat : sacs de sable + caisses
  sandbags(0.9, 27.2, 4, 3, 0.05); sandbags(-1.2, 24.4, 4, 3, -0.08); crate(-2.0, 26.8, 0.9, 0.2); crate(1.8, 13.5, 0.9, 0.1); crate(-0.6, 15.5, 0.8, -0.3); sandbags(0.6, 11.2, 3, 2, 0);
  barrel(2.4, 10.2); barrel(-2.3, 18.6);
  // gravats & cartons dans le souk
  const r2 = new THREE.InstancedMesh(rubbleGeo, new THREE.MeshStandardMaterial({ color: 0x9c8466, roughness: 1 }), 160); for (let i = 0; i < 160; i++) { dm.position.set(rr(-ALLEY + 0.3, ALLEY - 0.3), 0.02, rr(7, 45)); dm.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); const s = rr(0.2, 1.1); dm.scale.set(s, s * 0.5, s); dm.updateMatrix(); r2.setMatrixAt(i, dm.matrix); } r2.receiveShadow = true; world.add(r2);
  for (let i = 0; i < 10; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(rr(0.3, 0.7), rr(0.2, 0.5)), new THREE.MeshStandardMaterial({ color: pick([0xb09060, 0x9a7a50, 0xd8d0c0]), roughness: 1 })); p.rotation.set(-Math.PI / 2, 0, rnd() * 3); p.position.set(rr(-2, 2), 0.012, rr(8, 40)); add(p, { shadow: false, hit: false }); }
}
// --- v10 : encombrement de la ruelle (sacs de grain, jarres, paniers, sacs de sable) ---
{
  const sackM = new THREE.MeshStandardMaterial({ map: T.burlap, color: 0xb8a888, bumpMap: T.burlap, bumpScale: 1.5, roughness: 1 });
  const grainM = new THREE.MeshStandardMaterial({ color: 0xb09868, roughness: 1 });
  const sack = (x, z, s = 1) => { lathe([[0, 0], [0.2, 0.01], [0.27, 0.12], [0.28, 0.3], [0.25, 0.42], [0.22, 0.48], [0.24, 0.52]].map(p => [p[0] * s, p[1] * s]), sackM, x, 0, z, 12); const t = new THREE.Mesh(new THREE.CircleGeometry(0.22 * s, 12), grainM); t.rotation.x = -Math.PI / 2; t.position.set(x, 0.47 * s, z); add(t, { shadow: false }); };
  const W = ALLEY - 0.45;
  for (const [sd, z, k] of [[-1, 1.5, 's'], [-1, 0.9, 's'], [-1, 0.2, 'b'], [-1, -5.5, 'j'], [-1, -6.1, 's'], [-1, -12.5, 'b'], [-1, -13.1, 'j'], [-1, -17.8, 's'], [-1, -18.4, 's'],
    [1, 0.8, 'j'], [1, 0.1, 'j'], [1, -1.0, 'b'], [1, -13.8, 's'], [1, -14.4, 's'], [1, -15.0, 'b'], [1, -21.5, 'j'], [1, -22.2, 's']]) {
    const x = sd * W + rr(-0.08, 0.08), s = rr(0.85, 1.15);
    if (k === 's') sack(x, z, s); else if (k === 'j') jar(x, z, s * 0.9); else basket(x, z, 0.3 * s, 0.45 * s);
  }
  sandbags(-2.5, -6.8, 3, 2, Math.PI / 2 + 0.1);
}
// --- ZONE 3 : PLACE ET PORTE DE LA KASBAH ---
const PLAZA = { x: 21, z0: -31.8, z1: -79.5 };
{
  const pg = new THREE.Mesh(new THREE.PlaneGeometry(48, 56), M.dirt); pg.rotation.x = -Math.PI / 2; pg.position.set(0, 0.003, -57); add(pg, { shadow: false });
  // façade de sortie de la ruelle (côté joueur) + immeubles latéraux
  const bld = (x, z, w, d, h, mat) => { box(w, h, d, mat, x, h / 2, z, { uv: 4, collide: true }); footprints.push({ x, z, w, d }); box(w + 0.3, 0.25, d + 0.3, mat, x, h, z, { uv: 4 }); };
  bld(-13.3, -34.5, 17.4, 5, 8, M.plaster); bld(13.3, -34.5, 17.4, 5, 9, M.plaster2);
  bld(-25, -45, 6, 18, 8.5, M.plaster2); bld(-25, -63, 6, 18, 7.5, M.plaster); bld(25, -46, 6, 20, 9, M.plasterL); bld(25, -66, 6, 20, 8, M.plaster2);
  windowAt(1, -22, 4.5, -41, 1, 1.3, 'grille'); windowAt(1, -22, 4.5, -50, 1, 1.3, 'shutter'); windowAt(-1, 22, 5, -44, 1, 1.4, 'grille'); windowAt(-1, 22, 5, -58, 1, 1.4, 'hole');
  awning(-1, -52, 3.2, 3, M.canvas); antenna(-24, 8.5, -44); antenna(25, 9, -60);
  // rempart crénelé
  const RZ = -81.5;
  for (const [x0, x1] of [[-26, -7.5], [7.5, 26]]) { const w = x1 - x0; box(w, 9, 2.2, M.plaster, (x0 + x1) / 2, 4.5, RZ, { uv: 5, collide: true }); for (let x = x0 + 0.6; x < x1 - 0.3; x += 1.7) { box(0.85, 1.1, 0.7, M.plaster2, x, 9.5, RZ + 0.75, { uv: 3 }); const k = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.4, 4), M.plaster2); k.rotation.y = Math.PI / 4; k.position.set(x, 10.25, RZ + 0.75); add(k, { hit: false }); } }
  footprints.push({ x: 0, z: RZ, w: 52, d: 2.2 });
  // tours avec meurtrières et couronnement en gradins
  for (const sx of [-1, 1]) {
    const tx = sx * 5.6; box(4.4, 13, 4.4, M.plaster2, tx, 6.5, RZ, { uv: 5, collide: true }); box(4.9, 0.4, 4.9, M.plaster, tx, 11.2, RZ, { uv: 4 }); box(4.6, 0.3, 4.6, M.plaster, tx, 12.1, RZ, { uv: 4 });
    for (let i = 0; i < 4; i++) { box(0.6, 1.0, 0.5, M.plaster2, tx - 1.65 + i * 1.1, 13.5, RZ + 1.95, { uv: 3 }); }
    box(0.7, 1.3, 0.6, M.plaster2, tx, 14.6, RZ + 1.95, { uv: 3 });
    for (const yy of [5, 8.4]) box(0.25, 0.9, 0.2, M.hole, tx + rr(-0.8, 0.8), yy, RZ + 2.2, { shadow: false });
    box(0.9, 1.1, 0.2, M.hole, tx, 9.5, RZ + 2.21, { shadow: false });
    for (let i = 0; i < 5; i++) box(0.12, 0.12, 0.6, M.darkwood, tx - 1.6 + i * 0.8, 10.6, RZ + 2.4, { hit: false });
  }
  // porte monumentale en arc outrepassé
  {
    const sh = new THREE.Shape(); sh.moveTo(-3.4, 0); sh.lineTo(-3.4, 10); sh.lineTo(3.4, 10); sh.lineTo(3.4, 0); sh.lineTo(-3.4, 0); sh.holes.push(horseshoeShape(3.4, 6.2, 1.7));
    const t = T.plaster2.clone(); t.repeat.set(0.22, 0.22); t.needsUpdate = true;
    const gm = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 2.6, bevelEnabled: false }), new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 1.5, roughness: 0.95 })); gm.position.set(0, 0, RZ - 1.3); add(gm);
    // cadre rectangulaire en relief + arcs décorés
    const fr = new THREE.Shape(); fr.moveTo(-2.7, 0); fr.lineTo(-2.7, 8.4); fr.lineTo(2.7, 8.4); fr.lineTo(2.7, 0); fr.lineTo(2.4, 0); fr.lineTo(2.4, 8.1); fr.lineTo(-2.4, 8.1); fr.lineTo(-2.4, 0);
    const fm = new THREE.Mesh(new THREE.ExtrudeGeometry(fr, { depth: 0.18, bevelEnabled: false }), M.plasterL); fm.position.set(0, 0, RZ + 1.3); add(fm, { hit: false });
    for (const [r, tt, n] of [[2.05, 0.13, 26], [2.4, 0.08, 0]]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, tt, 6, 40, Math.PI * 1.22), M.plasterL); ring.position.set(0, 4.5, RZ + 1.32); ring.rotation.z = -Math.PI * 0.11; add(ring, { hit: false });
      for (let i = 0; i < n; i++) { const a = Math.PI * (-0.11 + i * 1.22 / (n - 1)); const k = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), M.plasterL); k.scale.z = 0.5; k.position.set(Math.cos(a) * (r - 0.2), 4.5 + Math.sin(a) * (r - 0.2), RZ + 1.34); add(k, { hit: false }); } }
    for (let i = 0; i < 9; i++) box(0.36, 0.36, 0.14, M.plasterL, -2.0 + i * 0.5, 7.4, RZ + 1.4, { hit: false, shadow: false });
    // passage sombre + rue visible au-delà
    box(3.2, 0.05, 3, M.dirt, 0, 0.01, RZ - 2.6, { hit: false, shadow: false });
    box(4, 6, 6, M.plaster, -4.5, 3, RZ - 8, { uv: 4 }); box(4, 7, 6, M.plaster2, 4.6, 3.5, RZ - 9, { uv: 4 }); box(8, 8, 2, M.plasterL, 0, 4, RZ - 14, { uv: 4 });
  }
  // échafaudage en bois (droite)
  { const x0 = 14, z0 = -73; for (let i = 0; i < 3; i++) for (const dz of [0, 2.2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 8.5, 6), M.darkwood); p.position.set(x0 + i * 2.2, 4.25, z0 - dz); add(p); }
    for (const y of [2.6, 5.2, 7.8]) { box(4.8, 0.08, 2.5, M.wood, x0 + 2.2, y, z0 - 1.1, { collide: false }); box(4.6, 0.08, 0.08, M.darkwood, x0 + 2.2, y + 1, z0 + 0.05, { hit: false }); }
    for (let i = 0; i < 2; i++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.4, 5), M.darkwood); d.position.set(x0 + 1.1 + i * 2.2, 3.9, z0 + 0.05); d.rotation.z = 0.85 * (i ? -1 : 1); add(d, { hit: false }); } }
  // Humvee avec mitrailleuse sur tourelle
  { const g = new THREE.Group(), P = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; g.add(m); solid.push(m); return m; };
    P(new THREE.BoxGeometry(4.7, 0.7, 2.2), M.tan, 0, 0.95, 0); P(new THREE.BoxGeometry(1.5, 0.45, 2.1), M.tan, 1.65, 1.45, 0, 0, 0, -0.12); P(new THREE.BoxGeometry(2.3, 0.85, 2.1), M.tan, -0.4, 1.72, 0); P(new THREE.BoxGeometry(1.4, 0.6, 2.15), M.tan, -1.85, 1.6, 0);
    P(new THREE.BoxGeometry(0.06, 0.55, 1.9), M.glass, 0.78, 1.86, 0, 0, 0, -0.25); for (const s of [-1, 1]) for (const x of [-0.95, 0.2]) P(new THREE.BoxGeometry(0.75, 0.42, 0.04), M.glass, x, 1.9, s * 1.06);
    for (const [x, s] of [[1.45, -1], [1.45, 1], [-1.6, -1], [-1.6, 1]]) { const w = P(new THREE.CylinderGeometry(0.52, 0.52, 0.42, 18), M.tire, x, 0.52, s * 0.95, Math.PI / 2); const h = P(new THREE.CylinderGeometry(0.25, 0.25, 0.44, 8), M.tan, x, 0.52, s * 0.95, Math.PI / 2); }
    P(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 16), M.tire, -2.5, 1.3, 0, 0, 0, Math.PI / 2);
    P(new THREE.CylinderGeometry(0.5, 0.55, 0.3, 14), M.tan, -0.5, 2.3, 0); P(new THREE.BoxGeometry(0.1, 0.55, 0.9), M.tan, -0.1, 2.6, 0);
    P(new THREE.BoxGeometry(0.9, 0.16, 0.16), M.gun, 0.2, 2.75, 0); P(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8), M.gun, 1.1, 2.78, 0, 0, 0, Math.PI / 2); P(new THREE.BoxGeometry(0.2, 0.2, 0.2), M.gun, -0.3, 2.7, 0.15);
    P(new THREE.CylinderGeometry(0.012, 0.012, 3, 4), M.metal, -2.2, 3.4, 0.9, 0, 0, 0.12); P(new THREE.BoxGeometry(0.15, 0.25, 2.2), M.gun, 2.35, 0.85, 0);
    g.position.set(-8.5, 0, -61.5); g.rotation.y = 0.35; world.add(g); g.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(g); bb.expandByScalar(-0.3); colliders.push(bb); }
  // barbelés en spirale (instanciés) + chevaux de frise
  { const coil = new THREE.TorusGeometry(0.42, 0.01, 3, 22), N = 150, im = new THREE.InstancedMesh(coil, M.wire, N); let k = 0;
    const line = (x0, z0, x1, z1, n) => { for (let i = 0; i < n && k < N; i++, k++) { const t = i / n; dm.position.set(x0 + (x1 - x0) * t, 0.42, z0 + (z1 - z0) * t); dm.rotation.set(0, Math.atan2(x1 - x0, z1 - z0), rr(-0.2, 0.2)); dm.scale.set(1, rr(0.9, 1.1), 1); dm.updateMatrix(); im.setMatrixAt(k, dm.matrix); } };
    line(-20, -57, -10.5, -55, 48); line(-6, -66, -2, -70, 18); line(4, -70, 12, -67, 32); line(10, -55, 19, -57, 36); im.count = k; im.castShadow = true; world.add(im); }
  function frise(x, z, ry) { const g = new THREE.Group(); const log = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3, 6), M.darkwood); log.rotation.z = Math.PI / 2; log.position.y = 0.6; g.add(log); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.7, 5), M.wood); st.position.set(-1.2 + i * 0.8, 0.6, 0); st.rotation.x = s * 0.8; g.add(st); } g.position.set(x, 0, z); g.rotation.y = ry; g.traverse(o => { if (o.isMesh) { o.castShadow = true; solid.push(o); } }); world.add(g); }
  frise(-13.5, -53.5, 0.2); frise(-4, -72, -0.4); frise(15, -63, 0.6);
  // positions défensives : sacs de sable, caisses, bidons, gravats
  sandbags(-3.5, -50.5, 6, 3, 0.05); sandbags(3.6, -50.2, 5, 3, -0.06); sandbags(-11, -51.5, 4, 3, 0.3); sandbags(16, -76.5, 5, 3, -0.1); sandbags(-17, -76, 4, 2, 0.2);
  crate(18.5, -60, 1.3, 0.1); crate(18.5, -60, 1.1, -0.1, 1.1); crate(-19.5, -47, 1.2, 0.3); crate(7.5, -66, 1, 0.2); crate(-6.5, -74, 1, 0.5);
  barrel(-18.6, -58.5); barrel(-18, -59.2); barrel(19, -48);
  const r3 = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.22, 0.3), M.plaster2, 140); for (let i = 0; i < 140; i++) { const cl = rnd() < 0.55; dm.position.set(cl ? rr(12, 21) : rr(-20, 20), 0.08, cl ? rr(-58, -72) : rr(-38, -79)); dm.rotation.set(rr(-0.4, 0.4), rnd() * 3, rr(-0.4, 0.4)); const s = rr(0.5, 2.2); dm.scale.set(s, s, s); dm.updateMatrix(); r3.setMatrixAt(i, dm.matrix); } r3.castShadow = r3.receiveShadow = true; world.add(r3);
  // câbles et poteau électrique
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 10, 8), M.darkwood); pole.position.set(9.5, 5, -78); add(pole);
  catenary(new THREE.Vector3(9.5, 9.6, -78), new THREE.Vector3(22, 8.5, -38), 1.5); catenary(new THREE.Vector3(9.5, 9.2, -78), new THREE.Vector3(-3, 9, -79.8), 1.0); catenary(new THREE.Vector3(-22, 7.5, -42), new THREE.Vector3(-7.5, 8, -80), 1.4, 0.015);
}

// ---------- personnages (v7 : soldats articulés détaillés) ----------
let SM = null;
function soldierMats() {
  if (SM) return SM;
  const mc = multicamTex(), cm = (col = 0xffffff, r = 0.95) => new THREE.MeshStandardMaterial({ map: mc.map, normalMap: mc.normal, color: col, roughness: r });
  const [c, g] = canvas(256); g.fillStyle = '#8f8462'; g.fillRect(0, 0, 256, 256); // nylon coyote : trame + MOLLE
  noise(g, 256, 256, 6000, 0.25, ['#6e6447', '#a69a74']); g.strokeStyle = 'rgba(50,42,28,.55)'; g.lineWidth = 2; for (let y = 8; y < 256; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  g.strokeStyle = 'rgba(40,32,20,.5)'; g.lineWidth = 1; for (let x = 0; x < 256; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  const nylon = tex(c, 1);
  const [c2, g2] = canvas(256); g2.fillStyle = '#2e2a24'; g2.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { g2.fillStyle = pick(['#3d362c', '#25221d', '#4a4236', '#1c1a17']); g2.globalAlpha = .8; blob(g2, rnd() * 256, rnd() * 256, rr(10, 40)); g2.fill(); } g2.globalAlpha = 1; noise(g2, 256, 256, 5000, .3, ['#111', '#5a5040']);
  const ins = tex(c2, 1);
  SM = { camo: cm(), camoD: cm(0xd8d2c0), vest: new THREE.MeshStandardMaterial({ map: nylon, roughness: 0.95 }), vestD: new THREE.MeshStandardMaterial({ map: nylon, color: 0xb8ad90, roughness: 0.95 }),
    helmet: new THREE.MeshStandardMaterial({ map: mc.map, color: 0xd8cca8, roughness: 0.75 }), skin: new THREE.MeshStandardMaterial({ color: 0xa87458, roughness: 0.65 }),
    glove: new THREE.MeshStandardMaterial({ color: 0x7b6844, roughness: 0.9 }), boot: new THREE.MeshStandardMaterial({ color: 0x8a7350, roughness: 0.85 }), sole: new THREE.MeshStandardMaterial({ color: 0x2a2520, roughness: 0.9 }),
    black: new THREE.MeshStandardMaterial({ color: 0x1b1b1a, roughness: 0.55, metalness: 0.3 }), glass: new THREE.MeshStandardMaterial({ color: 0x101214, roughness: 0.15, metalness: 0.6 }),
    ins: new THREE.MeshStandardMaterial({ map: ins, roughness: 1 }), wrap: new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 1 }), wood: M.wood };
  return SM;
}
function soldier(enemy = false) {
  const S = soldierMats(), g = new THREE.Group();
  const cloth = enemy ? S.ins : S.camo, all = [];
  const P = (geo, mat, parent, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz); parent.add(m); return m; };
  const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10), bxg = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const rbox = (w, h, d, mat, parent, x, y, z, rx = 0) => { const m = slab(w, h, d, mat, parent); m.position.set(x, y, z); m.rotation.x = rx; return m; }; // boîte aux coins arrondis
  // --- jambes : hanche -> genou -> pied (groupes articulés)
  const leg = (sx) => {
    const hip = new THREE.Group(); hip.position.set(sx * 0.11, 0.93, 0); g.add(hip);
    P(cap(0.088, 0.3), cloth, hip, 0, -0.21, 0, 0, 0, 0, 1.05, 1, 1.1);                                  // cuisse
    P(bxg(0.07, 0.1, 0.05), enemy ? S.ins : S.vestD, hip, sx * 0.075, -0.22, -0.01);                          // poche cargo
    const knee = new THREE.Group(); knee.position.set(0, -0.44, 0); hip.add(knee);
    if (!enemy) P(new THREE.SphereGeometry(0.075, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), S.black, knee, 0, 0, -0.045, -Math.PI / 2, 0, 0, 1, 0.5, 1); // genouillère
    P(cap(0.072, 0.3), cloth, knee, 0, -0.2, 0.005);                                                     // tibia
    P(cap(0.065, 0.1), S.boot, knee, 0, -0.38, 0);                                                        // tige de botte
    rbox(0.11, 0.25, 0.09, S.boot, knee, 0, -0.44, -0.06, -Math.PI / 2).geometry.computeVertexNormals();
    P(bxg(0.115, 0.025, 0.27), S.sole, knee, 0, -0.48, -0.06);
    return { hip, knee };
  };
  const L = leg(-1), R = leg(1);
  // --- bassin, ceinture
  P(cap(0.15, 0.12), cloth, g, 0, 0.97, 0, 0, 0, Math.PI / 2, 1, 1, 0.75);
  P(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 16), enemy ? S.wrap : S.vest, g, 0, 1.02, 0, 0, 0, 0, 1, 1, 0.72);
  for (const sx of [-1, 1]) P(bxg(0.08, 0.1, 0.06), enemy ? S.wrap : S.vestD, g, sx * 0.17, 0.97, 0.02, 0, sx * 0.5, 0);
  // --- torse (légère inclinaison de tireur)
  const torso = new THREE.Group(); torso.position.set(0, 1.05, 0); torso.rotation.x = 0.12; g.add(torso);
  P(cap(0.16, 0.22), cloth, torso, 0, 0.24, 0, 0, 0, 0, 1.15, 1, 0.8);
  if (!enemy) {
    rbox(0.36, 0.34, 0.07, S.vest, torso, 0, 0.27, -0.13);                     // plaque avant
    rbox(0.36, 0.36, 0.07, S.vest, torso, 0, 0.28, 0.13);                      // plaque arrière
    for (const sx of [-1, 1]) P(bxg(0.06, 0.22, 0.22), S.vest, torso, sx * 0.19, 0.2, 0);   // cummerbund
    for (let i = -1; i <= 1; i++) { rbox(0.095, 0.15, 0.06, S.vestD, torso, i * 0.105, 0.17, -0.185); P(bxg(0.098, 0.03, 0.064), S.vest, torso, i * 0.105, 0.245, -0.188); } // porte-chargeurs + rabats
    rbox(0.2, 0.09, 0.05, S.vestD, torso, 0, 0.36, -0.18);                     // pochette admin
    rbox(0.26, 0.3, 0.1, S.vestD, torso, 0, 0.3, 0.22);                         // sac hydratation
    P(cap(0.03, 0.18), S.black, torso, 0.1, 0.52, 0.24);                        // antenne radio (base)
    P(new THREE.CylinderGeometry(0.004, 0.004, 0.45), S.black, torso, 0.1, 0.78, 0.25, -0.15);
    for (const sx of [-1, 1]) P(bxg(0.05, 0.03, 0.3), S.vest, torso, sx * 0.12, 0.46, 0);  // bretelles
  } else {
    P(bxg(0.34, 0.16, 0.08), S.wrap, torso, 0, 0.18, -0.14);                  // chest rig
    for (let i = -1; i <= 1; i++) P(bxg(0.09, 0.12, 0.05), S.wrap, torso, i * 0.1, 0.17, -0.19);
  }
  // --- tête, cou
  const head = new THREE.Group(); head.position.set(0, 1.58, -0.03); g.add(head);
  P(cap(0.055, 0.06), S.skin, g, 0, 1.5, -0.01);
  P(new THREE.SphereGeometry(0.1, 16, 12), S.skin, head, 0, 0.02, 0, 0, 0, 0, 0.92, 1.08, 1);
  P(bxg(0.17, 0.035, 0.04), S.glass, head, 0, 0.04, -0.085);                  // lunettes balistiques
  if (!enemy) {
    const h = P(new THREE.SphereGeometry(0.125, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), S.helmet, head, 0, 0.045, 0.005, 0, 0, 0, 1, 0.92, 1.1);
    P(new THREE.TorusGeometry(0.124, 0.008, 4, 24, Math.PI * 1.25), S.helmet, head, 0, 0.045, 0.01, Math.PI / 2, 0, Math.PI * 0.375, 1, 1.1, 1); // rebord
    for (const sx of [-1, 1]) { P(bxg(0.015, 0.03, 0.13), S.black, head, sx * 0.118, 0.07, 0.01); P(new THREE.CylinderGeometry(0.045, 0.045, 0.035, 14), S.black, head, sx * 0.105, -0.01, 0.01, 0, 0, Math.PI / 2); } // rails + casque antibruit
    P(new THREE.TorusGeometry(0.11, 0.008, 4, 16, Math.PI), S.black, head, 0, 0.02, 0.01, 0, Math.PI / 2, 0); // arceau
    P(bxg(0.05, 0.04, 0.02), S.black, head, 0, 0.1, -0.12);                    // support NVG
    P(bxg(0.08, 0.05, 0.04), S.vestD, head, 0, 0.1, 0.11);                     // contrepoids
  } else {
    P(new THREE.SphereGeometry(0.112, 14, 10), S.wrap, head, 0, 0.05, 0.005, 0, 0, 0, 1, 0.9, 1.05); // chèche
    P(new THREE.TorusGeometry(0.1, 0.03, 6, 16), S.wrap, head, 0, -0.04, 0, Math.PI / 2 + 0.2, 0, 0); // pan autour du visage
    P(cap(0.04, 0.16), S.wrap, head, 0.03, -0.03, 0.12, 0.7);
  }
  // --- arme (fusil d'assaut, tenue épaule droite)
  const gun = new THREE.Group(); gun.position.set(0.09, 1.43, -0.2); g.add(gun);
  const gm = M.gun, gp = (w, h, d, x, y, z, mat = gm, rx = 0) => P(bxg(w, h, d), mat, gun, x, y, z, rx);
  gp(0.05, 0.075, 0.3, 0, 0, -0.08);                       // carcasse
  gp(0.055, 0.06, 0.28, 0, 0.005, -0.36);                  // garde-main
  gp(0.012, 0.01, 0.6, 0, 0.045, -0.2);                    // rail haut
  P(new THREE.CylinderGeometry(0.009, 0.009, 0.22, 8), gm, gun, 0, 0.005, -0.6, Math.PI / 2);   // canon
  P(new THREE.CylinderGeometry(0.016, 0.016, 0.07, 8), gm, gun, 0, 0.005, -0.72, Math.PI / 2);  // cache-flamme
  gp(0.035, 0.13, 0.07, 0, -0.09, -0.12, enemy ? S.wood : gm, enemy ? 0.35 : 0.25);   // chargeur
  gp(0.03, 0.09, 0.04, 0, -0.07, 0.02, gm, -0.35);       // poignée
  gp(0.04, 0.07, 0.22, 0, -0.015, 0.17, enemy ? S.wood : gm); // crosse
  if (!enemy) { P(new THREE.CylinderGeometry(0.02, 0.022, 0.13, 12), S.black, gun, 0, 0.08, -0.1, Math.PI / 2); gp(0.02, 0.03, 0.04, 0, 0.06, -0.12); } // optique
  // --- bras (IK à 2 segments : épaule -> coude -> main posée sur l'arme)
  const arm = (sh, hand, pole) => {
    const a = sh, c = hand, d = c.clone().sub(a), dist = Math.min(d.length(), 0.58), l = 0.3;
    const mid = a.clone().addScaledVector(d.clone().normalize(), dist / 2), off = Math.sqrt(Math.max(0, l * l - (dist / 2) ** 2));
    const n = pole.clone().sub(d.clone().normalize().multiplyScalar(pole.dot(d.clone().normalize()))).normalize(), e = mid.addScaledVector(n, off);
    seg(a, e, 0.058, cloth, g); seg(e, c, 0.048, cloth, g);
    P(new THREE.SphereGeometry(0.075, 10, 8), enemy ? cloth : S.vest, g, a.x, a.y, a.z, 0, 0, 0, 1, 0.8, 1); // épaule
    P(new THREE.SphereGeometry(0.045, 10, 8), enemy ? S.skin : S.glove, g, c.x, c.y, c.z, 0, 0, 0, 0.9, 1.1, 1.3); // main
  };
  arm(V3(0.2, 1.44, 0.02), V3(0.09, 1.36, -0.24), V3(0.6, -1, 0.3));
  arm(V3(-0.2, 1.44, 0.02), V3(0.08, 1.4, -0.48), V3(-1, -0.8, 0));
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData = { legL: L.hip, legR: R.hip, kneeL: L.knee, kneeR: R.knee, torso, gun, hp: 100, enemy, dead: false };
  return g;
}
const allies = [], enemies = [];
function spawnAlly(x, z, ry = 0) { const s = soldier(false); s.position.set(x, 0, z); s.rotation.y = ry; scene.add(s); allies.push(s); return s; }
function spawnEnemy(x, z) { const s = soldier(true); s.position.set(x, 0, z); scene.add(s); s.rotation.y = Math.PI; s.traverse(o => { if (o.isMesh) o.userData.owner = s; }); enemies.push(s); return s; }

// ---------- arme vue à la première personne (M4A1 TACTICAL) — v2 détaillée ----------
// RNG local : ne modifie pas la graine du décor
let vseed = 90210; const vr = () => ((vseed = (vseed * 16807) % 2147483647) / 2147483647); const vrr = (a, b) => a + (b - a) * vr();
const vm = new THREE.Group(); vmScene.add(vm);
// --- environnement réfléchi (PMREM d'une petite scène ciel/sol chaude) pour les métaux
const vmEnv = (() => {
  const es = new THREE.Scene();
  const sphM = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 p; void main(){ float h=p.y; vec3 sky=mix(vec3(1.3,1.25,1.15),vec3(.55,.7,1.),clamp(h*1.4,0.,1.)); vec3 gr=mix(vec3(.55,.42,.28),vec3(.25,.19,.12),clamp(-h*2.,0.,1.)); gl_FragColor=vec4(h>0.?sky:gr,1.); }' });
  es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), sphM));
  const pan = (w, h, x, y, z, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
  pan(5, 2, -4, 6, 3, 0xfff1d8); pan(3, 3, 6, 3, -2, 0xffe2b0); pan(8, 1.5, 0, -1, 7, 0x8a6a48);
  const pm = new THREE.PMREMGenerator(renderer); const t = pm.fromScene(es, 0.02).texture; pm.dispose(); return t;
})();
vmScene.environment = vmEnv;
const vmHemi = new THREE.HemisphereLight(0xdfe8f0, 0x8a6a48, 0.9); vmScene.add(vmHemi);
const vmSun = new THREE.DirectionalLight(0xfff0d8, 3.2); vmSun.position.set(-1.2, 2.2, 0.6); vmScene.add(vmSun);
const vmRim = new THREE.DirectionalLight(0xffd8a0, 1.2); vmRim.position.set(1.5, 0.6, -2); vmScene.add(vmRim);

// --- textures procédurales de l'arme et des gants
function vcanvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function vtex(c, rep = 1, srgb = true) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; }
function vspeck(g, w, h, n, a, cols, s0 = 1, s1 = 3) { for (let i = 0; i < n; i++) { g.fillStyle = cols[(vr() * cols.length) | 0]; g.globalAlpha = vrr(0, a); const s = vrr(s0, s1); g.fillRect(vr() * w, vr() * h, s, s); } g.globalAlpha = 1; }
function vblob(g, x, y, r, pts = 12) { g.beginPath(); for (let i = 0; i <= pts; i++) { const a = i / pts * Math.PI * 2, k = r * vrr(0.55, 1.15); g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k * vrr(0.55, 1)); } g.closePath(); }
// carte de normales à partir d'une carte de hauteur (canvas en niveaux de gris)
function heightToNormal(src, strength = 2) {
  const w = src.width, h = src.height, sd = src.getContext('2d').getImageData(0, 0, w, h).data;
  const [c, g] = vcanvas(w, h), out = g.createImageData(w, h), H = (x, y) => sd[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x - 1, y) - H(x + 1, y)) * strength, dy = (H(x, y - 1) - H(x, y + 1)) * strength, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    out.data[i] = (dx / l * 0.5 + 0.5) * 255; out.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; out.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; out.data[i + 3] = 255;
  }
  g.putImageData(out, 0, 0); return vtex(c, 1, false);
}
// métal peint usé : couleur + rugosité + normales (rayures, coups)
function wornPaint(base, wear, grime, S = 512) {
  const [c, g] = vcanvas(S), [r, rg] = vcanvas(S), [hc, hg] = vcanvas(S);
  g.fillStyle = base; g.fillRect(0, 0, S, S); rg.fillStyle = '#b4b4b4'; rg.fillRect(0, 0, S, S); hg.fillStyle = '#808080'; hg.fillRect(0, 0, S, S);
  vspeck(g, S, S, 26000, 0.18, [grime, wear, '#000'], 1, 2.5); vspeck(hg, S, S, 9000, 0.25, ['#000', '#fff'], 1, 2);
  for (let i = 0; i < 26; i++) { g.fillStyle = grime; g.globalAlpha = vrr(0.05, 0.16); vblob(g, vr() * S, vr() * S, vrr(15, 70)); g.fill(); }
  g.globalAlpha = 1;
  for (let i = 0; i < 420; i++) { // rayures et éclats de peinture (métal nu)
    const x = vr() * S, y = vr() * S, a = vr() * 6.28, l = vrr(3, 40);
    for (const [ctx, col, lw] of [[g, wear, vrr(0.5, 1.6)], [rg, '#505050', 1.2], [hg, '#3a3a3a', 1]]) { ctx.strokeStyle = col; ctx.globalAlpha = ctx === g ? vrr(0.25, 0.8) : 0.8; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke(); }
  }
  for (let i = 0; i < 90; i++) { const x = vr() * S, y = vr() * S, s = vrr(2, 9); g.globalAlpha = 0.85; g.fillStyle = wear; vblob(g, x, y, s, 9); g.fill(); rg.fillStyle = '#5a5a5a'; vblob(rg, x, y, s, 9); rg.fill(); hg.fillStyle = '#5a5a5a'; vblob(hg, x, y, s, 9); hg.fill(); }
  g.globalAlpha = rg.globalAlpha = hg.globalAlpha = 1;
  return { map: vtex(c, 4), rough: vtex(r, 4, false), normal: heightToNormal(hc, 3) };
}
function gloveTex() { // nylon/cuir synthétique coyote avec trame et coutures
  const S = 256, [c, g] = vcanvas(S), [hc, hg] = vcanvas(S);
  g.fillStyle = '#5e5039'; g.fillRect(0, 0, S, S); hg.fillStyle = '#808080'; hg.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 2) { hg.fillStyle = (y >> 1) % 2 ? '#8c8c8c' : '#707070'; hg.fillRect(0, y, S, 1); }
  for (let x = 0; x < S; x += 3) { hg.fillStyle = '#787878'; hg.globalAlpha = 0.5; hg.fillRect(x, 0, 1, S); } hg.globalAlpha = 1;
  vspeck(g, S, S, 9000, 0.22, ['#4a3e2c', '#7d6c50', '#33291d'], 1, 2);
  for (let i = 0; i < 14; i++) { g.fillStyle = '#5a4a32'; g.globalAlpha = vrr(0.08, 0.2); vblob(g, vr() * S, vr() * S, vrr(10, 40)); g.fill(); } g.globalAlpha = 1;
  return { map: vtex(c, 2), normal: heightToNormal(hc, 1.6) };
}
function multicamTex() { // camouflage type multicam
  const S = 512, [c, g] = vcanvas(S), [hc, hg] = vcanvas(S);
  g.fillStyle = '#6c6650'; g.fillRect(0, 0, S, S);
  const layers = [['#8a8064', 60, 20, 55], ['#7d7a52', 55, 18, 50], ['#5f6a40', 30, 12, 35], ['#8a6a46', 45, 12, 40], ['#3e3224', 50, 4, 12], ['#b0a382', 40, 3, 10]];
  for (const [col, n, r0, r1] of layers) for (let i = 0; i < n; i++) { g.fillStyle = col; g.globalAlpha = 0.92; const x = vr() * S, y = vr() * S; vblob(g, x, y, vrr(r0, r1), 12); g.fill(); for (const dx of [-S, S]) { vblob(g, x + dx, y, vrr(r0, r1) * 0.5, 8); } }
  g.globalAlpha = 1; vspeck(g, S, S, 30000, 0.15, ['#2e2a1e', '#e8dcc0'], 1, 2);
  hg.fillStyle = '#808080'; hg.fillRect(0, 0, S, S); for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x += 2) { hg.fillStyle = ((x + y) >> 1) % 2 ? '#909090' : '#6c6c6c'; hg.fillRect(x, y, 2, 2); }
  return { map: vtex(c, 1.5), normal: heightToNormal(hc, 1.2) };
}
function skinTex() { const S = 128, [c, g] = vcanvas(S); g.fillStyle = '#b07a58'; g.fillRect(0, 0, S, S); vspeck(g, S, S, 3000, 0.25, ['#8a5a40', '#c89070'], 1, 2); g.strokeStyle = '#4a3020'; for (let i = 0; i < 160; i++) { g.globalAlpha = 0.35; g.lineWidth = 0.6; const x = vr() * S, y = vr() * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x + vrr(-2, 2), y + vrr(3, 6)); g.stroke(); } g.globalAlpha = 1; return vtex(c, 2); }

const fdeT = wornPaint('#2c2b28', '#5a5750', '#171716'), blkT = wornPaint('#262624', '#4e4c48', '#151514', 512);
const fdeM = new THREE.MeshStandardMaterial({ map: fdeT.map, roughnessMap: fdeT.rough, normalMap: fdeT.normal, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.78, metalness: 0.25 });
const gunM = new THREE.MeshStandardMaterial({ map: blkT.map, roughnessMap: blkT.rough, normalMap: blkT.normal, normalScale: new THREE.Vector2(0.4, 0.4), roughness: 0.62, metalness: 0.65 });
const gunSmoothM = new THREE.MeshStandardMaterial({ color: 0x232321, roughness: 0.45, metalness: 0.7 });
const polyM = new THREE.MeshStandardMaterial({ color: 0x24231f, roughness: 0.82, metalness: 0.05, normalMap: blkT.normal, normalScale: new THREE.Vector2(0.8, 0.8) });
const polyTanM = new THREE.MeshStandardMaterial({ color: 0x272622, roughness: 0.85, metalness: 0.0, normalMap: fdeT.normal });
const steelM = new THREE.MeshStandardMaterial({ color: 0x3a3936, roughness: 0.38, metalness: 0.9 });
const lensM = new THREE.MeshPhysicalMaterial({ color: 0x0b1a1e, metalness: 0.2, roughness: 0.04, clearcoat: 1, envMapIntensity: 2.2 });
const redM = new THREE.MeshStandardMaterial({ color: 0xff3020, emissive: 0xff2010, emissiveIntensity: 2.5 });
const gT = gloveTex(), camT = multicamTex();
const gloveM = new THREE.MeshStandardMaterial({ map: gT.map, normalMap: gT.normal, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.9, metalness: 0 });
const padM = new THREE.MeshStandardMaterial({ color: 0x4a3f2e, roughness: 0.65, metalness: 0, normalMap: gT.normal });
const strapM = new THREE.MeshStandardMaterial({ color: 0x5e4f36, roughness: 0.95, normalMap: gT.normal });
const sleeveM = new THREE.MeshStandardMaterial({ map: camT.map, normalMap: camT.normal, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.95 });
const skinM = new THREE.MeshStandardMaterial({ map: skinTex(), roughness: 0.6 });

// --- helpers de géométrie (f = vers l'avant, y = haut ; z monde = -f)
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function roundPoly(pts, r = 0.004) { // polygone [[f,y],...] aux coins arrondis
  const s = new THREE.Shape(), n = pts.length, P = i => pts[(i + n) % n];
  for (let i = 0; i < n; i++) {
    const [px, py] = P(i - 1), [cx, cy] = P(i), [nx, ny] = P(i + 1), rr0 = Array.isArray(r) ? r[i] : r;
    const l1 = Math.hypot(cx - px, cy - py), l2 = Math.hypot(nx - cx, ny - cy), k1 = Math.min(rr0, l1 / 2) / l1, k2 = Math.min(rr0, l2 / 2) / l2;
    const ax = cx + (px - cx) * k1, ay = cy + (py - cy) * k1, bx = cx + (nx - cx) * k2, by = cy + (ny - cy) * k2;
    i === 0 ? s.moveTo(ax, ay) : s.lineTo(ax, ay); s.quadraticCurveTo(cx, cy, bx, by);
  }
  s.closePath(); return s;
}
function side(shape, thick, mat, parent, x = 0, b = 0.0018) { // profil latéral extrudé en épaisseur (axe x)
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.001, thick - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 10 });
  g.rotateY(Math.PI / 2); g.translate(x - (thick - 2 * b) / 2, 0, 0); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); parent.add(m); return m;
}
function along(shape, f0, f1, mat, parent, b = 0.002) { // section extrudée le long de l'axe du canon
  const g = new THREE.ExtrudeGeometry(shape, { depth: f1 - f0 - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.8, bevelSegments: 2, curveSegments: 8 });
  g.translate(0, 0, -f1 + b); const m = new THREE.Mesh(g, mat); parent.add(m); return m;
}
function zcyl(r1, r2, f0, f1, mat, parent, y = 0, x = 0, seg = 24) { if (mat === gunM) mat = gunSmoothM; // cylindre r1 à l'arrière (f0) r2 à l'avant (f1)
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, f1 - f0, seg), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, -(f0 + f1) / 2); parent.add(m); return m;
}
function zlathe(prof, mat, parent, y = 0, f = 0, seg = 32) { if (mat === gunM) mat = gunSmoothM; const g = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), seg); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.position.set(0, y, -f); parent.add(m); return m; }
function bx(w, h, d, mat, parent, x, y, f, rx = 0, ry = 0, rz = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, -f); m.rotation.set(rx, ry, rz); parent.add(m); return m; }
function rail(f0, f1, y, parent) { // rail Picatinny : base + dents instanciées
  bx(0.021, 0.006, f1 - f0, gunM, parent, 0, y + 0.003, (f0 + f1) / 2);
  const n = Math.floor((f1 - f0) / 0.01), tg = new THREE.BoxGeometry(0.0215, 0.0045, 0.0053), im = new THREE.InstancedMesh(tg, gunM, n), o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { o.position.set(0, y + 0.0083, -(f0 + 0.005 + i * 0.01)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
  parent.add(im);
  for (const s of [-1, 1]) { const sh = roundPoly([[f0, -0.0035], [f1, -0.0035], [f1, 0.0035], [f0, 0.0035]], 0.001); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.rotateX(s * 0.6); const m = new THREE.Mesh(g, gunM); m.position.set(s * 0.0105 - 0.002, y + 0.008, 0); parent.add(m); }
}

// ================= FUSIL =================
const rifle = new THREE.Group(); vm.add(rifle);
// receveur supérieur (avec bossage de canon) et rail sommital
side(roundPoly([[-0.108, -0.016], [0.128, -0.016], [0.128, 0.026], [0.118, 0.03], [-0.098, 0.03], [-0.108, 0.02]], 0.005), 0.044, fdeM, rifle);
rail(-0.105, 0.128, 0.03, rifle);
side(roundPoly([[-0.04, -0.004], [0.06, -0.004], [0.06, 0.018], [-0.04, 0.018]], 0.002), 0.003, fdeM, rifle, -0.0235, 0.0008); // relief latéral
bx(0.004, 0.012, 0.07, gunM, rifle, 0.0235, 0.004, 0.0); // fenêtre d'éjection (côté droit)
zcyl(0.007, 0.007, -0.075, -0.04, fdeM, rifle, 0.012, 0.027, 12); // assistance de fermeture
side(roundPoly([[-0.125, 0.018], [-0.105, 0.018], [-0.105, 0.028], [-0.125, 0.028]], 0.002), 0.034, gunM, rifle); // poignée d'armement (T)
// receveur inférieur : puits de chargeur évasé, pontet, logement de crosse
side(roundPoly([[-0.108, -0.016], [0.112, -0.016], [0.112, -0.03], [0.106, -0.046], [0.104, -0.08], [0.11, -0.086], [0.03, -0.086], [0.034, -0.046], [-0.03, -0.046], [-0.07, -0.041], [-0.1, -0.034], [-0.108, -0.026]], [0.003, 0.002, 0.003, 0.004, 0.003, 0.002, 0.003, 0.006, 0.01, 0.01, 0.006, 0.003]), 0.046, fdeM, rifle);
side(roundPoly([[0.006, -0.034], [0.03, -0.034], [0.03, -0.042], [0.006, -0.042]], 0.002), 0.003, gunM, rifle, -0.0245, 0.0008); // arrêtoir de culasse
bx(0.004, 0.006, 0.02, gunM, rifle, -0.025, -0.024, -0.045, 0, 0, 0).rotation.x = 0.5; // sélecteur
bx(0.005, 0.008, 0.008, gunM, rifle, 0.025, -0.05, 0.045); // arrêtoir chargeur
{ const tg = roundPoly([[0.032, -0.044], [0.032, -0.074], [-0.03, -0.076], [-0.045, -0.06], [-0.05, -0.046]], 0.008); tg.holes.push(roundPoly([[0.026, -0.047], [0.026, -0.068], [-0.026, -0.069], [-0.038, -0.056], [-0.04, -0.047]], 0.005)); side(tg, 0.012, fdeM, rifle); }
side(roundPoly([[0.004, -0.044], [0.0, -0.064], [-0.006, -0.062], [-0.004, -0.044]], 0.002), 0.006, steelM, rifle); // détente
// poignée pistolet (type MOE, ergots de doigts)
side(roundPoly([[-0.03, -0.044], [-0.046, -0.08], [-0.045, -0.095], [-0.056, -0.11], [-0.057, -0.124], [-0.068, -0.14], [-0.072, -0.162], [-0.115, -0.158], [-0.108, -0.1], [-0.078, -0.044]], [0.004, 0.008, 0.008, 0.008, 0.008, 0.01, 0.008, 0.012, 0.02, 0.006]), 0.034, polyM, rifle);
// tube de crosse + crosse télescopique
zcyl(0.0155, 0.0155, -0.27, -0.105, gunM, rifle, -0.002, 0, 20);
zcyl(0.019, 0.019, -0.112, -0.104, gunM, rifle, -0.002, 0, 20); // écrou
side(roundPoly([[-0.17, 0.022], [-0.3, 0.026], [-0.31, 0.02], [-0.312, -0.09], [-0.296, -0.098], [-0.265, -0.06], [-0.2, -0.032], [-0.17, -0.024]], [0.006, 0.01, 0.004, 0.006, 0.01, 0.02, 0.01, 0.006]), 0.042, polyTanM, rifle);
side(roundPoly([[-0.312, 0.022], [-0.322, 0.022], [-0.324, -0.096], [-0.312, -0.098]], 0.004), 0.046, polyM, rifle); // plaque de couche
// garde-main flottant M-LOK
const hgS = roundPoly([[-0.03, -0.029], [0.03, -0.029], [0.03, 0.027], [-0.03, 0.027]], 0.013).getPoints(6), hgShape = new THREE.Shape(hgS.map(p => new THREE.Vector2(p.x, p.y)));
along(hgShape, 0.128, 0.46, fdeM, rifle, 0.003);
rail(0.13, 0.458, 0.027, rifle);
{ const sg = new THREE.BoxGeometry(0.003, 0.0075, 0.026), sm = new THREE.MeshStandardMaterial({ color: 0x0c0b09, roughness: 1 }), cnt = 7 * 3 * 2, im = new THREE.InstancedMesh(sg, sm, cnt), o = new THREE.Object3D(); let k = 0;
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) for (const a of [0, 1, 2]) { // fentes latérales, inférieures à 45°, inférieures
    const f = 0.16 + i * 0.043; if (a === 0) { o.position.set(s * 0.0302, -0.002, -f); o.rotation.set(0, 0, 0); } else if (a === 1) { o.position.set(s * 0.024, -0.024, -f); o.rotation.set(0, 0, s * Math.PI / 4); } else { o.position.set(s * 0.011, -0.0302, -f); o.rotation.set(0, 0, Math.PI / 2); }
    o.updateMatrix(); im.setMatrixAt(k++, o.matrix); }
  im.count = k; rifle.add(im); }
// canon, bloc de visée avant, frein de bouche
zcyl(0.0095, 0.0095, 0.46, 0.61, steelM, rifle, 0, 0, 20);
zcyl(0.0135, 0.0135, 0.605, 0.672, gunM, rifle, 0, 0, 24);
zcyl(0.015, 0.015, 0.606, 0.616, gunM, rifle, 0, 0, 24);
for (let i = 0; i < 3; i++) for (const s of [-1, 1]) bx(0.002, 0.008, 0.011, new THREE.MeshBasicMaterial({ color: 0x060504 }), rifle, s * 0.0135, 0.004 - i * 0.0, 0.628 + i * 0.015);
const fsight = new THREE.Group(); rifle.add(fsight);
side(roundPoly([[0.425, 0.035], [0.45, 0.035], [0.446, 0.07], [0.44, 0.074], [0.43, 0.074], [0.428, 0.05]], 0.003), 0.022, gunM, fsight); // guidon relevable
bx(0.003, 0.016, 0.003, steelM, fsight, 0, 0.082, 0.437);
// poignée avant inclinée (AFG)
side(roundPoly([[0.36, -0.03], [0.44, -0.03], [0.43, -0.045], [0.37, -0.062], [0.355, -0.058]], [0.004, 0.006, 0.01, 0.008, 0.006]), 0.03, polyM, rifle);
// chargeur courbe polymère (PMAG)
{ const s = new THREE.Shape(); s.moveTo(0.036, -0.08); s.lineTo(0.104, -0.08); s.quadraticCurveTo(0.112, -0.17, 0.138, -0.246); s.lineTo(0.074, -0.262); s.quadraticCurveTo(0.05, -0.17, 0.036, -0.08);
  side(s, 0.026, polyTanM, rifle, 0, 0.0025);
  const bp = new THREE.Shape(); bp.moveTo(0.068, -0.258); bp.lineTo(0.142, -0.24); bp.lineTo(0.146, -0.252); bp.lineTo(0.072, -0.272); bp.closePath(); side(bp, 0.03, polyM, rifle, 0, 0.003);
  for (let i = 0; i < 4; i++) { const t = 0.12 + i * 0.03; side(roundPoly([[0.05 + t * 0.12, -0.09 - t * 0.6], [0.054 + t * 0.12, -0.09 - t * 0.6], [0.06 + t * 0.15, -0.11 - t * 0.6], [0.056 + t * 0.15, -0.11 - t * 0.6]], 0.001), 0.029, polyTanM, rifle); } }
// lunette ACOG 4x (profil tourné) + montage
const SCOPE_Y = 0.092, scope = new THREE.Group(); scope.position.y = SCOPE_Y; rifle.add(scope);
zlathe([[0.0, -0.062], [0.019, -0.062], [0.0215, -0.058], [0.0215, -0.035], [0.0175, -0.028], [0.0172, 0.045], [0.0275, 0.075], [0.0285, 0.098], [0.0262, 0.101], [0.0, 0.101]], gunM, scope, 0, 0, 36);
zcyl(0.0225, 0.0225, -0.05, -0.044, steelM, scope, 0, 0, 32); // bague d'oculaire
bx(0.03, 0.016, 0.05, gunM, scope, 0, 0.018, 0.012); // boîtier de réglages
zcyl(0.0062, 0.0062, -0.01, 0.06, gunM, scope, 0.026, 0, 12); // logement fibre optique
const fiber = zcyl(0.0022, 0.0022, -0.008, 0.058, redM, scope, 0.0315, 0, 10);
{ const t = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.012, 16), gunM); t.rotation.z = Math.PI / 2; t.position.set(0.021, 0.004, -0.012); scope.add(t); }
side(roundPoly([[-0.03, -0.046], [0.055, -0.046], [0.05, -0.03], [0.03, -0.02], [-0.01, -0.02], [-0.025, -0.03]], 0.004), 0.026, gunM, scope); // montage
for (const f of [-0.012, 0.035]) { const n = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 6), steelM); n.rotation.z = Math.PI / 2; n.position.set(-0.017, -0.04, -f); scope.add(n); }
const lensFront = new THREE.Mesh(new THREE.CircleGeometry(0.025, 32), lensM); lensFront.position.z = -0.0995; scope.add(lensFront); lensFront.rotation.y = Math.PI;
// oculaire : vraie vue grossie rendue en texture
const scopeRT = new THREE.WebGLRenderTarget(320, 320, { type: THREE.HalfFloatType });
const scopeCam = new THREE.PerspectiveCamera(72 / 4, 1, 0.1, 1500);
const ocularM = new THREE.ShaderMaterial({ uniforms: { map: { value: scopeRT.texture }, on: { value: 1 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D map; uniform float on; varying vec2 vUv; void main(){ vec2 d=vUv-.5; float r=length(d)*2.;
    vec3 c=texture2D(map,vec2(.5)+d*.92).rgb*on*.85; c*=smoothstep(1.,.55,r); // vignette de pupille
    float chev=step(abs(abs(d.x)*1.25-(-d.y)),.012)*step(-.13,d.y)*step(d.y,0.); float post=step(abs(d.x),.006)*step(d.y,-.12);
    c=mix(c,vec3(3.,.2,.1),chev); c=mix(c,vec3(0.),post);
    c+=vec3(.05,.07,.08)*pow(1.-r,.5)*.3; gl_FragColor=vec4(c,1.); }` });
const ocular = new THREE.Mesh(new THREE.CircleGeometry(0.0165, 40), ocularM); ocular.position.z = 0.0605; scope.add(ocular);
function renderScopeView() {
  if (wi !== 0 || adsT > 0.9 || !vm.visible) return;
  if (settings.quality === 'low') { ocularM.uniforms.on.value = 0.15; return; } ocularM.uniforms.on.value = 1;
  scopeCam.position.copy(camera.position); scopeCam.quaternion.copy(camera.quaternion); scopeCam.updateMatrixWorld();
  renderer.setRenderTarget(scopeRT); renderer.clear(); renderer.render(scene, scopeCam);
}

// ================= MAINS GANTÉES =================
const tmpM4 = new THREE.Matrix4();
function orient(mesh, center, yDir, zDir) { const Y = yDir.clone().normalize(), X = new THREE.Vector3().crossVectors(Y, zDir).normalize(), Z = new THREE.Vector3().crossVectors(X, Y); tmpM4.makeBasis(X, Y, Z); mesh.quaternion.setFromRotationMatrix(tmpM4); mesh.position.copy(center); return mesh; }
function seg(a, b, r, mat, parent, side0 = V3(0, 1, 0)) { const L = a.distanceTo(b); const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, L, 4, 10), mat); orient(m, a.clone().add(b).multiplyScalar(0.5), b.clone().sub(a), side0); parent.add(m); return m; }
function slab(w, l, t, mat, parent) { const b = t * 0.45; const s = roundPoly([[-w / 2, -l / 2], [w / 2, -l / 2], [w / 2, l / 2], [-w / 2, l / 2]], Math.min(w, l) * 0.3); const g = new THREE.ExtrudeGeometry(s, { depth: t - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.9, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -(t - 2 * b) / 2); const m = new THREE.Mesh(g, mat); parent.add(m); return m; }
function sleeve(a, b, r0, r1, parent) { // manche froissée de a (poignet) vers b (coude)
  const L = a.distanceTo(b), g = new THREE.CylinderGeometry(r1, r0, L, 18, 10, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a0 = Math.atan2(z, x), t = y / L + 0.5; const k = 1 + 0.07 * Math.sin(a0 * 3 + t * 9) * Math.sin(t * 14 + a0) + 0.05 * Math.sin(t * 30 + a0 * 2) * (1 - t); p.setX(i, x * k); p.setZ(i, z * k); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, sleeveM); orient(m, a.clone().add(b).multiplyScalar(0.5), b.clone().sub(a), V3(0, 0, 1)); parent.add(m);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(r0 * 0.98, r0 * 0.14, 8, 18), sleeveM); orient(cuff, a.clone().addScaledVector(b.clone().sub(a).normalize(), 0.004), V3(0, 0, 1).cross(b.clone().sub(a)).normalize(), b.clone().sub(a)); parent.add(cuff); return m; }
function vframe(O, ex, ey, ez) { return (x, y, z) => O.clone().addScaledVector(ex, x).addScaledVector(ey, y).addScaledVector(ez, z); }
// doigt enroulé sur une section elliptique (rx, ry) dans le repère F ; renvoie la phalange proximale
function wrapFinger(F, parent, z, r, th0, dir, lens, rx, ry, dz = 0) {
  let th = th0, prev = null, pts = [], zz = z;
  const P = (t, zv) => F(Math.cos(t) * (rx + r), Math.sin(t) * (ry + r), zv);
  pts.push(P(th, zz)); for (const L of lens) { th += dir * L / ((rx + ry) / 2 + r); zz += dz * L; pts.push(P(th, zz)); }
  const segs = []; for (let i = 0; i < lens.length; i++) segs.push(seg(pts[i], pts[i + 1], r * (1 - i * 0.06), gloveM, parent));
  return { pts, segs };
}
function hand(parent, F, opt) {
  const g = new THREE.Group(); parent.add(g);
  const fingers = opt.fingers.map(([z, r, lens]) => wrapFinger(F, g, z, r, opt.th0, opt.dir, lens, opt.rx, opt.ry, opt.dz || 0));
  for (const f of fingers) { const a = f.pts[0], b = f.pts[1], n = a.clone().sub(F(0, 0, 0)).sub(opt.axis.clone().multiplyScalar(a.clone().sub(F(0, 0, 0)).dot(opt.axis))).normalize(); // coque d'articulation
    const k = slab(0.017, 0.022, 0.007, padM, g); orient(k, a.clone().lerp(b, 0.45).addScaledVector(n, 0.0085), b.clone().sub(a), n); }
  // paume / dos de main
  const K0 = fingers[0].pts[0], K1 = fingers[fingers.length - 1].pts[0], Kc = K0.clone().add(K1).multiplyScalar(0.5);
  const out = Kc.clone().sub(F(0, 0, Kc.clone().sub(F(0, 0, 0)).dot(opt.axis))).normalize();
  const W = Kc.clone().addScaledVector(opt.toWrist, 0.085).addScaledVector(out, opt.palmOut || 0);
  const palm = slab(0.084, 0.095, 0.03, gloveM, g); orient(palm, Kc.clone().lerp(W, 0.5).addScaledVector(out, -0.004), W.clone().sub(Kc), out);
  const back = slab(0.06, 0.05, 0.009, padM, g); orient(back, Kc.clone().lerp(W, 0.3).addScaledVector(out, 0.014), W.clone().sub(Kc), out); // coque de dos de main
  for (let i = 0; i < 3; i++) { const s = slab(0.05, 0.008, 0.004, strapM, g); orient(s, Kc.clone().lerp(W, 0.12 + i * 0.13).addScaledVector(out, 0.02), W.clone().sub(Kc), out); }
  // pouce
  const T = opt.thumb.map(p => p.clone()); for (let i = 0; i < T.length - 1; i++) seg(T[i], T[i + 1], 0.0115 - i * 0.0007, gloveM, g);
  // poignet : manchette à scratch, peau, manche
  const dirA = opt.toElbow.clone().normalize(), w0 = W.clone().addScaledVector(dirA, -0.005);
  const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.03, 0.05, 18), gloveM); orient(cuff, w0.clone().addScaledVector(dirA, 0.022), dirA, out); cuff.scale.set(1, 1, 0.78); g.add(cuff);
  const vel = new THREE.Mesh(new THREE.CylinderGeometry(0.0355, 0.0345, 0.026, 18), strapM); orient(vel, w0.clone().addScaledVector(dirA, 0.026), dirA, out); vel.scale.set(1, 1, 0.8); g.add(vel);
  const skin = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.029, 0.04, 14), skinM); orient(skin, w0.clone().addScaledVector(dirA, 0.062), dirA, out); skin.scale.set(1, 1, 0.82); g.add(skin);
  sleeve(w0.clone().addScaledVector(dirA, 0.075), w0.clone().addScaledVector(dirA, 0.5), 0.046, 0.058, g);
  return g;
}
// main gauche sur le garde-main (repère : axe du canon)
const FL = vframe(V3(0, 0, -0.33), V3(1, 0, 0), V3(0, 1, 0), V3(0, 0, 1));
const lhand = hand(rifle, FL, { axis: V3(0, 0, 1), rx: 0.031, ry: 0.029, th0: 3.95, dir: 1, dz: -0.08,
  fingers: [[-0.03, 0.0098, [0.044, 0.027, 0.021]], [-0.01, 0.0103, [0.048, 0.03, 0.022]], [0.01, 0.0099, [0.045, 0.027, 0.021]], [0.028, 0.009, [0.036, 0.022, 0.018]]],
  toWrist: V3(-0.62, 0.12, 0.78).normalize(), toElbow: V3(-0.45, -0.38, 0.81), palmOut: 0.004,
  thumb: [FL(-0.05, -0.005, 0.03), FL(-0.043, 0.012, -0.008), FL(-0.03, 0.028, -0.04), FL(-0.016, 0.036, -0.065)] });
// main droite sur la poignée pistolet (repère : axe de la poignée)
const gTop = V3(0, -0.05, 0.055), gEz = V3(0, -0.11, 0.04).normalize(), gEy = V3(0, -0.04, -0.11).normalize();
const FR = vframe(gTop, V3(1, 0, 0), gEy, gEz);
const rhandG = hand(rifle, FR, { axis: gEz, rx: 0.017, ry: 0.025, th0: 0.15, dir: 1, dz: 0.02,
  fingers: [[0.026, 0.0103, [0.046, 0.03, 0.022]], [0.046, 0.0099, [0.044, 0.027, 0.021]], [0.064, 0.009, [0.035, 0.022, 0.018]]],
  toWrist: V3(0.25, -0.1, 0.96).normalize(), toElbow: V3(0.45, -0.42, 0.79), palmOut: 0.006,
  thumb: [FR(0.01, -0.03, -0.005), FR(-0.022, -0.012, -0.022), FR(-0.03, 0.012, -0.03), FR(-0.028, 0.035, -0.036)] });
{ const a = FR(0.028, 0.006, 0.005), b = V3(0.014, -0.05, 0.004), c = V3(0.004, -0.06, -0.006); seg(a, b, 0.0098, gloveM, rhandG); seg(b, c, 0.0092, gloveM, rhandG); } // index sur la détente

// --- flamme de bouche (sprites croisés)
const flashTex = (() => { const S = 128, [c, g] = vcanvas(S); const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.25, 'rgba(255,190,90,.9)'); gr.addColorStop(1, 'rgba(255,90,10,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { g.save(); g.translate(64, 64); g.rotate(i * 1.047 + 0.3); const l = g.createLinearGradient(0, 0, 62, 0); l.addColorStop(0, 'rgba(255,220,140,.9)'); l.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = l; g.beginPath(); g.moveTo(0, -5); g.lineTo(62, 0); g.lineTo(0, 5); g.fill(); g.restore(); } return vtex(c, 1); })();
const flash = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: flashTex, color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
flash.position.set(0, 0, -0.7); rifle.add(flash);
const flashSide = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.12), flash.material); flashSide.rotation.y = Math.PI / 2; flashSide.position.set(0, 0, -0.76); rifle.add(flashSide);
const flash2 = flashSide; // compatibilité
rifle.traverse(o => { if (o.isMesh) o.frustumCulled = false; });

const HIP = new THREE.Vector3(0.165, -0.19, -0.5), ADS = new THREE.Vector3(0, -SCOPE_Y, -0.2);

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
window.__equip = equip; window.__switch = switchWeapon; window.__aim = v => { aiming = v; };

vm.position.copy(HIP); rifle.rotation.y = 0.05;
// lumière du bras synchronisée avec le soleil de la zone
const _q = new THREE.Quaternion();
function syncVmLight() {
  _q.copy(camera.quaternion).invert(); vmSun.position.copy(sunOff).normalize().applyQuaternion(_q);
  vmSun.color.copy(sun.color); vmSun.intensity = sun.intensity * 0.5; vmHemi.color.copy(hemi.color); vmHemi.groundColor.copy(hemi.groundColor); vmHemi.intensity = hemi.intensity * 0.7;
}


// ---------- état du joueur ----------
const player = { pos: new THREE.Vector3(0.3, 0, 3), vel: new THREE.Vector3(), yaw: 0.1, pitch: 0.02, onGround: true, crouch: false, hp: 100, ammo: 30, reserve: 120, reloading: 0, grenades: 1, smokes: 2 };
const settings = JSON.parse(localStorage.getItem('medina_settings') || '{"sens":1,"invertY":false,"quality":"high"}');
const keys = {}; let mouseDown = false, aiming = false, locked = false, lastShot = 0, recoil = 0, bob = 0, adsT = 0;
const HEADING0 = 245; // cap affiché quand on regarde vers -Z

// clavier : on lit e.code (position physique) -> ZQSD en AZERTY = WASD en QWERTY automatiquement
let layout = 'QWERTY';
if (navigator.keyboard?.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { if (m.get('KeyW') === 'z') layout = 'AZERTY'; document.getElementById('layout').textContent = layout === 'AZERTY' ? 'ZQSD' : 'WASD'; }).catch(() => {});
addEventListener('keydown', e => {
  if (e.code === 'KeyW' && e.key.toLowerCase() === 'z') { layout = 'AZERTY'; document.getElementById('layout').textContent = 'ZQSD'; }
  keys[e.code] = true;
  if (e.code === 'KeyR') reload();
  if (e.code === 'Space' && player.onGround) { player.vel.y = 4.6; player.onGround = false; }
  if (e.code === 'KeyC' || e.code === 'ControlLeft') { player.crouch = !player.crouch; e.preventDefault(); hud(); }
  if (e.code === 'KeyG') { if (player.grenades > 0) { player.grenades--; throwNade('frag'); notify('GRENADE OUT', 800); } else notify('NO GRENADES', 800); hud(); }
  if (e.code === 'Digit4') { if (player.smokes > 0) { player.smokes--; throwNade('smoke'); notify('SMOKE OUT', 800); } else notify('NO SMOKE', 800); hud(); }
  if (e.code === 'KeyE') notify('NOTHING TO INTERACT WITH', 700);
});
addEventListener('keyup', e => keys[e.code] = false);
renderer.domElement.addEventListener('mousedown', e => { if (!locked) { renderer.domElement.requestPointerLock(); initAudio(); return; } if (e.button === 0) mouseDown = true; if (e.button === 2) aiming = true; });
addEventListener('mouseup', e => { if (e.button === 0) mouseDown = false; if (e.button === 2) aiming = false; });
addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === renderer.domElement; document.getElementById('menu').style.display = locked ? 'none' : 'flex'; });
addEventListener('mousemove', e => { if (!locked) return; const s = 0.0022 * settings.sens * (aiming ? 0.5 : 1); player.yaw -= e.movementX * s; player.pitch -= e.movementY * s * (settings.invertY ? -1 : 1); player.pitch = THREE.MathUtils.clamp(player.pitch, -1.45, 1.45); });
document.getElementById('play').onclick = () => { renderer.domElement.requestPointerLock(); initAudio(); };
const sensEl = document.getElementById('sens'), invEl = document.getElementById('inv'), qEl = document.getElementById('quality');
sensEl.value = settings.sens; invEl.checked = settings.invertY; qEl.value = settings.quality;
const saveSettings = () => { settings.sens = +sensEl.value; settings.invertY = invEl.checked; settings.quality = qEl.value; localStorage.setItem('medina_settings', JSON.stringify(settings)); applyQuality(); };
sensEl.oninput = invEl.onchange = qEl.onchange = saveSettings;
function applyQuality() { const q = settings.quality; renderer.setPixelRatio(q === 'low' ? 0.75 : q === 'medium' ? 1 : Math.min(devicePixelRatio, 1.5)); sun.shadow.mapSize.setScalar(q === 'low' ? 1024 : q === 'medium' ? 2048 : 4096); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } try { postResize(); } catch (e) {} }
applyQuality();

// ---------- son (généré) ----------
let actx, reverb, master;
function initAudio() {
  if (actx) return; actx = new AudioContext(); master = actx.createGain(); master.gain.value = 0.6; master.connect(actx.destination);
  const len = actx.sampleRate * 2.2, ir = actx.createBuffer(2, len, actx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.5) * (i % 4800 < 300 ? 1.6 : 1); }
  reverb = actx.createConvolver(); reverb.buffer = ir; const rg = actx.createGain(); rg.gain.value = 0.35; reverb.connect(rg); rg.connect(master);
  // vent
  const nb = actx.createBuffer(1, actx.sampleRate * 4, actx.sampleRate), nd = nb.getChannelData(0); let l = 0; for (let i = 0; i < nd.length; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; nd[i] = l * 3; }
  const ns = actx.createBufferSource(); ns.buffer = nb; ns.loop = true; const wf = actx.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 500; const wg = actx.createGain(); wg.gain.value = 0.25; ns.connect(wf); wf.connect(wg); wg.connect(master); ns.start();
}
function gunSound(dist = 0, vol = 1, pt = 1) {
  if (!actx) return; const t = actx.currentTime, n = actx.sampleRate * 0.25, b = actx.createBuffer(1, n, actx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * 0.08)) + Math.sin(i * pt / 12) * Math.exp(-i / (n * 0.05)) * 0.6;
  const s = actx.createBufferSource(); s.buffer = b; const f = actx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 6000 * pt / (1 + dist * 0.1); const g = actx.createGain(); g.gain.value = vol / (1 + dist * 0.08);
  s.connect(f); f.connect(g); g.connect(master); g.connect(reverb); s.start(t);
}

// ---------- tir, douilles, impacts ----------
const raycaster = new THREE.Raycaster(); const shells = []; const sparks = [];
const shellGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.045, 6); const shellMat = new THREE.MeshStandardMaterial({ color: 0xc8a040, metalness: 0.9, roughness: 0.3 });
const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffc060 }); const sparkGeo = new THREE.BoxGeometry(0.02, 0.02, 0.12);
const dustTex = (() => { const [c, g] = canvas(64); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(220,200,170,0.9)'); gr.addColorStop(1, 'rgba(220,200,170,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const puffs = [];
function puff(p, size = 0.6, life = 1.2, color = 0xd8c8a8) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, color, transparent: true, depthWrite: false, opacity: 0.7 })); s.position.copy(p); s.scale.setScalar(size); scene.add(s); puffs.push({ s, life, t: 0, size }); }
const muzzleLight = new THREE.PointLight(0xffb060, 0, 6); scene.add(muzzleLight);
const hitmarker = document.getElementById('hitmarker');
function shoot(now) {
  if (player.reloading || player.ammo <= 0) { if (player.ammo <= 0 && !player.reloading) reload(); return; }
  if (now - lastShot < WEAPONS[wi].rate || swapTo >= 0) return; lastShot = now; player.ammo--; stats.shots++; hud();
  recoil = Math.min(recoil + 0.6, 1.5); player.pitch += WEAPONS[wi].kick * (aiming ? 0.6 : 1); player.yaw += rr(-0.003, 0.003);
  flash.material.opacity = 1; flash.rotation.z = rnd() * 6; muzzleLight.intensity = 30; gunSound(0, 1, WEAPONS[wi].snd);
  // douille
  const sh = new THREE.Mesh(shellGeo, shellMat); const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  sh.position.copy(camera.position).addScaledVector(right, 0.12).add(new THREE.Vector3(0, -0.1, 0)).addScaledVector(camera.getWorldDirection(new THREE.Vector3()), 0.3);
  sh.userData.v = right.multiplyScalar(rr(1.5, 2.5)).add(new THREE.Vector3(0, rr(1.5, 2.5), 0)); sh.userData.rest = false; sh.castShadow = true; scene.add(sh); shells.push(sh);
  if (shells.length > 300) scene.remove(shells.shift());
  // impact
  const spread = aiming ? 0.002 : 0.012;
  raycaster.setFromCamera(new THREE.Vector2(rr(-spread, spread), rr(-spread, spread)), camera); raycaster.far = 300;
  const targets = solid.concat(enemies.filter(e => !e.userData.dead).flatMap(e => e.children));
  const hit = raycaster.intersectObjects(targets, false)[0];
  if (hit) {
    const owner = hit.object.userData.owner;
    if (owner) { stats.hits++; owner.userData.hp -= hit.point.y - owner.position.y > 1.5 ? 100 : WEAPONS[wi].dmg; hitmarker.classList.remove('on'); void hitmarker.offsetWidth; hitmarker.classList.add('on'); if (owner.userData.hp <= 0) kill(owner); puff(hit.point, 0.3, 0.5, 0x7a2a20); }
    else { for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(sparkGeo, sparkMat); s.position.copy(hit.point); s.userData.v = hit.face.normal.clone().transformDirection(hit.object.matrixWorld).multiplyScalar(rr(2, 5)).add(new THREE.Vector3(rr(-2, 2), rr(0, 3), rr(-2, 2))); s.userData.t = 0; scene.add(s); sparks.push(s); } puff(hit.point, 0.5, 1.0); }
  }
}
function kill(e) { if (e.userData.dead) return; e.userData.dead = true; stats.kills++; notify('ENEMY DOWN', 900); }
function reload() { if (swapTo >= 0 || player.reloading || player.ammo === WEAPONS[wi].mag || player.reserve <= 0) return; player.reloading = WEAPONS[wi].rl; }
const tracers = [];
function enemyFire(e, dt) {
  e.userData.cd = (e.userData.cd ?? rr(0.5, 2)) - dt; if (e.userData.cd > 0) return; e.userData.cd = rr(0.12, 0.25); if (rnd() < 0.15) e.userData.cd = rr(1.2, 2.5);
  const from = e.position.clone().add(new THREE.Vector3(0, 1.45, -0.6).applyAxisAngle(new THREE.Vector3(0, 1, 0), e.rotation.y));
  const target = (rnd() < 0.5 && allies.length ? allies[(rnd() * allies.length) | 0].position.clone().add(new THREE.Vector3(0, 1.3, 0)) : camera.position.clone()).add(new THREE.Vector3(rr(-1, 1), rr(-0.5, 0.8), rr(-1, 1)));
  const dir = target.clone().sub(from); const len = dir.length();
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 2.5, 4), new THREE.MeshBasicMaterial({ color: 0xff3a20, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending }));
  tr.position.copy(from); tr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()); scene.add(tr); tracers.push({ m: tr, d: dir, t: 0, len });
  gunSound(from.distanceTo(camera.position), 0.5);
  if (target.distanceTo(camera.position) < 1.6 && rnd() < (player.crouch ? 0.06 : 0.1) && !SHOT) damagePlayer(Math.round(rr(5, 10)));
}

// ---------- HUD ----------
const $ = id => document.getElementById(id);
function hud() {
  $('hp').textContent = `[${player.hp}/100]`; $('hpbar').style.width = player.hp + '%';
  $('ammo').textContent = player.ammo; $('reserve').textContent = '/ ' + player.reserve; $('gren').textContent = player.grenades; $('smk').textContent = player.smokes;
  $('stance').style.transform = player.crouch ? 'scaleY(0.75) translateY(4px)' : 'none';
}
let notifT = 0; function notify(txt, ms = 1600) { const n = $('notif'); n.textContent = txt; n.style.opacity = 1; clearTimeout(notifT); notifT = setTimeout(() => n.style.opacity = 0, ms); }
// boussole
const strip = $('strip'); const PXDEG = 6.2;
for (let d = -360; d <= 720; d += 5) { const el = document.createElement('div'); const dd = ((d % 360) + 360) % 360; el.className = 'tick' + (dd % 15 === 0 ? ' big' : ''); el.style.left = (d + 360) * PXDEG + 'px';
  const lab = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' }[dd]; if (lab) el.innerHTML = `<span class="card">${lab}</span>`; else if (dd % 15 === 0) el.innerHTML = `<span>${dd}</span>`; strip.appendChild(el); }
const mm = $('minimap').getContext('2d');
const objective = new THREE.Vector3(0, 1.5, -36);
function drawMinimap(heading) {
  const W = 220, sc = 3.2; mm.clearRect(0, 0, W, W); mm.save(); mm.beginPath(); mm.arc(W / 2, W / 2, W / 2 - 2, 0, 7); mm.clip();
  mm.fillStyle = 'rgba(40,40,40,0.75)'; mm.fillRect(0, 0, W, W);
  mm.translate(W / 2, W / 2); mm.rotate(player.yaw); mm.translate(-player.pos.x * sc, -player.pos.z * sc);
  mm.fillStyle = 'rgba(200,200,200,0.55)'; mm.strokeStyle = 'rgba(255,255,255,0.4)';
  for (const f of footprints) { mm.fillRect((f.x - f.w / 2) * sc, (f.z - f.d / 2) * sc, f.w * sc, f.d * sc); mm.strokeRect((f.x - f.w / 2) * sc, (f.z - f.d / 2) * sc, f.w * sc, f.d * sc); }

  const tri = (x, z, rot, col) => { mm.save(); mm.translate(x * sc, z * sc); mm.rotate(rot); mm.fillStyle = col; mm.beginPath(); mm.moveTo(0, -8); mm.lineTo(6, 6); mm.lineTo(-6, 6); mm.fill(); mm.restore(); };
  for (const a of allies) tri(a.position.x, a.position.z, -a.rotation.y, '#3da8ff');
  for (const e of enemies) if (!e.userData.dead) { mm.fillStyle = '#ff3030'; mm.beginPath(); mm.arc(e.position.x * sc, e.position.z * sc, 5, 0, 7); mm.fill(); }
  mm.fillStyle = '#fff'; mm.save(); mm.translate(objective.x * sc, objective.z * sc); mm.rotate(-player.yaw); mm.font = 'bold 16px Rajdhani,sans-serif'; mm.textAlign = 'center'; mm.fillText('◆', 0, 6); mm.restore();
  mm.restore(); tri.call(null, 0, 0, 0, '#f5c542'); // joueur au centre
  mm.save(); mm.translate(W / 2, W / 2); mm.fillStyle = '#f5c542'; mm.beginPath(); mm.moveTo(0, -10); mm.lineTo(7, 7); mm.lineTo(-7, 7); mm.fill(); mm.restore();
  mm.strokeStyle = 'rgba(255,255,255,0.35)'; mm.lineWidth = 2; mm.beginPath(); mm.arc(W / 2, W / 2, W / 2 - 2, 0, 7); mm.stroke();
}

// ---------- particules d'ambiance (poussière en suspension) ----------
const dustN = 600, dustGeo = new THREE.BufferGeometry(), dp = new Float32Array(dustN * 3);
for (let i = 0; i < dustN; i++) { dp[i * 3] = rr(-ALLEY, ALLEY); dp[i * 3 + 1] = rr(0, 7); dp[i * 3 + 2] = rr(-30, 46); }
dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
scene.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: dustTex, size: 0.05, transparent: true, opacity: 0.6, depthWrite: false, color: 0xfff0d0 })));
// fumée lointaine (près de l'arche)
const smokes = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, color: i < 7 ? 0x6a6058 : 0xd8c8a8, transparent: true, opacity: 0.35, depthWrite: false })); s.position.set(rr(-3, 3), rr(1, 10), rr(-36, -26)); s.scale.setScalar(rr(3, 7)); scene.add(s); smokes.push(s); }

// =====================================================================
// v4 — ZONE 4 « LES TOITS » (coucher de soleil) — monde situé autour de X4=300
// =====================================================================
const dm4 = new THREE.Object3D();
const X4 = 300, ROOF4 = { x0: 290.4, x1: 303.6, z0: -7.5, z1: 7.5 }, EROOF = { x0: 329, x1: 350, z0: -14, z1: 18 };
const z4 = { smokes: [], fires: [], drone: null };
function dish(x, y, z, ry = 0) { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 6, 0, Math.PI * 2, 0, 0.6), new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide })); d.rotation.x = -Math.PI / 2 - 0.5; g.add(d);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.7), M.metal); arm.position.set(0, 0.15, 0.35); arm.rotation.x = 1.0; g.add(arm); const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9), M.metal); post.position.set(0, -0.45, -0.1); g.add(post);
  g.position.set(x, y + 0.9, z); g.rotation.y = ry; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); world.add(g); }
function laundry(a, b) { catenary(a, b, 0.35, 0.008); const cols = [0x8aa4c8, 0xe8e2d4, 0xc9a48a, 0x6a7fa8, 0xd8d0c0, 0x9a5a4a];
  for (let i = 1; i < 8; i++) { const t = i / 8; const p = a.clone().lerp(b, t); p.y -= Math.sin(Math.PI * t) * 0.35; const w = rr(0.35, 0.6), h = rr(0.45, 0.8);
    const c = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 1, 3), new THREE.MeshStandardMaterial({ color: pick(cols), roughness: 1, side: THREE.DoubleSide })); c.position.copy(p); c.position.y -= h / 2; c.lookAt(c.position.x + (b.z - a.z), c.position.y, c.position.z - (b.x - a.x)); c.rotation.x += rr(-0.1, 0.1); add(c, { hit: false }); } }
function railing(x, y, z, len, ry) { const g = new THREE.Group(); const bar = (w, h, d, px, py, pz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M.gun); m.position.set(px, py, pz); g.add(m); };
  bar(len, 0.04, 0.04, 0, 0.95, 0); bar(len, 0.03, 0.03, 0, 0.1, 0); for (let i = 0; i <= len / 0.12; i++) bar(0.018, 0.85, 0.018, -len / 2 + i * 0.12, 0.52, 0);
  for (let i = 0; i < len / 0.5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.01, 4, 12), M.gun); r.position.set(-len / 2 + 0.25 + i * 0.5, 0.75, 0); g.add(r); }
  g.position.set(x, y, z); g.rotation.y = ry; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); world.add(g); }
function crenRow(x0, x1, z, y, alongX = true) { const n = Math.floor(Math.abs(x1 - x0) / 0.9); for (let i = 0; i < n; i++) { const t = x0 + (x1 - x0) * (i + 0.5) / n; if (i % 2) continue; alongX ? box(0.55, 0.55, 0.45, M.plaster2, t, y + 0.27, z, { uv: 3, hit: false }) : box(0.45, 0.55, 0.55, M.plaster2, z, y + 0.27, t, { uv: 3, hit: false }); } }
{
  const GY = -9; // niveau de la rue en contrebas
  const g4 = new THREE.Mesh(new THREE.PlaneGeometry(420, 360), M.dirt); g4.rotation.x = -Math.PI / 2; g4.position.set(X4 + 160, GY, 0); add(g4, { shadow: false, hit: false });
  // --- notre toit-terrasse ---
  box(14, 9, 16, M.plaster, 297, GY / 2, 0, { uv: 4 }); footprints.push({ x: 297, z: 0, w: 14, d: 16 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 16), M.dirt); fl.rotation.x = -Math.PI / 2; fl.position.set(297, 0.004, 0); add(fl, { shadow: false });
  box(0.55, 1.15, 16.4, M.plaster2, 304.1, 0.57, 0, { uv: 3, collide: true }); box(0.7, 0.12, 16.6, M.plasterL, 304.1, 1.18, 0, { uv: 3 });
  box(14, 1.15, 0.5, M.plaster2, 297, 0.57, -8.1, { uv: 3, collide: true }); crenRow(290.5, 303.8, -8.1, 1.15);
  box(14, 1.15, 0.5, M.plaster2, 297, 0.57, 8.1, { uv: 3, collide: true }); box(0.5, 1.15, 16, M.plaster2, 290, 0.57, 0, { uv: 3, collide: true });
  sandbags(301.5, -6.2, 6, 3, Math.PI / 2 - 0.1); sandbags(296, -6.8, 5, 3, 0.05);
  crate(302.6, 6.4, 1.3, 0.1); crate(302.6, 6.4, 1.1, -0.15, 1.1); crate(293, 6.2, 1.1, 0.4); barrel(291.2, -6.8); barrel(291.8, -6.1);
  box(1.6, 2.4, 1.6, M.plaster2, 292.2, 1.2, 4.8, { uv: 3, collide: true }); box(0.9, 1.7, 0.1, M.darkwood, 292.2, 0.85, 3.98, { hit: false }); // cage d'escalier
  box(1.2, 0.9, 1.2, new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.6 }), 294.5, 2.9, 4.8, {}); // citerne
  dish(303.2, 1.15, 7.6, -1.8); antenna(291, 1.2, -7.6);
  // douilles au sol (déco)
  const shellG = new THREE.CylinderGeometry(0.006, 0.006, 0.045, 6), sim = new THREE.InstancedMesh(shellG, M.brass, 70);
  for (let i = 0; i < 70; i++) { dm4.position.set(rr(300.5, 303.6), 0.008, rr(-6, 6)); dm4.rotation.set(Math.PI / 2, 0, rr(0, 6)); dm4.scale.setScalar(1); dm4.updateMatrix(); sim.setMatrixAt(i, dm4.matrix); } world.add(sim);
  // --- maison voisine à gauche, plus haute (balcon fer forgé, tapis, porte, linge) ---
  box(15, 14.5, 9, M.plaster2, 298, GY + 7.25, -13, { uv: 4, collide: true }); footprints.push({ x: 298, z: -13, w: 15, d: 9 });
  box(15.4, 0.3, 9.4, M.plasterL, 298, 5.65, -13, { uv: 4 }); crenRow(290.5, 305.4, -8.6, 5.8);
  for (let i = 0; i < 8; i++) box(0.5, 0.18, 0.08, M.darkwood, 291.2 + i * 1.6, 4.9, -8.45, { hit: false });
  box(1.2, 2.3, 0.12, M.darkwood, 296.5, 1.15 + 0.02, -8.45, { hit: false }); box(1.5, 0.1, 0.8, new THREE.MeshStandardMaterial({ color: 0x6a3a28, roughness: 0.8 }), 296.5, 2.7, -8.1, { hit: false });
  railing(310, 1.0, -8.3, 4.2, 0); box(4.6, 0.15, 1.3, M.plaster2, 310, 0.95, -7.9, { uv: 3 }); box(5, 10, 8, M.plaster, 310.5, GY + 5, -12.6, { uv: 4 });
  for (const [x, i] of [[309, 0], [311.2, 1]]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.6, 1, 6), rugMats[i]); r.position.set(x, 1.55 - 0.4, -7.68); add(r, { hit: false }); }
  laundry(new THREE.Vector3(291.5, 3.2, -8.5), new THREE.Vector3(303, 3.0, -8.6)); laundry(new THREE.Vector3(305, 3.4, -8.8), new THREE.Vector3(318, 4.2, -6));
  antenna(300, 5.8, -15); dish(294, 5.8, -10, -1.4);
  // --- ville en contrebas : îlots de maisons, rue étroite le long de z≈0 ---
  const nearMats = [M.plaster, M.plaster2, M.plasterL];
  const blk = (x, z, w, d, top) => { const h = top - GY; box(w, h, d, pick(nearMats), x, GY + h / 2, z, { uv: 4, hit: Math.abs(x - 330) < 30 }); box(w + 0.25, 0.22, d + 0.25, M.plasterL, x, top + 0.05, z, { uv: 4, hit: false }); footprints.push({ x, z, w, d });
    if (rnd() < 0.5) crenRow(x - w / 2, x + w / 2, z - d / 2, top + 0.1); if (rnd() < 0.25) dish(x + rr(-w / 3, w / 3), top, z + rr(-d / 3, d / 3), rr(-2.5, -1)); if (rnd() < 0.3) antenna(x + rr(-w / 3, w / 3), top, z + rr(-d / 3, d / 3));
    for (let k = 0; k < Math.floor(w / 3); k++) if (rnd() < 0.7) box(0.08, 0.9, 0.7, M.hole, x - w / 2 - 0.03, top - rr(1.5, 2.5), z + rr(-d / 2 + 0.6, d / 2 - 0.6), { shadow: false, hit: false }); return top; };
  for (let x = 309; x < 328; x += rr(5, 7.5)) { blk(x + 2.5, rr(-9, -6.5), rr(4.5, 6.5), 7, rr(-4.5, -1.5)); blk(x + 2.5, rr(6.5, 9), rr(4.5, 6.5), 7, rr(-5, -2)); }
  for (let x = 352; x < 400; x += rr(6, 9)) { blk(x + 3, -7.5, rr(5, 7.5), 9, rr(-3, 2)); blk(x + 3, 7.5, rr(5, 7.5), 9, rr(-3.5, 1.5)); }
  for (let x = 312; x < 420; x += rr(7, 10)) for (const z of [-24, -36, 22, 34, 46]) if (rnd() < 0.8) blk(x + rr(0, 3), z + rr(-3, 3), rr(6, 9), rr(7, 10), rr(-5, 3) + (x - 312) * 0.02);
  // abri de toit avec auvent (comme sur la référence)
  for (const [x, z] of [[340, 18.5], [348, 18.5], [340, 26], [348, 26]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.6, 6), M.darkwood); p.position.set(x, 1.3, z); add(p, { hit: false }); }
  { const c = new THREE.Mesh(new THREE.PlaneGeometry(9, 8.4, 4, 4), M.cloth2); c.rotation.x = -Math.PI / 2 + 0.06; c.position.set(344, 2.65, 22.2); add(c, { hit: false }); }
  // --- toit ennemi (îlot relié par un sabat au-dessus de la rue) ---
  box(EROOF.x1 - EROOF.x0, -GY, EROOF.z1 - EROOF.z0, M.plaster2, (EROOF.x0 + EROOF.x1) / 2, GY / 2, (EROOF.z0 + EROOF.z1) / 2, { uv: 4 }); footprints.push({ x: 339.5, z: 2, w: 21, d: 32 });
  box(2.6, 4.5, 5.2, M.hole, EROOF.x0 - 0.2, GY + 2.25, 0, { shadow: false, hit: false }); // passage voûté de la rue sous le sabat
  box(0.45, 0.95, EROOF.z1 - EROOF.z0, M.plaster, EROOF.x0 + 0.2, 0.47, 2, { uv: 3 });
  for (const [x, z, w, d] of [[334, -9, 0.4, 3.2], [337, 3, 3.4, 0.4], [334, 12, 0.4, 3.6], [343, -3, 0.4, 4], [344, 12.5, 3.2, 0.4], [347, -11, 0.4, 3]]) box(w, 1.0, d, M.plaster, x, 0.5, z, { uv: 3 });
  for (const [x, z] of [[340, -6], [345.5, 6.5], [338.5, 15]]) crate(x, z, 1.1, rr(0, 1)); sandbags(332, 6.5, 4, 2, Math.PI / 2);
  box(3.2, 3, 3.2, M.plaster, 346.5, 1.5, -1, { uv: 3 }); box(3.2, 3, 3.2, M.plaster2, 336, 1.5, -12, { uv: 3 });
  // --- colline, ville haute, minaret, palmiers, montagnes ---
  const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xb28a5e, roughness: 1 }));
  hill.scale.set(110, 34, 140); hill.position.set(540, GY - 6, 70); world.add(hill);
  const im = [M.plaster, M.plaster2, M.plasterL].map(m => new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), m, 160)); const cnt = [0, 0, 0];
  for (let i = 0; i < 420; i++) { const x = rr(430, 640), z = rr(-40, 170); const dx = (x - 540) / 110, dz = (z - 70) / 140; const r = dx * dx + dz * dz; if (r > 0.95) continue; const y = GY - 6 + 34 * Math.sqrt(1 - r); const k = i % 3; if (cnt[k] >= 160) continue;
    const w = rr(5, 11), h = rr(5, 11); dm4.position.set(x, y + h / 2 - 2, z); dm4.rotation.set(0, rr(-0.2, 0.2), 0); dm4.scale.set(w, h, rr(5, 11)); dm4.updateMatrix(); im[k].setMatrixAt(cnt[k]++, dm4.matrix); }
  im.forEach((m, k) => { m.count = cnt[k]; m.castShadow = m.receiveShadow = true; world.add(m); });
  // muraille + ville basse lointaine (en face)
  const im2 = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M.plaster2, 220); let c2 = 0;
  for (let i = 0; i < 220; i++) { const x = rr(420, 560), z = rr(-160, -30); const h = rr(6, 14); dm4.position.set(x, GY + h / 2, z); dm4.rotation.set(0, rr(-0.2, 0.2), 0); dm4.scale.set(rr(6, 12), h, rr(6, 12)); dm4.updateMatrix(); im2.setMatrixAt(c2++, dm4.matrix); }
  im2.count = c2; im2.receiveShadow = true; world.add(im2);
  { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(6, 34, 6), M.minaret); b.position.y = 17; g.add(b); const c = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.7, 6.8), M.plasterL); c.position.y = 34.3; g.add(c);
    for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.9, 0.55), M.plasterL); k.position.set(i * 0.95, 35.1, s * 3.1); g.add(k); const k2 = k.clone(); k2.position.set(s * 3.1, 35.1, i * 0.95); g.add(k2); }
    const t2 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 6, 2.6), M.minaret); t2.position.y = 37.5; g.add(t2); const d = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.plasterL); d.position.y = 40.5; g.add(d);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3), M.metal); sp.position.y = 42.5; g.add(sp);
    g.position.set(470, 12, 48); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); world.add(g); }
  for (const [x, z, h, y] of [[360, -14, 13, GY], [384, 14, 14, GY], [402, -16, 12, GY], [455, 25, 11, 5], [490, 10, 10, 10], [318, 15.5, 15, GY], [330, 30, 12, GY]]) { const p = palm(x, z, h, rr(-0.08, 0.08)); p.position.y = y; }
  const mtn = new THREE.MeshStandardMaterial({ color: 0x9a7f6a, roughness: 1, flatShading: true });
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(rr(90, 160), rr(60, 110), 7), mtn); m.position.set(820 + rr(-40, 40), GY + 20, -330 + i * 75); m.rotation.y = rnd() * 6; world.add(m); }
  // colonnes de fumée noire + incendie
  for (const [x, z, n] of [[378, -26, 22], [366, 2, 14], [520, -60, 18]]) for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, color: i < n * 0.6 ? 0x2a2522 : 0x5a5048, transparent: true, opacity: 0.55, depthWrite: false }));
    const b = { x, z, y0: GY + 4 }; s.userData = { b, t: i / n }; scene.add(s); z4.smokes.push(s); }
  for (const [x, z] of [[378, -26], [366, 2]]) { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, color: 0xff7a20, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); f.position.set(x, GY + 5, z); f.scale.setScalar(4); scene.add(f); z4.fires.push(f);
    const l = new THREE.PointLight(0xff8030, 30, 30, 2); l.position.set(x, GY + 6, z); scene.add(l); }
  // drone ennemi (quadrirotor)
  { const g = new THREE.Group(), dmM = new THREE.MeshStandardMaterial({ color: 0x2a2c2e, roughness: 0.5, metalness: 0.4 }); const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.5), dmM); g.add(body);
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; const arm = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.06), dmM); arm.position.set(Math.cos(a) * 0.35, 0.02, Math.sin(a) * 0.35); arm.rotation.y = -a; g.add(arm);
      const rot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.01, 12), new THREE.MeshBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.45 })); rot.position.set(Math.cos(a) * 0.68, 0.1, Math.sin(a) * 0.68); g.add(rot); }
    const cam = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2020 })); cam.position.set(0, -0.12, 0); g.add(cam);
    g.scale.setScalar(1.6); scene.add(g); z4.drone = g; }
}
function updateZone4(dt, now) {
  const t = now * 0.001;
  for (const s of z4.smokes) { const u = s.userData; u.t = (u.t + dt * 0.035) % 1; const k = u.t; s.position.set(u.b.x + Math.sin(k * 5 + u.b.z) * 2 + k * 22, u.b.y0 + k * 45, u.b.z - k * 8); s.scale.setScalar(4 + k * 20); s.material.opacity = 0.6 * Math.sin(Math.PI * Math.min(1, k * 1.3)); }
  for (const f of z4.fires) { f.scale.setScalar(3.5 + Math.sin(t * 13 + f.id) * 0.6 + rnd() * 0.5); }
  if (z4.drone) { const a = t * 0.22; z4.drone.position.set(345 + Math.cos(a) * 28, 17 + Math.sin(t * 0.7) * 1.5, -6 + Math.sin(a) * 18); z4.drone.rotation.set(0.12, -a, 0.05); }
}

// ---------- physique joueur ----------
const pBox = new THREE.Box3();
function collide(p) {
  bounds(p, lastPZ);
  for (const b of colliders) { pBox.min.set(p.x - 0.3, p.y + 0.1, p.z - 0.3); pBox.max.set(p.x + 0.3, p.y + 1.6, p.z + 0.3);
    if (!pBox.intersectsBox(b)) continue;
    if (b.max.y - p.y < 0.45) { p.y = b.max.y; player.vel.y = 0; player.onGround = true; continue; }
    const dx1 = b.max.x - pBox.min.x, dx2 = pBox.max.x - b.min.x, dz1 = b.max.z - pBox.min.z, dz2 = pBox.max.z - b.min.z; const m = Math.min(dx1, dx2, dz1, dz2);
    if (m === dx1) p.x += dx1; else if (m === dx2) p.x -= dx2; else if (m === dz1) p.z += dz1; else p.z -= dz2; }
}


// ---------- post-traitement : HDR -> bloom -> étalonnage chaud, vignette, grain, flou de mouvement léger ----------
const RT = (w, h) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 0 });
const post = { main: RT(2, 2), a: RT(2, 2), b: RT(2, 2), prev: RT(2, 2) };
post.main.depthBuffer = true;
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsScene = new THREE.Scene();
const fsQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); fsScene.add(fsQuad);
const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const brightMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: VS,
  fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main(){ vec3 c=texture2D(t,vUv).rgb; float l=dot(c,vec3(.299,.587,.114)); gl_FragColor=vec4(c*smoothstep(1.4,3.,l),1.); }' });
const blurMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, dir: { value: new THREE.Vector2() } }, vertexShader: VS,
  fragmentShader: 'uniform sampler2D t; uniform vec2 dir; varying vec2 vUv; void main(){ vec3 c=texture2D(t,vUv).rgb*.227; c+=(texture2D(t,vUv+dir*1.384).rgb+texture2D(t,vUv-dir*1.384).rgb)*.316; c+=(texture2D(t,vUv+dir*3.23).rgb+texture2D(t,vUv-dir*3.23).rgb)*.07; gl_FragColor=vec4(c,1.); }' });
const finalMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, bloom: { value: null }, rays: { value: null }, prev: { value: null }, blurAmt: { value: 0 }, time: { value: 0 }, exposure: { value: 1.35 }, sat: { value: 0.86 }, px: { value: new THREE.Vector2(1e-3, 1e-3) }, raysCol: { value: new THREE.Color(1, .85, .6) } }, vertexShader: VS,
  fragmentShader: `uniform sampler2D t,bloom,prev,rays; uniform float blurAmt,time,exposure,sat; uniform vec2 px; uniform vec3 raysCol; varying vec2 vUv;
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
  void main(){
    vec2 cd=(vUv-.5)*px*1.6*length(vUv-.5)*2.;
    vec3 c=vec3(texture2D(t,vUv+cd).r,texture2D(t,vUv).g,texture2D(t,vUv-cd).b);       // aberration chromatique légère en bordure
    vec3 nb=texture2D(t,vUv+vec2(px.x,0.)).rgb+texture2D(t,vUv-vec2(px.x,0.)).rgb+texture2D(t,vUv+vec2(0.,px.y)).rgb+texture2D(t,vUv-vec2(0.,px.y)).rgb;
    c=max(c+(c-nb*.25)*.45,0.);                                                     // netteté (unsharp)
    c=mix(c,texture2D(prev,vUv).rgb,blurAmt);
    c+=texture2D(rays,vUv).rgb*raysCol;                                              // rayons de soleil volumétriques
    c+=texture2D(bloom,vUv).rgb*.55;
    c*=exposure; c=aces(c);
    c=pow(c,vec3(1./2.2));
    float l=dot(c,vec3(.299,.587,.114));
    c=mix(vec3(l),c,sat);                          // saturation (désaturé, rendu « photo »)
    c=(c-.5)*1.13+.5; c=mix(c,c*c*(3.-2.*c),.18);   // contraste + courbe en S douce
    c*=vec3(1.01,1.0,.985);                        // étalonnage légèrement chaud
    c=mix(c,c*vec3(.92,.9,.94),smoothstep(.45,0.,l)*.4); c=mix(c,c*vec3(1.03,1.,.94),smoothstep(.55,1.,l)*.5); // ombres neutres-brunes, hautes lumières chaudes
    vec2 d=vUv-.5; c*=1.-dot(d,d)*.55;              // vignette
    c+=(fract(sin(dot(vUv*vec2(12.9898,78.233)+time,vec2(1.)))*43758.5453)-.5)*.025; // grain
    gl_FragColor=vec4(clamp(c,0.,1.),1.);
  }` });
const raysMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, sunUv: { value: new THREE.Vector2(.5, .5) }, k: { value: 0 } }, vertexShader: VS,
  fragmentShader: `uniform sampler2D t; uniform vec2 sunUv; uniform float k; varying vec2 vUv;
  void main(){ vec2 d=(vUv-sunUv)/40.; vec2 uv=vUv; vec3 acc=vec3(0.); float w=1.;
    for(int i=0;i<40;i++){ uv-=d; vec3 c=texture2D(t,uv).rgb; float l=dot(c,vec3(.299,.587,.114)); acc+=c*smoothstep(1.1,2.6,l)*w; w*=.955; }
    gl_FragColor=vec4(acc/40.*k,1.); }` });
const raysRT = RT(2, 2);
const _sunV = new THREE.Vector3();
const copyMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: VS, fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor=texture2D(t,vUv); }' });
function postResize() {
  const pr = renderer.getPixelRatio(), w = Math.floor(innerWidth * pr), h = Math.floor(innerHeight * pr);
  post.main.setSize(w, h); post.prev.setSize(w, h); post.a.setSize(w >> 2, h >> 2); post.b.setSize(w >> 2, h >> 2); raysRT.setSize(w >> 2, h >> 2); finalMat.uniforms.px.value.set(1 / w, 1 / h);
}
function pass(mat, target) { fsQuad.material = mat; renderer.setRenderTarget(target); renderer.render(fsScene, fsCam); }
let lastYaw = 0, lastPitch = 0;
function renderPost(dt, now) {
  if (!window.__sunDisc) { const [c, g] = vcanvas(256); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,250,235,1)'); gr.addColorStop(0.12, 'rgba(255,236,190,1)'); gr.addColorStop(0.3, 'rgba(255,190,110,.45)'); gr.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; window.__sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: new THREE.Color(6, 5, 4), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); scene.add(window.__sunDisc); }
  { const sd = window.__sunDisc; sd.visible = zoneIdx === 3; if (sd.visible) { sd.position.copy(sun.position).sub(sun.target.position).normalize().multiplyScalar(700).add(camera.position); sd.scale.setScalar(260); } }
  renderScopeView(); syncVmLight();
  renderer.setRenderTarget(post.main); renderer.clear(); renderer.render(scene, camera); renderer.clearDepth();
  renderer.render(vmScene, vmCam);
  // rayons : position écran du soleil, intensité selon l'alignement regard/soleil
  _sunV.copy(sun.position).sub(sun.target.position).normalize().multiplyScalar(500).add(camera.position).project(camera);
  const facing = _sunV.z < 1 ? Math.max(0, 1 - Math.hypot(_sunV.x, _sunV.y) / 2.2) : 0;
  raysMat.uniforms.t.value = post.main.texture; raysMat.uniforms.sunUv.value.set(_sunV.x * .5 + .5, _sunV.y * .5 + .5);
  raysMat.uniforms.k.value = settings.quality === 'low' ? 0 : (window.RAYS_K ?? 1.6) * facing; pass(raysMat, raysRT); finalMat.uniforms.rays.value = raysRT.texture;
  brightMat.uniforms.t.value = post.main.texture; pass(brightMat, post.a);
  for (let i = 0; i < 2; i++) {
    blurMat.uniforms.t.value = post.a.texture; blurMat.uniforms.dir.value.set(1 / post.a.width, 0); pass(blurMat, post.b);
    blurMat.uniforms.t.value = post.b.texture; blurMat.uniforms.dir.value.set(0, 1 / post.a.height); pass(blurMat, post.a);
  }
  const turn = Math.abs(player.yaw - lastYaw) + Math.abs(player.pitch - lastPitch); lastYaw = player.yaw; lastPitch = player.pitch;
  Object.assign(finalMat.uniforms, {}); finalMat.uniforms.t.value = post.main.texture; finalMat.uniforms.bloom.value = post.a.texture; finalMat.uniforms.prev.value = post.prev.texture;
  finalMat.uniforms.blurAmt.value = settings.quality === 'low' ? 0 : Math.min(0.35, turn * 6); finalMat.uniforms.time.value = (now % 1000) / 1000;
  pass(finalMat, null);
  if (settings.quality !== 'low') { copyMat.uniforms.t.value = post.main.texture; pass(copyMat, post.prev); }
  renderer.setRenderTarget(null);
}

let lastPZ = 0;

// =====================================================================
// v11 — NOUVELLE ZONE « LE RIAD » (entre la kasbah et les toits) — patio à arcades, fontaine, orangers
// =====================================================================
const RX = -300, RZ = 0; // centre du patio
const RIAD = { x0: RX - 10.55, x1: RX + 10.55, z0: RZ - 12.55, z1: RZ + 12.55, vz: RZ + 17.2 };
function bejmatTex() { // sol : briquettes de terre cuite en chevrons + petits carreaux de zellige
  const S = 512, [c, g] = canvas(S); g.fillStyle = '#8a5a3c'; g.fillRect(0, 0, S, S);
  const bw = 48, bh = 16;
  for (let y = -S; y < 2 * S; y += bh) for (let x = -S; x < 2 * S; x += bw) {
    const k = ((x / bw) + (y / bh)) & 1; g.save(); g.translate(x + (y / bh % 2) * bw / 2, y); g.rotate(k ? Math.PI / 4 : -Math.PI / 4);
    const l = rr(-14, 10); g.fillStyle = `rgb(${172 + l},${104 + l * 0.8},${70 + l * 0.6})`; g.fillRect(1, 1, bw - 2, bh - 2); g.restore(); }
  for (let y = 0; y < S; y += 64) for (let x = 0; x < S; x += 64) { g.fillStyle = (x + y) % 128 ? '#1f6f73' : '#e8dcc2'; g.save(); g.translate(x + 32, y + 32); g.rotate(Math.PI / 4); g.fillRect(-6, -6, 12, 12); g.restore(); }
  noise(g, S, S, 9000, 0.22, ['#000', '#fff', '#5a3a24']); return c;
}
function stuccoTex() { // frise de stuc sculpté (muqarnas simplifiés + entrelacs)
  const W = 256, H = 64, [c, g] = canvas(W, H); g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#a8977a'; g.lineWidth = 2;
  for (let x = 0; x < W; x += 16) { g.beginPath(); g.arc(x + 8, 22, 7, Math.PI, 0); g.stroke(); g.beginPath(); g.moveTo(x, 22); g.lineTo(x, 34); g.stroke(); }
  for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x, 50); g.lineTo(x + 16, 38); g.lineTo(x + 32, 50); g.lineTo(x + 16, 62); g.closePath(); g.stroke(); }
  g.fillStyle = '#b9a888'; g.fillRect(0, 0, W, 4); g.fillRect(0, 34, W, 3); noise(g, W, H, 1500, 0.2, ['#000', '#fff']); return c;
}
function greenTileTex() { // tuiles vernissées vertes
  const S = 128, [c, g] = canvas(S); for (let x = 0; x < S; x += 16) { const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, '#1d4a33'); gr.addColorStop(0.5, '#3f8a5e'); gr.addColorStop(1, '#173d2a'); g.fillStyle = gr; g.fillRect(x, 0, 16, S); }
  g.fillStyle = 'rgba(0,0,0,0.35)'; for (let y = 0; y < S; y += 32) g.fillRect(0, y, S, 3); noise(g, S, S, 800, 0.25, ['#000', '#cfe']); return c;
}
const TR = { bej: tex(bejmatTex(), 1), stuc: tex(stuccoTex(), 1), tile: tex(greenTileTex(), 1) }; TR.zd = T.zellige.clone(); TR.zd.repeat.set(1, 1); TR.zd.needsUpdate = true;
const MR = {
  floor: new THREE.MeshStandardMaterial({ map: TR.bej, bumpMap: TR.bej, bumpScale: 1.2, roughness: 0.85 }),
  arc: new THREE.MeshStandardMaterial({ map: T.plasterL, bumpMap: T.plasterLH, bumpScale: 1.0, color: 0xf2e6d0, roughness: 0.95 }),
  wall: new THREE.MeshStandardMaterial({ map: T.plaster, bumpMap: T.plasterH, bumpScale: 1.2, color: 0xe8c9a0, roughness: 0.95 }),
  zd: new THREE.MeshStandardMaterial({ map: TR.zd, roughness: 0.35, metalness: 0.05 }),
  stuc: new THREE.MeshStandardMaterial({ map: TR.stuc, bumpMap: TR.stuc, bumpScale: 2, roughness: 0.9 }),
  tile: new THREE.MeshStandardMaterial({ map: TR.tile, roughness: 0.4, metalness: 0.1 }),
  cedar: new THREE.MeshStandardMaterial({ map: T.wood, color: 0x8a5634, roughness: 0.8 }),
  water: new THREE.MeshStandardMaterial({ color: 0x2f5f66, roughness: 0.08, metalness: 0.35 }),
  foliage: new THREE.MeshStandardMaterial({ color: 0x35542a, roughness: 0.85, flatShading: true }),
  orange: new THREE.MeshStandardMaterial({ color: 0xe8801c, roughness: 0.6 }),
  door: new THREE.MeshStandardMaterial({ map: T.wood, color: 0x5a3a22, roughness: 0.85 }),
};
TR.stuc.wrapT = THREE.ClampToEdgeWrapping;
// façade d'arcades (arcs outrepassés) — une seule géométrie extrudée ; les piliers deviennent des obstacles
function arcade(cx, cz, len, H, n, w, spring, thick, ry, upper = false) {
  const s = new THREE.Shape(), r = w / 2, pitch = len / n; s.moveTo(-len / 2, 0);
  for (let i = 0; i < n; i++) { const xc = -len / 2 + pitch * (i + 0.5), cy = spring + 1.08 * r * Math.sin(0.35);
    s.lineTo(xc - r, 0); s.lineTo(xc - r, spring); s.absarc(xc, cy, r * 1.08, Math.PI + 0.35, -0.35, true); s.lineTo(xc + r, spring); s.lineTo(xc + r, 0); }
  s.lineTo(len / 2, 0); s.lineTo(len / 2, H); s.lineTo(-len / 2, H); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -thick / 2); worldUV(g, 4);
  const m = new THREE.Mesh(g, MR.arc); m.position.set(cx, upper ? 4.6 : 0, cz); m.rotation.y = ry; add(m);
  // piliers : obstacles + soubassement en zellige + chapiteau
  const c = Math.cos(ry), sn = Math.sin(ry);
  for (let i = 0; i <= n; i++) { const lx = -len / 2 + pitch * i, pw = (i === 0 || i === n) ? (pitch - w) : (pitch - w);
    const wx = cx + lx * c, wz = cz - lx * sn;
    if (!upper) {
      const zb = new THREE.Mesh(new THREE.BoxGeometry(pw * (i === 0 || i === n ? 0.5 : 1) + 0.04, 1.15, thick + 0.04), MR.zd); worldUV(zb.geometry, 1); zb.position.set(wx + (i === 0 ? 1 : i === n ? -1 : 0) * pw * 0.25 * c, 0.575, wz - (i === 0 ? 1 : i === n ? -1 : 0) * pw * 0.25 * sn); zb.rotation.y = ry; add(zb, { shadow: false });
      const cap = new THREE.Mesh(new THREE.BoxGeometry(pw * (i === 0 || i === n ? 0.5 : 1) + 0.12, 0.16, thick + 0.12), MR.stuc); cap.position.set(zb.position.x, spring - 0.05, zb.position.z); cap.rotation.y = ry; add(cap, { shadow: false });
      const hw = (i === 0 || i === n) ? pw * 0.5 : pw * 0.5; colliders.push(new THREE.Box3(new THREE.Vector3(wx - (Math.abs(c) > 0.5 ? hw : thick / 2), 0, wz - (Math.abs(c) > 0.5 ? thick / 2 : hw)), new THREE.Vector3(wx + (Math.abs(c) > 0.5 ? hw : thick / 2), 4, wz + (Math.abs(c) > 0.5 ? thick / 2 : hw))));
      contactShadow(wx, wz, Math.abs(c) > 0.5 ? pw : thick, Math.abs(c) > 0.5 ? thick : pw, 0);
    } else if (i < n) { // garde-corps en bois ajouré (moucharabieh) dans chaque baie de l'étage
      const bx2 = -len / 2 + pitch * (i + 0.5), px = cx + bx2 * c, pz = cz - bx2 * sn;
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.9), M.lattice); p.position.set(px, 4.6 + 0.47, pz); p.rotation.y = ry; add(p, { hit: false });
      const rail2 = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.14), MR.cedar); rail2.position.set(px, 4.6 + 0.95, pz); rail2.rotation.y = ry; add(rail2, { shadow: false });
    }
  }
  // bandeau de stuc sculpté au-dessus des arcs
  const fr = new THREE.Mesh(new THREE.BoxGeometry(len + thick, 0.5, thick + 0.06), MR.stuc); fr.geometry.attributes.uv.array.forEach((v, k, a) => { if (k % 2 === 0) a[k] = v * len / 2.2; }); fr.position.set(cx, (upper ? 4.6 : 0) + H - 0.32, cz); fr.rotation.y = ry; add(fr, { shadow: false });
  return m;
}
(function buildRiad() {
  const GX = 8.4, GZ = 10.4, WX = 11.2, WZ = 13.2, H1 = 4.6, H2 = 3.7, TH = 0.55;
  // sol en bejmat (patio + galeries)
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2 * WX, 2 * WZ + 5), MR.floor); fl.rotation.x = -Math.PI / 2; fl.position.set(RX, 0.002, RZ + 2.5); TR.bej.repeat.set(WX / 1.6, (2 * WZ + 5) / 3.2); add(fl, { shadow: false });
  // arcades rez-de-chaussée (6 baies E/O, 5 baies N/S) + étage
  arcade(RX, RZ + GZ, 2 * GX + TH, H1, 5, 2.3, 2.55, TH, 0); arcade(RX, RZ - GZ, 2 * GX + TH, H1, 5, 2.3, 2.55, TH, 0);
  arcade(RX - GX, RZ, 2 * GZ - TH, H1, 6, 2.3, 2.55, TH, Math.PI / 2); arcade(RX + GX, RZ, 2 * GZ - TH, H1, 6, 2.3, 2.55, TH, Math.PI / 2);
  arcade(RX, RZ + GZ, 2 * GX + TH, H2, 5, 1.7, 2.4, TH, 0, true); arcade(RX, RZ - GZ, 2 * GX + TH, H2, 5, 1.7, 2.4, TH, 0, true);
  arcade(RX - GX, RZ, 2 * GZ - TH, H2, 6, 1.7, 2.4, TH, Math.PI / 2, true); arcade(RX + GX, RZ, 2 * GZ - TH, H2, 6, 1.7, 2.4, TH, Math.PI / 2, true);
  // plafonds de galerie en cèdre (rez + étage) et toits de tuiles vertes débordants
  const top = H1 + H2;
  for (const [x, z, w, d] of [[RX, RZ + (GZ + WZ) / 2, 2 * WX, WZ - GZ], [RX, RZ - (GZ + WZ) / 2, 2 * WX, WZ - GZ], [RX - (GX + WX) / 2, RZ, WX - GX, 2 * GZ], [RX + (GX + WX) / 2, RZ, WX - GX, 2 * GZ]]) {
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, d), MR.cedar); c1.position.set(x, H1 - 0.1, z); add(c1);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, d), MR.cedar); c2.position.set(x, top, z); add(c2); }
  for (const [x, z, w, ry] of [[RX, RZ + GZ - 0.55, 2 * GX + 2.4, 0], [RX, RZ - GZ + 0.55, 2 * GX + 2.4, Math.PI], [RX - GX + 0.55, RZ, 2 * GZ + 2.4, -Math.PI / 2], [RX + GX - 0.55, RZ, 2 * GZ + 2.4, Math.PI / 2]]) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, 1.9), MR.tile); TR.tile.repeat.set(w / 1.2, 1); t.rotation.order = 'YXZ'; t.rotation.y = ry; t.rotation.x = 0.42; t.position.set(x, top + 0.45, z); add(t);
    const eave = new THREE.Mesh(new THREE.BoxGeometry(w, 0.18, 0.3), MR.cedar); eave.rotation.y = ry; eave.position.set(x + (ry === -Math.PI / 2 ? 0.75 : ry === Math.PI / 2 ? -0.75 : 0), top + 0.05, z + (ry === 0 ? -0.75 : ry === Math.PI ? 0.75 : 0)); add(eave, { shadow: false }); }
  // murs extérieurs (haut, enduit ocre) + soubassement zellige + portes cloutées
  const ow = (w, d, x, z) => { box(w, top + 1.2, d, MR.wall, x, (top + 1.2) / 2, z, { uv: 4, collide: true, noContact: true }); footprints.push({ x, z, w, d }); };
  ow(0.6, 2 * WZ, RX - WX - 0.3, RZ); ow(0.6, 2 * WZ, RX + WX + 0.3, RZ);
  ow(2 * WX + 1.2, 0.6, RX, RZ - WZ - 0.3);
  ow(WX - 1.1 + 0.6, 0.6, RX - (WX + 1.1) / 2 - 0.3, RZ + WZ + 0.3); ow(WX - 1.1 + 0.6, 0.6, RX + (WX + 1.1) / 2 + 0.3, RZ + WZ + 0.3);
  for (const [x, z, w, d] of [[RX - WX + 0.03, RZ, 0.06, 2 * WZ], [RX + WX - 0.03, RZ, 0.06, 2 * WZ], [RX, RZ - WZ + 0.03, 2 * WX, 0.06]]) { const zb = new THREE.Mesh(new THREE.BoxGeometry(w, 1.2, d), MR.zd); worldUV(zb.geometry, 1); zb.position.set(x, 0.6, z); add(zb, { shadow: false }); contactShadow(x, z, Math.max(w, 0.1), Math.max(d, 0.1)); }
  const door = (x, z, ry, dark = false) => { const f = new THREE.Mesh(new THREE.ExtrudeGeometry(horseshoeShape(1.7, 3.0, 0.85), { depth: 0.08, bevelEnabled: false }), dark ? M.hole : MR.door); f.position.set(x, 0, z); f.rotation.y = ry; add(f, { shadow: false });
    if (!dark) for (let i = 0; i < 18; i++) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.025, 5, 4), M.brass); n.position.set(-0.6 + (i % 6) * 0.24, 0.5 + Math.floor(i / 6) * 0.8, 0.09); f.add(n); }
    const fr2 = new THREE.Mesh(new THREE.ExtrudeGeometry(horseshoeShape(2.1, 3.25, 1.05), { depth: 0.04, bevelEnabled: false }), MR.zd); fr2.position.set(0, 0, -0.03); f.add(fr2); };
  door(RX - WX + 0.04, RZ - 5.2, Math.PI / 2); door(RX - WX + 0.04, RZ + 5.2, Math.PI / 2, true); door(RX + WX - 0.04, RZ - 5.2, -Math.PI / 2, true); door(RX + WX - 0.04, RZ + 5.2, -Math.PI / 2);
  door(RX, RZ - WZ + 0.04, 0, true); // porte nord (arrivée des renforts)
  // vestibule d'entrée (sud) — couloir coudé sombre
  box(0.5, 4.2, 4.6, MR.wall, RX - 1.35, 2.1, RZ + WZ + 2.6, { uv: 4, noContact: true }); box(0.5, 4.2, 4.6, MR.wall, RX + 1.35, 2.1, RZ + WZ + 2.6, { uv: 4, noContact: true });
  box(3.2, 0.4, 4.6, MR.cedar, RX, 4.2, RZ + WZ + 2.6); box(3.2, 4.2, 0.5, MR.wall, RX, 2.1, RZ + WZ + 5.1, { uv: 4, noContact: true });
  // fontaine octogonale en zellige
  const b1 = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 0.62, 8), MR.zd); worldUV(b1.geometry, 1); b1.position.set(RX, 0.31, RZ); add(b1, { collide: true });
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.82, 1.82, 0.08, 8), MR.arc); rim.position.set(RX, 0.64, RZ); add(rim);
  const wt = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.62, 0.02, 8), MR.water); wt.position.set(RX, 0.58, RZ); add(wt, { shadow: false });
  lathe([[0, 0], [0.14, 0], [0.1, 0.5], [0.12, 0.62], [0.55, 0.72], [0.6, 0.8], [0.06, 0.82], [0.05, 1.05], [0.1, 1.12], [0.0, 1.2]], MR.arc, RX, 0.58, RZ, 16);
  contactShadow(RX, RZ, 3.4, 3.4);
  // orangers dans des bacs carrés bordés de zellige
  for (const [dx, dz] of [[-4.3, -5.4], [4.3, -5.4], [-4.3, 5.4], [4.3, 5.4]]) { const x = RX + dx, z = RZ + dz;
    const bac = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.5, 1.7), MR.zd); worldUV(bac.geometry, 1); bac.position.set(x, 0.25, z); add(bac, { collide: true }); contactShadow(x, z, 1.7, 1.7);
    const soil = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.02, 1.5), M.hole); soil.position.set(x, 0.5, z); add(soil, { shadow: false, hit: false });
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 1.9, 6), M.trunk); tr.position.set(x, 1.4, z); tr.rotation.z = rr(-0.08, 0.08); add(tr);
    for (let k = 0; k < 5; k++) { const cg = new THREE.IcosahedronGeometry(rr(0.65, 0.9), 1); const P = cg.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) * rr(0.85, 1.15), P.getY(i) * rr(0.75, 1.05), P.getZ(i) * rr(0.85, 1.15)); cg.computeVertexNormals();
      const cn = new THREE.Mesh(cg, MR.foliage); cn.position.set(x + rr(-0.6, 0.6), 2.55 + rr(-0.15, 0.45), z + rr(-0.6, 0.6)); add(cn); }
    for (let k = 0; k < 14; k++) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), MR.orange); const a = rnd() * 6.28, rr2 = rr(0.75, 1.15); o.position.set(x + Math.cos(a) * rr2, 2.2 + rnd() * 1.0, z + Math.sin(a) * rr2); add(o, { shadow: false, hit: false }); } }
  // galeries : lanternes, jarres, banquettes, tapis
  for (const z of [-7, 0, 7]) { lantern(RX - (GX + WX) / 2, H1 - 0.2, RZ + z, z === 0); lantern(RX + (GX + WX) / 2, H1 - 0.2, RZ + z, false); }
  jar(RX - WX + 0.6, RZ - 9.5, 1.4); jar(RX - WX + 0.7, RZ - 8.6, 1); jar(RX + WX - 0.6, RZ + 9.6, 1.3); jar(RX + WX - 0.7, RZ - 1.8, 1.5);
  crate(RX + 9.6, RZ + 1.6); crate(RX - 9.7, RZ + 8.6); sandbags(RX + 2.6, RZ - 8.2, 6, 2, 0);
  const sofa = (x, z, w, d) => { const s = new THREE.Mesh(new THREE.BoxGeometry(w, 0.42, d), rugMats[1]); s.position.set(x, 0.21, z); add(s, { collide: true }); };
  sofa(RX - WX + 0.5, RZ + 1.5, 0.8, 3.6); sofa(RX + WX - 0.5, RZ + 6.5, 0.8, 3.0);
  // ombre du patio : légère poussière lumineuse sous les arcades (rayons)
  // ligne d'horizon : maisons voisines + minaret au-dessus des toits
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, d = rr(19, 30), x = RX + Math.cos(a) * d * 1.1, z = RZ + Math.sin(a) * d, h = rr(10, 14.5), w = rr(6, 11);
    box(w, h, rr(6, 10), pick([M.plaster, M.plaster2, M.plasterL]), x, h / 2, z, { uv: 4, noContact: true, hit: false }); }
  { const mx = RX + 17, mz = RZ - 24, mh = 26; const mn = new THREE.Mesh(new THREE.BoxGeometry(4, mh, 4), M.minaret); mn.position.set(mx, mh / 2, mz); add(mn, { hit: false });
    const lan = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4, 2.2), M.minaret); lan.position.set(mx, mh + 2, mz); add(lan, { hit: false });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 6, 0, 6.3, 0, Math.PI / 2), MR.tile); dome.position.set(mx, mh + 4, mz); add(dome, { hit: false });
    const tz = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.7, 4.3), MR.zd); tz.position.set(mx, mh - 0.6, mz); add(tz, { hit: false }); }
})();

// =====================================================================
// v3 — DÉROULÉ DE MISSION, IA, GRENADES, MORT/RÉAPPARITION, HEURE DU JOUR
// =====================================================================
const stats = { kills: 0, shots: 0, hits: 0, t0: performance.now() };
const UP = new THREE.Vector3(0, 1, 0);
const ZONES = [
  { id: 1, name: 'CLEAR THE MARKET SOUK', obj: new THREE.Vector3(0, 1.5, 9), cp: [0.3, 42, 0],
    enemies: [[0.4, 12.5], [-2.1, 14.5], [2.2, 16.5], [-0.8, 19.8], [1.6, 9.0], [-1.6, 8.2]],
    allies: [[-1.9, 25.6], [1.5, 28.6]], covers: [[0.6, 11.9], [1.8, 14.2], [-0.6, 16.3], [-1.4, 9.4], [2.2, 9.6], [-2.0, 19.0], [0.0, 17.2]],
    sun: [-6, 50, 8], sunCol: 0xfff4e4, fog: 0xc4baa6, fogD: 0.012, expo: 1.0 },
  { id: 2, name: 'SECURE THE COURTYARD', obj: new THREE.Vector3(0, 1.5, -36), cp: [0.3, 4, 0],
    enemies: [[-0.8, -23.5], [2.2, -26], [-2.6, -28], [1.2, -20.5], [0.2, -29.0]],
    allies: [[-2.0, -1.5], [-0.6, -4.5]], covers: [[1.4, -11.0], [2.6, -9.6], [-1.6, -20.4], [-2.2, -15.8], [2.4, -17.6], [0.8, -24.5]],
    sun: [-26, 34, 10], sunCol: 0xfff4ea, fog: 0xccc4b4, fogD: 0.011, expo: 1.2, sat: 0.74 },
  { id: 3, name: 'DEFEND THE KASBAH GATE', obj: new THREE.Vector3(0, 1.5, -79), defend: new THREE.Vector3(0, 0, -48), cp: [0, -40, 0],
    enemies: [], allies: [[-3.4, -48.8], [-7.6, -59.6], [3.0, -48.6]],
    covers: [[-6.3, -73], [7.5, -67.5], [16, -75], [-17, -74.5], [0.5, -71], [12, -68.5], [-10, -70], [18.5, -61.5], [-18.6, -60], [5, -62]],
    sun: [-30, 26, 22], sunCol: 0xffe6c4, fog: 0xd2c3a6, fogD: 0.009, expo: 1.2 },
  { id: 4, name: 'SECURE THE OVERLOOK', obj: new THREE.Vector3(339, 1.5, 2), cp: [296.5, -1, -1.22],
    enemies: [[338, -6], [341, 4], [336, 12], [344, -10], [347, 8]], allies: [[302.9, -2.6], [302.9, 2.8]],
    covers: [[334.6, -9], [337, 2.4], [334.6, 12], [343.6, -3], [344, 12.0], [347.6, -11], [340, -5.2], [345.5, 7.2], [338.5, 14.2], [331.5, 5.2]],
    sun: [72, 13, 26], sunCol: 0xffb060, fog: 0xe8b98a, fogD: 0.0032, expo: 1.18 },
  { id: 5, name: 'CLEAR THE RIAD', obj: new THREE.Vector3(RX, 1.5, RZ - 12), cp: [RX, RZ + 16.4, 0],
    enemies: [[RX - 2, RZ - 6.5], [RX + 3.2, RZ - 8.6], [RX - 6.4, RZ - 9.4], [RX + 7.0, RZ - 3.5], [RX - 1, RZ - 11.2], [RX + 5.6, RZ + 1.5]],
    allies: [[RX - 1.4, RZ + 12.2], [RX + 1.4, RZ + 12.6]],
    covers: [[RX - 1.9, RZ - 1.6], [RX + 1.9, RZ - 1.6], [RX - 4.3, RZ - 6.6], [RX + 4.3, RZ - 6.6], [RX - 4.3, RZ + 4.2], [RX + 4.3, RZ + 4.2], [RX - 7.6, RZ - 7.0], [RX + 7.6, RZ - 3.5], [RX + 2.6, RZ - 9.2], [RX - 9.6, RZ + 7.6], [RX + 9.6, RZ + 2.6], [RX - 5, RZ - 9.6]],
    sun: [-24, 30, -9], sunCol: 0xffdcae, fog: 0xd9c4a2, fogD: 0.006, expo: 1.12, sat: 0.84 },
];
let zoneIdx = 0, zone = ZONES[0], wave = 0, waveT = 0, missionDone = false, deadT = 0, gateOpen = false;
const allyMat = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending });
function setObjective(z) {
  objective.copy(z.obj); $('objective').innerHTML = '<b>OBJECTIVE:</b> ' + z.name;
  sunOff.set(...z.sun); sun.color.setHex(z.sunCol); scene.fog.color.setHex(z.fog); scene.fog.density = z.fogD; finalMat.uniforms.exposure.value = z.expo; finalMat.uniforms.sat.value = z.sat ?? 0.86;
}
function clearActors(list) { for (const a of list) scene.remove(a); list.length = 0; }
function poseKneel(s, k) { const u = s.userData; u.kneel = k; }
function startZone(i, fromCheckpoint = false) {
  zoneIdx = i; zone = ZONES[i]; wave = 0; waveT = 3; gateOpen = false;
  clearActors(enemies); if (fromCheckpoint || i === 0) { clearActors(allies); zone.allies.forEach(([x, z], k) => { const a = spawnAlly(x, z, 0); a.userData.slot = k; }); }
  zone.enemies.forEach(([x, z]) => mkEnemy(x, z));
  setObjective(zone); notify(i === 2 ? 'HOLD THE GATE' : 'OBJECTIVE UPDATED', 2200);
}
function mkEnemy(x, z, flank = false) {
  const e = spawnEnemy(x, z); e.rotation.y = 0; Object.assign(e.userData, { hp: 100, state: 'move', dest: null, t: rr(0, 2), flank, los: false, losT: 0 });
  pickCover(e); return e;
}
function pickCover(e) {
  const cs = zone.covers; let best = null, bd = 1e9;
  for (const c of cs) { const taken = enemies.some(o => o !== e && !o.userData.dead && o.userData.dest && Math.hypot(o.userData.dest.x - c[0], o.userData.dest.z - c[1]) < 0.8); if (taken) continue;
    const d = Math.hypot(c[0] - e.position.x, c[1] - e.position.z) + rr(0, 4) + (e.userData.flank ? -Math.abs(c[0]) * 1.5 : 0); if (d < bd) { bd = d; best = c; } }
  e.userData.dest = best ? new THREE.Vector3(best[0], 0, best[1]) : e.position.clone(); e.userData.state = 'move';
}
function bounds(p, prevZ) {
  if (p.x < -250) { p.x = THREE.MathUtils.clamp(p.x, RIAD.x0, RIAD.x1); p.z = THREE.MathUtils.clamp(p.z, RIAD.z0, RIAD.vz); if (p.z > RIAD.z1 + 0.15) p.x = THREE.MathUtils.clamp(p.x, RX - 1.05, RX + 1.05); return; }
  if (p.x > 250) { if (p.x > 320) { p.x = THREE.MathUtils.clamp(p.x, EROOF.x0 + 0.6, EROOF.x1 - 0.4); p.z = THREE.MathUtils.clamp(p.z, EROOF.z0 + 0.4, EROOF.z1 - 0.4); } else { p.x = THREE.MathUtils.clamp(p.x, ROOF4.x0, ROOF4.x1); p.z = THREE.MathUtils.clamp(p.z, ROOF4.z0, ROOF4.z1); } return; }
  // souk / ruelle : couloir ; arche : passage étroit ; place : grande zone
  if (p.z > -30) { p.x = THREE.MathUtils.clamp(p.x, -ALLEY + 0.35, ALLEY - 0.35); p.z = Math.min(p.z, 46); }
  else if (p.z > -31.9) { if (Math.abs(p.x) > 1.35) { if (prevZ >= -30) p.z = -29.99; else p.z = -31.91; } }
  else if (gateOpen && p.z < PLAZA.z1) { if (prevZ >= PLAZA.z1 && Math.abs(p.x) > 1.3) p.z = PLAZA.z1; else { p.x = THREE.MathUtils.clamp(p.x, -1.3, 1.3); p.z = Math.max(p.z, -88); } }
  else { p.x = THREE.MathUtils.clamp(p.x, -PLAZA.x, PLAZA.x); p.z = Math.max(p.z, PLAZA.z1); if (p.z > -32.2 && Math.abs(p.x) > 1.35) p.z = -32.2; }
}
const losRay = new THREE.Raycaster();
function hasLOS(from, to) { const d = to.clone().sub(from); const len = d.length(); losRay.set(from, d.normalize()); losRay.far = len - 0.5; return !losRay.intersectObjects(solid, false).length; }
const tmpV = new THREE.Vector3(), headV = new THREE.Vector3();
function walkAnim(s, moving, now) { const u = s.userData, ph = now * 0.011 + s.id, k = moving ? Math.sin(ph) * 0.55 : 0;
  u.legL.rotation.x = k; u.legR.rotation.x = -k; s.position.y = 0;
  if (u.kneeL) { u.kneeL.rotation.x = moving ? -Math.max(0, Math.sin(ph + 1.2)) * 0.9 : -0.05; u.kneeR.rotation.x = moving ? -Math.max(0, Math.sin(ph + 1.2 + Math.PI)) * 0.9 : -0.05; }
  if (u.kneel && !moving) { // genou droit à terre, jambe gauche en avant (pose de tir à genou)
    s.position.y = -0.38; u.legL.rotation.x = 1.45; u.legR.rotation.x = -0.1; if (u.kneeL) { u.kneeL.rotation.x = -1.45; u.kneeR.rotation.x = -1.45; } } }
function updateEnemies(dt, now) {
  for (const e of enemies) {
    const u = e.userData;
    if (u.dead) { e.rotation.x = Math.max(-Math.PI / 2, e.rotation.x - dt * 4); e.position.y = Math.max(-0.1, e.position.y - dt); continue; }
    e.rotation.y = Math.atan2(camera.position.x - e.position.x, camera.position.z - e.position.z) + Math.PI;
    if (SHOT) { enemyFire(e, dt); continue; }
    u.t -= dt;
    if (u.state === 'move' && u.dest) { tmpV.copy(u.dest).sub(e.position); tmpV.y = 0; const d = tmpV.length();
      if (d > 0.3) { e.position.addScaledVector(tmpV.normalize(), Math.min(d, dt * (u.flank ? 3.4 : 2.6))); walkAnim(e, true, now); } else { u.state = 'cover'; u.t = rr(1, 3); poseKneel(e, true); } }
    else if (u.state === 'cover') { walkAnim(e, false, now); const peek = (now * 0.001 + e.id) % 4 < 2.4; e.position.y = peek ? 0 : -0.32;
      if (peek) { u.losT -= dt; if (u.losT <= 0) { u.losT = 0.45; headV.copy(e.position).y += 1.5; u.los = hasLOS(headV, camera.position); } if (u.los) enemyFire(e, dt); }
      if (u.t <= 0) { u.t = rr(5, 9); if (rnd() < 0.4) { u.flank = u.flank || rnd() < 0.3; pickCover(e); poseKneel(e, false); } } }
    if (zoneIdx >= 2) bounds(e.position, e.position.z);
  }
}
function updateAllies(dt, now) {
  const live = enemies.filter(e => !e.userData.dead);
  allies.forEach((a, i) => {
    const u = a.userData;
    let tgt = null, td = 45; for (const e of live) { const d = e.position.distanceTo(a.position); if (d < td) { td = d; tgt = e; } }
    if (!SHOT) {
      const back = zoneIdx >= 2 ? (zone.allies[i] ? new THREE.Vector3(zone.allies[i][0], 0, zone.allies[i][1]) : player.pos) : player.pos.clone().add(new THREE.Vector3((i ? 1.3 : -1.6), 0, -(2.5 + i * 2.2)).applyAxisAngle(UP, player.yaw));
      if (zoneIdx < 2 && tgt) back.z = Math.max(back.z, tgt.position.z + 7);
      bounds(back, back.z); tmpV.copy(back).sub(a.position); tmpV.y = 0; const d = tmpV.length();
      if (d > 1.4) { a.position.addScaledVector(tmpV.normalize(), Math.min(d, dt * 4.4)); walkAnim(a, true, now); poseKneel(a, false); }
      else { poseKneel(a, !!tgt && i % 2 === 0); walkAnim(a, false, now); }
    }
    if (tgt) { a.rotation.y = Math.atan2(tgt.position.x - a.position.x, tgt.position.z - a.position.z) + Math.PI;
      u.cd = (u.cd ?? rr(0.3, 1.2)) - dt; if (u.cd <= 0) { u.cd = rr(0.1, 0.18); if (rnd() < 0.12) u.cd = rr(0.8, 1.6);
        const from = a.position.clone().add(new THREE.Vector3(0.08, 1.42 + a.position.y * 0, -0.9).applyAxisAngle(UP, a.rotation.y));
        const to = tgt.position.clone().add(new THREE.Vector3(rr(-0.6, 0.6), rr(0.6, 1.6), rr(-0.6, 0.6))); const dir = to.clone().sub(from); const len = dir.length();
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 2.2, 4), allyMat); tr.position.copy(from); tr.quaternion.setFromUnitVectors(UP, dir.normalize()); scene.add(tr); tracers.push({ m: tr, d: dir, t: 0, len });
        muzzleFlashAt(from); if (!SHOT) gunSound(from.distanceTo(camera.position), 0.45);
        if (!SHOT && rnd() < (tgt.userData.state === 'move' ? 0.035 : 0.012)) { tgt.userData.hp -= 50; if (tgt.userData.hp <= 0) { tgt.userData.dead = true; } } } }
  });
}
const mflashes = []; const mfMat = new THREE.SpriteMaterial({ map: dustTex, color: 0xffb050, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
function muzzleFlashAt(p) { const s = new THREE.Sprite(mfMat); s.position.copy(p); s.scale.setScalar(rr(0.35, 0.6)); scene.add(s); mflashes.push({ s, t: 0 }); }
// --- grenades & fumigènes ---
const nades = []; const nadeGeo = new THREE.SphereGeometry(0.05, 8, 6); const nadeMat = new THREE.MeshStandardMaterial({ color: 0x4a5236, roughness: 0.7 });
const smokeClouds = [];
function throwNade(kind) {
  const dir = camera.getWorldDirection(new THREE.Vector3()); const m = new THREE.Mesh(nadeGeo, kind === 'smoke' ? M.metal : nadeMat); m.position.copy(camera.position).addScaledVector(dir, 0.6); m.castShadow = true; scene.add(m);
  nades.push({ m, v: dir.multiplyScalar(14).add(new THREE.Vector3(0, 4, 0)).add(player.vel), t: 0, kind });
}
function explode(p) {
  for (let i = 0; i < 14; i++) puff(p.clone().add(new THREE.Vector3(rr(-1, 1), rr(0, 1.5), rr(-1, 1))), rr(1.5, 3), rr(1.5, 2.6), i < 5 ? 0xffa040 : 0x5a524a);
  for (let i = 0; i < 24; i++) { const s = new THREE.Mesh(sparkGeo, sparkMat); s.position.copy(p).y += 0.2; s.userData.v = new THREE.Vector3(rr(-8, 8), rr(2, 9), rr(-8, 8)); s.userData.t = 0; scene.add(s); sparks.push(s); }
  muzzleLight.position.copy(p).y += 1; muzzleLight.intensity = 400; muzzleLight.distance = 25;
  setTimeout(() => muzzleLight.distance = 6, 120);
  for (const e of enemies) if (!e.userData.dead) { const d = e.position.distanceTo(p); if (d < 7) { e.userData.hp -= 160 * (1 - d / 7); if (e.userData.hp <= 0) kill(e); } }
  const dp = camera.position.distanceTo(p); if (dp < 6 && !SHOT) damagePlayer(Math.round(90 * (1 - dp / 6)));
  if (actx) { boom(dp); } recoil = Math.min(2, recoil + 4 / (1 + dp));
}
function updateNades(dt) {
  for (let i = nades.length - 1; i >= 0; i--) { const n = nades[i]; n.t += dt; n.v.y -= 9.8 * dt; n.m.position.addScaledVector(n.v, dt);
    if (n.m.position.y < 0.05) { n.m.position.y = 0.05; n.v.y *= -0.35; n.v.x *= 0.6; n.v.z *= 0.6; }
    for (const b of colliders) if (b.containsPoint(n.m.position)) { n.v.multiplyScalar(-0.3); n.m.position.addScaledVector(n.v, dt * 2); break; }
    if (n.kind === 'frag' && n.t > 2.4) { explode(n.m.position.clone()); scene.remove(n.m); nades.splice(i, 1); }
    if (n.kind === 'smoke' && n.t > 1.4) { smokeClouds.push({ p: n.m.position.clone(), t: 0 }); scene.remove(n.m); nades.splice(i, 1); }
  }
  for (let i = smokeClouds.length - 1; i >= 0; i--) { const c = smokeClouds[i]; c.t += dt; if (c.t < 12 && Math.random() < dt * 14) puff(c.p.clone().add(new THREE.Vector3(rr(-1.5, 1.5), rr(0, 1), rr(-1.5, 1.5))), rr(2.5, 4), rr(8, 11), 0xcfc8bc); if (c.t > 13) smokeClouds.splice(i, 1); }
  for (let i = mflashes.length - 1; i >= 0; i--) { const f = mflashes[i]; f.t += dt; if (f.t > 0.05) { scene.remove(f.s); mflashes.splice(i, 1); } }
}
function boom(dist) { const t = actx.currentTime, n = actx.sampleRate * 1.6, b = actx.createBuffer(1, n, actx.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = l * 0.96 + (Math.random() * 2 - 1) * 0.04; d[i] = (l * 9 + (Math.random() * 2 - 1) * Math.exp(-i / 2000) * 0.6) * Math.exp(-i / (n * 0.25)); }
  const s = actx.createBufferSource(); s.buffer = b; const g = actx.createGain(); g.gain.value = 1.6 / (1 + dist * 0.06); s.connect(g); g.connect(master); g.connect(reverb); s.start(t); }
// --- appel à la prière lointain (synthèse) ---
function adhan() { if (!actx) return; const t0 = actx.currentTime + 0.1; const notes = [57, 59, 60, 59, 57, 55, 57, 57, 59, 60, 62, 60, 59, 57]; const o = actx.createOscillator(); o.type = 'sawtooth'; const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 2.5;
  const g = actx.createGain(); g.gain.value = 0; const vib = actx.createOscillator(); vib.frequency.value = 5.5; const vg = actx.createGain(); vg.gain.value = 4; vib.connect(vg); vg.connect(o.frequency);
  let t = t0; for (const n of notes) { const hz = 440 * Math.pow(2, (n - 69) / 12); o.frequency.setTargetAtTime(hz, t, 0.08); g.gain.setTargetAtTime(0.035, t, 0.2); t += rr(0.6, 1.4); }
  g.gain.setTargetAtTime(0, t, 0.6); o.connect(f); f.connect(g); g.connect(reverb); o.start(t0); vib.start(t0); o.stop(t + 3); vib.stop(t + 3); }
setInterval(() => { if (locked) adhan(); }, 75000); setTimeout(() => adhan(), 9000);
// --- dégâts / mort / réapparition ---
function damagePlayer(n) { if (deadT > 0 || missionDone) return; player.hp = Math.max(0, player.hp - n); hud(); $('dmg').style.opacity = Math.min(0.9, 0.3 + n / 30); if (player.hp <= 0) die(); }
function die() { deadT = 3; notify('K.I.A. — RESPAWNING AT CHECKPOINT', 2800); $('dmg').style.opacity = 1; }
function respawn() { const [x, z, yaw] = zone.cp; player.pos.set(x, 0, z); player.vel.set(0, 0, 0); player.yaw = yaw; player.pitch = 0; player.hp = 100; player.ammo = 30; player.reserve = 120; player.grenades = 1; player.smokes = 2; hud(); startZone(zoneIdx, true); }
// --- fin de mission ---
const endEl = document.createElement('div'); endEl.id = 'end'; endEl.style.cssText = 'position:fixed;inset:0;display:none;z-index:20;align-items:center;justify-content:center;flex-direction:column;gap:10px;background:radial-gradient(rgba(20,14,6,.55),rgba(0,0,0,.92));font-size:22px;text-align:center';
document.body.appendChild(endEl);
function endMission() { missionDone = true; const t = Math.round((performance.now() - stats.t0) / 1000); document.exitPointerLock?.();
  endEl.innerHTML = `<div style="color:#e8c25a;font-size:24px;letter-spacing:6px">OPERATION MEDINA</div><div style="font-size:64px;font-weight:700;letter-spacing:3px">MISSION COMPLETE</div><div style="opacity:.8">THE KASBAH GATE IS HOLDING — THE OVERLOOK IS SECURED</div>
  <div style="display:grid;grid-template-columns:auto auto;gap:6px 40px;margin-top:18px;background:rgba(0,0,0,.4);padding:16px 30px"><span>ENEMIES KILLED</span><b>${stats.kills}</b><span>ACCURACY</span><b>${stats.shots ? Math.round(100 * stats.hits / stats.shots) : 0}%</b><span>TIME</span><b>${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}</b></div>
  <div style="opacity:.6;margin-top:16px;font-size:16px">SOUK · COURTYARD · KASBAH GATE · RIAD · ROOFTOPS</div><button onclick="location.reload()" style="font:inherit;font-size:24px;font-weight:700;padding:10px 40px;background:#e8c25a;border:0;margin-top:12px;cursor:pointer">REPLAY</button>`;
  endEl.style.display = 'flex'; document.getElementById('menu').style.zIndex = 5; }
// --- logique de zone (appelée chaque image) ---
function updateMission(dt) {
  if (SHOT || missionDone) return;
  if (deadT > 0) { deadT -= dt; if (deadT <= 0) respawn(); return; }
  const alive = enemies.filter(e => !e.userData.dead).length;
  if (zoneIdx === 0 && alive === 0) { notify('MARKET CLEAR', 1800); startZone(1); }
  else if (zoneIdx === 1 && alive === 0 && player.pos.z < -33) { startZone(2); }
  else if (zoneIdx === 3) updateZone4Mission(dt, alive);
  else if (zoneIdx === 4) updateRiadMission(dt, alive);
  else if (zoneIdx === 2 && gateOpen) { if (gateOpen === true && player.pos.z < -85.5) { gateOpen = 2; goRiad(); } }
  else if (zoneIdx === 2 && wave < 99) {
    objective.copy(zone.defend).y = 1.5;
    waveT -= dt;
    if (alive === 0 && waveT <= 0) {
      if (wave === 3) { notify('GATE SECURED — ENTER THE KASBAH', 4000); wave = 99; gateOpen = true; objective.set(0, 1.5, -86); $('objective').innerHTML = '<b>OBJECTIVE:</b> ENTER THE KASBAH — GO THROUGH THE GATE'; return; }
      wave++; waveT = 6; notify(`WAVE ${wave} / 3 — ENEMIES AT THE GATE`, 2200);
      const n = 3 + wave * 2; for (let k = 0; k < n; k++) { const side = k % 3; const x = side === 0 ? rr(-1.2, 1.2) : side === 1 ? rr(-20, -18) : rr(18, 20); const z = side === 0 ? -84 - k : rr(-77, -79); const e = mkEnemy(x, z, side !== 0 && rnd() < 0.6); }
    }
  }
}
function updateRiadMission(dt, alive) {
  waveT -= dt; if (alive > 0 || waveT > 0 || wave >= 99) return;
  if (wave === 1) { notify('RIAD SECURED', 3500); wave = 99; setTimeout(goRooftops, 3200); return; }
  wave = 1; waveT = 5; notify('WAVE 1 / 1 — ENEMY REINFORCEMENTS', 2200);
  const doors = [[RX, RZ - 12.2], [RX - 10.3, RZ + 5.2], [RX + 10.3, RZ - 5.2]]; for (let k = 0; k < 6; k++) { const [x, z] = doors[k % 3]; mkEnemy(x + rr(-0.5, 0.5), z + rr(-0.4, 0.4), rnd() < 0.5); }
}
function goRiad() { if (missionDone) return; fadeEl.textContent = '17:30 — THE RIAD'; fadeEl.style.opacity = 1;
  setTimeout(() => { const [x, z, yaw] = ZONES[4].cp; player.pos.set(x, 0, z); player.vel.set(0, 0, 0); player.yaw = yaw; player.pitch = 0; player.reserve = Math.max(player.reserve, 120); player.grenades = Math.max(player.grenades, 1); hud(); startZone(4, true); zoneLight(0); }, 900);
  setTimeout(() => { fadeEl.style.opacity = 0; }, 2600); }
function updateZone4Mission(dt, alive) {
  waveT -= dt; if (alive > 0 || waveT > 0) return;
  if (wave === 2) { notify('OVERLOOK SECURED', 4000); missionDone = true; setTimeout(endMission, 3500); return; }
  wave++; waveT = 5; notify(`WAVE ${wave} / 2 — CONTACT ON THE ROOFTOPS`, 2200);
  const n = 3 + wave * 2; for (let k = 0; k < n; k++) mkEnemy(rr(348, 349.5), rr(-12, 16), rnd() < 0.4);
}
const fadeEl = document.createElement('div'); fadeEl.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .8s;z-index:15;display:flex;align-items:center;justify-content:center;color:#e8c25a;font:700 34px Rajdhani,sans-serif;letter-spacing:6px'; document.body.appendChild(fadeEl);
function goRooftops() { if (missionDone) return; fadeEl.textContent = '18:40 — THE ROOFTOPS'; fadeEl.style.opacity = 1;
  setTimeout(() => { zoneIdx = 3; zone = ZONES[3]; const [x, z, yaw] = zone.cp; player.pos.set(x, 0, z); player.vel.set(0, 0, 0); player.yaw = yaw; player.pitch = 0; player.reserve = Math.max(player.reserve, 120); player.grenades = Math.max(player.grenades, 1); hud(); startZone(3, true); zoneLight(0); }, 900);
  setTimeout(() => { fadeEl.style.opacity = 0; }, 2600); }
// --- éclairage selon la zone (heure qui avance) ---
const sunA = new THREE.Vector3(), colA = new THREE.Color(), colB = new THREE.Color();
const SKY_DAY = { top: 0x5d8fc4, mid: 0xb9d0e2, bot: 0xe9e2d0, hs: 0xb4cbe6, hg: 0xc29a6a, hi: 1.35, si: 4.6, bc: 0xe0b483 };
const SKY_DUSK = { top: 0x6d8bb0, mid: 0xe6c49a, bot: 0xf2b06a, hs: 0xe8c49c, hg: 0x8a5e3a, hi: 1.0, si: 3.8, bc: 0xff9a50 };
function applySky(P) { const u = sky.material.uniforms; u.top.value.setHex(P.top); u.mid.value.setHex(P.mid); u.bot.value.setHex(P.bot); u.sunDir.value.copy(sunOff).normalize(); hemi.color.setHex(P.hs); hemi.groundColor.setHex(P.hg); hemi.intensity = P.hi; sun.intensity = P.si; bounce.color.setHex(P.bc); sky.position.copy(camera.position); }
function zoneLight(dt) {
  if (zoneIdx === 3) { const a = ZONES[3]; sunOff.set(...a.sun); sun.color.setHex(a.sunCol); scene.fog.color.setHex(a.fog); scene.fog.density = a.fogD; finalMat.uniforms.exposure.value = a.expo; finalMat.uniforms.sat.value = a.sat ?? 0.86; applySky(SKY_DUSK); return; }
  applySky(SKY_DAY);
  if (zoneIdx === 4) return; // riad : lumière fixe (posée par setObjective)
  const z = player.pos.z; let a, b, k;
  if (z > -18) { a = ZONES[0]; b = ZONES[1]; k = THREE.MathUtils.smoothstep(-z, -9, -4); } else { a = ZONES[1]; b = ZONES[2]; k = THREE.MathUtils.smoothstep(-z, 29, 36); }
  sunOff.set(...a.sun).lerp(sunA.set(...b.sun), k); colA.setHex(a.sunCol); colB.setHex(b.sunCol); sun.color.copy(colA.lerp(colB, k));
  colA.setHex(a.fog); colB.setHex(b.fog); scene.fog.color.copy(colA.lerp(colB, k)); scene.fog.density = THREE.MathUtils.lerp(a.fogD, b.fogD, k); finalMat.uniforms.exposure.value = THREE.MathUtils.lerp(a.expo, b.expo, k); finalMat.uniforms.sat.value = THREE.MathUtils.lerp(a.sat ?? 0.86, b.sat ?? 0.86, k);
}
// --- vues de capture (comparaison avec les références) ---
const SHOTZ = +(new URLSearchParams(location.search).get('zone') || 0);
function shotSetup() {
  const z = SHOTZ || 2; startZone(z - 1, true);
  if (z === 1) { player.pos.set(0.55, 0, 31.5); player.yaw = 0.06; player.pitch = 0.05; clearActors(allies); spawnAlly(-1.7, 25.0, 0.1); poseKneel(spawnAlly(-0.1, 23.3, 0.05), true); }
  if (z === 2) { player.pos.set(0.3, 0, 3); player.yaw = 0.1; player.pitch = 0.02; clearActors(allies); spawnAlly(-2.0, -6.2, 0.15); spawnAlly(-0.6, -9.8, 0.05); }
  if (z === 5) { player.pos.set(RX + 0.4, 0, RZ + 11.6); player.yaw = 0.05; player.pitch = 0.04; clearActors(allies); spawnAlly(RX - 1.8, RZ + 8.4, 0.1); poseKneel(spawnAlly(RX + 1.6, RZ + 6.8, 0), true); }
  if (z === 4) { player.pos.set(300.6, 0, -1.0); player.yaw = -1.2; player.pitch = 0.0; clearActors(allies); spawnAlly(302.9, 0.4, 0); spawnAlly(302.7, 3.6, 0); }
  if (z === 3) { player.pos.set(1.5, 0, -45); player.yaw = 0.02; player.pitch = 0.05; clearActors(allies); poseKneel(spawnAlly(-2.6, -49.4, 0), true); poseKneel(spawnAlly(-6.4, -59.8, 0.3), true); for (const [x, zz] of [[0.6, -74], [-1, -77], [7.5, -68.3]]) mkEnemy(x, zz); notify('CHECKPOINT SECURED', 60000); }
  zoneLight(0); for (const a of allies) { a.userData.kneel = a.userData.kneel || false; walkAnim(a, false, 0); }
}

// ---------- boucle ----------
const clock = new THREE.Clock(); let fpsAcc = 0, fpsN = 0;
const fwd = new THREE.Vector3(), rgt = new THREE.Vector3(), tmp = new THREE.Vector3();
function update(dt, now) {
  const sprint = keys.ShiftLeft && !aiming && !player.crouch;
  const spd = player.crouch ? 2.0 : sprint ? 6.6 : aiming ? 2.4 : 4.2;
  fwd.set(-Math.sin(player.yaw), 0, -Math.cos(player.yaw)); rgt.set(-fwd.z, 0, fwd.x);
  tmp.set(0, 0, 0); if (keys.KeyW) tmp.add(fwd); if (keys.KeyS) tmp.sub(fwd); if (keys.KeyD) tmp.add(rgt); if (keys.KeyA) tmp.sub(rgt);
  if (tmp.lengthSq()) tmp.normalize().multiplyScalar(spd);
  const acc = player.onGround ? 12 : 3; player.vel.x += (tmp.x - player.vel.x) * Math.min(1, acc * dt); player.vel.z += (tmp.z - player.vel.z) * Math.min(1, acc * dt);
  player.vel.y -= 12 * dt; lastPZ = player.pos.z; player.pos.addScaledVector(player.vel, dt);
  if (player.pos.y <= 0) { player.pos.y = 0; player.vel.y = 0; player.onGround = true; }
  collide(player.pos);
  const moving = Math.hypot(player.vel.x, player.vel.z); bob += dt * moving * (sprint ? 2.2 : 2.6);
  const eye = player.crouch ? 1.1 : 1.62; camera.position.set(player.pos.x, player.pos.y + eye + Math.sin(bob * 2) * 0.03 * Math.min(1, moving / 4), player.pos.z);
  recoil = Math.max(0, recoil - dt * 6);
  camera.rotation.set(player.pitch, player.yaw, Math.sin(bob) * 0.004 * moving, 'YXZ');
  if (mouseDown && locked) shoot(now);
  // ADS / arme
  adsT += ((aiming && !player.reloading ? 1 : 0) - adsT) * Math.min(1, dt * 12);
  const CW = WEAPONS[wi], scoped = !!CW.ret && adsT > 0.9, swapK = updateSwap(dt);
  camera.fov = scoped ? 72 / CW.zoom : THREE.MathUtils.lerp(72, CW.ret ? 50 : 72 / CW.zoom, adsT); camera.updateProjectionMatrix();
  ADS.set(0, -CW.sightY, CW.adsZ); vm.position.lerpVectors(HIP, ADS, adsT); CW.grp.rotation.y = 0.05 * (1 - adsT); vm.visible = !scoped; $('cross').style.opacity = adsT > 0.4 ? 0 : 1;
  vm.position.x += Math.sin(bob) * 0.008 * (1 - adsT * 0.8); vm.position.y += Math.abs(Math.cos(bob)) * 0.008 * (1 - adsT * 0.8) - recoil * 0.004;
  vm.position.z += recoil * 0.025; vm.position.y -= swapK * 0.3; vm.rotation.x = recoil * 0.03 + (sprint ? -0.4 : 0) - swapK * 0.6; vm.rotation.y = sprint ? 0.5 : 0;
  if (player.reloading) { player.reloading -= dt; const k = Math.sin(Math.min(1, 1 - player.reloading / WEAPONS[wi].rl) * Math.PI); vm.rotation.z = k * 0.5; vm.position.y -= k * 0.08;
    if (player.reloading <= 0) { player.reloading = 0; const need = WEAPONS[wi].mag - player.ammo, got = Math.min(need, player.reserve); player.ammo += got; player.reserve -= got; hud(); } } else vm.rotation.z = 0;
  flash.material.opacity *= 0.5; muzzleLight.intensity *= 0.5; muzzleLight.position.copy(camera.position).addScaledVector(fwd, 1);
  $('scopeOverlay').style.opacity = scoped ? 1 : 0;
  // douilles
  for (const s of shells) { if (s.userData.rest) continue; s.userData.v.y -= 9.8 * dt; s.position.addScaledVector(s.userData.v, dt); s.rotation.x += dt * 15; s.rotation.z += dt * 9; if (s.position.y < 0.006) { s.position.y = 0.006; s.rotation.set(Math.PI / 2, 0, rnd() * 6); s.userData.rest = true; } }
  for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.userData.t += dt; s.userData.v.y -= 9.8 * dt; s.position.addScaledVector(s.userData.v, dt); s.lookAt(s.position.clone().add(s.userData.v)); if (s.userData.t > 0.3) { scene.remove(s); sparks.splice(i, 1); } }
  for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.t += dt; p.s.scale.setScalar(p.size * (1 + p.t * 2)); p.s.material.opacity = 0.7 * (1 - p.t / p.life); p.s.position.y += dt * 0.3; if (p.t > p.life) { scene.remove(p.s); puffs.splice(i, 1); } }
  for (let i = tracers.length - 1; i >= 0; i--) { const t = tracers[i]; t.t += dt; t.m.position.addScaledVector(t.d, dt * 120); if (t.t * 120 > t.len) { scene.remove(t.m); tracers.splice(i, 1); } }
  // personnages
  updateEnemies(dt, now); updateNades(dt); updateMission(dt); zoneLight(dt);
  updateAllies(dt, now);
  updateZone4(dt, now);
  for (const s of smokes) { s.position.y += dt * 0.25; s.material.rotation += dt * 0.05; if (s.position.y > 14) s.position.y = 1; }
  const pa = dustGeo.attributes.position; for (let i = 0; i < dustN; i++) { pa.array[i * 3 + 1] += Math.sin(now * 0.001 + i) * 0.0008; pa.array[i * 3] += 0.0006; if (pa.array[i * 3] > ALLEY) pa.array[i * 3] = -ALLEY; } pa.needsUpdate = true;
  // soleil suit le joueur (ombres nettes)
  sun.position.copy(player.pos).add(sunOff); sun.target.position.copy(player.pos).add(new THREE.Vector3(0, 0, -10));
  // HUD dynamique
  const heading = ((HEADING0 - THREE.MathUtils.radToDeg(player.yaw)) % 360 + 360) % 360;
  strip.style.transform = `translateX(${-(heading + 360) * PXDEG + 310}px)`;
  const dist = Math.round(camera.position.distanceTo(objective)); $('objdist').textContent = dist + 'm';
  const p = objective.clone().project(camera); const mk = $('marker');
  if (p.z < 1) { mk.style.display = 'block'; mk.style.left = (p.x * 0.5 + 0.5) * innerWidth + 'px'; mk.style.top = (-p.y * 0.5 + 0.5) * innerHeight + 'px'; } else mk.style.display = 'none';
  drawMinimap(heading);
  const d = $('dmg'); d.style.opacity = Math.max(0, d.style.opacity - dt);
}
function frame() {
  const rawDt = clock.getDelta(), dt = Math.min(rawDt, 0.05), now = performance.now(); // dt plafonné pour le jeu, rawDt pour le compteur
  update(dt, now);
  vmCam.aspect = camera.aspect; vmCam.fov = THREE.MathUtils.lerp(54, 40, adsT); vmCam.updateProjectionMatrix(); renderPost(dt, now);
  fpsAcc += rawDt; fpsN++; window.__fps = fpsN / Math.max(fpsAcc, 1e-6); if (fpsAcc > 0.5) { $('fps').textContent = Math.round(fpsN / fpsAcc) + ' FPS'; fpsAcc = 0; fpsN = 0; }
  requestAnimationFrame(frame);
}
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); postResize(); });
postResize();
hud(); equip(0);
if (SHOT) { document.getElementById('menu').style.display = 'none'; shotSetup(); } else { const ST = +(new URLSearchParams(location.search).get('start') || 0); const zi = (ST >= 1 && ST <= ZONES.length) ? ST - 1 : 0; const [x0, z0, y0] = zi ? ZONES[zi].cp : [0.3, 42, 0]; player.pos.set(x0, 0, z0); player.yaw = y0; player.pitch = 0; startZone(zi, true); zoneLight(0); }
window.__medina = { player, enemies, startZone, get zoneIdx() { return zoneIdx; }, get gateOpen() { return gateOpen; }, get wave() { return wave; }, set wave(v) { wave = v; }, set waveT(v) { waveT = v; } };
frame();
window.__ready = true;

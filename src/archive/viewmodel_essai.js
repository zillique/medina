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
  g.fillStyle = '#8f7b57'; g.fillRect(0, 0, S, S); hg.fillStyle = '#808080'; hg.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 2) { hg.fillStyle = (y >> 1) % 2 ? '#8c8c8c' : '#707070'; hg.fillRect(0, y, S, 1); }
  for (let x = 0; x < S; x += 3) { hg.fillStyle = '#787878'; hg.globalAlpha = 0.5; hg.fillRect(x, 0, 1, S); } hg.globalAlpha = 1;
  vspeck(g, S, S, 9000, 0.22, ['#6a5a3e', '#a8936c', '#4e4230'], 1, 2);
  for (let i = 0; i < 14; i++) { g.fillStyle = '#5a4a32'; g.globalAlpha = vrr(0.08, 0.2); vblob(g, vr() * S, vr() * S, vrr(10, 40)); g.fill(); } g.globalAlpha = 1;
  return { map: vtex(c, 2), normal: heightToNormal(hc, 1.6) };
}
function multicamTex() { // camouflage type multicam
  const S = 512, [c, g] = vcanvas(S), [hc, hg] = vcanvas(S);
  g.fillStyle = '#a59a76'; g.fillRect(0, 0, S, S);
  const layers = [['#c4b590', 60, 20, 55], ['#7d7a52', 55, 18, 50], ['#5f6a40', 30, 12, 35], ['#8a6a46', 45, 12, 40], ['#4d3d2a', 50, 4, 12], ['#e0d3ae', 40, 3, 10]];
  for (const [col, n, r0, r1] of layers) for (let i = 0; i < n; i++) { g.fillStyle = col; g.globalAlpha = 0.92; const x = vr() * S, y = vr() * S; vblob(g, x, y, vrr(r0, r1), 12); g.fill(); for (const dx of [-S, S]) { vblob(g, x + dx, y, vrr(r0, r1) * 0.5, 8); } }
  g.globalAlpha = 1; vspeck(g, S, S, 30000, 0.15, ['#2e2a1e', '#e8dcc0'], 1, 2);
  hg.fillStyle = '#808080'; hg.fillRect(0, 0, S, S); for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x += 2) { hg.fillStyle = ((x + y) >> 1) % 2 ? '#909090' : '#6c6c6c'; hg.fillRect(x, y, 2, 2); }
  return { map: vtex(c, 1.5), normal: heightToNormal(hc, 1.2) };
}
function skinTex() { const S = 128, [c, g] = vcanvas(S); g.fillStyle = '#b07a58'; g.fillRect(0, 0, S, S); vspeck(g, S, S, 3000, 0.25, ['#8a5a40', '#c89070'], 1, 2); g.strokeStyle = '#4a3020'; for (let i = 0; i < 160; i++) { g.globalAlpha = 0.35; g.lineWidth = 0.6; const x = vr() * S, y = vr() * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x + vrr(-2, 2), y + vrr(3, 6)); g.stroke(); } g.globalAlpha = 1; return vtex(c, 2); }

const fdeT = wornPaint('#8c7756', '#c9b48e', '#4a3c28'), blkT = wornPaint('#262624', '#8a8680', '#111', 256);
const fdeM = new THREE.MeshStandardMaterial({ map: fdeT.map, roughnessMap: fdeT.rough, normalMap: fdeT.normal, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.78, metalness: 0.25 });
const gunM = new THREE.MeshStandardMaterial({ map: blkT.map, roughnessMap: blkT.rough, normalMap: blkT.normal, normalScale: new THREE.Vector2(0.4, 0.4), roughness: 0.62, metalness: 0.65 });
const polyM = new THREE.MeshStandardMaterial({ color: 0x24231f, roughness: 0.82, metalness: 0.05, normalMap: blkT.normal, normalScale: new THREE.Vector2(0.8, 0.8) });
const polyTanM = new THREE.MeshStandardMaterial({ color: 0x7e6b4c, roughness: 0.85, metalness: 0.0, normalMap: fdeT.normal });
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
function zcyl(r1, r2, f0, f1, mat, parent, y = 0, x = 0, seg = 24) { // cylindre r1 à l'arrière (f0) r2 à l'avant (f1)
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, f1 - f0, seg), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, -(f0 + f1) / 2); parent.add(m); return m;
}
function zlathe(prof, mat, parent, y = 0, f = 0, seg = 32) { const g = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), seg); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.position.set(0, y, -f); parent.add(m); return m; }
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
const fiber = zcyl(0.0035, 0.0035, -0.008, 0.058, redM, scope, 0.0315, 0, 10);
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

const HIP = new THREE.Vector3(0.165, -0.155, -0.36), ADS = new THREE.Vector3(0, -SCOPE_Y, -0.2);
vm.position.copy(HIP); rifle.rotation.y = 0.05;
// lumière du bras synchronisée avec le soleil de la zone
const _q = new THREE.Quaternion();
function syncVmLight() {
  _q.copy(camera.quaternion).invert(); vmSun.position.copy(sunOff).normalize().applyQuaternion(_q);
  vmSun.color.copy(sun.color); vmSun.intensity = sun.intensity * 0.75; vmHemi.color.copy(hemi.color); vmHemi.groundColor.copy(hemi.groundColor); vmHemi.intensity = hemi.intensity * 0.9;
}

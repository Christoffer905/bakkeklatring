
// ================= Vegetasjon for Middels/Høy: trær med greiner og blader, tett gress, blomster =================
const VEG = { ready: false };
const SUNV = { value: new V3(0, 1, 0) }, DAYU = { value: 1 };
const GRASSU = { uFadeA: { value: 55 }, uFadeB: { value: 82 }, near: { value: new THREE.Vector4(60, 76, 190, 0.4) }, far: { value: new THREE.Vector4(60, 76, 190, 0.4) }, flower: { value: new THREE.Vector4(110, 145, 0, 0) }, lupine: { value: new THREE.Vector4(190, 245, 0, 0) } };
function vtex(w, h, seed, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h, rng(seed));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
function drawLeaf(x, px, py, len, wid, ang, fill, rib) {
  x.save(); x.translate(px, py); x.rotate(ang);
  x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len * 0.35, -wid, len, 0); x.quadraticCurveTo(len * 0.35, wid, 0, 0); x.fillStyle = fill; x.fill();
  if (rib) { x.beginPath(); x.moveTo(len * 0.05, 0); x.lineTo(len * 0.85, 0); x.strokeStyle = rib; x.lineWidth = 1; x.stroke(); }
  x.restore();
}
function makeVegTextures() {
  const T = {};
  // Løvklase: mange blader rundt små kvister
  // Malerisk løvklase: tydelige enkeltblader med lyse kanter og mørkere midtparti
  const leafCluster = (seed, nL, lenA, lenB, hue0, hueR, lightA, lightB, droop) => vtex(256, 256, seed, (x, w, h, r) => {
    x.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const a = r() * 6.28; x.strokeStyle = 'rgba(70,52,34,0.9)'; x.lineWidth = 1.5 + r() * 1.5; x.beginPath(); x.moveTo(128, 128); x.quadraticCurveTo(128 + Math.cos(a + 0.3) * 45, 128 + Math.sin(a + 0.3) * 45 + droop * 20, 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92 + droop * 40); x.stroke(); }
    const L = [];
    for (let i = 0; i < nL; i++) { const a = r() * 6.28, d = 96 * Math.pow(r(), 0.62); L.push([a, d, r()]); }
    L.sort((p, q) => p[1] - q[1]);
    L.forEach(([a, d, k], i) => {
      const px = 128 + Math.cos(a) * d, py = 128 + Math.sin(a) * d + droop * d * 0.25, len = lenA + r() * (lenB - lenA), wid = len * (0.42 + r() * 0.12), ang = a + (r() - 0.5) * 0.9 + droop * 0.6;
      const lt = lightA + (lightB - lightA) * (0.35 + 0.65 * (d / 96)) * (0.75 + r() * 0.35), hh = hue0 + r() * hueR;
      x.save(); x.translate(px, py); x.rotate(ang);
      const g = x.createLinearGradient(0, 0, len, 0); g.addColorStop(0, hsl(hh, 52, lt * 0.78)); g.addColorStop(0.65, hsl(hh - 4, 58, lt)); g.addColorStop(1, hsl(hh - 10, 62, lt * 1.12));
      x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(len * 0.25, -wid * 1.05, len * 0.75, -wid * 0.7, len, 0); x.bezierCurveTo(len * 0.75, wid * 0.7, len * 0.25, wid * 1.05, 0, 0); x.fillStyle = g; x.fill();
      x.strokeStyle = hsl(hh - 8, 45, Math.min(80, lt * 1.35), 0.55); x.lineWidth = 1.1; x.beginPath(); x.moveTo(len * 0.08, 0); x.lineTo(len * 0.86, 0); x.stroke();
      x.restore();
    });
  });
  T.leaf = leafCluster(11, 95, 30, 46, 80, 26, 30, 52, 0);
  T.birch = leafCluster(23, 120, 20, 30, 70, 24, 36, 60, 1);
  T.spruce = vtex(256, 128, 37, (x, w, h, r) => {
    const env = px => 6 + 56 * Math.pow(1 - px / 256, 0.75);
    const needles = (x0, y0, dirA, len, scale) => {
      for (let i = 0; i < len; i += 2.2) {
        const px = x0 + Math.cos(dirA) * i, py = y0 + Math.sin(dirA) * i, e = env(px) * scale;
        for (const sd of [-1, 1]) {
          const a = dirA + sd * (0.85 + r() * 0.45), L = e * (0.45 + r() * 0.5);
          x.strokeStyle = hsl(118 + r() * 26, 34 + r() * 18, 16 + r() * 20); x.lineWidth = 1.5 + r();
          x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke();
        }
      }
    };
    x.lineCap = 'round';
    for (let k = 0; k < 7; k++) { const bx = 20 + k * 30 + r() * 10, sd = k % 2 ? 1 : -1, a = sd * (0.55 + r() * 0.2), L = env(bx) * 0.9; needles(bx, 64, a, L, 0.45); }
    x.strokeStyle = '#4a3624'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 64); x.lineTo(250, 64); x.stroke();
    needles(2, 64, 0, 248, 1);
  });
  // Furunåler i dusker
  T.pine = vtex(256, 256, 41, (x, w, h, r) => {
    x.lineCap = 'round';
    for (let c = 0; c < 9; c++) {
      const cx = 50 + r() * 156, cy = 50 + r() * 156;
      for (let i = 0; i < 70; i++) { const a = r() * 6.28, L = 28 + r() * 34, d = r() * 8; x.strokeStyle = hsl(92 + r() * 30, 36 + r() * 16, 20 + r() * 22); x.lineWidth = 1.3 + r() * 0.8; x.beginPath(); x.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); x.lineTo(cx + Math.cos(a) * (d + L), cy + Math.sin(a) * (d + L)); x.stroke(); }
    }
  });
  // Bark
  T.bark = vtex(128, 256, 53, (x, w, h, r) => {
    x.fillStyle = '#5b4330'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) { x.fillStyle = r() < 0.5 ? 'rgba(30,20,12,0.35)' : 'rgba(140,110,80,0.22)'; x.fillRect(r() * w, r() * h, 1 + r() * 3, 12 + r() * 50); }
    for (let i = 0; i < 26; i++) { let px = r() * w; x.strokeStyle = 'rgba(20,12,6,0.6)'; x.lineWidth = 1.5 + r() * 2; x.beginPath(); let py = r() * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.5) * 6; py += 10 + r() * 14; x.lineTo(px, py); } x.stroke(); }
  }, true);
  T.birchBark = vtex(128, 256, 59, (x, w, h, r) => {
    x.fillStyle = '#ebe7dc'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(${150 + r() * 60},${150 + r() * 60},${140 + r() * 60},0.25)`; x.fillRect(r() * w, r() * h, 2 + r() * 6, 1 + r() * 3); }
    for (let i = 0; i < 70; i++) { x.fillStyle = 'rgba(25,22,20,0.85)'; x.fillRect(r() * w, r() * h, 4 + r() * 20, 1.2 + r() * 2.2); }
    for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(30,26,24,0.75)'; x.beginPath(); x.ellipse(r() * w, r() * h, 6 + r() * 14, 3 + r() * 8, 0, 0, 6.28); x.fill(); }
  }, true);
  T.pineBark = vtex(128, 256, 61, (x, w, h, r) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#b4683a'); g.addColorStop(1, '#8a5234'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { x.fillStyle = r() < 0.5 ? 'rgba(60,30,15,0.35)' : 'rgba(230,160,110,0.25)'; x.fillRect(r() * w, r() * h, 6 + r() * 18, 2 + r() * 5); }
  }, true);
  // Blomster: 4 hoder øverst, stengel-grønt nederst
  T.flower = vtex(256, 128, 67, (x, w, h, r) => {
    const cell = (i, f) => { x.save(); x.translate(32 + i * 64, 32); f(); x.restore(); };
    cell(0, () => { for (let p = 0; p < 14; p++) { x.save(); x.rotate(p / 14 * 6.28); x.fillStyle = '#fbfbf6'; x.beginPath(); x.ellipse(0, -15, 4.5, 13, 0, 0, 6.28); x.fill(); x.restore(); } x.fillStyle = '#f2c42c'; x.beginPath(); x.arc(0, 0, 7, 0, 6.28); x.fill(); });
    cell(1, () => { for (let p = 0; p < 5; p++) { x.save(); x.rotate(p / 5 * 6.28); x.fillStyle = '#ffd21f'; x.beginPath(); x.ellipse(0, -12, 10, 13, 0, 0, 6.28); x.fill(); x.restore(); } x.fillStyle = '#e0a400'; x.beginPath(); x.arc(0, 0, 5, 0, 6.28); x.fill(); });
    cell(2, () => { for (let p = 0; p < 6; p++) { x.save(); x.rotate(p / 6 * 6.28); x.fillStyle = '#8d5fd6'; x.beginPath(); x.ellipse(0, -11, 7, 14, 0, 0, 6.28); x.fill(); x.restore(); } x.fillStyle = '#efe6ff'; x.beginPath(); x.arc(0, 0, 4, 0, 6.28); x.fill(); });
    cell(3, () => { for (let p = 0; p < 26; p++) { const a = r() * 6.28, d = r() * 16; x.fillStyle = hsl(330 + r() * 20, 60, 62 + r() * 15); x.beginPath(); x.arc(Math.cos(a) * d, Math.sin(a) * d, 4 + r() * 2, 0, 6.28); x.fill(); } });
    x.fillStyle = '#3f7a2a'; x.fillRect(0, 64, 64, 64);
  });
  // Lupiner: tårn av små blomster i fire farger (64 px brede felt)
  T.lupine = vtex(256, 256, 71, (x, w, h, r) => {
    const cols = [[318, 62, 70], [268, 48, 62], [40, 30, 94], [225, 55, 66]];
    cols.forEach(([hh, ss, ll], c) => {
      const cx = 32 + c * 64;
      x.fillStyle = '#4f7d2e'; x.fillRect(cx - 2, 120, 4, 136);
      for (let i = 0; i < 46; i++) {
        const t = i / 46, y = 10 + t * 150, rad = 4 + 15 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.5) * (1 - t * 0.25), a = r() * 6.28, px = cx + Math.cos(a) * rad * 0.8;
        const l = ll * (0.8 + 0.3 * r()) - t * 8;
        x.fillStyle = hsl(hh + (r() - 0.5) * 16, ss, Math.max(25, Math.min(96, l))); x.beginPath(); x.ellipse(px, y + r() * 4, 5.5 + r() * 2.5, 4 + r() * 2, r() * 3, 0, 6.28); x.fill();
      }
      for (let i = 0; i < 6; i++) { x.fillStyle = hsl(hh, ss * 0.6, 88, 0.7); x.beginPath(); x.ellipse(cx + (r() - 0.5) * 8, 14 + r() * 16, 3, 2, 0, 0, 6.28); x.fill(); }
    });
  });
  return T;
}

// ---- Geometribygger ----
function GB() { return { p: [], n: [], uv: [], idx: [], c: [], h: [] }; }
function gbGeo(b, withColor, withH) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
  if (withColor) g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
  if (withH) g.setAttribute('aH', new THREE.Float32BufferAttribute(b.h, 1));
  g.setIndex(b.idx); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
const _vd = new V3(), _vt1 = new V3(), _vt2 = new V3();
function vcyl(b, A, B, r0, r1, seg, v0 = 0, vs = 0.45) {
  _vd.subVectors(B, A); const len = _vd.length(); _vd.multiplyScalar(1 / len);
  _vt1.set(0, 1, 0); if (Math.abs(_vd.y) > 0.9) _vt1.set(1, 0, 0);
  _vt1.cross(_vd).normalize(); _vt2.crossVectors(_vd, _vt1).normalize();
  const base = b.p.length / 3;
  for (let ring = 0; ring < 2; ring++) {
    const Cc = ring ? B : A, rr = ring ? r1 : r0;
    for (let j = 0; j <= seg; j++) {
      const a = j / seg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const nx = _vt1.x * ca + _vt2.x * sa, ny = _vt1.y * ca + _vt2.y * sa, nz = _vt1.z * ca + _vt2.z * sa;
      b.p.push(Cc.x + nx * rr, Cc.y + ny * rr, Cc.z + nz * rr); b.n.push(nx, ny, nz); b.uv.push(j / seg * Math.max(1, Math.round(rr * 9)), v0 + (ring ? len * vs : 0));
    }
  }
  for (let j = 0; j < seg; j++) { const a = base + j, c = base + seg + 1 + j; b.idx.push(a, a + 1, c, a + 1, c + 1, c); }
  return v0 + len * vs;
}
function vcard(b, Cc, ax, ay, w, h, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
  const base = b.p.length / 3;
  for (const [sx, sy, u, v] of [[-1, -1, u0, v0], [1, -1, u1, v0], [1, 1, u1, v1], [-1, 1, u0, v1]]) {
    b.p.push(Cc.x + ax.x * sx * w / 2 + ay.x * sy * h / 2, Cc.y + ax.y * sx * w / 2 + ay.y * sy * h / 2, Cc.z + ax.z * sx * w / 2 + ay.z * sy * h / 2); b.n.push(0, 1, 0); b.uv.push(u, v);
  }
  b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
}
function randCard(b, Cc, sz, r) {
  const n = new V3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize(), t = Math.abs(n.y) < 0.9 ? new V3(0, 1, 0) : new V3(1, 0, 0);
  const ax = new V3().crossVectors(n, t).normalize(), ay = new V3().crossVectors(n, ax), a = r() * 6.28;
  const ax2 = ax.clone().multiplyScalar(Math.cos(a)).addScaledVector(ay, Math.sin(a)), ay2 = new V3().crossVectors(n, ax2);
  vcard(b, Cc, ax2, ay2, sz, sz);
}
function radialNormals(b, cc, ys, bias) {
  let md = 0.001; for (let i = 0; i < b.p.length; i += 3) md = Math.max(md, Math.hypot(b.p[i] - cc.x, (b.p[i + 1] - cc.y) * 1.2, b.p[i + 2] - cc.z));
  b.h = [];
  for (let i = 0; i < b.p.length; i += 3) {
    let nx = b.p[i] - cc.x, ny = (b.p[i + 1] - cc.y) * ys + bias, nz = b.p[i + 2] - cc.z; const l = Math.hypot(nx, ny, nz) || 1;
    b.n[i] = nx / l; b.n[i + 1] = ny / l; b.n[i + 2] = nz / l;
    const d = Math.hypot(b.p[i] - cc.x, (b.p[i + 1] - cc.y) * 1.2, b.p[i + 2] - cc.z) / md;
    b.h.push(Math.min(1, Math.pow(d, 0.7) * 0.85 + Math.max(0, ny / l) * 0.25));
  }
}
const dirOf = (az, el) => new V3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));

// Løvtre: stamme som deler seg i hovedgreiner og kvister, med bladklaser
function genBroad(seed) {
  const r = rng(seed), sk = { wood: [], clusters: [] };
  const trunkH = 1.7 + r() * 0.9, T = new V3((r() - 0.5) * 0.35, trunkH, (r() - 0.5) * 0.35);
  sk.wood.push([new V3(0, -0.2, 0), T, 0.27, 0.18, 0]);
  const nb = 3 + (r() * 2 | 0);
  for (let i = 0; i < nb; i++) {
    const az = i / nb * 6.28 + r() * 0.8, el = 0.75 + r() * 0.45, len = 1.6 + r() * 1.1, P = T.clone().addScaledVector(dirOf(az, el), len);
    sk.wood.push([T, P, 0.15, 0.08, 1]);
    const ns = 2 + (r() * 2 | 0);
    for (let j = 0; j < ns; j++) { const Q = P.clone().addScaledVector(dirOf(az + (r() - 0.5) * 1.6, el - 0.25 + (r() - 0.3) * 0.8), 0.9 + r() * 0.9); sk.wood.push([P, Q, 0.075, 0.03, 2]); sk.clusters.push([Q, 1.0]); }
    sk.clusters.push([P.clone().addScaledVector(dirOf(az, el), 0.3), 1.05]);
  }
  sk.clusters.push([T.clone().add(new V3(0, 2.3 + r() * 0.6, 0)), 1.15]);
  return sk;
}
function emitBroad(sk, seed, lod, leafScale = 1.75) {
  const r = rng(seed + 999), W = GB(), L = GB();
  for (const [A, B, r0, r1, lv] of sk.wood) { if (lod && lv === 2) continue; vcyl(W, A, B, r0, r1, lod ? 5 : lv === 2 ? 4 : 7); }
  const cc = new V3(); sk.clusters.forEach(c => cc.add(c[0])); cc.multiplyScalar(1 / sk.clusters.length);
  for (const [E, s] of sk.clusters) { const n = lod ? 3 : 6; for (let k = 0; k < n; k++) randCard(L, E.clone().add(new V3((r() - 0.5) * 0.9, (r() - 0.5) * 0.6, (r() - 0.5) * 0.9)), leafScale * s * (lod ? 1.35 : 1) * (0.8 + r() * 0.45), r); }
  for (let k = 0; k < (lod ? 4 : 9); k++) randCard(L, cc.clone().add(new V3((r() - 0.5) * 1.4, (r() - 0.5) * 1.0, (r() - 0.5) * 1.4)), 2.2, r);
  radialNormals(L, cc, 0.85, 0.35);
  return { wood: gbGeo(W), leaf: gbGeo(L, false, true) };
}
// Bjørk: slank hvit stamme, mange tynne greiner med hengende løv
function genBirch(seed) {
  const r = rng(seed), sk = { wood: [], clusters: [] }, H = 7 + r() * 3.5;
  const M = new V3((r() - 0.5) * 0.4, H * 0.5, (r() - 0.5) * 0.4), Tp = new V3(M.x + (r() - 0.5) * 0.5, H, M.z + (r() - 0.5) * 0.5);
  sk.wood.push([new V3(0, -0.2, 0), M, 0.17, 0.1, 0], [M, Tp, 0.1, 0.025, 1]);
  const nb = 9 + (r() * 5 | 0);
  for (let i = 0; i < nb; i++) {
    const rel = 0.38 + r() * 0.56, base = new V3().lerpVectors(rel < 0.5 ? new V3(0, 0, 0) : M, rel < 0.5 ? M : Tp, rel < 0.5 ? rel / 0.5 : (rel - 0.5) / 0.5);
    const az = r() * 6.28, el = 0.55 + r() * 0.55, len = (1.2 + r() * 1.0) * (1.1 - 0.55 * rel), P = base.clone().addScaledVector(dirOf(az, el), len);
    sk.wood.push([base, P, 0.05, 0.015, 2]); sk.clusters.push([P.clone().add(new V3(0, -0.35, 0)), 1]); if (r() < 0.6) sk.clusters.push([base.clone().lerp(P, 0.55).add(new V3(0, -0.3, 0)), 0.85]);
  }
  sk.clusters.push([Tp.clone().add(new V3(0, -0.4, 0)), 0.9]);
  return sk;
}
function emitBirch(sk, seed, lod) {
  const r = rng(seed + 777), W = GB(), L = GB();
  for (const [A, B, r0, r1, lv] of sk.wood) { if (lod && lv === 2) continue; vcyl(W, A, B, r0, r1, lod ? 5 : lv === 2 ? 3 : 7, 0, 0.3); }
  const cc = new V3(); sk.clusters.forEach(c => cc.add(c[0])); cc.multiplyScalar(1 / sk.clusters.length);
  for (const [E, s] of sk.clusters) {
    const n = lod ? 2 : 4;
    for (let k = 0; k < n; k++) {
      const a = r() * 6.28, ax = new V3(Math.cos(a), 0, Math.sin(a)), ay = new V3((r() - 0.5) * 0.4, 1, (r() - 0.5) * 0.4).normalize();
      const sz = 1.35 * s * (lod ? 1.6 : 1) * (0.85 + r() * 0.35);
      vcard(L, E.clone().add(new V3((r() - 0.5) * 0.5, (r() - 0.5) * 0.4, (r() - 0.5) * 0.5)), ax, ay, sz, sz * 1.1);
    }
  }
  radialNormals(L, cc, 0.7, 0.4);
  return { wood: gbGeo(W), leaf: gbGeo(L, false, true) };
}
// Gran: kranser av granbar som blir kortere mot toppen
function genSpruce(seed) {
  const r = rng(seed), H = 7.5 + r() * 5, wh = [], h0 = 0.6 + r() * 0.5;
  let wi = 0;
  for (let h = h0; h < H - 0.35; h += 0.42 * (0.85 + r() * 0.3), wi++) {
    const rel = (h - h0) / (H - h0), Lw = (0.35 + 2.5 * Math.pow(1 - rel, 1.1) * (0.85 + r() * 0.3)) * (0.75 + H / 40), droop = -0.12 - 0.32 * (1 - rel), rot = wi * 2.39 + r();
    const fr = []; for (let i = 0; i < 6; i++) fr.push([rot + i / 6 * 6.28 + (r() - 0.5) * 0.4, Lw * (0.85 + r() * 0.3), droop + (r() - 0.5) * 0.15]);
    wh.push([h, fr]);
  }
  return { H, wh };
}
function emitSpruce(sk, lod) {
  const W = GB(), L = GB(), H = sk.H;
  vcyl(W, new V3(0, -0.2, 0), new V3(0, H * 0.5, 0), 0.08 + H * 0.017, 0.1, lod ? 5 : 7, 0, 0.35); vcyl(W, new V3(0, H * 0.5, 0), new V3(0, H, 0), 0.1, 0.02, 5, 0, 0.35);
  sk.wh.forEach(([h, fr], wi) => {
    if (lod && wi % 2) return;
    fr.forEach(([az, Lw, droop], i) => {
      if (lod && i % 3 === 2) return;
      const d = dirOf(az, droop), mid = new V3(0, h, 0).addScaledVector(d, Lw / 2), side = new V3(-Math.sin(az), 0, Math.cos(az));
      const up = new V3().crossVectors(side, d).normalize(), wdt = Lw * 0.6 + 0.25;
      vcard(L, mid, d, side, Lw, wdt * (lod ? 1.5 : 1));
      if (!lod) vcard(L, mid, d, up.clone().multiplyScalar(0.75).addScaledVector(side, 0.65).normalize(), Lw, wdt * 0.8);
    });
  });
  vcard(L, new V3(0, H - 0.25, 0), new V3(0, 1, 0), new V3(1, 0, 0), 1.0, 0.45); vcard(L, new V3(0, H - 0.25, 0), new V3(0, 1, 0), new V3(0, 0, 1), 1.0, 0.45);
  L.h = [];
  for (let i = 0; i < L.p.length; i += 3) { const nx = L.p[i], nz = L.p[i + 2], ny = 0.55 + 0.25 * (L.p[i + 1] / H), l = Math.hypot(nx, ny, nz) || 1; L.n[i] = nx / l; L.n[i + 1] = ny / l; L.n[i + 2] = nz / l; L.h.push(Math.min(1, 0.25 + Math.hypot(nx, nz) / (0.6 + 2.4 * (1 - L.p[i + 1] / H)) * 0.8 + 0.2 * L.p[i + 1] / H)); }
  return { wood: gbGeo(W), leaf: gbGeo(L, false, true) };
}
// Furu: høy rett stamme, greiner bare i toppen, nåledusker
function genPine(seed) {
  const r = rng(seed), H = 9.5 + r() * 4, sk = { wood: [], clusters: [], H };
  const P1 = new V3((r() - 0.5) * 0.6, H * 0.45, (r() - 0.5) * 0.6), P2 = new V3(P1.x + (r() - 0.5) * 0.8, H * 0.8, P1.z + (r() - 0.5) * 0.8), P3 = new V3(P2.x + (r() - 0.5) * 0.5, H, P2.z + (r() - 0.5) * 0.5);
  sk.wood.push([new V3(0, -0.2, 0), P1, 0.26, 0.17, 0], [P1, P2, 0.17, 0.1, 0], [P2, P3, 0.1, 0.03, 1]);
  const nb = 13 + (r() * 5 | 0);
  for (let i = 0; i < nb; i++) {
    const rel = 0.48 + r() * 0.5, base = rel < 0.8 ? new V3().lerpVectors(P1, P2, (rel - 0.45) / 0.35) : new V3().lerpVectors(P2, P3, (rel - 0.8) / 0.2);
    const az = i * 2.4 + r() * 0.8, el = 0.02 + r() * 0.4, len = (1.3 + r() * 1.5) * (1.35 - rel), P = base.clone().addScaledVector(dirOf(az, el), len);
    sk.wood.push([base, P, 0.075, 0.03, 2]); sk.clusters.push([P.clone().add(new V3(0, 0.15, 0)), 1.1]); if (len > 0.9) sk.clusters.push([base.clone().lerp(P, 0.55).add(new V3(0, 0.25, 0)), 0.95]);
  }
  sk.clusters.push([P3.clone().add(new V3(0, 0.1, 0)), 1.1]);
  return sk;
}
function emitPine(sk, seed, lod) {
  const r = rng(seed + 555), W = GB(), L = GB();
  for (const [A, B, r0, r1, lv] of sk.wood) { if (lod && lv === 2) continue; vcyl(W, A, B, r0, r1, lod ? 5 : lv === 2 ? 4 : 7, 0, 0.3); }
  const cc = new V3(); sk.clusters.forEach(c => cc.add(c[0])); cc.multiplyScalar(1 / sk.clusters.length);
  for (const [E, s] of sk.clusters) { const n = lod ? 2 : 4; for (let k = 0; k < n; k++) { const sz = 1.7 * s * (lod ? 1.5 : 1) * (0.8 + r() * 0.4), a = r() * 6.28; const ax = new V3(Math.cos(a), (r() - 0.5) * 0.5, Math.sin(a)).normalize(), ay = new V3().crossVectors(ax, new V3(r() - 0.5, 1, r() - 0.5).normalize()).normalize(); vcard(L, E.clone().add(new V3((r() - 0.5) * 0.4, (r() - 0.5) * 0.3, (r() - 0.5) * 0.4)), ax, ay.lengthSq() > 0 ? ay : new V3(0, 0, 1), sz, sz * 0.8); } }
  radialNormals(L, cc, 1.3, 0.5);
  return { wood: gbGeo(W), leaf: gbGeo(L, false, true) };
}
// Busk og einer
function genBush(seed, lod) {
  const r = rng(seed), L = GB(), R = 0.75 + r() * 0.35, cc = new V3(0, R * 0.55, 0), n = lod ? 7 : 16;
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, el = Math.acos(1 - r() * 1.1), E = new V3(Math.cos(a) * Math.sin(el) * R * 0.75, R * 0.5 + Math.cos(el) * R * 0.55, Math.sin(a) * Math.sin(el) * R * 0.75);
    for (let k = 0; k < (lod ? 2 : 3); k++) randCard(L, E, (0.85 + r() * 0.35) * (lod ? 1.3 : 1), r);
  }
  radialNormals(L, cc, 1, 0.3);
  return gbGeo(L, false, true);
}
function genJuniper(seed, lod) {
  const r = rng(seed), L = GB(), H = 1.3 + r() * 1.6;
  for (let h = 0.15; h < H; h += lod ? 0.45 : 0.22) {
    const rel = h / H, Lw = 0.3 + 0.55 * Math.sin(Math.PI * Math.min(1, rel * 1.15 + 0.1)) * (0.8 + r() * 0.4);
    for (let i = 0; i < (lod ? 3 : 5); i++) { const az = r() * 6.28, d = dirOf(az, 0.9 + r() * 0.4), side = new V3(-Math.sin(az), 0, Math.cos(az)); vcard(L, new V3(0, h, 0).addScaledVector(d, Lw / 2), d, side, Lw, Lw * 0.7); }
  }
  L.h = [];
  for (let i = 0; i < L.p.length; i += 3) { const nx = L.p[i], nz = L.p[i + 2], l = Math.hypot(nx, 0.6, nz); L.n[i] = nx / l; L.n[i + 1] = 0.6 / l; L.n[i + 2] = nz / l; L.h.push(Math.min(1, 0.35 + Math.hypot(nx, nz) * 1.2)); }
  return gbGeo(L, false, true);
}
// Gresstust: mange buede strå med farge fra mørk rot til lys tupp
function genGrassClump(seed, blades, tall) {
  const r = rng(seed), b = GB(), base = new THREE.Color(), tip = new THREE.Color(), col = new THREE.Color();
  for (let k = 0; k < blades; k++) {
    const a = r() * 6.28, rr = 0.2 * Math.sqrt(r()), x0 = Math.cos(a) * rr, z0 = Math.sin(a) * rr;
    const hb = tall * (0.5 + r() * 0.7), w = 0.011 + r() * 0.011, lean = r() * 6.28, bend = 0.15 + r() * 0.35, face = r() * 6.28;
    const lx = Math.cos(lean), lz = Math.sin(lean), fx = Math.cos(face), fz = Math.sin(face);
    const dry = r() < 0.1, SR = THREE.SRGBColorSpace;
    base.setHSL(0.24 + r() * 0.03, 0.6, 0.16 + r() * 0.05, SR); tip.setHSL(dry ? 0.14 + r() * 0.03 : 0.19 + r() * 0.05, dry ? 0.5 : 0.58 + r() * 0.15, dry ? 0.58 : 0.4 + r() * 0.12, SR);
    const i0 = b.p.length / 3, LV = [0, 0.4, 0.75];
    for (const t of LV) {
      const cx = x0 + lx * bend * hb * t * t, cy = hb * t, cz = z0 + lz * bend * hb * t * t, ww = w * (1 - t * 0.75);
      col.lerpColors(base, tip, Math.pow(t, 0.8));
      for (const sd of [-1, 1]) { b.p.push(cx + fx * ww * sd, cy, cz + fz * ww * sd); b.n.push(0, 1, 0); b.uv.push(0, t); b.c.push(col.r, col.g, col.b); b.h.push(t); }
    }
    b.p.push(x0 + lx * bend * hb, hb, z0 + lz * bend * hb); b.n.push(0, 1, 0); b.uv.push(0, 1); b.c.push(tip.r, tip.g, tip.b); b.h.push(1);
    for (let s = 0; s < 2; s++) { const a0 = i0 + s * 2; b.idx.push(a0, a0 + 1, a0 + 3, a0, a0 + 3, a0 + 2); }
    b.idx.push(i0 + 4, i0 + 5, i0 + 6);
  }
  return gbGeo(b, true, true);
}
// Gresstue med stil: bredde, spredning, tørre topper, frøaks og fargetone
function genGrassClump2(seed, blades, tall, st) {
  const r = rng(seed), b = GB(), base = new THREE.Color(), tip = new THREE.Color(), col = new THREE.Color(), straw = new THREE.Color();
  for (let k = 0; k < blades; k++) {
    const a = r() * 6.28, rr = st.spread * Math.sqrt(r()), x0 = Math.cos(a) * rr, z0 = Math.sin(a) * rr;
    const hb = tall * (0.42 + r() * 0.78), w = (0.011 + r() * 0.012) * st.w, lean = r() * 6.28, bend = (0.12 + r() * 0.38) * (st.bend || 1), face = r() * 6.28;
    const lx = Math.cos(lean), lz = Math.sin(lean), fx = Math.cos(face), fz = Math.sin(face);
    const dry = r() < st.dry, SR = THREE.SRGBColorSpace;
    base.setHSL(0.23 + r() * 0.04 + st.hue, 0.6, 0.14 + r() * 0.06, SR);
    tip.setHSL(dry ? 0.12 + r() * 0.04 : 0.19 + r() * 0.06 + st.hue, dry ? 0.45 + r() * 0.15 : 0.58 + r() * 0.17, dry ? 0.56 + r() * 0.1 : 0.36 + r() * 0.14 + (st.light || 0), SR);
    const i0 = b.p.length / 3, LV = [0, 0.4, 0.75];
    for (const t of LV) {
      const cx = x0 + lx * bend * hb * t * t, cy = hb * t, cz = z0 + lz * bend * hb * t * t, ww = w * (1 - t * 0.75);
      col.lerpColors(base, tip, Math.pow(t, 0.8));
      for (const sd of [-1, 1]) { b.p.push(cx + fx * ww * sd, cy, cz + fz * ww * sd); b.n.push(0, 1, 0); b.uv.push(0, t); b.c.push(col.r, col.g, col.b); b.h.push(t); }
    }
    const tx = x0 + lx * bend * hb, tz = z0 + lz * bend * hb;
    b.p.push(tx, hb, tz); b.n.push(0, 1, 0); b.uv.push(0, 1); b.c.push(tip.r, tip.g, tip.b); b.h.push(1);
    for (let q = 0; q < 2; q++) { const a0 = i0 + q * 2; b.idx.push(a0, a0 + 1, a0 + 3, a0, a0 + 3, a0 + 2); }
    b.idx.push(i0 + 4, i0 + 5, i0 + 6);
    if (st.seed && r() < st.seed) {
      // Frøaks på toppen av strået
      straw.setHSL(0.11 + r() * 0.03, 0.42, 0.55 + r() * 0.12, SR); const L = 0.07 + r() * 0.05, sw = 0.014, j0 = b.p.length / 3, ty = hb + L * 0.15;
      for (const [px, py, pz] of [[tx, hb - 0.01, tz], [tx + fx * sw, hb + L * 0.45, tz + fz * sw], [tx + lx * 0.02, hb + L, tz + lz * 0.02], [tx - fx * sw, hb + L * 0.45, tz - fz * sw]]) { b.p.push(px, py, pz); b.n.push(0, 1, 0); b.uv.push(0, 1); b.c.push(straw.r, straw.g, straw.b); b.h.push(1); }
      b.idx.push(j0, j0 + 1, j0 + 2, j0, j0 + 2, j0 + 3);
    }
  }
  return gbGeo(b, true, true);
}
const GSTY = [
  { n: 1.0, tall: 0.62, w: 1.0, spread: 0.2, dry: 0.06, hue: 0, seed: 0, far: 0 },
  { n: 1.0, tall: 0.54, w: 1.1, spread: 0.25, dry: 0.03, hue: 0.012, light: 0.03, seed: 0, far: 0 },
  { n: 0.8, tall: 0.95, w: 0.85, spread: 0.16, dry: 0.2, hue: -0.005, seed: 0.35, far: 1 },
  { n: 1.1, tall: 0.34, w: 1.15, spread: 0.23, dry: 0.02, hue: 0.016, light: 0.05, seed: 0, far: 2 },
  { n: 1.0, tall: 0.72, w: 1.0, spread: 0.22, dry: 0.34, hue: -0.012, seed: 0.15, far: 1 },
  { n: 0.9, tall: 0.5, w: 1.05, spread: 0.32, dry: 0.08, hue: 0.006, bend: 1.6, seed: 0, far: 0 }
];
function genFlowers(seed, n) {
  const r = rng(seed), b = GB();
  for (let k = 0; k < n; k++) {
    const a = r() * 6.28, rr = 0.25 * Math.sqrt(r()), x0 = Math.cos(a) * rr, z0 = Math.sin(a) * rr, hgt = 0.22 + r() * 0.3, kind = r() * 4 | 0, fs = 0.07 + r() * 0.05;
    const i0 = b.p.length / 3, sw = 0.006;
    for (const [px, py, pz, u, v, h] of [[x0 - sw, 0, z0, 0.01, 0.01, 0], [x0 + sw, 0, z0, 0.24, 0.01, 0], [x0 + sw, hgt, z0, 0.24, 0.49, 1], [x0 - sw, hgt, z0, 0.01, 0.49, 1]]) { b.p.push(px, py, pz); b.n.push(0, 1, 0); b.uv.push(u, v); b.h.push(h); }
    b.idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
    const tilt = (r() - 0.5) * 0.5, j0 = b.p.length / 3, u0 = kind * 0.25, ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (const [sx, sz, u, v] of [[-1, -1, u0, 0.5], [1, -1, u0 + 0.25, 0.5], [1, 1, u0 + 0.25, 0], [-1, 1, u0, 0]]) { b.p.push(x0 + sx * fs, hgt + sz * fs * sa, z0 + sz * fs * ca); b.n.push(0, 1, 0); b.uv.push(u, 1 - v); b.h.push(1); }
    b.idx.push(j0, j0 + 1, j0 + 2, j0, j0 + 2, j0 + 3);
  }
  return gbGeo(b, false, true);
}

// ---- Materialer ----
const NOFLIP = `#include <normal_fragment_begin>
normal = normalize( vNormal );`;
const BACKLIT = amt => `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{ float bl = pow(max(dot(-normalize(vViewPosition), directionalLights[0].direction), 0.0), 4.0);
  reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * bl * ${amt}; }
#endif`;
const FOLIAGE_TINT = `#include <normal_fragment_maps>
{ float sl = dot(normal, uSunV), lit = smoothstep(-0.45, 0.8, sl);
  vec3 tnt = mix(vec3(0.5, 0.68, 0.72), vec3(1.16, 1.12, 0.76), lit);
  diffuseColor.rgb *= mix(vec3(0.9), tnt, uDay) * mix(0.42, 1.1, vAO); }`;
function leafMaterial(map, key, sway) {
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.86, metalness: 0 });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = WIND; sh.uniforms.uWindStr = WSTR; sh.uniforms.uSunV = SUNV; sh.uniforms.uDay = DAYU;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform float uWindStr;\nattribute float aH;\nvarying float vAO;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vAO = aH;
#ifdef USE_INSTANCING
float wph = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.23;
#else
float wph = 0.0;
#endif
float wy = max(position.y - 1.0, 0.0);
float wsw = (sin(uTime * 1.3 + wph) + 0.45 * sin(uTime * 2.9 + wph * 1.9 + position.x)) * ${sway.toFixed(4)} * uWindStr * wy;
transformed.x += wsw; transformed.z += wsw * 0.6; transformed.y += sin(uTime * 4.1 + position.x * 3.0 + position.z * 2.0) * 0.012 * uWindStr * wy * 0.3;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSunV; uniform float uDay;\nvarying float vAO;').replace('#include <normal_fragment_begin>', NOFLIP).replace('#include <normal_fragment_maps>', FOLIAGE_TINT).replace('#include <lights_fragment_end>', BACKLIT('0.55'));
  };
  m.customProgramCacheKey = () => 'vleaf2-' + key;
  return m;
}
function grassMaterial(map, key, mode) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: !map, map: map || null, alphaTest: map ? 0.4 : 0, side: THREE.DoubleSide, roughness: 0.92, metalness: 0 });
  const GM = mode === 'far' ? 1 : mode === 'near' ? 0 : 2, U = GRASSU[mode || 'flower'];
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = WIND; sh.uniforms.uWindStr = WSTR; sh.uniforms.uGL = U;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform float uWindStr; uniform vec4 uGL;\nattribute float aH;' + (GM === 1 ? '\nattribute float aHf;' : '') + '\nfloat gHash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
vec3 iRoot = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz;
float gd = distance(cameraPosition.xz, iRoot.xz), fadeK;
#if ${GM} == 0
fadeK = 1.0 - smoothstep(uGL.x, uGL.y, gd);
#elif ${GM} == 1
float gh = aHf, keep = mix(1.0, uGL.w, smoothstep(uGL.y, uGL.z, gd));
fadeK = smoothstep(uGL.x, uGL.y, gd) * (1.0 - smoothstep(keep - 0.12, keep, gh)) * (1.0 - smoothstep(uGL.z + 45.0, uGL.z + 90.0, gd));
#else
fadeK = 1.0 - smoothstep(uGL.x, uGL.y, gd);
#endif
transformed *= fadeK;
float gph = iRoot.x * 0.19 + iRoot.z * 0.13;
float gsw = (sin(uTime * 1.9 + gph) + 0.55 * sin(uTime * 3.4 + gph * 1.7) + 0.7 * sin(uTime * 0.65 + gph * 0.27)) * uWindStr;
vec3 gw = vec3(0.12, 0.0, 0.055) * gsw * aH * aH;
mat3 im3 = mat3(instanceMatrix);
transformed += transpose(im3) * gw / max(dot(im3[0], im3[0]), 1e-4) * fadeK;
transformed.y -= 0.03 * abs(gsw) * aH * aH * fadeK;
#endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', NOFLIP).replace('#include <lights_fragment_end>', BACKLIT('0.35'));
  };
  m.customProgramCacheKey = () => 'vgrass3-' + key + GM;
  return m;
}
function mossRock() {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.88 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
vec4 wpp = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
wpp = instanceMatrix * wpp;
#endif
vWP = (modelMatrix * wpp).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\nfloat rh(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }\nfloat rn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(mix(rh(i), rh(i+vec3(1,0,0)), f.x), mix(rh(i+vec3(0,1,0)), rh(i+vec3(1,1,0)), f.x), f.y), mix(mix(rh(i+vec3(0,0,1)), rh(i+vec3(1,0,1)), f.x), mix(rh(i+vec3(0,1,1)), rh(i+vec3(1,1,1)), f.x), f.y), f.z); }')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 wN = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
  float n1 = rn(vWP * 1.3), n2 = rn(vWP * 5.0 + 7.0);
  diffuseColor.rgb *= 0.82 + 0.3 * n1 + 0.08 * n2;
  float moss = smoothstep(0.35, 0.8, wN.y + (n1 - 0.5) * 0.5);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.34, 0.5, 0.16) * (0.8 + 0.4 * n2), moss * 0.85); }`);
  };
  m.customProgramCacheKey = () => 'vboulder';
  return m;
}
function genBoulder(seed) {
  const r = rng(seed), g = mergeVertices(new THREE.IcosahedronGeometry(1, 3)), p = g.attributes.position;
  const f = [[r() * 6, r() * 6, r() * 6, 1.6 + r()], [r() * 6, r() * 6, r() * 6, 3.1 + r()], [r() * 6, r() * 6, r() * 6, 5.5 + r()]];
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const d = 1 + 0.16 * Math.sin(x * f[0][3] + f[0][0]) * Math.sin(y * f[0][3] + f[0][1]) * Math.sin(z * f[0][3] + f[0][2]) + 0.07 * Math.sin(x * f[1][3] + f[1][0] + z * 2) + 0.03 * Math.sin(y * f[2][3] + f[2][1] + x * 3);
    x *= d * (1.15 + r() * 0.02); y *= d * 0.72; z *= d;
    if (y < -0.25) y = -0.25 + (y + 0.25) * 0.3;
    p.setXYZ(i, x, y + 0.2, z);
  }
  g.computeVertexNormals(); return g;
}
// Lupintust: noen stengler med blomstertårn
function genLupine(seed, n) {
  const r = rng(seed), b = GB();
  for (let k = 0; k < n; k++) {
    const a = r() * 6.28, rr = 0.22 * Math.sqrt(r()), x0 = Math.cos(a) * rr, z0 = Math.sin(a) * rr, hgt = 0.55 + r() * 0.45, col = (r() < 0.45 ? 0 : r() < 0.6 ? 1 : r() < 0.6 ? 2 : 3), u0 = col * 0.25, lean = (r() - 0.5) * 0.15;
    for (const rot of [0, Math.PI / 2]) {
      const cx = Math.cos(a * 3 + rot) * 0.09, cz = Math.sin(a * 3 + rot) * 0.09, i0 = b.p.length / 3;
      for (const [sx, t, u, v] of [[-1, 0, u0 + 0.01, 0.0], [1, 0, u0 + 0.24, 0.0], [1, 1, u0 + 0.24, 1.0], [-1, 1, u0 + 0.01, 1.0]]) { b.p.push(x0 + cx * sx + lean * t, hgt * t, z0 + cz * sx); b.n.push(0, 1, 0); b.uv.push(u, v * 0.98); b.h.push(t); }
      b.idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
    }
  }
  return gbGeo(b, false, true);
}
function initVeg(Q) {
  if (VEG.ready && VEG.blades === Q.blades) return;
  if (!VEG.tex) VEG.tex = makeVegTextures();
  const T = VEG.tex;
  if (!VEG.mat) VEG.mat = {
    bark: std({ map: T.bark, roughness: 0.95 }), birchBark: std({ map: T.birchBark, roughness: 0.8 }), pineBark: std({ map: T.pineBark, roughness: 0.9 }),
    leaf: leafMaterial(T.leaf, 'leaf', 0.012), birch: leafMaterial(T.birch, 'birch', 0.018), spruce: leafMaterial(T.spruce, 'spruce', 0.007), pine: leafMaterial(T.pine, 'pine', 0.008),
    grass: grassMaterial(null, 'g', 'near'), grassFar: grassMaterial(null, 'gf', 'far'), flower: grassMaterial(T.flower, 'f', 'flower'), lupine: grassMaterial(T.lupine, 'l', 'lupine'), rock: mossRock()
  };
  if (!VEG.trees) {
    VEG.trees = { broad: [], birch: [], spruce: [], pine: [] };
    for (let v = 0; v < 3; v++) {
      const b = genBroad(100 + v); VEG.trees.broad.push({ hi: emitBroad(b, 100 + v, false), lo: emitBroad(b, 100 + v, true), wm: 'bark', lm: 'leaf' });
      const bi = genBirch(200 + v); VEG.trees.birch.push({ hi: emitBirch(bi, 200 + v, false), lo: emitBirch(bi, 200 + v, true), wm: 'birchBark', lm: 'birch' });
      const sp = genSpruce(300 + v); VEG.trees.spruce.push({ hi: emitSpruce(sp, false), lo: emitSpruce(sp, true), wm: 'bark', lm: 'spruce' });
      const pi = genPine(400 + v); VEG.trees.pine.push({ hi: emitPine(pi, 400 + v, false), lo: emitPine(pi, 400 + v, true), wm: 'pineBark', lm: 'pine' });
    }
    VEG.bush = [0, 1, 2].map(v => ({ hi: genBush(500 + v, false), lo: genBush(500 + v, true) }));
    VEG.juniper = [0, 1].map(v => ({ hi: genJuniper(600 + v, false), lo: genJuniper(600 + v, true) }));
  }
  VEG.grass = GSTY.map((st, v) => genGrassClump2(700 + v, Math.round(Q.blades * st.n), st.tall, st));
  VEG.grassFar = [0, 2, 3].map((v, i) => genGrassClump2(760 + i, 4, GSTY[v].tall, { ...GSTY[v], w: GSTY[v].w * 2.6, seed: 0 }));
  VEG.flowers = [0, 1].map(v => genFlowers(800 + v, 5));
  if (!VEG.lupine) VEG.lupine = [0, 1, 2].map(v => genLupine(900 + v, 4 + v)); if (!VEG.boulder) VEG.boulder = [0, 1, 2].map(v => genBoulder(950 + v));
  VEG.blades = Q.blades; VEG.ready = true;
}

// Instanser med frustum-culling (beregner grensekule)
function vinst(geo, mat, list, cast) {
  const im = inst(geo, mat, list, cast); if (!im) return null;
  im.frustumCulled = true; im.computeBoundingSphere(); return im;
}
const TREE_TINT = ['#ffffff', '#f2f7e6', '#e6eed8', '#fbffe8', '#dfe9cf', '#fff2c0', '#e9f7b0'].map(c => new THREE.Color(c));
const BUSH_TINT = ['#e8f0d8', '#f4f0c0', '#e0f0c0', '#d4e4c0', '#f0e6b0'].map(c => new THREE.Color(c));
const BOULDER_C = ['#a7a9a6', '#9a9c9b', '#b4b3ad', '#8f9293', '#a59f95'].map(c => new THREE.Color(c));
const GRASS_TINT = ['#ffffff', '#f4f8e4', '#e8f2d2', '#fff8dc', '#dcebc8'].map(c => new THREE.Color(c));
function rutAt(s, u) { const rc = 1.6 * C.noise(s * 0.018 + 5), du = Math.abs(u - rc); return Math.exp(-((du - 0.95) ** 2) / 0.09); }

// Legger trær, busker, gress og blomster i en bit av løypa. kind: 'meadow' | 'fjord' | 'mountain'
function vegChunk(o) {
  const { s0, r, hy, place, grp, disp, Q, kind, wet, skip } = o, lists = {}, lod = { near: [], far: [], gNear: [], gFar: [], flw: [] };
  const occ = new Set(), cellK = (x, z) => Math.round(x / 2.2) + ',' + Math.round(z / 2.2);
  const add = (sp, v, item) => { const k = sp + v; (lists[k] || (lists[k] = { sp, v, items: [] })).items.push(item); };
  // Trær: skogsområder styrt av støy, åpnere nær løypa
  const nCand = Math.round((kind === 'fjord' ? 150 : kind === 'mountain' ? 90 : 230) * Q.forest);
  for (let k = 0; k < nCand; k++) {
    const s = s0 + r() * CH, side = r() < 0.5 ? -1 : 1;
    const uA = kind === 'mountain' ? 7 + r() * (o.uMax - 7) : kind === 'fjord' ? (side < 0 ? 7.5 + Math.pow(r(), 0.9) * 24 : 8 + Math.pow(r(), 0.9) * 26) : 7.6 + Math.pow(r(), 0.8) * 28.5;
    const zone = C.noise(s * 0.011 + side * 31.7 + 3), conif = C.noise(s * 0.006 + side * 11.3 + 40);
    let dens;
    if (kind === 'meadow') dens = (0.12 + 0.88 * smooth(-0.2, 0.3, zone)) * (0.25 + 0.75 * smooth(9, 15, uA));
    else if (kind === 'fjord') dens = 0.25 + 0.75 * smooth(-0.3, 0.25, zone);
    else dens = o.treeDens ? o.treeDens(s, side * uA) : 0.3;
    if (r() > dens || (s > -45 && s < 30 && uA < 25)) continue;
    const u = o.compU ? o.compU(s, side * uA) : side * uA, y = hy(s, u);
    if (skip && skip(s, u, y)) continue;
    if (wet && wet(s)) continue;
    const p = place(s, u, y - 0.1), ck = cellK(p.x, p.z); if (occ.has(ck)) continue; occ.add(ck);
    let sp; const q = r();
    if (kind === 'meadow') sp = uA < 14 ? (q < 0.5 ? 'birch' : q < 0.88 ? 'broad' : 'spruce') : conif > 0.05 ? (q < 0.7 ? 'spruce' : q < 0.85 ? 'pine' : 'birch') : (q < 0.4 ? 'broad' : q < 0.72 ? 'birch' : 'spruce');
    else if (kind === 'fjord') sp = side < 0 ? (q < 0.45 ? 'pine' : q < 0.8 ? 'spruce' : 'birch') : (q < 0.45 ? 'birch' : q < 0.75 ? 'broad' : 'spruce');
    else sp = o.species(s, u, y, q);
    const sc = (sp === 'spruce' ? 0.75 : 0.8) + r() * 0.5;
    add(sp, (r() * 3) | 0, { ...p, s: sc, sy: sc * (0.9 + r() * 0.2), ry: r() * 6.28, c: TREE_TINT[(r() * TREE_TINT.length) | 0] });
  }
  // Busker og einer
  const nB = Math.round((kind === 'mountain' ? 34 : 60) * Q.forest);
  for (let k = 0; k < nB; k++) {
    const s = s0 + r() * CH, side = r() < 0.5 ? -1 : 1, uA = 6.9 + Math.pow(r(), 1.2) * 24, u = o.compU ? o.compU(s, side * uA) : side * uA, y = hy(s, u);
    if ((skip && skip(s, u, y)) || (wet && wet(s)) || (s > -45 && s < 30 && uA < 20)) continue;
    const jun = kind !== 'meadow' && r() < 0.5, sc = 0.6 + r() * 0.9;
    add(jun ? 'juniper' : 'bush', (r() * (jun ? 2 : 3)) | 0, { ...place(s, u, y - 0.12), s: sc, sy: sc * (0.8 + r() * 0.3), ry: r() * 6.28, c: BUSH_TINT[(r() * BUSH_TINT.length) | 0] });
  }
  for (const k in lists) {
    const { sp, v, items } = lists[k];
    if (sp === 'bush' || sp === 'juniper') {
      const G = VEG[sp][v], m = sp === 'bush' ? VEG.mat.leaf : VEG.mat.spruce;
      const a = vinst(G.hi, m, items, true), b = vinst(G.lo, m, items, true);
      if (a) { grp.add(a); lod.near.push(a); disp.push({ dispose: () => a.dispose() }); } if (b) { grp.add(b); lod.far.push(b); disp.push({ dispose: () => b.dispose() }); }
      continue;
    }
    const V = VEG.trees[sp][v];
    for (const [lvl, arr] of [['hi', lod.near], ['lo', lod.far]]) {
      const w = vinst(V[lvl].wood, VEG.mat[V.wm], items, true), l = vinst(V[lvl].leaf, VEG.mat[V.lm], items, true);
      for (const m of [w, l]) if (m) { grp.add(m); arr.push(m); disp.push({ dispose: () => m.dispose() }); }
    }
  }
  // Gress: flekkvis og i små klynger, varierte tuer, tettest langs veikanten
  const gl = GSTY.map(() => []), fl = [[], []], nG = Math.round(Q.grassN * (o.grassK ?? 1));
  for (let k = 0; k < nG; k++) {
    const s = s0 + r() * CH, side = r() < 0.5 ? -1 : 1, um = o.uMin ? o.uMin(s) : 5.7, uA = r() < 0.7 ? um + Math.pow(r(), 1.15) * 15 : um + 14.3 + r() * (o.uMax ? o.uMax - 20 : 14), ue = uA - um + 5.7;
    const pz = C.noise(s * 0.061 + side * 17.3 + uA * 0.093), pz2 = C.noise(s * 0.17 + side * 5.1 + uA * 0.31 + 40);
    const dens = Math.max(0.12 + 0.88 * smooth(-0.3, 0.3, pz) * (0.55 + 0.45 * smooth(-0.4, 0.4, pz2)), ue < 8.5 ? 0.75 : 0);
    if (r() > dens) continue;
    const tallZ = smooth(0.05, 0.55, C.noise(s * 0.027 + side * 9.7 + uA * 0.041 + 11)), nc = 1 + ((r() * (dens > 0.6 ? 4 : 2)) | 0);
    for (let c = 0; c < nc; c++) {
      const ss = s + (r() - 0.5) * 0.9, uu = side * Math.max(um - 0.05, uA + (r() - 0.5) * 0.9);
      let u = uu, sc = 0.72 + r() * 0.55;
      if (o.grassOK) { const g = o.grassOK(ss, u); if (!g) continue; sc *= g; }
      if (Math.abs(u) > um - 0.1 && o.compU) u = o.compU(ss, u);
      const y = hy(ss, u);
      if (skip && skip(ss, u, y)) continue;
      const q = r(), v = ue < 7.2 ? (q < 0.55 ? 3 : q < 0.85 ? 1 : 0) : tallZ > 0.5 ? (q < 0.45 ? 2 : q < 0.8 ? 4 : 0) : (q < 0.34 ? 0 : q < 0.62 ? 1 : q < 0.8 ? 5 : q < 0.92 ? 3 : 4);
      gl[v].push({ ...place(ss, u, y - 0.02), s: sc, sy: sc * (0.78 + r() * 0.5) * (1 + 0.25 * tallZ), ry: r() * 6.28, c: GRASS_TINT[(r() * GRASS_TINT.length) | 0] });
    }
  }
  const nF = Math.round(Q.flowerN * (o.flowerK ?? 1));
  for (let k = 0; k < nF; k++) {
    const s = s0 + r() * CH, side = r() < 0.5 ? -1 : 1, uA = 5.7 + r() * 22;
    if (C.noise(s * 0.05 + side * 7 + uA * 0.08) < -0.05) continue;
    let u = side * uA; if (o.compU) u = o.compU(s, u);
    const y = hy(s, u); if ((skip && skip(s, u, y)) || (wet && wet(s))) continue;
    fl[(r() * 2) | 0].push({ ...place(s, u, y - 0.02), s: 0.8 + r() * 0.5, ry: r() * 6.28 });
  }
  const lu = [[], [], []], nLu = Math.round((Q.lupineN || 0) * (o.flowerK ?? 1));
  for (let k = 0; k < nLu; k++) {
    const s = s0 + r() * CH, side = r() < 0.5 ? -1 : 1, uA = 5.9 + r() * 24;
    if (C.noise(s * 0.035 + side * 13 + uA * 0.05) < 0.1) continue;
    let u = side * uA; if (o.compU) u = o.compU(s, u);
    const y = hy(s, u); if ((skip && skip(s, u, y)) || (wet && wet(s))) continue;
    lu[(r() * 3) | 0].push({ ...place(s, u, y - 0.03), s: 0.8 + r() * 0.5, sy: 0.8 + r() * 0.5, ry: r() * 6.28 });
  }
  lu.forEach((L, i) => { const m = vinst(VEG.lupine[i], VEG.mat.lupine, L, false); if (m) { grp.add(m); disp.push({ dispose: () => m.dispose() }); } });
  const bo = [[], [], []], nBo = Math.round((kind === 'mountain' ? 10 : 9) * Q.forest);
  for (let k = 0; k < nBo; k++) {
    const s = s0 + r() * CH, side = r() < 0.5 ? -1 : 1, uA = 6.8 + Math.pow(r(), 1.2) * 26; let u = side * uA; if (o.compU) u = o.compU(s, u);
    const y = hy(s, u); if (skip && skip(s, u, y)) continue;
    const sc = 0.35 + Math.pow(r(), 2) * 1.3; bo[(r() * 3) | 0].push({ ...place(s, u, y - 0.08 * sc), s: sc, sy: sc * (0.8 + r() * 0.4), ry: r() * 6.28, c: BOULDER_C[(r() * BOULDER_C.length) | 0] });
  }
  bo.forEach((L, i) => { const m = vinst(VEG.boulder[i], VEG.mat.rock, L, true); if (m) { grp.add(m); lod.near.push(m); disp.push({ dispose: () => m.dispose() }); const m2 = vinst(VEG.boulder[i], VEG.mat.rock, L, false); grp.add(m2); lod.far.push(m2); disp.push({ dispose: () => m2.dispose() }); } });
  gl.forEach((L, i) => { const m = vinst(VEG.grass[i], VEG.mat.grass, L, false); if (m) { m.receiveShadow = true; grp.add(m); lod.gNear.push(m); disp.push({ dispose: () => m.dispose() }); } });
  // Fjerne tuer: sortert etter et tilfeldig tall, så de første i lista er de som står igjen lengst unna (færre hjørner å regne på)
  [0, 1, 2].forEach(f => {
    const L = []; GSTY.forEach((st, i) => { if (st.far === f) L.push(...gl[i]); }); if (!L.length) return;
    const hs = L.map(() => r()).sort((a, b) => a - b), geo = VEG.grassFar[f].clone(), hf = new Float32Array(hs);
    geo.setAttribute('aHf', new THREE.InstancedBufferAttribute(hf, 1));
    const m = vinst(geo, VEG.mat.grassFar, L, false); if (!m) { geo.dispose(); return; }
    m.userData.hs = hf; m.receiveShadow = true; grp.add(m); lod.gFar.push(m); disp.push({ dispose: () => { m.dispose(); geo.dispose(); } });
  });
  fl.forEach((L, i) => { const m = vinst(VEG.flowers[i], VEG.mat.flower, L, false); if (m) { grp.add(m); lod.flw.push(m); disp.push({ dispose: () => m.dispose() }); } });
  lod.far.forEach(m => m.visible = false);
  return lod;
}

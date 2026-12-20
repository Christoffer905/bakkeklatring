
// ================= Gårder: rød låve, våningshus med lys i vinduene, og kyr på beite =================
const FARM = {}, _fzp = new V3();
function boxUV(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); const su = ax > 0.5 ? d : w, sv = ay > 0.5 ? d : h; uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); }
  return g;
}
// Grunnmur: huset settes så ingen del henger i lufta, og muren går helt ned til det laveste punktet under huset.
// hAt(x, z) gir bakkehøyden under punktet (x, z) i husets eget koordinatsystem.
function seatOn(b, hAt, sink = 0.4) {
  const fp = b.userData.fp || [6, 5, 0, 0], [W, D, cx, cz] = [fp[0], fp[1], fp[2] || 0, fp[3] || 0], sc = b.scale.y || 1, n = 5;
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const h = hAt((cx + (i / n - 0.5) * (W + 0.5)) * sc, (cz + (j / n - 0.5) * (D + 0.5)) * sc); if (h < lo) lo = h; if (h > hi) hi = h; }
  const y = Math.max(lo + 0.06, hi - sink); b.position.y = y;
  b.userData.fh = y - lo;
  const M = FARM.m.stone;
  if (b.userData.piers) {
    for (const [px, pz] of b.userData.piers) { const d = (y - hAt(px * sc, pz * sc)) / sc + 0.6; if (d > 0.3) { const m = new THREE.Mesh(boxUV(0.44, d, 0.44), M); m.position.set(px, 0.04 - d / 2, pz); m.castShadow = m.receiveShadow = true; b.add(m); } }
  } else {
    const d = (y - lo) / sc + 0.7, m = new THREE.Mesh(boxUV(W + 0.3, d, D + 0.3), M); m.position.set(cx, 0.06 - d / 2, cz); m.castShadow = m.receiveShadow = true; b.add(m);
    // Trapp ned til bakken foran døra når muren blir høy
    const fr = hAt(cx * sc, (cz + D / 2 + 1.2) * sc), st = (y - fr) / sc;
    if (st > 0.55 && b.userData.door !== false) for (let k = 0, nS = Math.min(12, Math.ceil(st / 0.2)); k < nS; k++) { const ss = new THREE.Mesh(boxUV(1.4, 0.2, 0.34), M); ss.position.set(cx, -0.1 - k * 0.2, cz + D / 2 + 0.32 + k * 0.3); ss.castShadow = ss.receiveShadow = true; b.add(ss); }
  }
  return y;
}
// Plasserer et hus ved (s, u) langs veien, dreid ry i forhold til veien, med grunnmur ned til bakken
function seatTrack(b, s, u, ry, hy, sink) {
  trackPos(s, u, 0, b.position); b.rotation.y = -C.heading(s) + ry;
  const c = Math.cos(ry), sn = Math.sin(ry);
  const y = seatOn(b, (x, z) => hy(s + x * c + z * sn, u - x * sn + z * c), sink);
  if (window.__seats) window.__seats.push([C.track, s, u, b.userData.fh]);
  return y;
}
// Samme for hus som plasseres i verdenskoordinater (fjellbanen)
function seatWorld(b, gw, sink) {
  const th = b.rotation.y, c = Math.cos(th), sn = Math.sin(th), px = b.position.x, pz = b.position.z;
  return seatOn(b, (x, z) => gw(px + x * c + z * sn, pz - x * sn + z * c), sink);
}
function farmTex(w, h, draw) { const t = vtex(w, h, 5, draw, true); return t; }
function initFarm() {
  if (FARM.ready) return;
  const planks = (base, dark) => farmTex(128, 128, (x, W, H, r) => {
    x.fillStyle = base; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { const v = 0.88 + r() * 0.2; x.fillStyle = `rgba(${v > 1 ? 255 : 0},${v > 1 ? 255 : 0},${v > 1 ? 255 : 0},${Math.abs(v - 1) * 0.6})`; x.fillRect(i * 16, 0, 16, H); }
    for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.08})`; x.fillRect(r() * W, r() * H, 1 + r() * 2, 6 + r() * 30); }
    x.fillStyle = dark; for (let i = 0; i <= 8; i++) x.fillRect(i * 16 - 1, 0, 2, H);
  });
  const siding = (base) => farmTex(128, 128, (x, W, H, r) => {
    x.fillStyle = base; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(0, i * 16 + 13, W, 3); x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(0, i * 16, W, 2); }
    for (let i = 0; i < 200; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.05})`; x.fillRect(r() * W, r() * H, 8 + r() * 30, 1); }
  });
  const shingles = (base) => farmTex(128, 128, (x, W, H, r) => {
    x.fillStyle = base; x.fillRect(0, 0, W, H);
    for (let row = 0; row < 8; row++) for (let c = 0; c < 9; c++) { const off = row % 2 ? 8 : 0, l = 0.75 + r() * 0.4; x.fillStyle = `rgba(${l > 1 ? 255 : 0},${l > 1 ? 255 : 0},${l > 1 ? 255 : 0},${Math.abs(l - 1) * 0.7})`; x.fillRect(c * 16 - off, row * 16, 15, 14); x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(c * 16 - off, row * 16 + 14, 16, 2); }
  });
  const stone = farmTex(128, 64, (x, W, H, r) => { x.fillStyle = '#7d7a72'; x.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { const l = 100 + r() * 70; x.fillStyle = `rgb(${l},${l - 4},${l - 10})`; x.beginPath(); x.ellipse(r() * W, r() * H, 8 + r() * 10, 5 + r() * 6, 0, 0, 6.28); x.fill(); } });
  const repeat = (t, a, b) => { t.repeat.set(a, b); return t; };
  FARM.m = {
    barn: std({ map: repeat(planks('#a8362b', 'rgba(60,15,10,0.6)'), 0.5, 0.5), roughness: 0.85 }),
    white: std({ map: repeat(siding('#efeae0'), 0.5, 0.5), roughness: 0.8 }), yellow: std({ map: repeat(siding('#e7c46a'), 0.5, 0.5), roughness: 0.8 }),
    roof: std({ map: repeat(shingles('#4a4642'), 0.45, 0.45), roughness: 0.9 }), roofR: std({ map: repeat(shingles('#6b3a2c'), 0.45, 0.45), roughness: 0.9 }),
    trim: std({ color: '#f6f3ea', roughness: 0.6 }), stone: std({ map: repeat(stone, 0.4, 0.8), roughness: 0.95 }), door: std({ color: '#5b3a24', roughness: 0.7 }),
    win: std({ color: '#2a3440', roughness: 0.15, metalness: 0.2, emissive: '#ffb45a', emissiveIntensity: 0 })
  };
  FARM.barn = buildBarn(); FARM.house = { white: buildFarmhouse('white'), yellow: buildFarmhouse('yellow') }; FARM.cow = buildCow();
  FARM.ready = true;
}
function addWin(g, x, y, z, w, h, ry) {
  const f = new THREE.Group(); f.position.set(x, y, z); f.rotation.y = ry; g.add(f);
  f.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.06), FARM.m.trim));
  const gl = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.07), FARM.m.win); f.add(gl);
  f.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.09), FARM.m.trim)); f.add(new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.09), FARM.m.trim));
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, 0.06, 0.16), FARM.m.trim); sill.position.set(0, -h / 2 - 0.09, 0.04); f.add(sill);
}
function buildBarn() {
  const g = new THREE.Group(), W = 7.5, D = 9, H = 3.6, M = FARM.m;
  const base = new THREE.Mesh(boxUV(W + 0.3, 0.6, D + 0.3), M.stone); base.position.y = 0.3; g.add(base);
  const walls = new THREE.Mesh(boxUV(W, H, D), M.barn); walls.position.y = 0.6 + H / 2; g.add(walls);
  const prof = [[-W / 2 - 0.35, 0], [-W / 2 + 0.35, 2.0], [0, 3.7], [W / 2 - 0.35, 2.0], [W / 2 + 0.35, 0]];
  const sh = new THREE.Shape(); sh.moveTo(prof[0][0], prof[0][1]); prof.slice(1).forEach(p => sh.lineTo(p[0], p[1])); sh.lineTo(W / 2 + 0.35, -0.15); sh.lineTo(-W / 2 - 0.35, -0.15); sh.closePath();
  const roof = new THREE.ExtrudeGeometry(sh, { depth: D + 0.7, bevelEnabled: false }); roof.translate(0, 0.6 + H, -D / 2 - 0.35);
  g.add(new THREE.Mesh(roof, M.roof));
  const gable = new THREE.Shape(); gable.moveTo(-W / 2, 0); gable.lineTo(-W / 2 + 0.3, 1.85); gable.lineTo(0, 3.45); gable.lineTo(W / 2 - 0.3, 1.85); gable.lineTo(W / 2, 0); gable.closePath();
  for (const z of [D / 2 + 0.01, -D / 2 - 0.06]) { const gg = new THREE.ExtrudeGeometry(gable, { depth: 0.05, bevelEnabled: false }); gg.translate(0, 0.6 + H, z); g.add(new THREE.Mesh(gg, M.barn)); }
  // Stor port med kryss og hvite lister
  const door = new THREE.Group(); door.position.set(0, 0.6, D / 2 + 0.04); g.add(door);
  door.add(new THREE.Mesh(at(new THREE.BoxGeometry(3.2, 2.9, 0.06), 0, 1.45), M.barn));
  for (const [w, h, x, y] of [[3.4, 0.16, 0, 2.95], [0.16, 2.95, -1.68, 1.47], [0.16, 2.95, 1.68, 1.47], [0.14, 2.9, 0, 1.45]]) door.add(new THREE.Mesh(at(new THREE.BoxGeometry(w, h, 0.09), x, y), M.trim));
  for (const sx of [-1, 1]) for (const d of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.12, 0.08), M.trim); b.position.set(sx * 0.8, 1.45, 0.02); b.rotation.z = d * 1.06; door.add(b); }
  addWin(g, 0, 0.6 + H + 1.6, D / 2 + 0.07, 0.8, 0.8, 0);
  for (const z of [-2.5, 0, 2.5]) for (const sx of [-1, 1]) addWin(g, sx * (W / 2 + 0.03), 2.5, z, 0.7, 0.55, sx * Math.PI / 2);
  for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) { const c = new THREE.Mesh(at(new THREE.BoxGeometry(0.16, H, 0.16), x, 0.6 + H / 2, z), M.trim); g.add(c); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.fp = [W, D];
  return g;
}
function buildFarmhouse(col) {
  const g = new THREE.Group(), W = 6.4, D = 5.2, H = 4.6, M = FARM.m;
  const base = new THREE.Mesh(boxUV(W + 0.25, 0.55, D + 0.25), M.stone); base.position.y = 0.27; g.add(base);
  const walls = new THREE.Mesh(boxUV(W, H, D), M[col]); walls.position.y = 0.55 + H / 2; g.add(walls);
  const sh = new THREE.Shape(); sh.moveTo(-W / 2 - 0.45, -0.1); sh.lineTo(0, 2.5); sh.lineTo(W / 2 + 0.45, -0.1); sh.lineTo(W / 2 + 0.45, -0.3); sh.lineTo(0, 2.3); sh.lineTo(-W / 2 - 0.45, -0.3); sh.closePath();
  const roof = new THREE.ExtrudeGeometry(sh, { depth: D + 0.8, bevelEnabled: false }); roof.translate(0, 0.55 + H, -D / 2 - 0.4); g.add(new THREE.Mesh(roof, M.roofR));
  const gable = new THREE.Shape(); gable.moveTo(-W / 2, 0); gable.lineTo(0, 2.25); gable.lineTo(W / 2, 0); gable.closePath();
  for (const z of [D / 2 + 0.005, -D / 2 - 0.055]) { const gg = new THREE.ExtrudeGeometry(gable, { depth: 0.05, bevelEnabled: false }); gg.translate(0, 0.55 + H, z); g.add(new THREE.Mesh(gg, M[col])); }
  for (const x of [-1.9, -0.65, 0.65, 1.9]) for (const y of [1.65, 3.75]) { if (y < 2 && Math.abs(x) < 1) continue; addWin(g, x, 0.55 + y, D / 2 + 0.04, 0.68, 0.95, 0); addWin(g, x, 0.55 + y, -D / 2 - 0.04, 0.68, 0.95, Math.PI); }
  addWin(g, 0, 0.55 + H + 1.0, D / 2 + 0.06, 0.6, 0.6, 0);
  const door = new THREE.Mesh(at(new THREE.BoxGeometry(1.0, 2.0, 0.08), 0, 1.55, D / 2 + 0.05), M.door); g.add(door);
  for (let i = 0; i < 3; i++) g.add(new THREE.Mesh(at(boxUV(1.6, 0.18, 0.4), 0, 0.09 + i * 0.18, D / 2 + 0.85 - i * 0.32), M.stone));
  const porch = new THREE.Mesh(at(new THREE.BoxGeometry(1.9, 0.08, 1.2), 0, 2.85, D / 2 + 0.6), M.trim); g.add(porch);
  for (const x of [-0.85, 0.85]) g.add(new THREE.Mesh(at(new THREE.CylinderGeometry(0.06, 0.06, 2.3, 8), x, 1.7, D / 2 + 1.1), M.trim));
  const lamp = new THREE.Mesh(at(new THREE.SphereGeometry(0.1, 10, 8), 0.7, 2.6, D / 2 + 0.12), M.win); g.add(lamp);
  const ch = new THREE.Mesh(at(boxUV(0.6, 1.8, 0.6), 1.4, 0.55 + H + 1.6, -0.8), M.stone); g.add(ch);
  for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) g.add(new THREE.Mesh(at(new THREE.BoxGeometry(0.15, H, 0.15), x, 0.55 + H / 2, z), M.trim));
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.fp = [W, D + 0.9, 0, 0.45];
  return g;
}
function buildCow() {
  const r = rng(77), Wc = '#f4f1ea', Bc = '#25221f', Pc = '#e7a59b', Dc = '#3a332c', body = [], head = [], tail = [];
  const add = (arr, g, c) => arr.push(vcol(g, c));
  add(body, new THREE.SphereGeometry(1, 20, 14).scale(0.85, 0.46, 0.42).translate(0, 1.05, 0), Wc);
  for (let i = 0; i < 9; i++) { const a = r() * 6.28, b = (r() - 0.5) * 2.2, s = 0.18 + r() * 0.16; const p = new THREE.SphereGeometry(1, 12, 8); p.scale(s * 1.4, s, s * 0.6); const x = Math.cos(a) * 0.7, y = 1.05 + Math.sin(b) * 0.36, z = Math.sin(a) * 0.38 * Math.sign(Math.sin(a) || 1); p.translate(x * 0.95, y, (Math.abs(z) < 0.2 ? Math.sign(z || 1) * 0.36 : z)); add(body, p, Bc); }
  for (const [x, z] of [[0.55, 0.22], [0.55, -0.22], [-0.55, 0.22], [-0.55, -0.22]]) { add(body, new THREE.CylinderGeometry(0.075, 0.065, 0.75, 8).translate(x, 0.4, z), Wc); add(body, new THREE.CylinderGeometry(0.075, 0.08, 0.1, 8).translate(x, 0.04, z), Dc); }
  add(body, new THREE.SphereGeometry(0.14, 10, 8).translate(-0.35, 0.65, 0), Pc);
  // Hode og nakke bygges rundt skulderleddet (0.55, 1.2)
  const hx = 0.55, hy = 1.2;
  add(head, new THREE.SphereGeometry(1, 14, 10).scale(0.34, 0.26, 0.24).translate(0.75 - hx, 1.22 - hy, 0), Wc);
  add(head, new THREE.SphereGeometry(1, 16, 12).scale(0.3, 0.22, 0.2).rotateZ(-0.5).translate(1.02 - hx, 1.16 - hy, 0), Bc);
  add(head, new THREE.SphereGeometry(1, 12, 10).scale(0.14, 0.12, 0.16).translate(1.2 - hx, 1.0 - hy, 0), Pc);
  for (const z of [-1, 1]) { add(head, new THREE.SphereGeometry(1, 8, 6).scale(0.1, 0.04, 0.07).translate(0.96 - hx, 1.3 - hy, z * 0.2), Bc); add(head, new THREE.ConeGeometry(0.035, 0.14, 6).rotateX(-z * 0.9).translate(0.98 - hx, 1.38 - hy, z * 0.12), Dc); add(head, new THREE.SphereGeometry(0.022, 8, 6).translate(1.08 - hx, 1.21 - hy, z * 0.15), '#0d0c0b'); }
  add(tail, new THREE.CylinderGeometry(0.02, 0.02, 0.6, 5).translate(0, -0.3, 0), Dc); add(tail, new THREE.SphereGeometry(0.05, 8, 6).scale(1, 1.6, 1).translate(0, -0.6, 0), Dc);
  const m = std({ vertexColors: true, roughness: 0.85 });
  return { body: merge(body), head: merge(head), tail: merge(tail), m, hx, hy };
}
function cowInstance(Cw) {
  const g = new THREE.Group(), b = new THREE.Mesh(Cw.body, Cw.m); b.castShadow = true; b.receiveShadow = true; g.add(b);
  const head = new THREE.Group(); head.position.set(Cw.hx, Cw.hy, 0); g.add(head); const hm = new THREE.Mesh(Cw.head, Cw.m); hm.castShadow = true; head.add(hm);
  const tail = new THREE.Group(); tail.position.set(-0.86, 1.18, 0); tail.rotation.z = -0.25; g.add(tail); tail.add(new THREE.Mesh(Cw.tail, Cw.m));
  return { g, head, tail };
}
// Plasserer en gård i en bit av Grønne enger. Returnerer områder der det ikke skal stå trær.
function placeFarm(ctx) {
  const { s0, r, hy, grp, disp, ci } = ctx, zones = [];
  if (ci < 2) return zones;
  initFarm();
  const P = new V3();
  if (r() < 0.24) {
    const side = r() < 0.5 ? -1 : 1, s = s0 + 8 + r() * 14, u = side * (15.5 + r() * 6);
    const flat = Math.abs(hy(s, u + 3) - hy(s, u - 3)) + Math.abs(hy(s + 3, u) - hy(s - 3, u));
    if (flat < 4.5) {
      const barn = r() < 0.55, b = (barn ? FARM.barn : FARM.house[r() < 0.6 ? 'white' : 'yellow']).clone();
      seatTrack(b, s, u, (side > 0 ? Math.PI : 0) + (r() - 0.5) * 0.25, hy); grp.add(b);
      zones.push({ x: b.position.x, z: b.position.z, r: barn ? 8 : 6.5 });
    }
  } else if (r() < 0.1) placeRareHouse(ctx, zones, ['cabin', 'stabbur', 'cottage', 'cabin']);
  if (r() < 0.3) {
    const side = r() < 0.5 ? -1 : 1, s = s0 + 4 + r() * 22, items = [];
    for (let k = 0; k < 2 + ((r() * 3) | 0); k++) {
      const ss = s + (r() - 0.5) * 9, uu = side * (9.5 + r() * 8), y = hy(ss, uu); trackPos(ss, uu, y, P);
      items.push({ x: P.x, y: P.y - 0.02, z: P.z, s: 0.9 + r() * 0.15, ry: r() * 6.28 }); zones.push({ x: P.x, z: P.z, r: 2 });
    }
    const cows = grp.userData.cows || (grp.userData.cows = []);
    for (const it of items) { const c = cowInstance(FARM.cow); c.g.position.set(it.x, it.y, it.z); c.g.rotation.y = it.ry; c.g.scale.setScalar(it.s); grp.add(c.g); cows.push({ head: c.head, tail: c.tail, up: r() < 0.4, t: r() * 5, hp: -0.5, ph: r() * 6 }); }
  }
  return zones;
}
// ================= Sjeldne hus: tømmerhytte med torvtak, stabbur og rødt småbruk =================
function initHouses() {
  if (FARM.cabin) return;
  initFarm();
  const logs = farmTex(128, 128, (x, W, H, r) => {
    x.fillStyle = '#6b4a2e'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { const y = i * 16, g = x.createLinearGradient(0, y, 0, y + 16); g.addColorStop(0, '#4a311e'); g.addColorStop(0.18, '#8a6340'); g.addColorStop(0.55, '#7a5535'); g.addColorStop(0.9, '#5a3d25'); g.addColorStop(1, '#2c1d12'); x.fillStyle = g; x.fillRect(0, y, W, 16); }
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.12})`; x.fillRect(r() * W, r() * H, 6 + r() * 26, 1); }
  });
  const turf = farmTex(128, 128, (x, W, H, r) => {
    x.fillStyle = '#5d7d32'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 1400; i++) { const l = 30 + r() * 30; x.strokeStyle = `hsl(${78 + r() * 30},${45 + r() * 20}%,${l}%)`; x.lineWidth = 1; const px = r() * W, py = r() * H; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 3, py - 3 - r() * 5); x.stroke(); }
    for (let i = 0; i < 30; i++) { x.fillStyle = ['#f4e36a', '#ffffff', '#c98bd8'][(r() * 3) | 0]; x.beginPath(); x.arc(r() * W, r() * H, 1.2, 0, 6.28); x.fill(); }
  });
  const brown = farmTex(128, 128, (x, W, H, r) => {
    x.fillStyle = '#5a3422'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { const v = 0.85 + r() * 0.3; x.fillStyle = `rgba(${v > 1 ? 255 : 0},${v > 1 ? 255 : 0},${v > 1 ? 255 : 0},${Math.abs(v - 1) * 0.5})`; x.fillRect(i * 16, 0, 16, H); }
    x.fillStyle = 'rgba(20,10,5,0.6)'; for (let i = 0; i <= 8; i++) x.fillRect(i * 16 - 1, 0, 2, H);
  });
  const rp = (t, a, b) => { t.repeat.set(a, b); return t; };
  Object.assign(FARM.m, { logs: std({ map: rp(logs, 0.45, 0.9), roughness: 0.9 }), turf: std({ map: rp(turf, 0.5, 0.5), roughness: 1 }), brown: std({ map: rp(brown, 0.5, 0.5), roughness: 0.85 }), dark: std({ color: '#3b2a1d', roughness: 0.85 }) });
  FARM.cabin = buildCabin(); FARM.stabbur = buildStabbur(); FARM.cottage = buildCottage();
  for (const k of ['cabin', 'stabbur', 'cottage']) FARM[k].userData.house = k;
}
function gableRoof(W, D, rise, over, thick, mats) {
  const sh = new THREE.Shape(); sh.moveTo(-W / 2 - over, -0.05); sh.lineTo(0, rise); sh.lineTo(W / 2 + over, -0.05); sh.lineTo(W / 2 + over, -0.05 - thick); sh.lineTo(0, rise - thick); sh.lineTo(-W / 2 - over, -0.05 - thick); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: D + over * 2, bevelEnabled: false }); g.translate(0, 0, -D / 2 - over);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i));
  return new THREE.Mesh(g, mats);
}
function buildCabin() {
  const g = new THREE.Group(), M = FARM.m, W = 5.4, D = 4.2, H = 2.5;
  g.add(new THREE.Mesh(at(boxUV(W + 0.2, 0.4, D + 0.2), 0, 0.2), M.stone));
  const walls = new THREE.Mesh(boxUV(W, H, D), M.logs); walls.position.y = 0.4 + H / 2; g.add(walls);
  // Laftede hjørner: stokkender som stikker ut
  const ends = [];
  for (let i = 0; i < 9; i++) for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const y = 0.4 + 0.14 + i * 0.28; ends.push(at(new THREE.CylinderGeometry(0.13, 0.13, 0.5, 10).rotateZ(Math.PI / 2), sx * (W / 2 + 0.05), y, sz * (D / 2 + 0.08))); ends.push(at(new THREE.CylinderGeometry(0.13, 0.13, 0.5, 10).rotateX(Math.PI / 2), sx * (W / 2 + 0.08), y + 0.14, sz * (D / 2 + 0.05))); }
  g.add(new THREE.Mesh(merge(ends), M.logs));
  const gable = new THREE.Shape(); gable.moveTo(-W / 2, 0); gable.lineTo(0, 1.25); gable.lineTo(W / 2, 0); gable.closePath();
  for (const z of [D / 2, -D / 2 - 0.08]) { const gg = new THREE.ExtrudeGeometry(gable, { depth: 0.08, bevelEnabled: false }); gg.translate(0, 0.4 + H, z); g.add(new THREE.Mesh(gg, M.logs)); }
  const roof = gableRoof(W, D, 1.35, 0.45, 0.32, [M.dark, M.turf]); roof.position.y = 0.4 + H; g.add(roof);
  // Gresstuster og noen små bjørkekvister på taket
  const tufts = [], rr = rng(31);
  for (let i = 0; i < 46; i++) { const side = rr() < 0.5 ? -1 : 1, t = rr(), x = side * t * (W / 2 + 0.35), y = 0.4 + H + 1.35 * (1 - t) - 0.02 + 0.02, z = (rr() - 0.5) * (D + 0.7); const c = new THREE.ConeGeometry(0.07 + rr() * 0.06, 0.25 + rr() * 0.25, 5); c.rotateZ(-side * 0.42); c.translate(x, y + 0.1, z); tufts.push(c); }
  g.add(new THREE.Mesh(merge(tufts), std({ color: '#5f8a33', roughness: 1 })));
  addWin(g, -1.3, 1.85, D / 2 + 0.05, 0.75, 0.75, 0); addWin(g, 1.35, 1.85, D / 2 + 0.05, 0.75, 0.75, 0); addWin(g, W / 2 + 0.05, 1.85, 0, 0.7, 0.7, Math.PI / 2); addWin(g, 0, 0.4 + H + 0.55, D / 2 + 0.09, 0.45, 0.45, 0);
  g.add(new THREE.Mesh(at(new THREE.BoxGeometry(0.85, 1.75, 0.08), 0.05, 1.27, D / 2 + 0.05), M.door));
  g.add(new THREE.Mesh(at(boxUV(0.6, 1.4, 0.6), -1.5, 0.4 + H + 1.0, -0.6), M.stone));
  g.add(new THREE.Mesh(at(boxUV(1.4, 0.2, 0.8), 0.05, 0.1, D / 2 + 0.55), M.stone));
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.fp = [W, D + 0.6, 0, 0.3];
  return g;
}
function buildStabbur() {
  const g = new THREE.Group(), M = FARM.m;
  for (const x of [-1.2, 0, 1.2]) for (const z of [-1.2, 1.2]) { g.add(new THREE.Mesh(at(boxUV(0.4, 0.5, 0.4), x, 0.25, z), M.stone)); g.add(new THREE.Mesh(at(new THREE.CylinderGeometry(0.13, 0.16, 0.7, 8), x, 0.85, z), M.logs)); g.add(new THREE.Mesh(at(new THREE.BoxGeometry(0.5, 0.08, 0.5), x, 1.22, z), M.stone)); }
  const low = new THREE.Mesh(boxUV(3.2, 1.9, 3.0), M.logs); low.position.y = 1.26 + 0.95; g.add(low);
  const up = new THREE.Mesh(boxUV(4.0, 1.25, 3.8), M.brown); up.position.y = 1.26 + 1.9 + 0.62; g.add(up);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(new THREE.Mesh(at(new THREE.BoxGeometry(0.12, 1.3, 0.12), sx * 2.0, 1.26 + 1.9 + 0.62, sz * 1.9), M.dark));
  const roof = gableRoof(4.0, 3.8, 1.9, 0.35, 0.16, [M.dark, M.roofR]); roof.position.y = 1.26 + 1.9 + 1.25; g.add(roof);
  const gable = new THREE.Shape(); gable.moveTo(-2.0, 0); gable.lineTo(0, 1.8); gable.lineTo(2.0, 0); gable.closePath();
  for (const z of [1.9, -1.98]) { const gg = new THREE.ExtrudeGeometry(gable, { depth: 0.08, bevelEnabled: false }); gg.translate(0, 1.26 + 1.9 + 1.25, z); g.add(new THREE.Mesh(gg, M.brown)); }
  g.add(new THREE.Mesh(at(new THREE.BoxGeometry(0.9, 1.6, 0.08), 0, 1.26 + 0.85, 1.52), M.door));
  for (let i = 0; i < 4; i++) g.add(new THREE.Mesh(at(new THREE.BoxGeometry(1.0, 0.08, 0.28), 0, 0.25 + i * 0.25, 2.55 - i * 0.22), M.logs));
  addWin(g, 1.2, 1.26 + 1.9 + 0.62, 1.93, 0.4, 0.35, 0);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.fp = [2.8, 2.8]; g.userData.piers = [[-1.2, -1.2], [0, -1.2], [1.2, -1.2], [-1.2, 1.2], [0, 1.2], [1.2, 1.2]];
  return g;
}
function buildCottage() {
  const g = new THREE.Group(), M = FARM.m, W = 6.0, D = 4.4, H = 2.9;
  g.add(new THREE.Mesh(at(boxUV(W + 0.25, 0.5, D + 0.25), 0, 0.25), M.stone));
  const walls = new THREE.Mesh(boxUV(W, H, D), M.barn); walls.position.y = 0.5 + H / 2; g.add(walls);
  for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) g.add(new THREE.Mesh(at(new THREE.BoxGeometry(0.16, H, 0.16), x, 0.5 + H / 2, z), M.trim));
  const roof = gableRoof(W, D, 2.0, 0.4, 0.2, [M.trim, M.roof]); roof.position.y = 0.5 + H; g.add(roof);
  const gable = new THREE.Shape(); gable.moveTo(-W / 2, 0); gable.lineTo(0, 1.9); gable.lineTo(W / 2, 0); gable.closePath();
  for (const z of [D / 2, -D / 2 - 0.06]) { const gg = new THREE.ExtrudeGeometry(gable, { depth: 0.06, bevelEnabled: false }); gg.translate(0, 0.5 + H, z); g.add(new THREE.Mesh(gg, M.barn)); }
  for (const x of [-1.8, 1.8]) { addWin(g, x, 2.0, D / 2 + 0.04, 0.8, 1.0, 0); addWin(g, x, 2.0, -D / 2 - 0.04, 0.8, 1.0, Math.PI); }
  addWin(g, 0, 0.5 + H + 0.8, D / 2 + 0.08, 0.55, 0.55, 0); addWin(g, -W / 2 - 0.04, 2.0, 0, 0.8, 1.0, -Math.PI / 2);
  g.add(new THREE.Mesh(at(new THREE.BoxGeometry(0.95, 1.95, 0.08), 0, 1.47, D / 2 + 0.05), M.door));
  g.add(new THREE.Mesh(at(new THREE.BoxGeometry(1.6, 0.07, 1.0), 0, 2.65, D / 2 + 0.5), M.trim));
  for (let i = 0; i < 2; i++) g.add(new THREE.Mesh(at(boxUV(1.5, 0.2, 0.4), 0, 0.1 + i * 0.2, D / 2 + 0.75 - i * 0.3), M.stone));
  g.add(new THREE.Mesh(at(boxUV(0.55, 1.5, 0.55), 1.6, 0.5 + H + 1.3, 0.4), M.stone));
  // Liten hvit stakittgjerde-bit og flaggstang
  const pick = []; for (let i = 0; i < 9; i++) pick.push(at(new THREE.BoxGeometry(0.07, 0.75, 0.03), -2.6 + i * 0.32, 0.38, D / 2 + 2.2)); pick.push(at(new THREE.BoxGeometry(2.7, 0.06, 0.04), -1.32, 0.5, D / 2 + 2.18));
  g.add(new THREE.Mesh(merge(pick), M.trim));
  g.add(new THREE.Mesh(at(new THREE.CylinderGeometry(0.04, 0.05, 6.5, 8), 3.6, 3.25, D / 2 + 1.5), M.trim));
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.fp = [W, D + 0.5, 0, 0.25];
  return g;
}
// Et sjeldent hus i en bit (kalles når gården ikke har satt et hus der)
function placeRareHouse(ctx, zones, kinds) {
  const { s0, r, hy, grp } = ctx;
  initHouses();
  for (let tries = 0; tries < 4; tries++) {
    const side = r() < 0.5 ? -1 : 1, s = s0 + 6 + r() * 18, u = side * (14 + r() * 9);
    const flat = Math.abs(hy(s, u + 3) - hy(s, u - 3)) + Math.abs(hy(s + 3, u) - hy(s - 3, u));
    if (flat > 3.6) continue;
    const kind = kinds[(r() * kinds.length) | 0], b = FARM[kind].clone();
    seatTrack(b, s, u, (side > 0 ? Math.PI : 0) + (r() - 0.5) * 0.5, hy); grp.add(b);
    zones.push({ x: b.position.x, z: b.position.z, r: kind === 'stabbur' ? 7.5 : 9.5 });
    return true;
  }
  return false;
}

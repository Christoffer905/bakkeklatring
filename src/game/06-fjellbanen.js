// ================= Fjellet: fjellvei fra bygda til toppen =================
const MT = C.MT;
const mtU = (s, u) => u;
const mtY = (s, u) => C.groundVis(s, u);
const mtSlope = (s, u) => Math.abs(mtY(s, u + 0.9) - mtY(s, u - 0.9)) / 1.8;
const MTC = { grass: new THREE.Color('#5e8f3a'), heath: new THREE.Color('#7d7a4a'), alp: new THREE.Color('#8a8f6a'), rock: new THREE.Color('#6f6c66'), snow: new THREE.Color('#eef3f8'), grav: new THREE.Color('#b59a72'), forest: new THREE.Color('#3f6a2c') };
const _mw = new V3();
// Bilineær oppslag i terrengets rutenett
function mtGrid(A, x, z) { const G = MT.G, gx = Math.max(0, Math.min(G.NX - 1.001, (x - G.GX0) / G.GC)), gz = Math.max(0, Math.min(G.NZ - 1.001, (z - G.GZ0) / G.GC)), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, k = j * G.NX + i; return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + G.NX] * (1 - u) + A[k + G.NX + 1] * u) * v; }
// Farge og blanding for fjellterreng: gress → lyng → fjellmark, berg i bratt, snø høyt oppe
const MTK = { tex: true };
const MTTI = { grass: new THREE.Color(0.66, 0.74, 0.54), forest: new THREE.Color(0.46, 0.56, 0.4), heath: new THREE.Color(0.86, 0.7, 0.5), alp: new THREE.Color(0.86, 0.84, 0.68), rock: new THREE.Color(0.96, 0.95, 0.93), road: new THREE.Color(0.97, 0.95, 0.92) };
function mtSurf(x, y, z, ny, col, mix) {
  const moh = MT.BASE + y, n = C.n2(x * 0.03, z * 0.03), n2 = C.n2(x * 0.11 + 5, z * 0.11), steep = 1 - ny;
  const rk = Math.min(1, smooth(0.26, 0.42, steep + n * 0.07) + smooth(1150, 1450, moh + n * 90) * 0.6 * smooth(0.1, 0.26, steep + n2 * 0.05));
  const sn = smooth(1380, 1480, moh + n * 70 + n2 * 25) * (1 - smooth(0.32, 0.5, steep));
  const fz = (1 - smooth(900, 1060, moh)) * smooth(-0.05, 0.35, C.n2(x * 0.012 + 3, z * 0.012));
  const P = MTK.tex ? MTTI : MTC;
  col.copy(P.grass).lerp(P.forest, fz * 0.7).lerp(P.heath, smooth(980, 1180, moh + n * 60)).lerp(P.alp, smooth(1200, 1380, moh + n * 60) * 0.8).lerp(P.rock, rk);
  if (!MTK.tex) col.lerp(MTC.snow, sn);
  col.multiplyScalar(0.88 + 0.18 * n2);
  if (mix) { mix[0] = rk; mix[1] = sn; mix[2] = fz; }
  return col;
}

// ---- Materiale for terrengflisene: tekstur fra tre retninger, så stupene ikke blir strøket ut ----
const MTL0U = { value: new THREE.Vector3(0, 0, -1) };
function mtTerrainMat(l1) {
  const tex = !!TEX.size && !!QUAL[save.set.q].tex;
  if (!tex) { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }); if (l1) mtL1Hook(m, 'lo'); return m; }
  if (!TEX.grav) for (const k of ['grav', 'rock', 'snow']) TEX[k] = makeSurface(k, TEX.size);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0, map: TEX.grass.map, normalMap: TEX.grass.normal, normalScale: new THREE.Vector2(0.8, 0.8) });
  const U = { rockMap: { value: TEX.rock.map }, snowMap: { value: TEX.snow.map }, gravMap: { value: TEX.grav.map }, uL0: MTL0U };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMix;\nvarying vec3 vMix; varying vec3 vWP; varying vec3 vWN;' + (l1 ? '\nattribute vec2 aTile; uniform vec3 uL0;' : ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (l1 ? 'if (distance(aTile, uL0.xy) < uL0.z) transformed = vec3(aTile.x, -6000.0, aTile.y);\n' : '') + 'vMix = aMix; vWP = transformed; vWN = objectNormal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + NOTILE_GLSL.replace('varying vec3 vMix;', 'varying vec3 vMix; varying vec3 vWP; varying vec3 vWN;').replace('uniform sampler2D dirtMap, mudMap, asphMap, dirtN, mudN, asphN;', 'uniform sampler2D rockMap, snowMap, gravMap;').replace('uniform float uWet, uMudGloss;', '') + `
vec3 mtBump(vec3 sp, vec3 sn, vec2 dH, float fd) { vec3 sx = normalize(dFdx(sp)), sy = normalize(dFdy(sp)), r1 = cross(sy, sn), r2 = cross(sn, sx); float det = dot(sx, r1) * fd; return normalize(abs(det) * sn - sign(det) * (dH.x * r1 + dH.y * r2)); }`)
      .replace('#include <map_fragment>', `
  vec3 wn = normalize(vWN);
  vec2 P = vWP.xz / 2.5;
  float k1 = lnoise(P * 0.09), k2 = lnoise(P * 0.05 + 11.0);
  vec4 grass = texNT(map, P * 0.62, k1);
  float m1 = lfbm(P * 0.028), m2 = lfbm(P * 0.09 + 7.0), m3 = lnoise(P * 0.55 + 3.0);
  vec3 tint = mix(vec3(0.88, 1.04, 0.8), vec3(1.18, 1.08, 0.72), smoothstep(0.52, 0.78, m1));
  tint = mix(tint, vec3(0.72, 0.86, 0.66), smoothstep(0.55, 0.8, m2) * 0.7);
  grass.rgb *= tint * (0.9 + 0.2 * m3);
  grass = mix(grass, texNT(gravMap, P * 0.8, k2) * vec4(0.86, 0.8, 0.74, 1.0), smoothstep(0.7, 0.85, lfbm(P * 0.18 + 40.0)) * 0.55);
  vec3 bw = pow(abs(wn), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
  vec4 rk = texNT(rockMap, vWP.zy / 3.4, k1) * bw.x + texNT(rockMap, vWP.xz / 3.4, k2) * bw.y + texNT(rockMap, vWP.xy / 3.4 + 0.37, k1) * bw.z;
  float rkB = lfbm(vWP.xz * 0.045 + vWP.y * 0.03);
  rk.rgb *= mix(vec3(0.78, 0.76, 0.72), vec3(1.08, 1.05, 1.0), rkB) * (0.86 + 0.28 * m3);
  float mtRW = clamp(vMix.x + (lnoise(P * 0.4) - 0.5) * 0.3 * vMix.x, 0.0, 1.0);
  float mtH = dot(rk.rgb, vec3(0.3, 0.5, 0.2));
  vec4 col = mix(grass, rk, mtRW);
  col = mix(col, texNT(snowMap, P * 0.7, k1), clamp(vMix.y, 0.0, 1.0));
  diffuseColor *= col;`)
      .replace('#include <normal_fragment_maps>', `#ifdef USE_NORMALMAP_TANGENTSPACE
  if (wn.y > 0.45) { vec3 mapN = texNT(normalMap, P * 0.62, k1).xyz * 2.0 - 1.0; mapN.xy *= normalScale * (1.0 - mtRW) * smoothstep(0.45, 0.7, wn.y); normal = normalize(tbn * mapN); }
#endif
  normal = mtBump(-vViewPosition, normal, vec2(dFdx(mtH), dFdy(mtH)) * 2.2 * mtRW, faceDirection);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = mix(roughnessFactor, 0.78, vMix.y);');
  };
  m.customProgramCacheKey = () => 'mt-terrain-' + (l1 ? 'l1' : 'l0');
  return m;
}
function mtL1Hook(m, key) {
  m.onBeforeCompile = sh => { sh.uniforms.uL0 = MTL0U; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aTile; uniform vec3 uL0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nif (distance(aTile, uL0.xy) < uL0.z) transformed = vec3(aTile.x, -6000.0, aTile.y);'); };
  m.customProgramCacheKey = () => 'mt-l1-' + key;
}

// ---- Terrengfliser: fine nær kamera, grove for resten ----
const TL = 64;
const MTT = { grp: new THREE.Group(), l0: new Map(), want: null, key: '', matL0: null, matL1: null, l0Step: 2, R: 190, ready: false };
scene.add(MTT.grp);
function mtTileGeo(tx, tz, step, l1) {
  const N = TL / step, M = N + 3, H = new Float32Array(M * M), x0 = tx * TL, z0 = tz * TL, G = MT.G;
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const x = x0 + (i - 1) * step, z = z0 + (j - 1) * step;
    if (l1) { let h = mtGrid(G.TD, x, z); const d = mtGrid(G.GD, x, z); if (d < 9) h -= 1.4 * (1 - smooth(5, 9, d)); H[j * M + i] = h; }
    else H[j * M + i] = MT.TV(x, z);
  }
  const n1 = N + 1, skirt = !l1, nv = n1 * n1 + (skirt ? 4 * n1 : 0);
  const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), col = new Float32Array(nv * 3), mix = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), tile = l1 ? new Float32Array(nv * 2) : null, idx = [];
  const c = new THREE.Color(), mx = [0, 0, 0], tcx = x0 + TL / 2, tcz = z0 + TL / 2;
  let k = 0;
  for (let j = 0; j < n1; j++) for (let i = 0; i < n1; i++, k++) {
    const q = (j + 1) * M + i + 1, x = x0 + i * step, z = z0 + j * step, y = H[q];
    let nx = H[q - 1] - H[q + 1], nz = H[q - M] - H[q + M], ny = 2 * step; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; nrm[k * 3] = nx; nrm[k * 3 + 1] = ny; nrm[k * 3 + 2] = nz;
    mtSurf(x, y, z, ny, c, mx); col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b; mix[k * 3] = mx[0]; mix[k * 3 + 1] = mx[1]; mix[k * 3 + 2] = mx[2];
    uv[k * 2] = x / 2.5; uv[k * 2 + 1] = z / 2.5; if (tile) { tile[k * 2] = tcx; tile[k * 2 + 1] = tcz; }
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * n1 + i, b = a + n1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  if (skirt) {
    // Skjørt langs kanten skjuler sprekker mot grovere naboer
    const edge = []; for (let i = 0; i < n1; i++) edge.push(i); for (let j = 1; j < n1; j++) edge.push(j * n1 + N); for (let i = N - 1; i >= 0; i--) edge.push(N * n1 + i); for (let j = N - 1; j >= 1; j--) edge.push(j * n1);
    const base = k;
    for (const e of edge) { pos[k * 3] = pos[e * 3]; pos[k * 3 + 1] = pos[e * 3 + 1] - 7; pos[k * 3 + 2] = pos[e * 3 + 2]; for (let q = 0; q < 3; q++) { nrm[k * 3 + q] = nrm[e * 3 + q]; col[k * 3 + q] = col[e * 3 + q]; mix[k * 3 + q] = mix[e * 3 + q]; } uv[k * 2] = uv[e * 2]; uv[k * 2 + 1] = uv[e * 2 + 1]; k++; }
    for (let q = 0; q < edge.length; q++) { const a = edge[q], b = edge[(q + 1) % edge.length], a2 = base + q, b2 = base + (q + 1) % edge.length; idx.push(a, a2, b, b, a2, b2, a, b, a2, b, b2, a2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, k * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm.subarray(0, k * 3), 3));
  g.setAttribute('color', new THREE.BufferAttribute(col.subarray(0, k * 3), 3)); g.setAttribute('aMix', new THREE.BufferAttribute(mix.subarray(0, k * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv.subarray(0, k * 2), 2));
  if (tile) g.setAttribute('aTile', new THREE.BufferAttribute(tile, 2));
  g.setIndex(idx); g.computeBoundingSphere();
  return g;
}
function mtTileRange() { const G = MT.G; return { a: Math.floor(G.GX0 / TL), b: Math.floor((G.GX0 + (G.NX - 1) * G.GC) / TL) - 1, c: Math.floor(G.GZ0 / TL), d: Math.floor((G.GZ0 + (G.NZ - 1) * G.GC) / TL) - 1 }; }
function mtBuildL1() {
  const Q = QUAL[save.set.q], step = Q.hires ? 8 : 16, R = mtTileRange(), SUP = 4;
  MTT.matL1 = mtTerrainMat(true); MTT.matL0 = mtTerrainMat(false);
  for (let tz = R.c; tz <= R.d; tz += SUP) for (let tx = R.a; tx <= R.b; tx += SUP) {
    const gs = []; for (let j = tz; j < Math.min(tz + SUP, R.d + 1); j++) for (let i = tx; i < Math.min(tx + SUP, R.b + 1); i++) gs.push(mtTileGeo(i, j, step, true));
    const g = mergeGeometries(gs); gs.forEach(q => q.dispose()); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, MTT.matL1); m.receiveShadow = true; MTT.grp.add(m);
  }
}
function mtUpdateTiles(all) {
  if (!MT.G.built || !MTT.matL0) return;
  const Q = QUAL[save.set.q], R = MTT.R, cx = Math.round(camera.position.x / 32) * 32, cz = Math.round(camera.position.z / 32) * 32, key = cx + ',' + cz;
  if (key !== MTT.key) {
    MTT.key = key; const TR = mtTileRange(), w = [];
    for (let tz = Math.floor((cz - R) / TL); tz <= Math.floor((cz + R) / TL); tz++) for (let tx = Math.floor((cx - R) / TL); tx <= Math.floor((cx + R) / TL); tx++) {
      if (tx < TR.a || tx > TR.b || tz < TR.c || tz > TR.d) continue;
      if (Math.hypot(tx * TL + TL / 2 - cx, tz * TL + TL / 2 - cz) < R) w.push(tx + ',' + tz);
    }
    MTT.want = { list: w, cx, cz };
  }
  const W = MTT.want; if (!W) return;
  let built = 0, max = all ? 999 : Q.hires ? 2 : 1;
  for (const id of W.list) { if (MTT.l0.has(id)) continue; if (built >= max) return; const [tx, tz] = id.split(',').map(Number), g = mtTileGeo(tx, tz, MTT.l0Step, false), m = new THREE.Mesh(g, MTT.matL0); m.receiveShadow = true; MTT.grp.add(m); MTT.l0.set(id, m); built++; }
  if (built) return;
  // Alle fine fliser er klare: bytt over og rydd bort de som ikke trengs
  MTL0U.value.set(W.cx, W.cz, R);
  const keep = new Set(W.list);
  for (const [id, m] of MTT.l0) if (!keep.has(id)) { MTT.grp.remove(m); m.geometry.dispose(); MTT.l0.delete(id); }
  MTT.want = null;
}

// ---- Pynt: stabbesteiner, brøytestikker, sau, varde, hytte på toppen ----
const DGM = {};
function initMtnDeco() {
  if (DGM.gstone) return;
  DGM.gstone = (() => { const g = new THREE.DodecahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.12 * Math.sin(p.getX(i) * 7 + p.getY(i) * 5 + p.getZ(i) * 3); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.scale(0.3, 0.42, 0.26); g.translate(0, 0.3, 0); g.computeVertexNormals(); return g; })();
  DGM.pole = (() => { const g = new THREE.CylinderGeometry(0.022, 0.028, 1.9, 6); g.translate(0, 0.95, 0); return g; })();
  DGM.poleTop = (() => { const g = new THREE.CylinderGeometry(0.03, 0.03, 0.32, 6); g.translate(0, 1.72, 0); return g; })();
  const wool = [], dark = [];
  wool.push(at(new THREE.IcosahedronGeometry(1, 1).scale(0.5, 0.36, 0.33), 0, 0.62));
  wool.push(at(new THREE.IcosahedronGeometry(1, 1).scale(0.2, 0.18, 0.2), -0.42, 0.72));
  dark.push(at(new THREE.BoxGeometry(0.26, 0.17, 0.16), 0.58, 0.76), at(new THREE.BoxGeometry(0.07, 0.04, 0.16), 0.5, 0.84, 0.13), at(new THREE.BoxGeometry(0.07, 0.04, 0.16), 0.5, 0.84, -0.13));
  for (const [x, z] of [[0.28, 0.16], [0.28, -0.16], [-0.3, 0.16], [-0.3, -0.16]]) dark.push(at(new THREE.CylinderGeometry(0.035, 0.03, 0.42, 5), x, 0.21, z));
  DGM.sheepW = merge(wool); DGM.sheepD = merge(dark);
  DGM.mat = { granite: std({ color: '#ffffff', roughness: 0.9, flatShading: true }), pole: std({ color: '#c9a25a', roughness: 0.7 }), poleTop: std({ color: '#e0442a', roughness: 0.5, emissive: '#e0442a', emissiveIntensity: 0.15 }), wool: std({ color: '#f1ede4', roughness: 1 }), dark: std({ color: '#2b2622', roughness: 0.9 }) };
  // Murstein: grå blokker med fuger
  DGM.masonry = canvasTex(256, 256, (x, W, H) => {
    x.fillStyle = '#5b5853'; x.fillRect(0, 0, W, H); const r = rng(77);
    for (let row = 0; row < 8; row++) { let cx = row % 2 ? -18 : 0; while (cx < W) { const w = 34 + r() * 30, v = 120 + r() * 50 | 0, t = r() * 14 | 0; x.fillStyle = `rgb(${v + t},${v + t - 4},${v - 8})`; x.fillRect(cx + 2, row * 32 + 2, w - 4, 28); x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(cx + 2, row * 32 + 22, w - 4, 8); x.fillStyle = 'rgba(255,255,255,0.08)'; x.fillRect(cx + 2, row * 32 + 2, w - 4, 4); cx += w; } }
  });
  DGM.masonry.wrapS = DGM.masonry.wrapT = THREE.RepeatWrapping;
  DGM.mat.stone = std({ map: DGM.masonry, roughness: 0.92, side: THREE.DoubleSide });
}
const GRANITE_C = ['#b9b6ae', '#a9a7a2', '#c4c0b6', '#9c9a95'].map(c => new THREE.Color(c));
function flagTex() {
  return canvasTex(330, 240, (x, W, H) => { x.fillStyle = '#ba0c2f'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffffff'; x.fillRect(90, 0, 60, H); x.fillRect(0, 90, W, 60); x.fillStyle = '#00205b'; x.fillRect(105, 0, 30, H); x.fillRect(0, 105, W, 30); });
}
// Toppen: steinhytte, varde, flaggstang og benker på et lite platå
function buildSummit(grp, disp) {
  const s = MT.S_END + 26, up = MT.up(s), P0 = trackPos(s, up * 13, 0, new V3()), top = MT.H_END, g = new THREE.Group(), h = -C.heading(s);
  g.position.set(P0.x, Math.min(C.groundVis(s, up * 13), MT.TV(P0.x, P0.z)) - 0.15, P0.z); g.rotation.y = h; grp.add(g);
  const sm = DGM.mat.stone, roofM = std({ color: '#55534f', roughness: 0.85, flatShading: true }), wood = std({ color: '#6b4a2e', roughness: 0.8 });
  // Hytta: tykke steinvegger, steinheller på taket, dør og et lite vindu
  const wallG = [], W = 6.2, D = 4.4, Hh = 2.3;
  for (const [x, z, w, d] of [[0, D / 2, W, 0.5], [0, -D / 2, W, 0.5], [W / 2, 0, 0.5, D], [-W / 2, 0, 0.5, D]]) { const b = new THREE.BoxGeometry(w, Hh + 0.6, d); b.translate(x, (Hh + 0.6) / 2 - 0.5, z); wallG.push(b); }
  for (const sx of [1, -1]) { const sh = new THREE.Shape([new THREE.Vector2(-D / 2 - 0.25, 0), new THREE.Vector2(D / 2 + 0.25, 0), new THREE.Vector2(0, 1.5)]), eg = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }); eg.rotateY(Math.PI / 2); eg.translate(sx * W / 2 - 0.25, Hh + 0.1, 0); wallG.push(eg); }
  const walls = merge(wallG);
  const uvA = walls.attributes.uv, pA = walls.attributes.position, nA = walls.attributes.normal;
  for (let i = 0; i < pA.count; i++) { const ax = Math.abs(nA.getX(i)) > 0.5; uvA.setXY(i, (ax ? pA.getZ(i) : pA.getX(i)) / 2.2, pA.getY(i) / 2.2); }
  const wm = new THREE.Mesh(walls, sm); wm.castShadow = wm.receiveShadow = true; g.add(wm);
  const slabs = []; const rr = rng(909);
  for (const sx of [1, -1]) for (let row = 0; row < 5; row++) for (let q = 0; q < 8; q++) { const t = (row + 0.5) / 5, b = new THREE.BoxGeometry(0.9 + rr() * 0.3, 0.12, 0.62 + rr() * 0.2); b.rotateZ(-sx * 0.5); b.translate(q * 0.88 - 3.1 + rr() * 0.1, Hh + 0.3 + (1 - t) * 0.1 + t * 1.45 - 0.05 * rr(), sx * (D / 2 + 0.6) * (1 - t)); slabs.push(b); }
  const roof = new THREE.Mesh(merge(slabs), roofM); roof.castShadow = roof.receiveShadow = true; g.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.85, 0.08), wood); door.position.set(1.2, 0.75, D / 2 + 0.27); g.add(door);
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.06), std({ color: '#203040', roughness: 0.2, metalness: 0.3 })); win.position.set(-1.4, 1.35, D / 2 + 0.27); g.add(win);
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.2, 0.55), sm); chim.position.set(-2.1, Hh + 1.6, 0.4); chim.castShadow = true; g.add(chim);
  // Varde
  const stones = [], rv = rng(4242);
  for (let lvl = 0; lvl < 9; lvl++) { const rad = 1.4 * (1 - lvl / 10), n = Math.max(1, Math.round(rad * 5)); for (let i = 0; i < n; i++) { const a = i / n * 6.28 + lvl; stones.push({ x: 7 + Math.cos(a) * rad * 0.75, y: lvl * 0.3 + 0.15, z: -3 + Math.sin(a) * rad * 0.7, s: 0.32 + rv() * 0.18, ry: rv() * 6, c: GRANITE_C[(rv() * 4) | 0] }); } }
  const im = inst(DG.rock, DGM.mat.granite, stones, true); g.add(im); disp.push({ dispose: () => im.dispose() });
  // Flaggstang med norsk flagg
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 6, 8), std({ color: '#f2f2f2', roughness: 0.4 })); pole.position.set(-5.5, 3, -2.5); pole.castShadow = true; g.add(pole);
  const fg = new THREE.PlaneGeometry(1.65, 1.2, 8, 1); fg.translate(0.82, 0, 0);
  const flag = new THREE.Mesh(fg, std({ map: flagTex(), side: THREE.DoubleSide, roughness: 0.8 })); flag.position.set(-5.45, 5.3, -2.5); flag.castShadow = true; g.add(flag); g.userData.flag = flag; MTNW.flag = flag;
  // To benker med utsikt
  for (const [bx, bz, br] of [[3.5, -5, 0.3], [-2, -5.5, -0.2]]) { const b = new THREE.Group(); for (const [x, y, z, w, hh, d] of [[0, 0.45, 0, 1.6, 0.07, 0.4], [-0.7, 0.22, 0, 0.08, 0.45, 0.36], [0.7, 0.22, 0, 0.08, 0.45, 0.36], [0, 0.75, -0.19, 1.6, 0.25, 0.05]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), wood); m.position.set(x, y, z); m.castShadow = true; b.add(m); } b.position.set(bx, 0, bz); b.rotation.y = br; g.add(b); }
  disp.push(walls, pole.geometry, fg);
  return g;
}

// Tunnel gjennom fjellet: steinbue over veien, portaler og lamper
const M_TUN = std({ color: '#ffffff', vertexColors: true, roughness: 0.95, flatShading: true, side: THREE.DoubleSide });
function buildTunnel(sA, sB, grp, disp) {
  const a = Math.max(sA, MT.T0), b = Math.min(sB, MT.T1); if (b <= a) return;
  const ns = Math.max(2, Math.ceil(b - a)), NA = 16, P = new V3(), pos = [], cols = [], idx = [];
  for (let sh = 0; sh < 2; sh++) {
    const k0 = pos.length / 3;
    for (let i = 0; i <= ns; i++) {
      const s = a + (b - a) * i / ns, W = MT.RH(s) + 0.6 + sh * 1.6, H = 4.8 + sh * 1.8, base = C.prof(s) - 0.05;
      for (let k = 0; k <= NA; k++) {
        const t = Math.PI * k / NA, ct = Math.cos(t), st = Math.sin(t), n = sh ? C.n2(s * 0.3 + k, k * 0.7) * 0.7 : C.n2(s * 0.5 + k * 0.4, k) * 0.12;
        const u = Math.sign(ct) * Math.pow(Math.abs(ct), 0.55) * (W + n), y = base - (sh ? 0.8 : 0) + Math.pow(st, 0.6) * (H + n);
        trackPos(s, u, y, P); pos.push(P.x, P.y, P.z);
        const v = (sh ? 0.62 : 0.3) + (sh ? 0.12 : 0.08) * C.n2(s * 0.8 + k, k * 1.3); cols.push(v * 1.02, v, v * 0.94);
      }
    }
    for (let i = 0; i < ns; i++) for (let k = 0; k < NA; k++) { const p = k0 + i * (NA + 1) + k, q = p + NA + 1; if (sh) idx.push(p, q, p + 1, p + 1, q, q + 1); else idx.push(p, p + 1, q, p + 1, q + 1, q); }
  }
  for (const end of [0, ns]) { if ((end === 0 && a > MT.T0 + 0.01) || (end === ns && b < MT.T1 - 0.01)) continue; const i0 = end * (NA + 1), o0 = (ns + 1) * (NA + 1) + end * (NA + 1); for (let k = 0; k < NA; k++) idx.push(i0 + k, o0 + k, i0 + k + 1, i0 + k + 1, o0 + k, o0 + k + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, M_TUN); m.castShadow = true; m.receiveShadow = true; grp.add(m); disp.push(g);
  for (let s = Math.ceil(a / 14) * 14; s < b; s += 14) { const L = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.5), MAT.lamp); trackPos(s, MT.RH(s) + 0.35, C.prof(s) + 3.2, L.position); L.rotation.y = -C.heading(s); grp.add(L); disp.push(L.geometry); }
}

// Steinbru med bue over gjelet
function buildBridge(sA, sB, grp, disp) {
  const a = Math.max(sA, MT.B0 - 5), b = Math.min(sB, MT.B1 + 5); if (b <= a) return;
  const P = new V3(), sc = (MT.B0 + MT.B1) / 2, half = (MT.B1 - MT.B0) / 2 + 1, pos = [], uv = [], idx = [];
  const quad = (A, B, Cc, D, ua, ub, va, vb) => { const k = pos.length / 3; pos.push(...A, ...B, ...Cc, ...D); uv.push(ua, va, ub, va, ub, vb, ua, vb); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  const ns = Math.ceil((b - a) / 0.75);
  const archY = s => { const d = (s - sc) / half; return Math.abs(d) >= 1 ? -999 : C.prof(s) - 1.1 - 8.4 * (1 - Math.sqrt(1 - d * d)); };
  const botY = (s, u) => { const ay = archY(s); trackPos(s, u, 0, P); const t = MT.T(P.x, P.z) - 1.2; return ay > -900 ? Math.max(ay, t) : Math.min(C.prof(s) - 0.6, t); };
  for (let i = 0; i < ns; i++) {
    const s0 = a + (b - a) * i / ns, s1 = a + (b - a) * (i + 1) / ns;
    for (const sd of [-1, 1]) {
      const w0 = MT.RH(s0) + 0.75, w1 = MT.RH(s1) + 0.75, t0 = C.prof(s0) + 0.75, t1 = C.prof(s1) + 0.75, b0 = botY(s0, sd * w0), b1 = botY(s1, sd * w1);
      const A = trackPos(s0, sd * w0, b0, P).toArray(), B = trackPos(s1, sd * w1, b1, P).toArray(), Cc = trackPos(s1, sd * w1, t1, P).toArray(), D = trackPos(s0, sd * w0, t0, P).toArray();
      if (sd > 0) quad(A, B, Cc, D, s0 / 2.2, s1 / 2.2, b0 / 2.2, t1 / 2.2); else quad(B, A, D, Cc, s1 / 2.2, s0 / 2.2, b1 / 2.2, t0 / 2.2);
      // Rekkverk av stein: innsiden
      const wi0 = MT.RH(s0) + 0.3, wi1 = MT.RH(s1) + 0.3, g0 = C.prof(s0) - 0.05, g1 = C.prof(s1) - 0.05;
      const E = trackPos(s0, sd * wi0, g0, P).toArray(), F = trackPos(s1, sd * wi1, g1, P).toArray(), Gg = trackPos(s1, sd * wi1, t1, P).toArray(), Hh = trackPos(s0, sd * wi0, t0, P).toArray();
      if (sd < 0) quad(E, F, Gg, Hh, s0 / 2.2, s1 / 2.2, g0 / 2.2, t1 / 2.2); else quad(F, E, Hh, Gg, s1 / 2.2, s0 / 2.2, g1 / 2.2, t0 / 2.2);
      // Topp på rekkverket
      quad(trackPos(s0, sd * wi0, t0, P).toArray(), trackPos(s1, sd * wi1, t1, P).toArray(), trackPos(s1, sd * w1, t1, P).toArray(), trackPos(s0, sd * w0, t0, P).toArray(), s0 / 2.2, s1 / 2.2, 0, 0.2);
    }
    // Undersiden av buen
    const wl0 = MT.RH(s0) + 0.75, wl1 = MT.RH(s1) + 0.75, ay0 = archY(s0), ay1 = archY(s1);
    if (ay0 > -900 && ay1 > -900) { const A = trackPos(s0, wl0, ay0, P).toArray(), B = trackPos(s1, wl1, ay1, P).toArray(), Cc = trackPos(s1, -wl1, ay1, P).toArray(), D = trackPos(s0, -wl0, ay0, P).toArray(); quad(A, D, Cc, B, 0, 2.4, s0 / 2.2, s1 / 2.2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, DGM.mat.stone); m.castShadow = m.receiveShadow = true; grp.add(m); disp.push(g);
}

// Hus i bygda ved starten
const MTV = { houses: [] };
function mtVillage() {
  MTV.houses = []; const r = rng(2024), kinds = ['house', 'barn', 'cottage', 'stabbur', 'house', 'cabin', 'cottage', 'house', 'stabbur', 'cottage', 'barn', 'house'];
  for (let q = 0; q < 26 && MTV.houses.length < 12; q++) {
    const s = -240 + r() * 330, side = r() < 0.5 ? -1 : 1, u = side * (15 + r() * 32);
    if (s > -30 && s < 40 && Math.abs(u) < 26) continue;
    if (MTV.houses.some(h => Math.hypot(h.s - s, h.u - u) < 24)) continue;
    MTV.houses.push({ s, u, kind: kinds[MTV.houses.length % kinds.length], ry: (r() - 0.5) * 0.5 + (side < 0 ? Math.PI : 0), col: r() < 0.5 ? 'white' : 'yellow' });
  }
}
function mtHouseIn(s, u, R) { return MTV.houses.some(h => Math.abs(h.s - s) < R && Math.abs(h.u - u) < R); }

// ---- Én bit (30 m) av fjellveien: veibane, kanter, pynt og vegetasjon ----
const MT_ROAD = (() => { const a = []; for (let k = -10; k <= 10; k++) a.push(k / 10); return a; })(), MT_ROAD_LO = [-1, -0.6, -0.25, 0, 0.25, 0.6, 1], MT_SH = [0.25, 0.6, 1.05, 1.6, 2.25, 2.9, 3.35];
function buildChunkMtn(ci) {
  const s0 = ci * CH, Q = QUAL[save.set.q], hi = Q.hires, tex = !!Q.tex && !!TEX.size;
  const grp = new THREE.Group(), disp = [], r = rng(ci * 7919 + 31), pick = a => a[(r() * a.length) | 0];
  if (s0 + CH < MT.S_MIN || s0 > MT.END + 30) return { grp, disp, lod: null, cx: 0, cz: 0 };
  initMtnDeco();
  const sA = Math.max(s0, MT.S_MIN), sB = Math.min(s0 + CH, MT.END + 30), ds = hi ? 0.5 : 1, ns = Math.max(1, Math.round((sB - sA) / ds));
  const RD = hi ? MT_ROAD : MT_ROAD_LO;
  // Rader på tvers: veibane + skulder som går over i terrenget
  const rowsAt = s => { const rh = MT.RH(s), out = [], inner = MT.inTunnel(s) || MT.inBridge(s); const sh = inner ? [0.3, 0.6] : MT_SH; for (let k = sh.length - 1; k >= 0; k--) out.push(-(rh + sh[k])); for (const f of RD) out.push(f * rh); for (const v of sh) out.push(rh + v); return out; };
  const nu = RD.length + 2 * MT_SH.length, N = (ns + 1) * nu;
  const pos = new Float32Array(N * 3), uvs = new Float32Array(N * 2), mix = new Float32Array(N * 3), cols = new Float32Array(N * 3), idx = [];
  const col = new THREE.Color(), mx = [0, 0, 0];
  let k = 0;
  for (let i = 0; i <= ns; i++) {
    const s = sA + (sB - sA) * i / ns, rh = MT.RH(s); C.center(s, _c); const h = C.heading(s), sn = Math.sin(h), cs = Math.cos(h);
    let rows = rowsAt(s); while (rows.length < nu) { rows = [rows[0], ...rows, rows[rows.length - 1]]; }
    for (let j = 0; j < nu; j++, k++) {
      const u = rows[j], y = C.groundVis(s, u), x = _c.x - sn * u, z = _c.z + cs * u, a = Math.abs(u);
      pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; uvs[k * 2] = u / 2.5; uvs[k * 2 + 1] = s / 2.5;
    }
  }
  for (let i = 0; i < ns; i++) for (let j = 0; j < nu - 1; j++) { const a = i * nu + j, b = (i + 1) * nu + j; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const nrm = g.attributes.normal;
  k = 0;
  for (let i = 0; i <= ns; i++) {
    const s = sA + (sB - sA) * i / ns, rh = MT.RH(s);
    for (let j = 0; j < nu; j++, k++) {
      const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2], u = uvs[k * 2] * 2.5, a = Math.abs(u);
      const road = 1 - smooth(rh - 0.15, rh + 0.5, a), rut = Math.exp(-((Math.abs(u) - 0.95) ** 2) / 0.09) * 0.25;
      mtSurf(x, y, z, road > 0.5 ? 1 : nrm.getY(k), col, mx);
      const sn2 = Math.max(C.snowAt(s, u), mx[1] * (1 - road * 0.7));
      const gv = MTK.tex ? MTTI.road : MTC.grav;
      mix[k * 3] = Math.min(1, road * (1 - rut * 0.4) + (1 - road) * 0.15 * smooth(rh + 2.5, rh + 0.6, a)); mix[k * 3 + 1] = (1 - road) * mx[0]; mix[k * 3 + 2] = sn2;
      col.lerp(gv, road); cols[k * 3] = col.r; cols[k * 3 + 1] = col.g; cols[k * 3 + 2] = col.b;
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); g.setAttribute('aMix', new THREE.BufferAttribute(mix, 3)); g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const land = new THREE.Mesh(g, tex ? landTexMat('mtnR') : MTT.ribLo || (MTT.ribLo = (() => { const m = M_LAND.clone(); m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -6; return m; })())); land.receiveShadow = true; grp.add(land); disp.push(g);
  const P3 = new V3(), place = (s, u, y) => { trackPos(s, u, y, P3); return { x: P3.x, y: P3.y, z: P3.z }; };
  const roadNear = (s, u) => { trackPos(s, u, 0, P3); const q = MT.near(P3.x, P3.z); return q.i >= 0 ? q.d - MT.RH(q.s) : 99; };
  const stones = [], poles = [], rocks = [], sheepL = [];
  // Stabbesteiner på nedsiden der veien er sikret, brøytestikker høyt oppe
  for (let s = Math.ceil(sA / 3.4) * 3.4; s < sB; s += 3.4) { if (s > MT.S_END - 2 || s < 90 || !MT.PROT(s) || MT.inTunnel(s) || MT.inBridge(s)) continue; const u = -MT.up(s) * (MT.RH(s) + 0.42); stones.push({ ...place(s, u, C.prof(s) - 0.05), s: 0.9 + r() * 0.25, sy: 0.85 + r() * 0.3, ry: -C.heading(s) + (r() - 0.5) * 0.4, c: pick(GRANITE_C) }); }
  for (let s = Math.ceil(sA / 20) * 20; s < sB; s += 20) { if (MT.BASE + C.prof(s) < 1250 || s > MT.S_END - 4 || MT.inTunnel(s)) continue; for (const sd of [-1, 1]) poles.push({ ...place(s, sd * (MT.RH(s) + 0.2), C.prof(s) - 0.05), s: 1, rz: (r() - 0.5) * 0.06 }); }
  // Hus i bygda
  for (const hs of MTV.houses) {
    if (hs.s < sA || hs.s >= sB) continue; initFarm(); initHouses();
    const b = (hs.kind === 'house' ? FARM.house[hs.col] : FARM[hs.kind]).clone(), p = place(hs.s, hs.u, 0); b.position.set(p.x, 0, p.z); b.rotation.y = -C.heading(hs.s) + hs.ry; seatWorld(b, MT.TV); grp.add(b);
  }
  // Steinblokker og ur
  const nR = Math.round(14 * Q.deco);
  for (let q = 0; q < nR; q++) { const s = sA + r() * (sB - sA), u = (r() < 0.5 ? -1 : 1) * (MT.RH(s) + 1.6 + Math.pow(r(), 0.8) * 30), y = mtY(s, u), hgt = MT.BASE + y; if (roadNear(s, u) < 1.5 || mtSlope(s, u) > 1.2 || mtHouseIn(s, u, 9)) continue; rocks.push({ ...place(s, u, y - 0.15), s: 0.35 + r() * (hgt > 1300 ? 1.6 : 0.9), sy: 0.3 + r() * 0.9, ry: r() * 6, rx: r() * 0.4, c: pick(ROCK_C) }); }
  // Sauer på slake beiter
  if (r() < 0.4 && sA > 200) {
    const s = sA + r() * (sB - sA), side = r() < 0.5 ? -1 : 1, u = side * (9 + r() * 14), y = mtY(s, u);
    if (MT.BASE + y < 1400 && mtSlope(s, u) < 0.5 && roadNear(s, u) > 4) for (let q = 0; q < 2 + ((r() * 3) | 0); q++) { const ss = s + (r() - 0.5) * 6, uu = u + (r() - 0.5) * 5, yy = mtY(ss, uu); if (mtSlope(ss, uu) < 0.55 && roadNear(ss, uu) > 3) sheepL.push({ ...place(ss, uu, yy - 0.04), s: 0.9 + r() * 0.25, ry: r() * 6.28 }); }
  }
  // Vegetasjon langs veien
  let vfn = null;
  const SPn = Math.abs(sA - MT.Bc) < 200 ? MT.G.SP.filter(p => Math.abs(p.t) < 260) : [];
  const nearStream = (s, u) => { if (!SPn.length) return false; trackPos(s, u, 0, P3); for (const p of SPn) if (Math.hypot(p.x - P3.x, p.z - P3.z) < 7) return true; return false; };
  const skip = (s, u, y) => { const hgt = MT.BASE + y; return hgt > 1420 || mtSlope(s, u) > 1.05 || roadNear(s, u) < 1.2 || ((MT.inTunnel(s) || MT.inBridge(s)) && Math.abs(u) < 16) || mtHouseIn(s, u, 8.5) || nearStream(s, u); };
  if (Q.veg) {
    const vr = rng(ci * 104729 + 91);
    vfn = () => vegChunk({ s0: sA, r: vr, hy: mtY, place, grp, disp, Q, kind: 'mountain', compU: mtU, uMax: 37, uMin: s => MT.RH(s) + 1.3,
      treeDens: (s, u) => { const y = mtY(s, u); return 0.7 * (1 - smooth(980, 1180, MT.BASE + y)) + 0.04; },
      species: (s, u, y, q) => { const hgt = MT.BASE + y; return hgt < 1000 ? (q < 0.45 ? 'spruce' : q < 0.8 ? 'birch' : 'pine') : (q < 0.75 ? 'birch' : 'pine'); },
      skip, grassK: 0.9, flowerK: 0.5,
      grassOK: (s, u) => { const a = Math.abs(u), rh = MT.RH(s); if (a < rh) return a < 0.3 && MT.BASE + C.prof(s) < 1100 && C.noise(s * 0.05) > 0 ? 0.5 : 0; if (a < rh + 1.3) return 0; if (MT.inTunnel(s) || MT.inBridge(s)) return 0; const y = mtY(s, u), hgt = MT.BASE + y; if (hgt > 1450 || C.snowAt(s, u) > 0.2) return 0; if (mtSlope(s, u) > 0.85) return 0; return hgt > 1250 ? 0.65 : 0.9; } });
  } else {
    const trunks = [], spr = [];
    for (let q = 0; q < Math.round(10 * Q.deco); q++) {
      const s = sA + r() * (sB - sA), u = (r() < 0.5 ? -1 : 1) * (7 + r() * 28), y = mtY(s, u); if (skip(s, u, y) || MT.BASE + y > 1150) continue;
      const p = place(s, u, y - 0.05), sc = 0.8 + r() * 0.6; trunks.push({ ...p, s: sc * 0.9, sy: sc, c: TRUNK_C }); spr.push({ ...p, s: sc * 1.05, sy: sc * 1.3, ry: r() * 6, c: pick(PINE_C) });
    }
    for (const im of [inst(DG.trunk, DM.trunk, trunks, true), inst(DG.spruce, DM.leaf, spr, true)]) if (im) { grp.add(im); disp.push({ dispose: () => im.dispose() }); }
  }
  // Hinder: steiner i veien, vannpytter
  const k0 = Math.floor(sA / C.SEG) - 1;
  for (let kk = k0; kk <= k0 + 2; kk++) {
    const f = C.featAt(kk); if (!f || f.s0 < sA || f.s0 >= sB) continue;
    if (f.type === 'stone') rocks.push({ ...place(f.s0, f.u, C.prof(f.s0) - 0.05), s: f.W * 0.48, sy: 0.42, sz: 0.62, ry: -C.heading(f.s0) + 1.57, c: pick(ROCK_C) });
    else if (f.type === 'puddle') {
      const sc = f.s0 + f.L / 2, pg = new THREE.CircleGeometry(1, 28), pa = pg.attributes.position, uv = pg.attributes.uv;
      for (let q = 0; q < pa.count; q++) { const ss = sc + pa.getX(q) * f.L / 2 * 0.95, uu = f.u - pa.getY(q) * f.W / 2 * 0.95; trackPos(ss, uu, C.prof(ss) - 0.022, P3); pa.setXYZ(q, P3.x, P3.y, P3.z); uv.setXY(q, uu / 3, ss / 3); }
      pg.computeVertexNormals(); const w = new THREE.Mesh(pg, M_WATER); w.renderOrder = 1; grp.add(w); disp.push(pg);
    }
  }
  const rockMat = Q.veg ? VEG.mat.rock : DM.rock;
  for (const im of [inst(DGM.gstone, DGM.mat.granite, stones, true), inst(DGM.pole, DGM.mat.pole, poles, true), inst(DGM.poleTop, DGM.mat.poleTop, poles, false), inst(Q.veg ? VEG.boulder[2] : DG.rock, rockMat, rocks, true),
    inst(DGM.sheepW, DGM.mat.wool, sheepL, true), inst(DGM.sheepD, DGM.mat.dark, sheepL, true)]) if (im) { grp.add(im); disp.push({ dispose: () => im.dispose() }); }
  buildTunnel(sA, sB, grp, disp);
  buildBridge(sA, sB, grp, disp);
  if (sA <= C.STARTX + 16 && C.STARTX + 16 < sB) buildGate(C.STARTX + 16, 'START', true, grp, disp);
  if (sA <= MT.S_END - 2 && MT.S_END - 2 < sB) buildGate(MT.S_END - 2, t('summitGate'), true, grp, disp);
  if (sA <= MT.S_END + 26 && MT.S_END + 26 < sB) grp.userData.summit = buildSummit(grp, disp);
  const cc = trackPos(s0 + CH / 2, 0, C.prof(s0 + CH / 2), new V3());
  return { grp, disp, lod: null, vegFn: vfn, cx: cc.x, cz: cc.z };
}

// ---- Resten av fjellet: terreng, skog, bekken og tjernet ----
const MTNW = { grp: new THREE.Group(), flag: null };
scene.add(MTNW.grp);
function buildMtnWorld() {
  const clear = grp => { while (grp.children.length) { const m = grp.children.pop(); if (m.geometry) m.geometry.dispose(); if (m.dispose && m.isInstancedMesh) m.dispose(); } };
  clear(MTNW.grp); clear(MTT.grp); MTT.l0.clear(); MTT.key = ''; MTT.want = null; MTNW.flag = null; MTL0U.value.set(0, 0, -1);
  if (save.track !== 'mountain' || !MT.G.built) return;
  initMtnDeco(); mtVillage();
  const Q = QUAL[save.set.q]; MTT.l0Step = Q.hires ? 2 : 4; MTT.R = Q.hires ? 190 : 150; MTK.tex = !!TEX.size && !!Q.tex;
  mtBuildL1();
  const G = MT.G;
  // Skog i lia og dalen
  const r = rng(515), trees = [], trunks = [], birch = [], btr = [];
  const NT = save.set.q === 'low' ? 9000 : save.set.q === 'mid' ? 18000 : 32000, X0 = G.GX0, Z0 = G.GZ0, XW = (G.NX - 1) * G.GC, ZW = (G.NZ - 1) * G.GC;
  const vS = trackPos(-60, 0, 0, new V3()), lake = G.LAKE[0];
  for (let q = 0; q < NT * 3 && trees.length + birch.length < NT; q++) {
    const x = X0 + r() * XW, z = Z0 + r() * ZW, d = mtGrid(G.GD, x, z); if (d < 38) continue;
    const y = mtGrid(G.TD, x, z), hg = MT.BASE + y; if (hg > 1080 || (lake && Math.hypot(x - lake.x, z - lake.z) < lake.r + 6) || Math.hypot(x - vS.x, z - vS.z) < 210) continue;
    const e = 6, sl = Math.hypot(mtGrid(G.TD, x + e, z) - mtGrid(G.TD, x - e, z), mtGrid(G.TD, x, z + e) - mtGrid(G.TD, x, z - e)) / (2 * e); if (sl > 0.75) continue;
    const nf = C.n2(x * 0.012 + 3, z * 0.012) + 0.35 * C.n2(x * 0.05, z * 0.05 + 7); if (nf < -0.25 + 0.5 * smooth(850, 1080, hg)) continue;
    const sc = 1.5 + r() * 1.4 - 0.5 * smooth(850, 1080, hg), yy = MT.T(x, z) - 0.3;
    if (r() < 0.25 + 0.3 * smooth(700, 1000, hg)) { birch.push({ x, y: yy, z, s: sc * 0.9, ry: r() * 6, c: BIRCH_C[(r() * 3) | 0] }); btr.push({ x, y: yy, z, s: sc * 0.7, sy: sc * 1.4, c: BIRCHT_C }); }
    else { trees.push({ x, y: yy, z, s: sc, sy: sc * 1.3, ry: r() * 6, c: PINE_C[(r() * 4) | 0] }); trunks.push({ x, y: yy, z, s: sc, sy: sc * 1.1, c: TRUNK_C }); }
  }
  if (!DGM.farSpruce) { DGM.farSpruce = merge([at(new THREE.ConeGeometry(0.95, 2.4, 6), 0, 1.6), at(new THREE.ConeGeometry(0.7, 1.8, 6), 0, 2.8)]); DGM.farBirch = merge([at(new THREE.IcosahedronGeometry(0.85, 0).scale(1, 1.3, 1), 0, 2.4), at(new THREE.CylinderGeometry(0.06, 0.08, 1.6, 4), 0, 0.8)]); }
  for (const im of [inst(DGM.farSpruce, DM.leaf, trees, false), inst(DGM.farBirch, DM.leaf, birch, false)]) if (im) { im.receiveShadow = false; MTNW.grp.add(im); }
  // Bekken: renner nedover fra fjellet, under brua og ned i tjernet
  if (G.SP.length > 2) {
    const pos = [], uv = [], ed = [], idx = []; let dist = 0;
    for (let q = 0; q < G.SP.length; q++) {
      const A = G.SP[Math.max(0, q - 1)], B = G.SP[Math.min(G.SP.length - 1, q + 1)], p = G.SP[q], dx = B.x - A.x, dz = B.z - A.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
      if (q) dist += Math.hypot(p.x - G.SP[q - 1].x, p.z - G.SP[q - 1].z);
      const w = 1.1 + 1.4 * smooth(-200, 900, p.t);
      for (const sd of [-1, -0.4, 0.4, 1]) { pos.push(p.x + nx * w * sd, p.y + 0.35, p.z + nz * w * sd); uv.push(dist / 3, sd); ed.push(Math.abs(sd)); }
    }
    for (let q = 0; q < G.SP.length - 1; q++) for (let j = 0; j < 3; j++) { const a = q * 4 + j, b = a + 4; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aE', new THREE.Float32BufferAttribute(ed, 1)); g.setIndex(idx); g.computeVertexNormals();
    const w = new THREE.Mesh(g, M_CREEK); w.renderOrder = 1; w.receiveShadow = true; MTNW.grp.add(w);
    // Småstein langs bekken
    const rs = [], rr = rng(31);
    for (let q = 0; q < G.SP.length; q += 1) for (let n = 0; n < 2; n++) { const p = G.SP[q], a = rr() * 6.28, d = 1.4 + rr() * 2.5; rs.push({ x: p.x + Math.cos(a) * d, y: p.y + 0.2, z: p.z + Math.sin(a) * d, s: 0.2 + rr() * 0.45, sy: 0.15 + rr() * 0.3, ry: rr() * 6, c: ROCK_C[(rr() * 4) | 0] }); }
    const im = inst(DG.rock, DM.rock, rs, false); if (im) MTNW.grp.add(im);
  }
  if (lake) { const lg = new THREE.CircleGeometry(lake.r * 1.25, 64); lg.rotateX(-Math.PI / 2); lg.translate(lake.x, lake.y, lake.z); const lm = new THREE.Mesh(lg, M_SEA); lm.receiveShadow = true; MTNW.grp.add(lm); }
  mtUpdateTiles(true);
}
function updateMtnWorld() { if (save.track === 'mountain') mtUpdateTiles(false); }


// ================= Ekstra materialer, vind og våt bakke =================
MAT.leather = std({ color: '#6b4226', roughness: 0.55 });
MAT.wood = std({ color: '#7a4a24', roughness: 0.5 });
MAT.grille = std({ color: '#121418', roughness: 0.5, metalness: 0.5 });
DECAL.racer = makeDecal(true); DECAL.sled = makeDecal(true); DECAL.tractor = makeDecal(true); DECAL.monster = makeDecal(true);
const WIND = { value: 0 }, WET = { value: 0 }, WSTR = { value: 1 };
// Skitt og gjørme på lakken: mest nederst, flekkete, og mer når man kjører i gjørme
{
  const u = MAT.paint.userData.u; u.uGrime = { value: 0.6 }; u.uGTop = { value: 0.05 }; u.uGBot = { value: -0.45 };
  const prev = MAT.paint.onBeforeCompile;
  MAT.paint.onBeforeCompile = sh => {
    prev(sh); Object.assign(sh.uniforms, { uGrime: u.uGrime, uGTop: u.uGTop, uGBot: u.uGBot });
    sh.fragmentShader = sh.fragmentShader.replace('uniform vec3 uStripe;', `uniform float uGrime, uGTop, uGBot; float gGrime = 0.0;
float gh3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453); }
float gn3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(mix(gh3(i), gh3(i+vec3(1,0,0)), f.x), mix(gh3(i+vec3(0,1,0)), gh3(i+vec3(1,1,0)), f.x), f.y), mix(mix(gh3(i+vec3(0,0,1)), gh3(i+vec3(1,0,1)), f.x), mix(gh3(i+vec3(0,1,1)), gh3(i+vec3(1,1,1)), f.x), f.y), f.z); }
uniform vec3 uStripe;`)
      .replace('  diffuseColor.rgb = mix(diffuseColor.rgb, col, clamp(m, 0.0, 1.0));\n}', `  diffuseColor.rgb = mix(diffuseColor.rgb, col, clamp(m, 0.0, 1.0));
  float gh = smoothstep(uGTop, uGBot, p.y);
  float n1 = gn3(p * 6.0), n2 = gn3(p * 19.0 + 3.0), n3 = gn3(p * 47.0 + 9.0);
  float splat = smoothstep(0.58, 0.8, n1 * 0.55 + n2 * 0.3 + n3 * 0.15 + gh * 0.4 - 0.15);
  gGrime = clamp(gh * 0.7 + splat * 0.75 * (0.3 + gh), 0.0, 1.0) * uGrime;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.23, 0.15) * (0.8 + 0.4 * n2), gGrime * 0.85);
  diffuseColor.rgb *= 1.0 - 0.12 * smoothstep(uGTop + 0.3, uGBot, p.y);
}`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n  material.clearcoat *= 1.0 - gGrime * 0.9;\n  material.roughness = mix(material.roughness, 0.95, gGrime * 0.9);');
  };
  MAT.paint.customProgramCacheKey = () => 'paint-v2';
}
function addWind(mat, amp, key) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = sh => {
    sh.uniforms.uTime = WIND; sh.uniforms.uWindStr = WSTR;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform float uWindStr;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
float wph = instanceMatrix[3].x * 0.35 + instanceMatrix[3].z * 0.27;
#else
float wph = 0.0;
#endif
float wsw = (sin(uTime * 1.8 + wph) + 0.4 * sin(uTime * 3.7 + wph * 1.7)) * ${amp.toFixed(3)} * uWindStr * max(position.y, 0.0);
transformed.x += wsw; transformed.z += wsw * 0.55;`);
    if (prev) prev(sh);
  };
  mat.customProgramCacheKey = () => 'wind-' + key;
  mat.needsUpdate = true;
}

// ================= Prosedyre-teksturer =================
const TEX = { size: 0 };
function periodic(size, cells, seed) {
  const g = new Float32Array(cells * cells), r = rng(seed); for (let i = 0; i < g.length; i++) g[i] = r();
  const out = new Float32Array(size * size), sc = cells / size;
  for (let y = 0; y < size; y++) {
    const fy = y * sc, iy = Math.floor(fy), ty = fy - iy, sy = ty * ty * (3 - 2 * ty), y0 = (iy % cells) * cells, y1 = ((iy + 1) % cells) * cells;
    for (let x = 0; x < size; x++) {
      const fx = x * sc, ix = Math.floor(fx), tx = fx - ix, sx = tx * tx * (3 - 2 * tx), x0 = ix % cells, x1 = (ix + 1) % cells;
      const a = g[y0 + x0], b = g[y0 + x1], c = g[y1 + x0], d = g[y1 + x1], top = a + (b - a) * sx, bot = c + (d - c) * sx;
      out[y * size + x] = top + (bot - top) * sy;
    }
  }
  return out;
}
function fbm(size, seed, oct, base) {
  const h = new Float32Array(size * size); let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++) { const n = periodic(size, base << o, seed + o * 17); for (let i = 0; i < h.length; i++) h[i] += n[i] * amp; tot += amp; amp *= 0.5; }
  for (let i = 0; i < h.length; i++) h[i] /= tot;
  return h;
}
function toTex(data, size, srgb) {
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true; return t;
}
function normalTex(H, size, str) {
  const o = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const ym = ((y - 1 + size) % size) * size, yp = ((y + 1) % size) * size, yr = y * size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size, xp = (x + 1) % size;
      const dx = (H[yr + xm] - H[yr + xp]) * str, dy = (H[yp + x] - H[ym + x]) * str, l = 1 / Math.sqrt(dx * dx + dy * dy + 1), i = (yr + x) * 4;
      o[i] = (dx * l * 0.5 + 0.5) * 255; o[i + 1] = (dy * l * 0.5 + 0.5) * 255; o[i + 2] = (l * 0.5 + 0.5) * 255; o[i + 3] = 255;
    }
  }
  return toTex(o, size, false);
}
const PAL = {
  grass: [[44, 96, 30], [104, 164, 56], [156, 200, 86]], dirt: [[146, 104, 64], [201, 150, 96], [224, 196, 150]],
  mud: [[52, 38, 25], [88, 64, 42], [128, 112, 92]], asph: [[46, 48, 52], [76, 78, 83], [124, 124, 126]],
  grav: [[92, 86, 78], [138, 130, 118], [182, 174, 160]], rock: [[70, 70, 72], [118, 116, 112], [158, 154, 146]], snow: [[200, 211, 226], [234, 240, 248], [252, 253, 255]]
};
function makeSurface(kind, size) {
  const ks = [...kind].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7);
  const n = size * size, sc = size / 512, r = rng(ks * 977 + size), wrap = x => ((x % size) + size) % size;
  const h = fbm(size, ks * 31 + 3, kind === 'asph' || kind === 'grav' ? 5 : 4, kind === 'asph' ? 16 : kind === 'grav' ? 12 : kind === 'rock' ? 3 : 4), e = new Float32Array(n);
  if (kind === 'grass') {
    const N = Math.round(n / 22);
    for (let i = 0; i < N; i++) {
      const x0 = r() * size, y0 = r() * size, a = r() * Math.PI * 2, L = (3 + r() * 8) * sc, b = 0.35 + r() * 0.65, ca = Math.cos(a), sa = Math.sin(a);
      for (let k = 0; k < L; k++) { const id = wrap(Math.round(y0 + sa * k)) * size + wrap(Math.round(x0 + ca * k)); const v = b * (1 - k / L * 0.6); if (v > e[id]) e[id] = v; }
    }
  } else {
    const N = Math.round(n / (kind === 'asph' ? 26 : kind === 'grav' ? 40 : kind === 'rock' ? 1500 : kind === 'snow' ? 900 : kind === 'mud' ? 700 : 220));
    for (let i = 0; i < N; i++) {
      const cx = Math.round(r() * size), cy = Math.round(r() * size), rad = (kind === 'asph' ? 0.6 + r() * 1.1 : kind === 'grav' ? 0.8 + r() * 1.9 : kind === 'rock' ? 4 + r() * 12 : kind === 'snow' ? 0.5 + r() * 1.2 : 1 + r() * 3.6) * sc, b = 0.4 + r() * 0.6, R = Math.ceil(rad);
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const d2 = (dx * dx + dy * dy) / (rad * rad); if (d2 < 1) { const id = wrap(cy + dy) * size + wrap(cx + dx), v = b * Math.sqrt(1 - d2); if (v > e[id]) e[id] = v; } }
    }
  }
  const rgba = new Uint8Array(n * 4), H = new Float32Array(n), P = PAL[kind];
  for (let i = 0; i < n; i++) {
    const v = h[i], ex = e[i], t0 = clamp((v - 0.28) * 1.9, 0, 1), k = kind === 'grass' ? ex * 0.75 : ex * 0.8;
    for (let c = 0; c < 3; c++) { let x = P[0][c] + (P[1][c] - P[0][c]) * t0; x += (P[2][c] - x) * k; if (kind === 'mud' && v > 0.62) x = x * 0.85 + 24; rgba[i * 4 + c] = clamp(x, 0, 255); }
    rgba[i * 4 + 3] = 255;
    H[i] = v * (kind === 'mud' ? 0.5 : 1) + ex * (kind === 'grass' ? 0.9 : 0.75);
  }
  return { map: toTex(rgba, size, true), normal: normalTex(H, size, kind === 'grass' ? 2.4 : kind === 'asph' ? 1.4 : kind === 'rock' ? 4.2 : kind === 'snow' ? 0.7 : kind === 'grav' ? 2.2 : 2.8) };
}
function buildTextures(size) {
  if (!size || TEX.size === size) return;
  for (const k of ['grass', 'dirt', 'mud', 'asph', 'grav', 'rock', 'snow']) if (TEX[k]) { TEX[k].map.dispose(); TEX[k].normal.dispose(); TEX[k] = null; }
  if (TEX.water) TEX.water.dispose();
  for (const k of ['grass', 'dirt', 'mud', 'asph']) TEX[k] = makeSurface(k, size);
  TEX.water = normalTex(fbm(size / 2, 99, 4, 3), size / 2, 3.2);
  TEX.size = size;
  for (const k in LTM) { LTM[k].dispose(); delete LTM[k]; }
}
const LTM = {};
const NOTILE_GLSL = `
varying vec3 vMix;
uniform sampler2D dirtMap, mudMap, asphMap, dirtN, mudN, asphN;
uniform float uWet, uMudGloss;
float lhash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float lnoise(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(lhash(i), lhash(i + vec2(1.0, 0.0)), u.x), mix(lhash(i + vec2(0.0, 1.0)), lhash(i + vec2(1.0, 1.0)), u.x), u.y); }
float lfbm(vec2 p) { return lnoise(p) * 0.55 + lnoise(p * 2.03 + 17.0) * 0.3 + lnoise(p * 4.07 + 31.0) * 0.15; }
// Tekstur uten synlig gjentakelse: blander to forskjøvne utgaver styrt av støy
vec4 texNT(sampler2D s, vec2 uv, float k) {
  float idx = k * 8.0, i = floor(idx), f = fract(idx);
  vec2 oa = sin(vec2(3.0, 7.0) * i), ob = sin(vec2(3.0, 7.0) * (i + 1.0));
  vec2 dx = dFdx(uv), dy = dFdy(uv);
  vec4 a = textureGrad(s, uv + oa, dx, dy), b = textureGrad(s, uv + ob, dx, dy);
  return mix(a, b, smoothstep(0.2, 0.8, f - 0.1 * dot(a.rgb - b.rgb, vec3(1.0))));
}
`;
function landTexMat(kind = 'std') {
  if (LTM[kind]) return LTM[kind];
  const mt = kind === 'mtn' || kind === 'mtnR'; if (mt && !TEX.grav) for (const k of ['grav', 'rock', 'snow']) TEX[k] = makeSurface(k, TEX.size);
  const hiQ = TEX.size >= 1024;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, map: TEX.grass.map, normalMap: TEX.grass.normal, normalScale: new THREE.Vector2(0.9, 0.9) });
  if (kind === 'mtnR') { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -6; }
  const A = mt ? TEX.grav : TEX.dirt, B = mt ? TEX.rock : TEX.mud, Cc = mt ? TEX.snow : TEX.asph;
  const u = { dirtMap: { value: A.map }, mudMap: { value: B.map }, asphMap: { value: Cc.map }, dirtN: { value: A.normal }, mudN: { value: B.normal }, asphN: { value: Cc.normal }, uWet: WET, uMudGloss: { value: mt ? 0 : 1 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMix;\nvarying vec3 vMix;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMix = aMix;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + NOTILE_GLSL + (hiQ ? '#define LAND_HI\n' : '') + (mt ? '#define LAND_MTN\n' : ''))
      .replace('#include <map_fragment>', `#ifdef USE_MAP
  vec2 P = vMapUv * 2.5;
  float k1 = lnoise(P * 0.09), k2 = lnoise(P * 0.05 + 11.0);
  vec2 uvG = vMapUv * 0.62;
  vec4 grass = texNT(map, uvG, k1);
#ifdef LAND_HI
  vec4 grass2 = texNT(map, vec2(uvG.y, -uvG.x) * 0.47 + 0.31, k2);
  grass = mix(grass, grass2, smoothstep(0.35, 0.65, lfbm(P * 0.07 + 3.0)));
#endif
  // Store fargeflekker: frodig, tørt, mørkt, kløver og bar jord
  float m1 = lfbm(P * 0.028), m2 = lfbm(P * 0.09 + 7.0), m3 = lnoise(P * 0.55 + 3.0), m4 = lfbm(P * 0.21 + 40.0);
  vec3 tint = mix(vec3(0.86, 1.04, 0.8), vec3(1.2, 1.1, 0.7), smoothstep(0.52, 0.78, m1));
  tint = mix(tint, vec3(0.7, 0.86, 0.66), smoothstep(0.55, 0.8, m2) * 0.75);
  tint = mix(tint, vec3(0.78, 1.08, 0.74), smoothstep(0.6, 0.85, 1.0 - m1) * 0.5);
  grass.rgb *= tint * (0.9 + 0.2 * m3);
  vec4 dirt = texNT(dirtMap, vMapUv * 0.8, k2);
#ifndef LAND_MTN
  grass = mix(grass, dirt * vec4(0.95, 0.92, 0.88, 1.0), smoothstep(0.74, 0.84, m4) * 0.65 * (1.0 - vMix.z));
#endif
  vec4 sampledDiffuseColor = mix(grass, dirt * (0.92 + 0.16 * m3), vMix.x);
  sampledDiffuseColor = mix(sampledDiffuseColor, texNT(asphMap, vMapUv * 0.7, k1), vMix.z);
  sampledDiffuseColor = mix(sampledDiffuseColor, texNT(mudMap, vMapUv * 0.75, k2) * (0.9 + 0.2 * m3), vMix.y);
  sampledDiffuseColor.rgb *= 1.0 - 0.3 * uWet * (1.0 - vMix.z * 0.4);
  diffuseColor *= sampledDiffuseColor;
#endif`)
      .replace('#include <normal_fragment_maps>', `#ifdef USE_NORMALMAP_TANGENTSPACE
  vec2 Pn = vNormalMapUv * 2.5;
  vec3 nG = texNT(normalMap, vNormalMapUv * 0.62, lnoise(Pn * 0.09)).xyz;
  nG = mix(nG, texture2D(dirtN, vNormalMapUv * 0.8).xyz, vMix.x);
  nG = mix(nG, texture2D(asphN, vNormalMapUv * 0.7).xyz, vMix.z);
  nG = mix(nG, texture2D(mudN, vNormalMapUv * 0.75).xyz, vMix.y);
  vec3 mapN = nG * 2.0 - 1.0;
  mapN.xy *= normalScale * (1.0 - 0.6 * uWet * (vMix.z + vMix.y));
  normal = normalize( tbn * mapN );
#endif`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  roughnessFactor = mix(roughnessFactor, 0.72, vMix.z);
  roughnessFactor = mix(roughnessFactor, 0.28, clamp(uWet * 0.8 + vMix.y * 0.5 * uMudGloss, 0.0, 1.0));`);
  };
  m.customProgramCacheKey = () => 'land-tex-' + kind + (hiQ ? '-hi' : '');
  LTM[kind] = m;
  return m;
}

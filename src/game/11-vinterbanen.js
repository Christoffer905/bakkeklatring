// ================= Vinterbanen: julebygda, isen på vannet, hoppbakken, juvet, vidda og fjellstua =================
const WT = C.WT;
const WIN = { grp: new THREE.Group(), built: false, upd: [], snowmen: [], jump: { rec: 0, last: 0 }, board: null, fw: null, q: 0 };
scene.add(WIN.grp);
const WC = {
  snow: new THREE.Color('#f4f8ff'), snowB: new THREE.Color('#e2eaf7'), snowS: new THREE.Color('#d4def0'), road: new THREE.Color('#e2ddd6'), rut: new THREE.Color('#b4aa9e'), slush: new THREE.Color('#9a9086'),
  ice: new THREE.Color('#b7cfe0'), iceD: new THREE.Color('#7fa2bd'), rock: new THREE.Color('#6a6c72'), rockD: new THREE.Color('#45474d'), lake: new THREE.Color('#9fbad0')
};
const winQ = () => clamp((veh ? veh.x - C.STARTX : 0) / (WT.LODGE_END - C.STARTX), 0, 1);
// Hvor langt forbi fjellstua du er kommet (0 ved stua, 1 på toppen)
const winQ2 = () => clamp((veh ? veh.x - WT.LODGE_END : 0) / (WT.S_END - WT.LODGE_END), 0, 1);
function paintGeo(g, c) { const col = c instanceof THREE.Color ? c : new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
// Fargelegger etter flatens retning: oppovervendte flater blir snø
function snowTop(g, base, k = 0.45, seed = 1) {
  const p = g.attributes.position, nAttr = (g.computeVertexNormals(), g.attributes.normal), a = new Float32Array(p.count * 3), bc = new THREE.Color(base), sc = WC.snow, t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const ny = nAttr.getY(i), j = Math.sin(p.getX(i) * 7.1 + p.getZ(i) * 5.3 + seed) * 0.12; t.copy(ny > k + j ? sc : bc); a[i * 3] = t.r; a[i * 3 + 1] = t.g; a[i * 3 + 2] = t.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
function jitter(g, amt, seed) { const p = g.attributes.position, r = rng(seed), m = new Map(); for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; if (!m.has(k)) m.set(k, [(r() - 0.5) * amt, (r() - 0.5) * amt * 0.6, (r() - 0.5) * amt]); const d = m.get(k); p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]); } return g; }
const nonIdx = g => g.index ? g.toNonIndexed() : g;

// ---------- Lysglød: ett punktsett med myk glød, flimring for fakler og bål ----------
const GLOW_MAT = new THREE.ShaderMaterial({
  uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 }, uScale: { value: 400 }, uGain: { value: 1 } }]),
  vertexShader: `attribute float aSize, aFlick; attribute vec3 aCol; uniform float uTime, uScale, uGain; varying vec3 vCol; varying float vA;
  #include <fog_pars_vertex>
  void main(){ vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); float f = aFlick > 0.0 ? 0.78 + 0.14 * sin(uTime * 11.0 + aFlick * 37.0) + 0.08 * sin(uTime * 23.0 + aFlick * 11.0) : 1.0;
    vCol = aCol * f * uGain; vA = f; gl_PointSize = aSize * uScale / max(0.5, -mvPosition.z) * (0.9 + 0.1 * f); gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }`,
  fragmentShader: `varying vec3 vCol; varying float vA;
  #include <fog_pars_fragment>
  void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d) * 2.0; if (r > 1.0) discard; float a = pow(1.0 - r, 2.2) + 0.35 * pow(max(0.0, 1.0 - r * 3.2), 2.0);
    gl_FragColor = vec4(vCol * a, 1.0);
    #include <fog_fragment>
  }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true
});
GLOW_MAT.onBeforeRender = () => {};
function glowPoints(list) {
  if (!list.length) return null;
  const n = list.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3), s = new Float32Array(n), f = new Float32Array(n);
  list.forEach((g, i) => { p[i * 3] = g.x; p[i * 3 + 1] = g.y; p[i * 3 + 2] = g.z; c[i * 3] = g.c.r * (g.k || 1); c[i * 3 + 1] = g.c.g * (g.k || 1); c[i * 3 + 2] = g.c.b * (g.k || 1); s[i] = g.s; f[i] = g.f || 0; });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('aCol', new THREE.BufferAttribute(c, 3)); geo.setAttribute('aSize', new THREE.BufferAttribute(s, 1)); geo.setAttribute('aFlick', new THREE.BufferAttribute(f, 1));
  const pts = new THREE.Points(geo, GLOW_MAT); pts.frustumCulled = false; pts.renderOrder = 3; return pts;
}
const GL_WARM = new THREE.Color('#ffb860'), GL_FIRE = new THREE.Color('#ff8a2a'), GL_COLD = new THREE.Color('#dfe9ff');

// ---------- Materialer ----------
const WM = {};
function winTerrainMat(tex) {
  const key = tex ? 'tex' : 'plain'; if (WM['terr' + key]) return WM['terr' + key];
  if (tex && !TEX.snow) for (const k of ['grav', 'rock', 'snow']) if (!TEX[k]) TEX[k] = makeSurface(k, TEX.size);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, map: tex ? TEX.snow.map : null, normalMap: tex ? TEX.snow.normal : null, normalScale: new THREE.Vector2(0.55, 0.55) });
  const u = { rockMap: { value: tex ? TEX.rock.map : null }, rockN: { value: tex ? TEX.rock.normal : null }, uSpark: { value: 1 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMix;\nvarying vec3 vMix;\nvarying vec3 vWP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMix = aMix;\nvWP = (modelMatrix * vec4(position, 1.0)).xyz;');
    let fs = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vMix; varying vec3 vWP; uniform float uSpark;
${tex ? 'uniform sampler2D rockMap, rockN;' : ''}
float wh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float wn(vec2 p){ vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(wh(i), wh(i + vec2(1, 0)), u.x), mix(wh(i + vec2(0, 1)), wh(i + vec2(1, 1)), u.x), u.y); }`);
    if (tex) fs = fs.replace('#include <map_fragment>', `
  vec2 P = vWP.xz;
  vec4 sn = texture2D(map, P * 0.21) * 0.5 + texture2D(map, P.yx * 0.083 + 0.37) * 0.5;
  sn.rgb = mix(vec3(1.0), sn.rgb, 0.55);
  vec4 rk = texture2D(rockMap, P * 0.12 + vWP.y * 0.05);
  vec4 sampledDiffuseColor = mix(sn, rk * 1.15, vMix.z);
  // Is: sprekker og luftbobler
  float cr = smoothstep(0.035, 0.0, abs(wn(P * 0.9) - 0.5)) * 0.6 + smoothstep(0.02, 0.0, abs(wn(P * 2.7 + 7.0) - 0.5)) * 0.4;
  sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, vec3(1.0) + cr * 0.35, vMix.y * 0.6);
  diffuseColor *= sampledDiffuseColor;`)
      .replace('#include <normal_fragment_maps>', `#ifdef USE_NORMALMAP_TANGENTSPACE
  vec3 nS = texture2D(normalMap, vWP.xz * 0.21).xyz;
  nS = mix(nS, texture2D(rockN, vWP.xz * 0.12 + vWP.y * 0.05).xyz, vMix.z);
  nS = mix(nS, vec3(0.5, 0.5, 1.0), vMix.y * 0.8);
  vec3 mapN = nS * 2.0 - 1.0; mapN.xy *= normalScale * (1.0 + vMix.z * 1.6);
  normal = normalize( tbn * mapN );
#endif`);
    fs = fs.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  roughnessFactor = mix(roughnessFactor, 0.3, vMix.y);
  roughnessFactor = mix(roughnessFactor, 0.7, vMix.x * 0.5);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  // Glitrende snø: små lyspunkter som blinker når kameraet beveger seg
  { vec3 vd = normalize(cameraPosition - vWP); vec3 cell = floor(vWP * 9.0); float h = wh(cell.xz + cell.y * 0.37 + floor(vd.xz * 5.0) * 13.1);
    float sp = smoothstep(0.9965, 0.9995, h) * (1.0 - vMix.z) * (1.0 - vMix.x * 0.7) * smoothstep(60.0, 8.0, length(cameraPosition - vWP));
    totalEmissiveRadiance += vec3(0.9, 0.95, 1.0) * sp * 1.6 * uSpark; }`);
    sh.fragmentShader = fs;
  };
  m.customProgramCacheKey = () => 'win-terr-' + key;
  WM['terr' + key] = m; WM.spark = u.uSpark; return m;
}
function initWinter() {
  if (WM.ready) return;
  initFarm(); initHouses();
  Object.assign(WM, {
    tree: std({ vertexColors: true, roughness: 0.9, flatShading: true }),
    vc: std({ vertexColors: true, roughness: 0.8 }), plain: std({ color: '#ffffff', roughness: 0.85 }),
    vcf: std({ vertexColors: true, roughness: 0.85, flatShading: true }),
    cap: std({ color: '#f4f8ff', roughness: 0.92 }),
    icicle: std({ color: '#d9efff', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.82, emissive: '#5f8fbf', emissiveIntensity: 0.25 }),
    blueice: std({ color: '#8cc3ea', roughness: 0.12, metalness: 0, transparent: true, opacity: 0.9, emissive: '#2c6a9e', emissiveIntensity: 0.35, flatShading: true }),
    ice: std({ color: '#a8c7de', roughness: 0.2, metalness: 0.05 }),
    darkice: std({ color: '#4d6f8a', roughness: 0.04, metalness: 0.1 }),
    water: std({ color: '#1d3442', roughness: 0.02, metalness: 0.2 }),
    wood: std({ color: '#7a5232', roughness: 0.85 }), woodL: std({ color: '#a9794a', roughness: 0.8 }), woodD: std({ color: '#4a3220', roughness: 0.9 }),
    iron: std({ color: '#1f2a24', roughness: 0.5, metalness: 0.6 }), steel: std({ color: '#8a929c', roughness: 0.4, metalness: 0.8 }),
    red: std({ color: '#c8102e', roughness: 0.6 }), white: std({ color: '#f2f2f0', roughness: 0.7 }), orange: std({ color: '#ff6a1a', roughness: 0.5 }),
    bulb: new THREE.MeshBasicMaterial({ vertexColors: false, color: '#ffffff' }),
    lampOn: new THREE.MeshBasicMaterial({ color: '#ffd9a0' }),
    flame: new THREE.MeshBasicMaterial({ color: '#ffb24a' }),
    win: FARM.m.win.clone(),
    star: std({ color: '#ffd36a', emissive: '#ffb030', emissiveIntensity: 2.2, roughness: 0.4 }),
    concrete: std({ color: '#c9ccd0', roughness: 0.9 }),
    tent: std({ color: '#d43a2a', roughness: 0.8, side: THREE.DoubleSide }),
    cloth: std({ color: '#ffffff', roughness: 0.8, side: THREE.DoubleSide, vertexColors: true })
  });
  WM.win.emissive.set('#ffb45a'); WM.win.emissiveIntensity = 1.6;
  initWinterGeo();
  WM.ready = true;
}

// ---------- Geometri ----------
const WG = {};
function coneTier(r, h, y, seg, seed, col) { const g = nonIdx(new THREE.ConeGeometry(r, h, seg, 2, false)); g.rotateY(seed * 1.7); jitter(g, r * 0.16, seed * 13 + 1); g.translate(0, y + h / 2, 0); return paintGeo(g, col); }
function snowSpruceGeo(seed, tiers = 6, H = 6.2, R = 1.7) {
  const parts = [], r = rng(seed * 101 + 7), green = new THREE.Color('#1f4a2c'), greenD = new THREE.Color('#173a23'), snow = WC.snow;
  parts.push(paintGeo(nonIdx(at(new THREE.CylinderGeometry(0.09, 0.16, 1.2, 6), 0, 0.6)), '#4a3322'));
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1), y = 0.55 + t * H * 0.74, rr = R * (1 - t * 0.8) * (0.92 + r() * 0.16), h = H * 0.3 * (1 - t * 0.35);
    parts.push(coneTier(rr, h, y, 10, seed * 10 + i, (i & 1) ? green : greenD));
    const sh = h * 0.5, sg = coneTier(rr * 0.82, sh, y + h - sh * 0.92, 10, seed * 10 + i + 5, snow); sg.scale(1, 0.92, 1); parts.push(sg);
  }
  parts.push(paintGeo(nonIdx(at(new THREE.ConeGeometry(0.16, 0.5, 6), 0, 0.55 + H * 0.74 + H * 0.22)), snow));
  return mergeGeometries(parts, false);
}
function birchGeo(seed) {
  const parts = [], r = rng(seed * 31 + 3), H = 5.2 + r() * 1.5;
  const tr = nonIdx(new THREE.CylinderGeometry(0.06, 0.13, H, 7, 6)); tr.translate(0, H / 2, 0);
  { const p = tr.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const y = p.getY(i), d = Math.sin(y * 9 + seed) > 0.75 || y < 0.4 ? 0.2 : 0.93; a[i * 3] = d; a[i * 3 + 1] = d; a[i * 3 + 2] = d * 0.97; } tr.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
  parts.push(tr);
  for (let i = 0; i < 9; i++) { const y = H * (0.45 + 0.5 * r()), a = r() * 6.28, L = 0.8 + r() * 1.1, b = segGeo([0, y, 0], [Math.cos(a) * L, y + L * (0.6 + r() * 0.5), Math.sin(a) * L], 0.025, 4); parts.push(paintGeo(nonIdx(b), '#5a3d38')); }
  for (let i = 0; i < 7; i++) { const g = nonIdx(new THREE.IcosahedronGeometry(0.42 + r() * 0.3, 0)); g.scale(1, 1.3, 1); g.translate((r() - 0.5) * 1.6, H * (0.62 + r() * 0.36), (r() - 0.5) * 1.6); snowTop(g, '#8d7d84', 0.5, seed + i); parts.push(g); }
  return mergeGeometries(parts, false);
}
function personGeo(pose) {
  // Tre deler: jakke (farges per person), lue og votter (farges), resten (fast farge)
  const J = [], H = [], F = [], sit = pose === 'sit', skin = '#f1c7a5', pants = '#2b2f3a', boot = '#26221f';
  const hipY = sit ? 0.5 : 0.92;
  if (sit) { for (const z of [-0.11, 0.11]) { F.push(paintGeo(nonIdx(segGeo([0, hipY, z], [0.45, hipY - 0.02, z], 0.08, 6)), pants)); F.push(paintGeo(nonIdx(segGeo([0.45, hipY - 0.02, z], [0.5, 0.1, z], 0.07, 6)), pants)); F.push(paintGeo(nonIdx(at(new THREE.BoxGeometry(0.22, 0.12, 0.12), 0.56, 0.06, z)), boot)); } }
  else for (const z of [-0.11, 0.11]) { F.push(paintGeo(nonIdx(segGeo([0, hipY, z], [0, 0.12, z], 0.085, 6)), pants)); F.push(paintGeo(nonIdx(at(new THREE.BoxGeometry(0.24, 0.13, 0.13), 0.04, 0.065, z)), boot)); }
  const tb = nonIdx(new THREE.CylinderGeometry(0.2, 0.24, 0.62, 10)); tb.translate(0, hipY + 0.31, 0); J.push(paintGeo(tb, '#ffffff'));
  const sh = nonIdx(new THREE.SphereGeometry(0.21, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2)); sh.scale(1, 0.55, 1); sh.translate(0, hipY + 0.62, 0); J.push(paintGeo(sh, '#ffffff'));
  for (const z of [-0.27, 0.27]) { J.push(paintGeo(nonIdx(segGeo([0, hipY + 0.6, z], [0.12, hipY + 0.2, z * 1.1], 0.065, 6)), '#ffffff')); H.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(0.075, 8, 6), 0.13, hipY + 0.17, z * 1.1)), '#ffffff')); }
  F.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(0.15, 12, 9), 0, hipY + 0.86)), skin));
  F.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(0.035, 6, 4), 0.15, hipY + 0.84)), '#e8a08a'));
  const hat = nonIdx(new THREE.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2)); hat.scale(1, 1.15, 1); hat.translate(0, hipY + 0.88, 0); H.push(paintGeo(hat, '#ffffff'));
  H.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(0.065, 8, 6), 0, hipY + 1.08)), '#f4f4f4'));
  H.push(paintGeo(nonIdx(at(new THREE.TorusGeometry(0.13, 0.035, 6, 14).rotateX(Math.PI / 2), 0, hipY + 0.74)), '#ffffff'));
  return { J: mergeGeometries(J, false), H: mergeGeometries(H, false), F: mergeGeometries(F, false) };
}
function initWinterGeo() {
  WG.spruce = [1, 2, 3].map(s => snowSpruceGeo(s));
  WG.spruceS = snowSpruceGeo(9, 4, 4.2, 1.5);
  WG.birch = [1, 2].map(s => birchGeo(s));
  WG.rock = (() => { const g = nonIdx(DG.rock.clone()); return snowTop(g, '#6d6f75', 0.42, 3); })();
  WG.far = (() => { const g = mergeGeometries([paintGeo(nonIdx(at(new THREE.ConeGeometry(1.5, 3.2, 6), 0, 2.2)), '#203e2a'), paintGeo(nonIdx(at(new THREE.ConeGeometry(1.05, 2.2, 6), 0, 3.9)), '#e9f0fb'), paintGeo(nonIdx(at(new THREE.ConeGeometry(0.7, 1.6, 6), 0, 4.9)), '#203e2a'), paintGeo(nonIdx(at(new THREE.ConeGeometry(0.5, 1.2, 6), 0, 5.5)), '#f2f6ff')], false); return g; })();
  // Brøytestikke: trestang med oransje topp og refleks
  WG.pole = mergeGeometries([paintGeo(nonIdx(at(new THREE.CylinderGeometry(0.022, 0.03, 2.4, 5), 0, 1.2)), '#b08a52'), paintGeo(nonIdx(at(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 6), 0, 2.2)), '#ff5a14'), paintGeo(nonIdx(at(new THREE.CylinderGeometry(0.032, 0.032, 0.08, 6), 0, 1.92)), '#f0f4ff')], false);
  WG.snowman = (() => {
    const p = [], w = WC.snow;
    p.push(paintGeo(nonIdx(jitter(at(new THREE.SphereGeometry(0.55, 14, 10), 0, 0.48), 0.04, 3)), w), paintGeo(nonIdx(jitter(at(new THREE.SphereGeometry(0.4, 12, 9), 0, 1.25), 0.03, 4)), w), paintGeo(nonIdx(at(new THREE.SphereGeometry(0.29, 12, 9), 0, 1.82)), w));
    for (const [y, z] of [[1.9, -0.1], [1.9, 0.1]]) p.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(0.035, 6, 4), 0.27, y, z)), '#111111'));
    for (const y of [1.15, 1.3, 1.45]) p.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(0.04, 6, 4), 0.39, y, 0)), '#111111'));
    p.push(paintGeo(nonIdx(at(new THREE.ConeGeometry(0.045, 0.32, 8).rotateZ(-Math.PI / 2), 0.43, 1.82, 0)), '#ff7a1a'));
    p.push(paintGeo(nonIdx(segGeo([0, 1.35, 0.32], [0.1, 1.75, 0.85], 0.025, 4)), '#5a3a22'), paintGeo(nonIdx(segGeo([0, 1.35, -0.32], [0.15, 1.6, -0.88], 0.025, 4)), '#5a3a22'));
    const hat = nonIdx(new THREE.SphereGeometry(0.25, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2)); hat.scale(1, 1.2, 1); hat.translate(0, 1.95, 0); p.push(paintGeo(hat, '#c8102e'));
    p.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(0.08, 8, 6), 0, 2.27)), '#ffffff'), paintGeo(nonIdx(at(new THREE.TorusGeometry(0.27, 0.06, 6, 16).rotateX(Math.PI / 2), 0, 1.6)), '#c8102e'));
    return mergeGeometries(p, false);
  })();
  WG.bale = (() => { const g = nonIdx(DG.bale.clone()); return paintGeo(g, '#eef3f2'); })();
  WG.post = mergeGeometries([paintGeo(nonIdx(at(new THREE.BoxGeometry(0.1, 1.2, 0.1), 0, 0.6)), '#6b4a2e'), paintGeo(nonIdx(at(new THREE.BoxGeometry(0.16, 0.1, 0.16), 0, 1.24)), WC.snow)], false);
  WG.rail = (() => { const g = new THREE.BoxGeometry(1, 0.08, 0.05); g.translate(0.5, 0, 0); return paintGeo(nonIdx(g), '#7a5434'); })();
  WG.picket = mergeGeometries([paintGeo(nonIdx(at(new THREE.BoxGeometry(0.06, 0.9, 0.025), 0, 0.45)), '#f4f2ec'), paintGeo(nonIdx(at(new THREE.BoxGeometry(0.09, 0.06, 0.05), 0, 0.93)), WC.snow)], false);
  WG.lamp = mergeGeometries([paintGeo(nonIdx(at(new THREE.CylinderGeometry(0.06, 0.1, 3.8, 8), 0, 1.9)), '#1d2622'), paintGeo(nonIdx(at(new THREE.CylinderGeometry(0.16, 0.12, 0.12, 8), 0, 3.85)), '#1d2622'), paintGeo(nonIdx(at(new THREE.ConeGeometry(0.3, 0.3, 8), 0, 4.45)), '#1d2622'), paintGeo(nonIdx(at(new THREE.ConeGeometry(0.31, 0.12, 8), 0, 4.62)), WC.snow)], false);
  WG.lampHead = at(new THREE.CylinderGeometry(0.2, 0.15, 0.38, 8), 0, 4.1);
  WG.torch = mergeGeometries([paintGeo(nonIdx(at(new THREE.CylinderGeometry(0.035, 0.045, 1.4, 6), 0, 0.7)), '#4a3220'), paintGeo(nonIdx(at(new THREE.CylinderGeometry(0.07, 0.05, 0.22, 8), 0, 1.45)), '#2a2018')], false);
  WG.flame = at(new THREE.ConeGeometry(0.09, 0.32, 7), 0, 1.7);
  WG.bulb = new THREE.SphereGeometry(0.06, 6, 4);
  WG.cube = new THREE.BoxGeometry(1, 1, 1);
  WG.person = { stand: personGeo('stand'), sit: personGeo('sit') };
  WG.sled = mergeGeometries([paintGeo(nonIdx(at(new THREE.BoxGeometry(0.9, 0.06, 0.45), 0, 0.2)), '#b8402e'), ...[-0.2, 0.2].map(z => paintGeo(nonIdx(segGeo([-0.45, 0.06, z], [0.5, 0.06, z], 0.02, 4)), '#2b2b2b')), ...[-0.3, 0.3].map(x => paintGeo(nonIdx(at(new THREE.BoxGeometry(0.05, 0.14, 0.45), x, 0.12)), '#b8402e')), paintGeo(nonIdx(segGeo([0.5, 0.06, -0.2], [0.58, 0.2, 0], 0.02, 4)), '#2b2b2b'), paintGeo(nonIdx(segGeo([0.5, 0.06, 0.2], [0.58, 0.2, 0], 0.02, 4)), '#2b2b2b')], false);
  WG.reindeer = (() => {
    const b = [], body = '#7d6f63', dark = '#4a4038', light = '#e9e2d6';
    b.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(1, 12, 9).scale(0.62, 0.36, 0.3), 0, 1.0)), body));
    b.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(1, 8, 6).scale(0.2, 0.24, 0.25), -0.55, 1.02)), light));
    b.push(paintGeo(nonIdx(segGeo([0.45, 1.1, 0], [0.72, 1.45, 0], 0.13, 7)), light));
    b.push(paintGeo(nonIdx(at(new THREE.BoxGeometry(0.34, 0.17, 0.16), 0.84, 1.48)), body));
    for (const [x, z] of [[0.38, 0.14], [0.38, -0.14], [-0.38, 0.14], [-0.38, -0.14]]) b.push(paintGeo(nonIdx(segGeo([x, 0.9, z], [x + 0.03, 0.02, z], 0.045, 5)), dark));
    for (const z of [-1, 1]) { const A = [0.74, 1.56, 0.06 * z], B = [0.62, 2.05, 0.3 * z], Cq = [0.4, 2.3, 0.42 * z]; b.push(paintGeo(nonIdx(segGeo(A, B, 0.025, 4)), '#d8c8a8'), paintGeo(nonIdx(segGeo(B, Cq, 0.02, 4)), '#d8c8a8'), paintGeo(nonIdx(segGeo(B, [0.86, 2.18, 0.36 * z], 0.018, 4)), '#d8c8a8'), paintGeo(nonIdx(segGeo([0.68, 1.82, 0.17 * z], [0.92, 1.9, 0.2 * z], 0.016, 4)), '#d8c8a8')); }
    return mergeGeometries(b, false);
  })();
}
// Folk: tre instanserte deler med egne farger på jakke og lue
const JACKETS = ['#c8102e', '#1f6fe0', '#2a9d5c', '#ffb000', '#7b4dff', '#ff6a1a', '#12a4a4', '#e84a8a', '#2b3a67', '#f4f4f4'].map(c => new THREE.Color(c));
const HATS = ['#ffffff', '#c8102e', '#ffd23f', '#1f6fe0', '#2a9d5c', '#ff7aa8', '#202020'].map(c => new THREE.Color(c));
function crowd(list, pose, parent, cast = true) {
  if (!list.length) return null;
  const G = WG.person[pose], ms = ['J', 'H', 'F'].map(k => { const m = new THREE.InstancedMesh(G[k], WM.vc, list.length); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m; });
  const o = { list, ms, set(i, it) { _e.set(it.rx || 0, it.ry || 0, it.rz || 0, 'YXZ'); _q.setFromEuler(_e); _p.set(it.x, it.y, it.z); _s.setScalar(it.s || 1); _m4.compose(_p, _q, _s); for (const m of ms) m.setMatrixAt(i, _m4); }, commit() { for (const m of ms) m.instanceMatrix.needsUpdate = true; } };
  list.forEach((it, i) => { o.set(i, it); ms[0].setColorAt(i, it.j || JACKETS[i % JACKETS.length]); ms[1].setColorAt(i, it.h || HATS[(i * 3) % HATS.length]); ms[2].setColorAt(i, _white); });
  for (const m of ms) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  return o;
}

// ================= Bitene av vinterløypa =================
const UW_HI = (() => { const tr = []; for (let u = -5; u <= 5.001; u += 0.5) tr.push(+u.toFixed(2)); const sd = [5.25, 5.6, 6.0, 6.4, 6.8, 7.3, 7.8, 8.5, 9.3, 10.3, 11.5, 13, 15, 17.5, 20.5, 24, 28, 33, 39, 46, 54, 63, 73, 84, 96, 110]; return [...sd.slice().reverse().map(v => -v), ...tr, ...sd]; })();
const UW_LO = (() => { const tr = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]; const sd = [5.3, 5.8, 6.4, 7.2, 8.3, 10, 12.5, 16, 21, 27, 35, 45, 58, 75, 92, 110]; return [...sd.slice().reverse().map(v => -v), ...tr, ...sd]; })();
const inZ = (s, a, b) => s > a && s < b;
function wZone(s) { return WT.tagAt(s); }
// Tetthet av skog langs løypa
function wForest(s) {
  const t = WT.tagAt(s);
  return t === 'forest' || t === 'jumpup' ? 1 : t === 'birch' ? 0.85 : t === 'shore' || t === 'shore2' ? 0.75 : t === 'outrun' || t === 'climb' ? 0.6 : t === 'sled' || t === 'sled2' ? 0.35 : t === 'gorge' || t === 'wbridge' ? 0.5 : t === 'drift' ? 0.3 : t === 'lake' ? 0.6 : t === 'lodge' ? 0.25 : t === 'vidde' ? 0.05 : t === 'jump' ? 0.7 : t === 'ascent' ? 0.16 : t === 'moraine' ? 0.02 : t === 'glacier' || t === 'ridge' || t === 'storm' || t === 'peak' ? 0 : 0.12;
}
function wTreeOK(s, u, y) {
  const a = Math.abs(u);
  if (WT.lakeK(s) > 0.05 && a < WT.lakeW(s, Math.sign(u)) + 7) return false;
  if (s > WT.J0 - 34 && s < WT.J1 + 26 && a < 24) return false;
  if (WT.riverK(s) > 0.05 && Math.abs(u - WT.riverU(s)) < 7) return false;
  if (s < 195 && a < 30) return false;
  for (const b of WT.BRS) if (s > b.F && s < b.J && Math.abs(u - WT.off(b, s)) < 10.5) return false;
  if (s > WT.SLED - 10 && s < WT.SLED + 150 && u > 8 && u < 52) return false;
  if (s > WT.LODGE - 30 && a < 34 && Math.abs(u + 26) < 14 && s < WT.LODGE_END + 40) return false;
  if (s > WT.S_END - 40 && a < 40) return false;
  return true;
}
function buildChunkWin(ci) {
  const pb = C.brId(); C.setBranchId(0);
  try { return buildChunkWin0(ci); } finally { C.setBranchId(pb); }
}
function buildChunkWin0(ci) {
  initWinter();
  const s0 = ci * CH, Q = QUAL[save.set.q], hi = Q.hires, tex = !!Q.tex && !!TEX.size;
  const r = rng(ci * 7919 + 23), grp = new THREE.Group(), disp = [], pick = a => a[(r() * a.length) | 0];
  let UL = hi ? UW_HI : UW_LO; const ds = hi ? 0.5 : 1, ns = Math.round(CH / ds);
  { const ex = []; for (const b of WT.BRS) { if (s0 + CH < b.F || s0 > b.J) continue; let mn = 1e9, mx = -1e9; for (let s = s0; s <= s0 + CH; s += 2) { const o = WT.off(b, s); mn = Math.min(mn, o); mx = Math.max(mx, o); } if (Math.max(Math.abs(mn), Math.abs(mx)) < 5.5) continue; for (let u = mn - 9.5; u <= mx + 9.5; u += hi ? 0.7 : 1.3) if (Math.abs(u) > 5.4) ex.push(+u.toFixed(2)); }
    if (ex.length) UL = [...UL, ...ex].sort((a, b) => a - b).filter((v, i, A) => i === 0 || v - A[i - 1] > 0.24); }
  const nu = UL.length;
  const BGc = new Map(), bgAt = s => { const k = Math.round(s); if (!BGc.has(k)) BGc.set(k, C.bgH(k)); return BGc.get(k); };
  const hy = (s, u) => Math.abs(u) <= 5.0 && !(s > WT.BR0 - 1.5 && s < WT.BR1 + 1.5) ? C.groundVis(s, u) : WT.side(s, u, bgAt(s));
  const col = new THREE.Color(), tmp = new THREE.Color();
  // ---- Bakken ----
  {
    const N = (ns + 1) * nu, pos = new Float32Array(N * 3), cols = new Float32Array(N * 3), uvs = new Float32Array(N * 2), mix = new Float32Array(N * 3), idx = [];
    const lakeY = WT.LAKEY();
    let k = 0;
    for (let i = 0; i <= ns; i++) {
      const s = s0 + i * ds; C.center(s, _c); const h = C.heading(s), sn = Math.sin(h), cs = Math.cos(h);
      const hz = s > WT.GLA - 60 && s < WT.RID + 60 ? WT.zone(s) : null, rc = WT.line(s), vil = s < 185, lk = WT.lakeK(s), jmp = s > WT.J0 + 6 && s < WT.J1, rk = WT.riverK(s), ru = WT.riverU(s), bed = WT.riverBed(s);
      for (let j = 0; j < nu; j++, k++) {
        const u = UL[j], a = Math.abs(u), y = hy(s, u);
        pos[k * 3] = _c.x - sn * u; pos[k * 3 + 1] = y; pos[k * 3 + 2] = _c.z + cs * u;
        uvs[k * 2] = u / 2.5; uvs[k * 2 + 1] = s / 2.5;
        const n1 = C.noise(s * 0.21 + u * 0.37) * 0.5 + 0.5, n2 = C.noise(s * 0.9 + u * 1.3 + 40) * 0.5 + 0.5, n3 = C.noise(s * 0.045 + u * 0.06 + 9) * 0.5 + 0.5;
        let road = 0, ice = 0, rock = 0, rb = null;
        for (const b of WT.BRS) if (s > b.F && s < b.J) { const o = WT.off(b, s); if (Math.abs(o) > 5.5 && Math.abs(u - o) < 5.05) rb = u - o; }
        col.copy(WC.snow).lerp(WC.snowB, smooth(0.45, 0.9, n3) * 0.6).multiplyScalar(0.96 + n1 * 0.06);
        if (rb !== null) {
          const du = Math.abs(rb), rut = Math.exp(-((du - 0.95) ** 2) / 0.07) * (0.6 + 0.4 * n2), mid = Math.exp(-(du * du) / 0.12);
          col.copy(WC.road).lerp(WC.rut, rut * 0.7).lerp(WC.snow, mid * 0.35 + smooth(4.2, 5.05, du) * 0.55).multiplyScalar(0.95 + n1 * 0.08); road = 0.6 + rut * 0.4;
        } else if (a < 5.05 && !jmp) {
          // Veien: hardpakket snø med hjulspor, mer slaps i bygda
          const du = Math.abs(u - rc), rut = Math.exp(-((du - 0.95) ** 2) / 0.07) * (0.6 + 0.4 * n2), mid = Math.exp(-(du * du) / 0.12);
          col.copy(WC.road).lerp(WC.rut, rut * (vil ? 0.95 : 0.7)).lerp(WC.snow, mid * 0.35 + smooth(4.2, 5.05, a) * 0.55).multiplyScalar(0.95 + n1 * 0.08);
          if (vil) col.lerp(WC.slush, rut * 0.35 * n2);
          road = 0.6 + rut * 0.4;
          const iw = WT.ice(s, u); if (iw > 0.05) { col.lerp(lk > 0.3 ? WC.lake : WC.ice, iw * 0.85).lerp(WC.snow, rut * 0.2 * lk); ice = iw * (lk > 0.3 ? 0.75 : 1); road *= 1 - iw * 0.8; }
          const dw = C.snowAt(s, u); if (dw > 0.02) { col.lerp(WC.snow, dw); road *= 1 - dw; ice *= 1 - dw; }
          if (hz) { col.lerp(WC.ice, 0.32 * hz.G); ice = Math.max(ice, 0.3 * hz.G); }
          // Sprekk i breen: blå is nedover i dypet
          const dep = C.prof(s) - y; if (dep > 0.25) { col.copy(WC.iceD).lerp(WC.ice, smooth(1.6, 0.3, dep) * 0.5).multiplyScalar(0.55 + 0.45 * smooth(2, 0.3, dep)); road = 0; ice = 1; }
        } else if (jmp && a < 18) {
          // Hoppbakken: preparert snø, litt blank i tilløpet
          const inrun = s < WT.LIP; col.copy(WC.snow).lerp(WC.snowB, n2 * 0.3); if (inrun && a < 1.6) { col.lerp(WC.ice, 0.35); ice = 0.35; }
        } else if (a >= 5.05) {
          // Brøytekanten er litt grå mot veien
          if (a < 5.6 && !jmp && lk < 0.3) col.lerp(WC.snowB, (1 - smooth(5.05, 5.6, a)) * 0.6);
          if (lk > 0.05 && y < lakeY + 0.25) { const pat = smooth(0.5, 0.7, C.noise(s * 0.05 + u * 0.07 + 3) * 0.5 + 0.5 + 0.15 * (n2 - 0.5)); col.copy(WC.lake).lerp(WC.iceD, (1 - pat) * (0.35 + 0.4 * n3)).lerp(WC.snow, pat * 0.9); ice = (1 - pat) * 0.95; }
          if (rk > 0.05 && Math.abs(u - ru) < 4.4 && y < bed + 0.7) { const pat = smooth(0.35, 0.7, n2); col.copy(WC.ice).lerp(WC.snow, pat * 0.7); ice = (1 - pat) * 0.9; }
        }
        cols[k * 3] = col.r; cols[k * 3 + 1] = col.g; cols[k * 3 + 2] = col.b;
        mix[k * 3] = road; mix[k * 3 + 1] = ice; mix[k * 3 + 2] = rock;
      }
    }
    for (let i = 0; i < ns; i++) for (let j = 0; j < nu - 1; j++) { const a = i * nu + j, b = (i + 1) * nu + j; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const nb = new Uint8Array(N); for (let i = 0; i <= ns; i++) { const s = s0 + i * ds; for (const b of WT.BRS) if (s > b.F && s < b.J) { const o = WT.off(b, s); if (Math.abs(o) > 0.5) for (let j = 0; j < nu; j++) if (Math.abs(UL[j] - o) < 9) nb[i * nu + j] = 1; } }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    // Bratte skrenter blir bart berg, snø ligger igjen på hyllene
    const nr = g.attributes.normal;
    for (let q = 0; q < N; q++) {
      const aq = Math.abs(UL[q % nu]); if (aq < 8.4 || nb[q]) continue;
      const ny = nr.getY(q), rk2 = smooth(0.78, 0.6, ny + 0.05 * Math.sin(pos[q * 3] * 0.3 + pos[q * 3 + 2] * 0.2)) * smooth(8.4, 10, aq);
      if (rk2 > 0.01) { tmp.copy(WC.rock).lerp(WC.rockD, 0.5 + 0.5 * Math.sin(pos[q * 3 + 1] * 1.3)); col.setRGB(cols[q * 3], cols[q * 3 + 1], cols[q * 3 + 2]).lerp(tmp, rk2); cols[q * 3] = col.r; cols[q * 3 + 1] = col.g; cols[q * 3 + 2] = col.b; mix[q * 3 + 2] = rk2; mix[q * 3 + 1] *= 1 - rk2; }
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); g.setAttribute('aMix', new THREE.BufferAttribute(mix, 3));
    const m = new THREE.Mesh(g, winTerrainMat(tex)); m.receiveShadow = true; grp.add(m); disp.push(g);
  }
  const P3 = new V3(), place = (s, u, y) => { trackPos(s, u, y, P3); return { x: P3.x, y: P3.y, z: P3.z }; };
  const trees = [[], [], []], birches = [[], []], fars = [], rocks = [], poles = [], markers = [], posts = [], rails = [], bales = [], pickets = [], lamps = [], heads = [], torches = [], flames = [], glows = [], bulbs = [];
  const fz = wForest(s0 + CH / 2);
  // ---- Trær ----
  const nT = Math.round(44 * fz * Q.deco * (hi ? 1 : 0.7));
  for (let q = 0; q < nT; q++) {
    const s = s0 + r() * CH, sd = r() < 0.5 ? -1 : 1, u = sd * (8.2 + Math.pow(r(), 0.85) * 34), y = hy(s, u);
    if (!wTreeOK(s, u, y)) continue;
    const p = place(s, u, y - 0.15), sc = 0.7 + r() * 0.75, b = WT.tagAt(s) === 'birch' ? 0.7 : WT.tagAt(s) === 'vidde' ? 0.9 : 0.15;
    if (r() < b) birches[(r() * 2) | 0].push({ ...p, s: sc * (WT.tagAt(s) === 'vidde' ? 0.45 : 0.95), ry: r() * 6, rx: (r() - 0.5) * 0.08, rz: (r() - 0.5) * 0.08 });
    else trees[(r() * 3) | 0].push({ ...p, s: sc, sy: sc * (0.9 + r() * 0.3), ry: r() * 6, c: tmp.setScalar(0.82 + r() * 0.22).clone() });
  }
  const nF = Math.round(70 * fz * (hi ? 1 : 0.6));
  for (let q = 0; q < nF; q++) { const s = s0 + r() * CH, sd = r() < 0.5 ? -1 : 1, u = sd * (42 + r() * 66), y = hy(s, u); if (!wTreeOK(s, u, y)) continue; fars.push({ ...place(s, u, y - 0.2), s: 1 + r() * 0.9, ry: r() * 6, c: tmp.setScalar(0.75 + r() * 0.3).clone() }); }
  // ---- Steiner med snøhette ----
  const tg0 = WT.tagAt(s0), nR = Math.round((tg0 === 'vidde' || tg0 === 'gorge' ? 10 : tg0 === 'moraine' ? 22 : tg0 === 'ridge' || tg0 === 'storm' ? 14 : tg0 === 'peak' ? 8 : tg0 === 'ascent' ? 8 : 4) * Q.deco);
  for (let q = 0; q < nR; q++) { const s = s0 + r() * CH, u = (r() < 0.5 ? -1 : 1) * (8 + r() * 30), y = hy(s, u); if (!wTreeOK(s, u, y)) continue; rocks.push({ ...place(s, u, y - 0.15), s: 0.4 + r() * 1.1, sy: 0.4 + r() * 0.9, ry: r() * 6, rx: r() * 0.3 }); }
  // ---- Brøytestikker langs veien ----
  const noPole = s => s < 195 || inZ(s, WT.LK0 - 12, WT.LK1 + 12) || inZ(s, WT.J0 - 8, WT.J1 + 6) || inZ(s, WT.BR0 - 6, WT.BR1 + 6) || inZ(s, WT.LODGE - 70, WT.LODGE_END + 40) || s > WT.S_END - 30;
  for (let s = Math.ceil(s0 / 11) * 11; s < s0 + CH; s += 11) {
    const sd = (Math.round(s / 11) & 1) ? 1 : -1; if (noPole(s)) continue;
    const tgp = WT.tagAt(s), u = sd * (6.85 + 0.2 * C.noise(s * 0.3)), tall = tgp === 'vidde' || tgp === 'drift' ? 1.35 : s > WT.ASC ? 1.6 : 1;
    poles.push({ ...place(s, u, hy(s, u) - 0.35), s: 1, sy: tall, ry: r() * 6, rx: (r() - 0.5) * 0.1, rz: (r() - 0.5) * 0.1 });
  }
  for (const b of WT.BRS) for (let s = Math.ceil(s0 / 11) * 11; s < s0 + CH; s += 11) { if (s < b.F + 20 || s > b.J - 20) continue; const o = WT.off(b, s); if (Math.abs(o) < 9) continue; const sd = (Math.round(s / 11) & 1) ? 1 : -1, u = o + sd * 6.85; if (Math.abs(u) < 8) continue; poles.push({ ...place(s, u, hy(s, u) - 0.35), s: 1, ry: r() * 6, rx: (r() - 0.5) * 0.1, rz: (r() - 0.5) * 0.1 }); }
  // ---- Isveien: små graner som merker veien over vannet ----
  for (let s = Math.ceil(s0 / 13) * 13; s < s0 + CH; s += 13) if (inZ(s, WT.LK0 + 6, WT.LK1 - 6)) for (const sd of [-1, 1]) { const u = sd * 6.3; markers.push({ ...place(s + sd * 3, u, WT.LAKEY() - 0.05), s: 0.32 + r() * 0.08, ry: r() * 6, c: _white }); }
  // ---- Gården: gjerde med snø på stolpene, rundballer i plast ----
  if (s0 + CH > 190 && s0 < 335) {
    for (let s = Math.ceil(s0 / 3) * 3; s < s0 + CH; s += 3) if (s > 195 && s < 326) for (const sd of [-1, 1]) {
      const u = sd * 9.5, p0 = place(s, u, hy(s, u) - 0.1), p1 = place(s + 3, u, hy(s + 3, u) - 0.1);
      posts.push({ ...p0, s: 1, ry: -C.heading(s) });
      const dir = new V3(p1.x - p0.x, p1.y - p0.y, p1.z - p0.z), L = dir.length(); dir.multiplyScalar(1 / L); const qq = new THREE.Quaternion().setFromUnitVectors(XV, dir);
      for (const hh of [0.55, 0.95]) rails.push({ x: p0.x, y: p0.y + hh, z: p0.z, q: qq, s: 1, sx: L });
    }
    for (let q = 0; q < 5; q++) { const s = s0 + r() * CH, u = (r() < 0.5 ? -1 : 1) * (16 + r() * 30); if (s < 200 || s > 320) continue; bales.push({ ...place(s, u, hy(s, u) + 0.42), s: 1, ry: r() * 6 }); }
  }
  // ---- Bygda: lyktestolper, lysslynger over gata, hus og stakittgjerder ----
  if (s0 < 185) {
    for (let s = Math.ceil((s0 - 15) / 30) * 30 + 15; s < s0 + CH; s += 30) if (s > -70 && s < 180) for (const sd of [-1, 1]) {
      const u = sd * 6.9, y = hy(s, u) - 0.1, p = place(s, u, y); lamps.push({ ...p, s: 1, ry: 0 }); heads.push({ ...p, s: 1 });
      glows.push({ ...place(s, u, y + 4.1), c: GL_WARM, s: 2.2, k: 1 });
    }
    for (let s = Math.ceil((s0 + 5) / 25) * 25 - 5; s < s0 + CH; s += 25) if (s > -60 && s < 176) {
      const A = place(s, -7.6, hy(s, -7.6) + 5.6), B = place(s, 7.6, hy(s, 7.6) + 5.6), n = 26, BC = [new THREE.Color('#ff3b30'), new THREE.Color('#ffd23f'), new THREE.Color('#34c759'), new THREE.Color('#0a84ff'), new THREE.Color('#ffffff')];
      for (const sd of [-1, 1]) lamps.push({ ...place(s, sd * 7.6, hy(s, sd * 7.6) - 0.1), s: 1, sy: 1.35, ry: 0 });
      for (let q = 1; q < n; q++) { const t = q / n, x = A.x + (B.x - A.x) * t, z = A.z + (B.z - A.z) * t, yy = A.y + (B.y - A.y) * t - 1.1 * Math.sin(t * Math.PI); const c = BC[q % BC.length]; bulbs.push({ x, y: yy, z, s: 1, c }); if (q % 2 === 0) glows.push({ x, y: yy, z, c, s: 0.55, k: 0.9 }); }
    }
    for (let s = Math.ceil(s0 / 0.5) * 0.5; s < s0 + CH; s += 0.45) if (s > -50 && s < 172 && (Math.floor((s + 500) / 22) % 2 === 0)) for (const sd of [-1, 1]) pickets.push({ ...place(s, sd * 10.5, hy(s, sd * 10.5) - 0.05), s: 1, ry: -C.heading(s) + Math.PI / 2 });
    // Hus langs gata
    if (r() < 0.9) for (const sd of [-1, 1]) {
      const s = s0 + 6 + r() * (CH - 12), u = sd * (15 + r() * 5); if (s < -60 || s > 172 || (sd < 0 && s > 95 && s < 150) || (sd > 0 && s > 45 && s < 75)) continue;
      const kind = pick(['white', 'yellow', 'cottage', 'cabin', 'white', 'cottage']), b = winterHouse(kind);
      seatTrack(b, s, u, sd > 0 ? Math.PI : 0, hy); grp.add(b);
      if (b.userData.glow) for (const gp of b.userData.glow) { const v = gp.clone().applyMatrix4(b.updateMatrixWorld(true) || b.matrixWorld); glows.push({ x: v.x, y: v.y, z: v.z, c: GL_WARM, s: 1.1, k: 0.6 }); }
    }
  }
  // ---- Fakler mot fjellstua ----
  for (let s = Math.ceil(s0 / 9) * 9; s < s0 + CH; s += 9) if ((s > WT.LODGE - 110 && s < WT.LODGE_END + 30) || (s > WT.S_END - 60 && s < WT.S_END + 20)) for (const sd of [-1, 1]) {
    const u = sd * 6.4, y = hy(s, u) - 0.2, p = place(s, u, y); torches.push({ ...p, s: 1, ry: 0 }); flames.push({ ...p, s: 1 }); glows.push({ ...place(s, u, y + 1.72), c: GL_FIRE, s: 1.6, k: 1.2, f: 1 + r() * 9 });
  }
  // ---- Hinder: snømenn, hoppkanter av snø, isskruger ----
  const k0 = Math.floor(s0 / C.SEG) - 1, snowmen = [], seracs = [];
  for (let kk = k0; kk <= k0 + 2; kk++) for (const f of C.featList(kk)) {
    if (f.s0 < s0 || f.s0 >= s0 + CH) continue;
    if (f.type === 'boulder') { rocks.push({ ...place(f.s0, f.u, C.prof(f.s0) - 0.08), sx: f.W * 0.52, sy: f.H * 1.3, sz: f.L * 0.55, ry: -C.heading(f.s0) + Math.PI / 2, rx: 0 }); continue; }
    if (f.type === 'crev') {
      // Isflak langs kantene og to røde stikker som varsler om sprekken
      for (let q = 0; q < 10; q++) { const uu = f.u + (r() - 0.5) * f.W, ss = f.s0 + (r() < 0.5 ? -0.2 : f.L + 0.3) + (r() - 0.5) * 0.4; seracs.push({ ...place(ss, uu, C.groundVis(ss, uu) - 0.05), s: 0.2 + r() * 0.25, sy: 0.15 + r() * 0.2, ry: r() * 6, rx: r() * 0.5, rz: r() * 0.5 }); }
      for (const e of [-1, 1]) { const uu = f.u + e * (f.W / 2 + 0.35); if (Math.abs(uu) < 7.5) poles.push({ ...place(f.s0 - 4, uu, hy(f.s0 - 4, uu) - 0.3), s: 1, sy: 1.3, ry: 0, rx: 0, rz: e * 0.08 }); }
      continue;
    }
    if (f.type === 'snowman') { const m = new THREE.Mesh(WG.snowman, WM.vc); trackPos(f.s0, f.u, C.prof(f.s0) - 0.05, m.position); m.rotation.y = -C.heading(f.s0) + Math.PI + (r() - 0.5) * 0.6; m.castShadow = true; m.receiveShadow = true; grp.add(m); snowmen.push({ k: f.k, s: f.s0, u: f.u, m }); if (WIN.hit && WIN.hit.has(f.k)) m.visible = false; }
    else if (f.type === 'ramp') buildSnowRamp(f, grp, disp);
    else if (f.type === 'whoops' && f.ridge) { for (let q = 0; q < 12; q++) { const uu = (r() - 0.5) * 13, ss = f.s0 + f.L / 2 + (r() - 0.5) * 1.2; const b = new THREE.Mesh(WG.cube, WM.blueice); const sc = 0.3 + r() * 0.5; trackPos(ss, uu, C.groundVis(ss, uu) + sc * 0.15, b.position); b.scale.set(sc * 1.4, sc * 0.6, sc); b.rotation.set(r() * 0.6, r() * 6, r() * 0.6); b.castShadow = true; grp.add(b); } }
  }
  // Breen: store blå isblokker (seracer) ute på sidene
  if (WT.tagAt(s0 + CH / 2) === 'glacier') for (let q = 0; q < Math.round(9 * Q.deco); q++) { const s = s0 + r() * CH, u = (r() < 0.5 ? -1 : 1) * (13 + r() * 42), y = hy(s, u); seracs.push({ ...place(s, u, y - 0.4), sx: 1.6 + r() * 2.6, sy: 1.2 + r() * 3.2, sz: 1.5 + r() * 2.2, ry: r() * 6, rx: (r() - 0.5) * 0.35, rz: (r() - 0.5) * 0.35 }); }
  for (const im of [inst(WG.spruce[0], WM.tree, trees[0], true), inst(WG.spruce[1], WM.tree, trees[1], true), inst(WG.spruce[2], WM.tree, trees[2], true), inst(WG.birch[0], WM.tree, birches[0], true), inst(WG.birch[1], WM.tree, birches[1], true),
    inst(WG.far, WM.tree, fars, false), inst(WG.rock, WM.vcf, rocks, true), inst(WG.cube, WM.blueice, seracs, true), inst(WG.pole, WM.vc, poles, true), inst(WG.spruceS, WM.tree, markers, true), inst(WG.post, WM.vc, posts, true), inst(WG.rail, WM.vc, rails, true), inst(WG.bale, WM.vc, bales, true),
    inst(WG.picket, WM.vc, pickets, true), inst(WG.lamp, WM.vc, lamps, true), inst(WG.lampHead, WM.lampOn, heads, false), inst(WG.torch, WM.vc, torches, true), inst(WG.flame, WM.flame, flames, false), inst(WG.bulb, WM.bulb, bulbs, false)]) {
    if (im) { grp.add(im); disp.push({ dispose: () => im.dispose() }); }
  }
  const gp = glowPoints(glows); if (gp) { grp.add(gp); disp.push(gp.geometry); }
  if (s0 <= C.STARTX + 16 && C.STARTX + 16 < s0 + CH) buildGate(C.STARTX + 16, 'START', true, grp, disp);
  const cc = trackPos(s0 + CH / 2, 0, C.prof(s0 + CH / 2), new V3());
  return { grp, disp, lod: null, vegFn: null, cx: cc.x, cz: cc.z, snowmen };
}
// Hoppkant laget av snø (barna har bygget den)
function buildSnowRamp(R, grp, disp) {
  const pos = [], col = [], Pq = (s, u, y) => trackPos(s, u, y, new V3()), top = d => R.H * Math.pow(d / R.L, 1.6), n = 12, ext = 1.2;
  const put = (vs, cl) => { for (const v of vs) { pos.push(v.x, v.y, v.z); col.push(cl.r, cl.g, cl.b); } }, quad = (a, b, c, d, cl) => put([a, b, c, a, c, d], cl);
  const sA = WC.snow, sB = WC.snowS;
  for (let i = 0; i < n; i++) {
    const d0 = R.L * i / n, d1 = R.L * (i + 1) / n, s0 = R.s0 + d0, s1 = R.s0 + d1, y0 = C.prof(s0), y1 = C.prof(s1), uL = R.u - R.W / 2, uR = R.u + R.W / 2;
    const a = Pq(s0, uL, y0 + top(d0)), b = Pq(s0, uR, y0 + top(d0)), c = Pq(s1, uR, y1 + top(d1)), d = Pq(s1, uL, y1 + top(d1));
    quad(a, b, c, d, i === n - 1 ? WC.ice : sA);
    quad(Pq(s0, uL - ext * top(d0) / R.H, y0 - 0.05), a, d, Pq(s1, uL - ext * top(d1) / R.H, y1 - 0.05), sB);
    quad(b, Pq(s0, uR + ext * top(d0) / R.H, y0 - 0.05), Pq(s1, uR + ext * top(d1) / R.H, y1 - 0.05), c, sB);
  }
  const sL = R.s0 + R.L, sG = sL + 0.9, uL = R.u - R.W / 2, uR = R.u + R.W / 2, yl = C.prof(sL) + R.H, yg = C.prof(sG) - 0.03;
  quad(Pq(sL, uL, yl), Pq(sL, uR, yl), Pq(sG, uR, yg), Pq(sG, uL, yg), sB);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, WM.vc); m.castShadow = true; m.receiveShadow = true; grp.add(m); disp.push(g);
}
// Hus med tykk snø på taket, istapper, lys i vinduene og adventsstake
const WHOUSE = {};
function winterHouse(kind) {
  if (!WHOUSE[kind]) {
    const src = kind === 'white' || kind === 'yellow' ? FARM.house[kind] : FARM[kind] || FARM.cottage, g = src.clone(true);
    g.traverse(o => { if (o.isMesh && o.material === FARM.m.win) o.material = WM.win; });
    const D = { white: [6.4, 5.2, 0.55 + 4.6, 2.5, 0.45], yellow: [6.4, 5.2, 0.55 + 4.6, 2.5, 0.45], cottage: [6.0, 4.4, 0.5 + 2.9, 2.0, 0.4], cabin: [5.4, 4.2, 0.4 + 2.5, 1.35, 0.45], barn: [7.5, 9, 0.6 + 3.6, 3.7, 0.35] }[kind] || [6, 4.4, 3.4, 2, 0.4];
    const [W, Dp, y0, rise, over] = D, th = 0.32;
    const sh = new THREE.Shape(); sh.moveTo(-W / 2 - over - 0.05, -0.02); sh.lineTo(0, rise + 0.08); sh.lineTo(W / 2 + over + 0.05, -0.02); sh.lineTo(W / 2 + over - 0.1, th * 0.4); sh.lineTo(0, rise + th + 0.05); sh.lineTo(-W / 2 - over + 0.1, th * 0.4); sh.closePath();
    const cg = new THREE.ExtrudeGeometry(sh, { depth: Dp + over * 2 + 0.1, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }); cg.translate(0, y0 + 0.02, -Dp / 2 - over - 0.05);
    const cap = new THREE.Mesh(cg, WM.cap); cap.castShadow = true; cap.receiveShadow = true; g.add(cap);
    // Istapper langs takskjegget
    const ic = [], rr = rng(W * 100);
    for (const sd of [-1, 1]) for (let z = -Dp / 2 - over + 0.2; z < Dp / 2 + over - 0.1; z += 0.22 + rr() * 0.2) { const L = 0.12 + rr() * rr() * 0.6, c = new THREE.ConeGeometry(0.035 + rr() * 0.02, L, 5); c.rotateX(Math.PI); c.translate(sd * (W / 2 + over - 0.05), y0 - 0.06 - L / 2, z); ic.push(c); }
    const icm = new THREE.Mesh(merge(ic), WM.icicle); g.add(icm);
    // Adventsstake i vinduet og en julestjerne
    const glow = [];
    if (kind !== 'barn') {
      const stake = new THREE.Group(), zF = kind === 'cabin' ? 4.2 / 2 + 0.09 : Dp / 2 + 0.1, xw = kind === 'white' || kind === 'yellow' ? -1.9 : kind === 'cabin' ? -1.3 : -1.8, yw = kind === 'white' || kind === 'yellow' ? 0.55 + 1.65 : kind === 'cabin' ? 1.85 : 2.0;
      const arc = new THREE.TorusGeometry(0.32, 0.03, 5, 16, Math.PI); arc.translate(0, -0.18, 0); stake.add(new THREE.Mesh(arc, WM.woodD));
      for (let q = 0; q < 7; q++) { const t = (q / 6) * Math.PI, b = new THREE.Mesh(WG.bulb, WM.lampOn); b.position.set(Math.cos(t) * 0.3, Math.sin(t) * 0.3 - 0.18 + 0.05, 0); b.scale.setScalar(0.7); stake.add(b); }
      stake.position.set(xw, yw, zF); g.add(stake); glow.push(new V3(xw, yw, zF + 0.2));
      const st = starMesh(0.28); st.position.set(-xw, yw + 0.2, zF + 0.02); g.add(st); glow.push(new V3(-xw, yw + 0.2, zF + 0.25));
    }
    g.userData.glow = glow;
    WHOUSE[kind] = g;
  }
  const c = WHOUSE[kind].clone(true); c.userData.glow = WHOUSE[kind].userData.glow; return c;
}
function starMesh(R) {
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? R * 0.45 : R; if (i) sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: R * 0.25, bevelEnabled: true, bevelSize: R * 0.06, bevelThickness: R * 0.06, bevelSegments: 1 }); g.translate(0, 0, -R * 0.12);
  return new THREE.Mesh(g, WM.star);
}

// ================= Faste ting langs vinterløypa (bygges én gang) =================
const wY = (s, u) => Math.abs(u) <= 5.0 ? C.groundVis(s, u) : WT.side(s, u, C.bgH(s));
const wP = (s, u, dy = 0) => trackPos(s, u, wY(s, u) + dy, new V3());
function wAdd(obj, s, u, dy = 0, ry = 0) { wP(s, u, dy).toArray().forEach((v, i) => obj.position.setComponent(i, v)); obj.rotation.y = -C.heading(s) + ry; WIN.grp.add(obj); return obj; }
function wShadow(o) { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }
function textTex(lines, w, h, bg, fg, font) { return canvasTex(w, h, (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, i) => { x.font = l.f || font; x.fillStyle = l.c || fg; x.fillText(l.t, W / 2, H * (i + 0.5) / lines.length + (l.dy || 0)); }); }); }
function clearWinWorld() {
  WIN.grp.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); });
  while (WIN.grp.children.length) WIN.grp.remove(WIN.grp.children[0]);
  WIN.upd = []; WIN.board = null; WIN.fw = null; WIN.snow = null; WIN.herd = null; WIN.crowd = null;
}
function buildWinWorld() {
  clearWinWorld();
  if (save.track !== 'winter') { WIN.grp.visible = false; WIN.built = false; W_AUR.value.set(0, 0, 0, 0); return; }
  initWinter(); WIN.grp.visible = true; WIN.built = true; WIN.hit = WIN.hit || new Set();
  WIN.jump.rec = (save.jump && save.jump[vtype]) || 0;
  wVillage(); wSledHill(); wLake(); wSkiJump(); wGorge(); wVidde(); wLodge(); wPeak(); wForkSigns(); wSnowfall(); wFireworks();
}
// ---------- Bygda: kirke, juletre og folk ----------
function wVillage() {
  const M = FARM.m;
  // Hvit trekirke med tårn og spir
  {
    const g = new THREE.Group(), W = 7.5, D = 15, H = 5.4;
    g.add(mk(at(boxUV(W + 0.3, 0.6, D + 0.3), 0, 0.3), M.stone));
    g.add(mk(at(boxUV(W, H, D), 0, 0.6 + H / 2), M.white));
    const rf = gableRoof(W, D, 3.4, 0.5, 0.25, [M.trim, M.roof]); rf.position.y = 0.6 + H; g.add(rf);
    const sh = new THREE.Shape(); sh.moveTo(-W / 2 - 0.55, -0.02); sh.lineTo(0, 3.48); sh.lineTo(W / 2 + 0.55, -0.02); sh.lineTo(W / 2 + 0.45, 0.14); sh.lineTo(0, 3.75); sh.lineTo(-W / 2 - 0.45, 0.14); sh.closePath();
    const cg = new THREE.ExtrudeGeometry(sh, { depth: D + 1.1, bevelEnabled: false }); cg.translate(0, 0.6 + H + 0.03, -D / 2 - 0.55); g.add(mk(cg, WM.cap));
    const gable = new THREE.Shape(); gable.moveTo(-W / 2, 0); gable.lineTo(0, 3.3); gable.lineTo(W / 2, 0); gable.closePath();
    const gg = new THREE.ExtrudeGeometry(gable, { depth: 0.05, bevelEnabled: false }); gg.translate(0, 0.6 + H, D / 2); g.add(mk(gg, M.white));
    const T = 3.6, TH = 10.5; g.add(mk(at(boxUV(T, TH, T), 0, 0.6 + TH / 2, -D / 2 - T / 2 + 0.2), M.white));
    const sp = new THREE.ConeGeometry(T * 0.78, 8.5, 8); sp.rotateY(Math.PI / 8); g.add(mk(at(sp, 0, 0.6 + TH + 4.25, -D / 2 - T / 2 + 0.2), M.roof));
    const sc = new THREE.ConeGeometry(T * 0.8, 2.2, 8); sc.rotateY(Math.PI / 8); g.add(mk(at(sc, 0, 0.6 + TH + 1.0, -D / 2 - T / 2 + 0.2), WM.cap));
    g.add(mk(at(new THREE.BoxGeometry(0.12, 1.3, 0.12), 0, 0.6 + TH + 9.1, -D / 2 - T / 2 + 0.2), MAT.gold), mk(at(new THREE.BoxGeometry(0.7, 0.12, 0.12), 0, 0.6 + TH + 9.3, -D / 2 - T / 2 + 0.2), MAT.gold));
    for (const sd of [-1, 1]) for (let z = -D / 2 + 2.5; z < D / 2 - 1; z += 3.2) addWin(g, sd * (W / 2 + 0.04), 0.6 + 2.6, z, 0.9, 2.1, sd * Math.PI / 2);
    addWin(g, 0, 0.6 + 6.5, -D / 2 - T + 0.15, 0.8, 1.2, Math.PI); g.add(mk(at(new THREE.BoxGeometry(1.4, 2.6, 0.1), 0, 0.6 + 1.3, D / 2 + 0.05), M.door));
    g.traverse(o => { if (o.isMesh && o.material === FARM.m.win) o.material = WM.win; });
    g.userData.fp = [W, D + 3.6, 0, -1.8]; wShadow(g); seatTrack(g, 122, -34, Math.PI / 2, wY); WIN.grp.add(g);
    const gl = []; for (const sd of [-1, 1]) for (let z = -D / 2 + 2.5; z < D / 2 - 1; z += 3.2) { const v = new V3(sd * (W / 2 + 0.6), 3.2, z).applyMatrix4(g.updateMatrixWorld(true) || g.matrixWorld); gl.push({ x: v.x, y: v.y, z: v.z, c: GL_WARM, s: 2.4, k: 0.55 }); }
    const gp = glowPoints(gl); if (gp) WIN.grp.add(gp);
    WIN.church = g.position.clone();
  }
  // Juletreet på torget med lys og stjerne i toppen
  {
    const g = new THREE.Group(), r = rng(11), H = 11, bulbs = [], gl = [];
    const tree = new THREE.Mesh(snowSpruceGeo(21, 8, H, 3.2), WM.tree); tree.castShadow = true; g.add(tree);
    const BC = ['#ff3b30', '#ffd23f', '#ffffff', '#ffb000', '#ff6ad5', '#40c4ff'].map(c => new THREE.Color(c));
    for (let i = 0; i < 170; i++) { const t = i / 170, y = 0.9 + t * H * 0.9, rad = 3.2 * (1 - t * 0.85) * 0.9 + 0.1, a = t * 34 + r() * 0.3; const c = BC[i % BC.length]; bulbs.push({ x: Math.cos(a) * rad, y, z: Math.sin(a) * rad, c }); }
    const im = new THREE.InstancedMesh(WG.bulb, WM.bulb, bulbs.length); bulbs.forEach((b, i) => { _m4.makeTranslation(b.x, b.y, b.z); _m4.scale(_s.setScalar(1.3)); im.setMatrixAt(i, _m4); im.setColorAt(i, b.c); }); g.add(im);
    const st = starMesh(0.75); st.position.y = H * 0.9 + 1.6; g.add(st); WIN.treeStar = st;
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(WG.cube, std({ color: ['#c8102e', '#1f6fe0', '#ffd23f', '#2a9d5c', '#7b4dff', '#ffffff'][i], roughness: 0.6 })); const sz = 0.5 + r() * 0.4; b.scale.set(sz, sz * 0.8, sz); b.position.set(Math.cos(i * 1.1) * 2.4, sz * 0.4, Math.sin(i * 1.1) * 2.4); b.rotation.y = r() * 6; b.castShadow = true; g.add(b); }
    wAdd(g, 60, 17.5, -0.1);
    g.updateMatrixWorld(true); for (const b of bulbs) if (r() < 0.5) { const v = new V3(b.x, b.y, b.z).applyMatrix4(g.matrixWorld); gl.push({ x: v.x, y: v.y, z: v.z, c: b.c, s: 0.7, k: 0.9 }); }
    const sv = st.position.clone().applyMatrix4(g.matrixWorld); gl.push({ x: sv.x, y: sv.y, z: sv.z, c: new THREE.Color('#ffd36a'), s: 6, k: 1.3 });
    const gp = glowPoints(gl); if (gp) WIN.grp.add(gp);
    WIN.upd.push((dt, t) => { st.rotation.y = t * 0.6; });
  }
  // Folk på torget, barn som bygger snømann og sparker
  {
    const r = rng(5), list = [];
    for (let i = 0; i < 12; i++) { const s = 46 + r() * 30, u = 10 + r() * 12, p = wP(s, u); list.push({ x: p.x, y: p.y - 0.05, z: p.z, ry: r() * 6, s: i < 4 ? 0.62 : 0.95 + r() * 0.1, b: r() * 6 }); }
    for (let i = 0; i < 6; i++) { const s = 100 + r() * 60, u = -(9 + r() * 4), p = wP(s, u); list.push({ x: p.x, y: p.y - 0.05, z: p.z, ry: -C.heading(s) + (r() < 0.5 ? 0 : Math.PI), s: 0.95, b: r() * 6, walk: { s, u, v: (r() < 0.5 ? 1 : -1) * (0.8 + r() * 0.4) } }); }
    const cr = crowd(list, 'stand', WIN.grp);
    WIN.upd.push((dt, t) => { list.forEach((it, i) => { if (it.walk) { it.walk.s += it.walk.v * dt; if (it.walk.s > 172 || it.walk.s < 90) it.walk.v *= -1; const p = wP(it.walk.s, it.walk.u); it.x = p.x; it.z = p.z; it.y = p.y - 0.05 + Math.abs(Math.sin(t * 5 + it.b)) * 0.04; it.ry = -C.heading(it.walk.s) + (it.walk.v > 0 ? 0 : Math.PI); } else { it.rz = Math.sin(t * 1.3 + it.b) * 0.04; } cr.set(i, it); }); cr.commit(); });
    const sm = new THREE.Mesh(WG.snowman, WM.vc); sm.castShadow = true; wAdd(sm, 40, 14, -0.05, Math.PI);
    const sm2 = new THREE.Mesh(WG.snowman, WM.vc); sm2.castShadow = true; sm2.scale.setScalar(0.8); wAdd(sm2, 145, -12.5, -0.05, 0.4);
    // Spark (sparkstøtting)
    const kick = mergeGeometries([...[-0.22, 0.22].map(z => paintGeo(nonIdx(segGeo([-1.3, 0.05, z], [0.6, 0.05, z], 0.02, 4)), '#30353a')), ...[-0.22, 0.22].map(z => paintGeo(nonIdx(segGeo([-0.6, 0.05, z], [-0.5, 1.1, z * 0.9], 0.02, 4)), '#30353a')), paintGeo(nonIdx(segGeo([-0.5, 1.1, -0.22], [-0.5, 1.1, 0.22], 0.02, 4)), '#30353a'),
      paintGeo(nonIdx(at(new THREE.BoxGeometry(0.45, 0.05, 0.45), 0.1, 0.55)), '#b8402e'), paintGeo(nonIdx(at(new THREE.BoxGeometry(0.05, 0.4, 0.45), -0.12, 0.75)), '#b8402e'), ...[-0.2, 0.2].map(z => paintGeo(nonIdx(segGeo([0.3, 0.05, z], [0.3, 0.55, z], 0.018, 4)), '#30353a'))], false);
    for (const [s, u, ry] of [[30, -9.5, 0.3], [88, 11, 2.2], [160, 12, 1.2]]) { const k = new THREE.Mesh(kick, WM.vc); k.castShadow = true; wAdd(k, s, u, -0.03, ry); }
  }
}
// ---------- Akebakken: barn som aker ned, går opp igjen ----------
function wSledHill() {
  const r = rng(17), list = [], sleds = [], lanes = [];
  for (let i = 0; i < 5; i++) lanes.push({ s: WT.SLED + 30 + i * 24 + r() * 6, ph: r(), top: 40 + r() * 6, bot: 11 + r() * 2, kid: list.length });
  for (const L of lanes) { list.push({ x: 0, y: 0, z: 0, s: 0.62, j: JACKETS[(L.kid * 3 + 1) % JACKETS.length] }); }
  const parents = [];
  for (let i = 0; i < 5; i++) { const s = WT.SLED + 40 + r() * 100, u = 46 + r() * 5, p = wP(s, u); parents.push({ x: p.x, y: p.y - 0.05, z: p.z, ry: -C.heading(s) - Math.PI / 2, s: 0.97 }); }
  const kids = crowd(list, 'sit', WIN.grp), kidsW = crowd(list.map(() => ({ x: 0, y: -50, z: 0, s: 0.62 })), 'stand', WIN.grp); crowd(parents, 'stand', WIN.grp);
  const sm = new THREE.InstancedMesh(WG.sled, WM.vc, lanes.length); sm.castShadow = true; sm.frustumCulled = false; WIN.grp.add(sm);
  const T = new V3(), T2 = new V3();
  WIN.upd.push((dt, t) => {
    lanes.forEach((L, i) => {
      const cyc = 16, ph = ((t / cyc + L.ph) % 1), down = ph < 0.28, k = down ? Math.pow(ph / 0.28, 1.7) : 1 - (ph - 0.28) / 0.72;
      const u = L.top + (L.bot - L.top) * (down ? k : 1 - k), uu = Math.max(L.bot, u), p = wP(L.s, uu), p2 = wP(L.s, uu - 1);
      const slope = Math.atan2(p.y - p2.y, 1), face = -C.heading(L.s) - Math.PI / 2;
      if (down) { kids.set(i, { x: p.x, y: p.y + 0.2, z: p.z, ry: face, rz: -slope * 0.9, s: 0.62 }); kidsW.set(i, { x: 0, y: -60, z: 0, s: 0.01 }); }
      else { kidsW.set(i, { x: p.x, y: p.y - 0.05 + Math.abs(Math.sin(t * 6 + i)) * 0.04, z: p.z, ry: face + Math.PI, s: 0.62 }); kids.set(i, { x: 0, y: -60, z: 0, s: 0.01 }); }
      const ps = down ? p : wP(L.s, uu - 1.1); _e.set(0, face + (down ? 0 : Math.PI), down ? -slope : -slope * 0.6, 'YXZ'); _q.setFromEuler(_e); _p.set(ps.x, ps.y + 0.02, ps.z); _s.setScalar(1); _m4.compose(_p, _q, _s); sm.setMatrixAt(i, _m4);
    });
    kids.commit(); kidsW.commit(); sm.instanceMatrix.needsUpdate = true;
  });
}
// ---------- Vannet: isfiske, skøytebane og bål ----------
function wLake() {
  const r = rng(29), LY = WT.LAKEY();
  // Isfiskere med telt, pulk og snøscooter
  {
    const s0 = 1195, uc = -Math.min(Math.max(WT.lakeW(s0, -1) - 14, 14), 30), fish = [];
    for (let i = 0; i < 4; i++) { const s = s0 + i * 7 + r() * 3, u = uc + (r() - 0.5) * 8, p = trackPos(s, u, LY, new V3()); fish.push({ x: p.x, y: LY + 0.28, z: p.z, ry: r() * 6, s: 1, b: r() * 6 });
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.22, 14), WM.water); hole.rotation.x = -Math.PI / 2; hole.position.set(p.x + Math.cos(fish[i].ry) * 0.75, LY + 0.015, p.z - Math.sin(fish[i].ry) * 0.75); WIN.grp.add(hole);
      const box = new THREE.Mesh(WG.cube, std({ color: ['#2f6fb0', '#d43a2a', '#e8e2d0', '#3a8a4a'][i], roughness: 0.6 })); box.scale.set(0.45, 0.42, 0.35); box.position.set(p.x, LY + 0.21, p.z); box.castShadow = true; WIN.grp.add(box);
      const rod = new THREE.Mesh(segGeo([0, 0, 0], [0.55, 0.25, 0], 0.012, 4), WM.iron); rod.position.set(p.x, LY + 0.55, p.z); rod.rotation.y = fish[i].ry; WIN.grp.add(rod); }
    crowd(fish, 'sit', WIN.grp);
    const tent = new THREE.Mesh(new THREE.SphereGeometry(1.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), WM.tent); tent.scale.set(1, 0.85, 1); tent.castShadow = true; const tp = trackPos(s0 - 8, uc + 3, LY, new V3()); tent.position.copy(tp); WIN.grp.add(tent);
    const pulk = new THREE.Mesh(WG.sled, WM.vc); pulk.scale.set(1.8, 1.4, 1.4); const pp = trackPos(s0 + 26, uc - 2, LY, new V3()); pulk.position.copy(pp); pulk.rotation.y = 1; WIN.grp.add(pulk);
    WIN.grp.add(snowmobile(trackPos(s0 + 14, uc + 7, LY, new V3()), 2.4));
  }
  // Skøytebane med folk som går på skøyter rundt og rundt
  {
    const s0 = 1352, uc = -Math.min(Math.max(WT.lakeW(s0, -1) - 15, 14), 34), L = 34, W = 18, h = C.heading(s0), cx = trackPos(s0, uc, LY, new V3());
    const rk = new THREE.Mesh(new THREE.PlaneGeometry(L, W), WM.darkice); rk.rotation.set(-Math.PI / 2, 0, -h); rk.position.set(cx.x, LY + 0.02, cx.z); rk.receiveShadow = true; WIN.grp.add(rk);
    const bank = []; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, x = Math.cos(a) * (L / 2 + 0.6), z = Math.sin(a) * (W / 2 + 0.6), ex = Math.max(Math.abs(Math.cos(a)) * L / 2, Math.abs(Math.sin(a)) * W / 2) / Math.hypot(Math.cos(a) * L / 2, Math.sin(a) * W / 2); bank.push({ x: x * ex, z: z * ex }); }
    const bg = bank.map(b => at(new THREE.SphereGeometry(0.9, 8, 6).scale(1.3, 0.5, 1), b.x, 0, b.z)); const bm = new THREE.Mesh(merge(bg), WM.cap); bm.position.set(cx.x, LY, cx.z); bm.rotation.y = -h; bm.receiveShadow = true; WIN.grp.add(bm);
    const sk = []; for (let i = 0; i < 7; i++) sk.push({ x: 0, y: LY, z: 0, s: i < 2 ? 0.65 : 1, ph: i / 7 + r() * 0.05, rr: 0.78 + r() * 0.18, sp: 0.06 + r() * 0.02, b: r() * 6 });
    const cr = crowd(sk, 'stand', WIN.grp);
    const ca = Math.cos(-h), sa = Math.sin(-h);
    WIN.upd.push((dt, t) => { sk.forEach((it, i) => { const a = (t * it.sp + it.ph) * Math.PI * 2, lx = Math.cos(a) * (L / 2 - 4) * it.rr, lz = Math.sin(a) * (W / 2 - 3) * it.rr; it.x = cx.x + lx * ca + lz * sa; it.z = cx.z - lx * sa + lz * ca; it.y = LY + 0.02;
      const dx = -Math.sin(a) * (L / 2 - 4), dz = Math.cos(a) * (W / 2 - 3), wdx = dx * ca + dz * sa, wdz = -dx * sa + dz * ca; it.ry = Math.atan2(-wdz, wdx); it.rz = -0.32; it.rx = Math.sin(t * 3.2 + it.b) * 0.12; cr.set(i, it); }); cr.commit(); });
    // Bål med benker og folk rundt
    const fs = s0 + L / 2 + 6, fu = uc, fp = trackPos(fs, fu, LY, new V3());
    const logs = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; logs.push(at(segGeo([Math.cos(a) * 0.55, 0.05, Math.sin(a) * 0.55], [Math.cos(a) * 0.08, 0.5, Math.sin(a) * 0.08], 0.07, 5), 0, 0)); }
    const lm = new THREE.Mesh(merge(logs), WM.woodD); lm.position.copy(fp); WIN.grp.add(lm);
    const fl = []; for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.28 - i * 0.04, 0.9 - i * 0.1, 7), i % 2 ? WM.flame : WM.lampOn); f.position.set(fp.x + (r() - 0.5) * 0.2, LY + 0.5, fp.z + (r() - 0.5) * 0.2); WIN.grp.add(f); fl.push(f); }
    const gp = glowPoints([{ x: fp.x, y: LY + 0.9, z: fp.z, c: GL_FIRE, s: 7, k: 1.1, f: 3 }, { x: fp.x, y: LY + 0.6, z: fp.z, c: GL_WARM, s: 2.5, k: 1.2, f: 7 }]); WIN.grp.add(gp);
    const sit = []; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; sit.push({ x: fp.x + Math.cos(a) * 2.2, y: LY + 0.02, z: fp.z + Math.sin(a) * 2.2, ry: Math.atan2(Math.sin(a), -Math.cos(a)) + Math.PI, s: 1 });
      const bench = new THREE.Mesh(WG.cube, WM.wood); bench.scale.set(1.4, 0.45, 0.4); bench.position.set(fp.x + Math.cos(a) * 2.35, LY + 0.22, fp.z + Math.sin(a) * 2.35); bench.rotation.y = -a + Math.PI / 2; bench.castShadow = true; WIN.grp.add(bench); }
    crowd(sit, 'sit', WIN.grp);
    WIN.fire = fp;
    WIN.upd.push((dt, t) => { fl.forEach((f, i) => { f.scale.set(1 + 0.15 * Math.sin(t * 13 + i * 2), 0.8 + 0.35 * Math.abs(Math.sin(t * 9 + i * 1.7)), 1 + 0.15 * Math.cos(t * 11 + i)); }); if (Math.abs(veh.x - fs) < 120 && Math.random() < dt * 6) emit(fp.x + (Math.random() - 0.5) * 0.3, LY + 1, fp.z + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.6, 2 + Math.random() * 2, (Math.random() - 0.5) * 0.6, 0.03, 1.2, FIREP, -0.5); });
    for (const [lx, lz] of [[-L / 2, -W / 2], [L / 2, -W / 2], [-L / 2, W / 2], [L / 2, W / 2]]) { const x = cx.x + lx * ca + lz * sa, z = cx.z - lx * sa + lz * ca, lp = new THREE.Mesh(WG.lamp, WM.vc); lp.position.set(x, LY, z); lp.scale.setScalar(1.2); WIN.grp.add(lp); WIN.grp.add(glowPoints([{ x, y: LY + 4.9, z, c: GL_WARM, s: 3, k: 1 }])); }
  }
  // Røde hytter langs strendene
  for (const [s, sd] of [[1120, -1], [1290, 1], [1470, -1], [1510, 1]]) { const u = sd > 0 ? 74 : -(WT.lakeW(s, sd) + 13); const h = winterHouse(r() < 0.5 ? 'cottage' : 'cabin'); seatTrack(h, s, u, (sd > 0 ? Math.PI : 0) + (r() - 0.5) * 0.5, wY); WIN.grp.add(h); }
}
const FIREP = new THREE.Color('#ffb24a');
function snowmobile(pos, ry) {
  const g = new THREE.Group();
  g.add(mk(at(new THREE.BoxGeometry(1.7, 0.45, 0.75), 0, 0.45), std({ color: '#ffb000', roughness: 0.4 })));
  g.add(mk(at(new THREE.BoxGeometry(0.9, 0.18, 0.5), -0.35, 0.77), MAT.seat));
  g.add(mk(at(new THREE.BoxGeometry(1.3, 0.28, 0.55), -0.2, 0.17), MAT.rubber));
  for (const z of [-0.35, 0.35]) g.add(mk(at(new THREE.BoxGeometry(1.0, 0.05, 0.12), 0.95, 0.05, z), MAT.dark));
  g.add(mk(at(new THREE.BoxGeometry(0.3, 0.3, 0.6), 0.6, 0.82), MAT.glass));
  g.add(mk(segGeo([0.35, 0.8, -0.35], [0.35, 0.8, 0.35], 0.025, 5), MAT.dark));
  g.position.copy(pos); g.rotation.y = ry; return g;
}
// ---------- Hoppbakken ----------
const faceBack = h => Math.atan2(-Math.cos(h), -Math.sin(h));
function stripe(s0, s1, prof, colorAt, mat, cast) { const d = []; ribbon(s0, s1, 0.5, prof, colorAt, mat || WM.cloth, WIN.grp, d, cast); }
function wSkiJump() {
  const J0 = WT.J0, LIP = WT.LIP, J1 = WT.J1, r = rng(41), RED = new THREE.Color('#c8102e'), WHT = new THREE.Color('#f4f4f4'), BLU = new THREE.Color('#2f7fd8');
  // Startportal med banner og flagg
  {
    const s = J0 + 8, g = new THREE.Group();
    for (const sd of [-1, 1]) { g.add(mk(at(new THREE.BoxGeometry(0.35, 5.6, 0.35), 0, 2.8, sd * 6.4), WM.woodD)); g.add(mk(at(new THREE.BoxGeometry(0.5, 0.2, 0.5), 0, 5.7, sd * 6.4), WM.cap)); }
    g.add(mk(at(new THREE.BoxGeometry(0.4, 0.4, 13.2), 0, 5.4), WM.woodD));
    const tx = textTex([{ t: save.set.lang === 'en' ? 'SKI JUMP' : 'HOPPBAKKEN' }], 512, 128, '#c8102e', '#ffffff', "72px 'Lilita One','Arial Black',sans-serif");
    const fm = new THREE.MeshBasicMaterial({ map: tx }); const ban = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.2, 7.6), [fm, fm, WM.red, WM.red, WM.red, WM.red]); ban.position.y = 4.5; g.add(ban);
    const ft = flagTex(), fmat = std({ map: ft, side: THREE.DoubleSide, roughness: 0.8 });
    for (const sd of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0, 8, 1), fmat); f.rotation.y = sd > 0 ? Math.PI / 2 : -Math.PI / 2; f.position.set(0, 6.6, sd * 7.1); g.add(f); g.add(mk(at(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 5), 0, 6.3, sd * 6.4), WM.white)); WIN.upd.push((dt, t) => { const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 3 + t * 6) * 0.08 * (x + 0.7)); } p.needsUpdate = true; }); }
    wShadow(g); g.position.copy(trackPos(s, 0, C.prof(s), new V3())); g.rotation.y = -C.heading(s); WIN.grp.add(g);
    const hut = winterHouse('cabin'); hut.scale.setScalar(0.65); seatTrack(hut, J0 + 3, 11, Math.PI, wY); WIN.grp.add(hut);
  }
  // Vant langs tilløpet og unnarennet, rød strek på hoppkanten
  for (const sd of [-1, 1]) {
    const u = sd * 5.45, pr = sd < 0 ? [[u, 0], [u, 0.85]] : [[u, 0.85], [u, 0]];
    stripe(J0 + 14, LIP, pr, (s, cl) => { cl.copy(Math.floor(s / 2) & 1 ? RED : WHT); return true; }, null, true);
    stripe(LIP + 76, J1 - 4, [[sd * 14.2, sd < 0 ? 0 : 1.0], [sd * 14.2, sd < 0 ? 1.0 : 0]], (s, cl) => { cl.copy(Math.floor(s / 3) & 1 ? RED : WHT); return true; }, null, true);
  }
  stripe(LIP - 0.35, LIP, [[-5.2, 0.03], [5.2, 0.03]], (s, cl) => { cl.copy(RED); return true; }, WM.vc);
  // Streker i unnarennet: rød K-strek og blå avstandsstreker
  for (const [x, c] of [[10, BLU], [WT.JXK, RED], [30, BLU], [40, BLU], [50, BLU], [60, RED]]) { const s = LIP + x; stripe(s - 0.15, s + 0.15, [[-14, 0.04], [14, 0.04]], (ss, cl) => { cl.copy(c); return true; }, WM.vc); }
  // Avstandsskilt langs kanten
  for (let x = 10; x <= 70; x += 10) for (const sd of [-1, 1]) {
    const s = LIP + x, tx = textTex([{ t: x + ' m' }], 128, 64, '#ffffff', '#13284a', "44px 'Lilita One','Arial Black',sans-serif");
    const b = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshBasicMaterial({ map: tx })); const p = wP(s, sd * 16.2, 1.1); b.position.copy(p); b.rotation.y = faceBack(C.heading(s)); WIN.grp.add(b);
    const post = new THREE.Mesh(WG.post, WM.vc); post.position.copy(wP(s, sd * 16.2, -0.1)); WIN.grp.add(post);
  }
  // Granbar langs kanten av bakken
  { const tw = []; for (let s = LIP + 2; s < LIP + 74; s += 1.1) for (const sd of [-1, 1]) { const p = wP(s, sd * 13.4, 0.02); tw.push({ ...p, s: 1, sx: 0.7, sy: 0.08, sz: 0.25, ry: -C.heading(s) + (r() - 0.5) * 0.6, rx: 0, c: new THREE.Color('#1f4a2c') }); } const im = inst(WG.cube, WM.plain, tw, false); WIN.grp.add(im); }
  // Dommertårn
  {
    const g = new THREE.Group(); g.add(mk(at(new THREE.BoxGeometry(4.2, 8, 4.2), 0, 4), WM.concrete));
    g.add(mk(at(new THREE.BoxGeometry(5.2, 2.6, 5.2), 0, 9.3), std({ color: '#2a3440', roughness: 0.2, metalness: 0.3, emissive: '#ffcf8a', emissiveIntensity: 0.9 })));
    g.add(mk(at(new THREE.BoxGeometry(5.8, 0.35, 5.8), 0, 10.8), WM.woodD)); g.add(mk(at(new THREE.BoxGeometry(5.9, 0.3, 5.9), 0, 11.1), WM.cap));
    for (let i = 0; i < 8; i++) g.add(mk(at(new THREE.BoxGeometry(1.2, 0.15, 0.5), 2.9, 0.6 + i * 0.95, -1.8 + i * 0.45), WM.steel));
    wShadow(g); wAdd(g, LIP + 24, -27, -0.3, Math.PI / 2);
  }
  // Lysmaster
  {
    const gl = [];
    for (const [x, sd] of [[J0 + 30, -1], [J0 + 30, 1], [LIP + 14, -1], [LIP + 14, 1], [LIP + 52, -1], [LIP + 52, 1], [LIP + 100, 1]]) {
      const u = sd * 21.5, p = wP(x, u, -0.3), g = new THREE.Group(); g.add(mk(at(new THREE.CylinderGeometry(0.18, 0.3, 17, 8), 0, 8.5), WM.steel));
      g.add(mk(at(new THREE.BoxGeometry(0.6, 1.4, 2.6), 0, 17.2), WM.steel)); const pan = mk(at(new THREE.BoxGeometry(0.1, 1.1, 2.3), -0.32, 17.2), WM.lampOn); g.add(pan);
      g.position.copy(p); g.rotation.y = -C.heading(x) + (sd > 0 ? Math.PI / 2 : -Math.PI / 2) + Math.PI / 2; WIN.grp.add(g);
      gl.push({ x: p.x, y: p.y + 17.2, z: p.z, c: GL_COLD, s: 9, k: 0.9 });
    }
    WIN.grp.add(glowPoints(gl));
  }
  // Publikum i unnarennet med flagg, og en resultattavle
  {
    const list = [], flags = [], nP = save.set.q === 'low' ? 50 : 96;
    for (let i = 0; i < nP; i++) { const sd = r() < 0.5 ? -1 : 1, s = LIP + 92 + r() * 40, u = sd * (15.5 + r() * 8), p = wP(s, u); list.push({ x: p.x, y: p.y - 0.05, z: p.z, ry: -C.heading(s) + (sd > 0 ? Math.PI / 2 : -Math.PI / 2) + (r() - 0.5) * 0.8, s: r() < 0.15 ? 0.65 : 0.92 + r() * 0.12, b: r() * 6, y0: p.y - 0.05 }); if (r() < 0.25) flags.push(i); }
    const cr = crowd(list, 'stand', WIN.grp); WIN.crowd = { list, cr, cheer: 0 };
    const ft = flagTex(), fm = std({ map: ft, side: THREE.DoubleSide, roughness: 0.8 }), fg = new THREE.PlaneGeometry(0.6, 0.42); fg.translate(0.3, 0, 0);
    const fl = new THREE.InstancedMesh(fg, fm, flags.length); fl.frustumCulled = false; WIN.grp.add(fl);
    WIN.upd.push((dt, t) => {
      const C2 = WIN.crowd; C2.cheer = Math.max(0, C2.cheer - dt);
      const near = Math.abs(veh.x - (LIP + 110)) < 220; if (!near) return;
      list.forEach((it, i) => { const ch = C2.cheer > 0 ? Math.abs(Math.sin(t * 9 + it.b)) * 0.28 : Math.abs(Math.sin(t * 1.5 + it.b)) * 0.02; it.y = it.y0 + ch; cr.set(i, it); });
      flags.forEach((i, k) => { const it = list[i]; _e.set(0, it.ry + Math.sin(t * (C2.cheer > 0 ? 9 : 2) + it.b) * 0.6, 0, 'YXZ'); _q.setFromEuler(_e); _p.set(it.x + Math.cos(it.ry) * 0.25, it.y + 2.0 * it.s, it.z - Math.sin(it.ry) * 0.25); _s.setScalar(1); _m4.compose(_p, _q, _s); fl.setMatrixAt(k, _m4); });
      cr.commit(); fl.instanceMatrix.needsUpdate = true;
    });
    // Resultattavle
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.6), new THREE.MeshBasicMaterial({ map: tx })), s = LIP + 118, p = wP(s, 24, 2.6);
    bd.position.copy(p); bd.rotation.y = faceBack(C.heading(s)) - 0.35; WIN.grp.add(bd);
    for (const dz of [-3, 3]) { const pl = new THREE.Mesh(at(new THREE.CylinderGeometry(0.12, 0.12, 4.6, 6), 0, 2.3), WM.steel); pl.position.copy(wP(s + dz * 0.3, 24 + dz, -0.2)); WIN.grp.add(pl); }
    WIN.board = { cv, tx }; drawBoard();
  }
}
function drawBoard() {
  const B = WIN.board; if (!B) return; const x = B.cv.getContext('2d'), en = save.set.lang === 'en', f = v => v ? v.toFixed(1).replace('.', en ? '.' : ',') + ' m' : '–';
  x.fillStyle = '#0d1424'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#ffc400'; x.lineWidth = 8; x.strokeRect(6, 6, 500, 244);
  x.textAlign = 'center'; x.fillStyle = '#ffc400'; x.font = "46px 'Lilita One','Arial Black',sans-serif"; x.fillText(en ? 'SKI JUMP' : 'HOPPBAKKEN', 256, 58);
  x.fillStyle = '#ffffff'; x.font = "38px 'Lilita One','Arial Black',sans-serif"; x.fillText((en ? 'Last: ' : 'Siste hopp: ') + f(WIN.jump.last), 256, 130);
  x.fillStyle = '#7fd4ff'; x.fillText((en ? 'Record: ' : 'Bakkerekord: ') + f(WIN.jump.rec), 256, 196);
  B.tx.needsUpdate = true;
}
// ---------- Juvet: isfall på bergveggen, frossen elv og trebru ----------
function wGorge() {
  const G0 = WT.G0, r = rng(53);
  for (const s of [G0 + 40, G0 + 92, G0 + 140]) {
    const p = C.prof(s), parts = [], top = wY(s, -18);
    for (let c = 0; c < 5; c++) {
      const ds = (c - 2) * 1.6 + (r() - 0.5), n = 7; let prev = null;
      for (let i = 0; i <= n; i++) { const f = i / n, y = p + 0.3 + f * (top - p - 1.5), u = -6.4 - (y - p) / 1.75 - 0.4; const pt = trackPos(s + ds, u, y, new V3()); if (prev) { const g = nonIdx(segGeo(prev.toArray(), pt.toArray(), 0.35 + r() * 0.45 + (1 - f) * 0.3, 7)); jitter(g, 0.25, c * 31 + i); parts.push(g); } prev = pt; }
    }
    const base = nonIdx(new THREE.SphereGeometry(2.2, 10, 7)); base.scale(1.4, 0.55, 1); const bp = trackPos(s, -6.8, p + 0.1, new V3()); base.translate(bp.x, bp.y, bp.z); jitter(base, 0.4, 7); parts.push(base);
    const m = new THREE.Mesh(mergeGeometries(parts, false), WM.blueice); m.castShadow = true; m.receiveShadow = true; WIN.grp.add(m);
  }
  // Istapper på hyllene i bergveggen
  { const ic = []; for (let q = 0; q < 160; q++) { const s = G0 + r() * 175, u = -7.5 - r() * 9, y = wY(s, u); const L = 0.4 + r() * r() * 2.2; ic.push({ ...trackPos(s, u + 0.4, y - L / 2 + 0.1, new V3()), s: 1, sx: 0.12 + r() * 0.1, sy: L, sz: 0.12 + r() * 0.1, rx: Math.PI, ry: r() * 6 }); }
    const g = new THREE.ConeGeometry(1, 1, 5); const im = inst(g, WM.icicle, ic.map(i => ({ x: i.x, y: i.y, z: i.z, sx: i.sx, sy: i.sy, sz: i.sz, rx: i.rx, ry: i.ry })), false); WIN.grp.add(im); }
  // Råk i elva: mørkt åpent vann
  for (const s of [G0 + 70, G0 + 120]) { const u = WT.riverU(s), y = WT.riverBed(s) + 0.38, w = new THREE.Mesh(new THREE.CircleGeometry(1, 18), WM.water); w.rotation.x = -Math.PI / 2; w.scale.set(2.6, 1.3, 1); w.position.copy(trackPos(s, u, y, new V3())); w.rotation.z = -C.heading(s); WIN.grp.add(w); }
  // Trebrua
  {
    const A = WT.BR0, B = WT.BR1, d = [], deckM = WM.woodL;
    for (let s = A; s < B; s += 0.5) { const p = trackPos(s + 0.25, 0, C.prof(s + 0.25) - 0.2, new V3()); const b = new THREE.Mesh(WG.cube, (Math.floor(s * 2) & 1) ? WM.woodL : WM.wood); b.position.copy(p); b.scale.set(0.48, 0.4, 10.8); b.rotation.y = -C.heading(s) + Math.PI / 2 + Math.PI / 2; b.rotation.y = -C.heading(s); b.receiveShadow = true; b.castShadow = true; WIN.grp.add(b); }
    for (const sd of [-1, 1]) {
      for (let s = A; s <= B + 0.01; s += 2) { const p = trackPos(s, sd * 5.5, C.prof(s), new V3()); const post = new THREE.Mesh(at(new THREE.BoxGeometry(0.18, 1.2, 0.18), 0, 0.6), WM.woodD); post.position.copy(p); post.castShadow = true; WIN.grp.add(post); }
      stripe(A, B, sd < 0 ? [[sd * 5.5, 1.05], [sd * 5.5, 1.2]] : [[sd * 5.5, 1.2], [sd * 5.5, 1.05]], (s, cl) => { cl.set('#4a3220'); return true; }, WM.cloth, true);
      stripe(A, B, sd < 0 ? [[sd * 5.6, 1.22], [sd * 5.4, 1.32]] : [[sd * 5.4, 1.32], [sd * 5.6, 1.22]], (s, cl) => { cl.copy(WC.snow); return true; }, WM.cloth, false);
      stripe(A, B, sd < 0 ? [[sd * 5.5, 0.5], [sd * 5.5, 0.62]] : [[sd * 5.5, 0.62], [sd * 5.5, 0.5]], (s, cl) => { cl.set('#4a3220'); return true; }, WM.cloth, true);
    }
    for (const s of [A - 0.5, B + 0.5]) { const p = C.prof(s), bed = WT.riverBed(s); const ab = new THREE.Mesh(WG.cube, DGM.mat ? DGM.mat.stone : WM.concrete); const c = trackPos(s, 0, (p + bed) / 2 - 0.2, new V3()); ab.position.copy(c); ab.scale.set(1.6, p - bed + 0.6, 11.5); ab.rotation.y = -C.heading(s); ab.castShadow = true; ab.receiveShadow = true; WIN.grp.add(ab); }
    for (const s of [A + 8, B - 8]) for (const u of [-4, -1.3, 1.3, 4]) { const p = C.prof(s), bed = WT.riverBed(s), pl = new THREE.Mesh(at(new THREE.CylinderGeometry(0.16, 0.2, p - bed, 7), 0, (p - bed) / 2), WM.woodD); pl.position.copy(trackPos(s, u, bed, new V3())); pl.castShadow = true; WIN.grp.add(pl); }
  }
}
// ---------- Vidda: reinflokk, brøytebil, varder og snøskjermer ----------
function wVidde() {
  const r = rng(71), V0 = WT.V0;
  // Reinflokk som krysser veien når du nærmer deg
  {
    const RS = V0 + 330, n = 14, herd = [];
    for (let i = 0; i < n; i++) herd.push({ du: (r() - 0.5) * 16, ds: (r() - 0.5) * 22, sp: 0.9 + r() * 0.25, b: r() * 6, s: 0.9 + r() * 0.25, push: 0 });
    const im = new THREE.InstancedMesh(WG.reindeer, WM.vcf, n); im.castShadow = true; im.frustumCulled = false; WIN.grp.add(im);
    WIN.herd = { RS, herd, im, t: -1 };
    WIN.upd.push((dt, t) => {
      const H = WIN.herd; if (H.t < 0 && veh.x > RS - 230 && state === 'play') H.t = 0; if (H.t >= 0) H.t += dt;
      const base = H.t < 0 ? -70 : -70 + H.t * 4.2;
      herd.forEach((d, i) => {
        const s = RS + d.ds, u0 = base * d.sp + d.du; let u = u0;
        if (state === 'play' && Math.abs(veh.x - s) < 6 && Math.abs(veh.u - u) < 4) d.push += dt * 9 * Math.sign(u - veh.u || 1); u += d.push;
        const y = wY(s, u), hd = -C.heading(s) - Math.PI / 2, bob = Math.abs(Math.sin(t * 7 * d.sp + d.b)) * 0.06 * (H.t >= 0 && u < 90 ? 1 : 0);
        _e.set(0, hd, 0, 'YXZ'); _q.setFromEuler(_e); trackPos(s, Math.min(u, 140), y + bob - 0.05, _p); _s.setScalar(d.s); _m4.compose(_p, _q, _s); im.setMatrixAt(i, _m4);
      });
      im.instanceMatrix.needsUpdate = true;
    });
  }
  // Brøytebil med blinkende varsellys
  {
    const s = V0 + 120, u = 11.5, g = new THREE.Group(), OR = std({ color: '#ff7a12', roughness: 0.45, metalness: 0.2 });
    g.add(mk(at(new THREE.BoxGeometry(2.2, 2.2, 2.4), 2.2, 1.9), OR)); g.add(mk(at(new THREE.BoxGeometry(1.3, 0.9, 2.3), 2.7, 2.5), MAT.glass));
    g.add(mk(at(new THREE.BoxGeometry(5.2, 1.9, 2.4), -1.7, 1.75), OR)); g.add(mk(at(new THREE.BoxGeometry(5.3, 0.4, 2.5), -1.7, 2.85), WM.cap));
    for (const x of [2.2, -0.8, -2.8]) for (const z of [-1.15, 1.15]) g.add(mk(at(new THREE.CylinderGeometry(0.55, 0.55, 0.45, 14).rotateX(Math.PI / 2), x, 0.55, z), MAT.rubber));
    const blade = new THREE.Mesh(at(new THREE.BoxGeometry(0.25, 1.1, 3.6), 3.9, 0.6), std({ color: '#ffc400', roughness: 0.5 })); blade.rotation.y = 0.35; g.add(blade);
    const bea = new THREE.Mesh(at(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 10), 2.2, 3.1), std({ color: '#ff8a00', emissive: '#ff8a00', emissiveIntensity: 2 })); g.add(bea);
    wShadow(g); wAdd(g, s, u, -0.1, 0);
    const bp = new V3(2.2, 3.15, 0).applyMatrix4(g.updateMatrixWorld(true) || g.matrixWorld), gp = glowPoints([{ x: bp.x, y: bp.y, z: bp.z, c: new THREE.Color('#ff8a00'), s: 3.5, k: 1.2 }]); WIN.grp.add(gp);
    WIN.upd.push((dt, t) => { const on = (t * 2.2) % 1 < 0.5; gp.visible = on; bea.material.emissiveIntensity = on ? 2.4 : 0.3; });
  }
  // Varder og en hytte langt borte
  { const st = []; for (let q = 0; q < 9; q++) { const s = V0 + 40 + q * 80 + r() * 30, u = (r() < 0.5 ? -1 : 1) * (18 + r() * 25), y = wY(s, u) - 0.1; for (let k = 0; k < 6; k++) { const p = trackPos(s + (r() - 0.5) * 0.3, u + (r() - 0.5) * 0.3, y + k * 0.32 + 0.18, new V3()); st.push({ ...p, s: 0.42 - k * 0.04, sy: 0.32 - k * 0.025, ry: r() * 6 }); } } WIN.grp.add(inst(WG.rock, WM.vcf, st, true)); }
  { const h = winterHouse('cabin'), s = V0 + 460, u = -62; seatTrack(h, s, u, 0.3, wY); WIN.grp.add(h); }
  // Snøskjermer: glisne treplanker som stopper snøfokket
  { const pl = []; for (let s = WT.DRIFT - 20; s < V0 + 260; s += 0.35) { if ((Math.floor(s / 14) % 3) === 2) continue; const u = 13 + 2 * C.noise(s * 0.01), y = wY(s, u); pl.push({ ...trackPos(s, u, y - 0.2, new V3()), s: 1, sx: 0.12, sy: 2.2 + (Math.floor(s / 0.35) % 2) * 0.1, sz: 0.04, ry: -C.heading(s), c: new THREE.Color('#5c4430') }); } const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); WIN.grp.add(inst(g, WM.plain, pl, true)); }
}
// ---------- Fjellstua: mål med fakler, juletre, flagg og en nisse i døra ----------
function wLodge() {
  const S = WT.LODGE_END, r = rng(83), M = FARM.m;
  {
    const g = new THREE.Group(), W = 16, D = 9, H = 6.2;
    g.add(mk(at(boxUV(W + 0.4, 0.7, D + 0.4), 0, 0.35), M.stone)); g.add(mk(at(boxUV(W, H, D), 0, 0.7 + H / 2), M.logs));
    const rf = gableRoof(W, D, 3.4, 0.7, 0.3, [M.dark, M.roofR]); rf.rotation.y = Math.PI / 2; rf.position.y = 0.7 + H;
    const sh = new THREE.Shape(); sh.moveTo(-D / 2 - 0.75, -0.02); sh.lineTo(0, 3.48); sh.lineTo(D / 2 + 0.75, -0.02); sh.lineTo(D / 2 + 0.6, 0.2); sh.lineTo(0, 3.85); sh.lineTo(-D / 2 - 0.6, 0.2); sh.closePath();
    const cg = new THREE.ExtrudeGeometry(sh, { depth: W + 1.5, bevelEnabled: false }); cg.translate(0, 0.7 + H + 0.02, -W / 2 - 0.75); cg.rotateY(Math.PI / 2); g.add(mk(cg, WM.cap));
    const rfg = rf.geometry.clone(); rfg.rotateY(Math.PI / 2); rfg.translate(0, 0.7 + H, 0); g.add(new THREE.Mesh(rfg, rf.material));
    const gable = new THREE.Shape(); gable.moveTo(-D / 2, 0); gable.lineTo(0, 3.3); gable.lineTo(D / 2, 0); gable.closePath();
    for (const x of [W / 2, -W / 2 - 0.06]) { const gg = new THREE.ExtrudeGeometry(gable, { depth: 0.06, bevelEnabled: false }); gg.rotateY(Math.PI / 2); gg.translate(x, 0.7 + H, 0); g.add(mk(gg, M.logs)); }
    for (let x = -6; x <= 6; x += 2.4) for (const y of [2.1, 4.9]) { if (y < 3 && Math.abs(x) < 1.5) continue; addWin(g, x, 0.7 + y - 0.7, D / 2 + 0.05, 1.0, 1.2, 0); }
    g.add(mk(at(new THREE.BoxGeometry(1.4, 2.4, 0.1), 0, 1.9, D / 2 + 0.06), M.door));
    g.add(mk(at(new THREE.BoxGeometry(5, 0.15, 2.2), 0, 3.4, D / 2 + 1.1), M.dark)); g.add(mk(at(new THREE.BoxGeometry(5.1, 0.25, 2.3), 0, 3.58, D / 2 + 1.1), WM.cap));
    g.add(mk(at(boxUV(0.9, 2.6, 0.9), 4.5, 0.7 + H + 2.4, -1.5), M.stone));
    g.traverse(o => { if (o.isMesh && o.material === FARM.m.win) o.material = WM.win; });
    g.userData.fp = [W, D + 2.2, 0, 1.1]; wShadow(g); seatTrack(g, S + 22, -25, Math.PI, wY); WIN.grp.add(g);
    g.updateMatrixWorld(true); const gl = []; for (let x = -6; x <= 6; x += 2.4) for (const y of [2.1, 4.9]) { if (y < 3 && Math.abs(x) < 1.5) continue; const v = new V3(x, 0.7 + y - 0.7, D / 2 + 0.6).applyMatrix4(g.matrixWorld); gl.push({ x: v.x, y: v.y, z: v.z, c: GL_WARM, s: 2.2, k: 0.55 }); }
    WIN.grp.add(glowPoints(gl));
    const cp = new V3(4.5, 0.7 + H + 3.8, -1.5).applyMatrix4(g.matrixWorld); WIN.chimney = cp;
  }
  // Juletre, flaggstang, nisse og folk som tar imot
  {
    const tree = new THREE.Group(), H = 7, bl = [], gl = []; tree.add(new THREE.Mesh(snowSpruceGeo(33, 7, H, 2.2), WM.tree)); const st = starMesh(0.5); st.position.y = H * 0.9 + 1.1; tree.add(st);
    for (let i = 0; i < 90; i++) { const t = i / 90, a = t * 26; bl.push({ x: Math.cos(a) * 2.1 * (1 - t * 0.85), y: 0.8 + t * H * 0.9, z: Math.sin(a) * 2.1 * (1 - t * 0.85) }); }
    const im = new THREE.InstancedMesh(WG.bulb, WM.bulb, bl.length); bl.forEach((b, i) => { _m4.makeTranslation(b.x, b.y, b.z); im.setMatrixAt(i, _m4); im.setColorAt(i, new THREE.Color(i % 3 ? '#ffd9a0' : '#ff3b30')); }); tree.add(im);
    wShadow(tree); wAdd(tree, S + 6, 14, -0.1); tree.updateMatrixWorld(true);
    for (const b of bl) if (r() < 0.5) { const v = new V3(b.x, b.y, b.z).applyMatrix4(tree.matrixWorld); gl.push({ x: v.x, y: v.y, z: v.z, c: GL_WARM, s: 0.6, k: 0.9 }); }
    const sv = st.position.clone().applyMatrix4(tree.matrixWorld); gl.push({ x: sv.x, y: sv.y, z: sv.z, c: new THREE.Color('#ffd36a'), s: 4.5, k: 1.2 }); WIN.grp.add(glowPoints(gl));
    const fp = new THREE.Group(); fp.add(mk(at(new THREE.CylinderGeometry(0.06, 0.08, 9, 8), 0, 4.5), WM.white)); const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.5, 10, 1), std({ map: flagTex(), side: THREE.DoubleSide, roughness: 0.8 })); fl.position.set(1.05, 8.2, 0); fp.add(fl); wAdd(fp, S - 6, -10, -0.1, Math.PI / 2);
    WIN.upd.push((dt, t) => { const p = fl.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 1.05; p.setZ(i, Math.sin(x * 2.6 - t * 5) * 0.13 * x); } p.needsUpdate = true; });
    // Nissen: grå klær, rød lue og hvitt skjegg
    const nisse = crowd([{ ...wP(S + 16, -16.5, -0.05), ry: -C.heading(S) - Math.PI / 2, s: 0.75, j: new THREE.Color('#8b8f97'), h: new THREE.Color('#c8102e') }], 'stand', WIN.grp);
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8).scale(0.8, 1.1, 1), WM.white); WIN.grp.add(beard);
    WIN.upd.push((dt, t) => { const it = nisse.list[0], s0 = S + 16; it.rz = Math.sin(t * 2) * 0.05; nisse.set(0, it); nisse.commit(); const ry = it.ry; beard.position.set(it.x + Math.cos(ry) * 0.11 * 0.75, it.y + 1.58 * 0.75, it.z - Math.sin(ry) * 0.11 * 0.75); });
    const fans = []; for (let i = 0; i < 14; i++) { const sd = r() < 0.5 ? -1 : 1, s = S - 30 + r() * 40, u = sd * (8 + r() * 6); fans.push({ ...wP(s, u, -0.05), ry: -C.heading(s) + (sd > 0 ? Math.PI / 2 : -Math.PI / 2), s: r() < 0.3 ? 0.65 : 0.95, b: r() * 6 }); fans[i].y0 = fans[i].y; }
    const fc = crowd(fans, 'stand', WIN.grp);
    WIN.upd.push((dt, t) => { if (Math.abs(veh.x - S) > 150) return; const ch = state === 'over' || (WIN.fw && WIN.fw.t > 0); fans.forEach((it, i) => { it.y = it.y0 + (ch ? Math.abs(Math.sin(t * 8 + it.b)) * 0.25 : 0); fc.set(i, it); }); fc.commit(); });
  }
  const gate = []; buildGate(S, save.set.lang === 'en' ? 'LODGE' : 'FJELLSTUA', false, WIN.grp, gate);
}
// ---------- Toppen: varde, flagg, mål og en liten nødbu i stormen ----------
function wPeak() {
  const S = WT.S_END, r = rng(131);
  const gate = []; buildGate(S, save.set.lang === 'en' ? 'SUMMIT' : 'TOPPEN', false, WIN.grp, gate);
  // Stor varde av steiner med snø på
  { const st = [], s = S + 14, u = -11, y = wY(s, u) - 0.15; for (let k = 0; k < 14; k++) { const R = 1.5 - k * 0.09, a = r() * 6; const p = trackPos(s + Math.cos(a) * 0.12, u + Math.sin(a) * 0.12, y + k * 0.34 + 0.3, new V3()); st.push({ ...p, s: R, sy: 0.42, ry: r() * 6 }); } WIN.grp.add(inst(WG.rock, WM.vcf, st, true)); }
  // Flaggstang med norsk flagg som blafrer i vinden
  { const fp = new THREE.Group(); fp.add(mk(at(new THREE.CylinderGeometry(0.06, 0.08, 7, 8), 0, 3.5), WM.white)); const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.5, 10, 1), std({ map: flagTex(), side: THREE.DoubleSide, roughness: 0.8 })); fl.position.set(1.05, 6.2, 0); fp.add(fl); wAdd(fp, S + 10, 9, -0.1, Math.PI / 2);
    WIN.upd.push((dt, t) => { if (Math.abs(veh.x - S) > 200) return; const p = fl.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 1.05; p.setZ(i, Math.sin(x * 3.4 - t * 9) * 0.18 * x); } p.needsUpdate = true; }); }
  // Liten nødbu med grunnmur
  { const h = winterHouse('cabin'); seatTrack(h, S + 34, -24, Math.PI, wY); WIN.grp.add(h); }
  // Skilt med høyden
  { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#13284a'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#fff'; x.font = '900 44px system-ui,sans-serif'; x.textAlign = 'center'; x.fillText(Math.round(WT.BASE + WT.H_END) + ' moh', 128, 64);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const g = new THREE.Group(); g.add(mk(at(new THREE.BoxGeometry(0.1, 1.6, 0.1), 0, 0.8), WM.woodD)); const b = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.6), std({ map: tx, roughness: 0.7 })); b.position.y = 1.75; g.add(b); wAdd(g, S + 3, 7.2, -0.1, -Math.PI / 2); }
}
// ---------- Navn på strekningene etter fjellstua ----------
const WZN = { ascent: ['Lia over stua', 'The slope above the lodge'], moraine: ['Morenen – steiner overalt!', 'The moraine – rocks everywhere!'], glacier: ['Breen – pass deg for sprekkene!', 'The glacier – watch out for crevasses!'], ridge: ['Eggen – det stuper på begge sider', 'The ridge – sheer drops on both sides'], storm: ['Stormen – siste stykke til toppen!', 'The storm – last push to the summit!'] };
function winZones() {
  if (state !== 'play') return; const tg = WT.tagAt(veh.x); if (!WZN[tg] || WIN.zone === tg) return;
  WIN.zone = tg; toast(WZN[tg][save.set.lang === 'en' ? 1 : 0]); blip([392, 523], 0.08, 'triangle', 0.12);
}
// ---------- Snøfall rundt kameraet: stille i bygda, tett fokk på vidda ----------
function wSnowfall() {
  const n = save.set.q === 'low' ? 900 : save.set.q === 'mid' ? 1700 : 2600, R = 34, HH = 26;
  const pos = new Float32Array(n * 3), sd = new Float32Array(n * 2), r = rng(97);
  for (let i = 0; i < n; i++) { pos[i * 3] = (r() - 0.5) * 2 * R; pos[i * 3 + 1] = r() * HH; pos[i * 3 + 2] = (r() - 0.5) * 2 * R; sd[i * 2] = r(); sd[i * 2 + 1] = r() * 6.28; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const tex = canvasTex(32, 32, (x, W, H) => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); });
  const mat = new THREE.PointsMaterial({ map: tex, size: 0.11, sizeAttenuation: true, transparent: true, depthWrite: false, color: '#ffffff', opacity: 0.95, fog: true });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 4; WIN.grp.add(pts);
  let init = false, wind = 1, dens = 0.5;
  WIN.snow = { pts };
  WIN.upd.push((dt, t) => {
    const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
    if (!init) { for (let i = 0; i < n; i++) { pos[i * 3] += cx; pos[i * 3 + 1] += cy - 8; pos[i * 3 + 2] += cz; } init = true; }
    const tag = WT.tagAt(veh.x), wT = tag === 'storm' ? 13 : tag === 'ridge' ? 10 : tag === 'glacier' ? 6 : tag === 'moraine' || tag === 'peak' ? 4.5 : tag === 'ascent' ? 3 : tag === 'vidde' || tag === 'drift' ? 7.5 : tag === 'lake' ? 3.5 : tag === 'jump' || tag === 'outrun' ? 2 : 1;
    const dT = (tag === 'vidde' || tag === 'drift' || tag === 'storm' || tag === 'ridge' ? 1 : tag === 'glacier' ? 0.85 : tag === 'village' ? 0.35 : tag === 'lake' ? 0.55 : 0.7) * (save.set.weather === 'rain' ? 1.6 : save.set.weather === 'sun' ? 0.35 : 1);
    wind += (wT - wind) * Math.min(1, dt * 0.4); dens += (dT - dens) * Math.min(1, dt * 0.4);
    const h = C.heading(veh.x), wx = -Math.sin(h + 0.6) * wind, wz = Math.cos(h + 0.6) * wind, m = Math.min(n, Math.round(n * Math.min(1, dens)));
    for (let i = 0; i < m; i++) {
      const k = i * 3, a = sd[i * 2], b = sd[i * 2 + 1];
      pos[k] += (wx * (0.7 + a * 0.6) + Math.sin(t * 0.9 + b) * 0.35) * dt; pos[k + 1] -= (0.7 + a * 0.6 + wind * 0.05) * dt; pos[k + 2] += (wz * (0.7 + a * 0.6) + Math.cos(t * 0.8 + b) * 0.35) * dt;
      if (pos[k] - cx > R) pos[k] -= 2 * R; else if (pos[k] - cx < -R) pos[k] += 2 * R;
      if (pos[k + 2] - cz > R) pos[k + 2] -= 2 * R; else if (pos[k + 2] - cz < -R) pos[k + 2] += 2 * R;
      if (pos[k + 1] < cy - 10) pos[k + 1] += HH; else if (pos[k + 1] > cy - 10 + HH) pos[k + 1] -= HH;
    }
    geo.setDrawRange(0, m); geo.attributes.position.needsUpdate = true;
    mat.size = 0.1 + wind * 0.004;
  });
}
// ---------- Fyrverkeri over fjellstua ----------
function wFireworks() {
  const N = 1800, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), col = new Float32Array(N * 3), base = new Float32Array(N * 3), size = new Float32Array(N), fl = new Float32Array(N), life = new Float32Array(N), max = new Float32Array(N), kind = new Uint8Array(N);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3)); geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1)); geo.setAttribute('aFlick', new THREE.BufferAttribute(fl, 1));
  const pts = new THREE.Points(geo, GLOW_MAT); pts.frustumCulled = false; pts.renderOrder = 5; WIN.grp.add(pts);
  const FC = ['#ff3b30', '#ffd23f', '#34c759', '#40c4ff', '#ff6ad5', '#ffffff', '#ff9f0a', '#bf5af2'].map(c => new THREE.Color(c));
  let next = 0, nx = 0;
  const spawn = (x, y, z, vx, vy, vz, c, L, sz, k) => { const i = next; next = (next + 1) % N; pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; vel[i * 3] = vx; vel[i * 3 + 1] = vy; vel[i * 3 + 2] = vz; base[i * 3] = c.r; base[i * 3 + 1] = c.g; base[i * 3 + 2] = c.b; life[i] = max[i] = L; size[i] = sz; kind[i] = k; fl[i] = k === 1 ? 0 : 1 + Math.random() * 9; };
  const F = { t: 0, rockets: [], launch() {
    const S = (F.at || WT.LODGE_END) + 50 + Math.random() * 60, u = (Math.random() - 0.5) * 70, p = trackPos(S, u, C.prof(S) + 2, new V3());
    F.rockets.push({ x: p.x, y: p.y, z: p.z, vy: 30 + Math.random() * 8, t: 1.1 + Math.random() * 0.5, c: FC[(Math.random() * FC.length) | 0], c2: FC[(Math.random() * FC.length) | 0] }); fwSound('launch', p);
  } };
  WIN.fw = F;
  WIN.upd.push((dt, t) => {
    if (F.t > 0) { F.t -= dt; nx -= dt; if (nx <= 0) { nx = 0.25 + Math.random() * 0.45; F.launch(); if (Math.random() < 0.35) F.launch(); } }
    for (let q = F.rockets.length - 1; q >= 0; q--) {
      const R = F.rockets[q]; R.t -= dt; R.y += R.vy * dt; R.vy -= 6 * dt; spawn(R.x + (Math.random() - 0.5) * 0.2, R.y, R.z + (Math.random() - 0.5) * 0.2, 0, -2, 0, GL_FIRE, 0.5, 0.6, 1);
      if (R.t <= 0) { F.rockets.splice(q, 1); const n = 110 + (Math.random() * 60 | 0), sp = 13 + Math.random() * 6, ring = Math.random() < 0.3;
        for (let k = 0; k < n; k++) { let x = Math.random() * 2 - 1, y = Math.random() * 2 - 1, z = Math.random() * 2 - 1; if (ring) y *= 0.15; const l = Math.hypot(x, y, z) || 1; const v = sp * (ring ? 1 : 0.6 + Math.random() * 0.4) / l; spawn(R.x, R.y, R.z, x * v, y * v, z * v, k & 1 ? R.c : R.c2, 1.6 + Math.random() * 0.8, 1.3, 2); }
        fwSound('boom', new V3(R.x, R.y, R.z)); }
    }
    let any = false;
    for (let i = 0; i < N; i++) {
      if (life[i] <= 0) { if (size[i] > 0) { size[i] = 0; any = true; } continue; }
      any = true; life[i] -= dt; const k = i * 3, dr = kind[i] === 2 ? Math.exp(-dt * 1.6) : 1;
      vel[k] *= dr; vel[k + 1] = vel[k + 1] * dr - (kind[i] === 2 ? 3.2 : 0) * dt; vel[k + 2] *= dr;
      pos[k] += vel[k] * dt; pos[k + 1] += vel[k + 1] * dt; pos[k + 2] += vel[k + 2] * dt;
      const f = Math.max(0, life[i] / max[i]), tw = kind[i] === 2 && f < 0.4 ? (Math.random() < 0.5 ? 1 : 0.2) : 1;
      col[k] = base[k] * f * tw * 2.2; col[k + 1] = base[k + 1] * f * tw * 2.2; col[k + 2] = base[k + 2] * f * tw * 2.2;
    }
    if (any) { geo.attributes.position.needsUpdate = true; geo.attributes.aCol.needsUpdate = true; geo.attributes.aSize.needsUpdate = true; geo.attributes.aFlick.needsUpdate = true; }
  });
}
function fwSound(k, p) {
  if (!AU.ctx || !save.set.sound) return; const d = p ? Math.hypot(p.x - camera.position.x, p.y - camera.position.y, p.z - camera.position.z) : 60, v = Math.min(1, 50 / Math.max(20, d)), delay = d / 340;
  if (k === 'launch') { const c = AU.ctx, t0 = c.currentTime + delay; tone(500, t0, 1.1, 0.03 * v, 'sine', 3.2, AU.sfx, (Math.random() - 0.5)); noiseHit(0.5, 0.03 * v, 'highpass', 3000, AU.sfx, delay); }
  else { noiseHit(1.4, 0.45 * v, 'lowpass', 220, AU.sfx, delay); noiseHit(0.5, 0.25 * v, 'lowpass', 900, AU.sfx, delay); for (let i = 0; i < 10; i++) noiseHit(0.05, 0.05 * v, 'highpass', 2500, AU.sfx, delay + 0.4 + Math.random() * 0.9); }
}
// ================= Oppdatering hver frame =================
const SNOWP = new THREE.Color('#f2f6ff');
function winterReset() {
  forkReset();
  if (WIN.hit) WIN.hit.clear();
  for (const [, ch] of chunks) if (ch.snowmen) for (const sm of ch.snowmen) sm.m.visible = true;
  if (WIN.herd) { WIN.herd.t = -1; for (const d of WIN.herd.herd) d.push = 0; }
  WIN.jump.fly = false; WIN.smash = 0; WIN.zone = null; if (WIN.fw) { WIN.fw.t = 0; WIN.fw.rockets.length = 0; WIN.fw.at = WT.LODGE_END; }
  WIN.jump.rec = (save.jump && save.jump[vtype]) || 0; drawBoard();
}
function updateWinWorld(dt, t) {
  if (!WIN.built) return;
  GLOW_MAT.uniforms.uTime.value = t; GLOW_MAT.uniforms.uScale.value = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
  const pb = C.brId(); C.setBranchId(0); for (const f of WIN.upd) f(dt, t); C.setBranchId(pb);
  forkUpdate(); winZones();
  if (state !== 'play') return;
  // Snømenn: kjør gjennom dem for mynter
  for (const [, ch] of chunks) if (ch.snowmen) for (const sm of ch.snowmen) if (sm.m.visible && Math.abs(veh.x - sm.s) < 1.9 && Math.abs(veh.u - sm.u) < 1.6) {
    sm.m.visible = false; WIN.hit.add(sm.k); WIN.smash = (WIN.smash || 0) + 1; RS.snow++;
    const p = sm.m.position; for (let k = 0; k < 34; k++) emit(p.x + (Math.random() - 0.5) * 0.8, p.y + 0.4 + Math.random() * 1.6, p.z + (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 5 + Math.cos(C.heading(veh.x)) * veh.vx * 0.4, 1 + Math.random() * 4, (Math.random() - 0.5) * 5 + Math.sin(C.heading(veh.x)) * veh.vx * 0.4, 0.1 + Math.random() * 0.12, 1.1, SNOWP, 6);
    const b = 10; runCoins += b; runBonus += b; save.coins += b; toast(t2('snowman') + '  +' + b); noiseHit(0.35, 0.35, 'lowpass', 900); noiseHit(0.12, 0.12, 'bandpass', 2400);
    const pill = $('hCoinPill'); pill.classList.add('bump'); setTimeout(() => pill.classList.remove('bump'), 250);
  }
  // Hopplengde i hoppbakken
  const J = WIN.jump, on = veh.wh[0].on || veh.wh[1].on; J.justT = Math.max(0, (J.justT || 0) - dt);
  if (!J.fly && !on && C.brId() === 0 && veh.x > WT.LIP - 1.5 && veh.x < WT.LIP + 6 && veh.vx > 5) { J.fly = true; J.t = 0; }
  if (J.fly) {
    J.t += dt;
    if (J.t > 7 || veh.headHit) J.fly = false;
    else if (on && J.t > 0.3) {
      J.fly = false; const wx = veh.wh[0].on && veh.wh[1].on ? Math.min(veh.wh[0].x, veh.wh[1].x) : veh.wh[0].on ? veh.wh[0].x : veh.wh[1].x;
      const d = Math.round(Math.max(0, wx - WT.LIP) * 2) / 2;
      if (d >= 5) {
        const en = save.set.lang === 'en', bonus = Math.round(d * 1.5), rec = d > J.rec; J.last = d; J.justT = 2.5; RS.jump = Math.max(RS.jump, d);
        if (rec) { J.rec = d; save.jump = save.jump || {}; save.jump[vtype] = d; store(); }
        runCoins += bonus; runBonus += bonus; save.coins += bonus;
        toast(`${t2('jump')} ${d.toFixed(1).replace('.', en ? '.' : ',')} m${rec ? ' · ' + t2('jumpRec') : ''}  +${bonus}`);
        blip(rec ? [659, 784, 988, 1319] : [784, 988], 0.1, 'triangle', 0.16); if (WIN.crowd) WIN.crowd.cheer = rec ? 4 : 2.5; cheer(rec ? 1 : 0.7); drawBoard();
      }
    }
  }
  // Isen synger under hjulene på vannet
  if (veh.x > WT.LK0 && veh.x < WT.LK1 && Math.random() < dt / (Math.abs(veh.vx) > 8 ? 3.5 : 7)) iceSing();
  if (WIN.fw && WIN.fw.t < 3) { if (veh.x > WT.LODGE_END - 90 && veh.x < WT.LODGE_END + 40) { WIN.fw.at = WT.LODGE_END; WIN.fw.t = 3; } else if (veh.x > WT.S_END - 90) { WIN.fw.at = WT.S_END - 30; WIN.fw.t = 3; } }
}
const t2 = k => (WINSTR[save.set.lang] || WINSTR.no)[k];
const WINSTR = {
  no: { snowman: 'Snømann!', jump: 'Hopp:', jumpRec: 'Ny bakkerekord!' },
  en: { snowman: 'Snowman!', jump: 'Jump:', jumpRec: 'New hill record!' }
};
// Publikum som jubler: støy med klapp og rop
function cheer(k) {
  if (!AU.ctx || !save.set.sound) return; const c = AU.ctx, t0 = c.currentTime;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = AU.noise; f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 0.6;
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.16 * k, t0 + 0.25); g.gain.setTargetAtTime(0.0001, t0 + 1.2, 0.7); s.connect(f); f.connect(g); g.connect(AU.sfx); s.start(t0, Math.random() * 2); s.stop(t0 + 4);
  for (let i = 0; i < 40; i++) noiseHit(0.03, 0.05 * k, 'bandpass', 1800 + Math.random() * 1500, AU.sfx, 0.1 + Math.random() * 2.2);
  for (let i = 0; i < 5; i++) tone(300 + Math.random() * 300, t0 + 0.1 + Math.random() * 0.6, 0.5, 0.025 * k, 'sawtooth', 1.3 + Math.random() * 0.4, AU.sfx, (Math.random() - 0.5));
}
// Isen som synger: dype, fallende toner som går langt
function iceSing() {
  if (!AU.ctx || !save.set.sound || save.set.nvol <= 0) return; const c = AU.ctx, t0 = c.currentTime, p = Math.random() * 1.6 - 0.8, f = 900 + Math.random() * 900;
  tone(f, t0, 1.4 + Math.random(), 0.05, 'sine', 0.18 + Math.random() * 0.15, AU.nat, p); tone(f * 1.5, t0 + 0.05, 0.9, 0.02, 'sine', 0.25, AU.nat, p); noiseHit(0.08, 0.06, 'highpass', 2000, AU.nat);
}
// ================= Lys og himmel på vinterbanen =================
// Lav sol midt på dagen i bygda, solnedgang ved hoppbakken og nordlys over vidda
const W_AUR = { value: new THREE.Vector4(0, 0, 0, 0) };
skyU.uAur = W_AUR;
skyMat.fragmentShader = skyMat.fragmentShader.replace('uniform vec4 uCS, uSkyP;', 'uniform vec4 uCS, uSkyP, uAur;').replace('  vec3 amb = mix(uZen, uHor, 0.6) * 0.9 + 0.035, sunL = uSunCol * uSunVis;', `  if (uAur.x > 0.01 && h > 0.0) {
    // Nordlys: gardiner med skarp underkant, loddrette stråler og farge fra grønt til lilla
    float az = atan(d.z, d.x) - uAur.z, el = asin(clamp(h, 0.0, 1.0)), tA = uAur.y; vec3 ac = vec3(0.0);
    for (int k = 0; k < 3; k++) {
      float fk = float(k), b0 = 0.16 + fk * 0.11 + 0.07 * sin(az * 2.1 + tA * 0.06 + fk * 2.3) + 0.035 * sin(az * 5.3 - tA * 0.09 + fk) + 0.02 * sin(az * 11.0 + tA * 0.21);
      float x = el - b0, sh = smoothstep(-0.012, 0.006, x) * exp(-max(x, 0.0) * (7.0 + fk * 3.0));
      float ray = 0.45 + 0.55 * vn3(vec3(az * 55.0 + fk * 13.0, tA * 0.35, fk)); ray *= 0.55 + 0.45 * vn3(vec3(az * 7.0 - tA * 0.05, fk * 4.0, 2.0));
      float span = smoothstep(1.9, 0.4, abs(az - 0.25 * fk + 0.2)) * (0.6 + 0.4 * sin(az * 1.3 + tA * 0.03 + fk));
      vec3 c = mix(vec3(0.12, 1.0, 0.5), vec3(0.6, 0.25, 0.95), smoothstep(0.02, 0.2, x)) + vec3(0.6, 0.05, 0.25) * smoothstep(0.18, 0.35, x);
      ac += c * sh * ray * span * (1.0 - fk * 0.22);
    }
    col += ac * 0.55 * uAur.x * smoothstep(0.0, 0.06, h);
  }
  vec3 amb = mix(uZen, uHor, 0.6) * 0.9 + 0.035, sunL = uSunCol * uSunVis;`);
skyMat.needsUpdate = true;
const WFOG = new THREE.Color('#c4d3ec'), WSUNC = new THREE.Color('#ffb27a'), WHEMI_N = new THREE.Color('#8ea6e6'), WGRD = new THREE.Color('#c4d2f2'), WGRD_N = new THREE.Color('#33406a');
function winterDayH() { const q = state === 'play' || state === 'crashed' || state === 'over' || state === 'paused' ? winQ() : 0.02; return 17.55 + 2.45 * Math.pow(q, 1.15); }
function winterSun() {
  const q = winQ(), el = Math.sin(Math.PI * (dayH - 6) / 12) * 1.05, ce = Math.cos(el);
  sunDir.set(0.55 * ce, Math.sin(el), -0.83 * ce).normalize();
  moonDir.set(-0.35, 0.5, 0.79).normalize();
}
function winterLightPost(dt) {
  const zz = veh && veh.x > WT.ASC - 60 ? WT.zone(veh.x) : null, storm = zz ? Math.max(zz.S * 0.9, zz.R * 0.45, zz.G * 0.2) : 0;
  const q = winQ(), aur = smooth(0.4, 0.75, q) * (1 - rain) * (1 - 0.85 * storm);
  if (aoPass) { aoPass.configuration.intensity = 1.5; aoPass.configuration.aoRadius = 1.4; aoPass.configuration.color.set('#26304f'); }
  hemi.intensity *= 1.25 + 0.35 * night; hemi.color.lerp(WHEMI_N, night * 0.6); hemi.groundColor.copy(WGRD_N).lerp(WGRD, dayF * 0.8 + 0.2);
  if (dayF > 0.05) sun.color.lerp(WSUNC, 0.18);
  scene.fog.color.lerp(WFOG, 0.35 * dayF + 0.2);
  scene.fog.far = lerp(lerp(lerp(430, 180, rain), 120, mist), 95, storm); scene.fog.near = lerp(lerp(40, 4, mist), 2, storm);
  W_AUR.value.set(aur * (0.85 + 0.35 * Math.sin(SKYFX.t * 0.07)) * (1 + night * 0.6), SKYFX.t, -C.heading(veh ? veh.x : 0) * 0.3, 0);
  if (WM.win) WM.win.emissiveIntensity = 1.3 + 2.2 * night;
  if (WM.spark) WM.spark.value = 0.6 + 0.8 * dayF + 0.5 * night;
  GLOW_MAT.uniforms.uGain.value = 0.35 + 0.9 * night;
  const h = 13.5 + 3.2 * Math.pow(winQ(), 1.15) + 2.2 * winQ2(); setText('hTime', fmtTime(h)); setText('mTime', fmtTime(h));
}

// ================= Veiskiller: skilt ved veien og valg på skjermen =================
const FORK = { pick: {}, b: null };
const FORKLAB = { shore: { no: ['Isveien', 'Rundt vannet'], en: ['Ice road', 'Around the lake'] }, bypass: { no: ['Hoppbakken!', 'Omkjøringen'], en: ['Ski jump!', 'Detour'] } };
const forkLab = (b, alt) => (FORKLAB[b.key][save.set.lang] || FORKLAB[b.key].no)[alt ? 1 : 0];
function wForkSigns() {
  for (const b of WT.BRS) {
    const s = b.F - 32, u = -b.side * 7.4, g = new THREE.Group(), p = wP(s, u, -0.1);
    g.add(mk(at(new THREE.CylinderGeometry(0.07, 0.08, 3.4, 8), 0, 1.7), WM.steel));
    const mkBoard = (txt, dir, y) => { const tx = textTex([{ t: (dir < 0 ? '◀ ' : '') + txt + (dir > 0 ? ' ▶' : '') + (dir === 0 ? ' ▲' : '') }], 512, 128, '#1e5aa8', '#ffffff', "60px 'Lilita One','Arial Black',sans-serif"); const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 2.5), [new THREE.MeshBasicMaterial({ map: tx }), new THREE.MeshBasicMaterial({ map: tx }), WM.white, WM.white, WM.white, WM.white]); m.position.set(0, y, 0); g.add(m); g.add(mk(at(new THREE.BoxGeometry(0.1, 0.08, 2.55), 0, y + 0.36), WM.cap)); };
    mkBoard(forkLab(b, false), 0, 2.9); mkBoard(forkLab(b, true), b.side < 0 ? -1 : 1, 2.15);
    g.position.copy(p); g.rotation.y = Math.PI - C.heading(s); wShadow(g); WIN.grp.add(g);
  }
}
function forkReset() { FORK.pick = {}; FORK.b = null; if (C.setBranchId) C.setBranchId(0); show('fork', false); }
function forkUpdate() {
  if (state !== 'play' || save.track !== 'winter') { if (FORK.b) { FORK.b = null; show('fork', false); } return; }
  let cur = null; for (const b of WT.BRS) if (veh.x > b.F - 130 && veh.x < b.F + 10 && FORK.pick[b.id] === undefined) cur = b;
  if (cur !== FORK.b) {
    FORK.b = cur;
    if (cur) { const leftAlt = cur.side < 0; $('forkL').innerHTML = leftAlt ? `◀ ${forkLab(cur, true)}` : `▲ ${forkLab(cur, false)}`; $('forkR').innerHTML = leftAlt ? `▲ ${forkLab(cur, false)}` : `${forkLab(cur, true)} ▶`; $('forkQ').textContent = save.set.lang === 'en' ? 'Steer towards the road you want' : 'Styr mot veien du vil ta'; show('fork', true); $('hint').style.opacity = 0; }
    else show('fork', false);
  }
  // Viser hvilken vei du er på vei mot: den siden du styrer eller ligger mot lyser grønt
  if (FORK.b) { const sd = FORK.b.side, lean = (inp.right ? 1 : 0) - (inp.left ? 1 : 0) || (veh.u > 1.2 ? 1 : veh.u < -1.2 ? -1 : 0), alt = lean === sd, altL = sd < 0; $('forkL').classList.toggle('on', altL ? alt : !alt); $('forkR').classList.toggle('on', altL ? !alt : alt); }
  for (const b of WT.BRS) {
    if (FORK.pick[b.id] === 'alt' && veh.x > b.F - 2 && veh.x < b.F + 3 && C.brId() !== b.id) C.setBranchId(b.id);
    // Styr deg inn på grenveien: nærmest grenen når veiene skiller lag, så tar du den
    if (FORK.pick[b.id] === undefined && C.brId() === 0 && veh.x > b.F + 3 && veh.x < b.F + b.L) {
      const o = WT.off(b, veh.x);
      if (Math.abs(o) > 2.2 && (veh.u - o / 2) * Math.sign(o) > 0) {
        const d1 = Math.atan((WT.off(b, veh.x + 0.25) - WT.off(b, veh.x - 0.25)) * 2);
        C.setBranchId(b.id); veh.u -= o; if (veh.lane !== undefined) veh.lane -= o; veh.psi -= d1; FORK.pick[b.id] = 'alt';
        toast((save.set.lang === 'en' ? 'You chose: ' : 'Du valgte: ') + forkLab(b, true));
      } else if (Math.abs(o) > 7) FORK.pick[b.id] = 'main';
    }
  }
  const bi = C.brId(); if (bi) { const b = WT.BRS.find(x => x.id === bi); if (veh.x >= b.J - 0.5 || veh.x < b.F - 5) C.setBranchId(0); }
}
function forkPick(sd) {
  const b = FORK.b; if (!b) return; const alt = (sd === 'L') === (b.side < 0);
  FORK.pick[b.id] = alt ? 'alt' : 'main'; FORK.b = null; show('fork', false); tick();
  if (veh.x > b.F - 2 && alt && C.brId() !== b.id) { const o = WT.off(b, veh.x), d1 = Math.atan((WT.off(b, veh.x + 0.25) - WT.off(b, veh.x - 0.25)) * 2); C.setBranchId(b.id); veh.u -= o; if (veh.lane !== undefined) veh.lane -= o; veh.psi -= d1; } toast((save.set.lang === 'en' ? 'You chose: ' : 'Du valgte: ') + forkLab(b, alt));
}
window.addEventListener('keydown', e => { if (!FORK.b) return; const k = e.key.toLowerCase(); if (k === 'q' || k === '1') forkPick('L'); else if (k === 'e' || k === '2') forkPick('R'); });

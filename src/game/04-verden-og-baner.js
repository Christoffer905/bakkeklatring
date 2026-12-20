
// ================= Veteranracer (egen design, 50-tallsstil) =================
function racerWheel(far) {
  if (!GEO.racerTire) {
    { const r = 0.38, hw = 0.085, pr = [[0.29, -hw * 0.95], [r - 0.06, -hw], [r - 0.02, -hw * 0.9], [r - 0.004, -hw * 0.6], [r, -hw * 0.42], [r - 0.012, -hw * 0.36], [r - 0.012, -hw * 0.28], [r, -hw * 0.22], [r, -0.006], [r - 0.012, 0], [r, 0.006], [r, hw * 0.22], [r - 0.012, hw * 0.28], [r - 0.012, hw * 0.36], [r, hw * 0.42], [r - 0.004, hw * 0.6], [r - 0.02, hw * 0.9], [r - 0.06, hw], [0.29, hw * 0.95]];
      const lt = new THREE.LatheGeometry(pr.map(([a, b]) => new V2(a, b)), 64); lt.rotateX(Math.PI / 2); GEO.racerTire = lt; }
    GEO.racerRim = new THREE.TorusGeometry(0.285, 0.02, 8, 48);
    const sp = [];
    for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2, s = k % 2 ? 1 : -1; sp.push(segGeo([Math.cos(a) * 0.06, Math.sin(a) * 0.06, s * 0.06], [Math.cos(a + 0.25 * s) * 0.28, Math.sin(a + 0.25 * s) * 0.28, 0.01], 0.0045, 4)); }
    GEO.racerSpokes = merge(sp);
    const hub = new THREE.CylinderGeometry(0.055, 0.07, 0.12, 16); hub.rotateX(Math.PI / 2); hub.translate(0, 0, 0.07);
    const w1 = new THREE.BoxGeometry(0.2, 0.035, 0.03); w1.translate(0, 0, 0.135);
    const w2 = new THREE.BoxGeometry(0.035, 0.2, 0.03); w2.translate(0, 0, 0.135);
    GEO.racerHub = merge([hub, w1, w2]);
    const drum = new THREE.CylinderGeometry(0.17, 0.17, 0.09, 24); drum.rotateX(Math.PI / 2); drum.translate(0, 0, -0.04); GEO.racerDrum = drum;
  }
  const hub = new THREE.Group(), spin = new THREE.Group(); hub.add(spin);
  mk(GEO.racerTire, MAT.rubber, spin); mk(GEO.racerRim, MAT.rim, spin); mk(GEO.racerSpokes, MAT.chrome, spin, false); mk(GEO.racerHub, MAT.chrome, spin, false); mk(GEO.racerDrum, MAT.dark, spin, false);
  return { hub, spin, far };
}
function buildRacer() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const prof = [[-1.97, 0.0], [-1.92, 0.12], [-1.75, 0.24], [-1.4, 0.33], [-0.9, 0.39], [-0.3, 0.42], [0.4, 0.42], [1.0, 0.38], [1.5, 0.3], [1.8, 0.2], [1.95, 0.1], [1.98, 0.0]];
  const lathe = new THREE.LatheGeometry(prof.map(([x, r]) => new V2(Math.max(r, 0.002), x)), 44);
  lathe.rotateZ(-Math.PI / 2); lathe.scale(1, 0.8, 0.86);
  const hump = capGeo([-0.78, 0.34, 0], [-1.5, 0.27, 0], 0.13); hump.scale(1, 1, 1.25);
  mk(merge([lathe, hump]), MAT.paint, body);
  // Cockpit, grill, frontrute
  const ck = new THREE.CircleGeometry(1, 32); ck.rotateX(-Math.PI / 2); ck.scale(0.42, 1, 0.24); ck.translate(-0.33, 0.338, 0);
  mk(ck, MAT.black, body, false);
  const rim = new THREE.TorusGeometry(1, 0.035, 8, 40); rim.rotateX(Math.PI / 2); rim.scale(0.43, 1, 0.25); rim.translate(-0.33, 0.345, 0);
  mk(rim, MAT.leather, body, false);
  const gr = new THREE.CircleGeometry(0.15, 24); gr.rotateY(Math.PI / 2); gr.scale(1, 0.8, 1); gr.translate(1.985, 0, 0); mk(gr, MAT.grille, body, false);
  const gring = new THREE.TorusGeometry(0.15, 0.016, 8, 30); gring.rotateY(Math.PI / 2); gring.scale(1, 0.8, 1); gring.translate(1.985, 0, 0);
  const chromeParts = [gring];
  for (let k = -3; k <= 3; k++) chromeParts.push(at(new THREE.BoxGeometry(0.01, 0.2, 0.012), 1.99, 0, k * 0.035));
  chromeParts.push(tubeGeo([[0.95, -0.06, 0.28], [0.75, -0.14, 0.38], [0.2, -0.16, 0.39], [-1.4, -0.16, 0.39], [-1.95, -0.1, 0.37]], 0.04, 50));
  chromeParts.push(segGeo([-1.95, -0.1, 0.37], [-2.05, -0.09, 0.37], 0.045, 14));
  chromeParts.push(tubeGeo([[0.12, 0.36, -0.24], [0.06, 0.55, -0.22], [0.06, 0.58, 0], [0.06, 0.55, 0.22], [0.12, 0.36, 0.24]], 0.012, 30));
  chromeParts.push(at(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16), -1.55, 0.34, 0));
  chromeParts.push(segGeo([0.08, 0.56, 0.18], [0.12, 0.66, 0.2], 0.008, 6), at(rbox(0.04, 0.05, 0.09, 0.015), 0.12, 0.68, 0.2));
  mk(merge(chromeParts), MAT.chrome, body);
  const ws = new THREE.BufferGeometry();
  ws.setAttribute('position', new THREE.Float32BufferAttribute([0.12, 0.36, -0.23, 0.12, 0.36, 0.23, 0.06, 0.56, 0.21, 0.12, 0.36, -0.23, 0.06, 0.56, 0.21, 0.06, 0.56, -0.21], 3)); ws.computeVertexNormals();
  mk(ws, MAT.glass, body, false);
  for (const z of [1, -1]) { const p = new THREE.PlaneGeometry(0.34, 0.34); if (z < 0) p.rotateY(Math.PI); p.translate(-0.05, -0.01, z * 0.368); mk(p, DECAL.racer.mat, body, false); }
  // Fører med skinnhjelm, briller og skjerf
  const d = new THREE.Group(); d.name = 'driver'; body.add(d);
  mk(merge([capGeo([-0.45, 0.2, 0], [-0.36, 0.56, 0], 0.17), capGeo([-0.38, 0.5, -0.17], [-0.15, 0.43, -0.16], 0.055), capGeo([-0.15, 0.43, -0.16], [0.0, 0.47, -0.1], 0.05), capGeo([-0.38, 0.5, 0.17], [-0.15, 0.43, 0.16], 0.055), capGeo([-0.15, 0.43, 0.16], [0.0, 0.47, 0.1], 0.05)]), MAT.suit, d);
  const sw = new THREE.TorusGeometry(0.17, 0.014, 8, 30); sw.rotateY(Math.PI / 2); sw.rotateZ(-0.5); sw.translate(0.02, 0.46, 0); mk(sw, MAT.wood, d);
  mk(merge([new THREE.SphereGeometry(0.05, 10, 8).translate(0.0, 0.47, 0.1), new THREE.SphereGeometry(0.05, 10, 8).translate(0.0, 0.47, -0.1)]), MAT.glove, d);
  const hg = new THREE.Group(); hg.position.set(-0.36, 0.78, 0); d.add(hg);
  mk(new THREE.SphereGeometry(0.17, 22, 16), std({ color: '#f0c9a4', roughness: 0.7 }), hg);
  mk(new THREE.SphereGeometry(0.182, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), MAT.helmet, hg);
  for (const z of [0.07, -0.07]) { const g = new THREE.TorusGeometry(0.045, 0.013, 8, 20); g.rotateY(Math.PI / 2); g.translate(0.155, 0.015, z); mk(g, MAT.chrome, hg, false); const l = new THREE.CircleGeometry(0.04, 16); l.rotateY(Math.PI / 2); l.translate(0.162, 0.015, z); mk(l, MAT.visor, hg, false); }
  const strap = new THREE.TorusGeometry(0.178, 0.012, 6, 36); strap.rotateX(Math.PI / 2); strap.rotateZ(0.25); strap.translate(0, 0.02, 0); mk(strap, MAT.leather, hg, false);
  mk(capGeo([-0.38, 0.62, -0.08], [-0.38, 0.62, 0.08], 0.075), MAT.stripe, d);
  const scarfG = new THREE.Group(); scarfG.position.set(-0.45, 0.63, 0.05); d.add(scarfG);
  const sc = new THREE.PlaneGeometry(0.42, 0.09); sc.translate(-0.21, 0, 0);
  const scarf = mk(sc, MAT.stripe.clone(), scarfG, false); scarf.material.side = THREE.DoubleSide; MAT.scarf = scarf.material;
  // Hjul og hjuloppheng
  const wheels = [[racerWheel(false), racerWheel(true)], [racerWheel(false), racerWheel(true)]];
  wheels.flat().forEach(w => { if (w.far) w.hub.rotation.y = Math.PI; root.add(w.hub); });
  const rodG = unitCyl(0.016), arms = [];
  for (let i = 0; i < 2; i++) for (const sd of [1, -1]) for (const up of [0.06, -0.16]) arms.push({ i, sd, up, m: mk(rodG, MAT.chrome, root, false) });
  return { type: 'racer', root, body, wheels, arms, scarfG };
}

// ================= Dyr: elg, hare og fugler =================
function buildMoose() {
  const g = new THREE.Group(), fur = std({ color: '#4b3625', roughness: 0.92 }), dark = std({ color: '#2d2018', roughness: 0.9 }), ant = std({ color: '#cdb88e', roughness: 0.7 });
  const body = new THREE.Group(); g.add(body);
  const torso = capGeo([-0.72, 1.55, 0], [0.7, 1.64, 0], 0.46); torso.scale(1, 1, 0.82);
  mk(merge([torso, new THREE.SphereGeometry(0.42, 16, 12).scale(1.1, 0.9, 0.8).translate(0.5, 1.92, 0), capGeo([0.8, 1.8, 0], [1.22, 2.12, 0], 0.21)]), fur, body);
  const head = new THREE.Group(); head.position.set(1.28, 2.16, 0); body.add(head);
  mk(merge([capGeo([0, 0, 0], [0.5, -0.26, 0], 0.16), new THREE.SphereGeometry(0.16, 12, 10).scale(1.1, 1, 0.9).translate(0.56, -0.3, 0), capGeo([0.1, -0.12, 0], [0.12, -0.45, 0], 0.05)]), dark, head);
  mk(merge([new THREE.SphereGeometry(0.025, 8, 6).translate(0.18, 0.06, 0.12), new THREE.SphereGeometry(0.025, 8, 6).translate(0.18, 0.06, -0.12)]), MAT.black, head, false);
  mk(merge([new THREE.ConeGeometry(0.06, 0.2, 6).rotateX(0.9).translate(-0.02, 0.14, 0.14), new THREE.ConeGeometry(0.06, 0.2, 6).rotateX(-0.9).translate(-0.02, 0.14, -0.14)]), fur, head);
  const plate = shapeOf([[0, 0], [0.12, 0.18], [0.46, 0.26], [0.62, 0.48], [0.5, 0.52], [0.42, 0.38], [0.34, 0.56], [0.22, 0.4], [0.12, 0.5], [0.02, 0.3]]);
  for (const sd of [1, -1]) { const a = extrude(plate, 0.035, 0.01, 0, 1); a.rotateY(-Math.PI / 2); if (sd < 0) a.scale(1, 1, -1); a.rotateZ(0.25); a.translate(0, 0.1, sd * 0.1); mk(a, ant, head); }
  const legs = [];
  for (const [x, z, front] of [[0.58, 0.24, 1], [0.58, -0.24, 1], [-0.6, 0.22, 0], [-0.6, -0.22, 0]]) {
    const L = new THREE.Group(); L.position.set(x, 1.38, z); body.add(L);
    mk(merge([capGeo([0, 0, 0], [0.02, -0.62, 0], 0.09), capGeo([0.02, -0.62, 0], [-0.02, -1.26, 0], 0.055)]), fur, L);
    mk(at(rbox(0.12, 0.08, 0.1, 0.03), 0.02, -1.33, 0), dark, L);
    legs.push({ L, front, z });
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, body, head, legs };
}
function buildHare() {
  const g = new THREE.Group(), fur = std({ color: '#8b6f52', roughness: 0.9 }), white = std({ color: '#efe9df', roughness: 0.9 });
  mk(merge([new THREE.SphereGeometry(0.2, 14, 10).scale(1.4, 0.95, 0.85).translate(0, 0.26, 0), new THREE.SphereGeometry(0.11, 12, 10).scale(1.2, 1, 0.9).translate(0.27, 0.38, 0), capGeo([0.22, 0.48, 0.04], [0.16, 0.72, 0.07], 0.03), capGeo([0.22, 0.48, -0.04], [0.16, 0.72, -0.07], 0.03), capGeo([-0.12, 0.15, 0.1], [0.05, 0.05, 0.1], 0.05), capGeo([-0.12, 0.15, -0.1], [0.05, 0.05, -0.1], 0.05)]), fur, g);
  mk(new THREE.SphereGeometry(0.06, 10, 8).translate(-0.29, 0.3, 0), white, g);
  mk(merge([new THREE.SphereGeometry(0.018, 6, 5).translate(0.36, 0.41, 0.06), new THREE.SphereGeometry(0.018, 6, 5).translate(0.36, 0.41, -0.06)]), MAT.black, g, false);
  return g;
}
function buildBird() {
  const g = new THREE.Group(), m = std({ color: '#2a2a2e', roughness: 0.8, side: THREE.DoubleSide });
  mk(capGeo([-0.15, 0, 0], [0.15, 0, 0], 0.05), m, g, false);
  const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0.08, 0, 0, -0.08, 0, 0, -0.02, 0, 0.42], 3)); wing.computeVertexNormals();
  const wl = mk(wing, m, g, false), wr = mk(wing.clone().scale(1, 1, -1), m, g, false);
  return { g, wl, wr };
}

// ================= Verden: 3D-løype, 10 m bred =================
const CH = 30, _c = { x: 0, z: 0 }, SEA = C.SEA;
function trackPos(s, u, y, o) { C.center(s, _c); const h = C.heading(s); return o.set(_c.x - Math.sin(h) * u, y, _c.z + Math.cos(h) * u); }
// Skyver terrenget på innsiden av krappe svinger sammen så det aldri bretter seg
function compU(s, u) {
  if (C.track === 'mountain' || C.track === 'winter') return u;
  const a = Math.abs(u); if (a <= 5.6) return u;
  const k = C.kappa(s); if (k * u <= 0) return u;
  const lim = clamp(0.75 / Math.max(1e-4, Math.abs(k)), 9, 60); if (lim >= 36) return u;
  return Math.sign(u) * (5.6 + (a - 5.6) * (lim - 5.6) / 30.4);
}
function terrainY(s, u) { return Math.abs(u) <= 5.6 ? C.groundVis(s, u) : C.sideH(s, compU(s, u), C.bgH(s)); }
const M_LAND = std({ vertexColors: true, roughness: 0.95, metalness: 0 });
const M_RAMP = std({ vertexColors: true, roughness: 0.75, flatShading: true });
const M_CURB = std({ vertexColors: true, roughness: 0.5 });
const M_MARK = std({ vertexColors: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const M_RAIL = std({ color: '#b9c1ca', metalness: 0.85, roughness: 0.32, side: THREE.DoubleSide });
const M_WATER = new THREE.MeshPhysicalMaterial({ color: '#4d8f93', roughness: 0.05, metalness: 0.05, transparent: true, opacity: 0.82, normalScale: new THREE.Vector2(0.22, 0.22) });
// Bekk med hvitt skum som renner
const M_CREEK = (() => {
  const m = new THREE.MeshPhysicalMaterial({ color: '#2f7f8c', roughness: 0.05, metalness: 0.0, transparent: true, opacity: 1, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.3, normalScale: new THREE.Vector2(0.35, 0.35), depthWrite: false });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = WIND;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aE; varying float vE; varying vec2 vFl;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvE = aE; vFl = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uTime; varying float vE; varying vec2 vFl;
float ch(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float cn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(ch(i), ch(i+vec2(1,0)), f.x), mix(ch(i+vec2(0,1)), ch(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <normal_fragment_maps>', `
  { vec2 fp = vFl * vec2(2.4, 1.8);
    float e = 0.12, t1 = uTime * 1.4;
    float h0 = cn(fp * vec2(1.0, 2.0) + vec2(-t1, 0.0)) + 0.5 * cn(fp * 3.1 + vec2(-t1 * 1.7, t1 * 0.2));
    float hx = cn((fp + vec2(e, 0.0)) * vec2(1.0, 2.0) + vec2(-t1, 0.0)) + 0.5 * cn((fp + vec2(e, 0.0)) * 3.1 + vec2(-t1 * 1.7, t1 * 0.2));
    float hy = cn((fp + vec2(0.0, e)) * vec2(1.0, 2.0) + vec2(-t1, 0.0)) + 0.5 * cn((fp + vec2(0.0, e)) * 3.1 + vec2(-t1 * 1.7, t1 * 0.2));
    vec3 pn = normalize(vec3((h0 - hx) * 0.9, (h0 - hy) * 0.9, 1.0));
    normal = normalize(normal + (pn.x * vec3(1.0, 0.0, 0.0) + pn.y * vec3(0.0, 0.0, 1.0)) * 0.6); }`)
      .replace('#include <map_fragment>', `
  float f1 = cn(vFl * vec2(3.0, 4.0) + vec2(-uTime * 1.8, 0.0)), f2 = cn(vFl * vec2(7.0, 9.0) + vec2(-uTime * 3.1, uTime * 0.4));
  float bank = smoothstep(0.42, 0.62, vE);
  float foam = smoothstep(0.55, 0.85, f1 * 0.6 + f2 * 0.4) * 0.55 + bank * smoothstep(0.35, 0.7, f2) * 0.8;
  diffuseColor.rgb = mix(mix(vec3(0.07, 0.28, 0.32), vec3(0.42, 0.56, 0.44), bank * 0.8), vec3(0.95), clamp(foam, 0.0, 1.0));
  diffuseColor.a = mix(0.86, 0.35, smoothstep(0.35, 0.65, vE)) + foam * 0.5;
  diffuseColor.a = clamp(diffuseColor.a, 0.0, 1.0) * (1.0 - smoothstep(0.62, 0.72, vE));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = mix(roughnessFactor, 0.5, clamp(foam, 0.0, 1.0));');
  };
  m.customProgramCacheKey = () => 'creek-v2';
  return m;
})();
const M_SEA = new THREE.MeshPhysicalMaterial({ color: '#1e4a5a', roughness: 0.05, metalness: 0.05, normalScale: new THREE.Vector2(0.3, 0.3) });
const fallTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); x.fillStyle = 'rgba(230,242,255,0.55)'; x.fillRect(0, 0, 64, 256); for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(255,255,255,${0.3 + Math.random() * 0.6})`; x.fillRect(Math.random() * 64, Math.random() * 256, 1 + Math.random() * 3, 20 + Math.random() * 70); } const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
const M_FALL = new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
const UL_LO = (() => { const tr = [-5, -4.2, -3.2, -2.2, -1.2, -0.4, 0.4, 1.2, 2.2, 3.2, 4.2, 5]; const sd = [5.3, 5.6, 6.0, 6.8, 7.8, 9.5, 12, 15, 19, 24, 30, 36]; return [...sd.slice().reverse().map(v => -v), ...tr, ...sd]; })();
const UL_HI = (() => { const tr = []; for (let u = -5; u <= 5.001; u += 0.5) tr.push(+u.toFixed(2)); const sd = [5.3, 5.6, 6.0, 6.4, 6.8, 7.3, 7.8, 8.6, 9.5, 10.7, 12, 13.5, 15, 17, 19, 21.5, 24, 27, 30, 33, 36]; return [...sd.slice().reverse().map(v => -v), ...tr, ...sd]; })();
const PALM = { gA: new THREE.Color('#63bd3f'), gB: new THREE.Color('#54ab35'), dirt: new THREE.Color('#a38c57'), mud: new THREE.Color('#5a4330'), curb: new THREE.Color('#7d6c4b'), s1: new THREE.Color('#5aae3c'), s2: new THREE.Color('#46952f'), s3: new THREE.Color('#7cbf50'), hi: new THREE.Color('#8fc265') };
const PALF = { asph: new THREE.Color('#4a4e54'), grav: new THREE.Color('#8b8373'), rock: new THREE.Color('#7e7f84'), grass: new THREE.Color('#5a9a3c'), shore: new THREE.Color('#8f8a80') };
const DG = {}, DM = {};
function initDeco() {
  DG.trunk = (() => { const g = new THREE.CylinderGeometry(0.1, 0.17, 1, 7); g.translate(0, 0.5, 0); return g; })();
  DG.pine = merge([at(new THREE.ConeGeometry(1.15, 1.7, 8), 0, 1.45), at(new THREE.ConeGeometry(0.9, 1.5, 8), 0, 2.35), at(new THREE.ConeGeometry(0.58, 1.25, 8), 0, 3.15)]);
  DG.spruce = merge([at(new THREE.ConeGeometry(1.0, 1.5, 9), 0, 1.3), at(new THREE.ConeGeometry(0.85, 1.4, 9), 0, 2.1), at(new THREE.ConeGeometry(0.68, 1.3, 9), 0, 2.85), at(new THREE.ConeGeometry(0.5, 1.2, 9), 0, 3.55), at(new THREE.ConeGeometry(0.3, 1.0, 9), 0, 4.2)]);
  DG.round = merge([at(new THREE.IcosahedronGeometry(1.05, 1), 0, 2.3), at(new THREE.IcosahedronGeometry(0.78, 1), 0.62, 1.95, 0.2), at(new THREE.IcosahedronGeometry(0.72, 1), -0.58, 2.05, -0.15), at(new THREE.IcosahedronGeometry(0.6, 1), 0.1, 2.95, 0.1)]);
  DG.birch = merge([at(new THREE.IcosahedronGeometry(0.75, 1), 0, 3.0), at(new THREE.IcosahedronGeometry(0.6, 1), 0.35, 2.6, 0.2), at(new THREE.IcosahedronGeometry(0.55, 1), -0.32, 2.7, -0.15), at(new THREE.IcosahedronGeometry(0.45, 1), 0.05, 3.6, 0.05)]);
  DG.bush = merge([at(new THREE.IcosahedronGeometry(0.55, 1), 0, 0.35), at(new THREE.IcosahedronGeometry(0.42, 1), 0.45, 0.28, 0.1), at(new THREE.IcosahedronGeometry(0.4, 1), -0.42, 0.25, -0.05)]);
  DG.rock = (() => { const g = new THREE.DodecahedronGeometry(1, 0), p = g.attributes.position, m = {}; for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(2)},${p.getY(i).toFixed(2)},${p.getZ(i).toFixed(2)}`; if (!m[k]) m[k] = 0.72 + Math.random() * 0.55; const f = m[k]; p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.72, p.getZ(i) * f); } g.computeVertexNormals(); return g; })();
  DG.tuft = merge([at(new THREE.ConeGeometry(0.035, 0.34, 3), 0, 0.17, 0, 0.18), at(new THREE.ConeGeometry(0.035, 0.28, 3), 0.05, 0.14, 0.03, -0.25), at(new THREE.ConeGeometry(0.03, 0.3, 3), -0.04, 0.15, -0.02, 0.05), at(new THREE.ConeGeometry(0.03, 0.24, 3), 0.0, 0.12, 0.05, -0.1), at(new THREE.ConeGeometry(0.03, 0.32, 3), 0.03, 0.16, -0.05, 0.3)]);
  DG.flower = merge([at(new THREE.IcosahedronGeometry(0.055, 0), 0, 0.2), segGeo([0, 0, 0], [0, 0.18, 0], 0.008, 4)]);
  DG.post = (() => { const g = new THREE.BoxGeometry(0.12, 1, 0.12); g.translate(0, 0.5, 0); return g; })();
  DG.rpost = (() => { const g = new THREE.BoxGeometry(0.1, 0.9, 0.14); g.translate(0, 0.45, 0); return g; })();
  DG.rail = (() => { const g = new THREE.BoxGeometry(1, 0.075, 0.055); g.translate(0.5, 0, 0); return g; })();
  DG.bale = (() => { const g = new THREE.CylinderGeometry(0.46, 0.46, 1.2, 16); g.rotateZ(Math.PI / 2); return g; })();
  DG.log = (() => { const g = new THREE.CylinderGeometry(0.17, 0.17, 1, 14); g.rotateX(Math.PI / 2); return g; })();
  DM.trunk = std({ color: '#ffffff', roughness: 0.92 });
  DM.leaf = std({ color: '#ffffff', roughness: 0.85, flatShading: true });
  DM.rock = std({ color: '#ffffff', roughness: 0.9, flatShading: true });
  DM.tuft = std({ color: '#ffffff', roughness: 0.9 });
  DM.wood = std({ color: '#9a6a3a', roughness: 0.85 });
  DM.bale = std({ color: '#ffffff', roughness: 0.95 });
  DM.log = [std({ color: '#5e4128', roughness: 0.95 }), std({ color: '#c9a06a', roughness: 0.8 }), std({ color: '#c9a06a', roughness: 0.8 })];
  DM.post = std({ color: '#5c6168', roughness: 0.6, metalness: 0.4 });
  DG.house = {};
}
const PINE_C = ['#2f6b2a', '#3a7d32', '#2a5e2a', '#356f2c'].map(c => new THREE.Color(c));
const ROUND_C = ['#4f9a35', '#5fae3f', '#6dbb47', '#82c24b', '#4a8f33'].map(c => new THREE.Color(c));
const BIRCH_C = ['#86c34e', '#9ccc55', '#78b845'].map(c => new THREE.Color(c));
const TUFT_C = ['#4e9f2c', '#5cb338', '#6ec244', '#3f8f27'].map(c => new THREE.Color(c));
const FLOWER_C = ['#ffffff', '#ffd84a', '#ff7aa8', '#b58cff', '#ff9d3a', '#5aa0ff'].map(c => new THREE.Color(c));
const ROCK_C = ['#8c8f96', '#9da1a8', '#7c7f86', '#a8a49a'].map(c => new THREE.Color(c));
const BALE_C = ['#d9b24c', '#cfa641', '#e2c060'].map(c => new THREE.Color(c));
const TRUNK_C = new THREE.Color('#7a4f2a'), BIRCHT_C = new THREE.Color('#ece8de');
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new V3(), _s = new V3(), XV = new V3(1, 0, 0);
const _white = new THREE.Color('#ffffff');
function inst(geo, mat, list, cast) {
  if (!list.length) return null;
  const im = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach((it, i) => {
    if (it.q) _q.copy(it.q); else { _e.set(it.rx || 0, it.ry || 0, it.rz || 0, 'YXZ'); _q.setFromEuler(_e); }
    _p.set(it.x, it.y, it.z); _s.set(it.sx ?? it.s, it.sy ?? it.s, it.sz ?? it.s); _m4.compose(_p, _q, _s);
    im.setMatrixAt(i, _m4); im.setColorAt(i, it.c || _white);
  });
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  im.castShadow = !!cast; im.receiveShadow = true; im.frustumCulled = false;
  return im;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
function bannerTex(text, start) {
  return canvasTex(512, 128, (x, W, H) => {
    x.fillStyle = start ? '#1f6fe0' : '#13284a'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#13284a' : '#ffffff'; x.fillRect(i * 32, j * 13, 32, 13); x.fillRect(i * 32, H - 26 + j * 13, 32, 13); }
    x.fillStyle = start ? '#ffffff' : '#ffc400'; x.font = "70px 'Lilita One','Arial Black',sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, H / 2 + 4);
  });
}
function buildGate(s, text, start, grp, disp) {
  const g = new THREE.Group(); trackPos(s, 0, C.prof(s), g.position); g.rotation.y = -C.heading(s); grp.add(g);
  const w = start ? 7.4 : 5.6, tx = bannerTex(text, start), fm = std({ map: tx, roughness: 0.6 }), sm = std({ color: start ? '#1f6fe0' : '#13284a', roughness: 0.6 });
  const ban = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, w), [fm, fm, sm, sm, sm, sm]); ban.position.y = 3.75; ban.castShadow = true; g.add(ban);
  const pg = merge([at(new THREE.CylinderGeometry(0.15, 0.17, 4.7, 14), 0, 2.35, -6.7), at(new THREE.CylinderGeometry(0.15, 0.17, 4.7, 14), 0, 2.35, 6.7), at(new THREE.BoxGeometry(0.26, 0.26, 13.7), 0, 4.55, 0),
    at(new THREE.BoxGeometry(0.03, 0.22, 0.03), 0, 4.35, w / 2 - 0.3), at(new THREE.BoxGeometry(0.03, 0.22, 0.03), 0, 4.35, -w / 2 + 0.3)]);
  mk(pg, MAT.dark, g);
  disp.push(tx, fm, sm, ban.geometry, pg);
  if (start) {
    const chk = canvasTex(64, 640, (x) => { for (let j = 0; j < 20; j++) for (let i = 0; i < 2; i++) { x.fillStyle = (i + j) % 2 ? '#13284a' : '#ffffff'; x.fillRect(i * 32, j * 32, 32, 32); } });
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 10), std({ map: chk, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    line.rotation.x = -Math.PI / 2; line.position.y = 0.02; line.receiveShadow = true; g.add(line);
    disp.push(chk, line.geometry, line.material);
  }
}
const WOOD = [new THREE.Color('#c38c45'), new THREE.Color('#ae7834')], WSIDE = new THREE.Color('#7a4f22'), WLIP = new THREE.Color('#e5484d');
function buildRamp(R, grp, disp) {
  const pos = [], col = [], P = (s, u, y) => trackPos(s, u, y, new V3());
  const put = (vs, cl) => { for (const v of vs) { pos.push(v.x, v.y, v.z); col.push(cl.r, cl.g, cl.b); } };
  const quad = (a, b, c, d, cl) => put([a, b, c, a, c, d], cl);
  const top = d => R.H * Math.pow(d / R.L, 1.6), uL = R.u - R.W / 2, uR = R.u + R.W / 2, n = 12;
  for (let i = 0; i < n; i++) {
    const d0 = R.L * i / n, d1 = R.L * (i + 1) / n, s0 = R.s0 + d0, s1 = R.s0 + d1, y0 = C.prof(s0), y1 = C.prof(s1);
    const a = P(s0, uL, y0 + top(d0)), b = P(s0, uR, y0 + top(d0)), c = P(s1, uR, y1 + top(d1)), d = P(s1, uL, y1 + top(d1));
    quad(a, b, c, d, i === n - 1 ? WLIP : WOOD[i & 1]);
    quad(P(s0, uL, y0 - 0.05), a, d, P(s1, uL, y1 - 0.05), WSIDE);
    quad(P(s0, uR, y0 - 0.05), P(s1, uR, y1 - 0.05), c, b, WSIDE);
  }
  const sL = R.s0 + R.L, sG = sL + 0.9, yl = C.prof(sL) + R.H, yg = C.prof(sG) - 0.03;
  const lL = P(sL, uL, yl), lR = P(sL, uR, yl), gL = P(sG, uL, yg), gR = P(sG, uR, yg);
  quad(lL, lR, gR, gL, WSIDE);
  put([P(sL, uL, C.prof(sL) - 0.05), lL, gL], WSIDE); put([P(sL, uR, C.prof(sL) - 0.05), gR, lR], WSIDE);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, M_RAMP); m.castShadow = true; m.receiveShadow = true; grp.add(m); disp.push(g);
}
// Bånd langs løypa (kantstein, veioppmerking, rekkverk)
function ribbon(s0, s1, ds, prof, colorAt, mat, grp, disp, cast) {
  const pos = [], col = [], A = new V3(), B = new V3(), Cc = new V3(), D = new V3(), cl = new THREE.Color();
  for (let s = s0; s < s1 - 1e-6; s += ds) {
    const sb = Math.min(s1, s + ds), ya = C.prof(s) + C.dip(s), yb = C.prof(sb) + C.dip(sb);
    if (!colorAt(s + ds / 2, cl)) continue;
    for (let j = 0; j < prof.length - 1; j++) {
      const [u0, h0] = prof[j], [u1, h1] = prof[j + 1];
      trackPos(s, u0, ya + h0, A); trackPos(s, u1, ya + h1, B); trackPos(sb, u1, yb + h1, Cc); trackPos(sb, u0, yb + h0, D);
      for (const v of [A, B, Cc, A, Cc, D]) { pos.push(v.x, v.y, v.z); col.push(cl.r, cl.g, cl.b); }
    }
  }
  if (!pos.length) return;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = !!cast; grp.add(m); disp.push(g);
}
const CURB_R = new THREE.Color('#e5484d'), CURB_W = new THREE.Color('#f4f4f4'), MARK_Y = new THREE.Color('#f2c230'), MARK_W = new THREE.Color('#f2f2f2'), RAIL_C = new THREE.Color('#ffffff');
function houseTemplate(kind) {
  if (DG.house[kind]) return DG.house[kind];
  const g = new THREE.Group(), wallC = { red: '#a8322a', white: '#efece4', yellow: '#e2b850', blue: '#6f8fa8', boat: '#9c2f27' }[kind];
  const boat = kind === 'boat', W = boat ? 3.2 : 4.6, D = boat ? 4.2 : 3.6, H = boat ? 2.2 : 2.7;
  mk(at(new THREE.BoxGeometry(W, H, D), 0, H / 2), std({ color: wallC, roughness: 0.8 }), g);
  const roof = new THREE.Shape(); roof.moveTo(-W / 2 - 0.3, 0); roof.lineTo(0, 1.5); roof.lineTo(W / 2 + 0.3, 0); roof.closePath();
  const rg = extrude(roof, D + 0.4, 0.02); rg.translate(0, H, 0);
  mk(rg, std({ color: boat ? '#2b2b30' : '#5d7a36', roughness: 0.95 }), g);
  const trim = std({ color: '#f4f2ea', roughness: 0.6 }), glass = std({ color: '#25303a', roughness: 0.2, metalness: 0.3 });
  if (!boat) {
    for (const x of [-1.2, 1.2]) { mk(at(new THREE.BoxGeometry(0.9, 0.95, 0.06), x, 1.55, D / 2 + 0.02), trim, g, false); mk(at(new THREE.BoxGeometry(0.72, 0.78, 0.07), x, 1.55, D / 2 + 0.03), glass, g, false); }
    mk(at(new THREE.BoxGeometry(0.9, 1.9, 0.07), 0, 0.95, D / 2 + 0.03), std({ color: '#3d2a1c', roughness: 0.7 }), g, false);
    mk(at(new THREE.BoxGeometry(0.4, 1.2, 0.4), W / 4, H + 1.0, 0), std({ color: '#7a3b2e', roughness: 0.9 }), g);
  } else mk(at(new THREE.BoxGeometry(0.06, 1.7, 2.2), W / 2 + 0.03, 0.85, 0), std({ color: '#5a1d18', roughness: 0.8 }), g, false);
  DG.house[kind] = g; return g;
}
function boatMesh() {
  if (DG.boat) return DG.boat.clone();
  const g = new THREE.Group();
  const hull = shapeOf([[-2.2, 0.4], [2.4, 0.4], [1.9, -0.25], [-1.9, -0.3]]);
  mk(extrude(hull, 1.4, 0.15), std({ color: '#f2f0ea', roughness: 0.5 }), g);
  mk(segGeo([0.2, 0.4, 0], [0.2, 5.2, 0], 0.05, 8), std({ color: '#d8d8d8', metalness: 0.5, roughness: 0.4 }), g);
  const sl = new THREE.BufferGeometry(); sl.setAttribute('position', new THREE.Float32BufferAttribute([0.25, 0.8, 0, 0.25, 5.0, 0, 2.0, 0.85, 0, 0.15, 0.8, 0, -1.6, 0.85, 0, 0.15, 4.4, 0], 3)); sl.computeVertexNormals();
  mk(sl, std({ color: '#fbfaf6', roughness: 0.8, side: THREE.DoubleSide }), g);
  DG.boat = g; return g.clone();
}
function buildChunk(ci) {
  if (save.track === 'mountain') return buildChunkMtn(ci);
  if (save.track === 'winter') return buildChunkWin(ci);
  const s0 = ci * CH, Q = QUAL[save.set.q], hi = Q.hires, tex = !!Q.tex && !!TEX.size, fj = save.track === 'fjord';
  const r = rng(ci * 7919 + (fj ? 5 : 13)), grp = new THREE.Group(), disp = [], pick = a => a[(r() * a.length) | 0];
  const col = new THREE.Color(), UL = hi ? UL_HI : UL_LO, nu = UL.length, ds = hi ? 0.5 : 1, ns = Math.round(CH / ds);
  const BGc = new Map(), bgAt = s => { const k = Math.round(s); if (!BGc.has(k)) BGc.set(k, C.bgH(k)); return BGc.get(k); };
  const hy = (s, u) => Math.abs(u) <= 5.6 ? C.groundVis(s, u) : C.sideH(s, u, bgAt(s));
  // ---- Bakken ----
  {
    const N = (ns + 1) * nu, pos = new Float32Array(N * 3), cols = new Float32Array(N * 3), uvs = new Float32Array(N * 2), mix = new Float32Array(N * 3), idx = [];
    let k = 0;
    for (let i = 0; i <= ns; i++) {
      const s = s0 + i * ds; C.center(s, _c); const h = C.heading(s), sn = Math.sin(h), cs = Math.cos(h), bg = bgAt(s), stripe = Math.floor((s - C.STARTX) / 6) & 1;
      for (let j = 0; j < nu; j++, k++) {
        const u0 = UL[j], u = compU(s, u0), a = Math.abs(u0);
        const y = a <= 5.0 ? C.groundVis(s, u) : a <= 5.6 ? C.prof(s) + C.dip(s) - (a - 5.0) * 0.05 : C.sideH(s, u, bg);
        pos[k * 3] = _c.x - sn * u; pos[k * 3 + 1] = y; pos[k * 3 + 2] = _c.z + cs * u;
        uvs[k * 2] = u / 2.5; uvs[k * 2 + 1] = s / 2.5;
        const n = C.noise(s * 0.21 + u * 0.37) * 0.5 + 0.5, n2 = C.noise(s * 0.9 + u * 1.3 + 40) * 0.5 + 0.5;
        let md = 0, mm = 0, ma = 0;
        if (!fj) {
          if (a < 5.0) {
            const rc = 1.6 * C.noise(s * 0.018 + 5), du = Math.abs(u - rc), rut = Math.exp(-((du - 0.95) ** 2) / 0.09) * (0.55 + 0.45 * (C.noise(s * 0.3 + u) * 0.5 + 0.5));
            md = 0.93 - 0.5 * Math.exp(-((u - rc) ** 2) / 0.3) * (0.55 + 0.45 * n2) - 0.35 * smooth(4.35, 5.0, a) * n + rut * 0.15; mm = C.mudW(s, u);
          }
          else if (a <= 5.6) { md = 0.85; mm = C.mudW(s, u) * 0.6; }
          else { md = smooth(0.62, 0.92, C.noise(s * 0.05 + u * 0.09 + 3) * 0.5 + 0.5) * 0.45; mm = C.mudW(s, u) * 0.8; }
        } else {
          if (a < 4.7) ma = 1;
          else if (a <= 5.6) md = 0.95;
          else if (u0 < 0) md = clamp(0.35 + smooth(1, 8, a - 5.6) * 0.55 + (n - 0.5) * 0.5, 0, 1);
          else md = clamp(smooth(SEA + 3.5, SEA + 0.4, y) * 0.95 + smooth(0.65, 0.95, n2) * 0.35, 0, 1);
        }
        md = clamp(md, 0, 1); mm = clamp(mm, 0, 1);
        mix[k * 3] = md; mix[k * 3 + 1] = mm; mix[k * 3 + 2] = ma;
        if (tex) {
          const v = 0.88 + n * 0.2; col.setRGB(v, v, v);
          if (fj && a > 5.6 && md > 0.3) col.setRGB(v * 0.82, v * 0.86, v * 0.95);
          if (a > 12) col.r *= 1 + 0.06 * smooth(14, 36, a);
        } else if (!fj) {
          col.copy(a < 5 ? (stripe ? PALM.gA : PALM.gB) : PALM.s1);
          if (a > 5.6) col.lerp(PALM.s2, n).lerp(PALM.s3, n2 * 0.4).lerp(PALM.hi, smooth(14, 36, a) * 0.45);
          col.lerp(a <= 5.6 && a >= 5 ? PALM.curb : PALM.dirt, md).lerp(PALM.mud, mm).multiplyScalar(0.92 + n * 0.16);
        } else {
          col.copy(PALF.grass).lerp(u0 < 0 && a > 5.6 ? PALF.rock : PALF.shore, md).lerp(PALF.asph, ma);
          if (a > 4.7 && a <= 5.6) col.copy(PALF.grav);
          col.multiplyScalar(0.9 + n * 0.18);
        }
        cols[k * 3] = col.r; cols[k * 3 + 1] = col.g; cols[k * 3 + 2] = col.b;
      }
    }
    for (let i = 0; i < ns; i++) for (let j = 0; j < nu - 1; j++) { const a = i * nu + j, b = (i + 1) * nu + j; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); g.setAttribute('aMix', new THREE.BufferAttribute(mix, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, tex ? landTexMat() : M_LAND); m.receiveShadow = true; grp.add(m); disp.push(g);
  }
  const P3 = new V3(), place = (s, u, y) => { trackPos(s, u, y, P3); return { x: P3.x, y: P3.y, z: P3.z }; };
  const trunks = [], pines = [], spruces = [], rounds = [], birches = [], bushes = [], rocks = [], tufts = [], flowers = [], posts = [], rails = [], bales = [], logs = [];
  const startOK = s0 + CH > C.STARTX - 40, wet = s => !fj && C.dip(s) < -0.02;
  if (!fj && startOK) {
    // Kantstein som følger bakken både sideveis og opp og ned
    for (const sd of [-1, 1]) {
      const pr = [[5.0, 0.004], [5.06, 0.075], [5.32, 0.075], [5.38, 0.004]].map(([u, h]) => [sd * u, h]); if (sd < 0) pr.reverse();
      ribbon(s0, s0 + CH, ds, pr, (s, cl) => { cl.copy(Math.floor(s - C.STARTX) & 1 ? CURB_W : CURB_R); return true; }, M_CURB, grp, disp, false);
    }
    // Gjerde
    for (let s = Math.ceil(s0 / 2.5) * 2.5; s < s0 + CH; s += 2.5) {
      for (const sd of [-1, 1]) {
        const u = sd * 6.4, p0 = place(s, u, hy(s, u)), p1 = place(s + 2.5, u, hy(s + 2.5, u));
        posts.push({ ...p0, y: p0.y - 0.1, s: 1, sy: 1.05, ry: -C.heading(s) + r() * 0.2 });
        const dir = new V3(p1.x - p0.x, p1.y - p0.y, p1.z - p0.z), L = dir.length(); dir.multiplyScalar(1 / L);
        const q = new THREE.Quaternion().setFromUnitVectors(XV, dir);
        for (const hh of [0.42, 0.8]) rails.push({ x: p0.x, y: p0.y + hh, z: p0.z, q, s: 1, sx: L });
      }
    }
    for (let s = s0 + 2; s < s0 + CH; s += 10) if (s > C.STARTX + 20 && r() < 0.3) { const sd = r() < 0.5 ? -1 : 1, h = C.heading(s); for (let b = 0; b < 1 + ((r() * 2) | 0); b++) { const ss = s + b * 1.25; if (wet(ss) || C.mudW(ss, sd * 5.95) > 0.3) continue; bales.push({ ...place(ss, sd * 5.95, C.prof(ss) + C.dip(ss) + 0.45), ry: -h, s: 1, c: pick(BALE_C) }); } }
  }
  if (fj && startOK) {
    // Veioppmerking: gul stiplet midtlinje og hvite kantlinjer
    ribbon(s0, s0 + CH, 1, [[-0.08, 0.012], [0.08, 0.012]], (s, cl) => { if (((s - C.STARTX) % 12 + 12) % 12 > 4) return false; cl.copy(MARK_Y); return true; }, M_MARK, grp, disp);
    for (const sd of [-1, 1]) { const pr = [[sd * 4.45, 0.012], [sd * 4.6, 0.012]]; if (sd < 0) pr.reverse(); ribbon(s0, s0 + CH, ds, pr, (s, cl) => { cl.copy(MARK_W); return true; }, M_MARK, grp, disp); }
    // Rekkverk på begge sider
    for (const sd of [-1, 1]) {
      const pr = [[sd * 5.4, 0.55], [sd * 5.46, 0.66], [sd * 5.4, 0.77], [sd * 5.46, 0.88]];
      ribbon(s0, s0 + CH, 1, pr, (s, cl) => { cl.copy(RAIL_C); return true; }, M_RAIL, grp, disp, true);
      for (let s = Math.ceil(s0 / 2) * 2; s < s0 + CH; s += 2) posts.push({ ...place(s, sd * 5.52, C.prof(s) - 0.05), s: 1, ry: -C.heading(s) });
    }
  }
  // Gårder og kyr
  const fz = !fj ? placeFarm({ s0, r: rng(ci * 31337 + 5), hy, grp, disp, ci }) : []; FARMZ.set(ci, fz);
  const inFarm = (s, u) => { if (!fz.length) return false; trackPos(s, u, 0, _fzp); return fz.some(z => (z.x - _fzp.x) ** 2 + (z.z - _fzp.z) ** 2 < z.r * z.r); };
  // Trær og planter
  for (let k = 0; k < Math.round((fj ? 12 : 9) * Q.deco); k++) { const s = s0 + r() * CH, u = compU(s, (r() < 0.5 ? -1 : 1) * (7 + r() * 27)); rocks.push({ ...place(s, u, hy(s, u) - 0.1), s: (fj ? 0.4 : 0.25) + r() * (fj ? 1.2 : 0.7), ry: r() * 6, rx: r() * 0.4, c: pick(ROCK_C) }); }
  let vlod = null;
  if (!Q.veg) {
    const nTree = Math.round((fj ? 13 : 20) * Q.deco);
    for (let k = 0; k < nTree; k++) {
      const s = s0 + r() * CH, sd = fj ? (r() < 0.55 ? -1 : 1) : (r() < 0.5 ? -1 : 1);
      const u = compU(s, sd * (fj ? 8 + Math.pow(r(), 0.9) * 27 : 11.5 + Math.pow(r(), 0.8) * 24)), y = hy(s, u);
      if ((fj && y < SEA + 0.6) || wet(s) || inFarm(s, u) || (s > -45 && s < 30 && Math.abs(u) < 25)) continue;
      const p = place(s, u, y - 0.05), sc = 0.85 + r() * 0.8, kind = r();
      if (kind < (fj ? 0.35 : 0.28)) { trunks.push({ ...p, s: sc, sy: sc * 0.9, c: TRUNK_C }); pines.push({ ...p, s: sc, ry: r() * 6, c: pick(PINE_C) }); }
      else if (kind < (fj ? 0.6 : 0.48)) { trunks.push({ ...p, s: sc * 0.9, sy: sc * 1.0, c: TRUNK_C }); spruces.push({ ...p, s: sc * 1.05, sy: sc * 1.25, ry: r() * 6, c: pick(PINE_C) }); }
      else if (kind < (fj ? 0.92 : 0.7)) { trunks.push({ ...p, s: sc * 0.75, sy: sc * 2.4, c: BIRCHT_C }); birches.push({ ...p, s: sc, ry: r() * 6, c: pick(BIRCH_C) }); }
      else { trunks.push({ ...p, s: sc * 1.1, sy: sc * 1.7, c: TRUNK_C }); rounds.push({ ...p, s: sc, ry: r() * 6, c: pick(ROUND_C) }); }
    }
    for (let k = 0; k < Math.round((fj ? 4 : 10) * Q.deco); k++) { const s = s0 + r() * CH, u = compU(s, (r() < 0.5 ? -1 : 1) * (7.3 + r() * 4.2)), y = hy(s, u); if ((fj && y < SEA + 0.4) || wet(s)) continue; bushes.push({ ...place(s, u, y - 0.08), s: 0.55 + r() * 0.6, ry: r() * 6, c: pick(ROUND_C) }); }
    const nT = Math.round((fj ? 40 : 80) * Q.grass);
    for (let k = 0; k < nT; k++) { const s = s0 + r() * CH, u = compU(s, (r() < 0.5 ? -1 : 1) * (5.65 + Math.pow(r(), 1.5) * 12)), y = hy(s, u); if ((fj && (y < SEA + 0.3 || (u < 0 && Math.abs(u) > 8))) || wet(s)) continue; tufts.push({ ...place(s, u, y), s: 0.8 + r() * 0.8, ry: r() * 6, c: pick(TUFT_C) }); }
    for (let k = 0; k < Math.round((fj ? 10 : 30) * Q.grass); k++) { const s = s0 + r() * CH, u = compU(s, (r() < 0.5 ? -1 : 1) * (6 + r() * 14)), y = hy(s, u); if ((fj && y < SEA + 0.3) || wet(s)) continue; flowers.push({ ...place(s, u, y), s: 0.8 + r() * 0.6, ry: r() * 6, c: pick(FLOWER_C) }); }
  } else {
    const vr = rng(ci * 104729 + 77);
    vlod = () => vegChunk({ s0, r: vr, hy, place, grp, disp, Q, kind: fj ? 'fjord' : 'meadow', wet, compU, uMax: 34,
      skip: fj ? (s, u, y) => y < SEA + 0.6 : (s, u) => inFarm(s, u),
      grassOK: fj ? (s, u) => Math.abs(u) < 5.75 ? 0 : (u < -8.5 && C.noise(s * 0.31 + u * 0.47) < 0.15) ? 0 : 1
        : (s, u) => { const a = Math.abs(u); if (a >= 4.95 && a <= 5.5) return 0; if (C.mudW(s, u) > 0.28) return 0; if (a < 4.95) return Math.abs(u - 1.6 * C.noise(s * 0.018 + 5)) < 0.4 && !C.surfAt(s, u) && C.noise(s * 0.2) > -0.2 ? 0.32 : 0; return 1; },
      grassK: fj ? 0.55 : 1, flowerK: fj ? 0.4 : 1 });
  }
  // Hinder: stokker, hoppkanter, pytter og bekker
  if (!fj) {
    const k0 = Math.floor(s0 / C.SEG) - 1;
    for (let kk = k0; kk <= k0 + 2; kk++) for (const f of C.featList(kk)) {
      if (f.s0 < s0 || f.s0 >= s0 + CH) continue;
      if (f.type === 'ramp') buildRamp(f, grp, disp);
      else if (f.type === 'boulder') rocks.push({ ...place(f.s0, f.u, C.prof(f.s0) - 0.08), sx: f.W * 0.5, sy: f.H * 1.35, sz: f.L * 0.55, ry: -C.heading(f.s0) + Math.PI / 2, rx: 0, c: pick(ROCK_C) });
      else if (f.type === 'log') { const sc = f.branch ? 0.68 : f.H / 0.3, y = C.prof(f.s0) + 0.15 * sc; logs.push({ ...place(f.s0, f.u, y), ry: -C.heading(f.s0) + (f.branch ? (r() - 0.5) * 0.35 : 0), rx: 0, s: sc, sz: f.W }); if (f.branch) for (let q = 0; q < 3; q++) { const ss = f.s0 + (r() - 0.5) * 0.5, uu = f.u + (r() - 0.5) * f.W * 0.8; logs.push({ ...place(ss, uu, C.prof(ss) + 0.06), ry: -C.heading(f.s0) + (r() - 0.5) * 1.6 + 1.2, rx: 0, s: 0.3, sz: 0.5 + r() * 0.6 }); } }
      else if (f.type === 'stone') rocks.push({ ...place(f.s0, f.u, C.prof(f.s0) - 0.05), s: f.W * 0.48, sy: 0.42, sz: 0.62, ry: -C.heading(f.s0) + 1.57, rx: 0, c: pick(ROCK_C) });
      else if (f.type === 'puddle') {
        const sc = f.s0 + f.L / 2, g = new THREE.CircleGeometry(1, 32), pa = g.attributes.position, uv = g.attributes.uv;
        for (let q = 0; q < pa.count; q++) { const ss = sc + pa.getX(q) * f.L / 2 * 0.95, uu = f.u - pa.getY(q) * f.W / 2 * 0.95; trackPos(ss, uu, C.prof(ss) - 0.022, P3); pa.setXYZ(q, P3.x, P3.y, P3.z); uv.setXY(q, uu / 3, ss / 3); }
        g.computeVertexNormals(); const w = new THREE.Mesh(g, M_WATER); w.receiveShadow = true; w.renderOrder = 1; grp.add(w); disp.push(g);
      } else if (f.type === 'creek') {
        const sc = f.s0 + f.L / 2, HS = (f.L + 3) / 2 * 0.86, us = [];
        for (let u = -34; u <= 34.01; u += Math.abs(u) < 7 ? 0.5 : 1.5) us.push(u);
        const NS = 12, pos = [], uvs = [], idx = [], edge = [];
        for (let i = 0; i <= NS; i++) {
          const t = i / NS * 2 - 1, ss = sc + t * HS;
          for (const u0 of us) { const uu = compU(ss, u0), y = hy(sc, compU(sc, u0)) + 0.3; trackPos(ss, uu, y, P3); pos.push(P3.x, P3.y, P3.z); uvs.push(u0 / 3, ss / 3); edge.push(Math.abs(t)); }
        }
        const nu2 = us.length; for (let i = 0; i < NS; i++) for (let j = 0; j < nu2 - 1; j++) { const a = i * nu2 + j, b = a + nu2; idx.push(a, a + 1, b, a + 1, b + 1, b); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('aE', new THREE.Float32BufferAttribute(edge, 1)); g.setIndex(idx); g.computeVertexNormals();
        const w = new THREE.Mesh(g, M_CREEK); w.receiveShadow = true; w.renderOrder = 1; grp.add(w); disp.push(g);
        for (let q = 0; q < 10; q++) { const ss = sc + (r() - 0.5) * (f.L + 4), u = compU(ss, (r() < 0.5 ? -1 : 1) * (5.8 + r() * 10)); rocks.push({ ...place(ss, u, hy(ss, u) - 0.1), s: 0.2 + r() * 0.35, ry: r() * 6, c: pick(ROCK_C) }); }
      }
    }
  } else {
    // Hus og naust ved fjorden, båter, fossefall
    if (r() < 0.55) {
      for (let tries = 0; tries < 8; tries++) {
        const s = s0 + 3 + r() * (CH - 6), u = compU(s, 15 + r() * 16), y = hy(s, u);
        if (y > SEA + 0.9 && y < SEA + 9) { const h = houseTemplate(pick(['red', 'white', 'yellow', 'red', 'blue'])).clone(); trackPos(s, u, y - 0.2, h.position); h.rotation.y = -C.heading(s) + (r() < 0.5 ? 0 : Math.PI / 2) + (r() - 0.5) * 0.3; grp.add(h); break; }
      }
    }
    if (r() < 0.35) {
      for (let tries = 0; tries < 10; tries++) {
        const s = s0 + 3 + r() * (CH - 6), u = compU(s, 18 + r() * 18), y = hy(s, u);
        if (Math.abs(y - SEA) < 0.6) { const h = houseTemplate('boat').clone(); trackPos(s, u, SEA - 0.3, h.position); h.rotation.y = -C.heading(s) + Math.PI / 2; grp.add(h); break; }
      }
    }
    if (r() < 0.18) { const b = boatMesh(), s = s0 + r() * CH; trackPos(s, 55 + r() * 90, SEA - 0.05, b.position); b.rotation.y = r() * 6; grp.add(b); }
    if (ci % 11 === 4) {
      const s = s0 + CH / 2, h = C.heading(s), top = C.sideH(s, compU(s, -15), bgAt(s)), base = C.prof(s) + 0.3;
      const A = trackPos(s, compU(s, -15), top, new V3()), B = trackPos(s, -6.3, base, new V3());
      const T = new V3(Math.cos(h), 0, Math.sin(h)).multiplyScalar(1.1), g = new THREE.BufferGeometry(), len = A.distanceTo(B) / 6;
      const v = [A.clone().sub(T), A.clone().add(T), B.clone().add(T), B.clone().sub(T)];
      g.setAttribute('position', new THREE.Float32BufferAttribute([...v[0].toArray(), ...v[1].toArray(), ...v[2].toArray(), ...v[0].toArray(), ...v[2].toArray(), ...v[3].toArray()], 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, len, 1, len, 1, 0, 0, len, 1, 0, 0, 0], 2)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, M_FALL); m.renderOrder = 2;
      grp.add(m); disp.push(g); grp.userData.fall = { s, u: -9 };
      for (let q = 0; q < 6; q++) rocks.push({ ...place(s + (r() - 0.5) * 4, -6 - r() * 1.5, base - 0.4), s: 0.3 + r() * 0.5, ry: r() * 6, c: pick(ROCK_C) });
    }
  }
  const leafMat = DM.leaf, tuftMat = DM.tuft;
  for (const im of [inst(DG.trunk, DM.trunk, trunks, true), inst(DG.pine, leafMat, pines, true), inst(DG.spruce, leafMat, spruces, true), inst(DG.round, leafMat, rounds, true), inst(DG.birch, leafMat, birches, true), inst(DG.bush, leafMat, bushes, true),
    inst(Q.veg ? VEG.boulder[1] : DG.rock, Q.veg ? VEG.mat.rock : DM.rock, rocks, true), inst(DG.tuft, tuftMat, tufts, false), inst(DG.flower, tuftMat, flowers, false), inst(fj ? DG.rpost : DG.post, fj ? DM.post : DM.wood, posts, true), inst(DG.rail, DM.wood, rails, true), inst(DG.bale, DM.bale, bales, true), inst(DG.log, DM.log, logs, true)]) {
    if (im) { grp.add(im); disp.push({ dispose: () => im.dispose() }); }
  }
  if (s0 <= C.STARTX + 16 && C.STARTX + 16 < s0 + CH) buildGate(C.STARTX + 16, 'START', true, grp, disp);
  if (!fj && s0 <= C.MEAD.END && C.MEAD.END < s0 + CH) buildGate(C.MEAD.END, save.set.lang === 'en' ? 'FINISH' : 'MÅL', false, grp, disp);
  const cc = trackPos(s0 + CH / 2, 0, C.prof(s0 + CH / 2), new V3());
  return { grp, disp, lod: null, vegFn: vlod, cx: cc.x, cz: cc.z };
}
const world = new THREE.Group(); scene.add(world);
const chunks = new Map();
function updateChunks(sx, all) {
  const a = Math.floor((sx - 50) / CH), b = Math.floor((sx + 285) / CH);
  let built = 0;
  for (let i = a; i <= b; i++) if (!chunks.has(i)) { if (!all && built >= 1) break; const ch = buildChunk(i); world.add(ch.grp); chunks.set(i, ch); built++; if (all && ch.vegFn) { ch.lod = ch.vegFn(); ch.vegFn = null; } }
  if (!built) for (let i = a; i <= b; i++) { const ch = chunks.get(i); if (ch && ch.vegFn) { ch.lod = ch.vegFn(); ch.vegFn = null; ch.lodNear = ch.grassOn = undefined; break; } }
  for (const [i, ch] of chunks) if (i < a - 1 || i > b + 1) { world.remove(ch.grp); ch.disp.forEach(d => d.dispose()); chunks.delete(i); FARMZ.delete(i); }
}
function clearChunks() { for (const [, ch] of chunks) { world.remove(ch.grp); ch.disp.forEach(d => d.dispose()); } chunks.clear(); FARMZ.clear(); }

// ================= Fjell, skyer og fjord =================
const far = new THREE.Group(), clouds = new THREE.Group(); scene.add(far, clouds);
const sea = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), M_SEA); sea.rotation.x = -Math.PI / 2; sea.position.y = SEA; sea.receiveShadow = true; scene.add(sea);
const M_MTN = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, fog: false });
const M_CLOUD = std({ color: '#ffffff', roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.42, flatShading: true, fog: false, transparent: true, opacity: 0.95 });
function buildFar() {
  while (far.children.length) { const m = far.children.pop(); m.geometry.dispose(); }
  while (clouds.children.length) { const m = clouds.children.pop(); m.geometry.dispose(); }
  const fj = save.track === 'fjord', mt = save.track === 'mountain', wi = save.track === 'winter', r = rng(fj ? 91 : mt ? 63 : wi ? 55 : 77);
  const mc = (fj ? ['#6d7f92', '#7a8ea2', '#62768b', '#839aaf'] : ['#7d93ad', '#8aa0b8', '#6f86a1', '#90a5b9']).map(c => new THREE.Color(c).lerp(HORIZON, 0.25)), snow = new THREE.Color('#f6f9ff').lerp(HORIZON, 0.15);
  const paint = (g, cl) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = cl.r; a[i * 3 + 1] = cl.g; a[i * 3 + 2] = cl.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const N = fj ? 46 : mt ? 60 : 40;
  // Fjellkjede rundt hele horisonten
  const rg = mt ? buildRange(2500, 4400, 560, 63, true) : wi ? buildRange(520, 1400, 300, 55, false, true) : buildRange(440, 1250, 235, fj ? 91 : 77);
  const rm = new THREE.Mesh(rg, M_RANGE); rm.position.y = mt ? 10 : wi ? 20 : -8; far.add(rm);
  M_RANGE.userData.hz.uHazeR.value.set(mt ? 2000 : 380, mt ? 5600 : 1300); M_RANGE.userData.hz.uHazeK.value = mt ? 0.42 : 0.62;
  const cg = new THREE.IcosahedronGeometry(1, 1);
  for (let k = 0; k < 26; k++) {
    const n = 4 + ((r() * 4) | 0), parts = [];
    for (let j = 0; j < n; j++) { const sc = 4 + r() * 5, q = cg.clone(); q.scale(sc * 1.3, sc * 0.8, sc); q.translate((j - n / 2) * 5 + r() * 2, r() * 2.4, r() * 3); parts.push(q); }
    const g = new THREE.Mesh(merge(parts), M_CLOUD), ang = r() * Math.PI * 2, R = 170 + r() * 220;
    g.position.set(Math.cos(ang) * R, 60 + r() * 40, Math.sin(ang) * R); g.rotation.y = r() * 6; clouds.add(g);
  }
  sea.visible = fj;
}

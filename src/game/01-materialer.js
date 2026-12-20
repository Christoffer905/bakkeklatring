// ================= Materialer =================
const std = o => new THREE.MeshStandardMaterial(o);
function paintMat() {
  const m = new THREE.MeshPhysicalMaterial({ color: '#1f6fe0', roughness: 0.33, metalness: 0.12, clearcoat: 1, clearcoatRoughness: 0.06 });
  const u = { uStripe: { value: new THREE.Color('#ffffff') }, uPat: { value: 0 }, uHalfZ: { value: 0.7 }, uFront: { value: 2 }, uBack: { value: -1.8 },
    uBand: { value: 0.12 }, uYMin: { value: -0.3 }, uYMax: { value: 0.46 }, uRaceY: { value: 0.25 } };
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vOP;\nvarying vec3 vON;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;\nvON = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vOP; varying vec3 vON;
uniform vec3 uStripe; uniform float uPat, uHalfZ, uFront, uBack, uBand, uYMin, uYMax, uRaceY;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  vec3 p = vOP; vec3 n = normalize(vON);
  float side = smoothstep(0.3, 0.6, abs(n.z));
  float top = smoothstep(0.25, 0.55, n.y);
  float zn = abs(p.z) / uHalfZ;
  float u = clamp((uFront - p.x) / (uFront - uBack), 0.0, 1.0);
  float yn = clamp((p.y - uYMin) / (uYMax - uYMin), 0.0, 1.0);
  float m = 0.0; vec3 col = uStripe;
  if (uPat > 0.5 && uPat < 1.5) {
    m = top * step(0.14, zn) * step(zn, 0.42) * step(uRaceY, p.y);
  } else if (uPat > 1.5 && uPat < 2.5) {
    float d = abs(p.y - uBand);
    m = side * max(step(d, 0.045), step(abs(p.y - uBand - 0.095), 0.014));
  } else if (uPat > 2.5 && uPat < 3.5) {
    float tg = 0.2 + 0.22 * abs(sin(yn * 9.0 + 1.3)) + 0.08 * sin(yn * 27.0);
    m = side * step(u, tg) * step(0.06, yn) * step(yn, 0.94);
    col = mix(vec3(1.0, 0.62, 0.05), uStripe, smoothstep(tg * 0.25, tg * 0.7, u));
  } else if (uPat > 3.5 && uPat < 4.5) {
    m = step(p.y, uBand);
  } else if (uPat > 4.5) {
    vec2 c = floor(vec2(p.x, p.y) / 0.14);
    m = side * mod(c.x + c.y, 2.0) * step(0.64, u);
  }
  diffuseColor.rgb = mix(diffuseColor.rgb, col, clamp(m, 0.0, 1.0));
}`);
  };
  m.customProgramCacheKey = () => 'paint-v1';
  return m;
}
const MAT = {
  paint: paintMat(),
  paintPlain: new THREE.MeshPhysicalMaterial({ color: '#1f6fe0', roughness: 0.33, metalness: 0.12, clearcoat: 1, clearcoatRoughness: 0.06 }),
  dark: std({ color: '#2a2e37', metalness: 0.6, roughness: 0.42 }),
  black: std({ color: '#17191e', roughness: 0.78 }),
  rubber: std({ color: '#1b1c20', roughness: 0.94 }),
  chrome: std({ color: '#f0f3f7', metalness: 1, roughness: 0.12 }),
  alu: std({ color: '#b8c0ca', metalness: 0.9, roughness: 0.32 }),
  rim: std({ color: '#c9ced6', metalness: 0.85, roughness: 0.24 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#cdeeff', transparent: true, opacity: 0.22, roughness: 0.04, metalness: 0, side: THREE.DoubleSide, depthWrite: false }),
  lamp: std({ color: '#fff7da', emissive: '#ffe7a0', emissiveIntensity: 2 }),
  tail: std({ color: '#ff4036', emissive: '#ff2a1a', emissiveIntensity: 1.4 }),
  helmet: new THREE.MeshPhysicalMaterial({ color: '#ffc400', roughness: 0.28, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05 }),
  visor: new THREE.MeshPhysicalMaterial({ color: '#1a1f2b', roughness: 0.06, metalness: 0.7, clearcoat: 1 }),
  suit: std({ color: '#ff8a1f', roughness: 0.78 }),
  pants: std({ color: '#2a2f3a', roughness: 0.85 }),
  boot: std({ color: '#e8ecf2', roughness: 0.55 }),
  glove: std({ color: '#1d2028', roughness: 0.7 }),
  stripe: std({ color: '#ffffff', roughness: 0.42 }),
  spring: std({ color: '#ffffff', roughness: 0.35, metalness: 0.45 }),
  seat: std({ color: '#191a1f', roughness: 0.6 }),
  caliper: std({ color: '#e5484d', roughness: 0.4, metalness: 0.3 }),
  gold: std({ color: '#d9a21b', metalness: 0.95, roughness: 0.28 }),
  plate: std({ color: '#f4f6f9', roughness: 0.45 }),
  carbon: std({ color: '#222429', roughness: 0.35, metalness: 0.4 })
};

// ================= Geometri-hjelpere =================
const V2 = THREE.Vector2, V3 = THREE.Vector3, UP = new V3(0, 1, 0);
function mk(geo, mat, parent, cast = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; if (parent) parent.add(m); return m; }
function merge(list) {
  const arr = list.map(g => g.index ? g.toNonIndexed() : g);
  for (const g of arr) { if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); }
  return mergeGeometries(arr, false);
}
function segGeo(a, b, r, radial = 10) {
  const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, radial, 1);
  g.translate(0, len / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()));
  g.translate(A.x, A.y, A.z);
  return g;
}
function capGeo(a, b, r) {
  const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), len = Math.max(0.001, d.length());
  const g = new THREE.CapsuleGeometry(r, len, 5, 12);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()));
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
  return g;
}
function tubeGeo(pts, r, seg = 40, radial = 8) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), seg, r, radial, false); }
function rbox(w, h, d, r = 0.03) {
  r = Math.min(r, w / 2 - 0.002, h / 2 - 0.002);
  const b = Math.min(r, d / 2 - 0.002) * 0.9, sw = w - 2 * b * 0.9, sh = h - 2 * b * 0.9, rr = Math.max(0.002, Math.min(r - b * 0.9, sw / 2 - 0.001, sh / 2 - 0.001));
  const s = new THREE.Shape(), x = -sw / 2, y = -sh / 2;
  s.moveTo(x + rr, y); s.lineTo(x + sw - rr, y); s.quadraticCurveTo(x + sw, y, x + sw, y + rr); s.lineTo(x + sw, y + sh - rr);
  s.quadraticCurveTo(x + sw, y + sh, x + sw - rr, y + sh); s.lineTo(x + rr, y + sh); s.quadraticCurveTo(x, y + sh, x, y + sh - rr);
  s.lineTo(x, y + rr); s.quadraticCurveTo(x, y, x + rr, y);
  const dd = Math.max(0.001, d - 2 * b);
  const g = new THREE.ExtrudeGeometry(s, { depth: dd, bevelEnabled: b > 0.001, bevelThickness: b, bevelSize: b * 0.9, bevelSegments: 3, curveSegments: 5 });
  g.translate(0, 0, -dd / 2);
  return g;
}
function at(g, x, y, z = 0, rz = 0, ry = 0) { if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); g.translate(x, y, z); return g; }
function shapeOf(pts) { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; }
function extrude(shape, depth, bevel, z0, seg = 3) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: seg, curveSegments: 24 });
  g.translate(0, 0, z0 === undefined ? -depth / 2 : z0);
  return g;
}
class Helix extends THREE.Curve {
  constructor(r, turns) { super(); this.r = r; this.n = turns; }
  getPoint(u, o = new V3()) { const a = u * Math.PI * 2 * this.n; return o.set(Math.cos(a) * this.r, u, Math.sin(a) * this.r); }
}
const unitCyl = r => { const g = new THREE.CylinderGeometry(r, r, 1, 14, 1); g.translate(0, 0.5, 0); return g; };
const unitBox = (w, d) => { const g = new THREE.BoxGeometry(w, 1, d); g.translate(0, 0.5, 0); return g; };
const _d = new V3();
function placeSeg(o, A, B, fixed) {
  _d.subVectors(B, A); const L = _d.length() || 1e-4;
  o.position.copy(A); o.quaternion.setFromUnitVectors(UP, _d.multiplyScalar(1 / L)); o.scale.set(1, fixed || L, 1);
}

// Startnummer-dekaler
function makeDecal(round) {
  const c = document.createElement('canvas'); c.width = 256; c.height = round ? 256 : 192;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -4 });
  return { c, tex, mat, round };
}
function drawDecal(d, num, ring) {
  const x = d.c.getContext('2d'), w = d.c.width, h = d.c.height;
  x.clearRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.strokeStyle = ring; x.lineWidth = d.round ? 16 : 12;
  x.beginPath();
  if (d.round) x.arc(w / 2, h / 2, w / 2 - 10, 0, Math.PI * 2); else x.roundRect(8, 8, w - 16, h - 16, 30);
  x.fill(); x.stroke();
  x.fillStyle = '#13284a'; x.font = `${d.round ? 150 : 132}px 'Lilita One','Arial Black',sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(String(num), w / 2, h / 2 + 8);
  d.tex.needsUpdate = true;
}
const DECAL = { car: makeDecal(true), bike: makeDecal(false) };

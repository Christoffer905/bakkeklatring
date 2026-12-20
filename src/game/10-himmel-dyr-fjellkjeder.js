// ================= Ny himmel: atmosfære, drivende skyer, stjerner og skyskygger på bakken =================
const CLOUD_Y = 760, CSC = 900;
const CSV = { x: 0, y: 0, z: 0, w: 0.45 };          // x: skyggestyrke, y/z: vindforskyvning, w: skydekke
const CSUN = { x: 0, y: 1, z: 0 };
const CLOUD_GLSL = `
float cH12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float cVN(vec2 p){ vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(cH12(i), cH12(i + vec2(1.0, 0.0)), u.x), mix(cH12(i + vec2(0.0, 1.0)), cH12(i + vec2(1.0, 1.0)), u.x), u.y); }
float cFBM(vec2 p, int n){ float a = 0.5, s = 0.0; for (int i = 0; i < 6; i++) { if (i >= n) break; s += a * cVN(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 1.7; a *= 0.5; } return s; }
float cDen(vec2 p, int n, float cov){
  vec2 q = p + 0.5 * vec2(cVN(p * 0.6 + 3.1), cVN(p * 0.6 + 7.7)) - 0.25;
  float f = cFBM(q * 2.2, n) + 0.5 * (exp2(-float(n)) - 0.015625);
  float e0 = 0.79 - 0.5 * cov;
  return smoothstep(e0, e0 + 0.15, f);
}
`;
// --- Skyskygger: legges inn i alle belyste materialer (bare direkte sollys dempes) ---
{
  const CH_ = THREE.ShaderChunk;
  CH_.common = CH_.common + '\nvarying vec3 vCSW;\n';
  CH_.worldpos_vertex = `
vec4 worldPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
  worldPosition = batchingMatrix * worldPosition;
#endif
#ifdef USE_INSTANCING
  worldPosition = instanceMatrix * worldPosition;
#endif
worldPosition = modelMatrix * worldPosition;
vCSW = worldPosition.xyz;
`;
  CH_.lights_pars_begin = CH_.lights_pars_begin + `
uniform vec4 uCS; uniform vec3 uCSun;
${CLOUD_GLSL}
float cloudShade(){
  if (uCS.x <= 0.0) return 1.0;
  float k = (max(${CLOUD_Y.toFixed(1)}, cameraPosition.y + 650.0) - vCSW.y) / max(uCSun.y, 0.2);
  vec2 p = (vCSW.xz + uCSun.xz * k) / ${CSC.toFixed(1)} + uCS.yz;
  return 1.0 - uCS.x * smoothstep(0.04, 0.62, cDen(p, 3, uCS.w));
}
`;
  const lf = CH_.lights_fragment_begin, i0 = lf.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), key = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  const i1 = lf.indexOf(key, i0);
  if (i0 >= 0 && i1 > i0) CH_.lights_fragment_begin = lf.slice(0, i1) + 'directLight.color *= cloudShade();\n\t\t' + lf.slice(i1);
  for (const k of ['standard', 'physical', 'lambert', 'phong', 'toon']) { const L = THREE.ShaderLib[k]; if (L) { L.uniforms.uCS = { value: CSV }; L.uniforms.uCSun = { value: CSUN }; } }
}
// --- Himmelshader ---
skyU.uCS = { value: CSV }; skyU.uSkyP = { value: new THREE.Vector4(1, 0, 0, 0) }; skyU.uFog = { value: scene.fog.color };
skyMat.defines = { OCT: 5 };
skyMat.vertexShader = `varying vec3 vDir; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vDir = wp.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * wp; gl_Position.z = gl_Position.w; }`;
skyMat.fragmentShader = `uniform vec3 uZen, uHor, uSunDir, uSunCol, uMoonDir, uFog; uniform float uNight, uSunVis; uniform vec4 uCS, uSkyP; varying vec3 vDir;
${CLOUD_GLSL}
float h13(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vn3(vec3 p){ vec3 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h13(i), h13(i + vec3(1, 0, 0)), u.x), mix(h13(i + vec3(0, 1, 0)), h13(i + vec3(1, 1, 0)), u.x), u.y),
             mix(mix(h13(i + vec3(0, 0, 1)), h13(i + vec3(1, 0, 1)), u.x), mix(h13(i + vec3(0, 1, 1)), h13(i + vec3(1, 1, 1)), u.x), u.y), u.z); }
float fbm3(vec3 p, int n){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { if (i >= n) break; s += a * vn3(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vDir); float h = d.y, hh = max(h, 0.0);
  vec3 col = mix(uHor, uZen, pow(hh, 0.38));
  col = mix(col, uFog, exp(-hh * 30.0) * 0.6);
  float mu = dot(d, uSunDir), sd = max(mu, 0.0);
  col += uSunCol * (pow(sd, 6.0) * 0.12 + pow(sd, 32.0) * 0.28) * uSunVis;
  if (uNight > 0.01) {
    vec3 sp = d * 280.0, c = floor(sp); float hs = h13(c);
    if (hs > 0.9965) { vec3 o = vec3(h13(c + 1.3), h13(c + 7.1), h13(c + 3.7)) * 0.6 + 0.2; float st = smoothstep(0.32, 0.0, length(fract(sp) - o)) * (0.65 + 0.35 * sin(uSkyP.z * 2.5 + hs * 900.0)); col += vec3(0.9, 0.95, 1.0) * st * uNight * 1.7 * smoothstep(0.0, 0.12, h); }
  }
  float md = max(dot(d, uMoonDir), 0.0);
  col += vec3(0.82, 0.88, 1.0) * (smoothstep(0.9994, 0.99965, md) * 2.2 + pow(md, 60.0) * 0.12) * uNight;
  vec3 amb = mix(uZen, uHor, 0.6) * 0.9 + 0.035, sunL = uSunCol * uSunVis;
  float lowSun = 1.0 - smoothstep(0.05, 0.5, uSunDir.y);
  if (h > 0.0) {
    // Tynne fjærskyer høyt oppe
    float t2 = (2600.0 - cameraPosition.y) / max(h, 0.015);
    vec2 p2 = (cameraPosition.xz + d.xz * t2) / 3000.0 + uCS.yz * 0.5;
    float ci = cFBM(vec2(p2.x * 1.5 + p2.y * 0.6, (p2.y - p2.x * 0.3) * 6.0), 4);
    float ca = smoothstep(0.52, 0.8, ci) * 0.45 * (1.0 - uSkyP.y) * smoothstep(0.02, 0.25, h) * (1.0 - uCS.w * 0.6);
    col = mix(col, amb * 0.75 + sunL * (0.75 + lowSun * 0.4) + vec3(0.03) * uNight, ca);
  }
  col += uSunCol * (smoothstep(0.99955, 0.9998, sd) * 18.0 + pow(sd, 260.0) * 1.2) * uSunVis;
  if (h > 0.0) {
    // Bomullsskyer: tetthet, lys fra sola og sølvkant i motlys
    float t = (max(${CLOUD_Y.toFixed(1)}, cameraPosition.y + 650.0) - cameraPosition.y) / max(h, 0.012);
    vec2 p = (cameraPosition.xz + d.xz * t) / ${CSC.toFixed(1)} + uCS.yz;
    float den = cDen(p, OCT, uCS.w);
    if (den > 0.002) {
      vec2 sv = normalize(uSunDir.xz + vec2(1e-4)) * 0.035;
      float l1 = cDen(p + sv, OCT - 2, uCS.w), l2 = cDen(p + sv * 2.6, OCT - 2, uCS.w);
      float tr = exp(-(l1 * 1.1 + l2 * 0.8) * 1.4);
      float L = mix(1.0 - den * 0.55, tr, 0.35 + lowSun * 0.5);
      float ph = 0.05 / pow(1.36 - 1.2 * mu, 1.5);
      vec3 cc = amb * (0.7 - den * 0.32) + sunL * (L * 1.0 + ph * (1.0 - den) * 0.7);
      cc += vec3(0.09, 0.11, 0.17) * uNight * (0.75 - den * 0.3);
      cc = mix(cc, amb * 0.55 + sunL * 0.22, uSkyP.y * 0.6);
      float a = smoothstep(0.0, 0.3, den) * smoothstep(0.03, 0.16, h);
      float far = 1.0 - exp(-t * 0.00007);
      cc = mix(cc, mix(uHor, uFog, 0.5), far * 0.9);
      a *= 1.0 - far * 0.35;
      col = mix(col, cc, a);
    }
  }
  if (h > -0.03 && h < 0.42) {
    // Skybanker med tårn langs horisonten (sett fra siden)
    vec2 cxz = normalize(d.xz + vec2(1e-5)); float el = asin(clamp(h, -1.0, 1.0)), dr = uSkyP.z * 0.0035;
    vec2 rz = vec2(cos(dr) * cxz.x - sin(dr) * cxz.y, sin(dr) * cxz.x + cos(dr) * cxz.y);
    float topH = (0.05 + 0.2 * smoothstep(0.3, 0.75, vn3(vec3(rz * 3.0, 3.0)))) * (0.6 + uCS.w * 0.8);
    float n = fbm3(vec3(rz * 11.0, el * 22.0), OCT - 1);
    float rel = el / topH, sh = n - smoothstep(0.0, 1.0, rel) * 0.55 + (uCS.w - 0.45) * 0.35;
    float hd = smoothstep(0.3, 0.37, sh) * smoothstep(-0.012, 0.012, el);
    if (hd > 0.001) {
      vec2 sxz = normalize(uSunDir.xz + vec2(1e-4));
      float n2 = fbm3(vec3((rz + vec2(-rz.y, rz.x) * dot(vec2(-rz.y, rz.x), sxz) * 0.012) * 11.0, (el + 0.01) * 22.0), OCT - 2);
      float lit = clamp(0.3 + (n - n2) * 3.0 + rel * 0.55, 0.0, 1.2);
      float facing = 0.82 + 0.18 * dot(cxz, sxz);
      vec3 hc = amb * (0.42 + 0.12 * rel) + sunL * lit * facing * 1.75 + sunL * pow(sd, 6.0) * (1.0 - smoothstep(0.3, 0.45, sh)) * 1.4;
      hc += vec3(0.12, 0.14, 0.22) * uNight * (0.5 + 0.3 * rel);
      hc = mix(hc, amb * 0.6 + sunL * 0.2, uSkyP.y * 0.6);
      hc = mix(hc, uFog, 0.35 * (1.0 - smoothstep(0.0, 0.06, el)));
      col = mix(col, hc, hd * 0.97);
    }
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
skyMat.depthTest = true; skyMat.needsUpdate = true;
sky.renderOrder = 10000;
stars.visible = false; clouds.visible = false;
const SKYFX = { oct: 0, t: 0, covT: 0, cov: 0.45, wind: new THREE.Vector2(0.82, 0.57) };
function updateSkyFx(dt) {
  const q = save.set.q, oct = q === 'low' ? 4 : 5;
  if (SKYFX.oct !== oct) { SKYFX.oct = oct; skyMat.defines.OCT = oct; skyMat.needsUpdate = true; }
  SKYFX.t += dt; SKYFX.covT += dt;
  // Skydekket varierer sakte; regn og tåke gir tettere skyer
  const base = 0.4 + 0.16 * Math.sin(SKYFX.covT / 170) + 0.08 * Math.sin(SKYFX.covT / 61 + 1.3);
  const target = save.track === 'winter' ? 0.36 - 0.3 * smooth(0.25, 0.6, winQ()) + mist * 0.2 : Math.min(1, base + rain * 0.75 + mist * 0.2);
  SKYFX.cov += (target - SKYFX.cov) * Math.min(1, dt * 0.5);
  const ws = 0.006 + rain * 0.006;
  CSV.y += SKYFX.wind.x * ws * dt; CSV.z += SKYFX.wind.y * ws * dt; CSV.w = SKYFX.cov;
  CSV.x = q === 'low' ? 0 : 0.62 * smooth(0.02, 0.2, sunDir.y) * (1 - rain) * (1 - mist * 0.6);
  CSUN.x = sunDir.x; CSUN.y = sunDir.y; CSUN.z = sunDir.z;
  skyU.uSkyP.value.set(dayF, rain, SKYFX.t, 0);
}

// ================= Dyr langs veien: rådyr, rev, hare, musvåk og rein =================
const AMB = { list: [], t: 0, next: 4, bird: null, birdNext: 25, lastX: 0, mat: null };
function vcol(g, c) { const col = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
const ell = (rx, ry, rz, x, y, z, seg = 16) => new THREE.SphereGeometry(1, seg, Math.max(8, Math.round(seg * 0.7))).scale(rx, ry, rz).translate(x, y, z);
const cap = (a, b, r, c) => vcol(capGeo(a, b, r), c);
function aMat() { return AMB.mat || (AMB.mat = std({ vertexColors: true, roughness: 0.88 })); }
function part(list, parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); if (parent) parent.add(g); if (list && list.length) { const m = mk(merge(list), aMat(), g); m.receiveShadow = false; } return g; }
function legSet(body, spots, up, lo, r1, r2, c1, c2, hoof) {
  return spots.map(([x, y, z, front]) => { const L = part([cap([0, 0, 0], [0.012, -up, 0], r1, c1), cap([0.012, -up, 0], [0, -up - lo, 0], r2, c2), vcol(ell(r2 * 1.15, r2 * 0.9, r2 * 1.1, 0.008, -up - lo - r2 * 0.4, 0, 8), hoof)], body, x, y, z); L.userData.front = front; L.userData.z = z; return L; });
}
function buildDeer(buck) {
  const C1 = '#9b5a31', C2 = '#7a4526', W = '#efe6d6', B = '#1a1412', g = new THREE.Group(), body = part([
    vcol(ell(0.44, 0.19, 0.155, 0, 0.8, 0), C1), vcol(ell(0.21, 0.19, 0.15, 0.27, 0.83, 0), C1), vcol(ell(0.21, 0.2, 0.155, -0.27, 0.83, 0), C1),
    vcol(ell(0.09, 0.11, 0.1, -0.44, 0.85, 0), W), vcol(ell(0.3, 0.07, 0.115, 0, 0.66, 0), '#c49a72')], g);
  const neck = part([cap([0, 0, 0], [0.15, 0.36, 0], 0.062, C1), vcol(ell(0.05, 0.06, 0.055, 0.12, 0.25, 0), W)], body, 0.34, 0.88, 0);
  const headL = [vcol(ell(0.115, 0.075, 0.066, 0.06, 0, 0), C1), vcol(ell(0.065, 0.048, 0.046, 0.16, -0.035, 0), C2), vcol(ell(0.024, 0.02, 0.028, 0.218, -0.035, 0, 8), B)];
  for (const s of [-1, 1]) { headL.push(vcol(ell(0.012, 0.012, 0.01, 0.1, 0.022, s * 0.056, 8), B)); const e = ell(0.026, 0.075, 0.045, 0, 0, 0, 10); e.rotateX(-s * 0.55); e.translate(-0.01, 0.075, s * 0.055); headL.push(vcol(e, C2)); }
  if (buck) for (const s of [-1, 1]) { headL.push(cap([0.0, 0.06, s * 0.03], [-0.02, 0.22, s * 0.05], 0.011, '#cbb48a'), cap([-0.01, 0.15, s * 0.045], [0.05, 0.2, s * 0.05], 0.008, '#cbb48a')); }
  const head = part(headL, neck, 0.17, 0.39, 0);
  part([vcol(ell(0.04, 0.05, 0.035, -0.47, 0.88, 0, 8), W)], body);
  const legs = legSet(body, [[0.3, 0.72, 0.085, 1], [0.3, 0.72, -0.085, 1], [-0.3, 0.74, 0.09, 0], [-0.3, 0.74, -0.09, 0]], 0.33, 0.36, 0.045, 0.022, C1, C2, B);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, body, neck, head, legs, tail: null, kind: 'deer', H: 0, graze: -2.25, hg: -0.6 };
}
function buildFox() {
  const O = '#c8621f', W = '#f1e8da', D = '#2e1e16', g = new THREE.Group(), body = part([vcol(ell(0.3, 0.115, 0.1, 0, 0.36, 0), O), vcol(ell(0.12, 0.1, 0.085, 0.22, 0.35, 0), W)], g);
  const neck = part([cap([0, 0, 0], [0.06, 0.09, 0], 0.06, O)], body, 0.26, 0.4, 0);
  const sn = new THREE.ConeGeometry(0.042, 0.15, 10); sn.rotateZ(-Math.PI / 2); sn.translate(0.13, -0.02, 0);
  const hl = [vcol(ell(0.085, 0.075, 0.075, 0.02, 0, 0), O), vcol(sn, O), vcol(ell(0.05, 0.035, 0.06, 0.05, -0.04, 0), W), vcol(ell(0.016, 0.014, 0.016, 0.205, -0.02, 0, 8), D)];
  for (const s of [-1, 1]) { const e = new THREE.ConeGeometry(0.032, 0.09, 8); e.rotateX(-s * 0.3); e.translate(-0.01, 0.1, s * 0.042); hl.push(vcol(e, O)); const t = new THREE.ConeGeometry(0.014, 0.035, 6); t.rotateX(-s * 0.3); t.translate(-0.01, 0.14, s * 0.054); hl.push(vcol(t, D)); hl.push(vcol(ell(0.01, 0.01, 0.008, 0.07, 0.02, s * 0.05, 8), D)); }
  const head = part(hl, neck, 0.08, 0.12, 0);
  const tg = ell(0.24, 0.075, 0.075, -0.22, 0, 0); tg.rotateZ(0.25);
  const tail = part([vcol(tg, O), vcol(ell(0.07, 0.055, 0.055, -0.45, -0.1, 0, 10), W)], body, -0.27, 0.38, 0);
  const legs = legSet(body, [[0.18, 0.3, 0.055, 1], [0.18, 0.3, -0.055, 1], [-0.19, 0.31, 0.06, 0], [-0.19, 0.31, -0.06, 0]], 0.15, 0.15, 0.03, 0.02, D, D, D);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, body, neck, head, legs, tail, kind: 'fox', H: 0, graze: -1.3, hg: -0.4 };
}
function buildRein() {
  const C1 = '#7b6a57', L = '#d8d1c3', D = '#3a3129', A = '#d9cdb0', g = new THREE.Group(), body = part([
    vcol(ell(0.58, 0.27, 0.22, 0, 1.0, 0), C1), vcol(ell(0.3, 0.25, 0.22, 0.32, 1.05, 0), C1), vcol(ell(0.46, 0.09, 0.17, 0, 0.8, 0), L), vcol(ell(0.12, 0.12, 0.13, -0.56, 1.05, 0), L)], g);
  const neck = part([cap([0, 0, 0], [0.17, 0.3, 0], 0.11, L), vcol(ell(0.12, 0.16, 0.1, 0.06, -0.05, 0), L)], body, 0.5, 1.1, 0);
  const hl = [vcol(ell(0.17, 0.1, 0.09, 0.08, 0, 0), C1), vcol(ell(0.08, 0.07, 0.07, 0.22, -0.04, 0), D)];
  for (const s of [-1, 1]) {
    hl.push(vcol(ell(0.014, 0.014, 0.012, 0.1, 0.035, s * 0.08, 8), '#111'));
    const e = ell(0.03, 0.07, 0.04, 0, 0, 0, 10); e.rotateX(-s * 0.9); e.translate(-0.03, 0.06, s * 0.08); hl.push(vcol(e, C1));
    const P = [[0, 0.06, s * 0.04], [-0.12, 0.3, s * 0.16], [-0.06, 0.55, s * 0.22], [0.08, 0.66, s * 0.16]];
    for (let i = 0; i < 3; i++) hl.push(cap(P[i], P[i + 1], 0.018 - i * 0.003, A));
    hl.push(cap([-0.1, 0.26, s * 0.14], [0.1, 0.36, s * 0.12], 0.012, A), cap([-0.07, 0.48, s * 0.2], [0.06, 0.52, s * 0.24], 0.01, A), cap([0.02, 0.08, s * 0.05], [0.16, 0.16, s * 0.04], 0.01, A));
  }
  const head = part(hl, neck, 0.2, 0.34, 0);
  const legs = legSet(body, [[0.36, 0.9, 0.12, 1], [0.36, 0.9, -0.12, 1], [-0.38, 0.92, 0.13, 0], [-0.38, 0.92, -0.13, 0]], 0.42, 0.42, 0.07, 0.035, C1, L, D);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, body, neck, head, legs, tail: null, kind: 'rein', H: 0, graze: -2.0, hg: -0.5 };
}
function buildHare2() {
  const B = '#8e7356', W = '#efe8dc', g = new THREE.Group(), body = part([vcol(ell(0.2, 0.14, 0.12, 0, 0.17, 0), B), vcol(ell(0.12, 0.12, 0.11, -0.1, 0.15, 0), B), vcol(ell(0.05, 0.05, 0.05, -0.21, 0.2, 0, 10), W), vcol(ell(0.12, 0.05, 0.09, 0.07, 0.07, 0), B)], g);
  const neck = part([], body, 0.14, 0.24, 0);
  const hl = [vcol(ell(0.085, 0.07, 0.065, 0.03, 0, 0), B), vcol(ell(0.014, 0.012, 0.014, 0.11, -0.01, 0, 8), '#3a2a22')];
  for (const s of [-1, 1]) { hl.push(cap([-0.01, 0.05, s * 0.025], [-0.05, 0.2, s * 0.045], 0.02, B), vcol(ell(0.012, 0.012, 0.01, 0.06, 0.02, s * 0.05, 8), '#111')); }
  const head = part(hl, neck, 0, 0, 0);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, body, neck, head, legs: [], tail: null, kind: 'hare', H: 0, graze: -0.5, hg: -0.3 };
}
function buildBuzzard() {
  const Br = '#5b4331', Lt = '#cdb894', g = new THREE.Group(), m = std({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
  const body = new THREE.Mesh(merge([vcol(ell(0.24, 0.075, 0.075, 0, 0, 0), Br), vcol(ell(0.07, 0.065, 0.06, 0.23, 0.02, 0, 10), Br), vcol(ell(0.13, 0.05, 0.06, 0.05, -0.03, 0), Lt)]), m); g.add(body);
  const tsh = new THREE.Shape(); tsh.moveTo(0, -0.04); tsh.lineTo(-0.22, -0.11); tsh.lineTo(-0.25, 0); tsh.lineTo(-0.22, 0.11); tsh.lineTo(0, 0.04); tsh.closePath();
  const tail = new THREE.ShapeGeometry(tsh); tail.rotateX(Math.PI / 2); tail.translate(-0.18, 0, 0); g.add(new THREE.Mesh(vcol(tail, Br), m));
  const ws = new THREE.Shape(); ws.moveTo(0.1, 0); ws.lineTo(0.12, 0.2); ws.lineTo(0.08, 0.45); ws.lineTo(0.0, 0.62); ws.lineTo(-0.08, 0.6); ws.lineTo(-0.1, 0.4); ws.lineTo(-0.12, 0.15); ws.lineTo(-0.1, 0); ws.closePath();
  const wings = [];
  for (const s of [-1, 1]) { const wg = new THREE.ShapeGeometry(ws); wg.rotateX(Math.PI / 2); if (s < 0) wg.scale(1, 1, -1); const pv = new THREE.Group(); pv.position.set(0.04, 0.01, s * 0.05); pv.add(new THREE.Mesh(vcol(wg, Br), m)); g.add(pv); wings.push(pv); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, wings };
}
// Bakkehøyde for dyr, på begge baner
function aniY(s, u) { if (save.track === 'mountain') return mtY(s, mtU(s, u)); return terrainY(s, u); }
function aniOK(s, u) {
  if (save.track === 'mountain') { const uu = mtU(s, u); if (Math.abs(uu - u) > 0.5) return false; const y = mtY(s, u); return mtSlope(s, u) < 0.5 && C.MT.BASE + y < 1600; }
  if (C.dip(s) < -0.05 || C.mudW(s, u) > 0.2) return false;
  for (const [, zs] of FARMZ) for (const z of zs) { trackPos(s, u, 0, _fzp); if ((z.x - _fzp.x) ** 2 + (z.z - _fzp.z) ** 2 < (z.r + 2) ** 2) return false; }
  return true;
}
const FARMZ = new Map();
function ambSpawn() {
  const mt = save.track === 'mountain', side = Math.random() < 0.5 ? -1 : 1, rr = Math.random();
  let kind, n = 1, u0, s0 = veh.x + 70 + Math.random() * 110;
  const lowMt = mt && C.MT.BASE + C.prof(veh.x) < 950;
  if (mt && !lowMt) { kind = rr < 0.75 ? 'rein' : 'fox'; n = kind === 'rein' ? 2 + ((Math.random() * 4) | 0) : 1; u0 = side * (10 + Math.random() * 20); }
  else if (rr < 0.45) { kind = 'deer'; n = 1 + ((Math.random() * 2.4) | 0); u0 = side * (10 + Math.random() * 18); }
  else if (rr < 0.68) { kind = 'fox'; u0 = side * (8 + Math.random() * 14); }
  else { kind = 'hare'; n = 1 + (Math.random() < 0.3 ? 1 : 0); u0 = side * (6.8 + Math.random() * 9); }
  let made = 0;
  for (let i = 0; i < n; i++) {
    const s = s0 + (Math.random() - 0.5) * 7, u = u0 + (Math.random() - 0.5) * 5;
    if (Math.abs(u) < (mt ? C.MT.RH(s) + 3 : 6.3) || !aniOK(s, u)) continue;
    const A = kind === 'deer' ? buildDeer(i === 0 && Math.random() < 0.5) : kind === 'fox' ? buildFox() : kind === 'rein' ? buildRein() : buildHare2();
    const sc = kind === 'rein' ? 0.92 + Math.random() * 0.16 : kind === 'deer' ? 0.92 + Math.random() * 0.15 : 1;
    A.g.scale.setScalar(sc); scene.add(A.g);
    Object.assign(A, { s, u, a: (Math.random() < 0.5 ? 0 : Math.PI) + (Math.random() - 0.5) * 1.2, st: 'idle', t: 1 + Math.random() * 4, ph: Math.random() * 6, sp: 0, look: 0, gz: Math.random() < 0.6 ? 1 : 0, gzT: 0, hop: 0 });
    AMB.list.push(A); made++;
  }
  return made;
}
function ambRemove(A) { scene.remove(A.g); A.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); }
function updateAmbient(dt, time) {
  const mt = save.track === 'mountain';
  if (veh.x < AMB.lastX - 40 || state === 'select') { AMB.list.forEach(ambRemove); AMB.list.length = 0; }
  AMB.lastX = veh.x;
  const spd = Math.abs(veh.vx);
  // Nye dyr dukker opp foran bilen
  if (state === 'play') {
    AMB.next -= dt;
    const max = mt ? 7 : 6;
    if (AMB.next <= 0) { AMB.next = 3 + Math.random() * 5; if (AMB.list.length < max) ambSpawn(); }
  }
  for (let i = AMB.list.length - 1; i >= 0; i--) {
    const A = AMB.list[i];
    const ds = A.s - veh.x, du = A.u - veh.u, dist = Math.hypot(ds, du);
    if (ds < -70 || ds > 300 || Math.abs(A.u) > 60) { ambRemove(A); AMB.list.splice(i, 1); continue; }
    const scare = A.kind === 'rein' ? 30 : A.kind === 'deer' ? 24 : A.kind === 'fox' ? 15 : 10;
    if (A.st !== 'flee' && (dist < scare * (spd > 3 ? 1 : 0.45))) {
      A.st = 'flee'; A.t = 99; A.a = Math.atan2(Math.sign(A.u || 1) * (0.8 + Math.random() * 0.4), (Math.random() - 0.3)); A.gz = 0;
      // rein i flokk flykter samme vei
      if (A.kind === 'rein') for (const B of AMB.list) if (B !== A && B.kind === 'rein' && Math.abs(B.s - A.s) < 15) { B.st = 'flee'; B.t = 99; B.a = A.a + (Math.random() - 0.5) * 0.4; B.gz = 0; }
    }
    A.t -= dt;
    if (A.t <= 0 && A.st !== 'flee') {
      const r = Math.random();
      if (A.st === 'idle' && r < 0.45) { A.st = 'walk'; A.t = 2 + Math.random() * 4; A.a += (Math.random() - 0.5) * 1.6; if (Math.abs(A.u) < 8) A.a = Math.atan2(Math.sign(A.u), 0.3); }
      else { A.st = 'idle'; A.t = 2 + Math.random() * 5; A.gz = Math.random() < 0.65 ? 1 : 0; }
    }
    const k = A.kind;
    const walkV = k === 'rein' ? 1.1 : k === 'deer' ? 0.9 : k === 'fox' ? 2.2 : 0.9;
    const fleeV = k === 'rein' ? 7 : k === 'deer' ? 8.5 : k === 'fox' ? 7.5 : 8;
    const tv = A.st === 'flee' ? fleeV : A.st === 'walk' ? walkV : 0;
    A.sp += (tv - A.sp) * Math.min(1, dt * (A.st === 'flee' ? 3 : 2));
    // Gå/løp i retning a (a = 0 langs veien)
    A.s += Math.cos(A.a) * A.sp * dt; A.u += Math.sin(A.a) * A.sp * dt;
    if (A.st !== 'flee' && Math.abs(A.u) < 6.8) { A.u = Math.sign(A.u || 1) * 6.8; A.a = Math.atan2(Math.sign(A.u), 0.2); }
    A.ph += dt * (A.sp > 3 ? 2.2 + A.sp * 0.9 : 1.5 + A.sp * 4.5);
    const gallop = A.sp > 3;
    let lift = 0;
    if (k === 'hare') { if (A.sp > 0.2 || A.hop > 0) { A.hop = (A.hop + dt * (gallop ? 3.2 : 2.2)) % 1; lift = Math.sin(A.hop * Math.PI) * (gallop ? 0.35 : 0.12); } }
    else if (gallop) lift = Math.abs(Math.sin(A.ph)) * (k === 'deer' ? 0.3 : 0.12);
    const y = aniY(A.s, A.u);
    trackPos(A.s, A.u, y + lift * A.g.scale.y, A.g.position);
    A.g.rotation.y = -(C.heading(A.s) + A.a);
    // Bein
    for (const L of A.legs) {
      const off = gallop ? (L.userData.front ? 0 : Math.PI * 0.85) + (L.userData.z > 0 ? 0.25 : 0) : (L.userData.front ? 0 : Math.PI) + (L.userData.z > 0 ? Math.PI : 0);
      L.rotation.z = A.sp > 0.05 ? Math.sin(A.ph + off) * Math.min(0.65, 0.18 + A.sp * 0.12) : L.rotation.z * 0.9;
    }
    // Hode: beite eller se opp, snu hodet mot bilen når den nærmer seg
    const wantGz = A.st === 'idle' && A.gz ? 1 : 0;
    A.gzT += (wantGz - A.gzT) * Math.min(1, dt * 2.2);
    const nod = A.gz && A.st === 'idle' ? Math.sin(time * 3 + A.ph) * 0.06 : 0;
    A.neck.rotation.z = A.graze * A.gzT + nod + (gallop ? 0.25 : 0); A.head.rotation.z = (A.hg || 0) * A.gzT;
    if (k !== 'hare') A.body.rotation.z = (gallop ? Math.sin(A.ph) * 0.12 : 0) - 0.08 * A.gzT;
    const toCar = Math.atan2(-du, -ds) - A.a, lookW = A.st === 'idle' && !A.gz && dist < 60 ? 1 : 0;
    A.look += ((lookW ? Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(toCar), Math.cos(toCar)))) : 0) - A.look) * Math.min(1, dt * 3);
    A.neck.rotation.y = A.look * 0.6; A.head.rotation.y = A.look * 0.5;
    if (k === 'hare') A.head.rotation.z += Math.sin(time * 7 + A.ph) * 0.05;
    if (A.tail) A.tail.rotation.z = (gallop ? 0.3 : -0.25) + Math.sin(time * 2 + A.ph) * 0.12;
    if (k === 'hare' && A.st === 'idle') A.body.rotation.z = -0.15;
  }
  // Musvåk som sirkler høyt over landskapet om dagen
  if (state === 'play' && !AMB.bird && dayF > 0.5 && rain < 0.4) { AMB.birdNext -= dt; if (AMB.birdNext <= 0) { const B = buildBuzzard(); scene.add(B.g); AMB.bird = Object.assign(B, { s: veh.x + 60 + Math.random() * 60, u: (Math.random() < 0.5 ? -1 : 1) * (15 + Math.random() * 25), R: 18 + Math.random() * 16, h: 32 + Math.random() * 20, ang: Math.random() * 6, life: 45 + Math.random() * 30, dir: Math.random() < 0.5 ? 1 : -1 }); } }
  const B = AMB.bird;
  if (B) {
    B.life -= dt; B.ang += B.dir * dt * 0.32;
    const cs = B.s + Math.cos(B.ang) * B.R, cu = B.u + Math.sin(B.ang) * B.R, gy = aniY(B.s, B.u);
    trackPos(cs, cu, gy + B.h + Math.sin(time * 0.4) * 2, B.g.position);
    const yaw = B.ang + B.dir * Math.PI / 2;
    B.g.rotation.set(0, -(C.heading(cs) + yaw), 0); B.g.rotateX(B.dir * 0.32);
    const flap = Math.sin(time * 0.35 + B.R) > 0.85 ? Math.sin(time * 9) * 0.5 : 0.08 + Math.sin(time * 1.3) * 0.03;
    B.wings[0].rotation.x = -flap; B.wings[1].rotation.x = flap;
    if (B.life <= 0 || B.s < veh.x - 120) { scene.remove(B.g); AMB.bird = null; AMB.birdNext = 40 + Math.random() * 50; }
  }
  // Kyr på gårdene: beiter, løfter hodet og svinger med halen
  for (const [, ch] of chunks) {
    const cows = ch.grp.userData.cows; if (!cows) continue;
    for (const c of cows) {
      c.t -= dt; if (c.t <= 0) { c.up = !c.up; c.t = c.up ? 2 + Math.random() * 3 : 4 + Math.random() * 7; }
      c.hp += ((c.up ? 0.05 : -0.95) - c.hp) * Math.min(1, dt * 1.6);
      c.head.rotation.z = c.hp + (c.up ? 0 : Math.sin(time * 2.4 + c.ph) * 0.05); c.head.rotation.y = c.up ? Math.sin(time * 0.6 + c.ph) * 0.35 : 0;
      c.tail.rotation.x = Math.sin(time * 1.7 + c.ph) * 0.35;
    }
  }
}

window.__amb = { list: AMB.list, add(kind, s, u, o) { const A = kind === 'deer' ? buildDeer(!!(o && o.buck)) : kind === 'fox' ? buildFox() : kind === 'rein' ? buildRein() : buildHare2(); scene.add(A.g); Object.assign(A, { s, u, a: 0, st: 'idle', t: 99, ph: 0, sp: 0, look: 0, gz: 0, gzT: 0, hop: 0 }, o || {}); AMB.list.push(A); return A; }, clear() { AMB.list.forEach(ambRemove); AMB.list.length = 0; },
  scan(i0, i1) { const out = []; for (let i = i0; i <= i1; i++) { const ch = buildChunk(i); ch.grp.traverse(o => { if (o.userData && o.userData.house) out.push({ i, kind: o.userData.house, p: o.position.toArray().map(v => +v.toFixed(1)) }); }); ch.disp.forEach(d => d.dispose()); FARMZ.delete(i); } return out; } };

// ================= Fjellkjeder i det fjerne (erstatter de kantete kjeglene) =================
camera.far = 6000; camera.near = 0.15; camera.updateProjectionMatrix();
const M_RANGE = (() => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, fog: false });
  m.userData.hz = { uHazeC: { value: scene.fog.color }, uHazeR: { value: new THREE.Vector2(350, 1200) }, uHazeK: { value: 0.62 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, m.userData.hz);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHazeC; uniform vec2 uHazeR; uniform float uHazeK;')
      .replace('#include <fog_fragment>', '#include <fog_fragment>\n  { float hzd = smoothstep(uHazeR.x, uHazeR.y, length(vViewPosition)); gl_FragColor.rgb = mix(gl_FragColor.rgb, uHazeC, hzd * uHazeK); }');
  };
  return m;
})();
function buildRange(R0, R1, hMax, seed, round, snowy) {
  const NA = round ? 720 : 640, NR = round ? 56 : 64, r = rng(seed), ox = r() * 50, oz = r() * 50;
  const vn = (x, z) => (C.n2(x, z) + 1) * 0.5;
  const H = (x, z, rr) => {
    const e = smooth(R0, R0 + (R1 - R0) * 0.38, rr) * (1 - smooth(R1 - (R1 - R0) * 0.14, R1, rr));
    if (round) { const v = 0.58 * vn(x / 720 + ox, z / 720 + oz) + 0.3 * vn(x / 310 + 4, z / 310 + oz) + 0.12 * vn(x / 150 + 9, z / 150); return e * hMax * Math.pow(v, 1.35) * 1.5 + smooth(R0, R0 + 60, rr) * hMax * 0.05 * vn(x / 90, z / 90); }
    let a = 0.55, f = 1 / 260, s = 0, w = 1;
    for (let o = 0; o < 5; o++) { let n = round ? (C.n2(x * f + ox, z * f + oz) * 0.5 + 0.5) : 1 - Math.abs(C.n2(x * f + ox, z * f + oz)); n = round ? n * n * (3 - 2 * n) : n * n * w; s += n * a * (round && o > 1 ? 0.6 : 1); w = clamp(n * 1.7, 0, 1); a *= 0.5; f *= 2.05; }
    const big = 0.45 + 0.55 * vn(x / 1100 + 3, z / 1100);
    const hills = (0.35 + 0.65 * vn(x / 120 + 7, z / 120)) * smooth(R0, R0 + 70, rr) * (1 - smooth(R0 + (R1 - R0) * 0.15, R0 + (R1 - R0) * 0.5, rr));
    return e * s * hMax * big * 1.25 + hills * hMax * 0.16;
  };
  const pos = new Float32Array((NA + 1) * (NR + 1) * 3), hs = new Float32Array((NA + 1) * (NR + 1)), rs = new Float32Array((NA + 1) * (NR + 1));
  let k = 0;
  for (let i = 0; i <= NA; i++) { const th = i / NA * Math.PI * 2; for (let j = 0; j <= NR; j++, k++) { const rr = R0 + (R1 - R0) * Math.pow(j / NR, 1.15), x = Math.cos(th) * rr, z = Math.sin(th) * rr, h = H(x, z, rr); pos[k * 3] = x; pos[k * 3 + 1] = h - 34; pos[k * 3 + 2] = z; hs[k] = h; rs[k] = rr; } }
  const idx = []; for (let i = 0; i < NA; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const nrm = g.attributes.normal, cols = new Float32Array(pos.length), c = new THREE.Color();
  const FOR = new THREE.Color('#2c4728'), FOR2 = new THREE.Color('#3f5f2f'), MEAD = new THREE.Color('#64813f'), ROCK = new THREE.Color('#6a6d74'), ROCK2 = new THREE.Color('#857f76'), SNOW = new THREE.Color('#eef2f8'), HEATH = new THREE.Color('#6b6a45');
  for (let q = 0; q < hs.length; q++) {
    const h = hs[q], ny = nrm.getY(q), x = pos[q * 3], z = pos[q * 3 + 2], n = vn(x / 60, z / 60), rel = h / hMax;
    const tl = 0.42 + 0.14 * n, sl = 0.5 + 0.14 * vn(x / 90 + 5, z / 90);
    c.copy(FOR).lerp(FOR2, n);
    if (snowy) { c.copy(SNOW).multiplyScalar(0.93 + 0.07 * n); const fo = smooth(0.42, 0.22, rel + 0.12 * n) * smooth(0.55, 0.8, ny) * (0.55 + 0.45 * vn(x / 35, z / 35)); c.lerp(FOR, fo * 0.85); c.lerp(ROCK, smooth(0.66, 0.45, ny) * 0.8); cols[q * 3] = c.r; cols[q * 3 + 1] = c.g; cols[q * 3 + 2] = c.b; continue; }
    if (round) { if (ny > 0.9 && rel < 0.25) c.lerp(MEAD, 0.45 * n); c.lerp(HEATH, smooth(0.55, 0.85, rel + 0.15 * n) * 0.8); c.lerp(ROCK2, smooth(0.7, 0.5, ny) * 0.7); cols[q * 3] = c.r; cols[q * 3 + 1] = c.g; cols[q * 3 + 2] = c.b; continue; }
    if (rel < 0.12 && ny > 0.85) c.lerp(MEAD, 0.5 * n);
    const rock = smooth(tl - 0.05, tl + 0.1, rel) * 0.75 + smooth(0.62, 0.42, ny) * 0.75;
    c.lerp(n > 0.5 ? ROCK : ROCK2, clamp(rock, 0, 1));
    const snow = smooth(sl - 0.04, sl + 0.08, rel) * smooth(0.22, 0.5, ny);
    c.lerp(SNOW, clamp(snow, 0, 1));
    cols[q * 3] = c.r; cols[q * 3 + 1] = c.g; cols[q * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return g;
}
window.__sky = { CSV, SKYFX };

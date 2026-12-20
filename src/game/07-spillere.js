
// ================= Spillere: Christoffer, Francin og Finn =================
const PLAYERS = {
  christoffer: { name: 'Christoffer', tag: 'tagChristoffer', skin: '#f1c6a6', hair: '#8f6a43', hairStyle: 'swept', shirt: '#4a84c8', top: 'polo', pants: '#2f3644', shoes: '#efeee8', glasses: null },
  francin: { name: 'Francin', tag: 'tagFrancin', skin: '#8a5a3d', hair: '#1b1512', hairStyle: 'curly', shirt: '#c8c5be', top: 'vest', outer: '#1f2c4b', pants: '#2a2f39', shoes: '#3b3029', glasses: { col: '#3a2a20', th: 0.011, r: 0.04 } },
  finn: { name: 'Finn', tag: 'tagFinn', skin: '#f2ccb3', hair: '#e2c27e', hairStyle: 'blond', shirt: '#a6998a', top: 'blazer', outer: '#1c2538', pants: '#1f2531', shoes: '#2b241f', glasses: { col: '#cbb98f', th: 0.005, r: 0.037 } }
};
const _ya = new V3(0, 1, 0), _sv = new V3();
function cmat(c, r = 0.75) { return std({ color: c, roughness: r }); }
// Kapsel fra A til B, kan flyttes senere med aimSeg
function capsule(r, L, mat, parent) {
  const g = new THREE.CapsuleGeometry(r, Math.max(0.001, L), 6, 14); g.translate(0, L / 2, 0);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; parent.add(m); m.userData.L = L; return m;
}
function aimSeg(m, A, B) { _sv.subVectors(B, A); const L = _sv.length(); m.position.copy(A); m.quaternion.setFromUnitVectors(_ya, _sv.normalize()); m.scale.y = L / Math.max(0.001, m.userData.L); }
function seg(r, A, B, mat, parent) { const m = capsule(r, A.distanceTo(B), mat, parent); aimSeg(m, A, B); return m; }
const v3 = a => new V3(a[0], a[1], a[2]);

// ---- Realistiske figurer: formet kropp, ansikt, hender med fingre, hår og klær ----
// Loft: lukket rør gjennom ellipse-snitt langs +y. secs: [y, rx (fram/bak), rz (side), x-forskyvning]
function loft(secs, seg = 20) {
  const pos = [], idx = [], n = secs.length;
  for (const [y, rx, rz, ox = 0] of secs) for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2; pos.push(ox + Math.cos(a) * rx, y, Math.sin(a) * rz); }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const uv = []; for (let i = 0; i < n; i++) for (let j = 0; j <= seg; j++) uv.push(j / seg, i / (n - 1)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
// Lem langs +y med lengde L og radier gitt som [t, r] (t = 0..1)
function limbGeo(L, prof, seg = 16, sx = 1) { const s = prof.map(([t, r]) => [t * L, r * sx, r]); s.unshift([0 - prof[0][1] * 0.6, 0.002, 0.002]); s.splice(1, 0, [-prof[0][1] * 0.3, prof[0][1] * 0.8 * sx, prof[0][1] * 0.8]); const e = prof[prof.length - 1]; s.push([L + e[1] * 0.3, e[1] * 0.8 * sx, e[1] * 0.8], [L + e[1] * 0.6, 0.002, 0.002]); return loft(s, seg); }
function limbMesh(L, prof, mat, parent, sx) { const m = new THREE.Mesh(limbGeo(L, prof, 16, sx), mat); m.userData.L = L; m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
function limb(A, B, prof, mat, parent, sx) { const m = limbMesh(A.distanceTo(B), prof, mat, parent, sx); aimSeg(m, A, B); return m; }
function tubeAlong(pts, r, seg = 8) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => v3(p))), Math.max(8, pts.length * 6), r, seg, false); }
// Hånd i lokalt rom: +y fra håndledd mot fingertupper, tommel mot +x
function handGeo(sd) {
  const parts = [], palm = new THREE.SphereGeometry(1, 16, 12); palm.scale(0.026, 0.05, 0.016); palm.translate(0, 0.045, 0); parts.push(palm);
  for (let f = 0; f < 4; f++) {
    const x = -0.024 + f * 0.016, L = [0.042, 0.048, 0.045, 0.036][f], base = new V3(x * 0.95, 0.088, 0);
    const mid = base.clone().add(new V3(0, L * 0.55, -0.012)), tip = mid.clone().add(new V3(0, L * 0.45, -0.018));
    parts.push(segGeo(base.toArray(), mid.toArray(), 0.0075, 8), segGeo(mid.toArray(), tip.toArray(), 0.0068, 8), new THREE.SphereGeometry(0.0068, 8, 6).translate(tip.x, tip.y, tip.z), new THREE.SphereGeometry(0.0075, 8, 6).translate(mid.x, mid.y, mid.z));
  }
  const tb = new V3(0.022, 0.03, -0.004), tm = new V3(0.04, 0.06, -0.016), tt = new V3(0.046, 0.085, -0.024);
  parts.push(segGeo(tb.toArray(), tm.toArray(), 0.0095, 8), segGeo(tm.toArray(), tt.toArray(), 0.008, 8), new THREE.SphereGeometry(0.008, 8, 6).translate(tt.x, tt.y, tt.z), new THREE.SphereGeometry(0.0095, 8, 6).translate(tm.x, tm.y, tm.z));
  const g = merge(parts); if (sd > 0) g.scale(1, 1, -1); return g;
}
// Hodeform: deformert kule med kjeve, hake, kinnben, øyehuler og panne
function headDeform(nx, ny, nz) {
  let x = nx, y = ny, z = nz;
  if (y < 0) { const t = -y; z *= 1 - 0.3 * t * t; x *= 1 - 0.1 * t * t; }
  if (y < -0.5 && x > 0) x += 0.1 * ((-y - 0.5) / 0.5) * x;
  if (x < 0 && y > -0.3) x *= 1.07;
  const cb = Math.exp(-(y * y) / 0.025 - ((Math.abs(z) - 0.72) ** 2) / 0.03) * (x > 0.2 ? 1 : 0); z *= 1 + 0.05 * cb;
  const es = Math.exp(-((y - 0.16) ** 2) / 0.01 - ((Math.abs(z) - 0.4) ** 2) / 0.018) * Math.max(0, x - 0.55) / 0.45; x -= 0.09 * es;
  const br = Math.exp(-((y - 0.3) ** 2) / 0.006) * Math.max(0, x - 0.65) / 0.35 * Math.exp(-(z * z) / 0.3); x += 0.035 * br;
  return [x * 0.1, y * 0.118, z * 0.08];
}
function hairMask(nx, ny, nz, front, side, back) {
  const th = lerp(front, back, smooth(0.45, -0.65, nx)); let t = th;
  if (Math.abs(nz) > 0.7 && nx > -0.35 && nx < 0.45) t = Math.max(t, side);
  return ny > t;
}
const FACE = {
  christoffer: { eye: '#5f7f96', lip: '#c4776c', brow: '#6e5034', build: 1.0, hairF: 0.36, hairS: 0.16, hairB: -0.5, shell: 1.07 },
  francin: { eye: '#3a2416', lip: '#7a4334', brow: '#1b1512', build: 0.93, hairF: 0.42, hairS: 0.2, hairB: -0.48, shell: 1.04 },
  finn: { eye: '#6c8ca4', lip: '#d08276', brow: '#a9874e', build: 0.98, hairF: 0.4, hairS: 0.22, hairB: -0.42, shell: 1.07 }
};
function buildHead(P, M, pid) {
  const F = FACE[pid], h = new THREE.Group(), r = rng(pid.length * 131 + 7);
  const sk = new THREE.SphereGeometry(1, 56, 42), p = sk.attributes.position, dirs = [];
  for (let i = 0; i < p.count; i++) { const v = new V3(p.getX(i), p.getY(i), p.getZ(i)).normalize(); dirs.push(v); const d = headDeform(v.x, v.y, v.z); p.setXYZ(i, d[0], d[1], d[2]); }
  sk.computeVertexNormals();
  const skull = new THREE.Mesh(sk, M.skin); skull.castShadow = true; h.add(skull);
  const skin = [];
  for (const z of [-1, 1]) { const e = new THREE.SphereGeometry(1, 14, 12); e.scale(0.013, 0.031, 0.02); e.rotateX(z * 0.15); e.translate(-0.006, 0.004, z * 0.08); skin.push(e); const lobe = new THREE.SphereGeometry(0.008, 8, 6); lobe.translate(-0.002, -0.022, z * 0.082); skin.push(lobe); }
  skin.push(segGeo([0.094, 0.028, 0], [0.11, -0.024, 0], 0.0082, 10), new THREE.SphereGeometry(0.0128, 14, 10).translate(0.111, -0.029, 0));
  for (const z of [-1, 1]) skin.push(new THREE.SphereGeometry(0.0088, 10, 8).translate(0.103, -0.034, z * 0.012));
  for (const z of [-1, 1]) skin.push(new THREE.SphereGeometry(1, 12, 10).scale(0.006, 0.008, 0.008).translate(0.09, -0.053, z * 0.03));
  h.add(new THREE.Mesh(merge(skin), M.skin));
  // Øyne med lokk
  const eyeW = [], lids = [], iris = [], pup = [];
  for (const z of [-1, 1]) {
    const c = new V3(0.079, 0.02, z * 0.032);
    eyeW.push(new THREE.SphereGeometry(0.0118, 16, 12).translate(c.x, c.y, c.z));
    const ir = new THREE.CircleGeometry(0.0058, 20); ir.rotateY(Math.PI / 2); ir.translate(c.x + 0.0117, c.y, c.z); iris.push(ir);
    const pu = new THREE.CircleGeometry(0.0026, 14); pu.rotateY(Math.PI / 2); pu.translate(c.x + 0.0119, c.y, c.z); pup.push(pu);
    const up = new THREE.SphereGeometry(0.0128, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.4); up.rotateZ(-0.35); up.translate(c.x, c.y, c.z); lids.push(up);
    const lo = new THREE.SphereGeometry(0.0126, 16, 6, 0, Math.PI * 2, Math.PI * 0.72, Math.PI * 0.28); lo.rotateZ(0.2); lo.translate(c.x, c.y, c.z); lids.push(lo);
  }
  h.add(new THREE.Mesh(merge(eyeW), M.sclera)); h.add(new THREE.Mesh(merge(iris), M.iris)); h.add(new THREE.Mesh(merge(pup), M.eye)); h.add(new THREE.Mesh(merge(lids), M.skin));
  const hl = []; for (const z of [-1, 1]) hl.push(new THREE.SphereGeometry(0.0018, 6, 4).translate(0.0915, 0.0225, z * 0.032 + 0.0025)); h.add(new THREE.Mesh(merge(hl), M.eyeHl));
  // Øyenbryn
  const brows = []; for (const z of [-1, 1]) brows.push(tubeAlong([[0.094, 0.038, z * 0.013], [0.097, 0.044, z * 0.028], [0.092, 0.043, z * 0.045]], 0.0032, 6));
  h.add(new THREE.Mesh(merge(brows), M.brow));
  // Smilende munn med tenner
  const cav = new THREE.SphereGeometry(1, 16, 10); cav.scale(0.006, 0.0095, 0.023); cav.translate(0.092, -0.06, 0); h.add(new THREE.Mesh(cav, M.mouth));
  const teeth = new THREE.SphereGeometry(1, 16, 8); teeth.scale(0.0045, 0.0045, 0.018); teeth.translate(0.0935, -0.0555, 0); h.add(new THREE.Mesh(teeth, M.teeth));
  const lips = [tubeAlong([[0.088, -0.054, -0.028], [0.095, -0.05, -0.012], [0.097, -0.0505, 0], [0.095, -0.05, 0.012], [0.088, -0.054, 0.028]], 0.0028, 8), tubeAlong([[0.088, -0.056, -0.028], [0.094, -0.066, -0.013], [0.096, -0.069, 0], [0.094, -0.066, 0.013], [0.088, -0.056, 0.028]], 0.0036, 8)];
  h.add(new THREE.Mesh(merge(lips), M.lip));
  // Hår: et skall som følger hodeformen + lokker eller krøller
  const sh = sk.clone(), sp = sh.attributes.position;
  for (let i = 0; i < sp.count; i++) { const k = F.shell + (dirs[i].y > 0.5 ? 0.02 : 0); sp.setXYZ(i, sp.getX(i) * k, sp.getY(i) * k, sp.getZ(i) * k); }
  const ix = sk.index.array, keep = [];
  for (let i = 0; i < ix.length; i += 3) { if ([ix[i], ix[i + 1], ix[i + 2]].every(j => hairMask(dirs[j].x, dirs[j].y, dirs[j].z, F.hairF, F.hairS, F.hairB))) keep.push(ix[i], ix[i + 1], ix[i + 2]); }
  sh.setIndex(keep); sh.computeVertexNormals();
  const hairG = [sh], surf = (nx, ny, nz, k) => { const d = headDeform(nx, ny, nz); return new V3(d[0] * k, d[1] * k, d[2] * k); };
  if (P.hairStyle === 'curly') {
    for (let i = 0; i < 420; i++) {
      const v = new V3(r() * 2 - 1, r() * 1.4 - 0.4, r() * 2 - 1).normalize(); if (!hairMask(v.x, v.y, v.z, F.hairF + 0.02, F.hairS + 0.03, F.hairB + 0.05)) continue;
      const q = surf(v.x, v.y, v.z, F.shell + 0.03 + r() * 0.05 + (v.y > 0.5 ? 0.04 : 0)), b = new THREE.IcosahedronGeometry(0.0085 + r() * 0.006, 1); b.translate(q.x, q.y, q.z); hairG.push(b);
    }
    const mu = tubeAlong([[0.1, -0.045, -0.024], [0.106, -0.043, -0.01], [0.107, -0.044, 0], [0.106, -0.043, 0.01], [0.1, -0.045, 0.024]], 0.0028, 6); hairG.push(mu);
    for (let i = 0; i < 40; i++) { const a = (r() - 0.5) * 1.6, yy = -0.085 - r() * 0.02; const q = surf(Math.cos(a) * 0.9, yy / 0.118, Math.sin(a) * 0.6, 1.02); hairG.push(new THREE.SphereGeometry(0.0035, 5, 4).translate(q.x, q.y, q.z)); }
  } else {
    const swept = P.hairStyle === 'swept', n = swept ? 150 : 170;
    for (let i = 0; i < n; i++) {
      const a = r() * 6.28, el = 0.35 + r() * 0.65;
      const start = new V3(Math.cos(a) * Math.cos(el) * 0.7, Math.sin(el), Math.sin(a) * Math.cos(el)).normalize();
      if (!hairMask(start.x, start.y, start.z, F.hairF + 0.05, F.hairS + 0.1, F.hairB + 0.15)) continue;
      // Retning: Christoffer feies fram og til siden, Finn bakover og litt til siden med volum
      const flow = swept ? new V3(0.75, -0.25, 0.65) : new V3(-0.8, -0.15, 0.35);
      const pts = [];
      for (let k = 0; k < 6; k++) {
        const t = k / 5, d = start.clone().addScaledVector(flow, t * (swept ? 0.55 : 0.5)).normalize();
        if (!swept && d.x > 0.55) d.y += 0.12 * (1 - t);
        const q = surf(d.x, Math.max(d.y, F.hairF - 0.25), d.z, F.shell + 0.015 + (swept ? 0.035 : 0.06) * Math.sin(Math.PI * Math.min(1, t * 1.2)) + 0.012 * r());
        pts.push(q.toArray());
      }
      hairG.push(tubeAlong(pts, (swept ? 0.0062 : 0.0072) * (0.7 + r() * 0.6), 5));
    }
    // Pannelugg: tynne lokker som faller ned på siden av pannen
    for (let i = 0; i < (swept ? 26 : 18); i++) { const z0 = -0.05 + r() * 0.07, y0 = 0.1 + r() * 0.03, pts = swept ? [[0.075, y0 + 0.02, z0], [0.098, y0 - 0.005, z0 + 0.02], [0.104, y0 - 0.03, z0 + 0.045], [0.097, y0 - 0.045, z0 + 0.07]] : [[0.1, y0, z0], [0.11, y0 + 0.012, z0 + 0.012], [0.088, y0 + 0.024, z0 + 0.025], [0.04, y0 + 0.03, z0 + 0.035]]; hairG.push(tubeAlong(pts, 0.006 * (0.7 + r() * 0.5), 5)); }
  }
  const hair = new THREE.Mesh(merge(hairG.map(g => g.index ? g.toNonIndexed() : g).map(g => { if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); if (!g.attributes.normal) g.computeVertexNormals(); return g; })), M.hair);
  hair.castShadow = true; h.add(hair);
  // Briller
  if (P.glasses) {
    const G = P.glasses, R = 0.02, th = G.th * 0.32, gl = [];
    for (const z of [-1, 1]) {
      const rim = new THREE.TorusGeometry(R, th, 8, 32); rim.scale(1, 0.92, 1); rim.rotateY(Math.PI / 2); rim.translate(0.104, 0.021, z * 0.033); gl.push(rim);
      gl.push(tubeAlong([[0.104, 0.028, z * (0.033 + R)], [0.09, 0.03, z * 0.078], [0.02, 0.026, z * 0.086], [-0.005, 0.012, z * 0.083]], th * 0.85, 5));
    }
    gl.push(tubeAlong([[0.106, 0.026, -0.013], [0.109, 0.031, 0], [0.106, 0.026, 0.013]], th * 0.9, 5));
    h.add(new THREE.Mesh(merge(gl), M.glass));
    for (const z of [-1, 1]) { const ln = new THREE.CircleGeometry(R, 24); ln.scale(1, 0.92, 1); ln.rotateY(Math.PI / 2); ln.translate(0.104, 0.021, z * 0.033); const lm = new THREE.Mesh(ln, M.lens); lm.renderOrder = 2; h.add(lm); }
  }
  return h;
}
function fabric(c, sheen, rough = 0.85) { return new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, sheen, sheenRoughness: 0.6, sheenColor: new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.5) }); }
function charMats(P, pid) {
  const F = FACE[pid];
  return {
    skin: new THREE.MeshPhysicalMaterial({ color: P.skin, roughness: 0.55, sheen: 0.4, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ff9f8a') }),
    hair: new THREE.MeshPhysicalMaterial({ color: P.hair, roughness: 0.55, sheen: 0.8, sheenRoughness: 0.35, sheenColor: new THREE.Color(P.hair).lerp(new THREE.Color('#ffffff'), 0.4) }),
    brow: std({ color: F.brow, roughness: 0.7 }), lip: std({ color: new THREE.Color(F.lip).lerp(new THREE.Color(P.skin), 0.45), roughness: 0.45 }),
    shirt: fabric(P.shirt, P.top === 'polo' ? 0.4 : 0.9), outer: P.outer ? fabric(P.outer, P.top === 'vest' ? 1 : 0.25, P.top === 'vest' ? 1 : 0.7) : null,
    pants: fabric(P.pants, 0.3, 0.8), shoes: std({ color: P.shoes, roughness: 0.5 }), sole: std({ color: '#efeae0', roughness: 0.7 }),
    sclera: std({ color: '#f4efe8', roughness: 0.25 }), iris: std({ color: F.eye, roughness: 0.3 }),
    eye: std({ color: '#0e0b0a', roughness: 0.2 }), eyeHl: std({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.8 }), mouth: std({ color: '#5a1f1c', roughness: 0.6 }), teeth: std({ color: '#fbf7ee', roughness: 0.35 }),
    glass: P.glasses ? std({ color: P.glasses.col, metalness: P.glasses.th < 0.008 ? 0.9 : 0.15, roughness: P.glasses.th < 0.008 ? 0.25 : 0.35 }) : null,
    lens: new THREE.MeshPhysicalMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false }),
    button: std({ color: '#e9e4da', roughness: 0.4 }), zip: std({ color: '#9aa3b3', metalness: 0.8, roughness: 0.3 })
  };
}
const ARM_UP = [[0, 0.054], [0.25, 0.05], [0.55, 0.046], [1, 0.039]], ARM_LO = [[0, 0.041], [0.3, 0.04], [0.75, 0.032], [1, 0.027]];
const LEG_UP = [[0, 0.088], [0.3, 0.08], [0.75, 0.064], [1, 0.054]], LEG_LO = [[0, 0.053], [0.3, 0.054], [0.7, 0.042], [1, 0.035]];
function buildFigureOld(pid, pose) {
  const P = PLAYERS[pid], M = charMats(P, pid), F = FACE[pid], g = new THREE.Group(), J = {}; for (const k in pose) J[k] = v3(pose[k]);
  const b = F.build, top = P.top, torsoM = top === 'polo' ? M.shirt : M.outer;
  const sleeveM = top === 'blazer' ? M.outer : M.shirt;
  // Overkropp som formet loft fra hofte til hals
  const neck = J.chest.clone().add(new V3(0, 0.07, 0)), loose = top === 'polo' ? 0.012 : top === 'vest' ? 0.02 : 0.016;
  const T = [[-0.06, 0.106 + loose, (0.178 + loose) * b], [0.0, 0.106 + loose, (0.176 + loose) * b], [0.2, 0.1 + loose, (0.165 + loose) * b], [0.4, 0.097 + loose, (0.158 + loose) * b], [0.62, 0.112 + loose, (0.172 + loose) * b, 0.006], [0.8, 0.108 + loose, (0.188 + loose) * b, 0.004], [0.92, 0.088 + loose * 0.5, (0.168 + loose) * b], [1.0, 0.062, 0.072], [1.02, 0.002, 0.002]];
  const tL = J.pelvis.distanceTo(neck), torso = new THREE.Mesh(loft(T.map(([y, rx, rz, ox]) => [y * tL, rx, rz, ox || 0]), 28), torsoM); torso.userData.L = tL; torso.castShadow = true; g.add(torso); aimSeg(torso, J.pelvis, neck);
  // Skuldre (myk overgang til armene)
  for (const sd of ['L', 'R']) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.05 * b + loose * 0.5, 16, 12), top === 'vest' ? M.shirt : torsoM); s.position.copy(J['sh' + sd]); s.castShadow = true; g.add(s); }
  // Hals
  const headBot = J.head.clone().add(new V3(-0.01, -0.09, 0));
  limb(neck.clone().add(new V3(0, -0.04, 0)), headBot, [[0, 0.05], [0.6, 0.046], [1, 0.044]], M.skin, g, 1.05);
  if (top === 'polo') {
    const col = []; for (const z of [-1, 1]) col.push(tubeAlong([[0.025, 0.02, z * 0.012], [0.02, 0.03, z * 0.045], [-0.01, 0.04, z * 0.065], [-0.05, 0.045, z * 0.05], [-0.07, 0.05, 0]].map(([x, y, zz]) => [x, y, zz]), 0.012, 6));
    const cg = new THREE.Mesh(merge(col), M.shirt); cg.position.copy(neck).add(new V3(0.04, -0.03, 0)); g.add(cg);
    const plk = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.11, 0.024), M.shirt); plk.position.copy(neck).add(new V3(0.118, -0.1, 0)); plk.rotation.z = -0.08; g.add(plk);
    for (let i = 0; i < 2; i++) { const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.004, 10), M.button); bt.rotation.z = Math.PI / 2; bt.position.copy(neck).add(new V3(0.123, -0.075 - i * 0.035, 0)); g.add(bt); }
  } else {
    const rollM = top === 'vest' ? M.outer : M.shirt, roll = limb(neck.clone().add(new V3(0, -0.03, 0)), neck.clone().add(new V3(0.005, top === 'vest' ? 0.045 : 0.06, 0)), [[0, 0.07], [0.5, 0.068], [1, 0.064]], rollM, g, 1.1); roll.castShadow = false;
  }
  if (top === 'blazer') {
    const vee = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 3, 1), M.shirt); vee.rotation.z = Math.PI; vee.position.copy(J.chest).add(new V3(0.122, -0.06, 0)); vee.scale.set(0.15, 1, 1); g.add(vee);
    for (const z of [-1, 1]) { const lp = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.28, 0.055), M.outer); lp.position.copy(J.chest).add(new V3(0.128, -0.07, z * 0.052)); lp.rotation.x = z * 0.32; g.add(lp); }
    for (let i = 0; i < 2; i++) { const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.005, 12), std({ color: '#0c111c', roughness: 0.3 })); bt.rotation.z = Math.PI / 2; bt.position.copy(J.pelvis).lerp(J.chest, 0.28 + i * 0.12).add(new V3(0.122, 0, 0)); g.add(bt); }
    const pk = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, 0.07), M.outer); pk.position.copy(J.chest).add(new V3(0.12, -0.06, 0.1)); g.add(pk);
  }
  if (top === 'vest') { const zp = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.5, 0.008), M.zip); zp.position.copy(J.pelvis).lerp(neck, 0.48).add(new V3(0.128, 0, 0)); zp.rotation.z = -Math.atan2(neck.x - J.pelvis.x, neck.y - J.pelvis.y); g.add(zp); }
  // Armer: overarm, underarm og hånd med fingre
  const parts = { arms: [] };
  for (const sd of ['L', 'R']) {
    const longS = top !== 'polo';
    const up = limb(J['sh' + sd], J['el' + sd], ARM_UP, longS ? sleeveM : M.skin, g, 0.95), lo = limb(J['el' + sd], J['ha' + sd], ARM_LO, longS ? sleeveM : M.skin, g, 0.92);
    let cuff = null;
    if (!longS) { cuff = limbMesh(J['sh' + sd].distanceTo(J['el' + sd]), [[0, 0.064], [0.3, 0.062], [0.55, 0.058]], M.shirt, g, 1); aimSeg(cuff, J['sh' + sd], J['el' + sd]); }
    else { const cf = limbMesh(J['el' + sd].distanceTo(J['ha' + sd]), [[0.86, 0.033], [1, 0.032]], top === 'blazer' ? M.shirt : M.shirt, g, 1); aimSeg(cf, J['el' + sd], J['ha' + sd]); lo.userData.cf = cf; }
    const hand = new THREE.Mesh(handGeo(sd === 'R' ? 1 : -1), M.skin); hand.castShadow = true; g.add(hand); hand.position.copy(J['ha' + sd]); hand.quaternion.copy(lo.quaternion);
    parts.arms.push({ sd, up, lo, cuff, hand });
  }
  // Hofte og bein
  const hip = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), M.pants); hip.scale.set(0.1, 0.085, 0.165 * b); hip.position.copy(J.pelvis).add(new V3(0, -0.02, 0)); hip.castShadow = true; g.add(hip);
  for (const sd of ['L', 'R']) {
    limb(J['hip' + sd], J['kn' + sd], LEG_UP, M.pants, g, 1); limb(J['kn' + sd], J['ft' + sd], LEG_LO, M.pants, g, 1);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), M.pants); kn.position.copy(J['kn' + sd]); g.add(kn);
    const shoe = new THREE.Group(); shoe.position.copy(J['ft' + sd]); g.add(shoe);
    const up = new THREE.SphereGeometry(1, 18, 12); up.scale(0.13, 0.05, 0.05); up.translate(0.05, 0.0, 0); const toe = new THREE.SphereGeometry(1, 14, 10); toe.scale(0.05, 0.035, 0.046); toe.translate(0.14, -0.012, 0);
    const sm = new THREE.Mesh(merge([up, toe]), M.shoes); sm.castShadow = true; shoe.add(sm);
    const so = new THREE.Mesh(rbox(0.29, 0.025, 0.1, 0.012), P.top === 'polo' ? M.sole : M.shoes); so.position.set(0.06, -0.045, 0); shoe.add(so);
  }
  const head = buildHead(P, M, pid); head.position.copy(J.head); g.add(head);
  return { g, head, parts, J, M };
}

const POSES = {
  stand: { pelvis: [0, 0.97, 0], chest: [0.01, 1.4, 0], head: [0.02, 1.66, 0], shL: [0, 1.42, -0.19], shR: [0, 1.42, 0.19], elL: [-0.02, 1.13, -0.22], elR: [-0.02, 1.13, 0.22], haL: [0.02, 0.865, -0.23], haR: [0.02, 0.865, 0.23],
    hipL: [0, 0.93, -0.09], hipR: [0, 0.93, 0.09], knL: [0.015, 0.51, -0.095], knR: [0.015, 0.51, 0.095], ftL: [0, 0.085, -0.1], ftR: [0, 0.085, 0.1] },
  car: { pelvis: [-0.42, 0.33, 0.3], chest: [-0.37, 0.7, 0.3], head: [-0.31, 0.93, 0.3], shL: [-0.37, 0.69, 0.11], shR: [-0.37, 0.69, 0.49], elL: [-0.1, 0.5, 0.08], elR: [-0.1, 0.5, 0.52], haL: [0.18, 0.62, 0.17], haR: [0.18, 0.62, 0.43],
    hipL: [-0.38, 0.31, 0.2], hipR: [-0.38, 0.31, 0.4], knL: [0.08, 0.42, 0.2], knR: [0.08, 0.42, 0.4], ftL: [0.42, 0.12, 0.2], ftR: [0.42, 0.12, 0.4] },
  bike: { pelvis: [-0.27, 0.7, 0], chest: [0.02, 1.02, 0], head: [0.14, 1.25, 0], shL: [0.02, 1.0, -0.19], shR: [0.02, 1.0, 0.19], elL: [0.22, 0.88, -0.29], elR: [0.22, 0.88, 0.29], haL: [0.44, 0.8, -0.34], haR: [0.44, 0.8, 0.34],
    hipL: [-0.25, 0.66, -0.13], hipR: [-0.25, 0.66, 0.13], knL: [0.12, 0.58, -0.23], knR: [0.12, 0.58, 0.23], ftL: [-0.03, 0.12, -0.21], ftR: [-0.03, 0.12, 0.21] },
  racer: { pelvis: [-0.6, 0.36, 0.26], chest: [-0.6, 0.75, 0.26], head: [-0.56, 1.0, 0.26], shL: [-0.6, 0.73, 0.07], shR: [-0.6, 0.73, 0.45], elL: [-0.28, 0.6, 0.05], elR: [-0.28, 0.6, 0.47], haL: [0.12, 0.64, 0.14], haR: [0.12, 0.64, 0.38],
    hipL: [-0.58, 0.34, 0.16], hipR: [-0.58, 0.34, 0.36], knL: [-0.12, 0.44, 0.16], knR: [-0.12, 0.44, 0.36], ftL: [0.3, 0.06, 0.16], ftR: [0.3, 0.06, 0.36] },
  sled: { pelvis: [-0.5, 0.6, 0], chest: [-0.32, 0.98, 0], head: [-0.2, 1.24, 0], shL: [-0.32, 0.96, -0.19], shR: [-0.32, 0.96, 0.19], elL: [-0.06, 0.82, -0.3], elR: [-0.06, 0.82, 0.3], haL: [0.22, 0.95, -0.35], haR: [0.22, 0.95, 0.35],
    hipL: [-0.48, 0.56, -0.12], hipR: [-0.48, 0.56, 0.12], knL: [-0.08, 0.58, -0.26], knR: [-0.08, 0.58, 0.26], ftL: [-0.22, 0.08, -0.38], ftR: [-0.22, 0.08, 0.38] },
  tractor: { pelvis: [-0.6, 0.66, 0], chest: [-0.56, 1.04, 0], head: [-0.5, 1.3, 0], shL: [-0.56, 1.02, -0.19], shR: [-0.56, 1.02, 0.19], elL: [-0.3, 0.86, -0.24], elR: [-0.3, 0.86, 0.24], haL: [-0.08, 1.1, -0.15], haR: [-0.08, 1.1, 0.15],
    hipL: [-0.58, 0.63, -0.1], hipR: [-0.58, 0.63, 0.1], knL: [-0.14, 0.7, -0.13], knR: [-0.14, 0.7, 0.13], ftL: [0.05, 0.3, -0.14], ftR: [0.05, 0.3, 0.14] },
  monster: { pelvis: [-0.45, 0.98, 0.38], chest: [-0.4, 1.35, 0.38], head: [-0.34, 1.58, 0.38], shL: [-0.4, 1.34, 0.19], shR: [-0.4, 1.34, 0.57], elL: [-0.12, 1.15, 0.16], elR: [-0.12, 1.15, 0.6], haL: [0.16, 1.27, 0.25], haR: [0.16, 1.27, 0.51],
    hipL: [-0.42, 0.96, 0.28], hipR: [-0.42, 0.96, 0.48], knL: [0.05, 1.06, 0.28], knR: [0.05, 1.06, 0.48], ftL: [0.38, 0.75, 0.28], ftR: [0.38, 0.75, 0.48] }
};
// Setter valgt spiller som sjåfør i alle kjøretøy
function applyDriver() {
  for (const k of VEHS) {
    const V = VIS[k]; if (!V) continue;
    const old = V.body.getObjectByName('driver'); if (old) old.visible = false;
    const prev = V.body.getObjectByName('pdriver'); if (prev) V.body.remove(prev);
    if (V.drv && V.drv.out) scene.remove(V.drv.g);
    const f = buildFigure(PLAYER, POSES[k]); f.g.name = 'pdriver'; V.body.add(f.g); V.drv = f;
  }
}
// ---- Åpningsmeny: hvem kjører? ----
const SEL = { g: new THREE.Group(), figs: {}, ring: null, pick: PLAYER, t: 0 };
scene.add(SEL.g); SEL.g.visible = false;
function buildSelect() {
  while (SEL.g.children.length) SEL.g.remove(SEL.g.children[0]);
  SEL.figs = {};
  const s = C.STARTX + 24, h = C.heading(s);
  PIDS.forEach((pid, i) => {
    const u = (1 - i) * 1.5, f = buildFigure(pid, POSES.stand);
    trackPos(s, u, C.groundVis(s, u) - 0.02, f.g.position); f.g.rotation.y = -h; SEL.g.add(f.g); SEL.figs[pid] = f;
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.045, 10, 48), std({ color: '#ffd34a', emissive: '#ffb800', emissiveIntensity: 1.2 })); ring.rotation.x = Math.PI / 2; SEL.g.add(ring); SEL.ring = ring;
}
function selectCam(out, look) {
  const s = C.STARTX + 24, port = camera.aspect < 0.9, low = !port && innerHeight < 520, iu = port ? (1 - PIDS.indexOf(SEL.pick)) * 1.5 : 0;
  // Lav, liggende mobilskjerm: kameraet trekkes bakover så hele figurene får plass mellom overskriften og kortene
  trackPos(s + (port ? 5.2 : low ? 6.4 : 3.9), iu, C.prof(s) + (port ? 1.65 : low ? 1.6 : 1.75), out); trackPos(s, iu, C.prof(s) + (port ? 1.1 : low ? 0.55 : 0.95), look);
}
function animateSelect(dt, time) {
  SEL.t += dt;
  for (const pid of PIDS) {
    const f = SEL.figs[pid]; if (!f) continue;
    const on = pid === SEL.pick, br = Math.sin(time * 2 + PIDS.indexOf(pid)) * 0.008;
    f.g.scale.set(1, 1 + br, 1);
    const R = f.parts.arms.find(a => a.sd === 'R'), J = f.J;
    const setArm = (sh, el, ha) => { aimSeg(R.up, sh, el); aimSeg(R.lo, el, ha); R.hand.position.copy(ha); R.hand.quaternion.copy(R.lo.quaternion); if (R.cuff) aimSeg(R.cuff, sh, el); if (R.lo.userData.cf) aimSeg(R.lo.userData.cf, el, ha); };
    if (on) {
      const w = Math.sin(time * 7) * 0.35, sh = J.shR.clone(), el = sh.clone().add(new V3(0.04, 0.2, 0.2)), ha = el.clone().add(new V3(0.02, Math.cos(w) * 0.26, 0.04 + Math.sin(w) * 0.24));
      setArm(sh, el, ha);
      f.head.rotation.z = Math.sin(time * 2.2) * 0.06; f.head.rotation.x = Math.sin(time * 3.1) * 0.08;
    } else { setArm(J.shR, J.elR, J.haR); f.head.rotation.set(0, 0, 0); }
  }
  const f = SEL.figs[SEL.pick]; if (f && SEL.ring) { SEL.ring.position.copy(f.g.position).add(new V3(0, 0.04, 0)); SEL.ring.scale.setScalar(1 + Math.sin(time * 4) * 0.05); }
}
function renderSelect() {
  $('psCards').innerHTML = PIDS.map(pid => { const P = PLAYERS[pid], sv = pid === PLAYER ? save : loadSave(pid);
    return `<button class="pcard${pid === SEL.pick ? ' sel' : ''}" data-pid="${pid}" aria-pressed="${pid === SEL.pick}"><b>${P.name}</b><small>${t(P.tag)}</small><span class="pcoins"><span class="coin"></span>${sv.coins}</span></button>`; }).join('');
}

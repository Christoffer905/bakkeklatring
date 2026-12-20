// ================= Nye kjøretøy: ekte terrengbil og veteranbil fra 30-tallet =================
function sideShape(pts) { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; }
function glassQuad(a, b, c, d) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.computeVertexNormals(); return g; }
// ---------- Terrengbil: kantete 4x4 med hardtopp, snorkel, takstativ og reservehjul ----------
function buildCar2() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const W = 0.8;
  // Karosseri sett fra siden, med hjulbuer
  const s = new THREE.Shape();
  s.moveTo(-1.95, -0.2); s.lineTo(-1.95, 0.42); s.quadraticCurveTo(-1.95, 0.48, -1.89, 0.48); s.lineTo(0.56, 0.48); s.lineTo(0.64, 0.53);
  s.lineTo(1.9, 0.48); s.quadraticCurveTo(2.0, 0.47, 2.0, 0.38); s.lineTo(2.0, -0.1); s.quadraticCurveTo(2.0, -0.2, 1.9, -0.2); s.lineTo(1.79, -0.2);
  const a0 = Math.asin(0.15 / 0.62);
  s.absarc(1.2, -0.35, 0.62, a0, Math.PI - a0, false); s.lineTo(-0.56, -0.2); s.absarc(-1.15, -0.35, 0.62, a0, Math.PI - a0, false); s.lineTo(-1.95, -0.2);
  const shell = new THREE.ExtrudeGeometry(s, { depth: W * 2 - 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 36 });
  shell.translate(0, 0, -(W - 0.05));
  mk(shell, MAT.paint, body);
  // Hjulbuer med svarte utvidere
  const flares = [];
  for (const cx of [-1.15, 1.2]) for (const z of [-W - 0.02, W + 0.02]) {
    const pts = []; for (let k = 0; k <= 26; k++) { const a = a0 * 0.6 + (Math.PI - a0 * 1.2) * k / 26; pts.push(new V3(cx + Math.cos(a) * 0.66, -0.35 + Math.sin(a) * 0.66, z + Math.sign(z) * 0.05 * Math.sin(a))); }
    flares.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 52, 0.07, 8, false));
  }
  // Steinbeskyttelse, støtfangere og skjermer
  for (const z of [-1, 1]) flares.push(at(rbox(1.08, 0.1, 0.12, 0.03), 0.02, -0.27, z * (W + 0.04)));
  flares.push(at(rbox(0.24, 0.2, 1.92, 0.04), 2.08, -0.18), at(rbox(0.2, 0.2, 1.8, 0.04), -2.03, -0.16));
  flares.push(at(rbox(0.04, 0.38, 0.92, 0.01), 2.02, 0.14));
  for (const z of [-1, 1]) flares.push(at(rbox(0.03, 0.28, 0.3, 0.02), 1.72, -0.06, z * 0.86), at(rbox(0.03, 0.28, 0.3, 0.02), -1.62, -0.06, z * 0.86));
  mk(merge(flares), MAT.black, body);
  // Grill med vertikale spiler, runde lykter og kufanger
  const chrome = [];
  for (let k = 0; k < 9; k++) chrome.push(at(new THREE.BoxGeometry(0.03, 0.3, 0.035), 2.035, 0.14, -0.36 + k * 0.09));
  for (const z of [-1, 1]) { const b = new THREE.TorusGeometry(0.115, 0.02, 10, 28); b.rotateY(Math.PI / 2); b.translate(2.02, 0.25, z * 0.62); chrome.push(b); }
  for (const z of [-1, 1]) chrome.push(tubeGeo([[2.18, -0.1, z * 0.75], [2.28, 0.15, z * 0.7], [2.26, 0.42, z * 0.55], [2.22, 0.45, 0]].map(p => p), 0.032, 24));
  chrome.push(tubeGeo([[2.26, 0.42, -0.55], [2.22, 0.45, 0], [2.26, 0.42, 0.55]], 0.032, 20), segGeo([2.18, 0.05, -0.7], [2.18, 0.05, 0.7], 0.03));
  const exh = new THREE.CylinderGeometry(0.045, 0.045, 0.3, 14); exh.rotateZ(Math.PI / 2); exh.translate(-2.0, -0.28, -0.5); chrome.push(exh);
  for (const z of [-1, 1]) chrome.push(at(rbox(0.06, 0.03, 0.18, 0.01), 0.15, 0.32, z * (W + 0.05)));
  mk(merge(chrome), MAT.chrome, body);
  const lamps = [];
  for (const z of [-1, 1]) { const l = new THREE.CylinderGeometry(0.1, 0.1, 0.03, 26); l.rotateZ(Math.PI / 2); l.translate(2.03, 0.25, z * 0.62); lamps.push(l); }
  for (let k = 0; k < 4; k++) { const l = new THREE.CylinderGeometry(0.07, 0.07, 0.05, 20); l.rotateZ(Math.PI / 2); l.translate(0.36, 1.55, -0.45 + k * 0.3); lamps.push(l); }
  mk(merge(lamps), MAT.lamp, body, false);
  mk(merge([at(rbox(0.04, 0.12, 0.1, 0.02), 2.02, 0.03, 0.62), at(rbox(0.04, 0.12, 0.1, 0.02), 2.02, 0.03, -0.62)]), std({ color: '#ff9a1f', emissive: '#ff8a00', emissiveIntensity: 0.4 }), body, false);
  mk(merge([at(rbox(0.04, 0.3, 0.1, 0.02), -1.97, 0.22, 0.72), at(rbox(0.04, 0.3, 0.1, 0.02), -1.97, 0.22, -0.72)]), MAT.tail, body, false);
  // Hytte: stolper i lakk, tak i mønsterfarge, glass rundt
  const RY = 1.34, pil = [];
  const pillars = [[0.62, 0.5, 0.42, RY], [-0.42, 0.48, -0.44, RY], [-1.12, 0.48, -1.12, RY], [-1.88, 0.48, -1.86, RY]];
  for (const [x0, y0, x1, y1] of pillars) for (const z of [-1, 1]) pil.push(segGeo([x0, y0, z * (W - 0.03)], [x1, y1 - 0.02, z * (W - 0.05)], 0.045, 8));
  pil.push(segGeo([0.62, 0.5, -(W - 0.03)], [0.62, 0.5, W - 0.03], 0.04), segGeo([-1.9, 0.5, -(W - 0.03)], [-1.9, 0.5, W - 0.03], 0.04));
  mk(merge(pil), MAT.paint, body);
  mk(at(rbox(2.5, 0.08, W * 2 + 0.06, 0.035), -0.73, RY), MAT.stripe, body);
  const gl = [glassQuad([0.6, 0.52, -W + 0.06], [0.6, 0.52, W - 0.06], [0.44, RY - 0.03, W - 0.07], [0.44, RY - 0.03, -W + 0.07]), glassQuad([-1.9, 0.52, W - 0.05], [-1.9, 0.52, -W + 0.05], [-1.88, RY - 0.03, -W + 0.06], [-1.88, RY - 0.03, W - 0.06])];
  for (const z of [-1, 1]) {
    const zz = z * (W - 0.04);
    gl.push(glassQuad([0.58, 0.52, zz], [-0.42, 0.5, zz], [-0.44, RY - 0.03, zz], [0.42, RY - 0.03, zz]));
    gl.push(glassQuad([-0.46, 0.5, zz], [-1.1, 0.5, zz], [-1.12, RY - 0.03, zz], [-0.46, RY - 0.03, zz]));
    gl.push(glassQuad([-1.14, 0.5, zz], [-1.86, 0.5, zz], [-1.86, RY - 0.03, zz], [-1.14, RY - 0.03, zz]));
  }
  mk(merge(gl), MAT.glass, body, false);
  // Takstativ med kanner, snorkel, speil, reservehjul, dørhåndtak
  const dark = [];
  for (const z of [-1, 1]) dark.push(segGeo([-1.75, RY + 0.12, z * 0.72], [0.3, RY + 0.12, z * 0.72], 0.022));
  for (let k = 0; k < 5; k++) { const x = -1.7 + k * 0.48; dark.push(segGeo([x, RY + 0.04, -0.72], [x, RY + 0.12, -0.72], 0.018), segGeo([x, RY + 0.04, 0.72], [x, RY + 0.12, 0.72], 0.018), segGeo([x, RY + 0.12, -0.72], [x, RY + 0.12, 0.72], 0.018)); }
  dark.push(segGeo([0.36, RY + 0.12, -0.6], [0.36, RY + 0.12, 0.6], 0.03));
  // Snorkel på høyre side
  dark.push(tubeGeo([[1.25, 0.5, -W - 0.06], [0.75, 0.56, -W - 0.06], [0.58, 0.8, -W - 0.06], [0.46, RY + 0.1, -W - 0.04]], 0.045, 24));
  dark.push(at(rbox(0.16, 0.12, 0.12, 0.04), 0.48, RY + 0.16, -W - 0.04));
  for (const z of [-1, 1]) dark.push(segGeo([0.58, 0.62, z * (W + 0.0)], [0.66, 0.72, z * (W + 0.18)], 0.015), at(rbox(0.05, 0.14, 0.2, 0.03), 0.67, 0.76, z * (W + 0.24)));
  dark.push(at(rbox(0.2, 0.06, 1.4, 0.02), 0.6, 0.55)); // dashbord-kant
  mk(merge(dark), MAT.dark, body);
  const cans = [];
  for (const z of [-0.35, 0.35]) cans.push(at(rbox(0.44, 0.3, 0.16, 0.04), -1.25, RY + 0.27, z));
  mk(merge(cans), std({ color: '#3f5a2a', roughness: 0.6 }), body);
  mk(at(rbox(0.5, 0.18, 0.5, 0.04), -0.45, RY + 0.21, 0), std({ color: '#5a4a35', roughness: 0.9 }), body);
  const spare = new THREE.Group(); spare.position.set(-2.12, 0.42, 0); spare.rotation.y = Math.PI / 2; body.add(spare);
  { mk(tireGeo(0.44, 0.3, 0.27, 20, 0.44), MAT.rubber, spare); const rimG = new THREE.CylinderGeometry(0.27, 0.27, 0.22, 24); rimG.rotateX(Math.PI / 2); mk(rimG, MAT.rim, spare); const cv = new THREE.CylinderGeometry(0.2, 0.2, 0.05, 24); cv.rotateX(Math.PI / 2); cv.translate(0, 0, -0.14); mk(cv, MAT.stripe, spare, false); }
  // Interiør: seter og ratt
  const seats = [];
  for (const z of [0.3, -0.32]) { seats.push(at(rbox(0.46, 0.12, 0.44, 0.05), -0.42, 0.18, z), at(rbox(0.12, 0.62, 0.44, 0.05), -0.66, 0.48, z, 0.12)); }
  const sw = new THREE.TorusGeometry(0.17, 0.022, 8, 28); sw.rotateY(Math.PI / 2); sw.rotateZ(Math.atan2(-0.3, 0.2)); sw.translate(0.22, 0.6, 0.3); seats.push(sw);
  mk(merge(seats), MAT.seat, body);
  // Startnummer på dørene
  for (const z of [1, -1]) { const p = new THREE.PlaneGeometry(0.38, 0.38); if (z < 0) p.rotateY(Math.PI); p.translate(0.05, 0.14, z * (W + 0.006)); mk(p, DECAL.car.mat, body, false); }
  // Antenne med vimpel
  const flagG = new THREE.Group(); flagG.position.set(-1.8, 2.25, -0.72); body.add(flagG);
  mk(segGeo([-1.8, 0.5, -0.74], [-1.8, 2.26, -0.72], 0.01, 6), MAT.dark, body);
  const fl = new THREE.BufferGeometry(); fl.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -0.38, -0.09, 0, 0, -0.2, 0], 3)); fl.computeVertexNormals();
  const flag = mk(fl, MAT.stripe.clone(), flagG, false); flag.material.side = THREE.DoubleSide; MAT.flag = flag.material;
  // Hjul og hjuloppheng (dynamiske)
  const wheels = [[carWheel(false), carWheel(true)], [carWheel(false), carWheel(true)]];
  wheels.flat().forEach(w => { if (w.far) w.hub.rotation.y = Math.PI; root.add(w.hub); });
  const springG = new THREE.TubeGeometry(new Helix(0.075, 8), 140, 0.015, 6, false), damperG = unitCyl(0.032), armG = unitBox(0.08, 0.08), axleG = unitCyl(0.06);
  const susp = [];
  for (let i = 0; i < 2; i++) for (const sd of [1, -1]) susp.push({ i, sd, spring: mk(springG, MAT.spring, root), damper: mk(damperG, MAT.dark, root), arm: mk(armG, MAT.dark, root) });
  const axles = [mk(axleG, MAT.dark, root), mk(axleG, MAT.dark, root)];
  const diffs = [mk(new THREE.SphereGeometry(0.15, 16, 12), MAT.dark, root), mk(new THREE.SphereGeometry(0.15, 16, 12), MAT.dark, root)];
  body.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { type: 'car', root, body, wheels, susp, axles, diffs, flagG, wz: 0.98 };
}
// ---------- Veteranbil: 30-talls roadster med frittstående skjermer, stigtrinn og eikehjul ----------
function vintageWheel(far) {
  if (!GEO.vtTire) {
    const R = 0.4, w = 0.15;
    const prof = [[0.3, -w * 0.45], [R - 0.05, -w * 0.5], [R - 0.01, -w * 0.38], [R, -w * 0.15], [R, w * 0.15], [R - 0.01, w * 0.38], [R - 0.05, w * 0.5], [0.3, w * 0.45]];
    const t = new THREE.LatheGeometry(prof.map(([a, b]) => new V2(a, b)), 48); t.rotateX(Math.PI / 2); GEO.vtTire = t;
    const ww = new THREE.RingGeometry(0.305, 0.355, 48); ww.translate(0, 0, w * 0.5 + 0.003); GEO.vtWhite = ww;
    const rim = new THREE.TorusGeometry(0.29, 0.018, 8, 48); GEO.vtRim = rim;
    const sp = []; for (let k = 0; k < 36; k++) { const a = k / 36 * Math.PI * 2, sd = k % 2 ? 1 : -1; sp.push(segGeo([Math.cos(a) * 0.05, Math.sin(a) * 0.05, sd * 0.05], [Math.cos(a + 0.15 * sd) * 0.285, Math.sin(a + 0.15 * sd) * 0.285, 0], 0.005, 4)); }
    GEO.vtSpokes = merge(sp);
    const hb = new THREE.CylinderGeometry(0.06, 0.075, 0.12, 20); hb.rotateX(Math.PI / 2); hb.translate(0, 0, 0.04); GEO.vtHub = hb;
  }
  const hub = new THREE.Group(), spin = new THREE.Group(); hub.add(spin);
  mk(GEO.vtTire, MAT.rubber, spin); mk(GEO.vtWhite, MAT.white2 || (MAT.white2 = std({ color: '#f3f0e6', roughness: 0.7, side: THREE.DoubleSide })), spin, false);
  mk(GEO.vtRim, MAT.chrome, spin, false); mk(GEO.vtSpokes, MAT.chrome, spin, false); mk(GEO.vtHub, MAT.chrome, spin, false);
  return { hub, spin, far };
}
function fenderGeo(cx, cy, r0, a0, a1, width, zc) {
  const sh = new THREE.Shape(); sh.absarc(0, 0, r0 + 0.035, a0, a1, false); sh.absarc(0, 0, r0, a1, a0, true); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: width, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 3, curveSegments: 40 });
  g.translate(cx, cy, zc - width / 2); return g;
}
function buildVintage() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const FB = std({ color: '#141518', roughness: 0.25, metalness: 0.3 });
  // Ramme, stigtrinn og skjermer (svarte)
  const blk = [at(rbox(3.4, 0.08, 0.9, 0.02), 0.0, -0.08)];
  for (const z of [-1, 1]) {
    blk.push(at(rbox(1.25, 0.04, 0.26, 0.015), -0.05, -0.18, z * 0.72));
    blk.push(fenderGeo(1.15, -0.12, 0.46, 0.15, 2.7, 0.27, z * 0.71));
    blk.push(fenderGeo(-1.2, -0.12, 0.46, 0.35, 3.0, 0.27, z * 0.71));
    // Overgang fra skjerm ned til stigtrinnet
    blk.push(tubeGeo([[0.62, -0.17, z * 0.71], [0.55, -0.18, z * 0.72]], 0.02, 4));
  }
  mk(merge(blk), FB, body);
  // Motorpanser: avrundet, smalt, med kjølespjeld
  const hood = loft([[0, 0.22, 0.36], [0.5, 0.235, 0.36], [1.0, 0.24, 0.34]].map(([y, rx, rz]) => [y, rx, rz]), 28);
  hood.rotateZ(-Math.PI / 2); hood.translate(0.55, 0.3, 0); hood.scale(1, 1, 1);
  const hm = new THREE.Mesh(hood, MAT.paint); body.add(hm); hm.castShadow = true;
  // Karosseri: cockpit og avrundet bakparti
  const tub = new THREE.Shape(); tub.moveTo(0.58, -0.04); tub.lineTo(0.58, 0.56); tub.lineTo(0.26, 0.6); tub.quadraticCurveTo(0.18, 0.6, 0.18, 0.5); tub.lineTo(0.18, 0.12); tub.lineTo(-1.02, 0.12); tub.lineTo(-1.02, 0.5); tub.quadraticCurveTo(-1.3, 0.62, -1.55, 0.52);
  tub.quadraticCurveTo(-1.95, 0.38, -1.95, 0.12); tub.quadraticCurveTo(-1.95, -0.04, -1.75, -0.04); tub.closePath();
  const tubG = new THREE.ExtrudeGeometry(tub, { depth: 1.12, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 5, curveSegments: 24 }); tubG.translate(0, 0, -0.56);
  mk(tubG, MAT.paint, body);
  // Lave dører på hver side av cockpiten
  const door = new THREE.Shape(); door.moveTo(0.2, 0.1); door.lineTo(0.2, 0.52); door.quadraticCurveTo(-0.4, 0.4, -1.04, 0.5); door.lineTo(-1.04, 0.1); door.closePath();
  for (const z of [-1, 1]) { const dg = new THREE.ExtrudeGeometry(door, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 16 }); dg.translate(0, 0, z * 0.56 - 0.03); mk(dg, MAT.paint, body); }
  // Kjølergrill i krom med vertikale spiler, lykter på bøyle, støtfangere
  const ch = [at(rbox(0.12, 0.72, 0.56, 0.05), 1.6, 0.26)];
  const grill = []; for (let k = 0; k < 11; k++) grill.push(at(new THREE.BoxGeometry(0.02, 0.58, 0.018), 1.665, 0.25, -0.2 + k * 0.04));
  for (const z of [-1, 1]) { const b = new THREE.SphereGeometry(0.15, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2); b.rotateZ(-Math.PI / 2); b.translate(1.6, 0.5, z * 0.48); ch.push(b); ch.push(segGeo([1.55, 0.5, z * 0.48], [1.55, 0.5, 0], 0.016)); }
  ch.push(segGeo([1.95, -0.12, -0.75], [1.95, -0.12, 0.75], 0.035), segGeo([-2.0, -0.08, -0.7], [-2.0, -0.08, 0.7], 0.035));
  for (const z of [-1, 1]) ch.push(segGeo([1.95, -0.12, z * 0.5], [1.7, -0.1, z * 0.4], 0.02), segGeo([-2.0, -0.08, z * 0.5], [-1.85, -0.05, z * 0.4], 0.02));
  ch.push(at(new THREE.SphereGeometry(0.035, 10, 8), 1.6, 0.66), segGeo([1.6, 0.66, 0], [1.66, 0.74, 0], 0.012));
  // Frontrute-ramme
  for (const z of [-1, 1]) ch.push(segGeo([0.48, 0.58, z * 0.52], [0.44, 1.02, z * 0.52], 0.018));
  ch.push(segGeo([0.44, 1.02, -0.52], [0.44, 1.02, 0.52], 0.018), segGeo([0.48, 0.58, -0.52], [0.48, 0.58, 0.52], 0.018));
  // Eksosrør og sidespeil
  ch.push(segGeo([0.3, -0.16, -0.62], [-1.6, -0.16, -0.62], 0.03), segGeo([0.55, 0.62, 0.56], [0.6, 0.74, 0.64], 0.01));
  mk(merge(ch), MAT.chrome, body); mk(merge(grill), MAT.dark, body);
  const lamps = []; for (const z of [-1, 1]) { const l = new THREE.CircleGeometry(0.13, 24); l.rotateY(Math.PI / 2); l.translate(1.605, 0.5, z * 0.48); lamps.push(l); }
  mk(merge(lamps), MAT.lamp, body, false);
  mk(merge([at(new THREE.SphereGeometry(0.05, 12, 10), -1.96, 0.3, 0.42), at(new THREE.SphereGeometry(0.05, 12, 10), -1.96, 0.3, -0.42)]), MAT.tail, body, false);
  mk(glassQuad([0.47, 0.6, -0.5], [0.47, 0.6, 0.5], [0.44, 1.0, 0.5], [0.44, 1.0, -0.5]), MAT.glass, body, false);
  // Panserlister og kjølespjeld
  const lv = []; for (const z of [-1, 1]) for (let k = 0; k < 7; k++) lv.push(at(new THREE.BoxGeometry(0.03, 0.14, 0.012), 1.25 - k * 0.07, 0.3, z * 0.365));
  mk(merge(lv), MAT.dark, body);
  // Skinnseter, sammenslått kalesje, ratt
  const leather = std({ color: '#7a3e22', roughness: 0.6 });
  mk(merge([at(rbox(0.5, 0.16, 1.0, 0.07), -0.62, 0.2), at(rbox(0.16, 0.5, 1.0, 0.07), -0.86, 0.45, 0, 0.18)]), leather, body);
  const top = new THREE.CylinderGeometry(0.13, 0.13, 1.08, 16); top.rotateX(Math.PI / 2); top.scale(1.4, 1, 1); top.translate(-1.2, 0.62, 0);
  mk(top, std({ color: '#d9cdae', roughness: 0.9 }), body);
  const sw = new THREE.TorusGeometry(0.2, 0.015, 8, 30); sw.rotateY(Math.PI / 2); sw.rotateZ(-0.6); sw.translate(0.18, 0.58, 0.26);
  mk(merge([sw, segGeo([0.18, 0.58, 0.26], [0.45, 0.3, 0.26], 0.018), at(rbox(0.06, 0.3, 1.1, 0.02), 0.45, 0.42)]), FB, body);
  // Reservehjul bak
  const spare = new THREE.Group(); spare.position.set(-2.03, 0.28, 0); spare.rotation.y = Math.PI / 2; body.add(spare);
  { const w = vintageWheel(false); spare.add(w.hub); }
  // Startnummer på sidene
  for (const z of [1, -1]) { const p = new THREE.PlaneGeometry(0.32, 0.32); if (z < 0) p.rotateY(Math.PI); p.translate(-1.3, 0.26, z * 0.625); mk(p, DECAL.racer.mat, body, false); }
  // Skjerf som vaier
  const scarfG = new THREE.Group(); scarfG.position.set(-0.6, 0.95, 0.38); body.add(scarfG);
  const sc = new THREE.BufferGeometry(); sc.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -0.5, -0.05, 0.02, -0.48, -0.14, 0.03, 0, 0, 0, -0.48, -0.14, 0.03, 0, -0.08, 0], 3)); sc.computeVertexNormals();
  const scarf = mk(sc, MAT.stripe.clone(), scarfG, false); scarf.material.side = THREE.DoubleSide; MAT.scarf = scarf.material;
  // Hjul (dynamiske)
  const wheels = [[vintageWheel(false), vintageWheel(true)], [vintageWheel(false), vintageWheel(true)]];
  wheels.flat().forEach(w => { if (w.far) w.hub.rotation.y = Math.PI; root.add(w.hub); });
  const arms = [];
  for (let i = 0; i < 2; i++) for (const sd of [1, -1]) arms.push({ i, sd, up: 0.02, m: mk(unitBox(0.05, 0.05), FB, root) });
  body.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { type: 'racer', root, body, wheels, arms, scarfG, wz: 0.71 };
}

// ================= Motorsykkel: crossersykkel-detaljer =================
function upgradeBike(B) {
  const body = B.body, WP = std({ color: '#f2f3ef', roughness: 0.42, metalness: 0 });
  // Lav skjerm på forhjulet byttes mot en høy crosserskjerm under styret
  for (const c of B.fw.hub.children) if (c.isMesh && c.material === MAT.paintPlain) c.visible = false;
  const fe = shapeOf([[0.4, 0.44], [0.52, 0.475], [0.68, 0.49], [0.86, 0.47], [1.02, 0.425], [1.16, 0.35], [1.2, 0.31], [1.15, 0.315], [1.0, 0.395], [0.85, 0.44], [0.68, 0.46], [0.52, 0.447], [0.41, 0.415]]);
  mk(extrude(fe, 0.13, 0.025, undefined, 4), WP, body);
  // Bakskjerm som stikker opp bak setet
  mk(extrude(shapeOf([[-1.0, 0.5], [-1.2, 0.54], [-1.42, 0.62], [-1.47, 0.6], [-1.24, 0.49], [-1.0, 0.46]]), 0.2, 0.02, undefined, 3), WP, body);
  // Håndbeskyttere
  for (const sd of [1, -1]) {
    const hg = tubeGeo([[0.43, 0.8, sd * 0.33], [0.55, 0.83, sd * 0.4], [0.58, 0.8, sd * 0.45], [0.49, 0.78, sd * 0.47]], 0.03, 20, 8);
    mk(hg, WP, body);
    const sh = new THREE.SphereGeometry(0.09, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2); sh.scale(1.1, 0.55, 0.42); sh.rotateZ(-Math.PI / 2); sh.translate(0.55, 0.81, sd * 0.42); mk(sh, MAT.paint, body);
  }
  // Motorbeskyttelse, gaffelbeskyttere og kjøleribber
  mk(merge([at(rbox(0.52, 0.03, 0.27, 0.012), 0.04, -0.355), at(rbox(0.03, 0.12, 0.27, 0.012), 0.31, -0.29, 0, -0.5)]), MAT.dark, body);
  const lv = []; for (let k = 0; k < 4; k++) for (const z of [0.218, -0.218]) lv.push(at(new THREE.BoxGeometry(0.16, 0.012, 0.01), 0.38, 0.22 + k * 0.05, z, -0.9));
  mk(merge(lv), MAT.dark, body);
  for (const f of B.fork) { const g = new THREE.BoxGeometry(0.05, 0.22, 0.03); g.translate(0.02, 0, f.sd * 0.025); const m = mk(g, WP, f.lo); m.position.set(0, 0.34, 0); }
  // Startnummer på frontplaten
  const np = canvasTex(128, 128, (x, W, H) => { x.fillStyle = '#ffd400'; x.fillRect(0, 0, W, H); x.fillStyle = '#111'; x.font = "bold 92px 'Arial Black',sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('21', W / 2, H / 2 + 6); });
  const pl = new THREE.PlaneGeometry(0.2, 0.2); pl.rotateY(Math.PI / 2); pl.rotateZ(-0.35); pl.translate(0.66, 0.53, 0); mk(pl, new THREE.MeshStandardMaterial({ map: np, roughness: 0.5 }), body, false);
  return B;
}

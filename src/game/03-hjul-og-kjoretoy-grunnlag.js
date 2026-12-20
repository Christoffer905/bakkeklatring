// ================= Hjul =================
function tireGeo(r, w, inner, lugs, lugW) {
  const hw = w / 2, prof = [[inner, -hw * 0.9], [r - 0.07, -hw], [r - 0.02, -hw * 0.86], [r, -hw * 0.5], [r, hw * 0.5], [r - 0.02, hw * 0.86], [r - 0.07, hw], [inner, hw * 0.9]];
  const lathe = new THREE.LatheGeometry(prof.map(([a, b]) => new V2(a, b)), 56); lathe.rotateX(Math.PI / 2);
  const parts = [lathe];
  for (let k = 0; k < lugs; k++) {
    const a = k / lugs * Math.PI * 2;
    for (const side of [-1, 1]) {
      const b = new THREE.BoxGeometry(0.075, 0.05, w * lugW);
      b.translate(0, r + 0.012, side * w * (0.5 - lugW / 2) * (k % 2 ? 1 : 0.6));
      b.rotateZ(a + (side > 0 ? 0.08 : 0));
      parts.push(b);
    }
  }
  return merge(parts);
}
const GEO = {};
function carWheel(far) {
  if (!GEO.carTire) {
    GEO.carTire = tireGeo(0.45, 0.36, 0.29, 22, 0.44);
    const s = new THREE.Shape(); s.absarc(0, 0, 0.285, 0, Math.PI * 2, false);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6, h = new THREE.Path(); h.absarc(Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.062, 0, Math.PI * 2, true); s.holes.push(h); }
    GEO.carRim = extrude(s, 0.04, 0.014, 0.1, 2);
    const barrel = new THREE.CylinderGeometry(0.29, 0.29, 0.3, 36, 1, true); barrel.rotateX(Math.PI / 2);
    GEO.carBarrel = barrel;
    const nuts = []; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; const n = new THREE.CylinderGeometry(0.018, 0.018, 0.05, 6); n.rotateX(Math.PI / 2); n.translate(Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.17); nuts.push(n); }
    const cap = new THREE.CylinderGeometry(0.06, 0.07, 0.05, 20); cap.rotateX(Math.PI / 2); cap.translate(0, 0, 0.17); nuts.push(cap);
    GEO.carHub = merge(nuts);
    const disc = new THREE.CylinderGeometry(0.21, 0.21, 0.025, 32); disc.rotateX(Math.PI / 2); GEO.carDisc = disc;
    const back = new THREE.CylinderGeometry(0.29, 0.29, 0.01, 36); back.rotateX(Math.PI / 2); back.translate(0, 0, -0.13); GEO.carBack = back;
    GEO.carCaliper = at(rbox(0.12, 0.17, 0.08, 0.03), -0.19, 0.05, 0.02);
  }
  const hub = new THREE.Group(), spin = new THREE.Group(); hub.add(spin);
  mk(GEO.carTire, MAT.rubber, spin); mk(GEO.carBarrel, MAT.dark, spin, false); mk(GEO.carRim, MAT.rim, spin); mk(GEO.carHub, MAT.chrome, spin, false); mk(GEO.carDisc, MAT.alu, spin, false); mk(GEO.carBack, MAT.black, spin, false);
  mk(GEO.carCaliper, MAT.caliper, hub, false);
  return { hub, spin, far };
}
function bikeWheel() {
  if (!GEO.bikeTire) {
    GEO.bikeTire = tireGeo(0.42, 0.2, 0.31, 30, 0.38);
    GEO.bikeRim = new THREE.TorusGeometry(0.305, 0.022, 10, 56);
    const sp = [];
    for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2, s = k % 2 ? 1 : -1; sp.push(segGeo([Math.cos(a) * 0.05, Math.sin(a) * 0.05, s * 0.05], [Math.cos(a + 0.2 * s) * 0.3, Math.sin(a + 0.2 * s) * 0.3, 0], 0.0055, 5)); }
    GEO.bikeSpokes = merge(sp);
    const hb = new THREE.CylinderGeometry(0.05, 0.05, 0.15, 18); hb.rotateX(Math.PI / 2); GEO.bikeHub = hb;
    const disc = new THREE.CylinderGeometry(0.14, 0.14, 0.012, 28); disc.rotateX(Math.PI / 2); disc.translate(0, 0, 0.075); GEO.bikeDisc = disc;
    const spr = new THREE.CylinderGeometry(0.12, 0.12, 0.012, 28); spr.rotateX(Math.PI / 2); spr.translate(0, 0, -0.075); GEO.bikeSprocket = spr;
    GEO.bikeCaliper = at(rbox(0.1, 0.07, 0.05, 0.02), -0.12, 0.08, 0.09);
  }
  const hub = new THREE.Group(), spin = new THREE.Group(); hub.add(spin);
  mk(GEO.bikeTire, MAT.rubber, spin); mk(GEO.bikeRim, MAT.rim, spin); mk(GEO.bikeSpokes, MAT.chrome, spin, false); mk(GEO.bikeHub, MAT.alu, spin, false);
  mk(GEO.bikeDisc, MAT.alu, spin, false); mk(GEO.bikeSprocket, MAT.dark, spin, false); mk(GEO.bikeCaliper, MAT.caliper, hub, false);
  return { hub, spin, far: false };
}

// ================= Fører og hjelm =================
function helmetAt(parent, x, y, z, r, type) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  mk(new THREE.SphereGeometry(r, 30, 22), MAT.helmet, g);
  mk(new THREE.SphereGeometry(r * 1.012, 6, 16, Math.PI - 0.1, 0.2, 0, Math.PI * 0.4), MAT.stripe, g, false);
  mk(new THREE.SphereGeometry(r * 1.012, 6, 16, -0.1, 0.2, 0, Math.PI * 0.72), MAT.stripe, g, false);
  if (type === 'full') {
    mk(new THREE.SphereGeometry(r * 1.035, 26, 10, Math.PI - 0.78, 1.56, Math.PI * 0.36, Math.PI * 0.2), MAT.visor, g, false);
  } else {
    const chin = mk(new THREE.SphereGeometry(r * 0.96, 22, 10, Math.PI - 0.85, 1.7, Math.PI * 0.56, Math.PI * 0.3), MAT.helmet, g);
    chin.scale.set(1.5, 0.95, 0.92); chin.position.set(0.035, -0.015, 0);
    mk(at(rbox(0.28, 0.026, 0.3, 0.012), r * 0.72, r * 0.64, 0, -0.28), MAT.stripe, g);
    mk(at(rbox(0.08, 0.1, 0.32, 0.035), r * 0.95, 0.01, 0), MAT.visor, g, false);
    mk(at(rbox(0.05, 0.07, 0.07, 0.015), r * 1.42, -r * 0.42, 0, -0.2), MAT.dark, g, false);
    const strap = new THREE.TorusGeometry(r * 1.0, 0.018, 6, 36); strap.rotateX(Math.PI / 2);
    strap.translate(0, 0.01, 0); mk(strap, MAT.stripe, g, false);
  }
  return g;
}

// ================= Terrengbil =================
function buildCar() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const s = new THREE.Shape();
  s.moveTo(-1.78, 0.38); s.lineTo(-1.83, 0.0); s.lineTo(-1.76, -0.3);
  s.absarc(-1.15, -0.32, 0.58, Math.PI, 0, true);
  s.lineTo(0.62, -0.32);
  s.absarc(1.2, -0.32, 0.58, Math.PI, 0, true);
  s.lineTo(1.9, -0.26); s.lineTo(1.97, 0.04); s.lineTo(1.87, 0.3); s.lineTo(0.85, 0.42); s.lineTo(0.56, 0.45); s.lineTo(0.4, 0.21);
  s.lineTo(-0.7, 0.21); s.lineTo(-0.82, 0.44); s.lineTo(-1.7, 0.46); s.closePath();
  const shell = new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: true, bevelThickness: 0.11, bevelSize: 0.075, bevelSegments: 7, curveSegments: 40 });
  shell.translate(0, 0, -0.6);
  const bulge = extrude(shapeOf([[0.92, 0.405], [1.08, 0.475], [1.58, 0.43], [1.74, 0.33], [1.5, 0.33]]), 0.46, 0.04);
  mk(merge([shell, bulge]), MAT.paint, body);
  // Hjulkasser
  const arches = [];
  for (const cx of [-1.15, 1.2]) for (const z of [-0.74, 0.74]) {
    const pts = []; for (let k = 0; k <= 24; k++) { const a = Math.PI * (0.02 + 0.96 * k / 24); pts.push(new V3(cx + Math.cos(a) * 0.68, -0.32 + Math.sin(a) * 0.64, z + Math.sign(z) * 0.03 * Math.sin(a))); }
    arches.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.075, 10, false));
    for (const e of [pts[0], pts[24]]) arches.push(new THREE.SphereGeometry(0.075, 10, 8).translate(e.x, e.y, e.z));
  }
  for (const z of [-0.76, 0.76]) { arches.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(-0.5, -0.36, z), new V3(0.0, -0.38, z), new V3(0.55, -0.36, z)]), 12, 0.055, 8, false)); arches.push(segGeo([-0.3, -0.37, z], [-0.3, -0.22, z * 0.9], 0.03), segGeo([0.35, -0.37, z], [0.35, -0.22, z * 0.9], 0.03)); }
  mk(merge(arches), MAT.black, body);
  // Speil, reservehjul og jerrykanne-holder
  const extra = [];
  for (const z of [-1, 1]) { extra.push(segGeo([0.52, 0.5, z * 0.66], [0.45, 0.72, z * 0.8], 0.016), at(rbox(0.05, 0.13, 0.2, 0.03), 0.45, 0.77, z * 0.86)); }
  mk(merge(extra), MAT.dark, body);
  const spare = new THREE.Group(); spare.position.set(-2.02, 0.12, 0); spare.rotation.y = Math.PI / 2; body.add(spare);
  { const t = tireGeo(0.36, 0.26, 0.23, 18, 0.44); mk(t, MAT.rubber, spare); const rimG = new THREE.CylinderGeometry(0.23, 0.23, 0.2, 24); rimG.rotateX(Math.PI / 2); mk(rimG, MAT.rim, spare); const capG = new THREE.CylinderGeometry(0.08, 0.1, 0.06, 16); capG.rotateX(Math.PI / 2); capG.translate(0, 0, -0.12); mk(capG, MAT.chrome, spare, false); }
  // Understell, støtfangere, grill
  const dark = [
    at(rbox(3.1, 0.08, 1.0, 0.03), 0.15, -0.37), at(rbox(0.22, 0.17, 1.64, 0.06), 1.99, -0.22), at(rbox(0.2, 0.17, 1.5, 0.06), -1.87, -0.2),
    at(rbox(0.22, 0.2, 1.15, 0.05), 0.46, 0.33), at(rbox(0.1, 0.09, 0.96, 0.03), 0.32, 1.07),
    segGeo([0.45, 0.36, 0.27], [0.25, 0.6, 0.27], 0.022), segGeo([-1.62, 0.46, -0.55], [-1.62, 1.75, -0.55], 0.011, 6)
  ];
  mk(merge(dark), MAT.dark, body);
  mk(at(rbox(0.04, 0.2, 0.64, 0.01), 1.955, 0.06), MAT.black, body);
  const bars = []; for (let k = 0; k < 7; k++) bars.push(at(new THREE.BoxGeometry(0.03, 0.17, 0.026), 1.975, 0.06, -0.27 + k * 0.09));
  const lampsC = [];
  for (const z of [-0.5, 0.5]) { const h = new THREE.CylinderGeometry(0.105, 0.105, 0.08, 26); h.rotateZ(Math.PI / 2); h.translate(1.92, 0.16, z); bars.push(h); }
  const exh = new THREE.CylinderGeometry(0.05, 0.05, 0.34, 16); exh.rotateZ(Math.PI / 2); exh.translate(-1.93, -0.27, 0.45); bars.push(exh);
  mk(merge(bars), MAT.chrome, body);
  for (const z of [-0.5, 0.5]) { const l = new THREE.CylinderGeometry(0.086, 0.086, 0.02, 26); l.rotateZ(Math.PI / 2); l.translate(1.965, 0.16, z); lampsC.push(l); const f = new THREE.CylinderGeometry(0.045, 0.045, 0.03, 16); f.rotateZ(Math.PI / 2); f.translate(2.1, -0.2, z * 0.82); lampsC.push(f); }
  for (let k = 0; k < 4; k++) lampsC.push(at(rbox(0.03, 0.06, 0.17, 0.01), 0.375, 1.07, -0.33 + k * 0.22));
  mk(merge(lampsC), MAT.lamp, body, false);
  mk(merge([at(rbox(0.04, 0.13, 0.2, 0.02), -1.85, 0.29, 0.5), at(rbox(0.04, 0.13, 0.2, 0.02), -1.85, 0.29, -0.5)]), MAT.tail, body, false);
  // Styrebur og frontrute
  const cage = [
    tubeGeo([[-0.77, 0.22, -0.62], [-0.75, 0.95, -0.6], [-0.73, 1.2, -0.42], [-0.72, 1.245, 0], [-0.73, 1.2, 0.42], [-0.75, 0.95, 0.6], [-0.77, 0.22, 0.62]], 0.04, 60),
    tubeGeo([[0.56, 0.45, -0.6], [0.47, 0.75, -0.58], [0.39, 1.0, -0.55], [0.39, 1.0, 0], [0.39, 1.0, 0.55], [0.47, 0.75, 0.58], [0.56, 0.45, 0.6]], 0.035, 50)
  ];
  for (const z of [-1, 1]) {
    cage.push(segGeo([-0.73, 1.2, z * 0.44], [0.39, 1.0, z * 0.53], 0.035), segGeo([-0.73, 1.18, z * 0.45], [-1.55, 0.47, z * 0.55], 0.033), segGeo([-0.75, 0.7, z * 0.6], [0.5, 0.62, z * 0.6], 0.03));
  }
  mk(merge(cage), MAT.dark, body);
  const gl = new THREE.BufferGeometry();
  gl.setAttribute('position', new THREE.Float32BufferAttribute([0.55, 0.47, -0.56, 0.55, 0.47, 0.56, 0.4, 0.98, 0.53, 0.55, 0.47, -0.56, 0.4, 0.98, 0.53, 0.4, 0.98, -0.53], 3));
  gl.computeVertexNormals();
  mk(gl, MAT.glass, body, false);
  // Seter og ratt
  const seats = [];
  for (const z of [0.27, -0.3]) { seats.push(at(rbox(0.48, 0.12, 0.42, 0.05), -0.4, 0.28, z)); seats.push(at(rbox(0.12, 0.62, 0.42, 0.05), -0.66, 0.56, z, 0.12)); seats.push(at(rbox(0.1, 0.16, 0.3, 0.04), -0.72, 0.95, z, 0.12)); }
  const wheel = new THREE.TorusGeometry(0.16, 0.022, 8, 28); wheel.rotateY(Math.PI / 2); wheel.rotateZ(Math.atan2(-0.26, 0.21)); wheel.translate(0.24, 0.62, 0.27);
  seats.push(wheel);
  mk(merge(seats), MAT.seat, body);
  // Antenne med vimpel
  const flagG = new THREE.Group(); flagG.position.set(-1.62, 1.73, -0.55); body.add(flagG);
  const fl = new THREE.BufferGeometry(); fl.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -0.38, -0.09, 0, 0, -0.2, 0], 3)); fl.computeVertexNormals();
  const flag = mk(fl, new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide, roughness: 0.6 }), flagG, false);
  flag.material = MAT.stripe.clone(); flag.material.side = THREE.DoubleSide; MAT.flag = flag.material;
  // Startnummer
  for (const z of [1, -1]) { const p = new THREE.PlaneGeometry(0.4, 0.4); if (z < 0) p.rotateY(Math.PI); p.translate(0.03, -0.05, z * 0.706); mk(p, DECAL.car.mat, body, false); }
  // Fører
  const d = new THREE.Group(); d.name = 'driver'; body.add(d); const z0 = 0.27;
  const suit = [capGeo([-0.42, 0.38, z0], [-0.34, 0.84, z0], 0.19), capGeo([-0.34, 0.84, z0 - 0.19], [-0.34, 0.84, z0 + 0.19], 0.085)];
  const pants = [];
  for (const sd of [-1, 1]) {
    const zz = z0 + sd * 0.19;
    suit.push(capGeo([-0.34, 0.84, zz], [-0.06, 0.63, zz + sd * 0.04], 0.065), capGeo([-0.06, 0.63, zz + sd * 0.04], [0.19, 0.66, z0 + sd * 0.14], 0.058));
    pants.push(capGeo([-0.38, 0.36, z0 + sd * 0.1], [0.1, 0.5, z0 + sd * 0.12], 0.09), capGeo([0.1, 0.5, z0 + sd * 0.12], [0.4, 0.27, z0 + sd * 0.12], 0.075));
  }
  mk(merge(suit), MAT.suit, d); mk(merge(pants), MAT.pants, d);
  mk(merge([new THREE.SphereGeometry(0.062, 12, 10).translate(0.21, 0.66, z0 + 0.14), new THREE.SphereGeometry(0.062, 12, 10).translate(0.21, 0.66, z0 - 0.14), capGeo([-0.3, 0.92, z0], [-0.26, 1.0, z0], 0.075)]), MAT.glove, d);
  helmetAt(d, -0.22, 1.12, z0, 0.255, 'full');
  // Hjul og hjuloppheng (dynamiske, i verdenskoordinater)
  const wheels = [[carWheel(false), carWheel(true)], [carWheel(false), carWheel(true)]];
  wheels.flat().forEach(w => { if (w.far) w.hub.rotation.y = Math.PI; root.add(w.hub); });
  const springG = new THREE.TubeGeometry(new Helix(0.07, 8), 140, 0.014, 6, false), damperG = unitCyl(0.03), armG = unitBox(0.07, 0.07), axleG = unitCyl(0.045);
  const susp = [];
  for (let i = 0; i < 2; i++) for (const sd of [1, -1]) {
    susp.push({ i, sd, spring: mk(springG, MAT.spring, root), damper: mk(damperG, MAT.dark, root), arm: mk(armG, MAT.dark, root) });
  }
  const axles = [mk(axleG, MAT.dark, root), mk(axleG, MAT.dark, root)];
  return { type: 'car', root, body, wheels, susp, axles, flagG };
}

// ================= Crossmotorsykkel =================
function buildBike() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  // Ramme
  const frame = [tubeGeo([[0.5, 0.64, 0], [0.22, 0.52, 0], [-0.18, 0.4, 0], [-0.34, 0.31, 0]], 0.04)];
  for (const z of [-1, 1]) {
    frame.push(tubeGeo([[0.5, 0.56, z * 0.03], [0.42, 0.24, z * 0.07], [0.32, -0.1, z * 0.08], [0.18, -0.31, z * 0.08], [-0.12, -0.31, z * 0.08], [-0.21, -0.1, z * 0.08], [-0.22, 0.26, z * 0.08], [-0.3, 0.34, z * 0.05]], 0.027, 60));
    frame.push(tubeGeo([[-0.22, 0.3, z * 0.08], [-0.62, 0.37, z * 0.09], [-1.02, 0.43, z * 0.08]], 0.02), segGeo([-0.2, 0.0, z * 0.08], [-0.62, 0.35, z * 0.09], 0.018));
    frame.push(segGeo([-0.08, -0.04, z * 0.1], [-0.08, -0.04, z * 0.29], 0.024));
  }
  frame.push(at(rbox(0.1, 0.05, 0.3, 0.02), 0.5, 0.72), at(rbox(0.1, 0.05, 0.3, 0.02), 0.555, 0.53));
  frame.push(at(rbox(0.06, 0.26, 0.08, 0.02), 0.36, 0.25, 0.17), at(rbox(0.06, 0.26, 0.08, 0.02), 0.36, 0.25, -0.17));
  const pivot = new THREE.CylinderGeometry(0.035, 0.035, 0.3, 14); pivot.rotateX(Math.PI / 2); pivot.translate(-0.14, -0.08, 0); frame.push(pivot);
  mk(merge(frame), MAT.dark, body);
  // Motor
  const cases = [at(rbox(0.48, 0.3, 0.24, 0.06), 0.03, -0.13), at(rbox(0.22, 0.08, 0.22, 0.03), 0.17, 0.27, 0, -0.25), at(rbox(0.3, 0.2, 0.22, 0.05), -0.45, 0.32)];
  mk(merge(cases), MAT.carbon, body);
  const alu = [at(rbox(0.52, 0.035, 0.27, 0.015), 0.05, -0.31)];
  { const cyl = rbox(0.19, 0.24, 0.19, 0.04); cyl.rotateZ(-0.25); cyl.translate(0.13, 0.11, 0); alu.push(cyl); }
  for (let k = 0; k < 6; k++) { const f = new THREE.BoxGeometry(0.27, 0.014, 0.25); f.translate(0, -0.08 + k * 0.034, 0); f.rotateZ(-0.25); f.translate(0.13, 0.11, 0); alu.push(f); }
  for (const z of [0.135, -0.135]) { const c = new THREE.CylinderGeometry(0.11, 0.11, 0.035, 26); c.rotateX(Math.PI / 2); c.translate(0.06, -0.12, z); alu.push(c); }
  alu.push(tubeGeo([[0.44, 0.8, -0.4], [0.46, 0.82, -0.2], [0.47, 0.815, 0], [0.46, 0.82, 0.2], [0.44, 0.8, 0.4]], 0.016));
  alu.push(segGeo([0.46, 0.8, 0.27], [0.53, 0.76, 0.37], 0.008, 6), segGeo([0.46, 0.8, -0.27], [0.53, 0.76, -0.37], 0.008, 6), at(rbox(0.06, 0.08, 0.1, 0.02), 0.49, 0.76));
  alu.push(tubeGeo([[0.24, 0.12, 0.09], [0.35, 0.0, 0.15], [0.2, -0.2, 0.18], [-0.1, -0.16, 0.19], [-0.3, 0.08, 0.18], [-0.44, 0.16, 0.17]], 0.028, 60));
  alu.push(segGeo([-0.42, 0.16, 0.17], [-1.0, 0.245, 0.17], 0.068, 22));
  mk(merge(alu), MAT.alu, body);
  mk(merge([segGeo([-1.0, 0.245, 0.17], [-1.06, 0.254, 0.17], 0.058, 22), segGeo([0.44, 0.8, 0.3], [0.44, 0.8, 0.43], 0.027), segGeo([0.44, 0.8, -0.3], [0.44, 0.8, -0.43], 0.027)]), MAT.black, body);
  mk(at(rbox(0.06, 0.06, 0.2, 0.025), 0.485, 0.855), MAT.stripe, body);
  // Plast (lakkeres)
  const tk = new THREE.Shape(); tk.moveTo(-0.16, 0.37); tk.splineThru([new V2(0.0, 0.55), new V2(0.22, 0.61), new V2(0.42, 0.56)]); tk.lineTo(0.47, 0.46); tk.lineTo(0.42, 0.34); tk.lineTo(0.08, 0.31); tk.closePath();
  const shroud = shapeOf([[0.16, 0.56], [0.5, 0.54], [0.55, 0.42], [0.42, 0.1], [0.2, 0.18]]);
  const sidep = shapeOf([[-1.29, 0.57], [-0.95, 0.5], [-0.36, 0.47], [-0.28, 0.27], [-0.62, 0.2], [-1.05, 0.3], [-1.29, 0.5]]);
  mk(merge([extrude(tk, 0.28, 0.07, undefined, 5), extrude(shroud, 0.025, 0.012, 0.205), extrude(shroud, 0.025, 0.012, -0.23), extrude(sidep, 0.26, 0.025)]), MAT.paint, body);
  mk(extrude(shapeOf([[-1.02, 0.52], [-0.3, 0.56], [0.02, 0.62], [0.12, 0.585], [-0.08, 0.5], [-1.02, 0.47]]), 0.17, 0.04), MAT.seat, body);
  mk(at(rbox(0.035, 0.3, 0.26, 0.03), 0.64, 0.5, 0, -0.35), MAT.plate, body);
  { const hl = new THREE.CylinderGeometry(0.06, 0.06, 0.03, 20); hl.rotateZ(Math.PI / 2); hl.rotateZ(-0.35); hl.translate(0.665, 0.49, 0); mk(hl, MAT.lamp, body, false); }
  mk(at(rbox(0.03, 0.05, 0.08, 0.01), -1.3, 0.53), MAT.tail, body, false);
  for (const z of [1, -1]) { const p = new THREE.PlaneGeometry(0.3, 0.2); if (z < 0) p.rotateY(Math.PI); p.translate(-0.84, 0.385, z * 0.158); mk(p, DECAL.bike.mat, body, false); }
  // Fører
  const d = new THREE.Group(); d.name = 'driver'; body.add(d);
  const suit = [capGeo([-0.27, 0.68, 0], [0.02, 1.04, 0], 0.17)], pants = [capGeo([-0.27, 0.66, -0.13], [-0.27, 0.66, 0.13], 0.12)], boots = [];
  for (const sd of [-1, 1]) {
    pants.push(capGeo([-0.25, 0.64, sd * 0.14], [0.12, 0.58, sd * 0.23], 0.085));
    boots.push(capGeo([0.12, 0.58, sd * 0.23], [-0.04, 0.1, sd * 0.21], 0.07), at(rbox(0.27, 0.1, 0.11, 0.04), 0.0, 0.02, sd * 0.21));
    suit.push(capGeo([0.0, 1.0, sd * 0.19], [0.22, 0.87, sd * 0.29], 0.062), capGeo([0.22, 0.87, sd * 0.29], [0.44, 0.8, sd * 0.34], 0.055));
  }
  mk(merge(suit), MAT.suit, d); mk(merge(pants), MAT.pants, d); mk(merge(boots), MAT.boot, d);
  mk(merge([new THREE.SphereGeometry(0.056, 12, 10).translate(0.45, 0.8, 0.34), new THREE.SphereGeometry(0.056, 12, 10).translate(0.45, 0.8, -0.34), capGeo([0.03, 1.06, 0], [0.1, 1.16, 0], 0.07)]), MAT.glove, d);
  helmetAt(d, 0.16, 1.3, 0, 0.235, 'mx');
  // Hjul, gaffel, svingarm
  const fw = bikeWheel(), rw = bikeWheel(); root.add(fw.hub, rw.hub);
  const fa = new THREE.Shape(); fa.absarc(0, 0, 0.56, 2.6, 0.45, true); fa.absarc(0, 0, 0.52, 0.45, 2.6, false); fa.closePath();
  mk(extrude(fa, 0.15, 0.015), MAT.paintPlain, fw.hub);
  mk(merge([at(rbox(0.07, 0.14, 0.05, 0.02), -0.02, 0.05, 0.1), at(rbox(0.07, 0.14, 0.05, 0.02), -0.02, 0.05, -0.1)]), MAT.dark, fw.hub);
  const fork = [];
  for (const sd of [1, -1]) fork.push({ sd, up: mk(unitCyl(0.037), MAT.dark, root), lo: mk(unitCyl(0.027), MAT.gold, root) });
  const arms = [mk(unitBox(0.075, 0.045), MAT.alu, root), mk(unitBox(0.075, 0.045), MAT.alu, root)];
  const shock = { spring: mk(new THREE.TubeGeometry(new Helix(0.048, 9), 150, 0.011, 6, false), MAT.spring, root), damper: mk(unitCyl(0.028), MAT.gold, root) };
  const chain = [mk(unitBox(0.02, 0.022), MAT.dark, root), mk(unitBox(0.02, 0.022), MAT.dark, root)];
  return { type: 'bike', root, body, fw, rw, fork, arms, shock, chain };
}

// ================= Nye kjøretøy: snøscooter, traktor og monstertruck =================
// Dekk med valgfri størrelse og grovt mønster (traktor og monstertruck)
function lugTire(r, w, inner, lugs, chevron) {
  const hw = w / 2, prof = [[inner, -hw * 0.92], [r - 0.08, -hw], [r - 0.025, -hw * 0.88], [r, -hw * 0.55], [r, hw * 0.55], [r - 0.025, hw * 0.88], [r - 0.08, hw], [inner, hw * 0.92]];
  const lathe = new THREE.LatheGeometry(prof.map(([a, b]) => new V2(a, b)), 48); lathe.rotateX(Math.PI / 2);
  const parts = [lathe], lh = r * 0.085;
  for (let k = 0; k < lugs; k++) {
    const a = k / lugs * Math.PI * 2;
    for (const side of [-1, 1]) {
      const b = new THREE.BoxGeometry(r * 0.12, lh, w * 0.52); if (chevron) b.rotateY(side * 0.55);
      b.translate(0, r + lh * 0.35, side * w * 0.24); b.rotateZ(a + (chevron ? 0 : side * 0.12)); parts.push(b);
    }
  }
  return merge(parts);
}
function bigWheel(r, w, far, kind) {
  const key = kind + r;
  if (!GEO[key]) {
    const inner = r * (kind === 'monster' ? 0.6 : 0.58);
    GEO[key] = { tire: lugTire(r, w, inner, kind === 'monster' ? 20 : kind === 'tractorR' ? 22 : 16, kind === 'tractorR') };
    const s = new THREE.Shape(); s.absarc(0, 0, inner * 0.98, 0, Math.PI * 2, false);
    const holes = kind === 'monster' ? 5 : 8; for (let q = 0; q < holes; q++) { const aa = q / holes * Math.PI * 2, h = new THREE.Path(); h.absarc(Math.cos(aa) * inner * 0.58, Math.sin(aa) * inner * 0.58, inner * (kind === 'monster' ? 0.2 : 0.12), 0, Math.PI * 2, true); s.holes.push(h); }
    GEO[key].rim = extrude(s, 0.04, 0.012, w * 0.28, 2);
    const bar = new THREE.CylinderGeometry(inner, inner, w * 0.8, 32, 1, true); bar.rotateX(Math.PI / 2); GEO[key].barrel = bar;
    const cap = new THREE.CylinderGeometry(inner * 0.22, inner * 0.26, 0.08, 18); cap.rotateX(Math.PI / 2); cap.translate(0, 0, w * 0.32 + 0.03); GEO[key].cap = cap;
  }
  const G = GEO[key], hub = new THREE.Group(), spin = new THREE.Group(); hub.add(spin);
  mk(G.tire, MAT.rubber, spin); mk(G.barrel, MAT.dark, spin, false); mk(G.rim, MAT.rim, spin); mk(G.cap, MAT.chrome, spin, false);
  return { hub, spin, far };
}
// ---------- Traktor: rød, med store bakhjul, førerhus og eksosrør ----------
function buildTractor() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  // Motorpanser og grill
  mk(at(rbox(1.95, 0.72, 0.62, 0.08), 0.98, 0.18), MAT.paint, body);
  mk(at(rbox(0.12, 0.62, 0.58, 0.03), 1.98, 0.15), MAT.dark, body);
  for (let k = 0; k < 6; k++) mk(at(new THREE.BoxGeometry(0.03, 0.035, 0.5), 2.04, -0.05 + k * 0.08), MAT.chrome, body, false);
  for (const z of [0.22, -0.22]) mk(at(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 14).rotateZ(Math.PI / 2), 2.05, 0.38, z), MAT.lamp, body, false);
  mk(at(rbox(0.9, 0.3, 0.52, 0.03), 1.05, -0.32), MAT.dark, body);
  // Stigtrinn, plattform og sete
  mk(at(new THREE.BoxGeometry(1.4, 0.08, 1.15), -0.55, 0.22), MAT.dark, body);
  mk(at(rbox(0.5, 0.14, 0.5, 0.05), -0.62, 0.5), MAT.seat, body); mk(at(rbox(0.12, 0.5, 0.48, 0.05), -0.86, 0.8), MAT.seat, body);
  mk(segGeo([0.15, 0.6, 0], [-0.02, 1.08, 0], 0.035, 8), MAT.dark, body);
  const sw = new THREE.TorusGeometry(0.17, 0.022, 8, 24); sw.rotateY(Math.PI / 2); sw.rotateZ(0.55); sw.translate(-0.04, 1.12, 0); mk(sw, MAT.black, body);
  // Førerhus: stolper, tak og glass
  for (const x of [-1.12, 0.1]) for (const z of [0.56, -0.56]) mk(at(new THREE.CylinderGeometry(0.035, 0.04, 2.0, 8), x, 1.25, z), MAT.dark, body);
  mk(at(rbox(1.45, 0.1, 1.32, 0.04), -0.5, 2.28), MAT.paint, body); mk(at(rbox(1.5, 0.06, 1.36, 0.03), -0.5, 2.21), MAT.dark, body);
  for (const z of [0.56, -0.56]) mk(at(new THREE.BoxGeometry(1.2, 1.25, 0.02), -0.5, 1.55, z), MAT.glass, body, false);
  mk(at(new THREE.BoxGeometry(0.02, 1.1, 1.08), 0.1, 1.62), MAT.glass, body, false);
  for (const z of [0.45, -0.45]) mk(at(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 12).rotateZ(Math.PI / 2), 0.14, 2.18, z), MAT.lamp, body, false);
  mk(at(new THREE.BoxGeometry(0.14, 0.12, 0.08), -1.15, 2.15, 0.42), MAT.tail, body, false);
  // Bakskjermer over de store hjulene
  for (const z of [0.82, -0.82]) {
    const sh = new THREE.Shape(); sh.absarc(0, 0, 0.95, 0.15, Math.PI - 0.15, false); sh.absarc(0, 0, 0.87, Math.PI - 0.15, 0.15, true);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.36, bevelEnabled: false, curveSegments: 24 }); g.translate(-0.95, -0.05, z > 0 ? 0.62 : -0.98); mk(g, MAT.paint, body);
  }
  // Eksosrør, trekkrok og frontvekter
  mk(at(new THREE.CylinderGeometry(0.055, 0.06, 1.15, 12), 1.4, 1.1, 0.2), MAT.dark, body); mk(at(new THREE.CylinderGeometry(0.075, 0.06, 0.12, 12), 1.4, 1.72, 0.2), MAT.chrome, body);
  mk(at(new THREE.BoxGeometry(0.25, 0.12, 0.3), -1.45, -0.25), MAT.dark, body);
  for (let k = 0; k < 4; k++) mk(at(rbox(0.12, 0.34, 0.66, 0.02), 2.16 + k * 0.13, -0.18), MAT.dark, body);
  for (const z of [1, -1]) { const p = new THREE.PlaneGeometry(0.34, 0.34); if (z < 0) p.rotateY(Math.PI); p.translate(0.9, 0.24, z * 0.316); mk(p, DECAL.tractor.mat, body, false); }
  const wheels = [[bigWheel(0.78, 0.44, false, 'tractorR'), bigWheel(0.78, 0.44, true, 'tractorR')], [bigWheel(0.44, 0.24, false, 'tractorF'), bigWheel(0.44, 0.24, true, 'tractorF')]];
  wheels.flat().forEach(w => { if (w.far) w.hub.rotation.y = Math.PI; root.add(w.hub); });
  const axleG = unitCyl(0.07), axles = [mk(axleG, MAT.dark, root), mk(axleG, MAT.dark, root)];
  body.traverse(o => { if (o.isMesh && o.material !== MAT.glass) o.castShadow = true; });
  return { type: 'tractor', root, body, wheels, axles, wzA: [0.82, 0.62], lamp: [2.1, 0.4] };
}
// ---------- Monstertruck: pickup på enorme hjul ----------
function buildMonster() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const s = new THREE.Shape();
  s.moveTo(-2.15, 0.1); s.lineTo(-2.15, 0.82); s.lineTo(-0.95, 0.82); s.lineTo(-0.85, 0.9); s.lineTo(0.75, 0.92); s.quadraticCurveTo(2.05, 0.9, 2.15, 0.7); s.lineTo(2.2, 0.15); s.quadraticCurveTo(2.2, 0.08, 2.1, 0.08); s.lineTo(-2.1, 0.08); s.closePath();
  const shell = new THREE.ExtrudeGeometry(s, { depth: 1.8, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: 20 }); shell.translate(0, 0, -0.9); mk(shell, MAT.paint, body);
  // Førerhus med vinduer
  const c = new THREE.Shape(); c.moveTo(-0.95, 0.88); c.lineTo(-0.9, 1.78); c.quadraticCurveTo(-0.85, 1.85, -0.75, 1.85); c.lineTo(0.15, 1.85); c.lineTo(0.75, 0.92); c.closePath();
  const cab = new THREE.ExtrudeGeometry(c, { depth: 1.66, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 12 }); cab.translate(0, 0, -0.83); mk(cab, MAT.paint, body);
  const ws = new THREE.Shape(); ws.moveTo(0.2, 1.8); ws.lineTo(0.68, 1.02); ws.lineTo(0.7, 1.02); ws.lineTo(0.22, 1.8); ws.closePath();
  mk(at(new THREE.PlaneGeometry(0.9, 0.85).rotateY(Math.PI / 2).rotateZ(-1.0), 0.46, 1.42), MAT.glass, body, false);
  for (const z of [0.9, -0.9]) { const g = new THREE.PlaneGeometry(0.95, 0.62); if (z < 0) g.rotateY(Math.PI); g.translate(-0.28, 1.42, z); mk(g, MAT.glass, body, false); }
  // Lasteplan, lysbøyle og lykter
  mk(at(new THREE.BoxGeometry(1.1, 0.05, 1.7), -1.55, 0.83), MAT.dark, body);
  mk(segGeo([-0.75, 1.85, 0.75], [-0.95, 2.15, 0.75], 0.04, 8), MAT.dark, body); mk(segGeo([-0.75, 1.85, -0.75], [-0.95, 2.15, -0.75], 0.04, 8), MAT.dark, body); mk(segGeo([-0.95, 2.15, 0.78], [-0.95, 2.15, -0.78], 0.04, 8), MAT.dark, body);
  for (let k = 0; k < 4; k++) mk(at(new THREE.CylinderGeometry(0.08, 0.08, 0.07, 14).rotateZ(Math.PI / 2), -0.88, 2.22, -0.5 + k * 0.33), MAT.lamp, body, false);
  for (const z of [0.6, -0.6]) { mk(at(new THREE.BoxGeometry(0.04, 0.14, 0.3), 2.2, 0.6, z), MAT.lamp, body, false); mk(at(new THREE.BoxGeometry(0.04, 0.14, 0.22), -2.17, 0.62, z), MAT.tail, body, false); }
  mk(at(rbox(0.2, 0.22, 1.9, 0.05), 2.26, 0.2), MAT.chrome, body); mk(at(rbox(0.16, 0.2, 1.9, 0.05), -2.22, 0.18), MAT.chrome, body);
  // Ramme og støtdempere under karosseriet
  for (const z of [0.42, -0.42]) mk(at(new THREE.BoxGeometry(4.0, 0.16, 0.14), 0, -0.12, z), MAT.dark, body);
  for (const x of [-1.25, 1.3]) for (const z of [0.55, -0.55]) { mk(segGeo([x + 0.1, -0.55, z], [x - 0.12, 0.05, z * 0.8], 0.07, 10), MAT.spring, body); mk(segGeo([x + 0.1, -0.55, z], [x - 0.12, 0.05, z * 0.8], 0.035, 8), MAT.chrome, body); }
  for (const z of [1, -1]) { const p = new THREE.PlaneGeometry(0.42, 0.42); if (z < 0) p.rotateY(Math.PI); p.translate(-1.5, 0.48, z * 0.962); mk(p, DECAL.monster.mat, body, false); }
  const wheels = [[bigWheel(0.85, 0.66, false, 'monster'), bigWheel(0.85, 0.66, true, 'monster')], [bigWheel(0.85, 0.66, false, 'monster'), bigWheel(0.85, 0.66, true, 'monster')]];
  wheels.flat().forEach(w => { if (w.far) w.hub.rotation.y = Math.PI; root.add(w.hub); });
  const axleG = unitCyl(0.09), axles = [mk(axleG, MAT.dark, root), mk(axleG, MAT.dark, root)];
  const diffs = [mk(new THREE.SphereGeometry(0.22, 16, 12), MAT.dark, root), mk(new THREE.SphereGeometry(0.22, 16, 12), MAT.dark, root)];
  body.traverse(o => { if (o.isMesh && o.material !== MAT.glass) o.castShadow = true; });
  return { type: 'monster', root, body, wheels, axles, diffs, wz: 1.22, lamp: [2.3, 0.6] };
}
// ---------- Snøscooter: belte bak, ski foran ----------
function beltTex() {
  const t = canvasTex(64, 256, (x, W, H) => { x.fillStyle = '#1c1d21'; x.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) { x.fillStyle = '#34363c'; x.fillRect(0, i * 16, W, 7); x.fillStyle = '#0e0f12'; x.fillRect(0, i * 16 + 7, W, 2); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function buildSled() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  // Skall: buet nese og panser
  const s = new THREE.Shape();
  s.moveTo(-0.05, 0.12); s.lineTo(1.0, 0.0); s.quadraticCurveTo(1.38, 0.02, 1.32, 0.3); s.quadraticCurveTo(1.15, 0.62, 0.55, 0.72); s.lineTo(0.05, 0.62); s.lineTo(-0.05, 0.12);
  const shell = new THREE.ExtrudeGeometry(s, { depth: 0.82, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 4, curveSegments: 20 }); shell.translate(0, -0.05, -0.41); mk(shell, MAT.paint, body);
  const wsh = new THREE.Shape(); wsh.moveTo(0, 0); wsh.lineTo(0.42, 0); wsh.quadraticCurveTo(0.2, 0.42, -0.05, 0.4); wsh.closePath();
  const wg = new THREE.ExtrudeGeometry(wsh, { depth: 0.7, bevelEnabled: false }); wg.translate(0.28, 0.62, -0.35); mk(wg, MAT.glass, body, false);
  // Tunnel over beltet, sete og fotbrett
  mk(at(rbox(1.35, 0.2, 0.6, 0.04), -0.65, 0.12), MAT.paint, body);
  mk(at(rbox(1.05, 0.2, 0.46, 0.08), -0.62, 0.33), MAT.seat, body);
  for (const z of [0.38, -0.38]) mk(at(new THREE.BoxGeometry(1.2, 0.04, 0.2), -0.55, 0.02, z), MAT.dark, body);
  // Styre og lykt
  mk(segGeo([0.2, 0.55, 0], [0.24, 0.92, 0], 0.03, 8), MAT.dark, body); mk(segGeo([0.24, 0.95, 0.38], [0.24, 0.95, -0.38], 0.022, 8), MAT.dark, body);
  for (const z of [0.38, -0.38]) mk(at(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 8).rotateX(Math.PI / 2), 0.24, 0.95, z), MAT.black, body);
  mk(at(new THREE.SphereGeometry(0.08, 14, 10).scale(0.5, 0.7, 1.6), 1.32, 0.3), MAT.lamp, body, false); mk(at(new THREE.BoxGeometry(0.04, 0.06, 0.2), -1.34, 0.18), MAT.tail, body, false);
  // Fjæring til skiene
  for (const z of [0.46, -0.46]) mk(segGeo([0.55, 0.15, z * 0.55], [0.78, -0.25, z], 0.03, 8), MAT.dark, body);
  for (const z of [1, -1]) { const p = new THREE.PlaneGeometry(0.28, 0.28); if (z < 0) p.rotateY(Math.PI); p.translate(0.65, 0.32, z * 0.505); mk(p, DECAL.sled.mat, body, false); }
  // Beltet ligger i det nære bakhjulet, skiene i forhjulene
  const bt = beltTex(); const beltM = std({ map: bt, roughness: 0.9 });
  const mkHub = (far, front) => {
    const hub = new THREE.Group(), spin = new THREE.Group(); hub.add(spin);
    if (front) {
      const sk = new THREE.Shape(); sk.moveTo(-0.55, -0.02); sk.lineTo(0.42, -0.02); sk.quadraticCurveTo(0.62, 0.0, 0.66, 0.2); sk.lineTo(0.6, 0.2); sk.quadraticCurveTo(0.56, 0.04, 0.42, 0.03); sk.lineTo(-0.55, 0.03); sk.closePath();
      const g = new THREE.ExtrudeGeometry(sk, { depth: 0.12, bevelEnabled: false }); g.translate(0, -0.2, -0.06); mk(g, MAT.dark, hub); mk(at(new THREE.BoxGeometry(0.12, 0.2, 0.05), 0, -0.08), MAT.dark, hub);
    } else if (!far) {
      const sh = new THREE.Shape(); sh.absarc(-0.55, 0, 0.3, Math.PI / 2, 3 * Math.PI / 2, false); sh.lineTo(0.3, -0.3); sh.absarc(0.3, 0, 0.3, -Math.PI / 2, Math.PI / 2, false); sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1, curveSegments: 16 }); g.translate(0, 0.02, -0.21);
      const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.4, uv.getY(i) * 0.4);
      const m = mk(g, beltM, hub); m.userData.belt = true;
      for (const x of [-0.55, 0.3]) for (const z of [0.22, -0.22]) mk(at(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16).rotateX(Math.PI / 2), x, 0.02, z), MAT.alu, hub);
    }
    return { hub, spin, far };
  };
  const wheels = [[mkHub(false, false), mkHub(true, false)], [mkHub(false, true), mkHub(true, true)]];
  wheels.flat().forEach(w => { if (w.far) w.hub.rotation.y = Math.PI; root.add(w.hub); });
  body.traverse(o => { if (o.isMesh && o.material !== MAT.glass) o.castShadow = true; });
  return { type: 'sled', root, body, wheels, wzA: [0, 0.46], noSpin: [false, true], belt: bt, lamp: [1.35, 0.3] };
}

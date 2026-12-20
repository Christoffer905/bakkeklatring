// ================= Sjåføren lever: lener seg, rister i landinger og slenges ut ved krasj =================
const DRV = { lean: 0, lv: 0, roll: 0, rv: 0, bob: 0, bv: 0, nod: 0, nv: 0, tilt: 0, tv: 0, pvx: 0, prevState: '', flying: [], e: new THREE.Euler(), P: new V3(), Q: new V3() };
const _dq = new THREE.Quaternion(), _dv = new V3(), _dv2 = new V3(), _dm = new THREE.Matrix4();
function drvFig() { const V = VIS[vtype]; return V && V.drv; }
function updateDriver(dt) {
  if (!veh || dt <= 0) return;
  if ((state === 'menu' || state === 'title' || state === 'select') && DRV.flying.length) driverReset();
  const f = drvFig();
  // Krasj: sjåføren og et hjul slenges av gårde
  if (state === 'crashed' && DRV.prevState === 'play' && crashReason !== 'lodge' && crashReason !== 'top') crashFx();
  DRV.prevState = state;
  updateFlying(dt);
  if (!f || f.out) return;
  const ax = clamp((veh.vx - DRV.pvx) / dt, -30, 30); DRV.pvx = veh.vx;
  const on = veh.wh[0].on || veh.wh[1].on, bike = vtype === 'bike';
  // Lener seg bakover når det gis gass, framover når det bremses, utover i svingene
  const tLean = clamp(ax * (bike ? 0.006 : 0.011), -0.22, 0.25) + (on ? 0 : 0.05 * Math.sin(performance.now() / 160));
  const tRoll = clamp(-veh.vx * veh.yaw * 0.02, -0.24, 0.24);
  DRV.lv += ((tLean - DRV.lean) * 110 - DRV.lv * 10) * dt; DRV.lean += DRV.lv * dt;
  DRV.rv += ((tRoll - DRV.roll) * 90 - DRV.rv * 9) * dt; DRV.roll += DRV.rv * dt;
  if (veh.impact > 1.5) DRV.bv -= Math.min(4, veh.impact * 0.28);
  DRV.bv += ((0 - DRV.bob) * 160 - DRV.bv * 11) * dt; DRV.bob = clamp(DRV.bob + DRV.bv * dt, -0.14, 0.08);
  // Hodet henger litt etter kroppen og vipper med i landinger
  DRV.nv += ((-DRV.lean * 0.9 - DRV.lv * 0.08 + DRV.bv * 0.25 - DRV.nod) * 70 - DRV.nv * 6) * dt; DRV.nod = clamp(DRV.nod + DRV.nv * dt, -0.5, 0.5);
  DRV.tv += ((DRV.roll * 1.3 - DRV.tilt) * 60 - DRV.tv * 5) * dt; DRV.tilt = clamp(DRV.tilt + DRV.tv * dt, -0.5, 0.5);
  DRV.lean = clamp(DRV.lean, -0.35, 0.4); DRV.roll = clamp(DRV.roll, -0.35, 0.35);
  // Roter hele figuren rundt hoften
  DRV.P.copy(f.J.pelvis); DRV.e.set(DRV.roll, 0, DRV.lean, 'XYZ');
  DRV.Q.copy(DRV.P).applyEuler(DRV.e); f.g.position.copy(DRV.P).sub(DRV.Q); f.g.position.y += DRV.bob; f.g.rotation.copy(DRV.e);
  f.head.rotation.set(DRV.tilt, 0, DRV.nod);
}
function crashFx() {
  const V = VIS[vtype], f = V && V.drv; if (!V) return;
  const h = C.heading(veh.x) + veh.psi, fwd = _dv.set(Math.cos(h), 0, Math.sin(h)), lat = new V3(-Math.sin(h), 0, Math.cos(h));
  const base = fwd.clone().multiplyScalar(veh.vx * 0.85).add(new V3(0, Math.max(veh.vy, 0) + 3.5 + Math.random() * 2, 0)).addScaledVector(lat, (Math.random() - 0.5) * 3);
  if (f && !f.out) {
    V.root.updateMatrixWorld(true); f.g.updateMatrixWorld(true);
    const m = f.g.matrixWorld.clone(); V.body.remove(f.g); scene.add(f.g); m.decompose(f.g.position, f.g.quaternion, f.g.scale); f.out = true;
    DRV.flying.push({ o: f.g, v: base.clone(), w: new V3((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 6, -4 - Math.random() * 6), r: 0.35, t: 0, head: f.head, fig: true });
  }
  // Et hjul løsner og triller av gårde
  const hub = V.wheels ? V.wheels[1][0].hub : V.fw ? V.fw.hub : null;
  if (hub && !hub.userData.lost) {
    V.root.updateMatrixWorld(true); const c = hub.clone(true), m = hub.matrixWorld.clone(); m.decompose(c.position, c.quaternion, c.scale); scene.add(c); hub.visible = false; hub.userData.lost = true;
    DRV.flying.push({ o: c, v: base.clone().addScaledVector(fwd, 2).addScaledVector(lat, (Math.random() < 0.5 ? -1 : 1) * 2.5), w: new V3(0, (Math.random() - 0.5) * 4, -10 - Math.random() * 8), r: 0.4, t: 0, hub });
  }
  // Småbiter
  for (let k = 0; k < 18; k++) emit(VP.x + (Math.random() - 0.5) * 1.5, VP.y + 0.5 + Math.random(), VP.z + (Math.random() - 0.5) * 1.5, base.x * 0.4 + (Math.random() - 0.5) * 6, 2 + Math.random() * 5, base.z * 0.4 + (Math.random() - 0.5) * 6, 0.05 + Math.random() * 0.06, 1.3, Math.random() < 0.5 ? DEBRIS_D : DEBRIS_L, 9);
}
const DEBRIS_D = new THREE.Color('#2a2d33'), DEBRIS_L = new THREE.Color('#c9ced6');
function updateFlying(dt) {
  if (!DRV.flying.length) return;
  const h = C.heading(veh.x), cx = Math.cos(h), sz = Math.sin(h);
  for (const F of DRV.flying) {
    F.t += dt; if (F.t > 6) continue;
    const o = F.o; F.v.y -= 9.8 * dt; o.position.addScaledVector(F.v, dt);
    _dq.setFromAxisAngle(_dv2.copy(F.w).normalize(), F.w.length() * dt); o.quaternion.premultiply(_dq);
    // Bakken under: regn om til løypa (s, u) rundt bilen
    const dx = o.position.x - VP.x, dz = o.position.z - VP.z, s = veh.x + dx * cx + dz * sz, u = veh.u + (-dx * sz + dz * cx), gy = terrainY(s, u);
    if (o.position.y - F.r < gy) {
      o.position.y = gy + F.r;
      if (F.v.y < -1.2) { if (Math.abs(F.v.y) > 3) { thump(0.12, Math.min(0.3, Math.abs(F.v.y) * 0.03), 400); for (let k = 0; k < 5; k++) emit(o.position.x, gy + 0.1, o.position.z, (Math.random() - 0.5) * 2, 0.8 + Math.random(), (Math.random() - 0.5) * 2, 0.07, 0.6, save.track === 'winter' ? SNOWP : DUST, 4); } F.v.y = -F.v.y * 0.38; }
      else F.v.y = 0;
      F.v.x *= 1 - Math.min(1, dt * 2.2); F.v.z *= 1 - Math.min(1, dt * 2.2); F.w.multiplyScalar(1 - Math.min(1, dt * 1.8));
    }
    if (F.head) { F.head.rotation.x = Math.sin(F.t * 13) * 0.45 * Math.max(0, 1 - F.t / 3); F.head.rotation.z = Math.cos(F.t * 11) * 0.35 * Math.max(0, 1 - F.t / 3); }
  }
}
// Setter sjåføren og hjulet tilbake ved ny tur
function driverReset() {
  for (const F of DRV.flying) { if (F.fig) { scene.remove(F.o); } else { scene.remove(F.o); if (F.hub) { F.hub.visible = true; F.hub.userData.lost = false; } } }
  DRV.flying.length = 0;
  for (const k of VEHS) { const V = VIS[k]; if (!V || !V.drv) continue; const f = V.drv; if (f.out) { f.out = false; V.body.add(f.g); f.g.scale.set(1, 1, 1); } f.g.position.set(0, 0, 0); f.g.rotation.set(0, 0, 0); f.g.quaternion.identity(); f.head.rotation.set(0, 0, 0); }
  Object.assign(DRV, { lean: 0, lv: 0, roll: 0, rv: 0, bob: 0, bv: 0, nod: 0, nv: 0, tilt: 0, tv: 0, pvx: veh ? veh.vx : 0 });
}

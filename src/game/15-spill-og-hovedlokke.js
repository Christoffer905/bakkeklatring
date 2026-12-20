
// ================= Spilltilstand =================
let vtype = save.sel, veh = C.newVehicle(vtype, C.STARTX), P = C.params(vtype, save.veh[vtype].lv);
let state = 'loading', fuel = 0, runCoins = 0, runBonus = 0, crashT = 0, crashReason = '', emptyT = 0, playT = 0;
const STN = { air: 0, rot: 0, pend: null }, QG = { t: 0, n: 0, cool: 0 };
let dayH = save.set.time, mist = 0, mistTarget = 0, mistTimer = 60 + Math.random() * 120, rain = 0, rainTarget = 0, rainTimer = 120 + Math.random() * 200, lastRainMsg = 0, flash = 0, saveT = 0;
const inp = { gas: false, brake: false, left: false, right: false };
// Berøring: hvilken knapp hver finger holder på, og hvor mange fingre som holder hver knapp
const PTR = new Map(), keyN = { gas: 0, brake: 0, left: 0, right: 0 };
const VIS = {};
const PATG = {
  car: { uHalfZ: 0.84, uFront: 2.02, uBack: -1.96, uBand: 0.16, uYMin: -0.22, uYMax: 0.53, uRaceY: 0.44, uGTop: 0.12, uGBot: -0.25 },
  bike: { uHalfZ: 0.21, uFront: 0.56, uBack: -1.3, uBand: 0.4, uYMin: 0.2, uYMax: 0.62, uRaceY: 0.45, uGTop: 0.5, uGBot: 0.0 },
  racer: { uHalfZ: 0.6, uFront: 1.6, uBack: -1.98, uBand: 0.3, uYMin: -0.05, uYMax: 0.6, uRaceY: 0.5, uGTop: 0.15, uGBot: -0.06 },
  sled: { uHalfZ: 0.44, uFront: 1.35, uBack: -1.3, uBand: 0.3, uYMin: -0.1, uYMax: 0.72, uRaceY: 0.45, uGTop: 0.2, uGBot: -0.15 },
  tractor: { uHalfZ: 0.32, uFront: 2.0, uBack: -1.2, uBand: 0.2, uYMin: -0.2, uYMax: 0.55, uRaceY: 0.45, uGTop: 0.1, uGBot: -0.3 },
  monster: { uHalfZ: 0.96, uFront: 2.2, uBack: -2.15, uBand: 0.22, uYMin: 0.08, uYMax: 0.95, uRaceY: 0.8, uGTop: 0.5, uGBot: 0.1 }
};
function applyPaint() {
  const p = save.veh[vtype].paint, u = MAT.paint.userData.u;
  MAT.paint.color.set(p.body); MAT.paintPlain.color.set(p.body);
  u.uStripe.value.set(p.patc); u.uPat.value = p.pat;
  for (const k in PATG[vtype]) u[k].value = PATG[vtype][k];
  MAT.rim.color.set(p.rim); MAT.helmet.color.set(p.helmet); MAT.suit.color.set(p.suit); MAT.stripe.color.set(p.patc); MAT.spring.color.set(p.patc);
  if (MAT.flag) MAT.flag.color.set(p.patc); if (MAT.scarf) MAT.scarf.color.set(p.patc);
  drawDecal(DECAL[vtype], p.num, p.patc);
  DECAL[vtype].mat.visible = !!p.numOn;
}
function switchVehicle(v) {
  vtype = v; save.sel = v;
  for (const k of VEHS) VIS[k].root.visible = k === v;
  veh = C.newVehicle(v, C.STARTX); P = C.params(v, save.veh[v].lv);
  applyPaint(); setEngine(v);
}
function switchTrack(tr) {
  const wasW = save.track === 'winter'; save.track = tr; C.setTrack(tr); clearChunks(); resetItems(); buildFar(); buildMtnWorld(); buildWinWorld();
  if (wasW && tr !== 'winter') { dayH = save.set.time; if (aoPass) { aoPass.configuration.intensity = 3.3; aoPass.configuration.aoRadius = 3.0; aoPass.configuration.color.set('#1a1408'); } }
  veh = C.newVehicle(vtype, C.STARTX); P = C.params(vtype, save.veh[vtype].lv);
  updateChunks(veh.x, true); updateEnv();
  orbitA = tr === 'mountain' ? Math.PI - 0.95 : tr === 'winter' ? 2.3 : 0.95;
}

// ================= Myk skygge under kjøretøyet =================
const BLOB = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 6, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(0.55, 'rgba(0,0,0,0.38)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c), geo = new THREE.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0.6, polygonOffset: true, polygonOffsetFactor: -4 }));
  m.renderOrder = 1; scene.add(m); return m;
})();
function syncBlob() {
  const g = C.groundVis(veh.x, veh.u), sl = (C.prof(veh.x + 1) - C.prof(veh.x - 1)) / 2, hgt = veh.y - g;
  trackPos(veh.x, veh.u, g + 0.04, BLOB.position); BLOB.rotation.set(0, -(C.heading(veh.x) + veh.psi), Math.atan(sl), 'YZX');
  const L = vtype === 'bike' ? 2.4 : vtype === 'sled' ? 3.0 : vtype === 'monster' ? 5.2 : 4.6, W = vtype === 'bike' ? 0.95 : vtype === 'racer' || vtype === 'sled' ? 1.9 : vtype === 'monster' ? 3.4 : 2.5, k = 1 + Math.max(0, hgt - 0.6) * 0.25;
  BLOB.scale.set(L * k, 1, W * k); BLOB.material.opacity = 0.62 * clamp(1 - (hgt - 0.7) / 3.5, 0, 1); BLOB.visible = VIS[vtype].root.visible && state !== 'select';
}
// ================= Synk av 3D-modell med fysikk =================
const tA = new V3(), tB = new V3(), tC = new V3(), tD = new V3(), tE = new V3(), VP = new V3();
let roll = 0, grime = 0.45;
function wheelLocal(wh, o) { const dx = wh.x - veh.x, dy = wh.y - veh.y, ca = Math.cos(veh.a), sa = Math.sin(veh.a); return o.set(dx * ca + dy * sa, -dx * sa + dy * ca, 0); }
function syncVehicle(time, dt = 1 / 60) {
  const V = VIS[vtype];
  trackPos(veh.x, veh.u, veh.y, VP); V.root.position.copy(VP);
  const yaw = C.heading(veh.x) + veh.psi;
  const want = vtype === 'bike' ? clamp(Math.atan(veh.vx * veh.yaw / 9.8) * 0.9, -0.6, 0.6) : 0;
  roll += (want - roll) * Math.min(1, dt * 8);
  V.root.rotation.set(roll, -yaw, veh.a, 'YZX');
  if (V.wheels) {
    const S = C.SPECS[vtype], wzD = V.wz || 0.95, steerA = veh.steer * 0.5 / (1 + Math.abs(veh.vx) / 16);
    let rl = 0;
    for (let i = 0; i < 2; i++) {
      const wz = V.wzA ? V.wzA[i] : wzD, wh = veh.wh[i], L = wheelLocal(wh, tD), sw = veh.x + L.x, g0 = C.groundVis(sw, veh.u);
      for (const w of V.wheels[i]) {
        const sd = w.far ? -1 : 1, gs = C.groundVis(sw, veh.u + sd * wz * Math.cos(veh.psi)) - g0, off = wh.on ? clamp(gs, -0.22, 0.22) : 0;
        w.off = (w.off || 0) + (off - (w.off || 0)) * Math.min(1, dt * 14);
        w.hub.position.set(L.x, L.y + w.off, sd * wz);
        const st = i === 1 ? steerA : 0;
        if (w.far) { w.hub.rotation.set(0, Math.PI + st, 0); w.spin.rotation.z = wh.rot + veh.a; } else { w.hub.rotation.set(0, st, 0); w.spin.rotation.z = -wh.rot - veh.a; }
        if (V.noSpin && V.noSpin[i]) w.spin.rotation.z = 0;
        rl += sd * w.off;
      }
      if (V.belt && i === 0) V.belt.offset.y = -wh.rot * (S.Rw ? S.Rw[0] : S.R) / 2.4;
      if (V.axles) { V.axles[i].position.set(L.x, L.y + (V.wheels[i][0].off + V.wheels[i][1].off) / 2, -wz + 0.1); V.axles[i].rotation.set(Math.PI / 2, 0, Math.atan2(V.wheels[i][0].off - V.wheels[i][1].off, 2 * wz)); V.axles[i].scale.set(1, 2 * wz - 0.2, 1); }
      if (V.diffs) V.diffs[i].position.set(L.x, L.y + (V.wheels[i][0].off + V.wheels[i][1].off) / 2, 0);
    }
    // Karosseriet krenger litt med terrenget og i svingene
    const bodyRoll = clamp(Math.atan2(rl / 2, 2 * wzD) * 0.7 - (vtype === 'car' ? 0.05 : 0.03) * veh.vx * veh.yaw, -0.18, 0.18);
    V.bodyRoll = (V.bodyRoll || 0) + (bodyRoll - (V.bodyRoll || 0)) * Math.min(1, dt * 6);
    V.body.rotation.x = V.bodyRoll;
    if (V.susp) {
      for (const s of V.susp) {
        const ax = S.anch[s.i][0], L = wheelLocal(veh.wh[s.i], tD), wo = V.wheels[s.i][s.sd > 0 ? 0 : 1].off || 0;
        tA.set(ax, 0.08, s.sd * 0.62); tB.set(L.x, L.y + wo, s.sd * 0.8);
        placeSeg(s.spring, tB, tA); placeSeg(s.damper, tB, tA);
        tC.set(ax - Math.sign(ax) * 0.55, -0.35, s.sd * 0.45); placeSeg(s.arm, tC, tB);
      }
      V.flagG.rotation.y = Math.sin(time * 9) * 0.25 + clamp(-veh.vx * 0.03, -0.5, 0.5);
    } else if (V.arms) {
      for (const a of V.arms) { const ax = S.anch[a.i][0], L = wheelLocal(veh.wh[a.i], tD), wo = V.wheels[a.i][a.sd > 0 ? 0 : 1].off || 0; tA.set(ax - Math.sign(ax) * 0.1, -0.06, a.sd * 0.38); tB.set(L.x, L.y + wo, a.sd * 0.62); placeSeg(a.m, tA, tB); }
      V.scarfG.rotation.y = Math.sin(time * 11) * 0.3 + 0.2; V.scarfG.rotation.z = clamp(veh.vx * 0.02, 0, 0.5) * -1 + Math.sin(time * 7) * 0.1;
    }
  } else {
    const F = wheelLocal(veh.wh[1], tD), Rw = wheelLocal(veh.wh[0], tE);
    V.fw.hub.position.copy(F); V.fw.spin.rotation.z = -veh.wh[1].rot - veh.a;
    V.rw.hub.position.copy(Rw); V.rw.spin.rotation.z = -veh.wh[0].rot - veh.a;
    for (const f of V.fork) { tA.set(0.5, 0.7, f.sd * 0.1); tB.set(F.x, F.y, f.sd * 0.1); placeSeg(f.up, tA, tB, 0.8); placeSeg(f.lo, tB, tA, 0.8); }
    V.arms.forEach((m, k) => { const sd = k ? -1 : 1; tA.set(-0.14, -0.08, sd * 0.1); tB.set(Rw.x, Rw.y, sd * 0.1); placeSeg(m, tA, tB); });
    tA.set(-0.14, -0.08, 0); tC.set(Rw.x, Rw.y, 0).lerp(tA, 0.62); tB.set(-0.22, 0.36, 0);
    placeSeg(V.shock.spring, tC, tB); placeSeg(V.shock.damper, tC, tB);
    for (let k = 0; k < 2; k++) { const off = k ? -0.11 : 0.11; tA.set(-0.02, -0.12 + off * 0.6, -0.12); tB.set(Rw.x, Rw.y + off, -0.12); placeSeg(V.chain[k], tA, tB); }
  }
  // Frontlys
  V.root.updateMatrixWorld();
  headLight.position.copy(V.root.localToWorld(tA.set(V.lamp ? V.lamp[0] : vtype === 'bike' ? 0.7 : 2.0, V.lamp ? V.lamp[1] : vtype === 'bike' ? 0.5 : 0.15, 0)));
  headLight.target.position.copy(V.root.localToWorld(tB.set(14, -1.6, 0))); headLight.target.updateMatrixWorld();
}

// ================= Dyr som krysser veien =================
const MOOSE = buildMoose(); MOOSE.g.visible = false; scene.add(MOOSE.g);
const HARE = buildHare(); HARE.visible = false; scene.add(HARE);
const BIRDS = Array.from({ length: 7 }, () => { const b = buildBird(); b.g.visible = false; scene.add(b.g); return b; });
const ani = { moose: null, hare: null, birds: null, lastMoose: 0 };
function spawnMoose(ds, u0) { const dir = Math.random() < 0.5 ? 1 : -1; ani.moose = { s: veh.x + (ds ?? 48 + Math.random() * 18), u: u0 ?? -dir * 32, dir: u0 !== undefined ? (u0 < 0 ? 1 : -1) : dir, ph: 0, sp: 8 + Math.random() * 2 }; ani.lastMoose = veh.x; MOOSE.g.visible = true; mooseCall(); }
function updateAnimals(dt) {
  const spd = Math.abs(veh.vx);
  if (state === 'play') {
    if (!ani.moose && veh.x > 250 && veh.x - ani.lastMoose > 600 && spd > 6 && Math.random() < dt / 200) spawnMoose();
    if (!ani.hare && save.track === 'meadow' && spd > 4 && Math.random() < dt / 35) { const dir = Math.random() < 0.5 ? 1 : -1; ani.hare = { s: veh.x + 30 + Math.random() * 25, u: -dir * 14, dir, ph: 0 }; HARE.visible = true; }
    if (!ani.birds && dayH > 5 && dayH < 20.5 && rain < 0.4 && Math.random() < dt / 25) { const dir = Math.random() < 0.5 ? 1 : -1; ani.birds = { s: veh.x + 40 + Math.random() * 40, u: -dir * 70, dir, y: 22 + Math.random() * 15, t: 0 }; BIRDS.forEach(b => b.g.visible = true); }
  }
  const m = ani.moose;
  if (m) {
    m.u += m.dir * m.sp * dt; m.ph += dt * 9.5;
    const a = Math.abs(m.u), jump = a > 5.7 && a < 7.4 ? Math.sin((a - 5.7) / 1.7 * Math.PI) * 1.0 : 0;
    trackPos(m.s, m.u, terrainY(m.s, m.u) + jump, MOOSE.g.position); MOOSE.g.rotation.y = -(C.heading(m.s) + m.dir * Math.PI / 2);
    MOOSE.body.position.y = Math.abs(Math.sin(m.ph)) * 0.12; MOOSE.body.rotation.z = Math.sin(m.ph) * 0.05;
    MOOSE.legs.forEach(l => { l.L.rotation.z = Math.sin(m.ph + (l.front ? 0 : Math.PI) + (l.z > 0 ? 0.4 : 0)) * 0.55; });
    MOOSE.head.rotation.z = Math.sin(m.ph * 0.5) * 0.08;
    if (state === 'play' && Math.abs(m.u - veh.u) < veh.spec.halfW + 0.85 && Math.abs(m.s - veh.x) < 2.3 && veh.y - terrainY(veh.x, veh.u) < 2.6) {
      state = 'crashed'; crashT = 1.6; crashReason = 'moose'; shake = 0.9; thump(0.7, 0.8, 400); resetInp(); veh.vx *= 0.1; for (const w of veh.wh) w.vx *= 0.1;
    }
    if ((m.dir > 0 && m.u > 34) || (m.dir < 0 && m.u < -34) || m.s < veh.x - 40) { ani.moose = null; MOOSE.g.visible = false; }
  }
  const h = ani.hare;
  if (h) {
    h.u += h.dir * 7.5 * dt; h.ph += dt * 11;
    trackPos(h.s, h.u, terrainY(h.s, h.u) + Math.abs(Math.sin(h.ph)) * 0.35, HARE.position); HARE.rotation.y = -(C.heading(h.s) + h.dir * Math.PI / 2);
    if (Math.abs(h.u) > 15 || h.s < veh.x - 30) { ani.hare = null; HARE.visible = false; }
  }
  const b = ani.birds;
  if (b) {
    b.u += b.dir * 11 * dt; b.t += dt;
    BIRDS.forEach((o, i) => {
      const off = (i - 3) * 2.2, row = Math.abs(i - 3) * 1.6;
      trackPos(b.s + off, b.u - b.dir * row, VP.y + b.y + Math.sin(b.t * 2 + i) * 0.4, o.g.position); o.g.rotation.y = -(C.heading(b.s) + b.dir * Math.PI / 2);
      const f = Math.sin(b.t * 14 + i * 0.8) * 0.7; o.wl.rotation.x = f; o.wr.rotation.x = -f;
    });
    if (Math.abs(b.u) > 80) { ani.birds = null; BIRDS.forEach(o => o.g.visible = false); }
  }
}

// ================= Kamera =================
const camPos = new V3(4, 3, 14), camLook = new V3(4, 0.5, 0);
let orbitA = 0.95, orbitP = 0.2, orbitDrag = null, shake = 0, orbitIdle = 0, camYaw = 0, camDrop = 0;
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
function menuLayout() {
  const sh = $('sheet').getBoundingClientRect(), W = innerWidth, H = innerHeight, bottomSheet = sh.top > H * 0.3;
  let cx, cy, aw, ah;
  if (bottomSheet) { cx = W / 2; cy = (150 + sh.top) / 2; aw = 1; ah = Math.max(0.2, (sh.top - 150) / H); }
  else { cx = sh.left / 2; cy = H * 0.52; aw = Math.max(0.3, (sh.left - 20) / W); ah = 0.8; }
  return { ox: W / 2 - cx, oy: H / 2 - cy, aw, ah };
}
let layout = { ox: 0, oy: 0, aw: 1, ah: 1 }, dbgCam = null;
function setFov(f, dt) { const n = camera.fov + (f - camera.fov) * (1 - Math.exp(-dt * 4)); if (Math.abs(n - camera.fov) > 0.01) { camera.fov = Math.abs(n - f) < 0.02 ? f : n; camera.updateProjectionMatrix(); } }
function updateCamera(dt) {
  const W = innerWidth, H = innerHeight, tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  trackPos(veh.x, veh.u, veh.y, VP);
  const h0 = C.heading(veh.x), hv = h0 + veh.psi;
  if (state === 'title') {
    titleCam(tA, tB, dt); camPos.lerp(tA, 1 - Math.exp(-dt * 3)); camLook.lerp(tB, 1 - Math.exp(-dt * 3)); camYaw = C.heading(veh.x);
  } else if (state === 'select') {
    selectCam(tA, tB); camPos.lerp(tA, 1 - Math.exp(-dt * 4)); camLook.lerp(tB, 1 - Math.exp(-dt * 5)); camYaw = C.heading(veh.x);
  } else if (state === 'menu' || state === 'loading') {
    if (!orbitDrag) { orbitIdle += dt; if (orbitIdle > 2) orbitA += dt * 0.12; }
    const len = vtype === 'bike' ? 2.8 : vtype === 'sled' ? 3.0 : vtype === 'monster' ? 4.9 : 4.4, hgt = vtype === 'bike' ? 1.9 : vtype === 'racer' ? 1.3 : vtype === 'monster' ? 3.3 : vtype === 'tractor' ? 3.1 : 1.8;
    const R = Math.min(camera.aspect < 0.9 ? 18 : 14, Math.max(vtype === 'bike' ? 5.0 : 6.2, len * 1.25 / (2 * tanV * camera.aspect * layout.aw), hgt * 1.5 / (2 * tanV * layout.ah)));
    const ty = VP.y + (vtype === 'bike' ? 0.45 : vtype === 'racer' ? 0.2 : 0.35);
    tA.set(VP.x + Math.sin(orbitA) * R * Math.cos(orbitP), ty + R * Math.sin(orbitP) + 0.3, VP.z + Math.cos(orbitA) * R * Math.cos(orbitP));
    if (save.track === 'mountain') tA.y = Math.max(tA.y, C.MT.TV(tA.x, tA.z) + 1.6);
    tB.set(VP.x, ty, VP.z);
    camPos.lerp(tA, 1 - Math.exp(-dt * 5)); camLook.lerp(tB, 1 - Math.exp(-dt * 6));
    camYaw = hv; setFov(38, dt);
  } else {
    camYaw += wrapA(hv - camYaw) * (1 - Math.exp(-dt * 2.6));
    const mode = save.set.cam, spd = Math.abs(veh.vx), car = vtype !== 'bike', port = camera.aspect < 1;
    // Stående mobil: vid nok synsvinkel til at du ser veien foran, ikke bare bilen
    setFov(port ? clamp(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(24)) / camera.aspect) * 180 / Math.PI, 38, 70) : 38, dt);
    if (mode === 'side') {
      const s = veh.x + 1.5, u = veh.u + (port ? 13 : 10.5);
      trackPos(s, u, Math.max(VP.y + (port ? 3.6 : 2.4), terrainY(s, u) + 1.6), tA);
      trackPos(veh.x + 2, veh.u, VP.y + 0.7, tB);
    } else {
      const hi = mode === 'far';
      const dist = (vtype === 'monster' ? 10 : vtype === 'tractor' ? 9.2 : car ? 8.6 : 6.6) * (hi ? 1.45 : 1) * (port ? 1.2 : 1) + Math.min(2.5, spd * 0.1), hgt = (vtype === 'monster' ? 3.9 : vtype === 'tractor' ? 3.6 : car ? 3.1 : 2.6) * (hi ? 2.0 : 1) * (vtype === 'racer' ? 0.85 : 1);
      const fx = Math.cos(camYaw), fz = Math.sin(camYaw), rel = camYaw - h0;
      tA.set(VP.x - fx * dist, VP.y + hgt, VP.z - fz * dist);
      tA.y = Math.max(tA.y, terrainY(veh.x - dist * Math.cos(rel), veh.u - dist * Math.sin(rel)) + 1.4);
      if (save.track === 'mountain') { if (C.MT.inTunnel(veh.x) || C.MT.inTunnel(veh.x - dist)) tA.y = Math.min(tA.y, C.prof(veh.x) + 3.9); else tA.y = Math.max(tA.y, C.MT.TV(tA.x, tA.z) + 1.5); }
      tB.set(VP.x + fx * 6.5, VP.y + 1.3, VP.z + fz * 6.5);
      // Se over kanten: når veien faller bort bak en kam, løftes kameraet og blikket senkes mot veien på andre siden.
      // Målt mot linja veien har der bilen er nå, så en jevn nedoverbakke ikke gir utslag.
      {
        const g0 = C.prof(veh.x), sl = (C.prof(veh.x + 2) - C.prof(veh.x - 2)) / 4, reach = 34 + Math.min(16, spd * 0.8); let dn = 0;
        for (let d = 5; d <= reach; d += 3) dn = Math.max(dn, (g0 + sl * d - C.prof(veh.x + d)) * (1 - d / (reach * 1.6)));
        const inT = save.track === 'mountain' && (C.MT.inTunnel(veh.x) || C.MT.inTunnel(veh.x + 20));
        camDrop += ((inT ? 0 : Math.min(8, dn)) - camDrop) * (1 - Math.exp(-dt * 2.4));
        const k = (window.__camDropK ?? 1) * camDrop; tA.y += k * 0.27; tB.y -= k * 0.48;
      }
      // Ved fjellstua: kameraet løfter blikket mot fyrverkeriet
      if (save.track === 'winter' && crashReason === 'top' && (state === 'crashed' || state === 'over')) { const S = C.WT.S_END - 30; trackPos(veh.x - 10, veh.u + 2.5, VP.y + 3.4, tA); trackPos(S + 80, 0, C.prof(S) + 27, tB); }
    }
    camPos.lerp(tA, 1 - Math.exp(-dt * 6)); camLook.lerp(tB, 1 - Math.exp(-dt * 9));
  }
  if (dbgCam && dbgCam.length === 6 && dbgCam.w) { camPos.set(dbgCam[0], dbgCam[1], dbgCam[2]); camLook.set(dbgCam[3], dbgCam[4], dbgCam[5]); }
  else if (dbgCam) { trackPos(dbgCam[0], dbgCam[1], C.prof(dbgCam[0]) + dbgCam[2], camPos); trackPos(dbgCam[3], dbgCam[4], C.prof(dbgCam[3]) + dbgCam[5], camLook); }
  camera.position.copy(camPos);
  if (shake > 0.001 && save.set.shake) { camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake; camera.position.z += (Math.random() - 0.5) * shake * 0.5; }
  shake = Math.max(0, shake - dt * 1.8);
  camera.lookAt(camLook);
  if (state === 'menu') camera.setViewOffset(W, H, layout.ox, layout.oy, W, H); else camera.clearViewOffset();
  sky.position.copy(camera.position); stars.position.copy(camera.position);
  if (save.track === 'mountain') far.position.set(C.MT.AX, 24, C.MT.AZ); else far.position.set(camera.position.x, camLook.y * 0.6, camera.position.z);
  clouds.position.set(camera.position.x, camLook.y * 0.8, camera.position.z); clouds.rotation.y += dt * 0.004;
  if (save.track === 'mountain') { sea.position.x = C.MT.AX; sea.position.z = C.MT.AZ; } else { sea.position.x = camera.position.x; sea.position.z = camera.position.z; }
}
canvas.addEventListener('pointerdown', e => { if (state !== 'menu') return; orbitDrag = { x: e.clientX, y: e.clientY, a: orbitA, p: orbitP }; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
canvas.addEventListener('pointermove', e => { if (!orbitDrag) return; orbitA = orbitDrag.a - (e.clientX - orbitDrag.x) * 0.008; orbitP = clamp(orbitDrag.p + (e.clientY - orbitDrag.y) * 0.004, 0.02, 0.75); orbitIdle = 0; });
for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => { orbitDrag = null; orbitIdle = 0; });

// ================= Døgn og vær =================
const SKYK = [[0, '#050a1a', '#121b34'], [4.4, '#0a1430', '#1d2846'], [5.5, '#22366a', '#7e6890'], [6.2, '#3a62a8', '#ffa36e'], [7.3, '#3f86d8', '#cfe3f2'], [12, '#2a78d6', '#d6ebf8'],
  [16.9, '#3a82d4', '#d9e6ee'], [18.1, '#3f5c9e', '#ff9a62'], [19.0, '#26386e', '#9a6a86'], [20.2, '#0f1838', '#28324f'], [24, '#050a1a', '#121b34']].map(([h, z, o]) => [h, new THREE.Color(z), new THREE.Color(o)]);
const cZ = new THREE.Color(), cH = new THREE.Color(), RAINSKY = new THREE.Color('#7d8894'), RAINZEN = new THREE.Color('#5c6774');
const SUNLOW = new THREE.Color('#ffa565'), SUNHI = new THREE.Color('#fff0cf'), MOONC = new THREE.Color('#9fb4ff');
const HDAY = new THREE.Color('#dff0ff'), HNIGHT = new THREE.Color('#3d5291'), GDAY = new THREE.Color('#7e9c44'), GNIGHT = new THREE.Color('#141c14');
const HAZE = new THREE.Color('#a9d4f0'), MISTC = new THREE.Color('#e4ecef');
const CLOUD_DAY = new THREE.Color('#ffffff'), CLOUD_NIGHT = new THREE.Color('#3a4560'), CLOUD_RAIN = new THREE.Color('#8a939e');
const sunDir = new V3(), moonDir = new V3();
let dayF = 1, night = 0;
function fmtTime(h) { const m = Math.floor(h * 60) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
function updateWorldLight(dt) {
  const wiL = save.track === 'winter';
  if (wiL) dayH = winterDayH(); else { if (save.set.day) { if (state !== 'paused') dayH = (dayH + dt / 60) % 24; } else dayH = 13;
  save.set.time = dayH; }
  // Vær
  const wm = save.set.weather;
  if (wm === 'sun' || wm === 'fog') rainTarget = 0; else if (wm === 'rain') rainTarget = 1;
  else if (wiL) rainTarget = 0;
  else if (state !== 'paused') { rainTimer -= dt; if (rainTimer <= 0) { if (rainTarget > 0) { rainTarget = 0; rainTimer = 180 + Math.random() * 360; } else { rainTarget = 0.6 + Math.random() * 0.4; rainTimer = 90 + Math.random() * 180; } } }
  if (wm === 'fog') mistTarget = 1; else if (wm !== 'auto') mistTarget = 0;
  else if (state !== 'paused') { mistTimer -= dt; if (mistTimer <= 0) { const morning = dayH > 4.5 && dayH < 9.5; if (mistTarget > 0) { mistTarget = 0; mistTimer = 200 + Math.random() * 300; } else if (Math.random() < (morning ? 0.8 : 0.3)) { mistTarget = 0.45 + Math.random() * 0.55; mistTimer = 70 + Math.random() * 110; } else mistTimer = 60 + Math.random() * 90; } }
  mist += clamp(mistTarget - mist, -dt / 20, dt / 20);
  const prev = rain; rain += clamp(rainTarget - rain, -dt / 15, dt / 15);
  if (state === 'play' && prev < 0.3 && rain >= 0.3) toast(t('rainStart'));
  C.ENV.wet = clamp(C.ENV.wet + (rain > 0.25 ? dt / 12 : -dt / 50), 0, Math.max(rain, 0)); WET.value = C.ENV.wet;
  M_LAND.roughness = lerp(0.95, 0.42, C.ENV.wet); M_LAND.color.setScalar(lerp(1, 0.78, C.ENV.wet));
  WSTR.value = 1 + rain * 1.6;
  // Sol og måne
  const tt = (dayH - 6) / 12, el = Math.sin(Math.PI * tt) * 1.05, az = Math.PI * tt;
  sunDir.set(Math.cos(az) * Math.cos(el), Math.sin(el), -0.55 * Math.cos(el)).normalize(); moonDir.copy(sunDir).negate();
  if (wiL) winterSun();
  const se = sunDir.y; dayF = smooth(-0.1, 0.22, se); night = 1 - smooth(-0.2, 0.04, se);
  let i = 0; while (i < SKYK.length - 2 && dayH > SKYK[i + 1][0]) i++;
  const k = (dayH - SKYK[i][0]) / (SKYK[i + 1][0] - SKYK[i][0]);
  cZ.lerpColors(SKYK[i][1], SKYK[i + 1][1], k); cH.lerpColors(SKYK[i][2], SKYK[i + 1][2], k);
  const rd = rain * 0.8; cZ.lerp(RAINZEN.clone().multiplyScalar(0.15 + 0.85 * dayF), rd); cH.lerp(RAINSKY.clone().multiplyScalar(0.15 + 0.85 * dayF), rd);
  skyU.uZen.value.copy(cZ); skyU.uHor.value.copy(cH); skyU.uSunDir.value.copy(sunDir); skyU.uMoonDir.value.copy(moonDir);
  skyU.uSunCol.value.lerpColors(SUNLOW, SUNHI, smooth(0.02, 0.4, se)).multiplyScalar(1 - rain * 0.85); skyU.uNight.value = night * (1 - rain); skyU.uSunVis.value = smooth(-0.06, 0.02, se);
  scene.fog.color.copy(cH).lerp(HAZE, 0.45 * dayF); const fjF = save.track === 'fjord', mtF = save.track === 'mountain';
  scene.fog.far = lerp(lerp(mtF ? 5200 : fjF ? 520 : 340, mtF ? 380 : 150, rain), mtF ? 260 : 120, mist); scene.fog.near = lerp(lerp(mtF ? 220 : fjF ? 90 : 28, 20, rain), 4, mist);
  scene.fog.color.lerp(MISTC.clone().multiplyScalar(0.15 + 0.85 * Math.max(dayF, 0.1)), mist * 0.8); if (window.__fogK) { scene.fog.far *= window.__fogK; scene.fog.near *= window.__fogK; }
  stars.material.opacity = night * (1 - rain) * 0.9;
  const moonUp = moonDir.y > sunDir.y, ldir = moonUp ? moonDir : sunDir;
  sun.position.copy(VP).addScaledVector(ldir, 50); sun.target.position.copy(VP); sun.target.updateMatrixWorld();
  if (!moonUp) { sun.color.lerpColors(SUNLOW, SUNHI, smooth(0.04, 0.5, se)); sun.intensity = 3.7 * smooth(-0.03, 0.12, se) * (1 - 0.7 * rain) * (1 - 0.45 * mist); }
  else { sun.color.copy(MOONC); sun.intensity = 0.8 * smooth(0, 0.3, moonDir.y) * (1 - 0.7 * rain); }
  hemi.color.lerpColors(HNIGHT, HDAY, dayF); hemi.groundColor.lerpColors(GNIGHT, GDAY, dayF);
  hemi.intensity = lerp(0.62, 1.05, dayF) * (0.72 + 0.28 * smooth(0.08, 0.45, se) + 0.28 * night) * (1 - 0.25 * rain) + flash * 3;
  { camera.getWorldDirection(tE); const fs = Math.pow(Math.max(0, tE.x * sunDir.x + tE.y * sunDir.y + tE.z * sunDir.z), 2) * smooth(-0.06, 0.08, se) * (1 - smooth(0.25, 0.6, se)) * (1 - rain); scene.fog.color.lerp(SUNLOW, fs * 0.55); } flash = Math.max(0, flash - dt * 6);
  scene.environmentIntensity = lerp(0.12, 0.55, dayF);
  SUNV.value.copy(ldir).transformDirection(camera.matrixWorldInverse); DAYU.value = smooth(-0.05, 0.25, se) * (1 - 0.6 * rain) * (1 - 0.4 * mist);
  renderer.toneMappingExposure = 1.0 + night * 0.5;
  M_CLOUD.color.lerpColors(CLOUD_NIGHT, CLOUD_DAY, dayF).lerp(CLOUD_RAIN.clone().multiplyScalar(0.3 + 0.7 * dayF), rain); M_CLOUD.emissiveIntensity = 0.06 + 0.38 * dayF * (1 - rain * 0.6);
  M_CLOUD.emissive.copy(M_CLOUD.color);
  clouds.scale.set(1, 1 + rain * 0.6, 1);
  const lamps = night > 0.3 || rain > 0.6;
  headLight.intensity = lamps ? 70 * Math.max(night, rain * 0.6) : 0;
  MAT.lamp.emissiveIntensity = lamps ? 2 + 5 * night : 2;
  if (FARM.m) FARM.m.win.emissiveIntensity = smooth(0.15, 0.85, night) * 2.6 + mist * 0.4 * night;
  if (rain > 0.8 && state !== 'paused' && Math.random() < dt / 25) { flash = 1; thunder(); }
  envT -= dt; if (envT <= 0) { envT = 4; updateEnv(); }
  saveT -= dt; if (saveT <= 0) { saveT = 10; store(); }
  const txt = fmtTime(dayH);
  setText('hTime', txt); setText('mTime', txt);
  if (wiL) winterLightPost(dt);
  const wx = rain > 0.3 ? 'rain' : mist > 0.4 ? 'fog' : night > 0.5 ? 'moon' : 'sun';
  if (lastHud.wx !== wx) { lastHud.wx = wx; document.querySelectorAll('.wxicon').forEach(el => el.innerHTML = WXI[wx]); }
}
const WXI = {
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/>',
  rain: '<path d="M7 15a4.5 4.5 0 1 1 1-8.9A5.5 5.5 0 0 1 18.5 8 3.5 3.5 0 0 1 18 15z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>',
  fog: '<path d="M4 9h16M2 13h20M5 17h14"/>'
};

// ================= Brukergrensesnitt =================
const BODY_SW = ['#1f6fe0', '#0d3b8c', '#12a4a4', '#43b324', '#1d6b45', '#ffc400', '#ff8a1f', '#e5484d', '#ff5fa2', '#7b4dff', '#f4f4f4', '#9aa4b2', '#24272e', '#7a4a24'];
const RIM_SW = ['#c9ced6', '#24272e', '#d9a21b', '#f4f4f4', '#e5484d', '#1f6fe0', '#43b324', '#ff8a1f'];
let tab = 'veh';
const ICON = {
  motor: '<rect x="4" y="8" width="13" height="10" rx="2"/><path d="M17 11h3v4h-3M8 8V5h5v3M4 13H2"/>',
  fjaering: '<path d="M6 3h12M6 21h12M7 6l10 2.5L7 11l10 2.5L7 16l10 2.5"/>',
  dekk: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
  firehjul: '<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M9.5 16h5M6 12.5V8h12v4.5"/>',
  balanse: '<path d="M12 4v16M6 20h12M4 9l8-2 8 2M4 9l-2 5h4zM20 9l-2 5h4z"/>',
  tank: '<path d="M6 7h10l3 3v10H6z"/><path d="M9 4h5v3M9.5 12l5 5M14.5 12l-5 5"/>',
  luft: '<path d="M20 12a8 8 0 1 1-3-6.2"/><path d="M17 2v4h-4"/>',
  aero: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8"/>'
};
const ico = k => `<svg class="i" viewBox="0 0 24 24">${ICON[k]}</svg>`;
function vehSvg(k, p) {
  if (k === 'sled') return `<svg viewBox="0 0 140 72"><path d="M14 60 L104 60 Q118 60 122 52" stroke="#24272e" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="22" y="40" width="52" height="16" rx="8" fill="#1b1c20"/><circle cx="30" cy="48" r="5" fill="#9aa4b2"/><circle cx="66" cy="48" r="5" fill="#9aa4b2"/><path d="M20 40 L76 40 L86 30 Q104 26 118 36 Q124 42 116 46 L80 46 L76 40Z" fill="${p.body}"/><path d="M86 30 L94 16 L100 18 L96 30Z" fill="#cdeeff" opacity="0.8"/><path d="M90 46 L104 58" stroke="#24272e" stroke-width="3"/><rect x="34" y="32" width="30" height="8" rx="4" fill="#191a1f"/><circle cx="56" cy="14" r="7" fill="${p.helmet}"/><path d="M50 20 L62 20 L66 34 L48 34Z" fill="${p.suit}"/><path d="M62 24 L84 26" stroke="${p.suit}" stroke-width="4" stroke-linecap="round"/><rect x="${p.pat ? 22 : -99}" y="42" width="54" height="3" fill="${p.patc}"/></svg>`;
  if (k === 'tractor') return `<svg viewBox="0 0 140 72"><circle cx="38" cy="46" r="22" fill="#1b1c20"/><circle cx="38" cy="46" r="12" fill="${p.rim}"/><circle cx="108" cy="56" r="12" fill="#1b1c20"/><circle cx="108" cy="56" r="6" fill="${p.rim}"/><path d="M60 50 L60 30 L120 30 Q126 30 126 36 L126 50Z" fill="${p.body}"/><path d="M16 46 Q16 22 38 22 Q60 22 60 46 L56 46 Q56 27 38 27 Q20 27 20 46Z" fill="${p.body}"/><path d="M30 26 L30 4 L66 4 L66 30" stroke="#2a2e37" stroke-width="3" fill="none"/><rect x="28" y="2" width="40" height="5" rx="2" fill="${p.body}"/><rect x="32" y="8" width="32" height="20" fill="#cdeeff" opacity="0.5"/><rect x="96" y="12" width="4" height="18" fill="#2a2e37"/><circle cx="46" cy="16" r="6" fill="#f1c7a5"/></svg>`;
  if (k === 'monster') return `<svg viewBox="0 0 140 72"><circle cx="32" cy="50" r="20" fill="#1b1c20"/><circle cx="108" cy="50" r="20" fill="#1b1c20"/><circle cx="32" cy="50" r="9" fill="${p.rim}"/><circle cx="108" cy="50" r="9" fill="${p.rim}"/><path d="M8 34 L8 22 L50 22 L58 6 L86 6 L96 22 L130 24 Q134 26 134 32 L134 34Z" fill="${p.body}"/><path d="M60 9 L84 9 L91 21 L56 21Z" fill="#cdeeff" opacity="0.7"/><path d="M${p.pat === 3 ? '134 26 L108 27 L116 29 L100 31 L114 33 L134 33Z' : '0 0'}" fill="${p.patc}"/><g stroke="#2a2e37" stroke-width="3"><path d="M24 34 L30 44 M110 34 L106 44"/></g><rect x="54" y="2" width="26" height="3" fill="#2a2e37"/><circle cx="70" cy="14" r="5" fill="#f1c7a5"/></svg>`;
  if (k === 'car') return `<svg viewBox="0 0 140 72"><path d="M10 46 L12 30 Q13 26 19 26 L47 25 L52 36 L73 36 L80 21 L88 21 L95 31 L126 33 Q132 34 132 40 L131 47 L10 47 Z" fill="${p.body}"/><path d="M50 36 L55 11 L84 13 L94 31" stroke="#2a2e37" stroke-width="3.5" fill="none" stroke-linejoin="round"/><circle cx="64" cy="22" r="6.5" fill="${p.helmet}"/><rect x="58" y="27" width="11" height="10" rx="3" fill="${p.suit}"/><g fill="#1b1c20"><circle cx="34" cy="51" r="14"/><circle cx="108" cy="51" r="14"/></g><g fill="${p.rim}"><circle cx="34" cy="51" r="7"/><circle cx="108" cy="51" r="7"/></g></svg>`;
  if (k === 'racer') return `<svg viewBox="0 0 140 72"><path d="M8 44 Q10 30 40 28 L62 26 Q66 20 74 20 Q80 20 82 26 L104 28 Q130 30 134 42 Q130 50 104 50 L36 50 Q10 50 8 44Z" fill="${p.body}"/><circle cx="72" cy="17" r="6.5" fill="${p.helmet}"/><rect x="66" y="21" width="12" height="7" rx="3" fill="${p.suit}"/><path d="M84 26 L88 18" stroke="#cfd8e6" stroke-width="3"/><g fill="#1b1c20"><circle cx="34" cy="52" r="13"/><circle cx="110" cy="52" r="13"/></g><g fill="none" stroke="${p.rim}" stroke-width="2.5"><circle cx="34" cy="52" r="8.5"/><circle cx="110" cy="52" r="8.5"/></g><circle cx="58" cy="38" r="6" fill="#fff"/></svg>`;
  return `<svg viewBox="0 0 140 72"><g fill="none" stroke="#1b1c20" stroke-width="5"><circle cx="30" cy="52" r="15"/><circle cx="110" cy="52" r="15"/></g><g fill="none" stroke="${p.rim}" stroke-width="2.5"><circle cx="30" cy="52" r="10"/><circle cx="110" cy="52" r="10"/></g><path d="M30 52 L62 46 L84 22 M62 46 L58 30 M86 24 L110 52" stroke="#2a2e37" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M18 30 L50 32 L54 38 L28 38 Z" fill="${p.body}"/><path d="M48 32 Q58 20 80 23 L90 29 L78 35 L56 35 Z" fill="${p.body}"/><path d="M24 29 L62 27" stroke="#191a1f" stroke-width="4.5" stroke-linecap="round"/><path d="M52 26 L70 12" stroke="${p.suit}" stroke-width="9" stroke-linecap="round"/><path d="M52 28 L64 40 L58 50" stroke="#2a2f3a" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="74" cy="9" r="6.5" fill="${p.helmet}"/></svg>`;
}
function trackSvg(k) {
  if (k === 'meadow') return `<svg viewBox="0 0 140 72"><rect width="140" height="72" fill="#9bd4ff"/><path d="M0 34 Q30 18 62 30 T140 26 V72 H0Z" fill="#6cc04a"/><path d="M0 46 Q40 36 72 44 T140 40 V72 H0Z" fill="#4f9a35"/><path d="M52 72 Q66 50 80 46 Q94 50 104 72Z" fill="#a38c57"/><ellipse cx="88" cy="60" rx="8" ry="2.6" fill="#3b5560"/><path d="M70 52 l10 -4 0 4z" fill="#c38c45"/><path d="M14 36 l6-15 6 15z M112 30 l5-12 5 12z M30 38 l5-11 5 11z" fill="#2f6b2a"/></svg>`;
  if (k === 'winter') return `<svg viewBox="0 0 140 72"><defs><linearGradient id="wsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16244a"/><stop offset="0.75" stop-color="#5a5a9a"/><stop offset="1" stop-color="#e79a8a"/></linearGradient></defs><rect width="140" height="72" fill="url(#wsk)"/><path d="M8 24 Q40 8 70 18 T132 12" stroke="#4dffa0" stroke-width="5" fill="none" opacity="0.55"/><path d="M14 30 Q46 16 78 26 T136 20" stroke="#b06aff" stroke-width="3" fill="none" opacity="0.35"/><circle cx="20" cy="8" r="0.9" fill="#fff"/><circle cx="58" cy="6" r="0.8" fill="#fff"/><circle cx="104" cy="9" r="0.9" fill="#fff"/><circle cx="124" cy="30" r="0.7" fill="#fff"/><path d="M0 46 L20 30 L36 40 L58 22 L80 42 L104 28 L140 44 V72 H0Z" fill="#dfe7f5"/><path d="M60 40 L100 30 L102 33 L64 70 L52 70Z" fill="#f7faff"/><path d="M96 31 L104 29" stroke="#c8102e" stroke-width="2"/><path d="M0 60 Q40 52 80 58 T140 54 V72 H0Z" fill="#ffffff"/><g fill="#1f4a2c"><path d="M10 62 l5 -14 l5 14z"/><path d="M22 64 l4 -11 l4 11z"/><path d="M120 60 l5 -15 l5 15z"/></g><g fill="#fff"><path d="M12 56 l3 -8 l3 8z"/><path d="M122 54 l3 -9 l3 9z"/></g><rect x="30" y="54" width="10" height="7" fill="#b8402e"/><path d="M29 54 L35 49 L41 54Z" fill="#fff"/><rect x="33" y="56" width="3" height="3" fill="#ffd36a"/></svg>`;
  if (k === 'mountain') return `<svg viewBox="0 0 140 72"><rect width="140" height="72" fill="#9fd0f5"/><path d="M0 50 L18 34 L34 42 L56 18 L66 26 L80 8 L96 28 L110 22 L140 44 V72 H0Z" fill="#6f7b86"/><path d="M80 8 L86 18 L81 16 L76 19 L73 15Z M56 18 L60 24 L55 23 L51 26Z" fill="#f4f8ff"/><path d="M0 58 Q40 46 70 52 T140 50 V72 H0Z" fill="#4f9a35"/><path d="M44 72 L58 62 L40 56 L62 48 L46 42 L66 36 L70 30" stroke="#d9c49a" stroke-width="3" fill="none" stroke-linejoin="round"/><circle cx="20" cy="60" r="4" fill="#2f6b2a"/><circle cx="112" cy="58" r="5" fill="#2f6b2a"/><rect x="100" y="60" width="9" height="7" fill="#b8342c"/></svg>`;
  return `<svg viewBox="0 0 140 72"><rect width="140" height="72" fill="#a9d6f5"/><path d="M0 40 L22 10 L40 34 L58 6 L84 36 L104 14 L140 38 V72 H0Z" fill="#6f86a1"/><path d="M22 10 L28 18 L16 18Z M58 6 L65 15 L51 15Z M104 14 L110 21 L98 21Z" fill="#f6f9ff"/><path d="M0 50 H140 V72 H0Z" fill="#1e4a5a"/><path d="M0 72 L0 40 Q40 44 70 38 T140 30 V36 Q100 44 70 46 T0 56Z" fill="#4a4e54"/><path d="M8 52 Q40 48 70 43 T136 33" stroke="#f2c230" stroke-width="1.2" stroke-dasharray="4 5" fill="none"/><rect x="104" y="48" width="8" height="5" fill="#a8322a"/><path d="M103 48 l5-3 5 3z" fill="#5d7a36"/></svg>`;
}
function patSvg(i, p) {
  const c = p.patc; let o = '';
  if (i === 1) o = `<rect x="2" y="6" width="52" height="3" fill="${c}"/><rect x="2" y="11" width="52" height="3" fill="${c}"/>`;
  if (i === 2) o = `<rect x="2" y="15" width="52" height="4" fill="${c}"/><rect x="2" y="21" width="52" height="1.6" fill="${c}"/>`;
  if (i === 3) o = `<path d="M55 5 L30 7 L38 10 L22 13 L36 16 L26 19 L41 21 L31 24 L55 26Z" fill="${c}"/><path d="M55 8 L40 10 L46 13 L38 16 L47 19 L55 21Z" fill="#ffbd14"/>`;
  if (i === 4) o = `<rect x="2" y="16" width="52" height="12" fill="${c}"/>`;
  if (i === 5) { for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) if ((a + b) % 2) o += `<rect x="${2 + a * 5}" y="${3 + b * 6}" width="5" height="6" fill="${c}"/>`; }
  return `<svg viewBox="0 0 56 30"><defs><clipPath id="cp${i}"><rect x="2" y="3" width="52" height="24" rx="7"/></clipPath></defs><g clip-path="url(#cp${i})"><rect x="2" y="3" width="52" height="24" fill="${p.body}"/>${o}</g><rect x="2" y="3" width="52" height="24" rx="7" fill="none" stroke="rgba(0,0,0,.18)"/></svg>`;
}
function swatches(k, list, cur) {
  const has = list.some(c => c.toLowerCase() === cur.toLowerCase());
  return `<div class="sws">${list.map(c => `<button class="sw${c.toLowerCase() === cur.toLowerCase() ? ' on' : ''}" style="--c:${c}" data-sw="${k}" data-c="${c}" aria-label="${c}"></button>`).join('')}<label class="sw cust${has ? '' : ' on'}" style="--c:${cur}" title="${t('custom')}"><input type="color" value="${cur}" data-cc="${k}" aria-label="${t('custom')}"><svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></label></div>`;
}
const P_norm = (v, a, b) => (v - a) / (b - a);
function renderVeh() {
  $('t-veh').innerHTML = `<div class="vcards">${VEHS.map(k => {
    const p = C.params(k, save.veh[k].lv), S = C.SPECS[k];
    const pw = clamp(P_norm(p.torque / (S.M + 2 * S.MW), 0.5, 6.5), 0.08, 1), gr = clamp(P_norm(p.grip, 0.4, 2.2), 0.08, 1), ai = clamp(P_norm(p.air / S.I, 2.0, 15), 0.08, 1);
    const st = (n, v) => `<div class="stat"><span>${n}</span><i><b style="width:${Math.round(v * 100)}%"></b></i></div>`;
    const lock = !save.own[k] ? `<span class="lockb"><svg class="i" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>${t('buyFor')} <span class="coin"></span>${fmtN(PRICE[k])}</span>` : '';
    return `<button class="vcard${save.sel === k ? ' sel' : ''}${lock ? ' locked' : ''}" data-v="${k}" aria-pressed="${save.sel === k}">${lock}<div class="vart">${vehSvg(k, save.veh[k].paint)}</div><div class="vtx"><b>${t(k)}</b><small>${t(k + 'Sub')}</small>${st(t('stPower'), pw)}${st(t('stGrip'), gr)}${st(t('stAir'), ai)}</div>${save.sel === k ? `<span class="badge">${t('selected')}</span>` : ''}</button>`;
  }).join('')}</div><p class="note">${t('vehNote')}</p>`;
}
function renderTrack() {
  const lockT = k => !save.own[k] ? `<span class="lockb"><svg class="i" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>${t('buyFor')} <span class="coin"></span>${fmtN(PRICE[k])}</span>` : '';
  $('t-track').innerHTML = `<div class="vcards">${TRACKS.map(k => `<button class="vcard tcard${save.track === k ? ' sel' : ''}${save.own[k] ? '' : ' locked'}" data-tr="${k}" aria-pressed="${save.track === k}">${lockT(k)}<div class="vart">${trackSvg(k)}</div><div class="vtx"><b>${t(k)}</b><small>${t(k + 'Sub')}</small><span class="trec"><svg class="i" viewBox="0 0 24 24" style="width:16px;height:16px"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>${t('best')}: ${save.veh[vtype].best[k]} m</span><span class="trec tstar">★ ${misStars(k)}/${MIS[k].length}</span></div>${save.track === k ? `<span class="badge">${t('selected')}</span>` : ''}</button>`).join('')}</div><div class="misbox">${misHtml(save.track)}</div><p class="note">${t('trackNote')}</p>`;
}
function renderPaint() {
  const p = save.veh[vtype].paint;
  $('t-paint').innerHTML = `
    <div class="grp"><h3>${t('mainColor')}</h3>${swatches('body', BODY_SW, p.body)}</div>
    <div class="grp"><h3>${t('pattern')}</h3><div class="pats">${t('patterns').map((n, i) => `<button class="pat${p.pat === i ? ' on' : ''}" data-pat="${i}" aria-pressed="${p.pat === i}">${patSvg(i, p)}<span>${n}</span></button>`).join('')}</div></div>
    <div class="grp"><h3>${t('patternColor')}</h3>${swatches('patc', BODY_SW, p.patc)}</div>
    <div class="grp"><h3>${t('rims')}</h3>${swatches('rim', RIM_SW, p.rim)}</div>
    <div class="grp"><h3>${t('number')}</h3><div class="numrow"><label class="switch"><input type="checkbox" id="numOn" ${p.numOn ? 'checked' : ''} aria-label="${t('number')}"><span></span></label><div class="step"><button data-num="-1" aria-label="-1">−</button><output id="numOut">${p.num}</output><button data-num="1" aria-label="+1">+</button></div></div></div>
    <div class="row2"><button class="ghost" id="bRand"><svg class="i" viewBox="0 0 24 24"><path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>${t('random')}</button><button class="ghost" id="bDefPaint"><svg class="i" viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg>${t('resetPaint')}</button></div>`;
}
function renderUp() {
  const lv = save.veh[vtype].lv;
  $('t-up').innerHTML = `<div class="ucards">${UPG[vtype].map(k => {
    const l = lv[k], c = cost(l, vtype), max = l >= 10, nm = upName(k);
    const pips = Array.from({ length: 10 }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('');
    return `<div class="ucard" data-card="${k}"><div class="uh"><span class="uico">${ico(k)}</span><div><b>${nm[0]}</b><small>${t('level')} ${l}/10</small></div></div><p>${nm[1]}</p><div class="pips">${pips}</div><button class="buy" data-up="${k}" ${max || save.coins < c ? 'disabled' : ''}>${max ? t('max') : `<span class="coin"></span>${c}`}</button></div>`;
  }).join('')}</div>`;
}
function renderMenu() {
  $('mCoins').textContent = save.coins; $('mPlayer').textContent = PLAYERS[PLAYER].name;
  $('mBest').textContent = save.veh[vtype].best[save.track] + ' m';
  $('mTrack').textContent = t(save.track);
  $('vTitle').textContent = t(vtype); $('vSub').textContent = t(vtype + 'Sub');
  document.querySelectorAll('.tabs [data-tab]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
  for (const k of ['veh', 'track', 'paint', 'up']) $('t-' + k).classList.toggle('hidden', k !== tab);
  ({ veh: renderVeh, track: renderTrack, paint: renderPaint, up: renderUp })[tab]();
}
function applyLang() {
  document.documentElement.lang = save.set.lang === 'en' ? 'en' : 'no';
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  renderMenu(); renderSettings();
}
function tick() { blip([700], 0.05, 'triangle', 0.08); }
$('sheet').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.tab) { tab = b.dataset.tab; tick(); renderMenu(); $('tabbody').scrollTop = 0; return; }
  if (b.dataset.v || b.dataset.tr) {
    const k = b.dataset.v || b.dataset.tr;
    // Låst: kjøp hvis du har nok mynter
    if (!save.own[k]) { if (save.coins < PRICE[k]) { toast(`${t('needCoins')} (${fmtN(PRICE[k])})`); tick(); return; } save.coins -= PRICE[k]; save.own[k] = true; store(); toast(t('bought')); blip([523, 659, 784, 1047], 0.1, 'triangle', 0.18); }
    if (b.dataset.v && k !== vtype) { switchVehicle(k); store(); tick(); }
    if (b.dataset.tr && k !== save.track) { switchTrack(k); store(); tick(); }
    renderMenu(); return;
  }
  const p = save.veh[vtype].paint;
  if (b.dataset.sw) { p[b.dataset.sw] = b.dataset.c; applyPaint(); store(); renderPaint(); tick(); return; }
  if (b.dataset.pat) { p.pat = +b.dataset.pat; applyPaint(); store(); renderPaint(); tick(); return; }
  if (b.dataset.num) { p.num = (p.num + +b.dataset.num + 100) % 100; applyPaint(); store(); $('numOut').textContent = p.num; return; }
  if (b.id === 'bRand') {
    const hue = () => hsl2hex(Math.random() * 360, 55 + Math.random() * 40, 38 + Math.random() * 22), pk = a => a[(Math.random() * a.length) | 0];
    p.body = Math.random() < 0.6 ? pk(BODY_SW) : hue(); p.pat = 1 + ((Math.random() * 5) | 0);
    do { p.patc = Math.random() < 0.7 ? pk(BODY_SW) : hue(); } while (p.patc === p.body);
    p.rim = pk(RIM_SW); p.helmet = pk(BODY_SW); p.suit = pk(BODY_SW); p.num = 1 + ((Math.random() * 98) | 0); p.numOn = true;
    applyPaint(); store(); renderPaint(); blip([523, 784], 0.08, 'triangle', 0.12); return;
  }
  if (b.id === 'bDefPaint') { save.veh[vtype].paint = { ...DEF_PAINT[vtype] }; applyPaint(); store(); renderPaint(); tick(); return; }
  if (b.dataset.up) {
    const k = b.dataset.up, lv = save.veh[vtype].lv, c = cost(lv[k], vtype);
    if (lv[k] >= 10 || save.coins < c) return;
    save.coins -= c; lv[k]++; store(); P = C.params(vtype, lv);
    blip([523, 659, 784], 0.09, 'triangle', 0.16); renderMenu();
    const card = document.querySelector(`[data-card="${k}"]`); if (card) card.classList.add('flash');
  }
});
$('sheet').addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.cc && HEX.test(el.value)) { save.veh[vtype].paint[el.dataset.cc] = el.value; applyPaint(); const lab = el.closest('.sw'); lab.style.setProperty('--c', el.value); lab.classList.add('on'); lab.parentElement.querySelectorAll('.sw.on:not(.cust)').forEach(x => x.classList.remove('on')); }
});
$('sheet').addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.cc) { store(); renderPaint(); }
  if (el.id === 'numOn') { save.veh[vtype].paint.numOn = el.checked; applyPaint(); store(); }
});
function hsl2hex(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join(''); }

// Innstillinger
let settingsFrom = 'menu';
function renderSettings() {
  const seg = (id, key, val) => document.querySelectorAll(`#${id} button`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[key] === val)));
  seg('sLang', 'lang', save.set.lang); seg('sQ', 'q', save.set.qAuto ? 'auto' : save.set.q); seg('sCam', 'cam', save.set.cam); seg('sWx', 'wx', save.set.weather); seg('sGhost', 'gh', save.set.ghost);
  $('sSound').checked = save.set.sound; $('sVol').value = save.set.vol; $('sEVol').value = save.set.evol; $('sNVol').value = save.set.nvol; $('sMVol').value = save.set.mvol;
  $('sShake').checked = save.set.shake; $('sFps').checked = save.set.fps; $('sDay').checked = save.set.day;
  $('fps').classList.toggle('hidden', !save.set.fps);
}
function openSettings(from) { settingsFrom = from; $('sConfirm').classList.add('hidden'); renderSettings(); $('settings').classList.remove('hidden'); if (from === 'pause') $('pause').classList.add('hidden'); $('sDone').focus(); }
function closeSettings() { $('settings').classList.add('hidden'); if (settingsFrom === 'pause') $('pause').classList.remove('hidden'); if (state === 'title') renderTitle(); }
$('bSettings').addEventListener('click', () => { audioInit(); tick(); openSettings('menu'); });
$('sDone').addEventListener('click', () => { tick(); closeSettings(); });
$('settings').addEventListener('click', e => { if (e.target.id === 'settings') closeSettings(); });
$('sLang').addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (!b) return; save.set.lang = b.dataset.lang; store(); applyLang(); tick(); });
$('sQ').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const q = b.dataset.q; save.set.qAuto = q === 'auto'; save.set.q = q === 'auto' ? autoQ() : q; store(); applyQuality(); renderSettings(); tick(); });
$('sCam').addEventListener('click', e => { const b = e.target.closest('[data-cam]'); if (!b) return; save.set.cam = b.dataset.cam; store(); renderSettings(); tick(); });
$('sGhost').addEventListener('click', e => { const b = e.target.closest('[data-gh]'); if (!b) return; save.set.ghost = b.dataset.gh; store(); renderSettings(); tick(); if (state === 'play' || state === 'paused') { if (b.dataset.gh === 'off') GH.play = null; } });
$('sWx').addEventListener('click', e => { const b = e.target.closest('[data-wx]'); if (!b) return; save.set.weather = b.dataset.wx; if (b.dataset.wx === 'auto') rainTarget = 0; store(); renderSettings(); tick(); });
$('sSound').addEventListener('change', e => { save.set.sound = e.target.checked; store(); audioInit(); applyVolume(); tick(); });
for (const [id, key] of [['sVol', 'vol'], ['sEVol', 'evol'], ['sNVol', 'nvol'], ['sMVol', 'mvol']]) { $(id).addEventListener('input', e => { save.set[key] = +e.target.value; audioInit(); applyVolume(); }); $(id).addEventListener('change', () => { store(); tick(); }); }
$('sShake').addEventListener('change', e => { save.set.shake = e.target.checked; store(); if (e.target.checked) shake = 0.4; });
$('sFps').addEventListener('change', e => { save.set.fps = e.target.checked; store(); renderSettings(); });
$('sDay').addEventListener('change', e => { save.set.day = e.target.checked; if (e.target.checked && Math.abs(dayH - 13) < 0.01) dayH = 13; store(); });
$('sReset').addEventListener('click', () => $('sConfirm').classList.remove('hidden'));
$('sNo').addEventListener('click', () => $('sConfirm').classList.add('hidden'));
$('sYes').addEventListener('click', () => {
  const set = save.set; save = freshSave(); save.set = set; store();
  $('sConfirm').classList.add('hidden'); if (C.track !== save.track) switchTrack(save.track); switchVehicle(save.sel); renderMenu(); closeSettings();
  if (state !== 'menu') toMenu();
});

// ================= Spillflyt =================
function show(id, on) { $(id).classList.toggle('hidden', !on); }
function startRun() {
  // På mobil: fullskjerm første gang man starter (krever et trykk), skjermen holdes våken, og et tips om å snu mobilen
  if (COARSE && !FSDONE) { FSDONE = true; goFS(); }
  keepAwake(true);
  if (COARSE && !ROTTIP && innerHeight > innerWidth * 1.2) { ROTTIP = true; setTimeout(() => toast(t('rotTip')), 2500); }
  if ((state === 'paused' || state === 'play') && GH.rec.length) ghostSave(false);
  audioInit(); engineStart(); driverReset(); if (save.track === 'winter') winterReset();
  P = C.params(vtype, save.veh[vtype].lv);
  veh = C.newVehicle(vtype, C.STARTX);
  fuel = P.fuelMax; runCoins = 0; emptyT = 0; playT = 0; crashT = 0;
  resetItems(); resetInp(); ani.lastMoose = 0;
  if (ani.moose) { ani.moose = null; MOOSE.g.visible = false; }
  state = 'play'; ghostStart(); misReset();
  show('menu', false); show('over', false); show('pause', false); show('hud', true);
  $('hint').textContent = save.track === 'winter' ? t('hintWinter') : t(coarse ? 'hintTouch' : 'hintKeys'); $('hint').style.opacity = 1; camYaw = C.heading(veh.x);
  $('hBest').textContent = `${t('best')} ${save.veh[vtype].best[save.track]} m`;
  $('hCoins').textContent = '0';
  resetGoals(); show('title', false);
  blip([392, 523], 0.1, 'triangle', 0.14);
  runBonus = 0;
  { const d = new Date(), day = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, y = new Date(d - 864e5), yday = `${y.getFullYear()}-${y.getMonth() + 1}-${y.getDate()}`;
    if (save.daily.d !== day) { save.daily.n = save.daily.d === yday ? save.daily.n + 1 : 1; save.daily.d = day; const b = DAILY[(save.daily.n - 1) % DAILY.length]; save.coins += b; runCoins += b; runBonus += b; store(); $('hCoins').textContent = String(runCoins); setTimeout(() => toast(`${t('daily')} (${t('dayN')} ${save.daily.n}) +${b}`), 900); } }
}
const distNow = () => Math.max(0, Math.floor(veh.x - C.STARTX));
function endRun(reason) {
  ghostSave(reason === 'summit' || reason === 'top' || reason === 'meadowEnd'); misCheck();
  state = 'over';
  const d = distNow(), rec = d > save.veh[vtype].best[save.track];
  if (rec) save.veh[vtype].best[save.track] = d;
  store(); resetInp();
  $('oTitle').textContent = t(reason); $('oTitle').classList.toggle('crash', reason === 'crash' || reason === 'moose' || reason === 'fall');
  $('oDist').textContent = d + ' m'; $('oCoins').textContent = runCoins; $('oBest').textContent = save.veh[vtype].best[save.track] + ' m';
  show('oRec', rec); show('hud', false); show('over', true);
  $('oMis').innerHTML = misNewlyHtml(save.track) + misHtml(save.track);
  if (rec) blip([523, 659, 784, 1047], 0.12, 'triangle', 0.18);
  $('oAgain').focus({ preventScroll: true });
}
function reachLodge() {
  RS.fin = true; RS.t = playT; misCheck();
  const key = 'w_' + vtype, first = !save.sum1[key], bonus = first ? 1500 : 400; save.sum1[key] = true; runCoins += bonus; runBonus += bonus; save.coins += bonus;
  for (let k = 0; k < 40; k++) emit(VP.x, VP.y + 1, VP.z, (Math.random() - 0.5) * 8, 3 + Math.random() * 6, (Math.random() - 0.5) * 8, 0.08, 1.6, GOLD, 4);
  blip([523, 659, 784, 1047, 1319], 0.13, 'triangle', 0.2); toast(`${first ? t('firstLodge') : t('lodgeBonus')} +${bonus}`);
  setTimeout(() => { if (state === 'play') toast(t('lodgeOn')); }, 2600);
  // Fjellstua er et sjekkpunkt: full tank og fyrverkeri, så fortsetter turen mot toppen
  RS.lodge = true; fuel = P.fuelMax;
  if (WIN.fw) { WIN.fw.at = C.WT.LODGE_END; WIN.fw.t = 8; } cheer(1);
}
function reachTop() {
  RS.top = true; misCheck();
  const key = 'wt_' + vtype, first = !save.sum1[key], bonus = first ? 5000 : 1000; save.sum1[key] = true; runCoins += bonus; runBonus += bonus; save.coins += bonus;
  for (let k = 0; k < 60; k++) emit(VP.x, VP.y + 1, VP.z, (Math.random() - 0.5) * 8, 3 + Math.random() * 6, (Math.random() - 0.5) * 8, 0.08, 1.6, GOLD, 4);
  blip([523, 659, 784, 1047, 1319, 1568], 0.13, 'triangle', 0.22); toast(`${first ? t('firstTop') : t('topBonus')} +${bonus}`);
  if (WIN.fw) { WIN.fw.at = C.WT.S_END - 30; WIN.fw.t = 18; } cheer(1);
  state = 'crashed'; crashT = 5; crashReason = 'top'; resetInp();
}
function reachMeadowEnd() {
  RS.top = true; RS.fin = true; RS.t = playT; misCheck();
  const key = 'me_' + vtype, first = !save.sum1[key], bonus = first ? 4000 : 800; save.sum1[key] = true; runCoins += bonus; runBonus += bonus; save.coins += bonus;
  for (let k = 0; k < 60; k++) emit(VP.x, VP.y + 1, VP.z, (Math.random() - 0.5) * 8, 3 + Math.random() * 6, (Math.random() - 0.5) * 8, 0.08, 1.6, GOLD, 4);
  blip([523, 659, 784, 1047, 1319, 1568], 0.13, 'triangle', 0.22); toast(`${first ? t('firstMeadowEnd') : t('meadowEndBonus')} +${bonus}`);
  endRun('meadowEnd');
}
function reachSummit() {
  RS.fin = true; RS.t = playT; misCheck();
  const first = !save.sum1[vtype], bonus = first ? 1500 : 400; save.sum1[vtype] = true; runCoins += bonus; runBonus += bonus; save.coins += bonus;
  for (let k = 0; k < 40; k++) emit(VP.x, VP.y + 1, VP.z, (Math.random() - 0.5) * 8, 3 + Math.random() * 6, (Math.random() - 0.5) * 8, 0.08, 1.6, GOLD, 4);
  blip([523, 659, 784, 1047, 1319], 0.13, 'triangle', 0.2); toast(`${first ? t('firstSummit') : t('summitBonus')} +${bonus}`);
  endRun('summit');
}
function goSelect(first) {
  state = 'select'; SEL.pick = PLAYER; resetInp();
  show('menu', false); show('hud', false); show('over', false); show('pause', false); show('pselect', true);
  buildSelect(); SEL.g.visible = true; for (const k of VEHS) VIS[k].root.visible = false;
  renderSelect(); if (first) { selectCam(camPos, camLook); }
  setTimeout(() => { const b = document.querySelector('.pcard.sel'); if (b) b.focus(); }, 50);
}
function switchPlayer(pid) {
  store(); const set = save.set; PLAYER = pid; save = loadSave(pid); save.set = set;
  if (C.track !== save.track) switchTrack(save.track);
  switchVehicle(save.sel); applyDriver(); store();
}
function leaveSelect() {
  if (SEL.pick !== PLAYER) switchPlayer(SEL.pick);
  SEL.g.visible = false; show('pselect', false); for (const k of VEHS) VIS[k].root.visible = k === vtype;
  blip([392, 523, 659], 0.09, 'triangle', 0.14); goTitle();
}
$('psCards').addEventListener('click', e => { const b = e.target.closest('[data-pid]'); if (!b) return; audioInit(); SEL.pick = b.dataset.pid; renderSelect(); tick(); const c = document.querySelector('.pcard.sel'); if (c) c.focus(); });
$('psCards').addEventListener('dblclick', e => { if (e.target.closest('[data-pid]')) leaveSelect(); });
$('psGo').addEventListener('click', () => { audioInit(); leaveSelect(); });
$('bPlayer').addEventListener('click', () => { tick(); goSelect(); });
addEventListener('keydown', e => {
  if (state !== 'select') return;
  if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { const i = PIDS.indexOf(SEL.pick), j = (i + (e.code === 'ArrowRight' ? 1 : 2)) % 3; SEL.pick = PIDS[j]; renderSelect(); tick(); e.preventDefault(); }
  if (e.code === 'Enter') { leaveSelect(); e.preventDefault(); }
});
function toMenu() {
  if ((state === 'paused' || state === 'play') && GH.rec.length) ghostSave(false);
  keepAwake(false);
  state = 'menu';
  veh = C.newVehicle(vtype, C.STARTX); P = C.params(vtype, save.veh[vtype].lv);
  resetItems(); resetInp();
  show('hud', false); show('over', false); show('pause', false); show('pselect', false); show('title', false); show('menu', true);
  renderMenu(); layout = menuLayout(); requestAnimationFrame(() => { layout = menuLayout(); });
}
function pauseGame() { if (state !== 'play') return; state = 'paused'; resetInp(); $('pMis').innerHTML = misHtml(save.track); show('pause', true); $('pResume').focus({ preventScroll: true }); }
function resumeGame() { if (state !== 'paused') return; state = 'play'; show('pause', false); }
$('bGo').addEventListener('click', startRun);
let FSDONE = false, ROTTIP = false;
$('oAgain').addEventListener('click', startRun);
$('oGarage').addEventListener('click', () => { tick(); toMenu(); });
$('bPause').addEventListener('click', () => { tick(); pauseGame(); });
$('pResume').addEventListener('click', () => { tick(); resumeGame(); });
$('pRestart').addEventListener('click', startRun);
$('pSettings').addEventListener('click', () => { tick(); openSettings('pause'); });
$('pGarage').addEventListener('click', () => { tick(); toMenu(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pauseGame(); store(); } });

function resetInp() { inp.gas = inp.brake = inp.left = inp.right = false; for (const k in keyN) keyN[k] = 0; PTR.clear(); document.querySelectorAll('.pedal,.sbtn').forEach(p => p.classList.remove('down')); }
// Knappene på skjermen: en finger kan gli fra én knapp til nabo-knappen (brems ↔ gass, venstre ↔ høyre) uten å slippe
function pressKey(el, d) { const k = el.dataset.key; keyN[k] = Math.max(0, keyN[k] + d); inp[k] = keyN[k] > 0; el.classList.toggle('down', keyN[k] > 0); if (d > 0) buzz(8); }
function ctlAt(x, y, grp) { const el = document.elementFromPoint(x, y), b = el && el.closest ? el.closest('[data-key]') : null; return b && b.parentElement === grp ? b : null; }
function bindCtl(grp) {
  grp.addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-key]'); if (!b || b.parentElement !== grp) return;
    e.preventDefault(); audioInit(); if (PTR.has(e.pointerId)) pressKey(PTR.get(e.pointerId), -1);
    PTR.set(e.pointerId, b); pressKey(b, 1); try { b.setPointerCapture(e.pointerId); } catch (_) {}
  });
  grp.addEventListener('pointermove', e => { const cur = PTR.get(e.pointerId); if (!cur) return; const b = ctlAt(e.clientX, e.clientY, grp); if (b && b !== cur) { pressKey(cur, -1); PTR.set(e.pointerId, b); pressKey(b, 1); } });
  const off = e => { const cur = PTR.get(e.pointerId); if (!cur) return; PTR.delete(e.pointerId); pressKey(cur, -1); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => grp.addEventListener(ev, off));
  grp.addEventListener('contextmenu', e => e.preventDefault());
}
$('pGas').dataset.key = 'gas'; $('pBrake').dataset.key = 'brake'; $('sLeft').dataset.key = 'left'; $('sRight').dataset.key = 'right';
bindCtl($('pGas').parentElement); bindCtl($('sLeft').parentElement);
// ---- Mobil: vibrasjon, skjermen holdes våken, fullskjerm ----
const COARSE = matchMedia('(pointer: coarse)').matches;
function buzz(ms) { if (COARSE && save.set.shake && navigator.vibrate) try { navigator.vibrate(ms); } catch (_) {} }
let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && !wakeLock && 'wakeLock' in navigator && document.visibilityState === 'visible') { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); }
    else if (!on && wakeLock) { const w = wakeLock; wakeLock = null; await w.release(); }
  } catch (_) { wakeLock = null; }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && (state === 'play' || state === 'paused' || state === 'crashed')) keepAwake(true); });
const FSE = document.documentElement, canFS = !!(FSE.requestFullscreen || FSE.webkitRequestFullscreen), isFS = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function goFS(on = true) {
  try {
    if (on && canFS && !isFS()) { const p = (FSE.requestFullscreen || FSE.webkitRequestFullscreen).call(FSE, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); }
    else if (!on && isFS()) { const p = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (p && p.catch) p.catch(() => {}); }
  } catch (_) {}
}
if (canFS && $('fs')) { $('fs').classList.add('can'); $('fs').addEventListener('click', () => { tick(); goFS(!isFS()); }); }
const CAMS = ['near', 'far', 'side'];
function cycleCam() { save.set.cam = CAMS[(CAMS.indexOf(save.set.cam) + 1) % 3]; store(); renderSettings(); toast(t('camera') + ': ' + t({ near: 'camNear', far: 'camFar', side: 'camSide' }[save.set.cam])); }
$('bCam').addEventListener('click', () => { tick(); cycleCam(); });
const KEYS = { ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake', Space: 'brake', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
addEventListener('keydown', e => {
  const k = KEYS[e.code];
  if (k && state === 'play') { inp[k] = true; e.preventDefault(); }
  if (e.code === 'KeyC' && (state === 'play' || state === 'paused')) cycleCam();
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (!$('settings').classList.contains('hidden')) closeSettings();
    else if (state === 'play') pauseGame(); else if (state === 'paused') resumeGame(); else if (state === 'menu' || state === 'select') { if (state === 'select') leaveSelect(); else goTitle(); }
  }
});
addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) inp[k] = false; });
addEventListener('blur', () => resetInp());
let toastT = 0;
function toast(txt) { const el = $('toast'); el.textContent = txt; el.classList.add('show'); toastT = 1.6; }
const lastHud = {};
function setText(id, v) { if (lastHud[id] !== v) { lastHud[id] = v; const el = $(id); if (el) el.textContent = v; } }

// ================= Oppdatering per bilde =================
const tP = new V3();
function update(dt, time) {
  const S = veh.spec;
  if (state === 'play') {
    playT += dt; if (playT > 6) $('hint').style.opacity = 0;
    fuel = Math.max(0, fuel - dt * (inp.gas ? 1 : 0.3));
    genItems();
    const rs = vtype === 'bike' ? 1.5 : 2.0, ru = S.halfW + 0.45;
    for (const it of items) {
      if (it.taken) { it.t += dt; const k = Math.min(1, it.t / 0.45); it.obj.scale.setScalar(Math.max(0.01, 1.15 * (1 - k * k))); it.obj.position.y = it.y + k * 1.8; it.obj.rotation.y += dt * 18; continue; }
      if ((it.br || 0) !== (C.brId ? C.brId() : 0)) continue;
      const ds = it.s - veh.x, du = it.u - veh.u, dy = it.y - (veh.y + 0.3);
      const rU = it.type === 'fuel' ? Math.max(ru, 2.6) : Math.max(ru, 1.25);
      if (ds * ds / (rs * rs) + du * du / (rU * rU) + dy * dy / 2.9 >= 1) continue;
      it.taken = true; it.t = 0;
      if (it.type === 'coin') {
        runCoins += it.value; save.coins += it.value; RS.coins += it.value; blip([988, 1319], 0.08, 'sine', 0.13);
        trackPos(it.s, it.u, it.y, tP);
        for (let k = 0; k < 6; k++) emit(tP.x, tP.y, tP.z, (Math.random() - 0.5) * 3, 1 + Math.random() * 2, (Math.random() - 0.5) * 3, 0.06, 0.5, GOLD, 3);
        const pill = $('hCoinPill'); pill.classList.add('bump'); setTimeout(() => pill.classList.remove('bump'), 150);
      } else { fuel = P.fuelMax; RS.fuel++; toast(t('fullTank')); blip([523, 659, 784, 1047], 0.09, 'triangle', 0.16); }
    }
    if (veh.skid > 2.5 && time - (STN.warn || -9) > 4) { STN.warn = time; toast(t('slide')); }
    // Stunt: luftetid og salto gir bonusmynter når du lander trygt
    { const air = !veh.wh[0].on && !veh.wh[1].on;
      if (air) { STN.air += dt; STN.rot += veh.w * dt; }
      else if (STN.air > 0) { if (STN.air > 1.1 || Math.abs(STN.rot) > 5.2) STN.pend = { air: STN.air, rot: STN.rot, t: 0.4 }; STN.air = 0; STN.rot = 0; }
      if (STN.pend && (STN.pend.t -= dt) <= 0) {
        const p = STN.pend, n = Math.floor((Math.abs(p.rot) + 0.9) / (Math.PI * 2)); STN.pend = null;
        if (!veh.headHit) { RS.flips += n; RS.airMax = Math.max(RS.airMax, p.air); }
        if (!veh.headHit) {
          let bonus = 0, txt = '';
          if (n > 0) { bonus += n === 1 ? 60 : n === 2 ? 160 : 300 * (n - 2); txt = n === 1 ? t('flip') : n === 2 ? t('flip2') : t('flipN') + ' ×' + n; }
          if (p.air > 1.1 && !(save.track === 'winter' && WIN.jump.justT > 0)) { const b = Math.round((p.air - 0.8) * 22); bonus += b; txt = (txt ? txt + ' · ' : '') + t('airtime') + ' ' + p.air.toFixed(1).replace('.', save.set.lang === 'en' ? '.' : ',') + ' s'; }
          if (bonus > 0) { runCoins += bonus; runBonus += bonus; save.coins += bonus; toast(txt + '  +' + bonus); blip([784, 988, 1319], 0.07, 'triangle', 0.14); const pill = $('hCoinPill'); pill.classList.add('bump'); setTimeout(() => pill.classList.remove('bump'), 150); }
        }
      }
    }
    if (veh.headHit) {
      const off = C.track === 'mountain' && Math.abs(veh.u) > C.MT.RH(veh.x) + 0.25;
      state = 'crashed'; crashT = off ? 2.2 : 1.5; crashReason = off ? 'fall' : 'crash'; shake = 0.7; thump(0.6, 0.7, 500); resetInp();
      for (let k = 0; k < 14; k++) emit(VP.x, VP.y + 0.6, VP.z, (Math.random() - 0.5) * 5, Math.random() * 4, (Math.random() - 0.5) * 5, 0.1, 0.9, DUST);
    }
    if (state === 'play' && C.track === 'mountain' && (veh.y < C.prof(veh.x) - 4.5 || Math.abs(veh.u) > C.MT.RH(veh.x) + 1.6)) {
      state = 'crashed'; crashT = 2.4; crashReason = 'fall'; shake = 0.35; thump(0.5, 0.9, 260); resetInp();
    }
    const speed = Math.hypot(veh.vx, veh.vy);
    if (fuel <= 0 && speed < 0.4) { emptyT += dt; if (emptyT > 2) endRun('empty'); } else emptyT = 0;
    setText('hDist', String(distNow())); setText('hCoins', String(runCoins));
    setText('hSpeed', String(Math.round(Math.abs(veh.vx) / Math.max(0.3, Math.cos(veh.psi)) * 3.6)));
    setText('hMoh', String(Math.round(C.MOH0() + C.prof(veh.x))));
    if (C.track === 'mountain' && veh.x >= C.MT.S_END - 1.5) reachSummit();
    if (C.track === 'winter' && !RS.lodge && veh.x >= C.WT.LODGE_END - 1.5) reachLodge();
    if (C.track === 'winter' && veh.x >= C.WT.S_END - 1.5) reachTop();
    if (C.track === 'meadow' && veh.x >= C.MEAD.END - 1.5) reachMeadowEnd();
    if (C.track === 'meadow' && !RS.hard && veh.x >= C.MEAD.HARD0) { RS.hard = true; toast(t('meadowHard')); }
    const pct = fuel / P.fuelMax, fb = $('hFuel');
    fb.style.width = (pct * 100).toFixed(1) + '%'; fb.classList.toggle('low', pct < 0.25); fb.style.background = pct < 0.25 ? '' : pct < 0.5 ? '#ffc400' : '#43d36a';
  } else if (state === 'crashed') {
    for (const it of items) if (it.taken) it.t += dt;
    crashT -= dt; if (crashT <= 0) endRun(crashReason);
  }
  for (const it of items) if (!it.taken) { it.obj.rotation.y = time * 2.2 + it.s; it.obj.position.y = it.y + Math.sin(time * 2.4 + it.s) * 0.08; }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('show'); }
  const spd = Math.abs(veh.vx), onG = veh.wh[0].on || veh.wh[1].on;
  if (state === 'play' || state === 'crashed') {
    const fj = save.track === 'fjord', zs = vtype === 'bike' || vtype === 'sled' ? [0] : vtype === 'racer' ? [0.78, -0.78] : vtype === 'monster' ? [1.22, -1.22] : [0.95, -0.95];
    for (const wh of veh.wh) if (wh.on && (Math.abs(wh.slip) > 1.3 || veh.mud > 0.3 || veh.water > 0.3 || veh.skid > 0.6) && Math.random() < (fj ? 0.3 : 0.6)) {
      for (const z of zs) {
        trackPos(wh.x - Math.sign(wh.slip || 1) * 0.25, veh.u + z, wh.y - S.R + 0.1, tP);
        const h = C.heading(wh.x), bx = -wh.slip * 0.3 - veh.vx * (veh.water > 0.3 ? 0.15 : 0);
        const colr = veh.water > 0.3 ? SPLASH : veh.mud > 0.3 ? MUDP : fj ? GRAVEL : Math.random() < 0.3 ? GRASSP : DUST;
        const up = veh.water > 0.3 ? 2.5 + spd * 0.15 : 1 + Math.random() * 1.6;
        emit(tP.x, tP.y, tP.z, Math.cos(h) * bx + (Math.random() - 0.5) * 2, up, Math.sin(h) * bx + (Math.random() - 0.5) * 2, (veh.water > 0.3 ? 0.06 : 0.09) + Math.random() * 0.09, 0.7, colr, veh.water > 0.3 ? 9 : 3);
      }
    }
    if (veh.water > 0.3 && spd > 4 && Math.random() < dt * 4) noiseHit(0.25, 0.12, 'bandpass', 1500);
    if (veh.impact > 4.5) {
      shake = Math.max(shake, Math.min(0.45, (veh.impact - 4) * 0.08)); thump(0.22, Math.min(0.5, veh.impact * 0.05), 320);
      for (let k = 0; k < 8; k++) emit(VP.x + (Math.random() - 0.5) * 2.5, VP.y - 0.8, VP.z + (Math.random() - 0.5) * 2.5, (Math.random() - 0.5) * 3, 0.8 + Math.random(), (Math.random() - 0.5) * 3, 0.12, 0.8, veh.water > 0.2 ? SPLASH : DUST, 2);
    }
    if (veh.wall > 1.2) {
      shake = Math.max(shake, Math.min(0.35, veh.wall * 0.06)); thump(0.18, Math.min(0.45, veh.wall * 0.06), fj ? 1800 : 500);
      const sg = veh.u > 0 ? 1 : -1; trackPos(veh.x, veh.u + sg * S.halfW, veh.y, tP);
      for (let k = 0; k < 7; k++) emit(tP.x, tP.y, tP.z, (Math.random() - 0.5) * 2, 1 + Math.random() * 2, (Math.random() - 0.5) * 2, 0.07, 0.5, fj || Math.random() < 0.5 ? GOLD : DUST, 5);
    }
  }
  { const base = vtype === 'racer' ? 0.18 : 0.45, gu = MAT.paint.userData.u.uGrime;
    if (state === 'play') grime = clamp(grime + (veh.mud > 0.3 ? dt * 0.35 : 0) - (veh.water > 0.3 ? dt * 0.6 : 0) - rain * dt * 0.01, base * 0.4, 1); else grime += (base - grime) * Math.min(1, dt * 2);
    gu.value = grime; }
  veh.impact = 0; veh.scrape = 0; veh.wall = 0; veh.mud = 0; veh.water = 0; veh.snow = 0; veh.ice = 0;
  const drive = veh.wh[0], rpm = clamp(Math.abs(drive.om) / (P.maxSpeed / S.R), 0, 1);
  const onG2 = veh.wh[0].on || veh.wh[1].on, gravK = save.track === 'fjord' ? 0.3 : save.track === 'winter' ? (veh.ice > 0.3 ? 0.15 : 0.6) : veh.snow > 0.3 ? 0.4 : 1;
  engineSound(rpm, state === 'play' && (inp.gas || inp.brake) && fuel > 0 ? 1 : 0, state === 'play', onG2 && state === 'play' ? Math.min(1, Math.abs(veh.vx) / 18) * gravK : 0, state === 'play' ? Math.min(1, (veh.skid || 0) / 3 + Math.max(0, Math.abs(veh.wh[0].slip) - 2) * 0.08) : 0);
  updateAmbience(dt, dayF, night, rain, spd, onG);
  musUpdate(dt);
  updateWorldLight(dt);
  updateRain(dt, rain);
  updateAnimals(dt);
  updateSkyFx(dt);
  if (typeof updateAmbient === 'function') updateAmbient(dt, time);
  if (state === 'play') updateGoals();
  updateParticles(dt);
  WIND.value = time;
  const wt = TEX.water || null; if (wt) { wt.offset.x = time * 0.02; wt.offset.y = time * 0.015; }
  fallTex.offset.y = -time * 1.6;
  if (state === 'select') animateSelect(dt, time);
  updateChunks(veh.x, false);
  updateLod();
  updateMtnWorld();
  updateWinWorld(dt, time);
  if (MTNW.flag) MTNW.flag.rotation.y = Math.sin(time * 2.3) * 0.25 + Math.sin(time * 5.1) * 0.08;
}
function updateLod() {
  const Q = QUAL[save.set.q]; if (!Q.veg) return;
  const cx = camera.position.x, cz = camera.position.z;
  for (const [, ch] of chunks) {
    if (!ch.lod) continue;
    const d = Math.max(0, Math.hypot(ch.cx - cx, ch.cz - cz) - 22), near = d < Q.lodD;
    if (ch.lodNear !== near) { ch.lodNear = near; ch.lod.near.forEach(m => m.visible = near); ch.lod.far.forEach(m => m.visible = !near); }
    // Gresset står klart i hele det lastede området; synligheten byttes bare der tuene uansett er krympet bort
    const dm = Math.max(0, Math.hypot(ch.cx - cx, ch.cz - cz) - 40), dx = Math.hypot(ch.cx - cx, ch.cz - cz) + 40;
    const gn = dm < Q.gB + 4, gf = dx > Q.gA - 4, fo = dm < Q.flB + 4;
    if (ch.gN !== gn) { ch.gN = gn; ch.lod.gNear.forEach(m => m.visible = gn); }
    if (ch.gF !== gf) { ch.gF = gf; ch.lod.gFar.forEach(m => m.visible = gf); }
    if (gf) { const kp = dm < Q.gB ? 1 : dm > Q.gC + 90 ? 0 : Q.gK + (1 - Q.gK) * (1 - smooth(Q.gB, Q.gC, dm)), lim = kp + 0.02; for (const m of ch.lod.gFar) { const hs = m.userData.hs; let lo = 0, hi = hs.length; while (lo < hi) { const md = (lo + hi) >> 1; if (hs[md] < lim) lo = md + 1; else hi = md; } m.count = lo; } }
    if (ch.fO !== fo) { ch.fO = fo; ch.lod.flw.forEach(m => m.visible = fo); }
  }
}

// ================= Kvalitet og størrelse =================
function applyQuality() {
  const Q = QUAL[save.set.q];
  if (Q.tex) { $('loadMsg').textContent = t('building'); buildTextures(Q.tex); M_WATER.normalMap = TEX.water; M_SEA.normalMap = TEX.water; }
  else { M_WATER.normalMap = null; M_SEA.normalMap = null; }
  M_WATER.needsUpdate = true; M_SEA.needsUpdate = true;
  if (Q.veg) { initVeg(Q); GRASSU.uFadeA.value = Q.fadeA; GRASSU.uFadeB.value = Q.fadeB; GRASSU.near.value.set(Q.gA, Q.gB, Q.gC, Q.gK); GRASSU.far.value.set(Q.gA, Q.gB, Q.gC, Q.gK); GRASSU.flower.value.set(Q.flA, Q.flB, 0, 0); GRASSU.lupine.value.set(Q.flB + 60, Q.flB + 115, 0, 0); }
  if (Q.wind && !DM.tuft.userData.wind) { addWind(DM.tuft, 0.16, 'tuft'); addWind(DM.leaf, 0.018, 'leaf'); DM.tuft.userData.wind = DM.leaf.userData.wind = true; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? Math.min(1.5, Q.pr) : Q.pr));
  setShadows(save.set.q); setupComposer();
  buildMtnWorld(); clearChunks(); updateChunks(veh.x, true); updateEnv();
  resize();
}
function resize() {
  const W = innerWidth, H = innerHeight;
  renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
  if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(W, H); }
  if (state === 'menu' || state === 'loading') layout = menuLayout();
}
addEventListener('resize', resize);

// ================= Hovedløkke =================
let last = performance.now(), fpsN = 0, fpsT = 0;
let noLoop = false;
function renderNow() { if (composer) composer.render(); else renderer.render(scene, camera); }
function frame(now) {
  requestAnimationFrame(frame);
  if (noLoop) { last = now; return; }
  const rawDt = (now - last) / 1000, dt = Math.min(0.033, Math.max(0.0001, rawDt)); last = now;
  const time = now / 1000;
  // Fps-vakt: går ned ett hakk i grafikk hvis spillet hakker (bare når grafikk står på Auto)
  if (state === 'play' && save.set.qAuto && rawDt > 0 && rawDt < 1) { QG.t += rawDt; QG.n++; if (QG.t > 6) { const fps = QG.n / QG.t; QG.t = 0; QG.n = 0; if (fps < 36 && save.set.q !== 'low' && time > QG.cool) { save.set.q = save.set.q === 'high' ? 'mid' : 'low'; store(); applyQuality(); toast(t('qDown')); QG.cool = time + 20; } } } else { QG.t = 0; QG.n = 0; }
  if (state !== 'paused') {
    const live = state === 'play', sub = 10, st = live ? 'auto' : 0, sIn = live ? (inp.right ? 1 : 0) - (inp.left ? 1 : 0) : 0;
    for (let i = 0; i < sub; i++) C.step(veh, P, dt / sub, live && inp.gas, live && inp.brake, fuel > 0 || !live, st, sIn);
  }
  update(dt, time);
  syncVehicle(time, dt); updateDriver(dt); ghostUpdate(dt); misUpdate(dt); syncBlob();
  updateCamera(dt);
  if (composer) composer.render(); else renderer.render(scene, camera);
  if (save.set.fps) { fpsN++; fpsT += dt; if (fpsT > 0.5) { $('fps').textContent = Math.round(fpsN / fpsT) + ' FPS'; fpsN = 0; fpsT = 0; } }
}

// ================= Oppstart =================
initDeco(); buildFar(); buildMtnWorld(); buildWinWorld();
VIS.car = buildCar2(); VIS.bike = upgradeBike(buildBike()); VIS.racer = buildVintage(); VIS.sled = buildSled(); VIS.tractor = buildTractor(); VIS.monster = buildMonster();
for (const k of VEHS) scene.add(VIS[k].root);
switchVehicle(save.sel);
applyQuality();
applyLang();
applyDriver();
if (save.track === 'mountain') orbitA = Math.PI - 0.95; else if (save.track === 'winter') orbitA = 2.3;
goTitle(true);
resize(); layout = menuLayout();
for (let i = 0; i < 120; i++) C.step(veh, P, 1 / 600, false, false, true, 0);
selectCam(camPos, camLook);
updateWorldLight(0); updateEnv();
requestAnimationFrame(frame);
$('loading').classList.add('hidden');
window.__ready = true;
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { applyPaint(); clearChunks(); updateChunks(veh.x, true); });
window.__game = { get scene() { return scene; }, audio: () => (AU.ctx ? AU.ctx.state + ' ' + (AU.engNode ? 'worklet' : AU.engSrc ? 'buffer' : 'ingen') + ' ' + (AU.engNode ? AU.engNode.parameters.get('rpm').value.toFixed(2) : '') : 'ingen ctx'),
  advance(sec) { const n = Math.round(sec * 60); for (let k = 0; k < n; k++) { const live = state === 'play'; if (state !== 'paused') for (let i = 0; i < 10; i++) C.step(veh, P, 1 / 600, live && inp.gas, live && inp.brake, fuel > 0 || !live, live ? 'auto' : 0, live ? (inp.right ? 1 : 0) - (inp.left ? 1 : 0) : 0); update(1 / 60, performance.now() / 1000 + k / 60); syncVehicle(k / 60); updateDriver(1 / 60); ghostUpdate(1 / 60); misUpdate(1 / 60); syncBlob(); updateCamera(1 / 60); } },
  get state() { return state; }, get veh() { return veh; }, inp, startRun, toMenu, renderer, scene,
  switchVehicle: v => { switchVehicle(v); renderMenu(); }, switchTrack: tr => { switchTrack(tr); renderMenu(); },
  setTime: h => { dayH = h; updateWorldLight(0); updateEnv(); }, setRain: r => { rain = rainTarget = r; C.ENV.wet = r; updateWorldLight(0); }, setMist: v => { mist = mistTarget = v; updateWorldLight(0); }, spawnMoose,
  musRender, dbg: { far, MTNW, clouds, sea, world, FARM, chunks, get ao() { return aoPass; } }, goSelect, leaveSelect, pick: pid => { SEL.pick = pid; renderSelect(); }, get layout() { return layout; }, get cam() { return { cam: camera.position.toArray().map(v => +v.toFixed(2)), look: camLook.toArray().map(v => +v.toFixed(2)), VP: VP.toArray().map(v => +v.toFixed(2)), orbitA, state, root: VIS[vtype].root.position.toArray().map(v => +v.toFixed(2)) }; }, stopLoop: () => { noLoop = true; }, bench: () => { const t = performance.now(); clearChunks(); updateChunks(veh.x, true); return (performance.now() - t) / chunks.size; }, renderOnce: () => { updateLod(); renderNow(); }, setCam: m => { save.set.cam = m; }, dbgCam: a => { dbgCam = a; }, dbgCamW: a => { dbgCam = a; if (a) a.w = true; }, get chunksN() { return chunks.size; },
  setOrbit: (a, p) => { orbitA = a; orbitP = p; orbitIdle = -1e9; }
};

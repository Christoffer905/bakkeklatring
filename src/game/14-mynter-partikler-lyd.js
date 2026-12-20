
// ================= Mynter og drivstoff =================
const itemsG = new THREE.Group(); scene.add(itemsG);
// Lune gullmynter: avrundet kant, forsenket flate med preget stjerne og et mykt gyllent skjær
const coinGeo = (() => {
  const pr = [[0.0, 0.045], [0.235, 0.045], [0.262, 0.06], [0.3, 0.074], [0.338, 0.066], [0.362, 0.04], [0.37, 0.0], [0.362, -0.04], [0.338, -0.066], [0.3, -0.074], [0.262, -0.06], [0.235, -0.045], [0.0, -0.045]];
  const lathe = new THREE.LatheGeometry(pr.map(([a, b]) => new V2(a, b)), 56); lathe.rotateX(Math.PI / 2);
  const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 0.075 : 0.175; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? st.lineTo(x, y) : st.moveTo(x, y); } st.closePath();
  const star = new THREE.ExtrudeGeometry(st, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 4 }); star.translate(0, 0, 0.04);
  const star2 = star.clone(); star2.rotateY(Math.PI);
  const ring = new THREE.TorusGeometry(0.255, 0.009, 6, 56); ring.translate(0, 0, 0.046); const ring2 = ring.clone(); ring2.translate(0, 0, -0.092);
  return merge([lathe, star, star2, ring, ring2]);
})();
const coinM = new THREE.MeshPhysicalMaterial({ color: '#ffc93c', metalness: 0.92, roughness: 0.24, clearcoat: 0.7, clearcoatRoughness: 0.18, emissive: '#9a5d00', emissiveIntensity: 0.28 });
const coinGlow = new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,226,120,0.85)'); g.addColorStop(0.35, 'rgba(255,196,60,0.35)'); g.addColorStop(1, 'rgba(255,180,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55 });
const canTpl = (() => {
  const g = new THREE.Group(), red = new THREE.MeshPhysicalMaterial({ color: '#d62f2f', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }), red2 = std({ color: '#a51f1f', roughness: 0.5 });
  mk(rbox(0.5, 0.64, 0.22, 0.07), red, g);
  mk(merge([at(new THREE.BoxGeometry(0.06, 0.6, 0.02), 0, -0.02, 0.118, 0.62), at(new THREE.BoxGeometry(0.06, 0.6, 0.02), 0, -0.02, 0.118, -0.62), at(new THREE.BoxGeometry(0.06, 0.6, 0.02), 0, -0.02, -0.118, 0.62), at(new THREE.BoxGeometry(0.06, 0.6, 0.02), 0, -0.02, -0.118, -0.62)]), red2, g);
  mk(tubeGeo([[-0.18, 0.3, 0], [-0.12, 0.42, 0], [0.02, 0.42, 0], [0.06, 0.3, 0]], 0.03), red, g);
  mk(at(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 14), 0.17, 0.36, 0, -0.5), MAT.dark, g);
  return g;
})();
let items = [], nextCoinS = 0, nextFuelS = 0, fuelGap = 200;
let jcDone = false;
function resetItems() { jcDone = false; items.forEach(it => itemsG.remove(it.obj)); items = []; nextCoinS = 25; nextFuelS = 130; fuelGap = 200; }
function addCoin(s, u, y, br = 0) {
  const o = new THREE.Group(); mk(coinGeo, coinM, o); const gl = new THREE.Sprite(coinGlow); gl.scale.setScalar(1.25); gl.renderOrder = 3; o.add(gl);
  trackPos(s, u, y, o.position); itemsG.add(o);
  // Mynter lenger ut i løypa er verdt mer (5 → 10 → 25 → 50), og er litt større
  const q = C.track === 'mountain' ? s / C.MT.S_END : C.track === 'winter' ? s / C.WT.S_END : s / C.MEAD.END, value = q < 0.2 ? 5 : q < 0.5 ? 10 : q < 1 ? 25 : 50;
  if (value > 5) o.scale.multiplyScalar(1 + 0.13 * Math.log2(value / 5));
  items.push({ s, u, y, type: 'coin', value, taken: false, t: 0, obj: o, br });
}
// Mynter i en bue over hoppbakken: følger et typisk svev
function jumpCoins() {
  const W = C.WT, v = 21, vx = v * Math.cos(Math.atan(0.18)), lipY = C.prof(W.LIP);
  for (let x = 4; x <= 46; x += 3.5) { const y = lipY - 0.18 * x - 4.9 * x * x / (vx * vx) + 1.4; addCoin(W.LIP + x, 0, y); }
  for (let x = 52; x <= 70; x += 6) { const y = lipY - 0.18 * x - 4.9 * x * x / (24.5 * 24.5) + 1.4; addCoin(W.LIP + x, 0, Math.max(y, C.prof(W.LIP + x) + 1.2)); }
}
// Veiskiller: legger også mynter og kanner på grenveien
function brAt(s) { if (C.track !== 'winter') return null; for (const b of C.WT.BRS) if (s > b.F + 40 && s < b.J - 40 && Math.abs(C.WT.off(b, s)) > 9) return b; return null; }
function brCoins(s, n, u0) { const b = brAt(s); if (!b) return; C.setBranchId(b.id); for (let q = 0; q < n; q++) { const ss = s + q * 1.4, u = clamp(u0 + Math.sin(q * 0.65) * 1.8, -3.2, 3.2); addCoin(ss, u, C.groundAt(ss, u) + 1.0, b.id); } C.setBranchId(0); }
function genItems() {
  const prevBr = C.brId ? C.brId() : 0; if (C.setBranchId) C.setBranchId(0);
  genItems0();
  if (C.setBranchId) C.setBranchId(prevBr);
}
function genItems0() {
  const uL = s => C.track === 'mountain' ? Math.max(1.2, C.MT.RH(s) - 0.6) : 3.6;
  const endS = C.track === 'mountain' ? C.MT.S_END - 15 : C.track === 'winter' ? C.WT.S_END - 15 : C.MEAD.END - 15;
  const noCoin = s => C.track === 'winter' && ((s > C.WT.J0 - 4 && s < C.WT.J1 - 40) || (s > C.WT.BR0 - 3 && s < C.WT.BR1 + 3));
  while (nextCoinS < veh.x + 170 && nextCoinS < endS) {
    const s = nextCoinS; let f = null;
    if (noCoin(s)) { const inJ = s > C.WT.J0 - 10 && s < C.WT.J1; if (inJ && !jcDone) { jumpCoins(); jcDone = true; } if (inJ) for (let ss = C.WT.J0 + 10; ss < C.WT.J1 - 40; ss += 38) brCoins(ss, 7, 0); nextCoinS = inJ ? C.WT.J1 - 30 : s + 12; continue; }
    for (let kk = Math.floor(s / C.SEG); kk <= Math.floor(s / C.SEG) + 1 && !f; kk++) for (const ff of C.featList(kk)) if (!f && ff.s0 >= s && ff.s0 < s + 40) f = ff;
    if (f && f.type === 'crev') {
      // Mynter i en bue over sprekken
      const a = f.s0 - 4, b = f.s0 + f.L + 4, u = clamp(f.type === 'crev' && f.W < 10 ? -f.u : 0, -uL(f.s0), uL(f.s0));
      for (let ss = a; ss <= b; ss += 1.4) { const k = (ss - a) / (b - a); addCoin(ss, u, C.prof(ss) + 1.0 + Math.sin(k * Math.PI) * 1.2); }
      nextCoinS = b + 22;
    } else if (f && f.type === 'ramp') {
      const lip = f.s0 + f.L, yl = C.prof(lip) + f.H;
      for (let q = 0; q < 10; q++) { const ss = f.s0 + 0.6 + q * 1.55, y = ss <= lip ? C.groundAt(ss, f.u) + 0.95 : yl + 0.95 + Math.sin(Math.min(1, (ss - lip) / 12) * Math.PI) * 2.4; addCoin(ss, f.u, y); }
      nextCoinS = lip + 26;
    } else if (f && f.type === 'boulder') {
      const u = clamp(-Math.sign(f.u) * 2.2, -uL(f.s0), uL(f.s0)); for (let ss = f.s0 - 8; ss <= f.s0 + 8; ss += 1.6) addCoin(ss, u, C.groundAt(ss, u) + 1.0); nextCoinS = f.s0 + 30;
    } else if (f && (f.type === 'log' || f.type === 'stone' || f.type === 'snow' || f.type === 'whoops' || f.type === 'mud' || f.type === 'puddle' || f.type === 'creek')) {
      const a = C.featStart(f) - 4, b = C.featEnd(f) + 4, u = clamp(f.u, -uL(f.s0), uL(f.s0));
      for (let ss = a; ss <= b; ss += 1.5) addCoin(ss, u, C.groundAt(ss, u) + (f.type === 'log' || f.type === 'stone' ? 1.0 + 0.6 * Math.exp(-((ss - f.s0) ** 2) / 4) : 1.0));
      nextCoinS = b + 22;
    } else {
      const n = 6 + Math.floor((C.hash(s * 0.37) + 1) * 1.6), u0 = C.hash(s * 0.71 + 3) * 3, wave = C.hash(s * 0.19 + 7) > -0.1;
      for (let q = 0; q < n; q++) { const ss = s + q * 1.4, u = clamp(wave ? u0 + Math.sin(q * 0.65) * 2.2 : u0, -uL(ss), uL(ss)); addCoin(ss, u, C.groundAt(ss, u) + 1.0); }
      brCoins(s, n, -u0 * 0.5);
      nextCoinS += 30 + (C.hash(s * 0.11) + 1) * 15;
    }
  }
  while (nextFuelS < veh.x + 170 && nextFuelS < endS) {
    if (noCoin(nextFuelS)) { nextFuelS += 15; continue; }
    const u = clamp(C.hash(nextFuelS * 0.3 + 1) * 1.5, -uL(nextFuelS), uL(nextFuelS)), y = C.groundAt(nextFuelS, u) + 0.8, o = canTpl.clone();
    trackPos(nextFuelS, u, y, o.position); o.rotation.y = -C.heading(nextFuelS); itemsG.add(o);
    items.push({ s: nextFuelS, u, y, type: 'fuel', taken: false, t: 0, obj: o, br: 0 });
    { const b = brAt(nextFuelS); if (b) { C.setBranchId(b.id); const y2 = C.groundAt(nextFuelS, 0) + 0.8, o2 = canTpl.clone(); trackPos(nextFuelS, 0, y2, o2.position); o2.rotation.y = -C.heading(nextFuelS); itemsG.add(o2); items.push({ s: nextFuelS, u: 0, y: y2, type: 'fuel', taken: false, t: 0, obj: o2, br: b.id }); C.setBranchId(0); } }
    // Lenger mellom kannene jo vanskeligere det blir
    nextFuelS += fuelGap; const fD = C.track === 'winter' ? C.WT.diff(nextFuelS) : C.track === 'meadow' ? C.MEAD.diff(nextFuelS) : 0;
    fuelGap = C.track === 'mountain' ? Math.min(430, fuelGap + 14) : C.track === 'winter' ? (fD > 0 ? Math.min(380 + 900 * fD, fuelGap + 18 + 140 * fD) : Math.min(380, fuelGap + 18)) : fuelGap + 30 + 45 * fD;
  }
  items = items.filter(it => { const keep = it.s > veh.x - 30 && !(it.taken && it.t > 0.5); if (!keep) itemsG.remove(it.obj); return keep; });
}

// ================= Partikler (støv, gjørme, vannsprut, gnister) =================
const PMAX = 360, pIM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), std({ color: '#ffffff', roughness: 0.95 }), PMAX);
pIM.frustumCulled = false; scene.add(pIM);
const PS = Array.from({ length: PMAX }, () => ({ life: 0 }));
let pNext = 0;
for (let i = 0; i < PMAX; i++) { pIM.setColorAt(i, _white); _m4.makeScale(0, 0, 0); pIM.setMatrixAt(i, _m4); }
function emit(x, y, z, vx, vy, vz, size, life, color, grav = 5) {
  const i = pNext, p = PS[i]; pNext = (pNext + 1) % PMAX;
  p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.size = size; p.life = life; p.max = life; p.grav = grav; p.rx = Math.random() * 6; p.ry = Math.random() * 6;
  pIM.setColorAt(i, color); pIM.instanceColor.needsUpdate = true;
}
const DUST = new THREE.Color('#b89463'), GRASSP = new THREE.Color('#6fbf43'), GOLD = new THREE.Color('#ffd34a'), MUDP = new THREE.Color('#4e3826'), SPLASH = new THREE.Color('#d6ecf6'), GRAVEL = new THREE.Color('#9a958c');
function updateParticles(dt) {
  for (let i = 0; i < PMAX; i++) {
    const p = PS[i];
    if (p.life <= 0) { if (p.max) { _m4.makeScale(0, 0, 0); pIM.setMatrixAt(i, _m4); p.max = 0; } continue; }
    p.life -= dt; p.vy -= p.grav * dt; p.vx *= 1 - 1.5 * dt; p.vz *= 1 - 1.5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx += dt * 3;
    const f = p.life / p.max, s = p.size * Math.sin(Math.min(1, (1 - f) * 4) * Math.PI / 2) * Math.min(1, f * 2.2);
    _e.set(p.rx, p.ry, 0, 'XYZ'); _q.setFromEuler(_e); _p.set(p.x, p.y, p.z); _s.set(s, s, s); _m4.compose(_p, _q, _s); pIM.setMatrixAt(i, _m4);
  }
  pIM.instanceMatrix.needsUpdate = true;
}
// Regn: streker rundt kameraet
const RAINMAX = 2600, rainPos = new Float32Array(RAINMAX * 6), rainSeed = new Float32Array(RAINMAX * 3);
for (let i = 0; i < RAINMAX; i++) { rainSeed[i * 3] = (Math.random() - 0.5) * 50; rainSeed[i * 3 + 1] = Math.random() * 28; rainSeed[i * 3 + 2] = (Math.random() - 0.5) * 50; }
const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#b8c6d4', transparent: true, opacity: 0.55, depthWrite: false, fog: true }));
rainLines.frustumCulled = false; rainLines.visible = false; scene.add(rainLines);
function updateRain(dt, amt) {
  const n = Math.floor(QUAL[save.set.q].rain * amt);
  rainLines.visible = n > 10; if (!rainLines.visible) return;
  const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
  for (let i = 0; i < n; i++) {
    let y = rainSeed[i * 3 + 1] - 24 * dt; if (y < 0) y += 28; rainSeed[i * 3 + 1] = y;
    const x = cx + rainSeed[i * 3], z = cz + rainSeed[i * 3 + 2], yy = cy - 12 + y;
    rainPos[i * 6] = x; rainPos[i * 6 + 1] = yy; rainPos[i * 6 + 2] = z; rainPos[i * 6 + 3] = x + 0.08; rainPos[i * 6 + 4] = yy + 0.6; rainPos[i * 6 + 5] = z + 0.04;
  }
  rainGeo.setDrawRange(0, n * 2); rainGeo.attributes.position.needsUpdate = true;
}

// ================= Lyd: motor, natur, vær og effekter =================
const AU = { ctx: null, engKind: null };
function audioInit() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const c = new AC(); AU.ctx = c;
  AU.master = c.createGain(); AU.master.connect(c.destination);
  AU.eng = c.createGain(); AU.eng.connect(AU.master);
  AU.nat = c.createGain(); AU.nat.connect(AU.master);
  AU.sfx = c.createGain(); AU.sfx.connect(AU.master);
  applyVolume();
  const len = c.sampleRate * 3, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  AU.noise = buf;
  const loop = (filters, gain) => {
    const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = Math.random() * 2; let node = s;
    for (const [type, f, q] of filters) { const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q || 0.7; node.connect(fl); node = fl; }
    const g = c.createGain(); g.gain.value = 0; node.connect(g); s.start(0, Math.random() * 2); return g;
  };
  AU.roll = loop([['bandpass', 380, 0.8]], 0); AU.roll.connect(AU.eng);
  AU.wind = loop([['lowpass', 420, 0.6]], 0); AU.wind.connect(AU.nat);
  AU.rain = loop([['highpass', 1400, 0.5], ['lowpass', 7500, 0.5]], 0); AU.rain.connect(AU.nat);
  AU.water = loop([['bandpass', 1100, 0.6]], 0); AU.water.connect(AU.nat);
  // Sirisser om natta
  const cr = c.createOscillator(), crAm = c.createOscillator(), crAmG = c.createGain(), crG = c.createGain();
  cr.frequency.value = 4400; crAm.type = 'square'; crAm.frequency.value = 28; crAmG.gain.value = 0.5; crG.gain.value = 0;
  const crV = c.createGain(); crV.gain.value = 0.5; crAm.connect(crAmG); crAmG.connect(crV.gain); cr.connect(crV); crV.connect(crG); crG.connect(AU.nat); cr.start(); crAm.start();
  AU.crick = crG;
  setEngine(vtype);
  musStart();
}
function applyVolume() {
  if (!AU.master) return;
  AU.master.gain.value = save.set.sound ? save.set.vol * 0.8 : 0;
  AU.eng.gain.value = save.set.evol; AU.nat.gain.value = save.set.nvol; musVolume();
}
// Motorlyden lages som en løkke av tenningsstøt, slik at den høres ut som en ekte motor
function engineBuffer(kind) {
  const c = AU.ctx, sr = c.sampleRate, pulses = kind === 'bike' ? 44 : kind === 'racer' ? 36 : 28;
  const per = Math.round(sr / pulses), n = per * pulses, b = c.createBuffer(1, n, sr), d = b.getChannelData(0);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const f1 = kind === 'bike' ? 190 : kind === 'racer' ? 140 : 88, dec = kind === 'bike' ? 62 : kind === 'racer' ? 48 : 40;
  let lp = 0, peak = 0;
  for (let p = 0; p < pulses; p++) {
    const amp = 0.72 + rnd() * (kind === 'bike' ? 0.5 : 0.28), off = p * per;
    for (let i = 0; i < per; i++) {
      const tt = i / sr, env = Math.exp(-tt * dec);
      const x = (Math.sin(2 * Math.PI * f1 * tt) * 0.85 + Math.sin(2 * Math.PI * f1 * 2.01 * tt) * 0.22 + (rnd() * 2 - 1) * 0.42) * env * amp;
      lp += (x - lp) * 0.3; d[off + i] = lp; if (Math.abs(lp) > peak) peak = Math.abs(lp);
    }
  }
  for (let i = 0; i < n; i++) d[i] *= 0.9 / peak;
  return b;
}
// ---- Motorsyntese i sanntid (AudioWorklet): tenningsstøt i riktig turtall, gjennom eksos- og innsugsresonanser ----
const ENGINE_WORKLET = `
const KINDS = {
  car:   { cyl: 4, idle: 750,  max: 4300,  dec: 0.0065, knock: 0.34, f1: 140, q1: 2.4, f2: 620,  q2: 1.6, g1: 1.0, g2: 0.45, lp0: 700,  lp1: 2000, jit: 0.08, vol: 1.0 },
  bike:  { cyl: 1, idle: 1500, max: 11000, dec: 0.0042, knock: 0.22, f1: 360, q1: 3.2, f2: 1350, q2: 2.2, g1: 1.0, g2: 0.7,  lp0: 1200, lp1: 3800, jit: 0.14, vol: 3.0 },
  racer: { cyl: 4, idle: 620,  max: 3500,  dec: 0.009,  knock: 0.18, f1: 105, q1: 2.0, f2: 430,  q2: 1.3, g1: 1.0, g2: 0.35, lp0: 650,  lp1: 1700, jit: 0.2,  vol: 1.1 },
  sled:  { cyl: 3, idle: 1900, max: 8500,  dec: 0.0045, knock: 0.26, f1: 300, q1: 3.0, f2: 1150, q2: 2.0, g1: 1.0, g2: 0.65, lp0: 1100, lp1: 4200, jit: 0.12, vol: 2.4 },
  tractor: { cyl: 3, idle: 550, max: 2300, dec: 0.012, knock: 0.5, f1: 85, q1: 2.2, f2: 380, q2: 1.4, g1: 1.0, g2: 0.5, lp0: 500, lp1: 1500, jit: 0.1, vol: 1.2 },
  monster: { cyl: 8, idle: 700, max: 5600, dec: 0.008, knock: 0.3, f1: 95, q1: 2.2, f2: 420, q2: 1.4, g1: 1.0, g2: 0.4, lp0: 600, lp1: 2200, jit: 0.1, vol: 1.15 }
};
function bq(f, q, sr) { const w = 2 * Math.PI * f / sr, al = Math.sin(w) / (2 * q), a0 = 1 + al; return [al / a0, 0, -al / a0, -2 * Math.cos(w) / a0, (1 - al) / a0]; }
class EngineProc extends AudioWorkletProcessor {
  static get parameterDescriptors() { return [{ name: 'rpm', defaultValue: 0 }, { name: 'thr', defaultValue: 0 }, { name: 'grav', defaultValue: 0 }, { name: 'skid', defaultValue: 0 }]; }
  constructor(o) { super(); this.K = KINDS[o.processorOptions.kind] || KINDS.car; this.ph = 0; this.env = 0; this.amp = 0; this.ci = 0; this.s = 12345; this.z1 = [0, 0]; this.z2 = [0, 0]; this.lp = 0; this.lp2 = 0; this.ge = 0; this.ga = 0; this.gz = [0, 0]; this.sk = 0; this.imb = []; for (let i = 0; i < this.K.cyl; i++) this.imb.push(0.85 + 0.3 * this.r()); this.c1 = bq(this.K.f1, this.K.q1, sampleRate); this.c2 = bq(this.K.f2, this.K.q2, sampleRate); this.cg = bq(2600, 1.1, sampleRate); }
  r() { this.s = (this.s * 16807) % 2147483647; return this.s / 2147483647; }
  run(c, z, x) { const y = c[0] * x + z[0]; z[0] = c[1] * x - c[3] * y + z[1]; z[1] = c[2] * x - c[4] * y; return y; }
  process(_, outs, P) {
    const out = outs[0][0], K = this.K, n = out.length, rpmN = P.rpm[0], thr = P.thr[0], grav = P.grav[0], skid = P.skid[0];
    const rpm = K.idle + (K.max - K.idle) * Math.min(1.15, rpmN), fire = rpm / 60 * K.cyl / 2, dec = Math.exp(-1 / (K.dec * sampleRate * (1.2 - 0.4 * rpmN)));
    const lpA = 1 - Math.exp(-2 * Math.PI * (K.lp0 + (K.lp1 - K.lp0) * (0.35 * rpmN + 0.65 * thr)) / sampleRate), load = 0.55 + 0.45 * thr;
    for (let i = 0; i < n; i++) {
      this.ph += fire * (1 + (this.r() - 0.5) * K.jit * 0.2) / sampleRate;
      if (this.ph >= 1) { this.ph -= 1; this.ci = (this.ci + 1) % K.cyl; this.amp = this.imb[this.ci] * (0.8 + 0.4 * this.r()) * load; this.env = 1; }
      const e = this.env; this.env *= dec;
      const x = e * this.amp * (1 - 2 * e) + (this.r() * 2 - 1) * e * this.amp * K.knock * (0.35 + 0.5 * thr);
      let y = this.run(this.c1, this.z1, x) * K.g1 + this.run(this.c2, this.z2, x) * K.g2 + x * 0.25;
      this.lp += (y - this.lp) * lpA; this.lp2 += (this.lp - this.lp2) * lpA;
      // Grus under hjulene: tilfeldige små knas, flere jo fortere det går
      if (this.r() < grav * 900 / sampleRate) { this.ge = 1; this.ga = 0.3 + 0.7 * this.r(); }
      const g = this.run(this.cg, this.gz, (this.r() * 2 - 1) * this.ge * this.ga); this.ge *= 0.993;
      // Skrens: susing når dekkene sklir sideveis
      this.sk += ((this.r() * 2 - 1) - this.sk) * 0.35;
      out[i] = Math.tanh(this.lp2 * 1.6 * K.vol) * 0.62 + g * 0.5 * Math.min(1, grav * 1.5) + this.sk * skid * 0.18;
    }
    return true;
  }
}
registerProcessor('engine-proc', EngineProc);
`;
function setEngine(kind) {
  if (!AU.ctx || AU.engKind === kind) return;
  const c = AU.ctx;
  if (c.audioWorklet && !AU.wlFail) {
    AU.engKind = kind;
    if (!AU.wlReady) AU.wlReady = c.audioWorklet.addModule(URL.createObjectURL(new Blob([ENGINE_WORKLET], { type: 'application/javascript' })));
    AU.wlReady.then(() => {
      if (AU.engKind !== kind) return;
      if (AU.engNode) { AU.engNode.disconnect(); AU.engNode = null; }
      if (AU.engSrc) { try { AU.engSrc.stop(); } catch (e) {} AU.engSrc.disconnect(); AU.engSrc = null; }
      if (!AU.engG) { AU.engG = c.createGain(); AU.engG.gain.value = 0; AU.engG.connect(AU.eng); }
      AU.engNode = new AudioWorkletNode(c, 'engine-proc', { processorOptions: { kind }, outputChannelCount: [1] }); AU.engNode.connect(AU.engG);
    }).catch(() => { AU.wlFail = true; AU.engKind = null; setEngine(kind); });
    return;
  }
  setEngineOld(kind);
}
function setEngineOld(kind) {
  if (!AU.ctx || AU.engKind === kind) return;
  const c = AU.ctx;
  if (AU.engSrc) { try { AU.engSrc.stop(); } catch (e) {} AU.engSrc.disconnect(); }
  AU.bufs = AU.bufs || {}; if (!AU.bufs[kind]) AU.bufs[kind] = engineBuffer(kind);
  const s = c.createBufferSource(); s.buffer = AU.bufs[kind]; s.loop = true;
  if (!AU.engF) { AU.engF = c.createBiquadFilter(); AU.engF.type = 'lowpass'; AU.engF.Q.value = 0.8; AU.engG = c.createGain(); AU.engG.gain.value = 0; AU.engF.connect(AU.engG); AU.engG.connect(AU.eng); }
  s.connect(AU.engF); s.start(); AU.engSrc = s; AU.engKind = kind;
}
// Startmotor: noen tunge omdreininger før motoren tar
function engineStart() {
  if (!AU.ctx || !save.set.sound) return; const k = vtype, n = k === 'bike' ? 2 : 3, gap = k === 'bike' ? 0.1 : 0.16;
  for (let i = 0; i < n; i++) { noiseHit(0.13, 0.22, 'lowpass', k === 'bike' ? 520 : 260, AU.eng, i * gap); noiseHit(0.06, 0.05, 'bandpass', 1800, AU.eng, i * gap + 0.02); }
  AU.startT = AU.ctx.currentTime + n * gap + 0.05; AU.lastThr = 0;
}
// Smell i eksosen når man slipper gassen på høyt turtall
function backfire() {
  const k = vtype, n = 1 + ((Math.random() * (k === 'racer' ? 3 : 2)) | 0);
  for (let i = 0; i < n; i++) { const d = 0.05 + i * (0.07 + Math.random() * 0.06); noiseHit(0.05, k === 'bike' ? 0.1 : 0.16, 'bandpass', k === 'racer' ? 380 : k === 'bike' ? 900 : 520, AU.eng, d); }
}
function engineSound(rpm, thr, on, grav = 0, skid = 0) {
  if (AU.engNode) {
    const tt = AU.ctx.currentTime, pr = AU.engNode.parameters;
    if (AU.startT && tt < AU.startT) on = false;
    if (on && AU.lastThr > 0.5 && thr < 0.5 && rpm > 0.55 && Math.random() < (vtype === 'car' ? 0.35 : 0.7)) backfire();
    AU.lastThr = thr;
    pr.get('rpm').setTargetAtTime(rpm, tt, 0.05); pr.get('thr').setTargetAtTime(thr, tt, 0.04); pr.get('grav').setTargetAtTime(grav, tt, 0.08); pr.get('skid').setTargetAtTime(skid, tt, 0.06);
    AU.engG.gain.setTargetAtTime(on ? 0.34 : 0, tt, 0.12); return;
  }
  if (!AU.engSrc) return; const tt = AU.ctx.currentTime, k = vtype;
  const base = k === 'bike' ? 0.85 : k === 'racer' ? 0.75 : 0.7, range = k === 'bike' ? 2.6 : k === 'racer' ? 2.5 : 2.1;
  AU.engSrc.playbackRate.setTargetAtTime(base + rpm * range + thr * 0.12, tt, 0.06);
  AU.engF.frequency.setTargetAtTime(500 + rpm * 2200 + thr * 1400, tt, 0.08);
  AU.engG.gain.setTargetAtTime(on ? 0.16 + thr * 0.2 + rpm * 0.08 : 0, tt, 0.12);
}
function pan(node, p) { if (!AU.ctx.createStereoPanner) return node; const sp = AU.ctx.createStereoPanner(); sp.pan.value = p; node.connect(sp); return sp; }
function tone(freq, t0, dur, vol, type = 'sine', glide = 0, out = AU.sfx, p = 0) {
  const c = AU.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type;
  o.frequency.setValueAtTime(freq, t0); if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq * glide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.02, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); pan(g, p).connect(out); o.start(t0); o.stop(t0 + dur + 0.03);
}
function blip(freqs, dur = 0.12, type = 'sine', vol = 0.22) { if (!AU.ctx || !save.set.sound) return; const t0 = AU.ctx.currentTime; freqs.forEach((f, i) => tone(f, t0 + i * dur * 0.6, dur, vol, type)); }
function noiseHit(dur, vol, type, freq, out = AU.sfx, delay = 0) {
  if (!AU.ctx || !save.set.sound) return; const c = AU.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t0 = c.currentTime + delay;
  s.buffer = AU.noise; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(out); s.start(t0, Math.random() * 2); s.stop(t0 + dur + 0.05);
}
const thump = (dur = 0.35, vol = 0.5, cut = 700) => { if (vol >= 0.45) buzz(Math.round(60 + dur * 120)); return noiseHit(dur, vol, 'lowpass', cut); };
function bird() {
  const c = AU.ctx, t0 = c.currentTime + Math.random() * 0.2, p = Math.random() * 1.6 - 0.8, kind = Math.random(), v = 0.05 + Math.random() * 0.05;
  if (kind < 0.45) { const n = 4 + ((Math.random() * 6) | 0), f = 2800 + Math.random() * 1600; for (let i = 0; i < n; i++) tone(f * (1 + (Math.random() - 0.5) * 0.08), t0 + i * 0.075, 0.06, v, 'sine', 0.85, AU.nat, p); }
  else if (kind < 0.85) { const n = 2 + ((Math.random() * 3) | 0); let tt = t0; for (let i = 0; i < n; i++) { const f = 1700 + Math.random() * 1200, d = 0.12 + Math.random() * 0.2; tone(f, tt, d, v, 'sine', Math.random() < 0.5 ? 1.35 : 0.72, AU.nat, p); tt += d + 0.05; } }
  else { tone(2200, t0, 0.25, v * 0.8, 'triangle', 1.6, AU.nat, p); tone(3600, t0 + 0.28, 0.1, v * 0.8, 'triangle', 0.7, AU.nat, p); }
}
function cuckoo() { const c = AU.ctx, t0 = c.currentTime, p = Math.random() * 1.4 - 0.7; for (let i = 0; i < 2; i++) { tone(700, t0 + i * 0.9, 0.3, 0.07, 'sine', 0.99, AU.nat, p); tone(575, t0 + i * 0.9 + 0.34, 0.42, 0.07, 'sine', 0.98, AU.nat, p); } }
// Kirkeklokker: uharmoniske deltoner som klinger lenge ut
function bell(f, vol, p, delay = 0) {
  const c = AU.ctx, t0 = c.currentTime + delay;
  for (const [m, a, d] of [[0.5, 0.5, 4.5], [1, 1, 3.2], [1.19, 0.45, 2.4], [1.5, 0.35, 2.2], [2.0, 0.5, 1.8], [2.51, 0.22, 1.2], [2.99, 0.18, 1.0], [4.07, 0.1, 0.7]]) {
    const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol * a, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g); pan(g, p).connect(AU.nat); o.start(t0); o.stop(t0 + d + 0.05);
  }
}
let bellT = 0, bellN = 0, crowdG = null;
function winterAmbience(dt, tt, tag) {
  // Julen ringes inn fra kirka i bygda
  const dC = Math.abs(veh.x - 122), vC = 0.07 * smooth(260, 30, dC);
  if (vC > 0.003) { bellT -= dt; if (bellT <= 0) { bellN++; bellT = 1.35; bell(bellN % 2 ? 392 : 311, vC, -0.5); } }
  // Publikummet i hoppbakken surrer
  if (!crowdG) { crowdG = AU.ctx.createGain(); crowdG.gain.value = 0; const s = AU.ctx.createBufferSource(), f = AU.ctx.createBiquadFilter(); s.buffer = AU.noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = 600; f.Q.value = 0.8; s.connect(f); f.connect(crowdG); crowdG.connect(AU.nat); s.start(0, Math.random() * 2); }
  const dJ = Math.abs(veh.x - (C.WT.LIP + 110)); crowdG.gain.setTargetAtTime(0.05 * smooth(180, 20, dJ) * (0.8 + 0.2 * Math.sin(tt * 1.3)), tt, 0.4);
  // Knitring fra fakler og bål
  const nearFire = Math.abs(veh.x - (C.WT.LODGE_END - 40)) < 90 || Math.abs(veh.x - 1375) < 60;
  if (nearFire && Math.random() < dt * 9) noiseHit(0.02 + Math.random() * 0.03, 0.02 + Math.random() * 0.03, 'highpass', 1800 + Math.random() * 2500, AU.nat);
  if (night > 0.5 && (tag === 'forest' || tag === 'birch') && Math.random() < dt / 25) owl();
  if (dayF > 0.2 && (tag === 'forest' || tag === 'jumpup') && Math.random() < dt / 30) raven();
}
// Ravn i høyfjellet og sauer på beite
function raven() { const c = AU.ctx, t0 = c.currentTime, p = Math.random() * 1.6 - 0.8, n = 2 + ((Math.random() * 2) | 0); for (let i = 0; i < n; i++) { tone(520 + Math.random() * 60, t0 + i * 0.42, 0.22, 0.05, 'sawtooth', 0.82, AU.nat, p); noiseHit(0.18, 0.02, 'bandpass', 900, AU.nat, i * 0.42); } }
function sheep() { const c = AU.ctx, t0 = c.currentTime, p = Math.random() * 1.6 - 0.8, f = 300 + Math.random() * 120, o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), g = c.createGain(), fl = c.createBiquadFilter();
  o.type = 'sawtooth'; o.frequency.value = f; lfo.frequency.value = 7 + Math.random() * 3; lg.gain.value = f * 0.05; lfo.connect(lg); lg.connect(o.frequency); fl.type = 'bandpass'; fl.frequency.value = 1100; fl.Q.value = 1.4;
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.03, t0 + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.75); o.connect(fl); fl.connect(g); pan(g, p).connect(AU.nat); o.start(t0); lfo.start(t0); o.stop(t0 + 0.8); lfo.stop(t0 + 0.8); }
function owl() { const c = AU.ctx, t0 = c.currentTime, p = Math.random() * 1.4 - 0.7; tone(390, t0, 0.5, 0.08, 'sine', 0.92, AU.nat, p); tone(380, t0 + 0.75, 0.25, 0.06, 'sine', 0.95, AU.nat, p); tone(390, t0 + 1.05, 0.7, 0.08, 'sine', 0.9, AU.nat, p); }
function mooseCall() { if (!AU.ctx) return; const t0 = AU.ctx.currentTime; tone(115, t0, 0.9, 0.18, 'sawtooth', 0.7, AU.sfx); noiseHit(0.6, 0.06, 'bandpass', 300); }
function thunder() { if (!AU.ctx) return; const d = 0.4 + Math.random() * 1.5; noiseHit(2.8, 0.5, 'lowpass', 160, AU.nat, d); noiseHit(1.2, 0.25, 'lowpass', 420, AU.nat, d); }
let natT = 0; const _au = new THREE.Vector3();
function updateAmbience(dt, dayF, night, rainAmt, speed, onG) {
  if (!AU.ctx) return; const tt = AU.ctx.currentTime;
  AU.rain.gain.setTargetAtTime(rainAmt * 0.16, tt, 0.5);
  AU.crick.gain.setTargetAtTime(night * (1 - rainAmt) * 0.012, tt, 1);
  const fj = save.track === 'fjord', mt = save.track === 'mountain', alt = mt ? smooth(300, 1400, C.prof(veh.x)) : 0;
  const wi = save.track === 'winter', wtag = wi ? C.WT.tagAt(veh.x) : '', gust = wi && (wtag === 'storm' || wtag === 'ridge') ? 0.11 + 0.05 * Math.sin(tt * 0.9) * Math.sin(tt * 0.31) : wi && (wtag === 'vidde' || wtag === 'drift' || wtag === 'glacier') ? 0.06 + 0.03 * Math.sin(tt * 0.7) * Math.sin(tt * 0.23) : wi && wtag === 'lake' ? 0.02 : 0;
  AU.wind.gain.setTargetAtTime(0.025 + speed * 0.0018 + rainAmt * 0.05 + alt * 0.07 + gust, tt, 0.6);
  AU.roll.gain.setTargetAtTime(onG && state === 'play' ? Math.min(fj ? 0.05 : 0.09, speed * (fj ? 0.003 : 0.006)) : 0, tt, 0.1);
  let water = 0; if (fj) water = 0.012; for (const [, ch] of chunks) { const f = ch.grp.userData.fall; if (f) water = Math.max(water, 0.12 * smooth(80, 10, Math.abs(f.s - veh.x))); }
  if (!fj) for (let kk = Math.floor(veh.x / C.SEG) - 1; kk <= Math.floor(veh.x / C.SEG) + 1; kk++) { const f = C.featAt(kk); if (f && f.type === 'creek') water = Math.max(water, 0.08 * smooth(60, 5, Math.abs(f.s0 - veh.x))); }
  // Bekken og vannet på fjellet: høres når man er i nærheten
  if (mt && C.MT.G.SP) { trackPos(veh.x, veh.u, 0, _au); let dm = 1e9; const SPs = C.MT.G.SP; for (let q = 0; q < SPs.length; q += 2) { const dx = SPs[q].x - _au.x, dz = SPs[q].z - _au.z, d = dx * dx + dz * dz; if (d < dm) dm = d; } water = Math.max(water, 0.11 * smooth(90, 8, Math.sqrt(dm))); const L = C.MT.G.LAKE[0]; if (L) water = Math.max(water, 0.03 * smooth(L.r + 120, L.r, Math.hypot(L.x - _au.x, L.z - _au.z))); }
  AU.water.gain.setTargetAtTime(water, tt, 0.5);
  if (!save.set.sound || save.set.nvol <= 0) return;
  natT += dt;
  const h = dayH, dawn = smooth(4.3, 5.5, h) * (1 - smooth(9, 11, h)), dusk = smooth(17, 18.5, h) * (1 - smooth(20.5, 21.5, h));
  const birdRate = (0.25 * dayF + 1.1 * dawn + 0.5 * dusk) * (1 - rainAmt * 0.9) * (1 - alt * 0.85) * (wi ? 0.12 : 1);
  if (wi) winterAmbience(dt, tt, wtag);
  if (mt && alt > 0.35 && dayF > 0.3 && Math.random() < dt / 40) raven();
  if (mt && alt > 0.08 && alt < 0.6 && dayF > 0.3 && Math.random() < dt / 35) sheep();
  if (Math.random() < birdRate * dt) bird();
  if (!wi && h > 5 && h < 10.5 && Math.random() < dt / 55 * (1 - rainAmt)) cuckoo();
  if (night > 0.6 && Math.random() < dt / 30) owl();
}

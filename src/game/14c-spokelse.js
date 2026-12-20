// ================= Spøkelsesbil: kjør mot din egen eller de andres beste tur =================
// Turen tas opp ti ganger i sekundet og lagres per spiller, bane og kjøretøy.
const GH = { rec: [], recT: 0, play: null, obj: null, tag: null, mat: null, kind: '' };
const GDT = 0.1, gKey = (pid, tr, vt) => `bk-ghost-${pid}-${tr}-${vt}`;
function ghEncode(rec) {
  const n = rec.length / 6, a = new Int16Array(n * 6), last = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) { const q = Math.round(rec[i * 6 + k] * (k < 3 ? 100 : k === 5 ? 1 : 1000)); a[i * 6 + k] = clamp(q - last[k], -32767, 32767); last[k] += a[i * 6 + k]; }
  let bin = ''; const u8 = new Uint8Array(a.buffer); for (let i = 0; i < u8.length; i += 32768) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
  return btoa(bin);
}
function ghDecode(str) {
  const bin = atob(str), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const a = new Int16Array(u8.buffer), n = a.length / 6, out = new Float32Array(n * 6), acc = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) { acc[k] += a[i * 6 + k]; out[i * 6 + k] = acc[k] / (k < 3 ? 100 : k === 5 ? 1 : 1000); }
  return out;
}
function ghLoad(pid, tr, vt) { try { const j = JSON.parse(localStorage.getItem(gKey(pid, tr, vt))); return j && j.d ? j : null; } catch (e) { return null; } }
// Er tur a bedre enn tur b? Fullført og raskest vinner, ellers lengst
const ghBetter = (a, b) => !b || (a.fin && (!b.fin || a.t < b.t)) || (!a.fin && !b.fin && a.d > b.d);
function ghostStart() {
  GH.rec = []; GH.recT = 0; GH.play = null; if (GH.obj) GH.obj.visible = false; if (GH.tag) GH.tag.visible = false;
  const mode = save.set.ghost || 'mine'; if (mode === 'off') return;
  let best = null, who = PLAYER;
  for (const pid of mode === 'all' ? PIDS : [PLAYER]) { const g = ghLoad(pid, save.track, vtype); if (g && ghBetter(g, best)) { best = g; who = pid; } }
  if (!best) return;
  try { GH.play = { data: ghDecode(best.p), meta: best, who }; } catch (e) { GH.play = null; return; }
  ghostModel(); ghostTag(`${PLAYERS[who].name} · ${best.fin ? fmtRunT(best.t) : best.d + ' m'}`);
}
const fmtRunT = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// Gjennomsiktig kopi av kjøretøyet
function ghostModel() {
  if (GH.obj) scene.remove(GH.obj);
  if (!GH.mat) GH.mat = new THREE.MeshBasicMaterial({ color: '#9fd8ff', transparent: true, opacity: 0.28, depthWrite: false, fog: true });
  const src = VIS[vtype].root, o = src.clone(true), V = VIS[vtype], spins = new Set((V.wheels ? V.wheels.flat() : [V.fw, V.rw]).map(w => w.spin)), A = [], B = [];
  src.traverse(m => A.push(m)); o.traverse(m => B.push(m)); GH.spins = []; A.forEach((m, i) => { if (spins.has(m) && B[i]) GH.spins.push({ m: B[i], far: !!(V.wheels && V.wheels.flat().find(w => w.spin === m && w.far)) }); });
  o.traverse(m => { if (m.isMesh) { m.material = GH.mat; m.castShadow = false; m.receiveShadow = false; } if (m.isLight) m.visible = false; });
  o.visible = true; o.renderOrder = 6; scene.add(o); GH.obj = o; GH.kind = vtype;
}
function ghostTag(text) {
  if (!GH.tag) { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; GH.tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, fog: false, sizeAttenuation: false })); GH.tag.scale.set(0.2, 0.0375, 1); GH.tag.renderOrder = 7; GH.tag.userData.cv = cv; scene.add(GH.tag); }
  const cv = GH.tag.userData.cv, x = cv.getContext('2d'); x.clearRect(0, 0, 512, 96);
  x.fillStyle = 'rgba(16,30,56,0.72)'; x.beginPath(); if (x.roundRect) x.roundRect(8, 10, 496, 76, 38); else x.rect(8, 10, 496, 76); x.fill();
  x.fillStyle = '#bfe6ff'; x.font = "44px 'Lilita One','Arial Black',sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('👻 ' + text, 256, 50);
  GH.tag.material.map.needsUpdate = true; GH.tag.visible = true;
}
const _gv = new V3();
function ghostUpdate(dt) {
  if (state === 'play') {
    // Opptak
    GH.recT += dt;
    while (GH.recT >= GDT) { GH.recT -= GDT; GH.rec.push(veh.x, veh.u, veh.y, veh.a, veh.psi, C.brId ? C.brId() : 0); }
  }
  const G = GH.play, show = G && GH.obj && (state === 'play' || state === 'crashed' || state === 'paused');
  if (GH.obj) GH.obj.visible = !!show; if (GH.tag) GH.tag.visible = !!show;
  if (!show) return;
  const d = G.data, n = d.length / 6, f = Math.min(n - 1.001, playT / GDT), i = Math.floor(f), k = f - i, at = (j) => d[i * 6 + j] + (d[(i + 1) * 6 + j] - d[i * 6 + j]) * k;
  const x = at(0), u = at(1), y = at(2), a = at(3), psi = at(4), br = d[i * 6 + 5];
  const prev = C.brId ? C.brId() : 0; if (C.setBranchId) C.setBranchId(br);
  trackPos(x, u, y, GH.obj.position); GH.obj.rotation.set(0, -(C.heading(x) + psi), a, 'YZX');
  if (C.setBranchId) C.setBranchId(prev);
  GH.tag.position.copy(GH.obj.position); GH.tag.position.y += vtype === 'bike' ? 2.4 : vtype === 'monster' ? 3.4 : vtype === 'tractor' ? 3.2 : 2.9;
  // Hjulene på spøkelset snurrer med farten
  const sp = (at(0) - d[Math.max(0, i - 1) * 6]) / GDT;
  for (const s of GH.spins || []) s.m.rotation.z += (s.far ? 1 : -1) * sp * dt / 0.45;
  const near = Math.abs(x - veh.x) < 4 && Math.abs(u - veh.u) < 2.5; GH.mat.opacity = near ? 0.14 : 0.28;
}
// Lagres når turen er over, hvis den er bedre enn den forrige
function ghostSave(finished) {
  if (GH.rec.length < 60) return;
  const meta = { d: distNow(), t: +playT.toFixed(2), fin: !!finished, p: '' }, old = ghLoad(PLAYER, save.track, vtype);
  if (!ghBetter(meta, old)) return;
  meta.p = ghEncode(GH.rec);
  try { localStorage.setItem(gKey(PLAYER, save.track, vtype), JSON.stringify(meta)); } catch (e) {}
}

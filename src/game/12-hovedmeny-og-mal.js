// ================= Hovedmeny (tittelskjerm) og mål underveis =================
function goTitle(first) {
  state = 'title'; resetInp();
  veh = C.newVehicle(vtype, C.STARTX); P = C.params(vtype, save.veh[vtype].lv); resetItems();
  SEL.g.visible = false; for (const k of VEHS) VIS[k].root.visible = k === vtype;
  show('menu', false); show('hud', false); show('over', false); show('pause', false); show('pselect', false); show('title', true);
  renderTitle(); if (first) titleCam(camPos, camLook, 0);
  setTimeout(() => { const b = $('tPlay'); if (b) b.focus(); }, 50);
}
function renderTitle() {
  $('tCoins').textContent = save.coins; $('tTrackName').textContent = t(save.track); $('tVehName').textContent = t(vtype); $('tWhoName').textContent = PLAYERS[PLAYER].name;
  $('tBest').textContent = `${t('best')}: ${save.veh[vtype].best[save.track]} m`;
}
let titleT = 0;
function titleCam(out, look, dt) {
  titleT += dt;
  const side = -1, port = camera.aspect < 0.9;
  const s0 = C.STARTX - (port ? 11 : 8.5) + Math.sin(titleT * 0.05) * 1.5, u0 = side * ((port ? 2.6 : 5.2) + Math.sin(titleT * 0.037) * 0.8);
  trackPos(s0, u0, terrainY(s0, u0) + (port ? 2.4 : 1.9) + Math.sin(titleT * 0.06) * 0.2, out);
  const s1 = C.STARTX + (port ? 8 : 16);
  trackPos(s1, side * (port ? -0.3 : -2.2), C.prof(s1) + (port ? 1.2 : 2.1), look);
}
$('tPlay').addEventListener('click', () => { audioInit(); startRun(); });
$('tTrack').addEventListener('click', () => { audioInit(); tick(); tab = 'track'; toMenu(); });
$('tVeh').addEventListener('click', () => { audioInit(); tick(); tab = 'veh'; toMenu(); });
$('tWho').addEventListener('click', () => { audioInit(); tick(); show('title', false); goSelect(); });
$('tSet').addEventListener('click', () => { audioInit(); tick(); openSettings('title'); });
$('bBack').addEventListener('click', () => { tick(); goTitle(); });
$('pMain').addEventListener('click', () => { tick(); goTitle(); });
$('oMain').addEventListener('click', () => { tick(); goTitle(); });
// ---- Mål: x / 400, x / 1200 … i stedet for avstandsportaler ----
const GOALS = { meadow: [400, 1200, 2500, 4000, 6000, 8500, 11000, 14000, 18000, 23000, 30000, 40000, 50000] };
const GL = { i: 0, list: [] };
function goalList() {
  if (save.track === 'winter') return [1000, 2000, Math.round(C.WT.LODGE_END - C.STARTX), 5000, 6000, Math.round(C.WT.S_END - C.STARTX)];
  if (save.track === 'mountain') { const S = Math.round(C.MT.S_END - C.STARTX); return [Math.round(S * 0.25), Math.round(S * 0.5), Math.round(S * 0.75), S]; }
  return [400, 1200, 2500, 4000, 5200, Math.round(C.MEAD.END - C.STARTX)];
}
function resetGoals() { GL.list = goalList(); GL.i = 0; setGoalText(); }
function setGoalText() { const g = GL.list[GL.i], mt = save.track === 'mountain' || save.track === 'winter'; $('hGoal').textContent = g ? ` / ${mt ? GL.list[GL.list.length - 1] : g} m` : ' m'; }
function updateGoals() {
  const g = GL.list[GL.i]; if (!g) return;
  const d = distNow();
  if (d >= g) {
    const mt = save.track === 'mountain', last = GL.i === GL.list.length - 1;
    GL.i++;
    if (last) return;
    const bonus = Math.round(g / (mt ? 8 : 10) / 5) * 5; runCoins += bonus; runBonus += bonus; save.coins += bonus;
    const nxt = GL.list[GL.i];
    if (mt) toast(`${[t('quarter'), t('half'), t('threeQ')][GL.i - 1] || ''} +${bonus}`);
    else toast(`${t('reached')} ${g} m! +${bonus}` + (nxt ? ` · ${t('nextGoal')} ${nxt} m` : ''));
    blip([523, 659, 784], 0.1, 'triangle', 0.16);
    for (let k = 0; k < 24; k++) emit(VP.x, VP.y + 1.2, VP.z, (Math.random() - 0.5) * 6, 3 + Math.random() * 4, (Math.random() - 0.5) * 6, 0.07, 1.2, GOLD, 4);
    setGoalText();
  }
}

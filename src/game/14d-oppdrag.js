// ================= Oppdrag: ni per bane i tre nivåer, gir mynter og stjerner =================
const MIS = {
  meadow: [['dist', 400], ['coins', 200], ['air', 1.5], ['dist', 1500], ['flip', 1], ['vmax', 60], ['dist', 3000], ['coins', 1000], ['flip', 3], ['dist', 4000], ['dist', 5200], ['top']],
  mountain: [['dist', 1000, 'bridge'], ['coins', 300], ['air', 1.2], ['dist', 2500], ['flip', 1], ['dist', 3500, 'tunnel'], ['fin'], ['time', 420], ['coins', 2000]],
  winter: [['snow', 3], ['dist', 1600, 'lake'], ['jump', 30], ['fin'], ['jump', 45], ['snow', 10], ['time', 240], ['flip', 2], ['coins', 2500], ['dist', 5000, 'glacier'], ['dist', 6200, 'ridge'], ['top']]
};
const MREW = [250, 250, 250, 600, 600, 600, 1200, 1200, 1200, 2500, 2500, 2500];
const RS = { coins: 0, flips: 0, airMax: 0, fuel: 0, snow: 0, jump: 0, vmax: 0, fin: false, lodge: false, top: false, hard: false, t: 0, chk: 0, newly: [] };
function misReset() { Object.assign(RS, { coins: 0, flips: 0, airMax: 0, fuel: 0, snow: 0, jump: 0, vmax: 0, fin: false, lodge: false, top: false, hard: false, t: 0, chk: 0, newly: [] }); }
function misDone(tr) { return new Set(String(save.mis[tr] || '').split(',').filter(x => x !== '').map(Number)); }
function misCurrent(tr) { const d = misDone(tr), L = MIS[tr] || []; const out = []; for (let i = 0; i < L.length && out.length < 3; i++) if (!d.has(i)) out.push(i); return out; }
const misStars = tr => misDone(tr).size;
function misText(tr, i) {
  const [k, n, tag] = MIS[tr][i], en = save.set.lang === 'en', N = v => fmtN(v);
  if (k === 'top') return tr === 'winter' ? (en ? 'Reach the summit at 7000 m' : 'Nå toppen på 7000 m') : (en ? 'Reach the finish at 6500 m' : 'Kom i mål på 6500 m');
  if (k === 'dist' && tag === 'glacier') return en ? 'Make it onto the glacier' : 'Kom deg opp på breen';
  if (k === 'dist' && tag === 'ridge') return en ? 'Cross the ridge' : 'Kom deg over eggen';
  if (k === 'dist') return tag === 'lake' ? (en ? 'Cross the frozen lake' : 'Kom deg over isen') : tag === 'tunnel' ? (en ? 'Make it through the tunnel' : 'Kom deg gjennom tunnelen') : tag === 'bridge' ? (en ? 'Cross the stone bridge' : 'Kom over steinbrua') : (en ? `Drive ${N(n)} m` : `Kjør ${N(n)} m`);
  if (k === 'coins') return en ? `Collect ${N(n)} coins in one run` : `Samle ${N(n)} mynter på én tur`;
  if (k === 'air') return en ? `Stay ${String(n).replace('.', '.')} s in the air in one jump` : `Vær ${String(n).replace('.', ',')} s i lufta i ett hopp`;
  if (k === 'flip') return n === 1 ? (en ? 'Do a flip' : 'Gjør en salto') : (en ? `Do ${n} flips in one run` : `Gjør ${n} saltoer på én tur`);
  if (k === 'vmax') return en ? `Reach ${n} km/h` : `Kom opp i ${n} km/t`;
  if (k === 'fin') return tr === 'winter' ? (en ? 'Reach the mountain lodge' : 'Kom fram til fjellstua') : (en ? 'Reach the summit' : 'Nå toppen');
  if (k === 'time') return en ? `Finish in under ${fmtRunT(n)}` : `Kom i mål på under ${fmtRunT(n)}`;
  if (k === 'snow') return n <= 3 ? (en ? `Knock over ${n} snowmen` : `Kjør ned ${n} snømenn`) : (en ? `Knock over ${n} snowmen in one run` : `Kjør ned ${n} snømenn på én tur`);
  if (k === 'jump') return en ? `Jump ${n} m on the ski jump` : `Hopp ${n} m i hoppbakken`;
  return k;
}
function misMet(tr, i) {
  const [k, n] = MIS[tr][i];
  switch (k) {
    case 'dist': return distNow() >= n; case 'coins': return RS.coins >= n; case 'air': return RS.airMax >= n; case 'flip': return RS.flips >= n;
    case 'vmax': return RS.vmax >= n; case 'top': return RS.top; case 'fin': return RS.fin; case 'time': return RS.fin && RS.t <= n; case 'snow': return RS.snow >= n; case 'jump': return RS.jump >= n;
  }
  return false;
}
// Sjekkes jevnlig under turen og når den er ferdig
function misCheck() {
  const tr = save.track; if (!MIS[tr]) return;
  const done = misDone(tr); let any = false;
  for (const i of misCurrent(tr)) if (misMet(tr, i)) {
    done.add(i); any = true; RS.newly.push(i); const b = MREW[i]; save.coins += b; runCoins += b; runBonus += b;
    setTimeout(() => toast(`★ ${t('misDone')}: ${misText(tr, i)}  +${b}`), 300 + RS.newly.length * 1600); blip([659, 880, 1175, 1568], 0.1, 'triangle', 0.16);
  }
  if (any) { save.mis[tr] = [...done].sort((a, b) => a - b).join(','); store(); }
}
function misUpdate(dt) {
  if (state !== 'play') return;
  RS.vmax = Math.max(RS.vmax, Math.abs(veh.vx) * 3.6);
  RS.chk += dt; if (RS.chk > 0.5) { RS.chk = 0; misCheck(); }
}
// Liste til menyen, pausen og resultatskjermen
function misHtml(tr, withHead = true) {
  const cur = misCurrent(tr), n = misStars(tr), L = (MIS[tr] || []).length;
  const rows = cur.length ? cur.map(i => `<li><span class="mchk"></span><span class="mtx">${misText(tr, i)}</span><span class="mrew"><span class="coin"></span>${fmtN(MREW[i])}</span></li>`).join('') : `<li class="all">${t('allDone')}</li>`;
  return `${withHead ? `<div class="mhead"><b>${t('misTitle')}</b><span class="mstars">★ ${n}/${L}</span></div>` : ''}<ul class="mis">${rows}</ul>`;
}
function misNewlyHtml(tr) { return RS.newly.length ? `<ul class="mis new">${RS.newly.map(i => `<li><span class="mchk on">✓</span><span class="mtx">${misText(tr, i)}</span><span class="mrew"><span class="coin"></span>+${fmtN(MREW[i])}</span></li>`).join('')}</ul>` : ''; }

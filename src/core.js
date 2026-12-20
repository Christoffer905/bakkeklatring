// ================= Kjernefysikk (2D) – samme bane for bil og motorsykkel =================
window.Core = (function () {
  'use strict';
  const G = 9.8, KLAT = 6000, CLAT = 120, STARTX = 4, HALF = 5.0, DS = 0.5, S0 = -80, SEG = 60, SEA = -7;
  let TRACK = 'meadow';
  const ENV = { wet: 0 };
  function hash(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; }
  function noise(t) { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return hash(i) * (1 - u) + hash(i + 1) * u; }
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // ---------- Høydeprofil og retning for hver bane ----------
  function wall(x) { return 9 * (1 - Math.exp((x + 8) * 0.3)); }
  // Grønne enger: som før de første 2500 m, deretter stadig større og brattere bakker fram til målet på 6500 m
  const M_HARD0 = 2500, M_END = 6500, M_FLAT = M_END - 30;
  const mDiff = s => s <= M_HARD0 ? 0 : Math.min(1, (s - M_HARD0) / (M_END - M_HARD0));
  function profM0(x) {
    if (x < -8) return wall(x);
    if (x < 20) return 0;
    const d = x - 20, ramp = Math.min(1, d / 50), g = Math.min(2.6, 1 + d / 450), D = mDiff(x);
    const base = ramp * (noise(d / 45 + 200) * 6 * g + noise(d / 18) * 3.2 * g + noise(d / 7 + 50) * 0.8 * Math.min(g, 2));
    if (D <= 0) return base;
    // Store bakker, én per 200 m, som blir høyere og brattere jo lenger ut du kommer
    const ci = Math.floor((x - M_HARD0) / 200), cs = M_HARD0 + ci * 200, hw = 70 + 20 * (hash(ci * 3.7 + 1) + 1) / 2, c = cs + 100 + (97 - hw) * hash(ci * 5.3 + 2);
    const H = (8 + 42 * mDiff(c)) * (0.75 + 0.25 * (hash(ci * 1.9 + 7) + 1) / 2), t = (x - c) / hw, hill = Math.abs(t) < 1 ? H * (Math.cos(Math.PI * t) + 1) / 2 : 0;
    return base + hill + D * noise(d / 30 + 40) * 4 + D * D * noise(d / 13 + 77) * 2.2;
  }
  function profM(x) { if (x < M_FLAT - 70) return profM0(x); const w = smooth(M_FLAT - 70, M_FLAT, x); return profM0(x) * (1 - w) + profM0(M_FLAT) * w; }
  function profF(x) {
    if (x < -8) return wall(x);
    if (x < 20) return 0;
    const d = x - 20, ramp = Math.min(1, d / 70);
    return ramp * (14 + noise(d / 110 + 5) * 8 + noise(d / 38 + 1) * 2.2 + noise(d / 260 + 9) * 6);
  }
  function headingM(s) { if (s < 45) return 0; const d = s - 45, r = Math.min(1, d / 90); return r * (1.05 * noise(d / 150 + 3) + 0.42 * noise(d / 55 + 11) + 0.14 * noise(d / 22 + 7)); }
  function headingF(s) { if (s < 40) return 0; const d = s - 40, r = Math.min(1, d / 70); return r * (1.55 * noise(d / 130 + 21) + 0.58 * noise(d / 46 + 4) + 0.1 * noise(d / 19 + 2)); }
  // ---------- Fjellet: fjellvei fra bygda (200 moh) til toppen (1600 moh) ----------
  // Veien er tegnet som en rekke strekk: [lengde, type, verdi, stigning, halv veibredde, merke]
  // type 'to' = sving til retning (grader), 'hp' = hårnålssving (+1/-1), 'st' = rett fram
  const MBASE = 200, MTOTAL = 1400, MHP = 168, MSMIN = -260;
  const MDEF = [
    [160, 'to', 0, 0.0, 3.4, 'village'], [150, 'to', 25, 0.04, 3.2, ''], [300, 'st', 0, 0.1, 3.1, 'farm'], [170, 'to', 70, 0.16, 3.0, 'forest'],
    [150, 'to', 45, 0.24, 3.0, ''], [60, 'st', 0, 0.03, 1.75, 'bridge'], [130, 'to', 80, 0.3, 3.0, ''], [110, 'to', 0, 0.3, 3.0, ''],
    [62, 'hp', 1, 0.16, 3.2, 'hp'], [160, 'st', 0, 0.38, 2.9, ''], [62, 'hp', -1, 0.16, 3.2, 'hp'], [160, 'st', 0, 0.38, 2.9, ''],
    [62, 'hp', 1, 0.16, 3.2, 'hp'], [160, 'st', 0, 0.38, 2.9, ''], [62, 'hp', -1, 0.16, 3.2, 'hp'], [110, 'to', -10, 0.32, 2.9, ''],
    [70, 'st', 0, 0.2, 2.9, ''], [140, 'to', 40, 0.38, 2.8, ''], [120, 'to', -20, 0.3, 2.9, ''], [62, 'hp', 1, 0.16, 3.1, 'hp'],
    [150, 'st', 0, 0.38, 2.8, ''], [62, 'hp', -1, 0.16, 3.1, 'hp'], [150, 'st', 0, 0.38, 2.8, ''], [62, 'hp', 1, 0.16, 3.1, 'hp'],
    [140, 'to', 120, 0.34, 2.9, ''], [170, 'to', 80, 0.12, 2.9, 'gentle'], [220, 'to', 60, 0.4, 2.9, 'steep'], [130, 'st', 0, 0.14, 2.6, 'tunnel'],
    [170, 'to', 25, 0.2, 2.15, 'ledge'], [100, 'to', 5, -0.06, 2.15, 'ledge'], [160, 'to', 0, 0.26, 2.15, 'ledge'], [62, 'hp', 1, 0.15, 3.1, 'hp'],
    [150, 'st', 0, 0.4, 2.8, ''], [62, 'hp', -1, 0.15, 3.1, 'hp'], [150, 'st', 0, 0.4, 2.8, ''], [62, 'hp', 1, 0.15, 3.1, 'hp'],
    [140, 'to', 150, 0.32, 2.8, ''], [150, 'to', 125, -0.08, 2.9, 'saddle'], [120, 'to', 150, 0.04, 2.9, ''], [160, 'st', 0, 0.4, 2.8, ''],
    [62, 'hp', -1, 0.16, 3.1, 'hp'], [150, 'st', 0, 0.4, 2.8, ''], [62, 'hp', 1, 0.16, 3.1, 'hp'], [120, 'to', 100, 0.36, 2.9, ''],
    [160, 'to', 90, 0.03, 3.4, 'summit']
  ];
  const MSEG = []; { let s = S0, hc = 0; for (const [L, k, v, g, rh, tag] of MDEF) { const turn = k === 'to' ? v * Math.PI / 180 - hc : k === 'hp' ? v * MHP * Math.PI / 180 : 0; MSEG.push({ s0: s, L, turn, h0: hc, g, rh, tag }); hc += turn; s += L; } }
  const MLAST = MSEG[MSEG.length - 1], MROUTE_END = MLAST.s0 + MLAST.L;
  const mTag = (tag, last) => { const a = MSEG.filter(g => g.tag === tag); return last ? a[a.length - 1] : a[0]; };
  const MS_END = mTag('summit').s0 + 70, MS_MIN = MSMIN;
  const MT0 = mTag('tunnel').s0, MT1 = MT0 + mTag('tunnel').L;
  const MBc = mTag('bridge').s0 + mTag('bridge').L / 2, MB0 = MBc - 15, MB1 = MBc + 15;
  const ML0 = mTag('ledge').s0, ML1 = mTag('ledge', true).s0 + mTag('ledge', true).L;
  const MFOREST = mTag('forest').s0, MSUM = mTag('summit').s0;
  const MA = 0.22, MC = 1 / (1 - MA);
  const mF = t => t < MA ? MC * t * t / (2 * MA) : t > 1 - MA ? 1 - MC * (1 - t) * (1 - t) / (2 * MA) : MC * (MA / 2 + t - MA);
  function mSegAt(s) { let lo = 0, hi = MSEG.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (MSEG[m].s0 <= s) lo = m; else hi = m - 1; } return MSEG[lo]; }
  function headingMt(s) { if (s <= S0) return 0; const g = mSegAt(s), t = Math.min(1, (s - g.s0) / g.L); return g.h0 + g.turn * mF(t); }
  // Høyde og veibredde langs veien (tabell per meter, jevnet ut)
  const MN = Math.ceil(MROUTE_END - S0) + 2;
  const MGT = new Float32Array(MN), MRT = new Float32Array(MN);
  {
    const gr = new Float32Array(MN), rw = new Float32Array(MN);
    for (let i = 0; i < MN; i++) { const s = S0 + i, g = mSegAt(Math.min(s, MROUTE_END - 0.01)), act = g.tag === 'village' || g.tag === 'bridge' || g.tag === 'summit' ? 0 : 1; gr[i] = g.g + act * (0.035 * noise(s / 38 + 3) + 0.02 * noise(s / 12 + 7)); rw[i] = g.rh; }
    const avg = (src, W) => { const o = new Float32Array(MN), P = new Float64Array(MN + 1); for (let i = 0; i < MN; i++) P[i + 1] = P[i] + src[i]; for (let i = 0; i < MN; i++) { const a = Math.max(0, i - W), b = Math.min(MN, i + W + 1); o[i] = (P[b] - P[a]) / (b - a); } return o; };
    const gs = avg(gr, 13), rs = avg(rw, 9);
    let h = 0; for (let i = 0; i < MN; i++) { MGT[i] = h; h += gs[i]; MRT[i] = rs[i]; }
    const k = MTOTAL / MGT[Math.min(MN - 1, Math.round(MS_END - S0))]; for (let i = 0; i < MN; i++) MGT[i] *= k;
  }
  const mTab = (T, s) => { const x = Math.max(0, Math.min(MN - 1.001, s - S0)), i = Math.floor(x), f = x - i; return T[i] + (T[i + 1] - T[i]) * f; };
  const profMt = s => s <= S0 ? 0 : mTab(MGT, s);
  const MH_END = profMt(MS_END);
  const mtRH = s => s <= S0 ? MRT[0] : mTab(MRT, s);
  // Sikret ytterkant: bygda, skogen, brua, tunnelen og toppen. Ellers kan man kjøre utfor.
  const mtProt = s => s < 1750 || (s > MT0 - 8 && s < MT1 + 8) || s > MSUM - 12;
  function n2(x, z) {
    const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
    const h = (a, b) => hash(a * 157.31 + b * 311.7);
    return (h(ix, iz) * (1 - ux) + h(ix + 1, iz) * ux) * (1 - uz) + (h(ix, iz + 1) * (1 - ux) + h(ix + 1, iz + 1) * ux) * uz;
  }
  function ridged(x, z, oct) { let s = 0, a = 0.5, f = 1, w = 1, t = 0; for (let o = 0; o < oct; o++) { let n = 1 - Math.abs(n2(x * f + o * 17.3, z * f - o * 9.1)); n = n * n * w; w = Math.min(1, n * 1.8); s += n * a; t += a; a *= 0.5; f *= 2.07; } return s / t; }
  // ---------- Terrenget rundt fjellveien (bygges én gang) ----------
  const MTG = { built: false };
  function mtBuild() {
    if (MTG.built) return;
    const t0 = Date.now(), o = { x: 0, z: 0 };
    // Punkter langs veien hver 2. meter
    const RS0 = MSMIN, RN = Math.floor((MROUTE_END + 90 - RS0) / 2) + 1;
    const RX = new Float32Array(RN), RZ = new Float32Array(RN), RHh = new Float32Array(RN), RW = new Float32Array(RN), RD = new Float32Array(RN);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < RN; i++) { const s = RS0 + i * 2; center(s, o); RX[i] = o.x; RZ[i] = o.z; RHh[i] = profMt(Math.min(s, MROUTE_END)); RW[i] = mtRH(s); RD[i] = headingMt(s); x0 = Math.min(x0, o.x); x1 = Math.max(x1, o.x); z0 = Math.min(z0, o.z); z1 = Math.max(z1, o.z); }
    const iS = s => Math.max(0, Math.min(RN - 1, Math.round((s - RS0) / 2)));
    const iEnd = iS(MS_END), PSX = RX[iEnd], PSZ = RZ[iEnd];
    // Rutenett, 8 m
    const GC = 8, MG = 1000, GX0 = Math.floor((x0 - MG) / GC) * GC, GZ0 = Math.floor((z0 - MG) / GC) * GC;
    const NX = Math.ceil((x1 + MG - GX0) / GC) + 1, NZ = Math.ceil((z1 + MG - GZ0) / GC) + 1;
    // 1) Grov form på massivet: veihøyder smurt utover + noen ekstra topper rundt
    const KP = []; for (let i = 0; i < RN; i += 5) KP.push([RX[i], RZ[i], RHh[i], 130 + 0.24 * RHh[i]]);
    const dirX = PSX - RX[iS(MFOREST)], dirZ = PSZ - RZ[iS(MFOREST)], dl = Math.hypot(dirX, dirZ), fx = dirX / dl, fz = dirZ / dl, px = -fz, pz = fx;
    for (const [a, b, h, sg] of [[0.25, 0.45, 0.74, 380], [0.3, -0.42, 0.7, 360], [0.05, 0.7, 0.66, 420], [-0.35, 0.55, 0.55, 360], [0.55, 0.1, 0.62, 400], [-0.45, -0.5, 0.38, 300], [0.15, -0.85, 0.45, 340], [-0.7, 0.9, 0.42, 380]]) {
      const kx = PSX + (fx * a + px * b) * 900, kz = PSZ + (fz * a + pz * b) * 900; let dm = 1e9; for (let i = 0; i < RN; i += 10) dm = Math.min(dm, Math.hypot(RX[i] - kx, RZ[i] - kz));
      if (dm > 170) KP.push([kx, kz, MTOTAL * h, sg]);
    }
    const CG = 32, CNX = Math.ceil((NX - 1) * GC / CG) + 2, CNZ = Math.ceil((NZ - 1) * GC / CG) + 2, CM = new Float32Array(CNX * CNZ);
    for (let j = 0; j < CNZ; j++) for (let i = 0; i < CNX; i++) {
      const x = GX0 + i * CG, z = GZ0 + j * CG; let num = 0, den = 0.003, num2 = 0, den2 = 0.002;
      for (const [kx, kz, kh, sg] of KP) { const q = (x - kx) ** 2 + (z - kz) ** 2, d2 = q / (sg * sg), e2 = d2 / 6.25; if (d2 < 14) { const w = Math.exp(-d2); num += w * kh; den += w; } if (e2 < 14) { const w = Math.exp(-e2); num2 += w * kh; den2 += w; } }
      CM[j * CNX + i] = Math.max(num / den, 0.62 * num2 / den2);
    }
    const cmAt = (x, z) => { const gx = Math.max(0, Math.min(CNX - 1.001, (x - GX0) / CG)), gz = Math.max(0, Math.min(CNZ - 1.001, (z - GZ0) / CG)), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, k = j * CNX + i; return (CM[k] * (1 - u) + CM[k + 1] * u) * (1 - v) + (CM[k + CNX] * (1 - u) + CM[k + CNX + 1] * u) * v; };
    // Rygger og søkk i stor skala, mer jo høyere oppe
    const mbAt = (x, z) => { const m = cmAt(x, z), wx = x + 150 * n2(x / 390 + 7.3, z / 390), wz = z + 150 * n2(x / 390, z / 390 + 3.9), r = ridged(wx / 540 + 3.1, wz / 540 - 1.7, 5), a = 0.44 * m * smooth(40, 600, m) * (1 - 0.45 * smooth(900, 1400, m)); return m + (r - 0.38) * a + n2(x / 170, z / 170) * 0.04 * m; };
    // 2) Avvik som tvinger terrenget til å møte veien, stup ved hylla og en rygg over tunnelen (relaksasjon på tre nivåer)
    const rast = (cs, nx, nz) => {
      const fix = new Uint8Array(nx * nz), val = new Float32Array(nx * nz);
      const put = (x, z, rad, tgt, pred) => { const ia = Math.max(0, Math.floor((x - rad - GX0) / cs)), ib = Math.min(nx - 1, Math.ceil((x + rad - GX0) / cs)), ja = Math.max(0, Math.floor((z - rad - GZ0) / cs)), jb = Math.min(nz - 1, Math.ceil((z + rad - GZ0) / cs)); for (let j = ja; j <= jb; j++) for (let i = ia; i <= ib; i++) { const cx = GX0 + i * cs, cz = GZ0 + j * cs, d = Math.hypot(cx - x, cz - z); if (d <= rad && (!pred || pred(cx, cz, d))) { const k = j * nx + i; fix[k] = 1; val[k] = tgt(cx, cz) - mbAt(cx, cz); } } };
      // Fjellrygg over tunnelen
      for (let i = iS(MT0 + 4); i <= iS(MT1 - 4); i++) put(RX[i], RZ[i], 26 + cs * 0.5, () => RHh[i] + 26);
      // Stup og bergvegg langs hylla: lavt på den ene siden, høyt på den andre
      for (let i = iS(ML0); i <= iS(ML1); i += 2) {
        const h = RD[i], nx_ = -Math.sin(h), nz_ = Math.cos(h), up = mbAt(RX[i] + nx_ * 40, RZ[i] + nz_ * 40) > mbAt(RX[i] - nx_ * 40, RZ[i] - nz_ * 40) ? 1 : -1, w = RW[i];
        put(RX[i] - up * nx_ * (w + 11), RZ[i] - up * nz_ * (w + 11), 3 + cs * 0.5, () => RHh[i] - 42);
        put(RX[i] + up * nx_ * (w + 9), RZ[i] + up * nz_ * (w + 9), 3 + cs * 0.5, () => RHh[i] + 24);
      }
      // Selve veien (unntatt tunnelen)
      // Toppplatået
      { const k0 = iS(MS_END); put(RX[k0], RZ[k0], 48, () => MH_END - 0.5); }
      // Selve veien (unntatt tunnelen): nærmeste veipunkt bestemmer høyden
      const dmin = new Float32Array(nx * nz).fill(1e9);
      for (let i = 0; i < RN; i++) { const s = RS0 + i * 2; if (s > MT0 + 4 && s < MT1 - 4) continue; put(RX[i], RZ[i], RW[i] + 3 + cs * 0.35, () => RHh[i], (cx, cz, d) => { const k = Math.round((cz - GZ0) / cs) * nx + Math.round((cx - GX0) / cs); if (d < dmin[k]) { dmin[k] = d; return true; } return false; }); }
      for (let i = 0; i < nx; i++) { fix[i] = fix[(nz - 1) * nx + i] = 1; val[i] = val[(nz - 1) * nx + i] = 0; }
      for (let j = 0; j < nz; j++) { fix[j * nx] = fix[j * nx + nx - 1] = 1; val[j * nx] = val[j * nx + nx - 1] = 0; }
      return { fix, val };
    };
    const relax = (cs, nx, nz, init, iters) => {
      const { fix, val } = rast(cs, nx, nz), O = init || new Float32Array(nx * nz);
      for (let k = 0; k < nx * nz; k++) if (fix[k]) O[k] = val[k];
      const w = 1.86;
      for (let it = 0; it < iters; it++) for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const k = j * nx + i; if (fix[k]) continue; O[k] += w * ((O[k - 1] + O[k + 1] + O[k - nx] + O[k + nx]) * 0.25 - O[k]); }
      return O;
    };
    const up2 = (O, nx, nz, nx2, nz2, f) => { const o = new Float32Array(nx2 * nz2); for (let j = 0; j < nz2; j++) for (let i = 0; i < nx2; i++) { const gx = Math.min(nx - 1.001, i / f), gz = Math.min(nz - 1.001, j / f), a = Math.floor(gx), b = Math.floor(gz), u = gx - a, v = gz - b, k = b * nx + a; o[j * nx2 + i] = (O[k] * (1 - u) + O[k + 1] * u) * (1 - v) + (O[k + nx] * (1 - u) + O[k + nx + 1] * u) * v; } return o; };
    const n32x = Math.ceil((NX - 1) / 4) + 1, n32z = Math.ceil((NZ - 1) / 4) + 1, n16x = Math.ceil((NX - 1) / 2) + 1, n16z = Math.ceil((NZ - 1) / 2) + 1;
    let O = relax(32, n32x, n32z, null, 700);
    O = relax(16, n16x, n16z, up2(O, n32x, n32z, n16x, n16z, 2), 220);
    O = relax(8, NX, NZ, up2(O, n16x, n16z, NX, NZ, 2), 110);
    const TB = new Float32Array(NX * NZ);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; TB[k] = mbAt(GX0 + i * GC, GZ0 + j * GC) + O[k]; }
    // 3) Avstand til nærmeste vei (og hvilket punkt) i hver rute
    const GD = new Float32Array(NX * NZ).fill(999), GI = new Int32Array(NX * NZ).fill(-1);
    for (let p = 0; p < RN; p++) { const R = 64, ia = Math.max(0, Math.floor((RX[p] - R - GX0) / GC)), ib = Math.min(NX - 1, Math.ceil((RX[p] + R - GX0) / GC)), ja = Math.max(0, Math.floor((RZ[p] - R - GZ0) / GC)), jb = Math.min(NZ - 1, Math.ceil((RZ[p] + R - GZ0) / GC)); for (let j = ja; j <= jb; j++) for (let i = ia; i <= ib; i++) { const d = Math.hypot(GX0 + i * GC - RX[p], GZ0 + j * GC - RZ[p]), k = j * NX + i; if (d < GD[k]) { GD[k] = d; GI[k] = p; } } }
    // 4) Bekken under steinbrua: renner alltid nedover, graver ut et gjel
    const ib = iS(MBc), bh = RD[ib], bnx = -Math.sin(bh), bnz = Math.cos(bh);
    const upS = (() => { let a = 0, b = 0; for (let d = 30; d <= 120; d += 30) { a += cmAt(RX[ib] + bnx * d, RZ[ib] + bnz * d); b += cmAt(RX[ib] - bnx * d, RZ[ib] - bnz * d); } return a > b ? 1 : -1; })();
    const tAt = (x, z) => { const gx = Math.max(0, Math.min(NX - 1.001, (x - GX0) / GC)), gz = Math.max(0, Math.min(NZ - 1.001, (z - GZ0) / GC)), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, k = j * NX + i; return (TB[k] * (1 - u) + TB[k + 1] * u) * (1 - v) + (TB[k + NX] * (1 - u) + TB[k + NX + 1] * u) * v; };
    const gdAt = (x, z) => { const i = Math.round((x - GX0) / GC), j = Math.round((z - GZ0) / GC); return i < 0 || j < 0 || i >= NX || j >= NZ ? 999 : GD[j * NX + i]; };
    const SP = [], LAKE = [];
    { const st = 6, roadOK = (x, z) => { const gi = Math.round((x - GX0) / GC), gj = Math.round((z - GZ0) / GC); if (gi < 1 || gj < 1 || gi >= NX - 1 || gj >= NZ - 1) return false; const p = GI[gj * NX + gi], sp = p >= 0 ? RS0 + p * 2 : 1e9; return !(GD[gj * NX + gi] < 30 && Math.abs(sp - MBc) > 120); };
      const grad = (x, z) => { const e = 22; return [tAt(x + e, z) - tAt(x - e, z), tAt(x, z + e) - tAt(x, z - e)]; };
      // Følger terrenget: oppover til kilden, nedover til et søkk
      const trace = (dir0, sgn, maxL) => { const out = []; let x = RX[ib], z = RZ[ib], dx = dir0[0], dz = dir0[1]; for (let t = st; t <= maxL; t += st) { const [gx, gz] = grad(x, z), gl = Math.hypot(gx, gz) || 1, k = t < 50 ? 0.05 : 0.35, rg = t > 50 ? 0.9 * smooth(70, 25, gdAt(x, z)) : 0, ex = gdAt(x + 10, z) - gdAt(x - 10, z), ez = gdAt(x, z + 10) - gdAt(x, z - 10), el = Math.hypot(ex, ez) || 1; dx = dx * (1 - k) + sgn * gx / gl * k + rg * ex / el; dz = dz * (1 - k) + sgn * gz / gl * k + rg * ez / el; const dl = Math.hypot(dx, dz); dx /= dl; dz /= dl; const w = 0.5 * noise(t / 37 + (sgn > 0 ? 3 : 9)); const cx = dx * Math.cos(w) - dz * Math.sin(w), cz = dx * Math.sin(w) + dz * Math.cos(w); x += cx * st; z += cz * st; if (!roadOK(x, z)) break; out.push([x, z, t]); if (sgn < 0 && t > 120 && gl < 0.35) break; } return out; };
      const upP = trace([upS * bnx, upS * bnz], 1, 640), dnP = trace([-upS * bnx, -upS * bnz], -1, 1300);
      const pts = [...upP.reverse().map(([x, z, t]) => [x, z, -t]), [RX[ib], RZ[ib], 0], ...dnP];
      let bed = 1e9;
      for (const [x, z, t] of pts) { const near = Math.abs(t) < 40, tg = near ? RHh[ib] - 8.5 : tAt(x, z) - 2.2 - 3 * smooth(80, 0, Math.abs(t)); bed = Math.min(bed - 0.04, tg); SP.push({ x, z, y: bed, t }); }
      // Tjern der bekken ender
      const E = SP[SP.length - 1], LR = Math.min(70, Math.max(18, (gdAt(E.x, E.z) - 20) * 0.8)), lev = E.y + 0.2;
      LAKE.push({ x: E.x, z: E.z, r: LR, y: lev });
      { const R = LR * 3, ia = Math.max(0, Math.floor((E.x - R - GX0) / GC)), ib2 = Math.min(NX - 1, Math.ceil((E.x + R - GX0) / GC)), ja = Math.max(0, Math.floor((E.z - R - GZ0) / GC)), jb = Math.min(NZ - 1, Math.ceil((E.z + R - GZ0) / GC));
        for (let j = ja; j <= jb; j++) for (let i = ia; i <= ib2; i++) { const cx = GX0 + i * GC, cz = GZ0 + j * GC, d = Math.hypot(cx - E.x, cz - E.z) * (1 + 0.18 * noise(Math.atan2(cz - E.z, cx - E.x) * 2.2 + 5)), k = j * NX + i, y = d < LR ? lev - 0.6 - 3.2 * (1 - (d / LR) ** 2) : lev - 0.6 + 0.12 * (d - LR) + 0.012 * (d - LR) ** 2; if (y < TB[k] && GD[k] > 14) TB[k] = y; } }
      // Gjelet: V-form rundt bekken
      for (let q = 0; q < SP.length - 1; q++) { const A = SP[q], B = SP[q + 1], R = 46, ia = Math.max(0, Math.floor((Math.min(A.x, B.x) - R - GX0) / GC)), ib2 = Math.min(NX - 1, Math.ceil((Math.max(A.x, B.x) + R - GX0) / GC)), ja = Math.max(0, Math.floor((Math.min(A.z, B.z) - R - GZ0) / GC)), jb = Math.min(NZ - 1, Math.ceil((Math.max(A.z, B.z) + R - GZ0) / GC));
        const ex = B.x - A.x, ez = B.z - A.z, L2 = ex * ex + ez * ez, deep = smooth(60, 0, Math.abs(A.t));
        for (let j = ja; j <= jb; j++) for (let i = ia; i <= ib2; i++) { const cx = GX0 + i * GC, cz = GZ0 + j * GC, tt = Math.max(0, Math.min(1, ((cx - A.x) * ex + (cz - A.z) * ez) / L2)), d = Math.hypot(cx - A.x - ex * tt, cz - A.z - ez * tt), y = A.y + (B.y - A.y) * tt + 0.6 + (0.95 + 0.4 * deep) * Math.max(0, d - 2.2) + 0.012 * d * d, k = j * NX + i; if (y < TB[k]) TB[k] = y; } }
    }
    // Toppen skal være høyest: alt annet holdes litt under
    { const k0 = iS(MS_END); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, dd = Math.hypot(GX0 + i * GC - RX[k0], GZ0 + j * GC - RZ[k0]), cap = MH_END - 12 - 0.05 * Math.max(0, dd - 60); if (dd > 50 && GD[k] > 14 && TB[k] > cap) TB[k] = cap + (TB[k] - cap) * 0.35; } }
    // 5) Grov fjelldetalj (rygger, renner, bergbånd) bakt inn i rutenettet; finere detalj legges på senere
    const TD = new Float32Array(NX * NZ), AMP = new Float32Array(NX * NZ);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i, x = GX0 + i * GC, z = GZ0 + j * GC, b = TB[k], d = GD[k];
      const sl = Math.hypot(TB[k + (i < NX - 1 ? 1 : 0)] - TB[k - (i > 0 ? 1 : 0)], TB[k + (j < NZ - 1 ? NX : 0)] - TB[k - (j > 0 ? NX : 0)]) / (2 * GC);
      const a = smooth(4, 14, d), rug = 0.35 + 1.25 * smooth(0.3, 1.3, sl), amp = a * rug * (3.5 + 0.006 * Math.max(0, b));
      const wx = x + 30 * n2(x / 90 + 2, z / 90), wz = z + 30 * n2(x / 90, z / 90 - 5), r1 = (ridged(wx / 70 + 1.3, wz / 70 - 7.7, 3) - 0.45) * 0.55, st = sl > 0.5 ? Math.sin((b + n2(x / 40, z / 40) * 18) / 7.5) * 1.6 * smooth(0.5, 1.3, sl) * a : 0;
      TD[k] = b + amp * r1 * 2.4 + st; AMP[k] = amp;
    }
    Object.assign(MTG, { built: true, RX, RZ, RHh, RW, RD, RN, RS0, GC, GX0, GZ0, NX, NZ, TB, TD, AMP, GD, GI, SP, LAKE, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, size: Math.max(NX, NZ) * GC, ms: Date.now() - t0 });
    // 5) Hvilken side av veien som er oppoverbakke (for vegger og stup)
    const UPS = new Int8Array(RN); for (let i = 0; i < RN; i++) { const h = RD[i], nx_ = -Math.sin(h), nz_ = Math.cos(h), w = RW[i] + 7; UPS[i] = tAt(RX[i] + nx_ * w, RZ[i] + nz_ * w) >= tAt(RX[i] - nx_ * w, RZ[i] - nz_ * w) ? 1 : -1; }
    MTG.UPS = UPS;
  }
  const mtBil = (A, x, z) => { const G = MTG, gx = Math.max(0, Math.min(G.NX - 1.001, (x - G.GX0) / G.GC)), gz = Math.max(0, Math.min(G.NZ - 1.001, (z - G.GZ0) / G.GC)), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, k = j * G.NX + i; return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + G.NX] * (1 - u) + A[k + G.NX + 1] * u) * v; };
  // Terrenghøyde i et hvilket som helst punkt: grunnform + ujevn fjelldetalj (mindre nær veien)
  function mtT(x, z) {
    const G = MTG; if (!G.built) return 0;
    const b = mtBil(G.TD, x, z), amp = mtBil(G.AMP, x, z);
    if (amp < 0.01) return b;
    let h = b + amp * (n2(x / 17 + 4.1, z / 17) * 0.42 + n2(x / 6.3, z / 6.3 + 2.2) * 0.2 + (ridged(x / 9 + 3.3, z / 9 - 1.1, 2) - 0.45) * 0.6);
    // Bergbånd: bratte vegger brytes opp i hyller og skrenter med ujevne kanter
    const e = 5, sl = Math.hypot(mtBil(G.TD, x + e, z) - mtBil(G.TD, x - e, z), mtBil(G.TD, x, z + e) - mtBil(G.TD, x, z - e)) / (2 * e);
    if (sl > 0.55) {
      const st = 6.5 + 3 * n2(x / 55 + 7, z / 55), f = (h + n2(x / 14, z / 14 + 5) * 2.2) / st, i = Math.floor(f), t = f - i, tt = smooth(0.25, 0.75, t);
      const w = smooth(0.55, 1.2, sl) * Math.min(1, amp / 4) * 0.75;
      h += ((i + tt) * st - n2(x / 14, z / 14 + 5) * 2.2 - h) * w;
    }
    return h;
  }
  // Nærmeste punkt på veien: avstand, s og u
  const _mq = { d: 999, s: 0, u: 0, i: -1 };
  function mtNear(x, z) {
    const G = MTG; _mq.d = 999; _mq.i = -1; if (!G.built) return _mq;
    const i0 = Math.floor((x - G.GX0) / G.GC), j0 = Math.floor((z - G.GZ0) / G.GC);
    for (let dj = 0; dj <= 1; dj++) for (let di = 0; di <= 1; di++) {
      const ii = Math.min(G.NX - 1, Math.max(0, i0 + di)), jj = Math.min(G.NZ - 1, Math.max(0, j0 + dj)), p0 = G.GI[jj * G.NX + ii];
      if (p0 < 0) continue;
      for (let p = Math.max(0, p0 - 7); p <= Math.min(G.RN - 1, p0 + 7); p++) { const d = Math.hypot(x - G.RX[p], z - G.RZ[p]); if (d < _mq.d) { _mq.d = d; _mq.i = p; } }
    }
    if (_mq.i >= 0) { const p = _mq.i, h = G.RD[p], c = Math.cos(h), sn = Math.sin(h), dx = x - G.RX[p], dz = z - G.RZ[p]; _mq.s = G.RS0 + p * 2 + dx * c + dz * sn; _mq.u = -dx * sn + dz * c; _mq.d = Math.abs(_mq.u) + Math.max(0, Math.abs(dx * c + dz * sn) - 1.2); }
    return _mq;
  }
  const mtInBridge = s => s > MB0 - 3 && s < MB1 + 3, mtInTunnel = s => s > MT0 - 1 && s < MT1 + 1;
  // Synlig terreng: senket litt under veibanen og skråningen ved siden av, så veien alltid ligger oppå
  function mtTVis(x, z) {
    const t = mtT(x, z); if (!MTG.built) return t;
    const q = mtNear(x, z); if (q.i < 0 || q.d > 7.5 || mtInBridge(q.s) || mtInTunnel(q.s) || q.s > MROUTE_END + 60 || q.s < MSMIN + 4) return t;
    const rh = mtRH(q.s), a = Math.abs(q.u); if (a > rh + 3.3) return t;
    const e = profMt(q.s), bank = a <= rh ? e : e + (t - e) * smooth(rh, rh + 3, a);
    return bank - 0.5 * (1 - smooth(rh + 2.5, rh + 3.3, a));
  }
  function mtUp(s) { if (!MTG.built) return 1; const i = Math.max(0, Math.min(MTG.RN - 1, Math.round((s - MTG.RS0) / 2))); return MTG.UPS[i]; }
  // ---------- Vinterbanen: fra julebygda, over isen og gjennom hoppbakken til fjellstua ----------
  // [lengde, retning (grader), stigning, merke]. Retningen glir mykt over fra forrige strekk.
  const WBASE = 380, WD = 0.5;
  const JP = 16, JR1 = 44, JST = 54, JR2 = 64, JLIP = 70, JLEN = 200;
  const WDEF = [
    [200, 0, 0.0, 'village'], [60, 0, 0.0, 'village'], [150, 18, 0.05, 'farm'], [150, 8, 0.12, 'sled'], [110, 0, -0.1, 'sled2'],
    [190, -28, 0.07, 'forest'], [140, -12, 0.12, 'forest'], [130, 12, -0.12, 'shore'],
    [170, 6, 0, 'lake'], [170, -14, 0, 'lake'], [170, 8, 0, 'lake'], [90, 20, 0.07, 'shore2'],
    [150, 46, 0.16, 'birch'], [130, 30, 0.13, 'birch'], [190, 10, 0.2, 'jumpup'], [JLEN, 10, 0, 'jump'],
    [130, -18, 0.05, 'outrun'], [170, -48, 0.12, 'gorge'], [60, -48, 0.0, 'wbridge'], [150, -20, 0.19, 'climb'], [140, 8, 0.23, 'drift'],
    [210, 30, 0.06, 'vidde'], [200, 0, 0.03, 'vidde'], [190, -22, 0.08, 'vidde'], [130, -5, 0.03, 'vidde'], [190, 5, 0, 'lodge'],
    // Etter fjellstua: lia, morenen, breen, eggen og stormen opp til toppen. Brattere og verre jo høyere du kommer.
    [150, 22, 0.07, 'ascent'], [200, 48, 0.13, 'ascent'], [180, 20, 0.16, 'ascent'],
    [170, -15, 0.12, 'moraine'], [200, -42, 0.19, 'moraine'], [160, -20, 0.15, 'moraine'],
    [240, 5, 0.08, 'glacier'], [230, 30, 0.13, 'glacier'], [220, 8, 0.18, 'glacier'],
    [170, -20, 0.26, 'ridge'], [190, -40, 0.25, 'ridge'], [170, -15, 0.34, 'ridge'],
    [170, 15, 0.45, 'storm'], [170, 35, 0.55, 'storm'], [170, 10, 0.65, 'storm'], [130, 0, 0.72, 'storm'],
    [260, -10, 0.03, 'peak']
  ];
  const WSEG = []; { let s = S0, hc = 0; for (const [L, dir, g, tag] of WDEF) { const h1 = dir * Math.PI / 180; WSEG.push({ s0: s, L, h0: hc, h1, g, tag }); hc = h1; s += L; } }
  const wTag = (tag, last) => { const a = WSEG.filter(g => g.tag === tag); return last ? a[a.length - 1] : a[0]; };
  const WLAST = WSEG[WSEG.length - 1], WROUTE_END = WLAST.s0 + WLAST.L;
  const WJ0 = wTag('jump').s0, WJ1 = WJ0 + JLEN, WLIPS = WJ0 + JLIP;
  const WLK0 = wTag('lake').s0, WLK1 = wTag('lake', true).s0 + wTag('lake', true).L;
  const WG0 = wTag('gorge').s0, WBR0 = wTag('wbridge').s0 + 18, WBR1 = WBR0 + 24, WBRc = (WBR0 + WBR1) / 2;
  const WV0 = wTag('vidde').s0, WV1 = wTag('vidde', true).s0 + wTag('vidde', true).L, WLODGE = wTag('lodge').s0, WLODGE_END = WLODGE + 120;
  const WASC = wTag('ascent').s0, WMOR = wTag('moraine').s0, WGLA = wTag('glacier').s0, WRID = wTag('ridge').s0, WSTO = wTag('storm').s0, WPEAK = wTag('peak').s0, WS_END = WPEAK + 190;
  // Vanskelighetsgrad etter fjellstua: 0 ved stua, 1 på toppen
  const WHARD0 = WLODGE_END + 50, wDiff = s => s <= WHARD0 ? 0 : Math.min(1, (s - WHARD0) / (WS_END - WHARD0));
  const wZK = (a, b, s) => smooth(a - 40, a + 40, s) * (1 - smooth(b - 40, b + 40, s));
  const wZone = s => ({ A: wZK(WASC, WMOR, s), M: wZK(WMOR, WGLA, s), G: wZK(WGLA, WRID, s), R: wZK(WRID, WSTO, s), S: wZK(WSTO, WPEAK, s), P: smooth(WPEAK - 30, WPEAK + 50, s) });
  const WSLED = wTag('sled').s0, WFOREST = wTag('forest').s0, WBIRCH = wTag('birch').s0, WDRIFT = wTag('drift').s0;
  function wSegAt(s) { let lo = 0, hi = WSEG.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (WSEG[m].s0 <= s) lo = m; else hi = m - 1; } return WSEG[lo]; }
  function headingW(s) { if (s <= S0) return 0; if (s >= WROUTE_END) return WLAST.h1; const g = wSegAt(s), t = Math.min(1, (s - g.s0) / g.L); return g.h0 + (g.h1 - g.h0) * mF(t); }
  // Hoppbakken: tilløp, hoppkant, kul og unnarenn. Unnarennet følger svevet for en farts på ca 18 m/s, litt under.
  const JVX = 18 * Math.cos(Math.atan(0.18)), JTK = 4.9 / (JVX * JVX), JXK = 0.62 / (2 * JTK);
  const gIn = d => d < JP ? 0 : d < JR1 ? -0.6 * smooth(JP, JR1, d) : d < JST ? -0.6 : d < JR2 ? -0.6 + 0.42 * smooth(JST, JR2, d) : -0.18;
  const gHill = x => x <= JXK ? -0.18 - 2 * JTK * x : x < JXK + 24 ? -0.8 : x < JXK + 64 ? -0.8 + 0.9 * smooth(JXK + 24, JXK + 64, x) : x < JXK + 92 ? 0.1 : 0.1 - 0.06 * smooth(JXK + 92, JXK + 107, x);
  const JN = Math.round(JLEN / WD) + 1, JT = new Float32Array(JN);
  { let h = 0, d = 0; const st = 0.025; for (let i = 0; i < JN; i++) { const tgt = i * WD; while (d < tgt - 1e-9) { const m = d + st / 2; h += (m < JLIP ? gIn(m) : gHill(m - JLIP)) * st; d += st; } const x = tgt - JLIP, c = x > 0 && x < JXK ? 2.2 * Math.pow(1 - x / JXK, 1.3) * smooth(0, 1.4, x) : 0; JT[i] = h - c; } }
  const jumpH = d => { const x = Math.max(0, Math.min(JN - 1.001, d / WD)), i = Math.floor(x), f = x - i; return JT[i] + (JT[i + 1] - JT[i]) * f; };
  // Høyde langs veien
  const WN = Math.ceil((WROUTE_END + 200 - S0) / WD) + 2, WGT = new Float32Array(WN);
  {
    const quiet = { village: 1, lake: 1, jump: 1, wbridge: 1, lodge: 1, peak: 1 }, gr = new Float32Array(WN);
    for (let i = 0; i < WN; i++) { const s = S0 + i * WD, g = s >= WROUTE_END ? { g: 0, tag: 'peak' } : wSegAt(s); gr[i] = g.g + (quiet[g.tag] ? 0 : 0.03 * noise(s / 40 + 5) + 0.018 * noise(s / 15 + 2) + wDiff(s) * (0.075 * noise(s / 32 + 13) + 0.045 * noise(s / 15 + 3))); }
    const W = 28, P = new Float64Array(WN + 1); for (let i = 0; i < WN; i++) P[i + 1] = P[i] + gr[i];
    const gs = i => { const a = Math.max(0, i - W), b = Math.min(WN, i + W + 1); return (P[b] - P[a]) / (b - a); };
    const iJ0 = Math.round((WJ0 - S0) / WD), iJ1 = Math.round((WJ1 - S0) / WD);
    for (let i = 1; i < WN; i++) WGT[i] = i > iJ0 && i <= iJ1 ? WGT[iJ0] + jumpH((i - iJ0) * WD) : WGT[i - 1] + gs(i - 1) * WD;
    // Høyt oppe blir veien humpete med skarpe kammer og bratte vegger: farlig i stor fart, tungt i liten
    for (let i = 0; i < WN; i++) { const s = S0 + i * WD, D = wDiff(s); if (D > 0) WGT[i] += Math.pow(D, 1.3) * (1 - smooth(WPEAK - 40, WPEAK + 10, s)) * (3.0 * noise(s / 19 + 5) + 1.25 * noise(s / 8.5 + 9)); }
  }
  const profW = s => { const x = Math.max(0, Math.min(WN - 1.001, (s - S0) / WD)), i = Math.floor(x), f = x - i; return WGT[i] + (WGT[i + 1] - WGT[i]) * f; };
  const WH_END = profW(WS_END);
  const wInJump = s => s > WJ0 - 2 && s < WJ1 + 2;
  // Isen på vannet: hvor bredt vannet er på hver side
  const wLakeK = s => smooth(WLK0 - 30, WLK0 + 25, s) * (1 - smooth(WLK1 - 25, WLK1 + 30, s));
  const wLakeW = (s, sd) => wLakeK(s) * (sd > 0 ? 24 + 9 * noise(s / 140 + 3) : 52 + 24 * noise(s / 120 + 9));
  const WLAKEY = () => profW((WLK0 + WLK1) / 2);
  // Elva i juvet: går langs veien på høyre side og krysser under brua
  const wRiverU = s => s < WBRc - 70 ? 17 : s > WBRc + 70 ? -18 : 17 - 35 * smooth(WBRc - 70, WBRc + 70, s);
  const wRiverK = s => smooth(WG0 - 40, WG0 + 10, s) * (1 - smooth(WBRc + 80, WBRc + 140, s));
  // ---------- Veiskiller: en alternativ vei ved siden av hovedveien som går sammen igjen ----------
  // Grenen ligger en fast avstand til siden (side * D) og har sin egen høydeprofil.
  const WBRS = [
    { id: 1, key: 'shore', side: 1, D: 54, F: WLK0 - 120, J: WLK1 + 120, L: 200 },
    { id: 2, key: 'bypass', side: -1, D: 40, F: WJ0 - 150, J: WJ1 + 140, L: 140 }
  ];
  const brProf = (b, s) => { const x = Math.max(0, Math.min(b.T.length - 1.001, (s - b.F) / WD)), i = Math.floor(x), f = x - i; return b.T[i] + (b.T[i + 1] - b.T[i]) * f; };
  const offB = (b, s) => s <= b.F || s >= b.J ? 0 : b.side * b.D * smooth(b.F, b.F + b.L, s) * (1 - smooth(b.J - b.L, b.J, s));
  {
    // Grenveien har samme høyde som hovedveien så lenge de ligger oppå hverandre, og skiller lag først når de er godt fra hverandre
    const sep = b => { let a = b.F, e = b.J; for (let s = b.F; s < b.J; s += 0.5) if (Math.abs(offB(b, s)) >= 12) { a = s; break; } for (let s = b.J; s > b.F; s -= 0.5) if (Math.abs(offB(b, s)) >= 12) { e = s; break; } return [a, e]; };
    const b1 = WBRS[0], b2 = WBRS[1], ws = (b, s) => smooth(8, 26, Math.abs(offB(b, s)));
    b1.fn = s => profW(s) + ws(b1, s) * (3.2 + 1.8 * noise(s / 55 + 4));
    const [sS, sE] = sep(b2), hS = profW(sS), hE = profW(sE);
    b2.fn = s => { const lin = hS + (hE - hS) * smooth(sS - 40, sE + 40, s); return profW(s) + (lin - profW(s)) * ws(b2, s); };
    for (const b of WBRS) { const n = Math.ceil((b.J - b.F) / WD) + 2; b.T = new Float32Array(n); for (let i = 0; i < n; i++) b.T[i] = b.fn(b.F + i * WD); }
  }
  let BRA = null;
  const inBr = s => BRA !== null && s > BRA.F && s < BRA.J;
  const setBranchId = id => { BRA = TRACK === 'winter' ? WBRS.find(b => b.id === id) || null : null; };
  function sideW(s, u, bg) {
    const a = Math.abs(u), p = profW(s), sd = u > 0 ? 1 : -1, e = a - 5.0;
    const vil = 1 - smooth(165, 225, s), vid = smooth(WV0 - 60, WV0 + 30, s) * (1 - smooth(WV1 - 10, WV1 + 60, s)), lk = wLakeK(s), zH = s > WASC - 60 ? wZone(s) : null;
    // Brøytekant: snø skjøvet opp langs veikanten
    const jk = smooth(WJ0 - 10, WJ0 + 6, s) * (1 - smooth(WJ1 - 30, WJ1, s)), bk = smooth(WBR0 - 8, WBR0 - 2, s) * (1 - smooth(WBR1 + 2, WBR1 + 8, s));
    const bankH = (0.72 + 0.22 * noise(s * 0.11 + sd * 7)) * (1 - 0.55 * vil) * (1 - 0.75 * lk) * (1 - jk) * (1 - bk) * (zH ? 1 - 0.55 * zH.R - 0.45 * zH.P - 0.3 * zH.G : 1);
    const pk = 0.42 + 0.12 * noise(s * 0.07 + sd), tp = pk + 0.35 + 0.5 * (0.5 + 0.5 * noise(s * 0.09 + sd * 5)), bank = bankH * smooth(0.04, pk, e) * (1 - smooth(tp, tp + 2.4 + 0.8 * noise(s * 0.05 + sd * 3), e)) * (1 + 0.2 * n2(s * 0.35, sd * 3 + e * 0.6) + 0.18 * n2(s * 0.9, e * 1.7 + sd * 5) * smooth(0.3, 1.0, e));
    // Vanlig terreng: småkupert, mer åpent og slakt på vidda
    const w = smooth(5.6, 30, a), rise = Math.max(0, e) * (0.2 + 0.14 * n2(s * 0.006 + sd * 40, 3.1)) * (1 - 0.65 * vid) * (1 - 0.8 * vil);
    const bump = n2(s * 0.03 + sd * 40, u * 0.05) * 3.2 + n2(s * 0.11, u * 0.13 + sd * 40) * 1.0 * smooth(0, 6, e) + n2(s * 0.3 + sd * 40, u * 0.35) * 0.3 * smooth(2, 8, e);
    let t = p * (1 - w) + (bg + 0.4 + rise + bump * (0.5 + 0.5 * smooth(6, 30, e)) * (1 - 0.6 * vil)) * w;
    if (vil > 0) t = t * (1 - vil) + (p + 0.15 + 0.6 * smooth(8, 40, a) * (0.5 + 0.5 * n2(s * 0.02, u * 0.03)) + 6 * smooth(40, 110, a)) * vil;
    // Vannet: flat is innenfor strandlinja, strand og åser utenfor
    if (lk > 0) { const W = wLakeW(s, sd), ly = WLAKEY(); if (W > 6) { const sh = smooth(W - 4, W + 14, a); t = t * (1 - lk * (1 - sh)) + (ly - 0.02) * lk * (1 - sh); t = Math.max(t, ly - 0.02 + Math.max(0, a - W) * 0.32 * lk); } }
    // Akebakken: en lang, slak li på høyre side
    const sk = smooth(WSLED - 30, WSLED + 30, s) * (1 - smooth(WSLED + 160, WSLED + 230, s));
    if (sk > 0 && u > 0) t += sk * Math.max(0, a - 9) * 0.36 * (1 - 0.3 * smooth(40, 70, a));
    // Hoppbakken: bred, jevn bakke med voller på sidene
    if (s > WJ0 - 30 && s < WJ1 + 30) {
      const k = smooth(WJ0 - 30, WJ0, s) * (1 - smooth(WJ1, WJ1 + 30, s)), hw = 15 + 3 * smooth(WLIPS, WLIPS + 40, s);
      const hill = p + Math.max(0, a - hw) * 0.55 + 0.6 * smooth(hw - 1, hw + 2, a);
      t = t * (1 - k) + hill * k;
    }
    // Juvet: bratt bergvegg på venstre side, elva nede til høyre
    const gk = smooth(WG0 - 20, WG0 + 30, s) * (1 - smooth(WBR0 - 20, WBR0 + 5, s));
    if (gk > 0 && u < 0) { const cl = p + Math.max(0, e - 1.5) * (1.9 + 0.5 * n2(s * 0.05, 2)) + 2.5 * n2(s * 0.09, u * 0.15) * smooth(2, 8, e) + 4 * smooth(10, 30, e) * n2(s * 0.02, 7); t = t * (1 - gk) + Math.max(t, cl) * gk; }
    const rk = wRiverK(s);
    if (rk > 0) { const ru = wRiverU(s), dr = Math.abs(u - ru), bed = p - 6.5 - 1.5 * smooth(WBRc - 60, WBRc + 80, s), wall = bed + 0.35 + Math.max(0, dr - 4) * 1.1; if (a > 5.4 || (s > WBR0 - 2 && s < WBR1 + 2)) t = t * (1 - rk) + Math.min(t, Math.max(bed, wall)) * rk; }
    // Høyfjellet etter fjellstua
    if (zH) {
      const z = zH, ee = Math.max(0, e);
      // Morenen: steinete og ujevn
      if (z.M > 0) t += z.M * (1.4 * n2(s * 0.07 + sd * 9, u * 0.09) + 0.6 * n2(s * 0.2, u * 0.25 + sd)) * smooth(1, 7, e);
      // Breen: bred, slak isflate med fjellvegger langt ute
      if (z.G > 0) { const tg = p + 0.25 + ee * 0.05 + 0.6 * n2(s * 0.03 + sd * 4, u * 0.04) * smooth(2, 12, e) + 38 * smooth(55, 105, a) * (0.6 + 0.4 * n2(s * 0.01, sd * 7)); t = t * (1 - z.G) + tg * z.G; }
      // Eggen: terrenget faller bratt av på begge sider
      if (z.R > 0) { const tr = p + 0.2 - Math.max(0, e - 0.9) * (0.95 + 0.35 * n2(s * 0.025, sd * 3)) - 6 * smooth(10, 45, e) + 0.8 * n2(s * 0.12, u * 0.15) * smooth(2, 8, e); t = t * (1 - z.R) + tr * z.R; }
      // Stormen: bergvegg på venstre side, stup på høyre
      if (z.S > 0) { const ts = sd < 0 ? p + Math.max(0, e - 1.2) * (1.5 + 0.5 * n2(s * 0.04, 3)) + 3 * n2(s * 0.08, u * 0.12) * smooth(2, 8, e) : p + 0.2 - Math.max(0, e - 1.4) * (0.75 + 0.3 * n2(s * 0.03, 5)); t = t * (1 - z.S) + ts * z.S; }
      // Toppen: en rund kolle som faller slakt av til alle kanter
      if (z.P > 0) { const tp2 = p + 0.15 - Math.max(0, e - 5) * 0.22 - 10 * smooth(25, 90, a) + 0.4 * n2(s * 0.05, u * 0.06); t = t * (1 - z.P) + tp2 * z.P; }
    }
    // Veiskillene: grenveien skjærer seg gjennom terrenget med egne brøytekanter
    let bankM = bank;
    for (const b of WBRS) {
      if (s <= b.F || s >= b.J) continue;
      const o = offB(b, s); if (Math.abs(o) < 0.05) continue;
      const du = u - o, ad = Math.abs(du), pb = brProf(b, s), wB = 1 - smooth(7.5, 24, ad);
      t = t * (1 - wB) + pb * wB;
      bankM *= smooth(5.2, 8.0, ad);
      const eb = ad - 5.0, pkb = 0.42 + 0.12 * noise(s * 0.07 + 9), tpb = pkb + 0.6, bh = (0.7 + 0.2 * noise(s * 0.11 + 3)) * smooth(0.04, pkb, eb) * (1 - smooth(tpb, tpb + 2.6, eb)) * (1 + 0.2 * n2(s * 0.35, du * 0.6 + 7));
      bankM += bh * smooth(5.5, 8.5, a);
      if (ad <= 5.0) return pb;
    }
    return t + bankM;
  }
  const wRiverBed = s => profW(s) - 6.5 - 1.5 * smooth(WBRc - 60, WBRc + 80, s);
  // Snømenn står der bilen kommer til å kjøre, så man treffer dem
  function wLine(s) { const k = headingW(s + 0.5) - headingW(s - 0.5); return Math.max(-1.6, Math.min(1.6, k * 22)); }
  // Hindringer etter fjellstua: flere, større og verre jo høyere opp du kommer
  function wFeatHard(k, s0, r1, r2, r3) {
    const D = wDiff(s0), tag = wSegAt(s0).tag, q = (r2 + 1) / 2, sd = r3 < 0 ? -1 : 1;
    const drift = () => ({ k, type: 'drift', s0, L: 10 + q * 8 + 10 * D, u: D > 0.55 ? r3 * 0.8 : r3 * 2.2, W: 4.5 + (r3 + 1) + 4 * D, H: 0.25 + 0.12 * q + 0.3 * D });
    const ice = () => ({ k, type: 'ice', s0, L: 14 + q * 10 + 26 * D, u: r3 * Math.max(0, 1.4 - 1.4 * D), W: 7 + 4 * D });
    const whoops = () => ({ k, type: 'whoops', s0, L: 14 + 6 * D, u: 0, W: 8, H: 0.3 + 0.12 * q + 0.32 * D, n: 4 + Math.round(2 * D) });
    const boulder = () => ({ k, type: 'boulder', s0, u: sd * (1.3 + Math.abs(r3) * 1.6), W: 1.5 + q * 0.6 + 1.3 * D, L: 1.5 + 0.7 * D, H: 0.45 + 0.15 * q + 0.5 * D });
    const crev = () => { const full = D > 0.45, st = (profW(s0 + 8) - profW(s0 - 4)) / 12, kL = Math.max(0.4, Math.min(1, 1 - 1.5 * Math.max(0, st - 0.14))); return { k, type: 'crev', s0, L: (0.7 + 0.5 * q + 2.2 * Math.pow(D, 1.15)) * kL, u: full ? 0 : sd * 3.0, W: full ? 10.8 : 4.6, H: 1.3 + 0.7 * D }; };
    const ramp = () => ({ k, type: 'ramp', s0, u: r3 * 1.2, H: 0.9 + q * 0.4 + 0.4 * D, L: 5.5, W: 3.6, snow: true });
    if (r1 < 0.07) return null;
    const x = (r1 - 0.07) / 0.93;
    if (tag === 'ascent') return x < 0.3 ? drift() : x < 0.48 ? whoops() : x < 0.62 ? boulder() : x < 0.76 ? ramp() : x < 0.9 ? ice() : { k, type: 'snowman', s0, u: r3 * 1.5, W: 0.9 };
    if (tag === 'moraine') return x < 0.42 ? boulder() : x < 0.62 ? whoops() : x < 0.8 ? drift() : x < 0.92 ? ice() : crev();
    if (tag === 'glacier') return x < 0.4 ? crev() : x < 0.65 ? ice() : x < 0.8 ? { k, type: 'whoops', ridge: true, s0, L: 3.4, u: 0, W: 12, H: 0.4 + 0.25 * D, n: 1 } : x < 0.92 ? drift() : boulder();
    if (tag === 'ridge') return x < 0.32 ? drift() : x < 0.55 ? ice() : x < 0.72 ? boulder() : x < 0.88 ? whoops() : crev();
    return x < 0.34 ? ice() : x < 0.58 ? drift() : x < 0.76 ? boulder() : x < 0.9 ? crev() : whoops();
  }
  // Ekstra hindring midt i hver bit når det er blitt vanskelig
  function wFeatB(k) {
    const s0 = k * SEG + 46 + hash(k * 5.7 + 4.1) * 6; if (s0 < WHARD0 + 60 || s0 > WPEAK - 40) return null;
    if ((hash(k * 2.3 + 8.8) + 1) / 2 > 0.12 + 0.8 * wDiff(s0)) return null;
    const f = wFeatHard(k, s0, (hash(k * 7.7 + 0.9) + 1) / 2, hash(k * 9.1 + 5.3), hash(k * 4.4 + 7.2)); if (f) f.k2 = 1; return f;
  }
  function wFeat(k) {
    const r1 = (hash(k * 1.91 + 0.2) + 1) / 2, r2 = hash(k * 3.13 + 2.7), r3 = hash(k * 6.1 + 1.9), s0 = k * SEG + 18 + r2 * 10;
    if (s0 < 300 || (s0 > WJ0 - 70 && s0 < WJ1 + 40) || (s0 > WBR0 - 30 && s0 < WBR1 + 20) || (s0 > WLODGE - 40 && s0 < WHARD0) || s0 > WPEAK - 40) return null;
    if (s0 >= WHARD0) return wFeatHard(k, s0, r1, r2, r3);
    const onLake = s0 > WLK0 + 20 && s0 < WLK1 - 20;
    if (onLake) {
      if (r1 < 0.35) return { k, type: 'whoops', ridge: true, s0, L: 3.2, u: 0, W: 12, H: 0.3 + 0.1 * r3, n: 1 };
      if (r1 < 0.6) return { k, type: 'drift', s0, L: 8 + (r2 + 1) * 4, u: r3 * 2.2, W: 4.5 + (r3 + 1), H: 0.18 };
      if (r1 < 0.72) return { k, type: 'ice', s0, L: 18 + (r2 + 1) * 8, u: 0, W: 11 };
      return null;
    }
    const steep = (profW(s0 + 20) - profW(s0)) / 20, deep = s0 > WDRIFT - 40 && s0 < WV1;
    if (r1 < (deep ? 0.38 : 0.2)) return { k, type: 'drift', s0, L: 9 + (r2 + 1) * 5, u: r3 * 2.0, W: 4.2 + (r3 + 1) * 1.3, H: 0.22 + 0.1 * (r2 + 1) };
    if (r1 < 0.36 && steep < 0.15) return { k, type: 'ice', s0, L: 14 + (r2 + 1) * 6, u: r3 * 1.2, W: 6.5 + (r3 + 1) };
    if (r1 < 0.5) return { k, type: 'whoops', s0, L: 14, u: 0, W: 7, H: 0.28, n: 4 };
    if (r1 < 0.62 && steep > -0.05 && steep < 0.12) return { k, type: 'ramp', s0, u: r3 * 1.2, H: 0.9 + (r2 + 1) * 0.3, L: 5.5, W: 3.6, snow: true };
    if (r1 < 0.8) return { k, type: 'snowman', s0, u: wLine(s0) + r3 * 0.5, W: 0.9 };
    return null;
  }
  const wDriftW = (f, s, u) => { const d = s - f.s0; if (d < -2 || d > f.L + 2) return 0; const n = noise(s * 0.5 + u * 0.8) * 0.5; return (1 - smooth(f.W / 2 - 1 + n, f.W / 2 + 0.5 + n, Math.abs(u - f.u))) * (1 - smooth(f.L / 2 - 1.5, f.L / 2 + 1.5, Math.abs(d - f.L / 2))); };
  const wIceW = (f, s, u) => { const d = s - f.s0; if (d < -1 || d > f.L + 1) return 0; const n = noise(s * 0.35 + u * 0.6) * 0.8; return (1 - smooth(f.W / 2 - 1.2 + n, f.W / 2 + 0.3 + n, Math.abs(u - f.u))) * (1 - smooth(f.L / 2 - 2, f.L / 2 + 1, Math.abs(d - f.L / 2))); };
  // Hvor glatt det er (0 = vanlig snø, 1 = blank is)
  function wIce(s, u) {
    if (inBr(s)) return 0;
    let m = s > WLK0 - 5 && s < WLK1 + 5 ? 0.5 * smooth(WLK0 - 5, WLK0 + 8, s) * (1 - smooth(WLK1 - 8, WLK1 + 5, s)) : 0;
    if (s > WGLA - 50 && s < WPEAK) { const z = wZone(s); m = Math.max(m, 0.22 * z.G + (0.18 + 0.3 * wDiff(s)) * z.S + 0.12 * z.R); }
    for (const f of featsNear(s)) if (f.type === 'ice') m = Math.max(m, wIceW(f, s, u));
    return m;
  }
  const prof = x => TRACK === 'fjord' ? profF(x) : TRACK === 'mountain' ? profMt(x) : TRACK === 'winter' ? (inBr(x) ? brProf(BRA, x) : profW(x)) : profM(x);
  const headingMain = s => TRACK === 'fjord' ? headingF(s) : TRACK === 'mountain' ? headingMt(s) : TRACK === 'winter' ? headingW(s) : headingM(s);
  const heading = s => inBr(s) ? headingW(s) + Math.atan((offB(BRA, s + 0.25) - offB(BRA, s - 0.25)) * 2) : headingMain(s);
  function kappa(s) { return heading(s + 0.5) - heading(s - 0.5); }
  let CX = [S0], CZ = [0];
  function ensure(s) { const need = Math.ceil((s - S0) / DS) + 2; while (CX.length < need) { const i = CX.length - 1, h = headingMain(S0 + (i + 0.5) * DS); CX.push(CX[i] + Math.cos(h) * DS); CZ.push(CZ[i] + Math.sin(h) * DS); } }
  function center(s, o) {
    if (s <= S0) { o.x = s; o.z = 0; return o; }
    ensure(s + 1); const f = (s - S0) / DS, i = Math.floor(f), t = f - i;
    o.x = CX[i] + (CX[i + 1] - CX[i]) * t; o.z = CZ[i] + (CZ[i + 1] - CZ[i]) * t;
    if (inBr(s)) { const h = headingW(s), of = offB(BRA, s); o.x -= Math.sin(h) * of; o.z += Math.cos(h) * of; }
    return o;
  }
  // ---------- Hinderløype (bare på Grønne enger) ----------
  const FC = new Map();
  function featAt(k) {
    if (FC.has(k)) return FC.get(k);
    let f = null;
    if (TRACK === 'meadow' && k >= 2 && k * SEG + 18 > M_HARD0) f = mFeatHard(k, (hash(k * 1.31 + 0.7) + 1) / 2, hash(k * 2.17 + 3.1), hash(k * 4.7 + 1.3), k * SEG + 18 + hash(k * 2.17 + 3.1) * 10);
    else if (TRACK === 'meadow' && k >= 2) {
      const r1 = (hash(k * 1.31 + 0.7) + 1) / 2, r2 = hash(k * 2.17 + 3.1), r3 = hash(k * 4.7 + 1.3), s0 = k * SEG + 18 + r2 * 10;
      if (k % 9 === 6) f = { k, type: 'creek', s0, L: 8, u: 0, W: 80 };
      else if (r1 < 0.26) f = (profM(s0 + 16) - profM(s0 - 2)) / 18 > -0.1 ? { k, type: 'ramp', s0, u: r3 * 2.8, H: 1.1 + (r2 + 1) * 0.3, L: 5.5, W: 3.2 } : k % 2 ? { k, type: 'log', s0, u: r3 * 2.0, W: 4.4 + (r2 + 1) * 1.3, H: 0.3 } : { k, type: 'puddle', s0, L: 5.5, u: r3 * 2.8, W: 3.8 };
      else if (r1 < 0.4) f = { k, type: 'log', s0, u: r3 * 2.0, W: 4.4 + (r2 + 1) * 1.3, H: 0.3 };
      else if (r1 < 0.5) f = { k, type: 'whoops', s0, L: 15, u: r3 * 1.2, W: 6.5, H: 0.36, n: 4 };
      else if (r1 < 0.68) { const L = 13 + (r2 + 1) * 4; f = (profM(s0 + L + 16) - profM(s0 + L)) / 16 < 0.16 && (profM(s0 + L) - profM(s0)) / L < 0.16 ? { k, type: 'mud', s0, L, u: r3 * 2.4, W: 4.6 + (r3 + 1) * 1.1 } : { k, type: 'puddle', s0, L: 5, u: r3 * 2.8, W: 3.6 }; }
      else if (r1 < 0.84) f = { k, type: 'puddle', s0, L: 4.5 + (r2 + 1) * 1.6, u: r3 * 2.8, W: 3.0 + (r2 + 1) * 0.8 };
      // Noen få hindringer midt i veien: en stein eller en nedfalt grein på den ene siden
      else if (r1 < 0.9) f = { k, type: 'stone', s0, u: (r3 < 0 ? -1 : 1) * (1.2 + Math.abs(r3) * 1.8), W: 1.3 + (r2 + 1) * 0.45, H: 0.28 };
      else if (r1 < 0.94) f = { k, type: 'log', s0, u: (r3 < 0 ? -1 : 1) * (1.9 + Math.abs(r3) * 1.2), W: 2.4 + (r2 + 1) * 0.5, H: 0.2, branch: true };
    }
    if (TRACK === 'mountain' && k >= 2) {
      const r1 = (hash(k * 1.73 + 0.3) + 1) / 2, r2 = hash(k * 2.91 + 1.7), r3 = hash(k * 5.3 + 2.9), s0 = k * SEG + 18 + r2 * 10, high = profMt(s0) > 950;
      let curvy = false; for (let d = -12; d <= 30; d += 6) if (Math.abs(headingMt(s0 + d + 0.5) - headingMt(s0 + d - 0.5)) > 0.02) curvy = true;
      if (s0 > MS_END - 50 || s0 < MFOREST || curvy || (s0 > MT0 - 20 && s0 < MT1 + 10) || (s0 > MB0 - 25 && s0 < MB1 + 10)) f = null;
      else if (high && r1 < 0.25) f = { k, type: 'snow', s0, L: 9 + (r2 + 1) * 5, u: r3 * 2.0, W: 4.5 + (r3 + 1) * 1.4 };
      else if (r1 < 0.32) f = null;
      else if (r1 < 0.42) f = { k, type: 'stone', s0, u: r3 * Math.max(0.3, mtRH(s0) - 1.0), W: 1.0 + (r2 + 1) * 0.4, H: 0.26 };
      else if (r1 < 0.62) f = { k, type: 'whoops', s0, L: 14, u: 0, W: 6.5, H: 0.24, n: 4 };
      else if (r1 < 0.74 && !high) f = { k, type: 'puddle', s0, L: 4.5 + (r2 + 1) * 1.4, u: r3 * Math.max(0.2, mtRH(s0) - 1.4), W: 2.4 + (r2 + 1) * 0.5 };
    }
    if (TRACK === 'winter' && k >= 2) f = wFeat(k);
    FC.set(k, f); return f;
  }
  // Hindringer på enga etter 2500 m: større, flere og verre
  function mFeatHard(k, r1, r2, r3, s0) {
    const D = mDiff(s0), q = (r2 + 1) / 2, sd = r3 < 0 ? -1 : 1;
    if (s0 > M_FLAT - 50) return null;
    if (k % 9 === 6 || (D > 0.3 && k % 7 === 3)) return { k, type: 'creek', s0, L: 8 + 6 * D, u: 0, W: 80, Dp: 0.5 + 1.0 * D };
    if (r1 < 0.05) return null;
    const x = (r1 - 0.05) / 0.95, sl = (profM(s0 + 16) - profM(s0 - 2)) / 18;
    if (x < 0.2) return { k, type: 'log', s0, u: D > 0.5 ? 0 : r3 * 1.6, W: 4.6 + q * 1.4 + 5 * D, H: 0.3 + 0.2 * D };
    if (x < 0.36) return { k, type: 'boulder', s0, u: sd * (1.2 + Math.abs(r3) * 1.8), W: 1.5 + q * 0.6 + 1.2 * D, L: 1.5 + 0.6 * D, H: 0.4 + 0.15 * q + 0.45 * D };
    if (x < 0.5) return { k, type: 'whoops', s0, L: 15 + 5 * D, u: 0, W: 8, H: 0.36 + 0.1 * q + 0.38 * D, n: 4 + Math.round(2 * D) };
    if (x < 0.62 && sl > -0.1 && sl < 0.25) return { k, type: 'ramp', s0, u: r3 * 2.4, H: 1.1 + q * 0.4 + 0.6 * D, L: 5.5, W: 3.2 };
    if (x < 0.8) return { k, type: 'mud', s0, L: 14 + q * 6 + 18 * D, u: r3 * 2.4 * (1 - D), W: 5.5 + (r3 + 1) + 4 * D, deep: 1 + 0.7 * D };
    if (x < 0.9) return { k, type: 'puddle', s0, L: 6 + q * 3 + 4 * D, u: r3 * 2.4 * (1 - D), W: 4 + 4 * D };
    return { k, type: 'stone', s0, u: sd * (1.2 + Math.abs(r3) * 1.8), W: 1.3 + (r2 + 1) * 0.45 + 0.6 * D, H: 0.28 + 0.25 * D };
  }
  function mFeatB(k) {
    const s0 = k * SEG + 46 + hash(k * 5.7 + 4.1) * 6, D = mDiff(s0); if (D <= 0 || s0 > M_FLAT - 50 || k % 9 === 6 || k % 7 === 3) return null;
    if ((hash(k * 2.3 + 8.8) + 1) / 2 > 0.1 + 0.75 * D) return null;
    const f = mFeatHard(k, 0.06 + 0.94 * (hash(k * 7.7 + 0.9) + 1) / 2, hash(k * 9.1 + 5.3), hash(k * 4.4 + 7.2), s0); if (f) f.k2 = 1; return f;
  }
  const FC2 = new Map();
  function featB(k) { if (FC2.has(k)) return FC2.get(k); let f = null; if (k >= 2) { if (TRACK === 'winter') f = wFeatB(k); else if (TRACK === 'meadow') f = mFeatB(k); } FC2.set(k, f); return f; }
  function featList(k) { const a = featAt(k), b = featB(k); return a && b ? [a, b] : a ? [a] : b ? [b] : []; }
  const _near = [];
  function featsNear(s) { _near.length = 0; if (TRACK === 'winter' && inBr(s)) return _near; const k = Math.floor(s / SEG); for (let j = k - 1; j <= k + 1; j++) { const f = featAt(j); if (f) _near.push(f); const g = featB(j); if (g) _near.push(g); } return _near; }
  function featEnd(f) { return f.s0 + (f.type === 'ramp' ? f.L + 0.9 : f.type === 'log' || f.type === 'stone' ? 0.5 : f.type === 'boulder' ? f.L / 2 : f.type === 'crev' ? f.L + 0.95 : f.L); }
  function featStart(f) { return f.type === 'log' || f.type === 'stone' ? f.s0 - 0.5 : f.type === 'boulder' ? f.s0 - f.L / 2 : f.type === 'crev' ? f.s0 - 3 : f.s0; }
  function pudE(f, s, u) { const a = (s - f.s0 - f.L / 2) / (f.L / 2), b = (u - f.u) / (f.W / 2); return a * a + b * b; }
  function featH(f, s, u) {
    const d = s - f.s0;
    switch (f.type) {
      case 'ramp': {
        if (d < 0 || d > f.L + 0.9) return 0;
        const lat = 1 - smooth(f.W / 2 - 0.45, f.W / 2 + 0.25, Math.abs(u - f.u)); if (lat <= 0) return 0;
        return lat * (d <= f.L ? f.H * Math.pow(d / f.L, 1.6) : f.H * (1 - (d - f.L) / 0.9));
      }
      case 'stone': {
        if (Math.abs(d) > 0.75) return 0;
        const e = (d / 0.75) ** 2 + ((u - f.u) / (f.W / 2)) ** 2; return e < 1 ? f.H * Math.sqrt(1 - e) : 0;
      }
      case 'snow': case 'ice': case 'snowman': return 0;
      case 'boulder': {
        const hl = f.L / 2; if (Math.abs(d) > hl) return 0;
        const e = (d / hl) ** 2 + ((u - f.u) / (f.W / 2)) ** 2; return e < 1 ? f.H * Math.pow(1 - e, 0.42) : 0;
      }
      case 'crev': {
        // Sprekk i breen: en liten snøkant før, så et gap med is i bunnen og en bratt kant opp igjen
        if (d < -3 || d > f.L + 0.9) return 0;
        const lat = 1 - smooth(f.W / 2 - 0.35, f.W / 2 + 0.05, Math.abs(u - f.u)); if (lat <= 0) return 0;
        if (d < 0) return lat * 0.32 * Math.sin((d + 3) / 3 * Math.PI / 2);
        const h = d < 0.18 ? 0.32 - (f.H + 0.32) * smooth(0, 0.18, d) : d < f.L ? -f.H : -f.H * (1 - smooth(f.L, f.L + 0.9, d));
        return lat * h;
      }
      case 'drift': { if (d < -1 || d > f.L + 1) return 0; const lat = 1 - smooth(f.W / 2 - 0.8, f.W / 2 + 0.6, Math.abs(u - f.u)), sn = Math.sin(Math.max(0, Math.min(1, (d + 1) / (f.L + 2))) * Math.PI); return f.H * sn * sn * lat; }
      case 'log': {
        if (Math.abs(d) > 0.5) return 0;
        const lat = 1 - smooth(f.W / 2 - 0.25, f.W / 2 + 0.1, Math.abs(u - f.u)), c = Math.cos(d / 0.5 * Math.PI / 2);
        return f.H * c * c * lat;
      }
      case 'whoops': {
        if (d < 0 || d > f.L) return 0;
        const lat = 1 - smooth(f.W / 2 - 0.6, f.W / 2 + 0.6, Math.abs(u - f.u)), sn = Math.sin(d / f.L * f.n * Math.PI);
        return f.H * sn * sn * lat;
      }
      case 'puddle': { const e = pudE(f, s, u); return e < 1.3 ? -0.09 * (1 - smooth(0.6, 1.3, e)) : 0; }
      case 'mud': { if (d < 0 || d > f.L) return 0; return -0.04 * (1 - smooth(f.W / 2 - 1, f.W / 2 + 0.5, Math.abs(u - f.u))) * Math.sin(d / f.L * Math.PI); }
      case 'creek': { if (d < -1.5 || d > f.L + 1.5) return 0; const t = (d + 1.5) / (f.L + 3), sn = Math.sin(t * Math.PI); return -(f.Dp || 0.5) * sn * sn; }
    }
    return 0;
  }
  function featSum(s, u, solid) { let h = 0; for (const f of featsNear(s)) { if (!solid && (f.type === 'ramp' || f.type === 'log' || f.type === 'stone' || f.type === 'boulder')) continue; h += featH(f, s, u); } return h; }
  function groundAt(s, u) { if (TRACK === 'mountain' && Math.abs(u) > mtRH(s)) return sideH(s, u, 0); return prof(s) + (TRACK !== 'fjord' ? featSum(s, u, true) : 0); }
  function groundVis(s, u) { if (TRACK === 'mountain' && Math.abs(u) > mtRH(s)) return sideH(s, u, 0); return prof(s) + (TRACK !== 'fjord' ? featSum(s, u, false) : 0); }
  function dip(s) { if (TRACK !== 'meadow') return 0; let h = 0; for (const f of featsNear(s)) if (f.type === 'creek') h += featH(f, s, 0); return h; }
  function snowW(f, s, u) { const d = s - f.s0; if (d < -2 || d > f.L + 2) return 0; const n = noise(s * 0.5 + u * 0.8) * 0.5; return (1 - smooth(f.W / 2 - 1 + n, f.W / 2 + 0.5 + n, Math.abs(u - f.u))) * (1 - smooth(f.L / 2 - 1.5, f.L / 2 + 1.5, Math.abs(d - f.L / 2))); }
  const _sw = { t: 0, w: 0 };
  function surfAt(s, u) {
    if (TRACK === 'fjord') return null;
    if (TRACK === 'winter') {
      let dw = 0; for (const f of featsNear(s)) if (f.type === 'drift') dw = Math.max(dw, wDriftW(f, s, u));
      if (dw > 0.2) { _sw.t = 3; _sw.w = dw; return _sw; }
      const iw = wIce(s, u); if (iw > 0.15) { _sw.t = 4; _sw.w = iw; return _sw; }
      return null;
    }
    for (const f of featsNear(s)) {
      const d = s - f.s0;
      if (f.type === 'snow') { const w = snowW(f, s, u); if (w > 0.2) return { t: 3, w }; continue; }
      if (f.type === 'mud') { if (d < -1 || d > f.L + 1) continue; const w = (1 - smooth(f.W / 2 - 1.2, f.W / 2 + 0.4, Math.abs(u - f.u))) * (1 - smooth(f.L / 2 - 1.5, f.L / 2 + 1, Math.abs(d - f.L / 2))); if (w > 0.15) return { t: 1, w: w * (f.deep || 1) }; }
      else if (f.type === 'puddle') { const e = pudE(f, s, u); if (e < 1) return { t: 2, w: Math.min(1, (1 - e) * 2) }; }
      else if (f.type === 'creek') { if (d > 0.5 && d < f.L - 0.5) return { t: 2, w: 1 }; }
    }
    return null;
  }
  // Hvor mye gjørme som skal tegnes på bakken (0–1)
  function snowAt(s, u) { if (TRACK === 'winter') { let m = 0; for (const f of featsNear(s)) if (f.type === 'drift') m = Math.max(m, wDriftW(f, s, u)); return m; } if (TRACK !== 'mountain') return 0; let m = 0; for (const f of featsNear(s)) if (f.type === 'snow') m = Math.max(m, snowW(f, s, u)); return m; }
  function mudW(s, u) {
    if (TRACK === 'fjord' || TRACK === 'winter') return 0;
    let m = 0;
    for (const f of featsNear(s)) {
      const d = s - f.s0;
      if (f.type === 'mud') { if (d < -2.5 || d > f.L + 2.5) continue; const n = noise(s * 0.7 + u * 0.9) * 0.6; m = Math.max(m, (1 - smooth(f.W / 2 - 1.4 + n, f.W / 2 + 0.6 + n, Math.abs(u - f.u))) * (1 - smooth(f.L / 2 - 1.5, f.L / 2 + 2, Math.abs(d - f.L / 2)))); }
      else if (f.type === 'puddle') { const e = pudE(f, s, u); m = Math.max(m, 1 - smooth(0.9, 2.2 + noise(s + u) * 0.5, e)); }
      else if (f.type === 'creek') { m = Math.max(m, 1 - smooth(f.L / 2 + 0.5, f.L / 2 + 3.5 + noise(u * 0.4) * 1.5, Math.abs(d - f.L / 2))); }
      else if (f.type === 'ramp' || f.type === 'whoops') { if (d > -2 && d < (f.L || 6) + 3) m = Math.max(m, 0.35 * (1 - smooth(f.W / 2, f.W / 2 + 1.5, Math.abs(u - f.u)))); }
    }
    return m;
  }
  function bgH(s) { let t = 0; for (let k = -3; k <= 3; k++) t += prof(s + k * 5); return t / 7; }
  const _mc = { x: 0, z: 0 };
  function sideH(s, u, bg) {
    const a = Math.abs(u), p = prof(s);
    if (TRACK === 'winter') { if (a <= 5.0) return p; return sideW(s, inBr(s) ? u + offB(BRA, s) : u, bg); }
    if (a <= (TRACK === 'mountain' ? mtRH(s) : 5.6)) return p + dip(s);
    if (TRACK === 'mountain') {
      center(s, _mc); const h = heading(s), t = mtT(_mc.x - Math.sin(h) * u, _mc.z + Math.cos(h) * u), rh = mtRH(s);
      if (mtInBridge(s) || mtInTunnel(s)) return a <= rh + 0.6 ? p : t;
      return p + (t - p) * smooth(rh, rh + 3, a);
    }
    if (TRACK === 'fjord') {
      if (u < 0) { const e = a - 5.6; return p + 0.25 + Math.pow(e, 1.2) * 0.95 + noise(s / 14 + u * 0.2) * 1.5 * smooth(0, 6, e); }
      const w = smooth(5.8, 30, a);
      return p * (1 - w) + (SEA - 3.5) * w + noise(s / 18 + u * 0.15 + 7) * 3 * w * (1 - w);
    }
    const w = smooth(5.6, 26, a);
    // Ujevnt terreng: små hauger, søkk og skrenter i stedet for jevne skråplan
    const sd = u > 0 ? 40 : 0, e = a - 5.6, rise = e * (0.24 + 0.16 * n2(s * 0.008 + sd, 3.1)), bump = n2(s * 0.045 + sd, u * 0.07) * 2.6 + n2(s * 0.13, u * 0.16 + sd) * 0.9 * smooth(0, 6, e) + n2(s * 0.35 + sd, u * 0.4) * 0.25 * smooth(2, 8, e);
    return p * (1 - w) + (bg + 0.5 + rise + bump * (0.6 + 0.4 * smooth(6, 20, e))) * w + dip(s) * (1 + 0.5 * w);
  }
  function contact(px, py, u) {
    const h = groundAt(px, u), s = (groundAt(px + 0.05, u) - groundAt(px - 0.05, u)) / 0.1, k = 1 / Math.sqrt(1 + s * s);
    return { d: (py - h) * k, nx: -s * k, ny: k, tx: k, ty: s * k };
  }
  // Avstand fra hodet til bakken (brukt der bakken er så bratt at en rett linje gir feil, som ved en sprekk)
  function headDist(px, py, u) {
    const g0 = groundAt(px, u); if (py < g0) return -1;
    let m = 1e9, x0 = px - 0.7, y0 = groundAt(x0, u);
    for (let i = 1; i <= 7; i++) { const x1 = px - 0.7 + i * 0.2, y1 = groundAt(x1, u), dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy + 1e-9))); m = Math.min(m, Math.hypot(x0 + dx * t - px, y0 + dy * t - py)); x0 = x1; y0 = y1; }
    return m;
  }
  function setTrack(t) { BRA = null; TRACK = t === 'fjord' || t === 'mountain' || t === 'winter' ? t : 'meadow'; CX = [S0]; CZ = [0]; FC.clear(); FC2.clear(); if (TRACK === 'mountain') mtBuild(); }
  // ---------- Kjøretøy ----------
  const SPECS = {
    car: {
      M: 10, I: 10.8, MW: 1.3, R: 0.45, anch: [[-1.15, -0.35], [1.2, -0.35]], comp: 0.4, ext: 0.34, wb: 2.35, halfW: 1.15,
      hull: [[-1.98, -0.22], [-1.98, 0.46], [-1.9, 1.38], [0.44, 1.38], [0.64, 0.52], [2.02, 0.47], [2.2, -0.2], [1.6, -0.3], [0.0, -0.32], [-1.6, -0.28]],
      head: [-0.3, 1.36], headR: 0.06
    },
    bike: {
      M: 7, I: 2.95, MW: 0.9, R: 0.42, anch: [[-0.75, -0.32], [0.8, -0.32]], comp: 0.3, ext: 0.28, wb: 1.55, halfW: 0.4,
      hull: [[-1.28, 0.55], [-0.95, 0.36], [-0.4, -0.31], [0.3, -0.33], [0.62, 0.3], [0.48, 0.8], [-0.3, 0.92]],
      head: [0.16, 1.3], headR: 0.24
    },
    racer: {
      M: 8.5, I: 7.6, MW: 1.0, R: 0.4, anch: [[-1.2, -0.12], [1.15, -0.12]], comp: 0.24, ext: 0.24, wb: 2.35, halfW: 0.9,
      hull: [[-2.02, -0.08], [-1.95, 0.3], [-1.55, 0.55], [-1.0, 0.55], [0.2, 0.6], [0.45, 1.02], [1.6, 0.62], [1.96, -0.12], [1.5, -0.2], [0.0, -0.2], [-1.6, -0.15]],
      head: [-0.56, 1.26], headR: 0.2
    },
    // Traktor: store bakhjul, små forhjul, tung og seig
    tractor: {
      M: 12.5, I: 15, MW: 1.6, R: 0.78, Rw: [0.78, 0.44], anch: [[-0.95, -0.05], [1.25, -0.39]], comp: 0.22, ext: 0.2, wb: 2.2, halfW: 1.0,
      hull: [[-1.5, -0.3], [-1.5, 0.3], [-1.15, 2.3], [0.15, 2.3], [0.15, 0.6], [2.05, 0.55], [2.6, 0.0], [2.5, -0.38], [0.6, -0.45], [-0.6, -0.4]],
      head: [-0.5, 2.25], headR: 0.06
    },
    // Monstertruck: enorme hjul og myk, lang fjæring
    monster: {
      M: 12, I: 14, MW: 1.9, R: 0.85, anch: [[-1.25, -0.6], [1.3, -0.6]], comp: 0.6, ext: 0.55, wb: 2.55, halfW: 1.3,
      hull: [[-2.15, 0.1], [-2.15, 0.85], [-0.95, 0.88], [-0.9, 1.85], [0.15, 1.85], [0.75, 0.92], [2.15, 0.72], [2.22, 0.12], [0.0, -0.2], [-1.6, -0.2]],
      head: [-0.35, 1.85], headR: 0.06
    },
    // Snøscooter: belte bak og ski foran, glimrende grep på snø og is
    sled: {
      M: 6.5, I: 4.6, MW: 0.8, R: 0.32, Rw: [0.32, 0.22], anch: [[-0.7, -0.22], [0.75, -0.32]], comp: 0.24, ext: 0.2, wb: 1.45, halfW: 0.55, snowK: true,
      hull: [[-1.3, -0.15], [-1.3, 0.3], [-0.2, 0.48], [0.3, 0.75], [0.95, 0.65], [1.4, 0.1], [0.7, -0.35], [-0.9, -0.3]],
      head: [-0.2, 1.3], headR: 0.22
    }
  };
  function params(type, L) {
    if (type === 'bike') return {
      torque: 21 + 4.5 * L.motor, maxSpeed: 14 + 1.9 * L.motor, kSus: 165 + 20 * L.fjaering, cSus: 12.5 + 1.7 * L.fjaering,
      grip: 1.05 + 0.1 * L.dekk, front: 0, react: 0.34 - 0.022 * L.balanse, fuelMax: 30 + 6 * L.tank, air: SPECS.bike.I * (5.6 + 1.05 * L.luft), drag: 0.02
    };
    if (type === 'racer') return {
      torque: 27 + 5.5 * L.motor, maxSpeed: 17 + 1.6 * L.motor + 0.9 * L.aero, kSus: 260 + 30 * L.fjaering, cSus: 19 + 2.4 * L.fjaering,
      grip: 1.08 + 0.1 * L.dekk, front: 0, react: 0.2, fuelMax: 32 + 6 * L.tank, air: SPECS.racer.I * (4.4 + 0.9 * L.luft), drag: 0.02 - 0.0015 * L.aero
    };
    if (type === 'tractor') return {
      torque: 100 + 12 * L.motor, maxSpeed: 9.5 + 1.25 * L.motor, kSus: 420 + 35 * L.fjaering, cSus: 28 + 2.5 * L.fjaering,
      grip: 1.28 + 0.1 * L.dekk, front: 0.09 * L.firehjul, react: 0.14, fuelMax: 42 + 8 * L.tank, air: SPECS.tractor.I * (3.3 + 0.75 * L.luft), drag: 0.03
    };
    if (type === 'monster') return {
      torque: 74 + 9 * L.motor, maxSpeed: 15 + 1.6 * L.motor, kSus: 190 + 20 * L.fjaering, cSus: 15 + 1.8 * L.fjaering,
      grip: 1.12 + 0.1 * L.dekk, front: 0.1 * L.firehjul, react: 0.3, fuelMax: 34 + 7 * L.tank, air: SPECS.monster.I * (4.0 + 0.85 * L.luft), drag: 0.024
    };
    if (type === 'sled') return {
      torque: 24 + 4.6 * L.motor, maxSpeed: 16 + 2.0 * L.motor, kSus: 150 + 18 * L.fjaering, cSus: 11 + 1.5 * L.fjaering,
      grip: 1.15 + 0.1 * L.belte, front: 0, react: 0.3 - 0.02 * L.balanse, fuelMax: 30 + 6 * L.tank, air: SPECS.sled.I * (5.2 + 1.0 * L.luft), drag: 0.02
    };
    return {
      torque: 34 + 6 * L.motor, maxSpeed: 13 + 1.7 * L.motor, kSus: 230 + 26 * L.fjaering, cSus: 19 + 2.4 * L.fjaering,
      grip: 1.08 + 0.11 * L.dekk, front: 0.1 * L.firehjul, react: 0.25, fuelMax: 35 + 7 * L.tank, air: SPECS.car.I * (4.6 + 0.9 * L.luft), drag: 0.02
    };
  }
  function newVehicle(type, x) {
    const S = SPECS[type], y = prof(x) - S.anch[0][1] + S.R + 0.04;
    return { type, spec: S, x, y, vx: 0, vy: 0, a: 0, w: 0, u: 0, psi: 0, steer: 0, yaw: 0, wall: 0, headHit: false, impact: 0, scrape: 0, mud: 0, water: 0, snow: 0, ice: 0,
      wh: S.anch.map(([ax, ay]) => ({ x: x + ax, y: y + ay, vx: 0, vy: 0, om: 0, rot: 0, on: false, slip: 0 })) };
  }
  function step(v, P, dt, gas, brk, hasFuel, steer, sIn = 0) {
    const S = v.spec, U = v.u, gBase = (TRACK === 'fjord' ? 1.18 : TRACK === 'mountain' ? 1.06 : 1) * (1 - 0.27 * ENV.wet);
    let ca = Math.cos(v.a), sa = Math.sin(v.a);
    v.vy -= G * dt;
    let anyOn = false;
    for (let i = 0; i < 2; i++) {
      const wh = v.wh[i], lx = S.anch[i][0], ly = S.anch[i][1];
      const rx = lx * ca - ly * sa, ry = lx * sa + ly * ca;
      const dx = v.x + rx - wh.x, dy = v.y + ry - wh.y;
      const dvx = v.vx - v.w * ry - wh.vx, dvy = v.vy + v.w * rx - wh.vy;
      const dl = dx * ca + dy * sa, du = -dx * sa + dy * ca, dvl = dvx * ca + dvy * sa, dvu = -dvx * sa + dvy * ca;
      const fl = KLAT * dl + CLAT * dvl;
      let fu = P.kSus * du + P.cSus * dvu;
      if (du < -S.comp) fu += 3000 * (du + S.comp) + 60 * dvu;
      if (du > S.ext) fu += 3000 * (du - S.ext) + 60 * dvu;
      wh.n = Math.max(0, -fu);
      const fx = fl * ca - fu * sa, fy = fl * sa + fu * ca;
      wh.vx += fx / S.MW * dt; wh.vy += fy / S.MW * dt - G * dt;
      v.vx -= fx / S.M * dt; v.vy -= fy / S.M * dt;
      v.w += (rx * -fy - ry * -fx) / S.I * dt;
      if (wh.on) anyOn = true;
    }
    const RW = S.Rw || [S.R, S.R], IWs = [0.6 * S.MW * RW[0] * RW[0], 0.6 * S.MW * RW[1] * RW[1]];
    for (let i = 0; i < 2; i++) {
      const wh = v.wh[i], share = i === 0 ? 1 : P.front * 0.8, IW = IWs[i], maxOm = P.maxSpeed / RW[i];
      if (gas && hasFuel) { if (share > 0) wh.om += P.torque * share / IW * dt * Math.max(0, 1 - wh.om / maxOm); }
      else if (brk) {
        if (wh.om > 0.3) wh.om = Math.max(0, wh.om - 70 * dt);
        else if (hasFuel && share > 0) wh.om -= P.torque * share * 0.7 / IW * dt * Math.max(0, 1 + wh.om / (maxOm * 0.35));
      } else wh.om *= 1 - 0.3 * dt;
    }
    const dir = gas ? 1 : brk ? -1 : 0;
    if (dir) { if (!anyOn) v.w += dir * P.air / S.I * dt; else if (hasFuel) v.w += dir * P.torque * P.react / S.I * dt; }
    v.w *= 1 - 0.4 * dt; v.w = Math.max(-8, Math.min(8, v.w)); v.vx *= 1 - (P.drag + 0.0006 * Math.abs(v.vx)) * dt;
    v.x += v.vx * dt; v.y += v.vy * dt; v.a += v.w * dt;
    for (const wh of v.wh) { wh.x += wh.vx * dt; wh.y += wh.vy * dt; wh.rot += wh.om * dt; }
    let drag = 0;
    for (let wi = 0; wi < 2; wi++) {
      const wh = v.wh[wi], Ri = RW[wi], IW = IWs[wi];
      const c = contact(wh.x, wh.y, U), pen = Ri - c.d;
      wh.on = false; wh.slip = 0;
      if (pen > 0) {
        wh.on = true; wh.x += c.nx * pen; wh.y += c.ny * pen;
        const vn = wh.vx * c.nx + wh.vy * c.ny;
        if (vn < 0) { wh.vx -= vn * c.nx; wh.vy -= vn * c.ny; if (-vn > v.impact) v.impact = -vn; }
        let gm = gBase;
        const sf = surfAt(wh.x, U);
        if (sf) {
          if (sf.t === 1) { gm *= 1 - 0.25 * sf.w; if (Math.min(1, sf.w) > v.mud) v.mud = Math.min(1, sf.w); drag = Math.max(drag, 0.9 * sf.w); }
          else if (sf.t === 3) { gm *= 1 - 0.42 * sf.w; if (sf.w > v.snow) v.snow = sf.w; if (TRACK === 'winter') drag = Math.max(drag, (0.7 + 0.06 * Math.abs(v.vx)) * sf.w * (S.snowK ? 0.15 : 1)); }
          else if (sf.t === 4) { gm *= 1 - 0.72 * sf.w; if (sf.w > v.ice) v.ice = sf.w; }
          else { gm *= 0.8; if (sf.w > v.water) v.water = sf.w; drag = Math.max(drag, (1.4 + 0.2 * Math.abs(v.vx)) * sf.w); }
        }
        if (S.snowK) { if (TRACK === 'winter') gm = Math.max(gm, gBase * 1.2); else if (!sf || sf.t !== 3) { gm *= 0.7; drag = Math.max(drag, 0.75); } }
        const vt = wh.vx * c.tx + wh.vy * c.ty, slip = vt - wh.om * Ri;
        wh.slip = slip;
        let j = -slip / (1 / S.MW + Ri * Ri / IW);
        const cap = P.grip * gm * (Math.min(wh.n || 0, S.M * G * 0.9) * 0.85 + (S.M / 2) * G * 0.15 + S.MW * G) * dt * 1.6;
        j = Math.max(-cap, Math.min(cap, j));
        wh.vx += j / S.MW * c.tx; wh.vy += j / S.MW * c.ty; wh.om -= j * Ri / IW;
      }
    }
    if (drag > 0) { const d = Math.min(Math.abs(v.vx), drag * dt) * Math.sign(v.vx); v.vx -= d; for (const wh of v.wh) wh.vx -= d; }
    ca = Math.cos(v.a); sa = Math.sin(v.a);
    for (const [lx, ly] of S.hull) {
      const rx = lx * ca - ly * sa, ry = lx * sa + ly * ca;
      const c = contact(v.x + rx, v.y + ry, U);
      if (c.d < 0) {
        v.x -= c.nx * c.d; v.y -= c.ny * c.d;
        const vpx = v.vx - v.w * ry, vpy = v.vy + v.w * rx, vn = vpx * c.nx + vpy * c.ny;
        if (vn < 0) {
          if (-vn > v.scrape) v.scrape = -vn;
          const rn = rx * c.ny - ry * c.nx, j = -vn * 1.05 / (1 / S.M + rn * rn / S.I);
          v.vx += c.nx * j / S.M; v.vy += c.ny * j / S.M; v.w += rn * j / S.I;
          const vt = (v.vx - v.w * ry) * c.tx + (v.vy + v.w * rx) * c.ty, rt = rx * c.ty - ry * c.tx;
          let jt = -vt / (1 / S.M + rt * rt / S.I); const lim = 0.6 * j;
          jt = Math.max(-lim, Math.min(lim, jt));
          v.vx += c.tx * jt / S.M; v.vy += c.ty * jt / S.M; v.w += rt * jt / S.I;
        }
      }
    }
    // Styring: automatisk langs veien (Hill Climb), men grepet setter en grense.
    // Kjører du for fort inn i en krapp sving, klarer ikke dekkene å holde svingen og bilen sklir utover.
    const onG = v.wh[0].on || v.wh[1].on;
    const dmax = 0.52 / (1 + Math.abs(v.vx) / 14) * (1 - 0.25 * ENV.wet);
    v.skid = 0;
    if (steer === 'auto') {
      const k = kappa(v.x), vv = Math.max(0.6, Math.abs(v.vx)), sv = v.vx >= 0 ? 1 : -1;
      const lim = TRACK === 'mountain' ? Math.max(0.2, mtRH(v.x) - S.halfW * 0.7) : HALF - S.halfW - 0.4;
      // Du styrer selv; hjelperen følger svingene og holder bilen der du slapp rattet
      if (v.lane === undefined) v.lane = v.u;
      let psiD;
      if (Math.abs(sIn) > 0.02) { psiD = sIn * sv * (0.2 + 0.28 / (1 + vv / 6)); v.lane = v.u; }
      else { v.lane = Math.max(-lim * 1.05, Math.min(lim * 1.05, v.lane)); psiD = Math.max(-0.28, Math.min(0.28, (v.lane - v.u) * 0.32 * sv)); }
      const yawD = k * v.vx + (psiD - v.psi) * 3.4;
      const amax = 6.8 * P.grip * gBase * (TRACK === 'winter' ? (S.snowK ? 1.15 : 1 - 0.62 * wIce(v.x, v.u)) : 1), yMax = Math.min(amax / vv, vv / S.wb * Math.tan(dmax));
      if (onG) { v.yaw = Math.max(-yMax, Math.min(yMax, yawD)); v.skid = Math.max(0, Math.abs(k * v.vx) - yMax) * vv; }
      else v.yaw *= 1 - 3 * dt;
      const st = Math.max(-1, Math.min(1, Math.atan(v.yaw * S.wb / vv) / 0.52 * sv));
      v.steer += (st - v.steer) * Math.min(1, dt * 7);
    } else {
      v.steer += ((steer || 0) - v.steer) * Math.min(1, dt * 7);
      if (onG) { v.yaw = v.vx / S.wb * Math.tan(v.steer * dmax); if (!steer) v.psi *= 1 - 2 * dt; }
      else v.yaw *= 1 - 3 * dt;
    }
    v.psi += (v.yaw - kappa(v.x) * v.vx) * dt;
    if (v.psi > 1) v.psi = 1; else if (v.psi < -1) v.psi = -1;
    v.u += v.vx * Math.tan(v.psi) * dt;
    // Utenfor veikanten på fjellet: skråningen drar bilen videre utfor
    if (TRACK === 'mountain' && Math.abs(v.u) > mtRH(v.x) + 0.4) { const sg = Math.sign(v.u); v.u += sg * (1.2 + Math.abs(v.vx) * 0.15) * dt; v.vy -= 2.5 * dt; }
    let umP = HALF - S.halfW, umN = umP;
    if (TRACK === 'mountain') { const m = mtRH(v.x) - S.halfW * 0.85, op = mtProt(v.x) ? m : 99; if (mtUp(v.x) > 0) { umP = m; umN = op; } else { umN = m; umP = op; } }
    if (v.u > umP || v.u < -umN) {
      const sg = v.u > 0 ? 1 : -1; v.u = sg > 0 ? umP : -umN;
      const into = v.vx * Math.sin(v.psi) * sg;
      if (into > 0) { if (into > v.wall) v.wall = into; v.psi *= -0.25; }
      if (steer === 'auto') v.psi *= 1 - Math.min(1, 4 * dt);
      const f = 1 - 0.6 * dt; v.vx *= f; for (const wh of v.wh) wh.vx *= f;
    }
    const hx = v.x + S.head[0] * ca - S.head[1] * sa, hy = v.y + S.head[0] * sa + S.head[1] * ca;
    if (contact(hx, hy, U).d < S.headR && headDist(hx, hy, U) < S.headR) v.headHit = true;
  }
  return { G, STARTX, HALF, SEA, SEG, ENV, hash, noise, smooth, prof, ground: prof, heading, kappa, center, featAt, featB, featList, featsNear, MEAD: { HARD0: M_HARD0, END: M_END, FLAT: M_FLAT, diff: mDiff }, featStart, featEnd, featH, groundAt, groundVis, dip, surfAt, mudW, bgH, sideH, contact, setTrack, get track() { return TRACK; }, n2, ridged, snowAt, MT: { RH: mtRH, PROT: mtProt, T0: MT0, T1: MT1, B0: MB0, B1: MB1, Bc: MBc, L0: ML0, L1: ML1, SUM: MSUM, FOREST: MFOREST, S_END: MS_END, S_MIN: MS_MIN, END: MROUTE_END, H_END: MH_END, BASE: MBASE, G: MTG, T: mtT, TV: mtTVis, near: mtNear, up: mtUp, inTunnel: mtInTunnel, inBridge: mtInBridge, get AX() { return MTG.cx || 0; }, get AZ() { return MTG.cz || 0; } }, WT: { BASE: WBASE, S_END: WS_END, END: WROUTE_END, H_END: WH_END, J0: WJ0, J1: WJ1, LIP: WLIPS, JLIP, JXK, LK0: WLK0, LK1: WLK1, LAKEY: WLAKEY, lakeW: wLakeW, lakeK: wLakeK,
      G0: WG0, BR0: WBR0, BR1: WBR1, BRc: WBRc, riverU: wRiverU, riverK: wRiverK, riverBed: wRiverBed, V0: WV0, V1: WV1, LODGE: WLODGE, SLED: WSLED, FOREST: WFOREST, BIRCH: WBIRCH, DRIFT: WDRIFT,
      side: sideW, ice: wIce, BRS: WBRS, off: offB, brProf, driftW: wDriftW, iceW: wIceW, line: wLine, inJump: wInJump, tagAt: s => s >= WROUTE_END ? 'peak' : s <= S0 ? 'village' : wSegAt(s).tag, LODGE_END: WLODGE_END, PEAK: WPEAK, ASC: WASC, MOR: WMOR, GLA: WGLA, RID: WRID, STO: WSTO, HARD0: WHARD0, diff: wDiff, zone: wZone, jumpH },
    setBranchId, brId: () => BRA ? BRA.id : 0, inBr,
    MOH0: () => TRACK === 'fjord' ? -SEA : TRACK === 'mountain' ? MBASE : TRACK === 'winter' ? WBASE : 180, SPECS, params, newVehicle, step, roadHalf: s => TRACK === 'mountain' ? mtRH(s) : 5.0 };
})();

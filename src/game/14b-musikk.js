// ================= Musikk: egen melodi for hver bane, som bygger seg opp med fart og hopp =================
// Alt er komponert for spillet og spilles av små synthinstrumenter i nettleseren.
const MUS = { out: null, L: [], next: 0, step: 0, key: '', timer: 0, inten: 0.3, air: 0 };
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function musStart() {
  if (!AU.ctx || MUS.out) return;
  const c = AU.ctx;
  MUS.out = c.createGain(); MUS.out.gain.value = 0; MUS.out.connect(AU.master);
  // Romklang: kunstig etterklang laget av støy som dør ut
  const len = Math.round(c.sampleRate * 2.4), ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  const rev = c.createConvolver(); rev.buffer = ir; MUS.revG = c.createGain(); MUS.revG.gain.value = 0.32; rev.connect(MUS.revG); MUS.revG.connect(MUS.out);
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.connect(MUS.out);
  for (let i = 0; i < 4; i++) { const g = c.createGain(); g.gain.value = i === 0 ? 1 : 0; g.connect(comp); const s = c.createGain(); s.gain.value = [0.35, 0.45, 0.12, 0.5][i]; g.connect(s); s.connect(rev); MUS.L.push(g); }
  MUS.next = c.currentTime + 0.15;
  MUS.timer = setInterval(musTick, 40);
  musVolume();
}
function musVolume() { if (!MUS.out) return; MUS.out.gain.setTargetAtTime(save.set.sound ? (save.set.mvol ?? 0.5) * 0.55 : 0, AU.ctx.currentTime, 0.3); }
// ---------- Instrumenter ----------
function mEnv(g, t, a, peak, d, sus = 0.0001) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a); g.gain.exponentialRampToValueAtTime(Math.max(sus, 0.0001), t + a + d); }
function mOsc(t, type, f, dur, dest, det = 0) { const o = AU.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(dest); o.start(t); o.stop(t + dur + 0.05); return o; }
function iPluck(t, m, d, v, out) {
  const c = AU.ctx, g = c.createGain(), f = c.createBiquadFilter(), fr = mtof(m); f.type = 'lowpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(Math.min(9000, fr * 9), t); f.frequency.exponentialRampToValueAtTime(fr * 1.6, t + 0.25);
  mEnv(g, t, 0.004, v, d + 0.25); f.connect(g); g.connect(out);
  mOsc(t, 'triangle', fr, d + 0.3, f); mOsc(t, 'sawtooth', fr, d + 0.3, f, 6);
}
function iFiddle(t, m, d, v, out) {
  const c = AU.ctx, g = c.createGain(), f = c.createBiquadFilter(), fr = mtof(m); f.type = 'lowpass'; f.frequency.value = Math.min(5200, fr * 5); f.Q.value = 0.9;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.05); g.gain.setValueAtTime(v, t + Math.max(0.06, d - 0.08)); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.12);
  f.connect(g); g.connect(out);
  const o = mOsc(t, 'sawtooth', fr, d + 0.15, f), o2 = mOsc(t, 'sawtooth', fr, d + 0.15, f, -7), lfo = c.createOscillator(), lg = c.createGain();
  lfo.frequency.value = 5.6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(fr * 0.007, t + Math.min(0.4, d)); lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency); lfo.start(t); lfo.stop(t + d + 0.2);
}
function iHorn(t, m, d, v, out) {
  const c = AU.ctx, g = c.createGain(), f = c.createBiquadFilter(), fr = mtof(m); f.type = 'lowpass'; f.Q.value = 0.7;
  f.frequency.setValueAtTime(fr * 1.5, t); f.frequency.linearRampToValueAtTime(fr * 4, t + 0.12); f.frequency.linearRampToValueAtTime(fr * 2.6, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.09); g.gain.setValueAtTime(v * 0.85, t + Math.max(0.1, d - 0.1)); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.3);
  f.connect(g); g.connect(out); mOsc(t, 'sawtooth', fr, d + 0.35, f); mOsc(t, 'square', fr / 2, d + 0.35, f, 4);
}
function iPad(t, ms, d, v, out) {
  const c = AU.ctx, g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1100; f.Q.value = 0.5;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.7, d * 0.4)); g.gain.setValueAtTime(v, t + d * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.9);
  f.connect(g); g.connect(out); for (const m of ms) { mOsc(t, 'sawtooth', mtof(m), d + 1, f, -9); mOsc(t, 'sawtooth', mtof(m), d + 1, f, 9); }
}
function iBass(t, m, d, v, out) {
  const c = AU.ctx, g = c.createGain(), f = c.createBiquadFilter(), fr = mtof(m); f.type = 'lowpass'; f.frequency.value = 520;
  mEnv(g, t, 0.008, v, d + 0.12); f.connect(g); g.connect(out); mOsc(t, 'triangle', fr, d + 0.2, f); mOsc(t, 'sine', fr / 2, d + 0.2, f);
}
function iBell(t, m, d, v, out) {
  const c = AU.ctx, fr = mtof(m);
  for (const [k, a, dd] of [[1, 1, 1.0], [2, 0.42, 0.6], [3, 0.2, 0.35], [4.2, 0.12, 0.22]]) { const g = c.createGain(); mEnv(g, t, 0.003, v * a, (d + 0.6) * dd); g.connect(out); mOsc(t, 'sine', fr * k, (d + 0.7) * dd + 0.1, g); }
}
function iSpic(t, m, v, out) { const c = AU.ctx, g = c.createGain(), f = c.createBiquadFilter(), fr = mtof(m); f.type = 'lowpass'; f.frequency.value = fr * 3.5; mEnv(g, t, 0.006, v, 0.14); f.connect(g); g.connect(out); mOsc(t, 'sawtooth', fr, 0.2, f); mOsc(t, 'sawtooth', fr, 0.2, f, 8); }
function iNoise(t, type, fq, q, dur, v, out) { const c = AU.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = AU.noise; f.type = type; f.frequency.value = fq; f.Q.value = q; mEnv(g, t, 0.002, v, dur); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 2); s.stop(t + dur + 0.05); }
function iKick(t, v, out) { const c = AU.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14); mEnv(g, t, 0.003, v, 0.3); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.4); }
function iTimp(t, m, v, out) { const c = AU.ctx, o = c.createOscillator(), g = c.createGain(), fr = mtof(m); o.frequency.setValueAtTime(fr * 1.06, t); o.frequency.exponentialRampToValueAtTime(fr, t + 0.08); mEnv(g, t, 0.004, v, 1.3); o.connect(g); g.connect(out); o.start(t); o.stop(t + 1.5); iNoise(t, 'lowpass', 300, 0.7, 0.15, v * 0.6, out); }
function iJingle(t, v, out) { for (let i = 0; i < 4; i++) iNoise(t + i * 0.012 + Math.random() * 0.01, 'bandpass', 5500 + Math.random() * 3500, 9, 0.09, v * (1 - i * 0.2), out); }
// ---------- Sangene ----------
// Melodier skrives med MIDI-noter, 0 = pause, -1 = holdes
const SONGS = {
  // Grønne enger: lett folketone i D-dur, felemelodi over gitar og bass
  meadow: {
    bpm: 112, spb: 16, chords: [[50, 62, 66, 69], [43, 59, 62, 67], [45, 61, 64, 69], [47, 62, 66, 71], [43, 59, 62, 67], [50, 62, 66, 69], [45, 61, 64, 69], [50, 62, 66, 69]],
    mel: [[74, -1, 73, 71, 69, -1, 66, 69], [71, -1, 69, 67, 66, 64, 62, -1], [64, 66, 69, -1, 71, 69, 66, 64], [66, -1, 0, 0, 62, 64, 66, 69],
      [71, -1, 74, -1, 71, 69, 67, -1], [69, -1, 66, 69, 74, -1, 73, 71], [69, 71, 73, -1, 76, 74, 73, 69], [74, -1, -1, -1, 0, 0, 69, 73]],
    play(bar, st, t, sd, L) {
      const ch = this.chords[bar % 8], beat = st / 4;
      if (st % 8 === 0) iBass(t, ch[0] + (st === 8 ? 7 : 0), sd * 3, 0.5, L[0]);
      if (st % 4 === 2) for (const m of ch.slice(1)) iPluck(t, m, sd * 1.5, 0.07, L[0]);
      if (st % 4 === 0 && st % 8 !== 0) for (const m of ch.slice(1)) iPluck(t + 0.012, m, sd * 1.5, 0.05, L[0]);
      if (st % 2 === 0) { const n = this.mel[bar % 8][st / 2]; if (n > 0) { let k = 1; while (st / 2 + k < 8 && this.mel[bar % 8][st / 2 + k] === -1) k++; iFiddle(t, n, sd * 2 * k * 0.95, 0.11, L[1]); } }
      if (st % 8 === 0) iKick(t, 0.5, L[2]); if (st % 8 === 4) iNoise(t, 'bandpass', 1900, 0.8, 0.12, 0.22, L[2]); if (st % 2 === 0) iNoise(t, 'highpass', 7500, 0.7, 0.035, 0.08, L[2]);
      if (st % 4 === 0) { const n = this.mel[bar % 8][st / 2]; if (n > 0) iBell(t, n + 12, sd * 4, 0.05, L[3]); }
      if (st === 0 && bar % 2 === 0) iPad(t, ch.slice(1).map(m => m - 12), sd * 32, 0.035, L[3]);
    }
  },
  // Fjelltoppen: episk i d-moll, hornmelodi over strykere, pauker på tunge slag
  mountain: {
    bpm: 84, spb: 16, chords: [[38, 62, 65, 69], [34, 58, 62, 65], [41, 60, 65, 69], [36, 60, 64, 67], [38, 62, 65, 69], [34, 58, 62, 65], [36, 60, 64, 67], [33, 61, 64, 69]],
    mel: [[69, -1, 67, 69], [70, -1, 69, 65], [72, -1, 70, 69], [67, -1, -1, 0], [69, -1, 72, 74], [77, -1, 74, 70], [72, -1, 76, -1], [73, -1, -1, -1]],
    play(bar, st, t, sd, L) {
      const ch = this.chords[bar % 8];
      if (st === 0) { iPad(t, ch.slice(1).map(m => m - 12), sd * 16, 0.05, L[0]); iBass(t, ch[0], sd * 14, 0.45, L[0]); }
      if (st % 2 === 0) iSpic(t, (st % 4 === 0 ? ch[0] + 12 : ch[0] + 19), 0.09, L[0]);
      if (st % 4 === 0) { const n = this.mel[bar % 8][st / 4]; if (n > 0) { let k = 1; while (st / 4 + k < 4 && this.mel[bar % 8][st / 4 + k] === -1) k++; iHorn(t, n - 12, sd * 4 * k * 0.95, 0.12, L[1]); } }
      if (st === 0) iTimp(t, ch[0] + 12, 0.5, L[2]); if (st === 8) iTimp(t, ch[0] + 19, 0.35, L[2]); if (st % 4 === 2) iNoise(t, 'highpass', 6000, 0.7, 0.05, 0.05, L[2]);
      if (bar % 8 === 7 && st >= 8) iNoise(t, 'bandpass', 900, 0.6, 0.1, 0.12 + st * 0.01, L[2]);
      if (st % 4 === 0) { const n = this.mel[bar % 8][st / 4]; if (n > 0) iFiddle(t, n, sd * 4 * 0.9, 0.06, L[3]); }
    }
  },
  // Vintereventyret: julevals i G-dur med celesta, pizzicato og bjeller
  winter: {
    bpm: 138, spb: 12, chords: [[43, 62, 67, 71], [40, 59, 64, 67], [36, 60, 64, 67], [38, 62, 66, 69], [43, 62, 67, 71], [40, 59, 64, 67], [45, 60, 64, 69], [38, 62, 66, 69]],
    mel: [[74, -1, 71], [76, -1, 74], [72, 71, 69], [66, -1, 69], [71, 74, 76], [79, -1, 76], [72, 76, 74], [74, -1, -1]],
    play(bar, st, t, sd, L) {
      const ch = this.chords[bar % 8];
      if (st === 0) iBass(t, ch[0], sd * 4, 0.45, L[0]);
      if (st === 4 || st === 8) for (const m of ch.slice(1)) iPluck(t, m - 12, sd * 1.2, 0.05, L[0]);
      if (st % 4 === 0) { const n = this.mel[bar % 8][st / 4]; if (n > 0) { let k = 1; while (st / 4 + k < 3 && this.mel[bar % 8][st / 4 + k] === -1) k++; iBell(t, n + 12, sd * 4 * k, 0.12, L[1]); iBell(t, n, sd * 4 * k, 0.05, L[1]); } }
      if (st % 4 === 0) iJingle(t, st === 0 ? 0.11 : 0.06, L[2]); if (st === 0) iKick(t, 0.3, L[2]);
      if (st % 2 === 0) iBell(t, ch[1 + (st / 2) % 3] + 24, sd * 2, 0.025, L[3]);
      if (st === 0 && bar % 2 === 0) iPad(t, ch.slice(1), sd * 24, 0.03, L[3]);
    }
  }
};
function musTick() {
  if (!AU.ctx || !MUS.out) return;
  const c = AU.ctx;
  if (c.state !== 'running') { MUS.next = c.currentTime + 0.1; return; }
  if (MUS.next < c.currentTime - 0.5) MUS.next = c.currentTime + 0.05;
  const key = SONGS[save.track] ? save.track : 'meadow';
  while (MUS.next < c.currentTime + 0.25) {
    let S = SONGS[MUS.key || key];
    const sd = 60 / S.bpm / 4, bar = Math.floor(MUS.step / S.spb), st = MUS.step % S.spb;
    // Bytter sang på starten av en takt når banen byttes
    if (st === 0 && MUS.key !== key) { MUS.key = key; MUS.step = 0; continue; }
    if (save.set.sound && (save.set.mvol ?? 0.5) > 0) S.play(bar, st, MUS.next, sd, MUS.L);
    MUS.next += sd; MUS.step++;
  }
}
// Intensitet: rolig i menyen, mer trøkk med fart og i lufta
function musUpdate(dt) {
  if (!MUS.out) return;
  const play = state === 'play', air = play && !(veh.wh[0].on || veh.wh[1].on);
  MUS.air = air ? MUS.air + dt : Math.max(0, MUS.air - dt * 2);
  let tgt = play ? 0.3 + Math.min(0.55, Math.abs(veh.vx) / 26) + Math.min(0.3, MUS.air * 0.25) : state === 'crashed' ? 0.15 : 0.32;
  if (save.track === 'mountain' && play) tgt += 0.25 * smooth(200, 1300, C.prof(veh.x));
  if (save.track === 'winter' && play && C.WT.inJump(veh.x)) tgt += 0.3;
  MUS.inten += (clamp(tgt, 0, 1) - MUS.inten) * Math.min(1, dt * (tgt > MUS.inten ? 1.2 : 0.4));
  const t = AU.ctx.currentTime, k = MUS.inten, duck = state === 'paused' ? 0.35 : state === 'over' ? 0.6 : 1;
  const lv = [1, smooth(0.12, 0.35, k), smooth(0.4, 0.7, k), smooth(0.68, 0.92, k)];
  MUS.L.forEach((g, i) => g.gain.setTargetAtTime(lv[i] * duck, t, 0.5));
}
// Feilsøking: spill inn en sang uten lyd i sanntid (brukes av testene)
async function musRender(key, sec, inten = 1) {
  const saved = { ctx: AU.ctx, noise: AU.noise, master: AU.master, out: MUS.out, L: MUS.L, revG: MUS.revG, timer: MUS.timer };
  const oc = new OfflineAudioContext(2, Math.round(44100 * sec), 44100);
  try {
    AU.ctx = oc; const nb = oc.createBuffer(1, 44100 * 3, 44100), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; AU.noise = nb;
    AU.master = oc.destination; MUS.out = null; MUS.L = [];
    musStart(); clearInterval(MUS.timer); MUS.out.gain.value = 0.55;
    const lv = [1, smooth(0.12, 0.35, inten), smooth(0.4, 0.7, inten), smooth(0.68, 0.92, inten)]; MUS.L.forEach((g, i) => g.gain.value = lv[i]);
    const S = SONGS[key], sd = 60 / S.bpm / 4; let t = 0.05, step = 0;
    while (t < sec - 0.5) { S.play(Math.floor(step / S.spb), step % S.spb, t, sd, MUS.L); t += sd; step++; }
    const buf = await oc.startRendering(), L = buf.getChannelData(0), R = buf.getChannelData(1), n = L.length, out = new Int16Array(n * 2);
    let pk = 0; for (let i = 0; i < n; i++) { pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); out[i * 2] = Math.max(-32767, Math.min(32767, L[i] * 32767)); out[i * 2 + 1] = Math.max(-32767, Math.min(32767, R[i] * 32767)); }
    let bin = ''; const u8 = new Uint8Array(out.buffer); for (let i = 0; i < u8.length; i += 32768) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
    return { pk, pcm: btoa(bin) };
  } finally { Object.assign(AU, { ctx: saved.ctx, noise: saved.noise, master: saved.master }); MUS.out = saved.out; MUS.L = saved.L; MUS.revG = saved.revG; MUS.timer = saved.timer; }
}

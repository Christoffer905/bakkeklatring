import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { N8AOPass } from 'n8ao';

const C = window.Core;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const HEX = /^#[0-9a-f]{6}$/i;
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ================= Tekst (norsk / engelsk) =================
const STR = {
  no: {
    mainMenu: 'Hovedmeny', menuL: 'Meny', garage: 'Garasje', playBig: 'SPILL', trackL: 'Bane', vehL: 'Kjøretøy', playerL: 'Spiller', back: 'Tilbake', reached: 'Du har kjørt', nextGoal: 'Neste mål:', quarter: 'En fjerdedel av veien!', half: 'Halvveis til toppen!', threeQ: 'Tre fjerdedeler – snart på toppen!',
    best: 'Rekord', dragHint: 'Dra for å snu kjøretøyet', tabVeh: 'Kjøretøy', tabTrack: 'Bane', tabPaint: 'Lakk', tabUp: 'Oppgrader', go: 'Kjør!',
    car: 'Terrengbil', carSub: 'Ekte 4x4 med hardtopp, snorkel og lang fjæring. Stødig og sterk.', bike: 'Crossmotorsykkel', bikeSub: 'Lett og kvikk, men steiler lett.',
    racer: 'Veteranbil', racerSub: 'Klassisk roadster fra 30-tallet med eikehjul. Rask på flatt, men lav og ømfintlig.',
    sled: 'Snøscooter', sledSub: 'Belte bak og ski foran. Konge på snø og is – sliter på gress og grus.', tractor: 'Traktor', tractorSub: 'Store bakhjul og enorm trekkraft. Treg, men klatrer opp nesten alt.', monster: 'Monstertruck', monsterSub: 'Enorme hjul og lang, myk fjæring. Lager hopp du aldri glemmer.',
    meadow: 'Grønne enger', meadowSub: 'Gressløype med gjørme, vannpytter, bekker, stokker, dumper og hoppkanter. Etter 2500 m blir bakkene større og hindringene verre helt fram til målet på 6500 m.',
    fjord: 'Fjordvegen', fjordSub: 'Svingete asfaltvei høyt over fjorden, med hårnålssvinger, rekkverk og fossefall.',
    whoPlays: 'Hvem kjører?', pickPlayer: 'Velg spiller', play: 'Spill!', tagChristoffer: 'Blå skjorte', tagFrancin: 'Briller og krøller', tagFinn: 'Dress og briller',
    winter: 'Vintereventyret', winterSub: 'Julekveld i bygda, isveien over vannet, hoppbakken, juvet og nordlys over vidda. Fra fjellstua går veien videre over breen og eggen til toppen på 7000 m – og den blir bare verre jo høyere du kommer.', lodge: 'Du kom fram til fjellstua!', firstLodge: 'Første gang på fjellstua!', lodgeBonus: 'Fjellstuebonus', lodgeOn: 'Fortsett mot toppen!', top: 'Du klarte toppen!', firstTop: 'Første gang på toppen!', topBonus: 'Toppbonus', meadowEnd: 'Du kom i mål på enga!', firstMeadowEnd: 'Første gang i mål!', meadowEndBonus: 'Målbonus', meadowHard: 'Herfra blir det bare verre …',
    hintWinter: 'Isen er glatt – rolig i svingene. I hoppbakken: slipp gassen i lufta og land med nesa ned!',
    mountain: 'Fjelltoppen', mountainSub: 'Fra bygda på 200 moh til toppen på 1600 moh. Hårnålssvinger, steinbru, tunnel og en hylle uten rekkverk – tar du svingene for fort, sklir du utfor.', summit: 'Du nådde toppen!', summitGate: 'TOPPEN', moh: 'moh', summitBonus: 'Toppbonus',
    selected: 'Valgt', stPower: 'Kraft', stGrip: 'Grep', stAir: 'Luftkontroll', vehNote: 'Hvert kjøretøy har egne oppgraderinger, egen lakk og egen rekord på hver bane.',
    trackNote: 'Rekorden vises for kjøretøyet du har valgt.',
    mainColor: 'Hovedfarge', pattern: 'Mønster', patternColor: 'Mønsterfarge', rims: 'Felger', helmet: 'Hjelm', suit: 'Drakt', number: 'Startnummer',
    custom: 'Egen farge', random: 'Tilfeldig', resetPaint: 'Standardlakk', patterns: ['Ingen', 'Racingstriper', 'Sidestripe', 'Flammer', 'Tofarget', 'Ruter'],
    level: 'Nivå', max: 'Maks nivå', settings: 'Innstillinger', language: 'Språk', sound: 'Lyd', volume: 'Hovedvolum', engineVol: 'Motorlyd', natureVol: 'Naturlyd', musicVol: 'Musikk', misTitle: 'Oppdrag', misDone: 'Oppdrag fullført', allDone: 'Alle oppdrag fullført – du er en mester!', ghost: 'Spøkelsesbil', ghOff: 'Av', ghMine: 'Min beste', ghAll: 'Beste av alle',
    graphics: 'Grafikk', low: 'Lav', mid: 'Middels', high: 'Høy', shake: 'Kamerarist', fps: 'Vis FPS', day: 'Døgnrytme (24 min)', weather: 'Vær',
    wAuto: 'Auto', wSun: 'Sol', wRain: 'Regn', wFog: 'Tåke', resetProgress: 'Nullstill all fremgang',
    resetConfirm: 'Er du sikker? Mynter, oppgraderinger, lakk og rekorder slettes.', yesReset: 'Ja, slett alt', cancel: 'Avbryt', done: 'Ferdig',
    pause: 'Pause', resume: 'Fortsett', restart: 'Start på nytt', toGarage: 'Til garasjen', crash: 'Krasj!', fall: 'Du falt utfor stupet!', moose: 'Elgkollisjon!', empty: 'Tomt for drivstoff', quit: 'Avsluttet',
    distance: 'Distanse', coins: 'Mynter', newRecord: 'Ny rekord!', again: 'Kjør igjen',
    hintTouch: 'Styr med pilene til venstre, BREMS og GASS til høyre. Hjelperen holder deg i svingene. I lufta vipper gass og brems.',
    locked: 'Låst', buyFor: 'Lås opp for', needCoins: 'Du trenger flere mynter', bought: 'Låst opp!', daily: 'Dagens bonus', dayN: 'dag', firstSummit: 'Første gang på toppen!', inclBonus: 'inkl. bonus',
    qAuto: 'Auto', rotTip: 'Tips: Snu mobilen for bredere utsyn', fullscreen: 'Fullskjerm', qDown: 'Grafikken er satt ned for jevnere spill', airtime: 'Luftetid', flip: 'Salto!', flip2: 'Dobbel salto!', flipN: 'Salto', slide: 'For fort i svingen!',
    hintKeys: '↑ / W gass · ↓ / S brems · ← → / A D styr · C bytter kamera. Senk farten før krappe svinger.',
    camera: 'Kamera', camNear: 'Bak', camFar: 'Høyt', camSide: 'Side', left: 'Sving til venstre', right: 'Sving til høyre', kmh: 'km/t',
    gas: 'GASS', brake: 'BREMS', fullTank: 'Full tank!', rainStart: 'Det begynner å regne – glatt føre!', rainStop: 'Oppholdsvær',
    noWebgl: 'Nettleseren din klarer ikke å vise 3D-grafikk (WebGL). Prøv en annen nettleser, eller slå på maskinvareakselerasjon.', building: 'Lager teksturer…',
    up: {
      motor: ['Motor', 'Mer kraft og høyere toppfart.'], fjaering: ['Fjæring', 'Stivere og mer stabil over humper og hopp.'],
      dekk: ['Dekk', 'Bedre grep og mindre hjulspinn i bratte bakker og gjørme.'], firehjul: ['Firehjulstrekk', 'Gir kraft til forhjulene også.'],
      balanse: ['Balanse', 'Mindre steiling når du gir gass.'], tank: ['Drivstofftank', 'Større tank, lenger mellom kannene.'],
      luft: ['Luftkontroll', 'Vipper raskere opp og ned i lufta med gass og brems.'], aero: ['Aerodynamikk', 'Høyere toppfart og mindre luftmotstand.'], belte: ['Belte', 'Grovere belte: bedre grep og mindre spinn.']
    }
  },
  en: {
    mainMenu: 'Main menu', menuL: 'Menu', garage: 'Garage', playBig: 'PLAY', trackL: 'Track', vehL: 'Vehicle', playerL: 'Player', back: 'Back', reached: 'You drove', nextGoal: 'Next goal:', quarter: 'A quarter of the way!', half: 'Halfway to the top!', threeQ: 'Three quarters – almost there!',
    best: 'Best', dragHint: 'Drag to turn the vehicle', tabVeh: 'Vehicle', tabTrack: 'Track', tabPaint: 'Paint', tabUp: 'Upgrade', go: 'Drive!',
    car: 'Off-road car', carSub: 'Steady and strong, with four wheels on the ground.', bike: 'Dirt bike', bikeSub: 'Light and nimble, but wheelies easily.',
    racer: 'Vintage car', racerSub: 'A classic 1930s roadster with wire wheels. Fast on the flat, but low and delicate.',
    sled: 'Snowmobile', sledSub: 'Track at the back, skis up front. King of snow and ice – struggles on grass and gravel.', tractor: 'Tractor', tractorSub: 'Huge rear wheels and massive pulling power. Slow, but climbs almost anything.', monster: 'Monster truck', monsterSub: 'Giant wheels and long, soft suspension. Makes jumps you will never forget.',
    meadow: 'Green Meadows', meadowSub: 'Grass track with mud, puddles, streams, logs, bumps and jumps. After 2500 m the hills grow and the obstacles get nastier all the way to the finish at 6500 m.',
    fjord: 'Fjord Road', fjordSub: 'Winding tarmac road high above the fjord, with hairpins, guard rails and waterfalls.',
    whoPlays: "Who's driving?", pickPlayer: 'Choose player', play: 'Play!', tagChristoffer: 'Blue shirt', tagFrancin: 'Glasses and curls', tagFinn: 'Suit and glasses',
    winter: 'Winter Adventure', winterSub: 'Christmas Eve in the village, the ice road across the lake, the ski jump, the gorge and northern lights over the plateau. From the lodge the road climbs on over the glacier and the ridge to the summit at 7000 m – and it only gets worse the higher you go.', lodge: 'You made it to the mountain lodge!', firstLodge: 'First time at the lodge!', lodgeBonus: 'Lodge bonus', lodgeOn: 'Keep going to the summit!', top: 'You conquered the summit!', firstTop: 'First time at the summit!', topBonus: 'Summit bonus', meadowEnd: 'You reached the finish!', firstMeadowEnd: 'First time at the finish!', meadowEndBonus: 'Finish bonus', meadowHard: 'From here it only gets worse …',
    hintWinter: 'The ice is slippery – easy in the bends. On the ski jump: let go of the gas in the air and land nose down!',
    mountain: 'The Summit', mountainSub: 'From the village at 200 m to the summit at 1600 m. Hairpin bends, a stone bridge, a tunnel and a ledge with no railing – take the bends too fast and you slide off.', summit: 'You reached the summit!', summitGate: 'SUMMIT', moh: 'm a.s.l.', summitBonus: 'Summit bonus',
    selected: 'Selected', stPower: 'Power', stGrip: 'Grip', stAir: 'Air control', vehNote: 'Each vehicle has its own upgrades, paint and best distance on each track.',
    trackNote: 'Records are shown for the vehicle you have selected.',
    mainColor: 'Main colour', pattern: 'Pattern', patternColor: 'Pattern colour', rims: 'Rims', helmet: 'Helmet', suit: 'Suit', number: 'Race number',
    custom: 'Custom colour', random: 'Random', resetPaint: 'Default paint', patterns: ['None', 'Racing stripes', 'Side stripe', 'Flames', 'Two-tone', 'Checkers'],
    level: 'Level', max: 'Max level', settings: 'Settings', language: 'Language', sound: 'Sound', volume: 'Master volume', engineVol: 'Engine sound', natureVol: 'Nature sound', musicVol: 'Music', misTitle: 'Missions', misDone: 'Mission complete', allDone: 'All missions complete – you are a master!', ghost: 'Ghost car', ghOff: 'Off', ghMine: 'My best', ghAll: 'Best of all',
    graphics: 'Graphics', low: 'Low', mid: 'Medium', high: 'High', shake: 'Camera shake', fps: 'Show FPS', day: 'Day cycle (24 min)', weather: 'Weather',
    wAuto: 'Auto', wSun: 'Sun', wRain: 'Rain', wFog: 'Fog', resetProgress: 'Reset all progress',
    resetConfirm: 'Are you sure? Coins, upgrades, paint and records will be deleted.', yesReset: 'Yes, delete all', cancel: 'Cancel', done: 'Done',
    pause: 'Paused', resume: 'Resume', restart: 'Restart', toGarage: 'Back to garage', crash: 'Crash!', fall: 'You fell off the cliff!', moose: 'Hit a moose!', empty: 'Out of fuel', quit: 'Ended',
    distance: 'Distance', coins: 'Coins', newRecord: 'New record!', again: 'Drive again',
    hintTouch: 'Steer with the arrows on the left, BRAKE and GAS on the right. The assist keeps you in the bends. In the air, gas and brake tilt you.',
    locked: 'Locked', buyFor: 'Unlock for', needCoins: 'You need more coins', bought: 'Unlocked!', daily: 'Daily bonus', dayN: 'day', firstSummit: 'First time at the summit!', inclBonus: 'incl. bonus',
    qAuto: 'Auto', rotTip: 'Tip: Turn your phone sideways for a wider view', fullscreen: 'Fullscreen', qDown: 'Graphics lowered for smoother play', airtime: 'Air time', flip: 'Flip!', flip2: 'Double flip!', flipN: 'Flip', slide: 'Too fast for the bend!',
    hintKeys: '↑ / W gas · ↓ / S brake · ← → / A D steer · C switches camera. Slow down before tight bends.',
    camera: 'Camera', camNear: 'Chase', camFar: 'High', camSide: 'Side', left: 'Steer left', right: 'Steer right', kmh: 'km/h',
    gas: 'GAS', brake: 'BRAKE', fullTank: 'Full tank!', rainStart: 'Rain is starting – slippery!', rainStop: 'The rain has stopped',
    noWebgl: 'Your browser cannot show 3D graphics (WebGL). Try another browser or turn on hardware acceleration.', building: 'Building textures…',
    up: {
      motor: ['Engine', 'More power and a higher top speed.'], fjaering: ['Suspension', 'Firmer and steadier over bumps and jumps.'],
      dekk: ['Tyres', 'More grip and less wheelspin on steep hills and in mud.'], firehjul: ['4WD', 'Sends power to the front wheels too.'],
      balanse: ['Balance', 'Less wheelie when you hit the gas.'], tank: ['Fuel tank', 'Bigger tank, longer between cans.'],
      luft: ['Air control', 'Tilt faster up and down in the air with gas and brake.'], aero: ['Aerodynamics', 'Higher top speed and less drag.'], belte: ['Track', 'Chunkier track: more grip and less spin.']
    }
  }
};

// ================= Lagring =================
const KEY = 'bakkeklatring-v3';
const VEHS = ['car', 'bike', 'racer', 'sled', 'tractor', 'monster'], TRACKS = ['meadow', 'mountain', 'winter'];
const UPG = { car: ['motor', 'fjaering', 'dekk', 'firehjul', 'tank', 'luft'], bike: ['motor', 'fjaering', 'dekk', 'balanse', 'tank', 'luft'], racer: ['motor', 'fjaering', 'dekk', 'aero', 'tank', 'luft'], sled: ['motor', 'fjaering', 'belte', 'balanse', 'tank', 'luft'], tractor: ['motor', 'fjaering', 'dekk', 'firehjul', 'tank', 'luft'], monster: ['motor', 'fjaering', 'dekk', 'firehjul', 'tank', 'luft'] };
const DEF_PAINT = {
  car: { body: '#1f6fe0', pat: 1, patc: '#f4f4f4', rim: '#c9ced6', helmet: '#ffc400', suit: '#ff8a1f', numOn: true, num: 7 },
  bike: { body: '#1f6fe0', pat: 2, patc: '#ffc400', rim: '#24272e', helmet: '#f4f4f4', suit: '#1f6fe0', numOn: true, num: 21 },
  racer: { body: '#1d6b45', pat: 2, patc: '#f4f4f4', rim: '#c9ced6', helmet: '#7a4a24', suit: '#efe8d8', numOn: true, num: 5 },
  sled: { body: '#e5484d', pat: 1, patc: '#f4f4f4', rim: '#24272e', helmet: '#f4f4f4', suit: '#1f6fe0', numOn: true, num: 9 },
  tractor: { body: '#c8102e', pat: 0, patc: '#f4f4f4', rim: '#ffc400', helmet: '#ffc400', suit: '#2b5aa8', numOn: true, num: 3 },
  monster: { body: '#43b324', pat: 3, patc: '#ffc400', rim: '#24272e', helmet: '#ffc400', suit: '#24272e', numOn: true, num: 1 }
};
const coarse = matchMedia('(pointer:coarse)').matches;
const zeroLv = t => Object.fromEntries(UPG[t].map(k => [k, 0]));
// Automatisk grafikkvalg ut fra enheten (kan overstyres i innstillingene)
function autoQ() { const mob = matchMedia('(pointer: coarse)').matches, mem = navigator.deviceMemory || 8, cores = navigator.hardwareConcurrency || 8; if (mem <= 3 || cores <= 4) return mob ? 'low' : 'mid'; return mob ? 'mid' : 'high'; }
function freshSave() {
  const veh = {}; for (const k of VEHS) veh[k] = { lv: zeroLv(k), paint: { ...DEF_PAINT[k] }, best: { meadow: 0, fjord: 0, mountain: 0, winter: 0 } };
  return { coins: 0, sel: 'car', track: 'meadow', veh, own: { car: true, bike: false, racer: false, sled: false, tractor: false, monster: false, meadow: true, mountain: false, winter: true }, jump: { car: 0, bike: 0, racer: 0, sled: 0, tractor: 0, monster: 0 }, mis: { meadow: '', mountain: '', winter: '' }, daily: { d: '', n: 0 }, sum1: { car: false, bike: false, racer: false },
    set: { lang: 'no', sound: true, vol: 0.7, evol: 0.55, nvol: 0.7, mvol: 0.5, q: autoQ(), qAuto: true, shake: true, fps: false, cam: 'near', ghost: 'mine', day: true, weather: 'auto', time: 7.0 } };
}
function deepMerge(t, s) {
  for (const k in s) {
    if (!(k in t)) continue;
    if (s[k] && typeof s[k] === 'object' && !Array.isArray(s[k]) && t[k] && typeof t[k] === 'object') deepMerge(t[k], s[k]);
    else if (typeof s[k] === typeof t[k]) t[k] = s[k];
  }
}
const PIDS = ['christoffer', 'francin', 'finn'];
let PLAYER = (() => { try { const p = localStorage.getItem('bakkeklatring-player'); return PIDS.includes(p) ? p : 'christoffer'; } catch (e) { return 'christoffer'; } })();
const pkey = pid => KEY + '-' + pid;
function loadSave(pid) {
  const save = freshSave();
  try {
  const own = JSON.parse(localStorage.getItem(pkey(pid))), s3 = pid === 'christoffer' ? JSON.parse(localStorage.getItem(KEY)) : null;
  if (own) deepMerge(save, own);
  else if (s3) deepMerge(save, s3);
  else if (pid === 'christoffer') {
    const s2 = JSON.parse(localStorage.getItem('bakkeklatring-v2')), s1 = JSON.parse(localStorage.getItem('bakkeklatring-v1'));
    if (s2) {
      save.coins = s2.coins | 0; if (VEHS.includes(s2.sel)) save.sel = s2.sel;
      for (const k of ['car', 'bike']) if (s2.veh && s2.veh[k]) { deepMerge(save.veh[k].lv, s2.veh[k].lv || {}); deepMerge(save.veh[k].paint, s2.veh[k].paint || {}); save.veh[k].best.meadow = s2.veh[k].best | 0; }
      if (s2.set) { for (const f of ['lang', 'sound', 'vol', 'shake', 'fps', 'cam']) if (f in s2.set && typeof s2.set[f] === typeof save.set[f]) save.set[f] = s2.set[f]; }
    } else if (s1) { save.coins = s1.coins | 0; save.veh.car.best.meadow = s1.best | 0; deepMerge(save.veh.car.lv, s1.levels || {}); }
  }
} catch (e) {}
for (const k of VEHS) {
  const p = save.veh[k].paint, d = DEF_PAINT[k];
  for (const f of ['body', 'patc', 'rim', 'helmet', 'suit']) if (!HEX.test(p[f])) p[f] = d[f];
  p.pat = clamp(p.pat | 0, 0, 5); p.num = clamp(p.num | 0, 0, 99);
  for (const u of UPG[k]) save.veh[k].lv[u] = clamp(save.veh[k].lv[u] | 0, 0, 10);
  for (const tr of TRACKS) save.veh[k].best[tr] = Math.max(0, save.veh[k].best[tr] | 0);
}
for (const k of VEHS) save.jump[k] = Math.max(0, +save.jump[k] || 0);
save.own.winter = true; // Vinterbanen er en julegave: åpen for alle
if (!['low', 'mid', 'high'].includes(save.set.q)) save.set.q = 'mid';
if (save.set.qAuto) save.set.q = autoQ();
// Tidligere fremgang beholdes: kjøretøy og baner du allerede har brukt, er låst opp
for (const k of VEHS) { const v = save.veh[k]; if (Object.values(v.lv).some(l => l > 0) || Object.values(v.best).some(b => b > 0)) save.own[k] = true; }
if (VEHS.some(k => save.veh[k].best.mountain > 0)) save.own.mountain = true;
save.own.car = save.own.meadow = true;
if (!save.own[save.sel]) save.sel = 'car';
if (!save.own[save.track]) save.track = 'meadow';
if (!['no', 'en'].includes(save.set.lang)) save.set.lang = 'no';
if (!['near', 'far', 'side'].includes(save.set.cam)) save.set.cam = 'near';
if (!['auto', 'sun', 'rain', 'fog'].includes(save.set.weather)) save.set.weather = 'auto';
if (!VEHS.includes(save.sel)) save.sel = 'car';
if (!TRACKS.includes(save.track)) save.track = 'meadow';
save.set.time = ((+save.set.time || 7) % 24 + 24) % 24;
  return save;
}
let save = loadSave(PLAYER);
try { const gs = JSON.parse(localStorage.getItem(KEY + '-settings')); if (gs) { const keepT = save.set.time; deepMerge(save.set, gs); save.set.time = keepT; } } catch (e) {}
function store() { try { localStorage.setItem(pkey(PLAYER), JSON.stringify(save)); localStorage.setItem(KEY + '-settings', JSON.stringify(save.set)); localStorage.setItem('bakkeklatring-player', PLAYER); } catch (e) {} }
const t = k => { const d = STR[save.set.lang] || STR.no; return d[k] ?? STR.no[k] ?? k; };
const upName = k => (STR[save.set.lang] || STR.no).up[k];
// Økonomi: oppgraderinger blir dyrere for hvert nivå, og dyrere på de råeste kjøretøyene
const COSTMUL = { car: 1, bike: 1.25, racer: 1.6, sled: 1.2, tractor: 1.3, monster: 1.8 }, PRICE = { bike: 2500, racer: 7500, sled: 4000, tractor: 5000, monster: 9000, mountain: 1500, winter: 3000 };
const cost = (l, k) => Math.round(120 * Math.pow(1.5, l) * (COSTMUL[k] || 1) / 10) * 10;
const DAILY = [100, 150, 200, 300, 400, 500, 750];
const fmtN = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
// Lav = det som før het Høy. Middels og Høy har teksturer, tettere gress og mer skog.
const QUAL = {
  low: { pr: 2, sm: 2048, box: 20, tex: 0, deco: 1, grass: 1, bloom: false, hires: false, rain: 900, env: false, wind: false },
  mid: { pr: 2, sm: 2048, box: 26, tex: 512, deco: 1.6, grass: 2.2, bloom: false, hires: true, rain: 1600, env: true, wind: true, veg: true, forest: 0.6, grassN: 1500, blades: 8, flowerN: 150, lupineN: 110, fadeA: 34, fadeB: 52, lodD: 85, gA: 38, gB: 52, gC: 150, gK: 0.35, flA: 80, flB: 110 },
  high: { pr: 2, sm: 4096, box: 38, tex: 1024, deco: 2.3, grass: 3.6, bloom: true, ao: true, hires: true, rain: 2600, env: true, wind: true, veg: true, forest: 1, grassN: 2600, blades: 10, flowerN: 300, lupineN: 260, fadeA: 50, fadeB: 76, lodD: 125, gA: 58, gB: 76, gC: 190, gK: 0.4, flA: 115, flB: 150 }
};
C.setTrack(save.track);

// ================= Renderer, himmel og lys =================
const canvas = $('c');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  $('loadMsg').textContent = t('noWebgl');
  document.querySelector('#loading .spin').style.display = 'none';
  throw e;
}
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const HORIZON = new THREE.Color('#d6ebf8');
scene.fog = new THREE.Fog(HORIZON.clone(), 70, 300);
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 2500);
const pmrem = new THREE.PMREMGenerator(renderer);
const roomEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = roomEnv; scene.environmentIntensity = 0.5;

// Himmel med sol, måne og fargeskifte gjennom døgnet
const skyU = { uZen: { value: new THREE.Color('#2a78d6') }, uHor: { value: HORIZON.clone() }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color('#fff2d0') }, uMoonDir: { value: new THREE.Vector3(0, -1, 0) }, uNight: { value: 0 }, uSunVis: { value: 1 } };
const skyMat = new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vDir; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vDir = wp.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * wp; }`,
  fragmentShader: `uniform vec3 uZen, uHor, uSunDir, uSunCol, uMoonDir; uniform float uNight, uSunVis; varying vec3 vDir;
  void main(){
    vec3 d = normalize(vDir); float h = d.y;
    vec3 col = mix(uHor, uZen, pow(clamp(h, 0.0, 1.0), 0.55));
    float sd = max(dot(d, uSunDir), 0.0);
    col += uSunCol * (smoothstep(0.99955, 0.9998, sd) * 18.0 + pow(sd, 260.0) * 1.6 + pow(sd, 14.0) * 0.32 + pow(sd, 3.0) * 0.1) * uSunVis;
    float md = max(dot(d, uMoonDir), 0.0);
    col += vec3(0.82, 0.88, 1.0) * (smoothstep(0.9994, 0.99965, md) * 2.2 + pow(md, 60.0) * 0.12) * uNight;
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`
});
const skyGeo = new THREE.SphereGeometry(1000, 40, 24);
const sky = new THREE.Mesh(skyGeo, skyMat); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
const stars = (() => {
  const n = 1800, p = new Float32Array(n * 3), r = rng(5);
  for (let i = 0; i < n; i++) { const y = 0.04 + r() * 0.96, th = r() * Math.PI * 2, rr = Math.sqrt(1 - y * y); p[i * 3] = Math.cos(th) * rr * 950; p[i * 3 + 1] = y * 950; p[i * 3 + 2] = Math.sin(th) * rr * 950; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const s = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 1.8, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  s.renderOrder = -9; s.frustumCulled = false; scene.add(s); return s;
})();
// Liten scene som bare inneholder himmelen, brukt til refleksjoner som følger døgnet
const envScene = new THREE.Scene();
envScene.add(new THREE.Mesh(skyGeo, skyMat));
const envGround = new THREE.Mesh(new THREE.CircleGeometry(900, 24), new THREE.MeshBasicMaterial({ color: '#30442a' })); envGround.rotation.x = -Math.PI / 2; envGround.position.y = -40; envScene.add(envGround);
let envRT = null, envT = 0;
function updateEnv() {
  if (!QUAL[save.set.q].env) { if (envRT) { envRT.dispose(); envRT = null; } scene.environment = roomEnv; return; }
  const rt = pmrem.fromScene(envScene, 0, 0.1, 2000); if (envRT) envRT.dispose(); envRT = rt; scene.environment = rt.texture;
}
const hemi = new THREE.HemisphereLight('#dcefff', '#5f8a3c', 1.1);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1da', 2.9);
scene.add(sun, sun.target);
const headLight = new THREE.SpotLight('#fff1cc', 0, 80, 0.5, 0.5, 1.1);
scene.add(headLight, headLight.target);
function setShadows(q) {
  const Q = QUAL[q];
  sun.castShadow = true;
  sun.shadow.mapSize.set(Q.sm, Q.sm);
  if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
  const sc = sun.shadow.camera; sc.left = -Q.box; sc.right = Q.box; sc.top = Q.box * 0.8; sc.bottom = -Q.box * 0.8; sc.near = 1; sc.far = 120; sc.updateProjectionMatrix();
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035; sun.shadow.intensity = 0.82;
}
let composer = null, bloomPass = null;
// Fargejustering (i lineært lys, før tonekurven): kontrast rundt mellomgrått, varme høylys og litt kjøligere skygger
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uSat: { value: 1.1 }, uWarm: { value: 0.03 }, uVig: { value: 0.28 }, uLift: { value: 0.01 }, uCon: { value: 1.07 }, uSplit: { value: 0.035 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uSat, uWarm, uVig, uLift, uCon, uSplit; varying vec2 vUv;
void main() {
  vec4 c = texture2D(tDiffuse, vUv);
  c.rgb = 0.18 * pow(max(c.rgb, 0.0) / 0.18, vec3(uCon));
  float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
  c.rgb = max(mix(vec3(l), c.rgb, uSat), 0.0);
  float t = smoothstep(0.03, 0.5, l);
  c.rgb *= mix(vec3(1.0 - uSplit * 0.6, 1.0, 1.0 + uSplit), vec3(1.0 + uSplit, 1.0 + uSplit * 0.2, 1.0 - uSplit), t);
  c.rgb *= vec3(1.0 + uWarm, 1.0 + uWarm * 0.3, 1.0 - uWarm);
  c.rgb += uLift * vec3(0.9, 0.95, 1.1);
  float d = distance(vUv, vec2(0.5));
  c.rgb *= 1.0 - uVig * smoothstep(0.3, 0.85, d);
  gl_FragColor = c;
}`
};
// Vern mot ødelagte piksler: en enkelt NaN- eller uendelig-piksel ble ellers smurt ut til svarte firkanter av glødeeffekten.
// Byttes med snittet av naboene, og svært lyse piksler tak-begrenses.
const SafeShader = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
bool okC(vec4 c) { float s = abs(c.r) + abs(c.g) + abs(c.b) + abs(c.a); return s < 4000.0; }
void main() {
  vec4 c = texture2D(tDiffuse, vUv);
  if (!okC(c)) {
    vec2 px = 1.0 / vec2(textureSize(tDiffuse, 0)); vec4 acc = vec4(0.0); float n = 0.0;
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.785398; vec2 o = vec2(cos(a), sin(a)) * px * (i < 4 ? 1.5 : 3.0);
      vec4 q = texture2D(tDiffuse, vUv + o); if (okC(q)) { acc += q; n += 1.0; }
    }
    c = n > 0.0 ? acc / n : vec4(0.0, 0.0, 0.0, 1.0);
  }
  gl_FragColor = vec4(clamp(c.rgb, 0.0, 60.0), clamp(c.a, 0.0, 1.0));
}`
};
let aoPass = null;
function setupComposer() {
  if (composer) { composer.dispose(); composer = null; }
  const Q = QUAL[save.set.q];
  if (!Q.bloom && !Q.veg) return;
  const W = innerWidth * renderer.getPixelRatio(), H = innerHeight * renderer.getPixelRatio();
  // Skygge i kroker og under ting (ambient occlusion) på Høy; da brukes SMAA i stedet for maskinvare-kantutjevning
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: Q.ao ? 0 : 4 });
  composer = new EffectComposer(renderer, rt); aoPass = null;
  if (Q.ao) {
    aoPass = new N8AOPass(scene, camera, W, H);
    Object.assign(aoPass.configuration, { aoRadius: 3.0, distanceFalloff: 1.5, intensity: 3.3, color: new THREE.Color('#1a1408'), gammaCorrection: false, halfRes: true });
    aoPass.setQualityMode('Medium');
    composer.addPass(aoPass);
  } else composer.addPass(new RenderPass(scene, camera));
  if (Q.bloom || Q.ao) composer.addPass(new ShaderPass(SafeShader));
  if (Q.bloom) { bloomPass = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.3, 0.55, 0.9); composer.addPass(bloomPass); }
  composer.addPass(new ShaderPass(GradeShader));
  if (Q.ao) composer.addPass(new SMAAPass(W, H));
  composer.addPass(new OutputPass());
}
// ================= Materialer =================
const std = o => new THREE.MeshStandardMaterial(o);
function paintMat() {
  const m = new THREE.MeshPhysicalMaterial({ color: '#1f6fe0', roughness: 0.33, metalness: 0.12, clearcoat: 1, clearcoatRoughness: 0.06 });
  const u = { uStripe: { value: new THREE.Color('#ffffff') }, uPat: { value: 0 }, uHalfZ: { value: 0.7 }, uFront: { value: 2 }, uBack: { value: -1.8 },
    uBand: { value: 0.12 }, uYMin: { value: -0.3 }, uYMax: { value: 0.46 }, uRaceY: { value: 0.25 } };
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vOP;\nvarying vec3 vON;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;\nvON = normal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vOP; varying vec3 vON;
uniform vec3 uStripe; uniform float uPat, uHalfZ, uFront, uBack, uBand, uYMin, uYMax, uRaceY;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  vec3 p = vOP; vec3 n = normalize(vON);
  float side = smoothstep(0.3, 0.6, abs(n.z));
  float top = smoothstep(0.25, 0.55, n.y);
  float zn = abs(p.z) / uHalfZ;
  float u = clamp((uFront - p.x) / (uFront - uBack), 0.0, 1.0);
  float yn = clamp((p.y - uYMin) / (uYMax - uYMin), 0.0, 1.0);
  float m = 0.0; vec3 col = uStripe;
  if (uPat > 0.5 && uPat < 1.5) {
    m = top * step(0.14, zn) * step(zn, 0.42) * step(uRaceY, p.y);
  } else if (uPat > 1.5 && uPat < 2.5) {
    float d = abs(p.y - uBand);
    m = side * max(step(d, 0.045), step(abs(p.y - uBand - 0.095), 0.014));
  } else if (uPat > 2.5 && uPat < 3.5) {
    float tg = 0.2 + 0.22 * abs(sin(yn * 9.0 + 1.3)) + 0.08 * sin(yn * 27.0);
    m = side * step(u, tg) * step(0.06, yn) * step(yn, 0.94);
    col = mix(vec3(1.0, 0.62, 0.05), uStripe, smoothstep(tg * 0.25, tg * 0.7, u));
  } else if (uPat > 3.5 && uPat < 4.5) {
    m = step(p.y, uBand);
  } else if (uPat > 4.5) {
    vec2 c = floor(vec2(p.x, p.y) / 0.14);
    m = side * mod(c.x + c.y, 2.0) * step(0.64, u);
  }
  diffuseColor.rgb = mix(diffuseColor.rgb, col, clamp(m, 0.0, 1.0));
}`);
  };
  m.customProgramCacheKey = () => 'paint-v1';
  return m;
}
const MAT = {
  paint: paintMat(),
  paintPlain: new THREE.MeshPhysicalMaterial({ color: '#1f6fe0', roughness: 0.33, metalness: 0.12, clearcoat: 1, clearcoatRoughness: 0.06 }),
  dark: std({ color: '#2a2e37', metalness: 0.6, roughness: 0.42 }),
  black: std({ color: '#17191e', roughness: 0.78 }),
  rubber: std({ color: '#1b1c20', roughness: 0.94 }),
  chrome: std({ color: '#f0f3f7', metalness: 1, roughness: 0.12 }),
  alu: std({ color: '#b8c0ca', metalness: 0.9, roughness: 0.32 }),
  rim: std({ color: '#c9ced6', metalness: 0.85, roughness: 0.24 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#cdeeff', transparent: true, opacity: 0.22, roughness: 0.04, metalness: 0, side: THREE.DoubleSide, depthWrite: false }),
  lamp: std({ color: '#fff7da', emissive: '#ffe7a0', emissiveIntensity: 2 }),
  tail: std({ color: '#ff4036', emissive: '#ff2a1a', emissiveIntensity: 1.4 }),
  helmet: new THREE.MeshPhysicalMaterial({ color: '#ffc400', roughness: 0.28, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05 }),
  visor: new THREE.MeshPhysicalMaterial({ color: '#1a1f2b', roughness: 0.06, metalness: 0.7, clearcoat: 1 }),
  suit: std({ color: '#ff8a1f', roughness: 0.78 }),
  pants: std({ color: '#2a2f3a', roughness: 0.85 }),
  boot: std({ color: '#e8ecf2', roughness: 0.55 }),
  glove: std({ color: '#1d2028', roughness: 0.7 }),
  stripe: std({ color: '#ffffff', roughness: 0.42 }),
  spring: std({ color: '#ffffff', roughness: 0.35, metalness: 0.45 }),
  seat: std({ color: '#191a1f', roughness: 0.6 }),
  caliper: std({ color: '#e5484d', roughness: 0.4, metalness: 0.3 }),
  gold: std({ color: '#d9a21b', metalness: 0.95, roughness: 0.28 }),
  plate: std({ color: '#f4f6f9', roughness: 0.45 }),
  carbon: std({ color: '#222429', roughness: 0.35, metalness: 0.4 })
};

// ================= Geometri-hjelpere =================
const V2 = THREE.Vector2, V3 = THREE.Vector3, UP = new V3(0, 1, 0);
function mk(geo, mat, parent, cast = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; if (parent) parent.add(m); return m; }
function merge(list) {
  const arr = list.map(g => g.index ? g.toNonIndexed() : g);
  for (const g of arr) { if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); }
  return mergeGeometries(arr, false);
}
function segGeo(a, b, r, radial = 10) {
  const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, radial, 1);
  g.translate(0, len / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()));
  g.translate(A.x, A.y, A.z);
  return g;
}
function capGeo(a, b, r) {
  const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), len = Math.max(0.001, d.length());
  const g = new THREE.CapsuleGeometry(r, len, 5, 12);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()));
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
  return g;
}
function tubeGeo(pts, r, seg = 40, radial = 8) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))), seg, r, radial, false); }
function rbox(w, h, d, r = 0.03) {
  r = Math.min(r, w / 2 - 0.002, h / 2 - 0.002);
  const b = Math.min(r, d / 2 - 0.002) * 0.9, sw = w - 2 * b * 0.9, sh = h - 2 * b * 0.9, rr = Math.max(0.002, Math.min(r - b * 0.9, sw / 2 - 0.001, sh / 2 - 0.001));
  const s = new THREE.Shape(), x = -sw / 2, y = -sh / 2;
  s.moveTo(x + rr, y); s.lineTo(x + sw - rr, y); s.quadraticCurveTo(x + sw, y, x + sw, y + rr); s.lineTo(x + sw, y + sh - rr);
  s.quadraticCurveTo(x + sw, y + sh, x + sw - rr, y + sh); s.lineTo(x + rr, y + sh); s.quadraticCurveTo(x, y + sh, x, y + sh - rr);
  s.lineTo(x, y + rr); s.quadraticCurveTo(x, y, x + rr, y);
  const dd = Math.max(0.001, d - 2 * b);
  const g = new THREE.ExtrudeGeometry(s, { depth: dd, bevelEnabled: b > 0.001, bevelThickness: b, bevelSize: b * 0.9, bevelSegments: 3, curveSegments: 5 });
  g.translate(0, 0, -dd / 2);
  return g;
}
function at(g, x, y, z = 0, rz = 0, ry = 0) { if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz); g.translate(x, y, z); return g; }
function shapeOf(pts) { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; }
function extrude(shape, depth, bevel, z0, seg = 3) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: seg, curveSegments: 24 });
  g.translate(0, 0, z0 === undefined ? -depth / 2 : z0);
  return g;
}
class Helix extends THREE.Curve {
  constructor(r, turns) { super(); this.r = r; this.n = turns; }
  getPoint(u, o = new V3()) { const a = u * Math.PI * 2 * this.n; return o.set(Math.cos(a) * this.r, u, Math.sin(a) * this.r); }
}
const unitCyl = r => { const g = new THREE.CylinderGeometry(r, r, 1, 14, 1); g.translate(0, 0.5, 0); return g; };
const unitBox = (w, d) => { const g = new THREE.BoxGeometry(w, 1, d); g.translate(0, 0.5, 0); return g; };
const _d = new V3();
function placeSeg(o, A, B, fixed) {
  _d.subVectors(B, A); const L = _d.length() || 1e-4;
  o.position.copy(A); o.quaternion.setFromUnitVectors(UP, _d.multiplyScalar(1 / L)); o.scale.set(1, fixed || L, 1);
}

// Startnummer-dekaler
function makeDecal(round) {
  const c = document.createElement('canvas'); c.width = 256; c.height = round ? 256 : 192;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -4 });
  return { c, tex, mat, round };
}
function drawDecal(d, num, ring) {
  const x = d.c.getContext('2d'), w = d.c.width, h = d.c.height;
  x.clearRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.strokeStyle = ring; x.lineWidth = d.round ? 16 : 12;
  x.beginPath();
  if (d.round) x.arc(w / 2, h / 2, w / 2 - 10, 0, Math.PI * 2); else x.roundRect(8, 8, w - 16, h - 16, 30);
  x.fill(); x.stroke();
  x.fillStyle = '#13284a'; x.font = `${d.round ? 150 : 132}px 'Lilita One','Arial Black',sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(String(num), w / 2, h / 2 + 8);
  d.tex.needsUpdate = true;
}
const DECAL = { car: makeDecal(true), bike: makeDecal(false) };

// ================= Ekstra materialer, vind og våt bakke =================
MAT.leather = std({ color: '#6b4226', roughness: 0.55 });
MAT.wood = std({ color: '#7a4a24', roughness: 0.5 });
MAT.grille = std({ color: '#121418', roughness: 0.5, metalness: 0.5 });
DECAL.racer = makeDecal(true); DECAL.sled = makeDecal(true); DECAL.tractor = makeDecal(true); DECAL.monster = makeDecal(true);
const WIND = { value: 0 }, WET = { value: 0 }, WSTR = { value: 1 };
// Skitt og gjørme på lakken: mest nederst, flekkete, og mer når man kjører i gjørme
{
  const u = MAT.paint.userData.u; u.uGrime = { value: 0.6 }; u.uGTop = { value: 0.05 }; u.uGBot = { value: -0.45 };
  const prev = MAT.paint.onBeforeCompile;
  MAT.paint.onBeforeCompile = sh => {
    prev(sh); Object.assign(sh.uniforms, { uGrime: u.uGrime, uGTop: u.uGTop, uGBot: u.uGBot });
    sh.fragmentShader = sh.fragmentShader.replace('uniform vec3 uStripe;', `uniform float uGrime, uGTop, uGBot; float gGrime = 0.0;
float gh3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453); }
float gn3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(mix(gh3(i), gh3(i+vec3(1,0,0)), f.x), mix(gh3(i+vec3(0,1,0)), gh3(i+vec3(1,1,0)), f.x), f.y), mix(mix(gh3(i+vec3(0,0,1)), gh3(i+vec3(1,0,1)), f.x), mix(gh3(i+vec3(0,1,1)), gh3(i+vec3(1,1,1)), f.x), f.y), f.z); }
uniform vec3 uStripe;`)
      .replace('  diffuseColor.rgb = mix(diffuseColor.rgb, col, clamp(m, 0.0, 1.0));\n}', `  diffuseColor.rgb = mix(diffuseColor.rgb, col, clamp(m, 0.0, 1.0));
  float gh = smoothstep(uGTop, uGBot, p.y);
  float n1 = gn3(p * 6.0), n2 = gn3(p * 19.0 + 3.0), n3 = gn3(p * 47.0 + 9.0);
  float splat = smoothstep(0.58, 0.8, n1 * 0.55 + n2 * 0.3 + n3 * 0.15 + gh * 0.4 - 0.15);
  gGrime = clamp(gh * 0.7 + splat * 0.75 * (0.3 + gh), 0.0, 1.0) * uGrime;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.3, 0.23, 0.15) * (0.8 + 0.4 * n2), gGrime * 0.85);
  diffuseColor.rgb *= 1.0 - 0.12 * smoothstep(uGTop + 0.3, uGBot, p.y);
}`)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n  material.clearcoat *= 1.0 - gGrime * 0.9;\n  material.roughness = mix(material.roughness, 0.95, gGrime * 0.9);');
  };
  MAT.paint.customProgramCacheKey = () => 'paint-v2';
}
function addWind(mat, amp, key) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = sh => {
    sh.uniforms.uTime = WIND; sh.uniforms.uWindStr = WSTR;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform float uWindStr;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
float wph = instanceMatrix[3].x * 0.35 + instanceMatrix[3].z * 0.27;
#else
float wph = 0.0;
#endif
float wsw = (sin(uTime * 1.8 + wph) + 0.4 * sin(uTime * 3.7 + wph * 1.7)) * ${amp.toFixed(3)} * uWindStr * max(position.y, 0.0);
transformed.x += wsw; transformed.z += wsw * 0.55;`);
    if (prev) prev(sh);
  };
  mat.customProgramCacheKey = () => 'wind-' + key;
  mat.needsUpdate = true;
}

// ================= Prosedyre-teksturer =================
const TEX = { size: 0 };
function periodic(size, cells, seed) {
  const g = new Float32Array(cells * cells), r = rng(seed); for (let i = 0; i < g.length; i++) g[i] = r();
  const out = new Float32Array(size * size), sc = cells / size;
  for (let y = 0; y < size; y++) {
    const fy = y * sc, iy = Math.floor(fy), ty = fy - iy, sy = ty * ty * (3 - 2 * ty), y0 = (iy % cells) * cells, y1 = ((iy + 1) % cells) * cells;
    for (let x = 0; x < size; x++) {
      const fx = x * sc, ix = Math.floor(fx), tx = fx - ix, sx = tx * tx * (3 - 2 * tx), x0 = ix % cells, x1 = (ix + 1) % cells;
      const a = g[y0 + x0], b = g[y0 + x1], c = g[y1 + x0], d = g[y1 + x1], top = a + (b - a) * sx, bot = c + (d - c) * sx;
      out[y * size + x] = top + (bot - top) * sy;
    }
  }
  return out;
}
function fbm(size, seed, oct, base) {
  const h = new Float32Array(size * size); let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++) { const n = periodic(size, base << o, seed + o * 17); for (let i = 0; i < h.length; i++) h[i] += n[i] * amp; tot += amp; amp *= 0.5; }
  for (let i = 0; i < h.length; i++) h[i] /= tot;
  return h;
}
function toTex(data, size, srgb) {
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true; return t;
}
function normalTex(H, size, str) {
  const o = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const ym = ((y - 1 + size) % size) * size, yp = ((y + 1) % size) * size, yr = y * size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size, xp = (x + 1) % size;
      const dx = (H[yr + xm] - H[yr + xp]) * str, dy = (H[yp + x] - H[ym + x]) * str, l = 1 / Math.sqrt(dx * dx + dy * dy + 1), i = (yr + x) * 4;
      o[i] = (dx * l * 0.5 + 0.5) * 255; o[i + 1] = (dy * l * 0.5 + 0.5) * 255; o[i + 2] = (l * 0.5 + 0.5) * 255; o[i + 3] = 255;
    }
  }
  return toTex(o, size, false);
}
const PAL = {
  grass: [[44, 96, 30], [104, 164, 56], [156, 200, 86]], dirt: [[146, 104, 64], [201, 150, 96], [224, 196, 150]],
  mud: [[52, 38, 25], [88, 64, 42], [128, 112, 92]], asph: [[46, 48, 52], [76, 78, 83], [124, 124, 126]],
  grav: [[92, 86, 78], [138, 130, 118], [182, 174, 160]], rock: [[70, 70, 72], [118, 116, 112], [158, 154, 146]], snow: [[200, 211, 226], [234, 240, 248], [252, 253, 255]]
};
function makeSurface(kind, size) {
  const ks = [...kind].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7);
  const n = size * size, sc = size / 512, r = rng(ks * 977 + size), wrap = x => ((x % size) + size) % size;
  const h = fbm(size, ks * 31 + 3, kind === 'asph' || kind === 'grav' ? 5 : 4, kind === 'asph' ? 16 : kind === 'grav' ? 12 : kind === 'rock' ? 3 : 4), e = new Float32Array(n);
  if (kind === 'grass') {
    const N = Math.round(n / 22);
    for (let i = 0; i < N; i++) {
      const x0 = r() * size, y0 = r() * size, a = r() * Math.PI * 2, L = (3 + r() * 8) * sc, b = 0.35 + r() * 0.65, ca = Math.cos(a), sa = Math.sin(a);
      for (let k = 0; k < L; k++) { const id = wrap(Math.round(y0 + sa * k)) * size + wrap(Math.round(x0 + ca * k)); const v = b * (1 - k / L * 0.6); if (v > e[id]) e[id] = v; }
    }
  } else {
    const N = Math.round(n / (kind === 'asph' ? 26 : kind === 'grav' ? 40 : kind === 'rock' ? 1500 : kind === 'snow' ? 900 : kind === 'mud' ? 700 : 220));
    for (let i = 0; i < N; i++) {
      const cx = Math.round(r() * size), cy = Math.round(r() * size), rad = (kind === 'asph' ? 0.6 + r() * 1.1 : kind === 'grav' ? 0.8 + r() * 1.9 : kind === 'rock' ? 4 + r() * 12 : kind === 'snow' ? 0.5 + r() * 1.2 : 1 + r() * 3.6) * sc, b = 0.4 + r() * 0.6, R = Math.ceil(rad);
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const d2 = (dx * dx + dy * dy) / (rad * rad); if (d2 < 1) { const id = wrap(cy + dy) * size + wrap(cx + dx), v = b * Math.sqrt(1 - d2); if (v > e[id]) e[id] = v; } }
    }
  }
  const rgba = new Uint8Array(n * 4), H = new Float32Array(n), P = PAL[kind];
  for (let i = 0; i < n; i++) {
    const v = h[i], ex = e[i], t0 = clamp((v - 0.28) * 1.9, 0, 1), k = kind === 'grass' ? ex * 0.75 : ex * 0.8;
    for (let c = 0; c < 3; c++) { let x = P[0][c] + (P[1][c] - P[0][c]) * t0; x += (P[2][c] - x) * k; if (kind === 'mud' && v > 0.62) x = x * 0.85 + 24; rgba[i * 4 + c] = clamp(x, 0, 255); }
    rgba[i * 4 + 3] = 255;
    H[i] = v * (kind === 'mud' ? 0.5 : 1) + ex * (kind === 'grass' ? 0.9 : 0.75);
  }
  return { map: toTex(rgba, size, true), normal: normalTex(H, size, kind === 'grass' ? 2.4 : kind === 'asph' ? 1.4 : kind === 'rock' ? 4.2 : kind === 'snow' ? 0.7 : kind === 'grav' ? 2.2 : 2.8) };
}
function buildTextures(size) {
  if (!size || TEX.size === size) return;
  for (const k of ['grass', 'dirt', 'mud', 'asph', 'grav', 'rock', 'snow']) if (TEX[k]) { TEX[k].map.dispose(); TEX[k].normal.dispose(); TEX[k] = null; }
  if (TEX.water) TEX.water.dispose();
  for (const k of ['grass', 'dirt', 'mud', 'asph']) TEX[k] = makeSurface(k, size);
  TEX.water = normalTex(fbm(size / 2, 99, 4, 3), size / 2, 3.2);
  TEX.size = size;
  for (const k in LTM) { LTM[k].dispose(); delete LTM[k]; }
}
const LTM = {};
const NOTILE_GLSL = `
varying vec3 vMix;
uniform sampler2D dirtMap, mudMap, asphMap, dirtN, mudN, asphN;
uniform float uWet, uMudGloss;
float lhash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float lnoise(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(lhash(i), lhash(i + vec2(1.0, 0.0)), u.x), mix(lhash(i + vec2(0.0, 1.0)), lhash(i + vec2(1.0, 1.0)), u.x), u.y); }
float lfbm(vec2 p) { return lnoise(p) * 0.55 + lnoise(p * 2.03 + 17.0) * 0.3 + lnoise(p * 4.07 + 31.0) * 0.15; }
// Tekstur uten synlig gjentakelse: blander to forskjøvne utgaver styrt av støy
vec4 texNT(sampler2D s, vec2 uv, float k) {
  float idx = k * 8.0, i = floor(idx), f = fract(idx);
  vec2 oa = sin(vec2(3.0, 7.0) * i), ob = sin(vec2(3.0, 7.0) * (i + 1.0));
  vec2 dx = dFdx(uv), dy = dFdy(uv);
  vec4 a = textureGrad(s, uv + oa, dx, dy), b = textureGrad(s, uv + ob, dx, dy);
  return mix(a, b, smoothstep(0.2, 0.8, f - 0.1 * dot(a.rgb - b.rgb, vec3(1.0))));
}
`;
function landTexMat(kind = 'std') {
  if (LTM[kind]) return LTM[kind];
  const mt = kind === 'mtn' || kind === 'mtnR'; if (mt && !TEX.grav) for (const k of ['grav', 'rock', 'snow']) TEX[k] = makeSurface(k, TEX.size);
  const hiQ = TEX.size >= 1024;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0, map: TEX.grass.map, normalMap: TEX.grass.normal, normalScale: new THREE.Vector2(0.9, 0.9) });
  if (kind === 'mtnR') { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -6; }
  const A = mt ? TEX.grav : TEX.dirt, B = mt ? TEX.rock : TEX.mud, Cc = mt ? TEX.snow : TEX.asph;
  const u = { dirtMap: { value: A.map }, mudMap: { value: B.map }, asphMap: { value: Cc.map }, dirtN: { value: A.normal }, mudN: { value: B.normal }, asphN: { value: Cc.normal }, uWet: WET, uMudGloss: { value: mt ? 0 : 1 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMix;\nvarying vec3 vMix;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMix = aMix;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + NOTILE_GLSL + (hiQ ? '#define LAND_HI\n' : '') + (mt ? '#define LAND_MTN\n' : ''))
      .replace('#include <map_fragment>', `#ifdef USE_MAP
  vec2 P = vMapUv * 2.5;
  float k1 = lnoise(P * 0.09), k2 = lnoise(P * 0.05 + 11.0);
  vec2 uvG = vMapUv * 0.62;
  vec4 grass = texNT(map, uvG, k1);
#ifdef LAND_HI
  vec4 grass2 = texNT(map, vec2(uvG.y, -uvG.x) * 0.47 + 0.31, k2);
  grass = mix(grass, grass2, smoothstep(0.35, 0.65, lfbm(P * 0.07 + 3.0)));
#endif
  // Store fargeflekker: frodig, tørt, mørkt, kløver og bar jord
  float m1 = lfbm(P * 0.028), m2 = lfbm(P * 0.09 + 7.0), m3 = lnoise(P * 0.55 + 3.0), m4 = lfbm(P * 0.21 + 40.0);
  vec3 tint = mix(vec3(0.86, 1.04, 0.8), vec3(1.2, 1.1, 0.7), smoothstep(0.52, 0.78, m1));
  tint = mix(tint, vec3(0.7, 0.86, 0.66), smoothstep(0.55, 0.8, m2) * 0.75);
  tint = mix(tint, vec3(0.78, 1.08, 0.74), smoothstep(0.6, 0.85, 1.0 - m1) * 0.5);
  grass.rgb *= tint * (0.9 + 0.2 * m3);
  vec4 dirt = texNT(dirtMap, vMapUv * 0.8, k2);
#ifndef LAND_MTN
  grass = mix(grass, dirt * vec4(0.95, 0.92, 0.88, 1.0), smoothstep(0.74, 0.84, m4) * 0.65 * (1.0 - vMix.z));
#endif
  vec4 sampledDiffuseColor = mix(grass, dirt * (0.92 + 0.16 * m3), vMix.x);
  sampledDiffuseColor = mix(sampledDiffuseColor, texNT(asphMap, vMapUv * 0.7, k1), vMix.z);
  sampledDiffuseColor = mix(sampledDiffuseColor, texNT(mudMap, vMapUv * 0.75, k2) * (0.9 + 0.2 * m3), vMix.y);
  sampledDiffuseColor.rgb *= 1.0 - 0.3 * uWet * (1.0 - vMix.z * 0.4);
  diffuseColor *= sampledDiffuseColor;
#endif`)
      .replace('#include <normal_fragment_maps>', `#ifdef USE_NORMALMAP_TANGENTSPACE
  vec2 Pn = vNormalMapUv * 2.5;
  vec3 nG = texNT(normalMap, vNormalMapUv * 0.62, lnoise(Pn * 0.09)).xyz;
  nG = mix(nG, texture2D(dirtN, vNormalMapUv * 0.8).xyz, vMix.x);
  nG = mix(nG, texture2D(asphN, vNormalMapUv * 0.7).xyz, vMix.z);
  nG = mix(nG, texture2D(mudN, vNormalMapUv * 0.75).xyz, vMix.y);
  vec3 mapN = nG * 2.0 - 1.0;
  mapN.xy *= normalScale * (1.0 - 0.6 * uWet * (vMix.z + vMix.y));
  normal = normalize( tbn * mapN );
#endif`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  roughnessFactor = mix(roughnessFactor, 0.72, vMix.z);
  roughnessFactor = mix(roughnessFactor, 0.28, clamp(uWet * 0.8 + vMix.y * 0.5 * uMudGloss, 0.0, 1.0));`);
  };
  m.customProgramCacheKey = () => 'land-tex-' + kind + (hiQ ? '-hi' : '');
  LTM[kind] = m;
  return m;
}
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

// ================= Veteranracer (egen design, 50-tallsstil) =================
function racerWheel(far) {
  if (!GEO.racerTire) {
    { const r = 0.38, hw = 0.085, pr = [[0.29, -hw * 0.95], [r - 0.06, -hw], [r - 0.02, -hw * 0.9], [r - 0.004, -hw * 0.6], [r, -hw * 0.42], [r - 0.012, -hw * 0.36], [r - 0.012, -hw * 0.28], [r, -hw * 0.22], [r, -0.006], [r - 0.012, 0], [r, 0.006], [r, hw * 0.22], [r - 0.012, hw * 0.28], [r - 0.012, hw * 0.36], [r, hw * 0.42], [r - 0.004, hw * 0.6], [r - 0.02, hw * 0.9], [r - 0.06, hw], [0.29, hw * 0.95]];
      const lt = new THREE.LatheGeometry(pr.map(([a, b]) => new V2(a, b)), 64); lt.rotateX(Math.PI / 2); GEO.racerTire = lt; }
    GEO.racerRim = new THREE.TorusGeometry(0.285, 0.02, 8, 48);
    const sp = [];
    for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2, s = k % 2 ? 1 : -1; sp.push(segGeo([Math.cos(a) * 0.06, Math.sin(a) * 0.06, s * 0.06], [Math.cos(a + 0.25 * s) * 0.28, Math.sin(a + 0.25 * s) * 0.28, 0.01], 0.0045, 4)); }
    GEO.racerSpokes = merge(sp);
    const hub = new THREE.CylinderGeometry(0.055, 0.07, 0.12, 16); hub.rotateX(Math.PI / 2); hub.translate(0, 0, 0.07);
    const w1 = new THREE.BoxGeometry(0.2, 0.035, 0.03); w1.translate(0, 0, 0.135);
    const w2 = new THREE.BoxGeometry(0.035, 0.2, 0.03); w2.translate(0, 0, 0.135);
    GEO.racerHub = merge([hub, w1, w2]);
    const drum = new THREE.CylinderGeometry(0.17, 0.17, 0.09, 24); drum.rotateX(Math.PI / 2); drum.translate(0, 0, -0.04); GEO.racerDrum = drum;
  }
  const hub = new THREE.Group(), spin = new THREE.Group(); hub.add(spin);
  mk(GEO.racerTire, MAT.rubber, spin); mk(GEO.racerRim, MAT.rim, spin); mk(GEO.racerSpokes, MAT.chrome, spin, false); mk(GEO.racerHub, MAT.chrome, spin, false); mk(GEO.racerDrum, MAT.dark, spin, false);
  return { hub, spin, far };
}
function buildRacer() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const prof = [[-1.97, 0.0], [-1.92, 0.12], [-1.75, 0.24], [-1.4, 0.33], [-0.9, 0.39], [-0.3, 0.42], [0.4, 0.42], [1.0, 0.38], [1.5, 0.3], [1.8, 0.2], [1.95, 0.1], [1.98, 0.0]];
  const lathe = new THREE.LatheGeometry(prof.map(([x, r]) => new V2(Math.max(r, 0.002), x)), 44);
  lathe.rotateZ(-Math.PI / 2); lathe.scale(1, 0.8, 0.86);
  const hump = capGeo([-0.78, 0.34, 0], [-1.5, 0.27, 0], 0.13); hump.scale(1, 1, 1.25);
  mk(merge([lathe, hump]), MAT.paint, body);
  // Cockpit, grill, frontrute
  const ck = new THREE.CircleGeometry(1, 32); ck.rotateX(-Math.PI / 2); ck.scale(0.42, 1, 0.24); ck.translate(-0.33, 0.338, 0);
  mk(ck, MAT.black, body, false);
  const rim = new THREE.TorusGeometry(1, 0.035, 8, 40); rim.rotateX(Math.PI / 2); rim.scale(0.43, 1, 0.25); rim.translate(-0.33, 0.345, 0);
  mk(rim, MAT.leather, body, false);
  const gr = new THREE.CircleGeometry(0.15, 24); gr.rotateY(Math.PI / 2); gr.scale(1, 0.8, 1); gr.translate(1.985, 0, 0); mk(gr, MAT.grille, body, false);
  const gring = new THREE.TorusGeometry(0.15, 0.016, 8, 30); gring.rotateY(Math.PI / 2); gring.scale(1, 0.8, 1); gring.translate(1.985, 0, 0);
  const chromeParts = [gring];
  for (let k = -3; k <= 3; k++) chromeParts.push(at(new THREE.BoxGeometry(0.01, 0.2, 0.012), 1.99, 0, k * 0.035));
  chromeParts.push(tubeGeo([[0.95, -0.06, 0.28], [0.75, -0.14, 0.38], [0.2, -0.16, 0.39], [-1.4, -0.16, 0.39], [-1.95, -0.1, 0.37]], 0.04, 50));
  chromeParts.push(segGeo([-1.95, -0.1, 0.37], [-2.05, -0.09, 0.37], 0.045, 14));
  chromeParts.push(tubeGeo([[0.12, 0.36, -0.24], [0.06, 0.55, -0.22], [0.06, 0.58, 0], [0.06, 0.55, 0.22], [0.12, 0.36, 0.24]], 0.012, 30));
  chromeParts.push(at(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16), -1.55, 0.34, 0));
  chromeParts.push(segGeo([0.08, 0.56, 0.18], [0.12, 0.66, 0.2], 0.008, 6), at(rbox(0.04, 0.05, 0.09, 0.015), 0.12, 0.68, 0.2));
  mk(merge(chromeParts), MAT.chrome, body);
  const ws = new THREE.BufferGeometry();
  ws.setAttribute('position', new THREE.Float32BufferAttribute([0.12, 0.36, -0.23, 0.12, 0.36, 0.23, 0.06, 0.56, 0.21, 0.12, 0.36, -0.23, 0.06, 0.56, 0.21, 0.06, 0.56, -0.21], 3)); ws.computeVertexNormals();
  mk(ws, MAT.glass, body, false);
  for (const z of [1, -1]) { const p = new THREE.PlaneGeometry(0.34, 0.34); if (z < 0) p.rotateY(Math.PI); p.translate(-0.05, -0.01, z * 0.368); mk(p, DECAL.racer.mat, body, false); }
  // Fører med skinnhjelm, briller og skjerf
  const d = new THREE.Group(); d.name = 'driver'; body.add(d);
  mk(merge([capGeo([-0.45, 0.2, 0], [-0.36, 0.56, 0], 0.17), capGeo([-0.38, 0.5, -0.17], [-0.15, 0.43, -0.16], 0.055), capGeo([-0.15, 0.43, -0.16], [0.0, 0.47, -0.1], 0.05), capGeo([-0.38, 0.5, 0.17], [-0.15, 0.43, 0.16], 0.055), capGeo([-0.15, 0.43, 0.16], [0.0, 0.47, 0.1], 0.05)]), MAT.suit, d);
  const sw = new THREE.TorusGeometry(0.17, 0.014, 8, 30); sw.rotateY(Math.PI / 2); sw.rotateZ(-0.5); sw.translate(0.02, 0.46, 0); mk(sw, MAT.wood, d);
  mk(merge([new THREE.SphereGeometry(0.05, 10, 8).translate(0.0, 0.47, 0.1), new THREE.SphereGeometry(0.05, 10, 8).translate(0.0, 0.47, -0.1)]), MAT.glove, d);
  const hg = new THREE.Group(); hg.position.set(-0.36, 0.78, 0); d.add(hg);
  mk(new THREE.SphereGeometry(0.17, 22, 16), std({ color: '#f0c9a4', roughness: 0.7 }), hg);
  mk(new THREE.SphereGeometry(0.182, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), MAT.helmet, hg);
  for (const z of [0.07, -0.07]) { const g = new THREE.TorusGeometry(0.045, 0.013, 8, 20); g.rotateY(Math.PI / 2); g.translate(0.155, 0.015, z); mk(g, MAT.chrome, hg, false); const l = new THREE.CircleGeometry(0.04, 16); l.rotateY(Math.PI / 2); l.translate(0.162, 0.015, z); mk(l, MAT.visor, hg, false); }
  const strap = new THREE.TorusGeometry(0.178, 0.012, 6, 36); strap.rotateX(Math.PI / 2); strap.rotateZ(0.25); strap.translate(0, 0.02, 0); mk(strap, MAT.leather, hg, false);
  mk(capGeo([-0.38, 0.62, -0.08], [-0.38, 0.62, 0.08], 0.075), MAT.stripe, d);
  const scarfG = new THREE.Group(); scarfG.position.set(-0.45, 0.63, 0.05); d.add(scarfG);
  const sc = new THREE.PlaneGeometry(0.42, 0.09); sc.translate(-0.21, 0, 0);
  const scarf = mk(sc, MAT.stripe.clone(), scarfG, false); scarf.material.side = THREE.DoubleSide; MAT.scarf = scarf.material;
  // Hjul og hjuloppheng
  const wheels = [[racerWheel(false), racerWheel(true)], [racerWheel(false), racerWheel(true)]];
  wheels.flat().forEach(w => { if (w.far) w.hub.rotation.y = Math.PI; root.add(w.hub); });
  const rodG = unitCyl(0.016), arms = [];
  for (let i = 0; i < 2; i++) for (const sd of [1, -1]) for (const up of [0.06, -0.16]) arms.push({ i, sd, up, m: mk(rodG, MAT.chrome, root, false) });
  return { type: 'racer', root, body, wheels, arms, scarfG };
}

// ================= Dyr: elg, hare og fugler =================
function buildMoose() {
  const g = new THREE.Group(), fur = std({ color: '#4b3625', roughness: 0.92 }), dark = std({ color: '#2d2018', roughness: 0.9 }), ant = std({ color: '#cdb88e', roughness: 0.7 });
  const body = new THREE.Group(); g.add(body);
  const torso = capGeo([-0.72, 1.55, 0], [0.7, 1.64, 0], 0.46); torso.scale(1, 1, 0.82);
  mk(merge([torso, new THREE.SphereGeometry(0.42, 16, 12).scale(1.1, 0.9, 0.8).translate(0.5, 1.92, 0), capGeo([0.8, 1.8, 0], [1.22, 2.12, 0], 0.21)]), fur, body);
  const head = new THREE.Group(); head.position.set(1.28, 2.16, 0); body.add(head);
  mk(merge([capGeo([0, 0, 0], [0.5, -0.26, 0], 0.16), new THREE.SphereGeometry(0.16, 12, 10).scale(1.1, 1, 0.9).translate(0.56, -0.3, 0), capGeo([0.1, -0.12, 0], [0.12, -0.45, 0], 0.05)]), dark, head);
  mk(merge([new THREE.SphereGeometry(0.025, 8, 6).translate(0.18, 0.06, 0.12), new THREE.SphereGeometry(0.025, 8, 6).translate(0.18, 0.06, -0.12)]), MAT.black, head, false);
  mk(merge([new THREE.ConeGeometry(0.06, 0.2, 6).rotateX(0.9).translate(-0.02, 0.14, 0.14), new THREE.ConeGeometry(0.06, 0.2, 6).rotateX(-0.9).translate(-0.02, 0.14, -0.14)]), fur, head);
  const plate = shapeOf([[0, 0], [0.12, 0.18], [0.46, 0.26], [0.62, 0.48], [0.5, 0.52], [0.42, 0.38], [0.34, 0.56], [0.22, 0.4], [0.12, 0.5], [0.02, 0.3]]);
  for (const sd of [1, -1]) { const a = extrude(plate, 0.035, 0.01, 0, 1); a.rotateY(-Math.PI / 2); if (sd < 0) a.scale(1, 1, -1); a.rotateZ(0.25); a.translate(0, 0.1, sd * 0.1); mk(a, ant, head); }
  const legs = [];
  for (const [x, z, front] of [[0.58, 0.24, 1], [0.58, -0.24, 1], [-0.6, 0.22, 0], [-0.6, -0.22, 0]]) {
    const L = new THREE.Group(); L.position.set(x, 1.38, z); body.add(L);
    mk(merge([capGeo([0, 0, 0], [0.02, -0.62, 0], 0.09), capGeo([0.02, -0.62, 0], [-0.02, -1.26, 0], 0.055)]), fur, L);
    mk(at(rbox(0.12, 0.08, 0.1, 0.03), 0.02, -1.33, 0), dark, L);
    legs.push({ L, front, z });
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, body, head, legs };
}
function buildHare() {
  const g = new THREE.Group(), fur = std({ color: '#8b6f52', roughness: 0.9 }), white = std({ color: '#efe9df', roughness: 0.9 });
  mk(merge([new THREE.SphereGeometry(0.2, 14, 10).scale(1.4, 0.95, 0.85).translate(0, 0.26, 0), new THREE.SphereGeometry(0.11, 12, 10).scale(1.2, 1, 0.9).translate(0.27, 0.38, 0), capGeo([0.22, 0.48, 0.04], [0.16, 0.72, 0.07], 0.03), capGeo([0.22, 0.48, -0.04], [0.16, 0.72, -0.07], 0.03), capGeo([-0.12, 0.15, 0.1], [0.05, 0.05, 0.1], 0.05), capGeo([-0.12, 0.15, -0.1], [0.05, 0.05, -0.1], 0.05)]), fur, g);
  mk(new THREE.SphereGeometry(0.06, 10, 8).translate(-0.29, 0.3, 0), white, g);
  mk(merge([new THREE.SphereGeometry(0.018, 6, 5).translate(0.36, 0.41, 0.06), new THREE.SphereGeometry(0.018, 6, 5).translate(0.36, 0.41, -0.06)]), MAT.black, g, false);
  return g;
}
function buildBird() {
  const g = new THREE.Group(), m = std({ color: '#2a2a2e', roughness: 0.8, side: THREE.DoubleSide });
  mk(capGeo([-0.15, 0, 0], [0.15, 0, 0], 0.05), m, g, false);
  const wing = new THREE.BufferGeometry(); wing.setAttribute('position', new THREE.Float32BufferAttribute([0.08, 0, 0, -0.08, 0, 0, -0.02, 0, 0.42], 3)); wing.computeVertexNormals();
  const wl = mk(wing, m, g, false), wr = mk(wing.clone().scale(1, 1, -1), m, g, false);
  return { g, wl, wr };
}

// ================= Verden: 3D-løype, 10 m bred =================
const CH = 30, _c = { x: 0, z: 0 }, SEA = C.SEA;
function trackPos(s, u, y, o) { C.center(s, _c); const h = C.heading(s); return o.set(_c.x - Math.sin(h) * u, y, _c.z + Math.cos(h) * u); }
// Skyver terrenget på innsiden av krappe svinger sammen så det aldri bretter seg
function compU(s, u) {
  if (C.track === 'mountain' || C.track === 'winter') return u;
  const a = Math.abs(u); if (a <= 5.6) return u;
  const k = C.kappa(s); if (k * u <= 0) return u;
  const lim = clamp(0.75 / Math.max(1e-4, Math.abs(k)), 9, 60); if (lim >= 36) return u;
  return Math.sign(u) * (5.6 + (a - 5.6) * (lim - 5.6) / 30.4);
}
function terrainY(s, u) { return Math.abs(u) <= 5.6 ? C.groundVis(s, u) : C.sideH(s, compU(s, u), C.bgH(s)); }
const M_LAND = std({ vertexColors: true, roughness: 0.95, metalness: 0 });
const M_RAMP = std({ vertexColors: true, roughness: 0.75, flatShading: true });
const M_CURB = std({ vertexColors: true, roughness: 0.5 });
const M_MARK = std({ vertexColors: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const M_RAIL = std({ color: '#b9c1ca', metalness: 0.85, roughness: 0.32, side: THREE.DoubleSide });
const M_WATER = new THREE.MeshPhysicalMaterial({ color: '#4d8f93', roughness: 0.05, metalness: 0.05, transparent: true, opacity: 0.82, normalScale: new THREE.Vector2(0.22, 0.22) });
// Bekk med hvitt skum som renner
const M_CREEK = (() => {
  const m = new THREE.MeshPhysicalMaterial({ color: '#2f7f8c', roughness: 0.05, metalness: 0.0, transparent: true, opacity: 1, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.3, normalScale: new THREE.Vector2(0.35, 0.35), depthWrite: false });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = WIND;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aE; varying float vE; varying vec2 vFl;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvE = aE; vFl = uv;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uTime; varying float vE; varying vec2 vFl;
float ch(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float cn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(ch(i), ch(i+vec2(1,0)), f.x), mix(ch(i+vec2(0,1)), ch(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <normal_fragment_maps>', `
  { vec2 fp = vFl * vec2(2.4, 1.8);
    float e = 0.12, t1 = uTime * 1.4;
    float h0 = cn(fp * vec2(1.0, 2.0) + vec2(-t1, 0.0)) + 0.5 * cn(fp * 3.1 + vec2(-t1 * 1.7, t1 * 0.2));
    float hx = cn((fp + vec2(e, 0.0)) * vec2(1.0, 2.0) + vec2(-t1, 0.0)) + 0.5 * cn((fp + vec2(e, 0.0)) * 3.1 + vec2(-t1 * 1.7, t1 * 0.2));
    float hy = cn((fp + vec2(0.0, e)) * vec2(1.0, 2.0) + vec2(-t1, 0.0)) + 0.5 * cn((fp + vec2(0.0, e)) * 3.1 + vec2(-t1 * 1.7, t1 * 0.2));
    vec3 pn = normalize(vec3((h0 - hx) * 0.9, (h0 - hy) * 0.9, 1.0));
    normal = normalize(normal + (pn.x * vec3(1.0, 0.0, 0.0) + pn.y * vec3(0.0, 0.0, 1.0)) * 0.6); }`)
      .replace('#include <map_fragment>', `
  float f1 = cn(vFl * vec2(3.0, 4.0) + vec2(-uTime * 1.8, 0.0)), f2 = cn(vFl * vec2(7.0, 9.0) + vec2(-uTime * 3.1, uTime * 0.4));
  float bank = smoothstep(0.42, 0.62, vE);
  float foam = smoothstep(0.55, 0.85, f1 * 0.6 + f2 * 0.4) * 0.55 + bank * smoothstep(0.35, 0.7, f2) * 0.8;
  diffuseColor.rgb = mix(mix(vec3(0.07, 0.28, 0.32), vec3(0.42, 0.56, 0.44), bank * 0.8), vec3(0.95), clamp(foam, 0.0, 1.0));
  diffuseColor.a = mix(0.86, 0.35, smoothstep(0.35, 0.65, vE)) + foam * 0.5;
  diffuseColor.a = clamp(diffuseColor.a, 0.0, 1.0) * (1.0 - smoothstep(0.62, 0.72, vE));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = mix(roughnessFactor, 0.5, clamp(foam, 0.0, 1.0));');
  };
  m.customProgramCacheKey = () => 'creek-v2';
  return m;
})();
const M_SEA = new THREE.MeshPhysicalMaterial({ color: '#1e4a5a', roughness: 0.05, metalness: 0.05, normalScale: new THREE.Vector2(0.3, 0.3) });
const fallTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d'); x.fillStyle = 'rgba(230,242,255,0.55)'; x.fillRect(0, 0, 64, 256); for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(255,255,255,${0.3 + Math.random() * 0.6})`; x.fillRect(Math.random() * 64, Math.random() * 256, 1 + Math.random() * 3, 20 + Math.random() * 70); } const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
const M_FALL = new THREE.MeshBasicMaterial({ map: fallTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
const UL_LO = (() => { const tr = [-5, -4.2, -3.2, -2.2, -1.2, -0.4, 0.4, 1.2, 2.2, 3.2, 4.2, 5]; const sd = [5.3, 5.6, 6.0, 6.8, 7.8, 9.5, 12, 15, 19, 24, 30, 36]; return [...sd.slice().reverse().map(v => -v), ...tr, ...sd]; })();
const UL_HI = (() => { const tr = []; for (let u = -5; u <= 5.001; u += 0.5) tr.push(+u.toFixed(2)); const sd = [5.3, 5.6, 6.0, 6.4, 6.8, 7.3, 7.8, 8.6, 9.5, 10.7, 12, 13.5, 15, 17, 19, 21.5, 24, 27, 30, 33, 36]; return [...sd.slice().reverse().map(v => -v), ...tr, ...sd]; })();
const PALM = { gA: new THREE.Color('#63bd3f'), gB: new THREE.Color('#54ab35'), dirt: new THREE.Color('#a38c57'), mud: new THREE.Color('#5a4330'), curb: new THREE.Color('#7d6c4b'), s1: new THREE.Color('#5aae3c'), s2: new THREE.Color('#46952f'), s3: new THREE.Color('#7cbf50'), hi: new THREE.Color('#8fc265') };
const PALF = { asph: new THREE.Color('#4a4e54'), grav: new THREE.Color('#8b8373'), rock: new THREE.Color('#7e7f84'), grass: new THREE.Color('#5a9a3c'), shore: new THREE.Color('#8f8a80') };
const DG = {}, DM = {};
function initDeco() {
  DG.trunk = (() => { const g = new THREE.CylinderGeometry(0.1, 0.17, 1, 7); g.translate(0, 0.5, 0); return g; })();
  DG.pine = merge([at(new THREE.ConeGeometry(1.15, 1.7, 8), 0, 1.45), at(new THREE.ConeGeometry(0.9, 1.5, 8), 0, 2.35), at(new THREE.ConeGeometry(0.58, 1.25, 8), 0, 3.15)]);
  DG.spruce = merge([at(new THREE.ConeGeometry(1.0, 1.5, 9), 0, 1.3), at(new THREE.ConeGeometry(0.85, 1.4, 9), 0, 2.1), at(new THREE.ConeGeometry(0.68, 1.3, 9), 0, 2.85), at(new THREE.ConeGeometry(0.5, 1.2, 9), 0, 3.55), at(new THREE.ConeGeometry(0.3, 1.0, 9), 0, 4.2)]);
  DG.round = merge([at(new THREE.IcosahedronGeometry(1.05, 1), 0, 2.3), at(new THREE.IcosahedronGeometry(0.78, 1), 0.62, 1.95, 0.2), at(new THREE.IcosahedronGeometry(0.72, 1), -0.58, 2.05, -0.15), at(new THREE.IcosahedronGeometry(0.6, 1), 0.1, 2.95, 0.1)]);
  DG.birch = merge([at(new THREE.IcosahedronGeometry(0.75, 1), 0, 3.0), at(new THREE.IcosahedronGeometry(0.6, 1), 0.35, 2.6, 0.2), at(new THREE.IcosahedronGeometry(0.55, 1), -0.32, 2.7, -0.15), at(new THREE.IcosahedronGeometry(0.45, 1), 0.05, 3.6, 0.05)]);
  DG.bush = merge([at(new THREE.IcosahedronGeometry(0.55, 1), 0, 0.35), at(new THREE.IcosahedronGeometry(0.42, 1), 0.45, 0.28, 0.1), at(new THREE.IcosahedronGeometry(0.4, 1), -0.42, 0.25, -0.05)]);
  DG.rock = (() => { const g = new THREE.DodecahedronGeometry(1, 0), p = g.attributes.position, m = {}; for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(2)},${p.getY(i).toFixed(2)},${p.getZ(i).toFixed(2)}`; if (!m[k]) m[k] = 0.72 + Math.random() * 0.55; const f = m[k]; p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.72, p.getZ(i) * f); } g.computeVertexNormals(); return g; })();
  DG.tuft = merge([at(new THREE.ConeGeometry(0.035, 0.34, 3), 0, 0.17, 0, 0.18), at(new THREE.ConeGeometry(0.035, 0.28, 3), 0.05, 0.14, 0.03, -0.25), at(new THREE.ConeGeometry(0.03, 0.3, 3), -0.04, 0.15, -0.02, 0.05), at(new THREE.ConeGeometry(0.03, 0.24, 3), 0.0, 0.12, 0.05, -0.1), at(new THREE.ConeGeometry(0.03, 0.32, 3), 0.03, 0.16, -0.05, 0.3)]);
  DG.flower = merge([at(new THREE.IcosahedronGeometry(0.055, 0), 0, 0.2), segGeo([0, 0, 0], [0, 0.18, 0], 0.008, 4)]);
  DG.post = (() => { const g = new THREE.BoxGeometry(0.12, 1, 0.12); g.translate(0, 0.5, 0); return g; })();
  DG.rpost = (() => { const g = new THREE.BoxGeometry(0.1, 0.9, 0.14); g.translate(0, 0.45, 0); return g; })();
  DG.rail = (() => { const g = new THREE.BoxGeometry(1, 0.075, 0.055); g.translate(0.5, 0, 0); return g; })();
  DG.bale = (() => { const g = new THREE.CylinderGeometry(0.46, 0.46, 1.2, 16); g.rotateZ(Math.PI / 2); return g; })();
  DG.log = (() => { const g = new THREE.CylinderGeometry(0.17, 0.17, 1, 14); g.rotateX(Math.PI / 2); return g; })();
  DM.trunk = std({ color: '#ffffff', roughness: 0.92 });
  DM.leaf = std({ color: '#ffffff', roughness: 0.85, flatShading: true });
  DM.rock = std({ color: '#ffffff', roughness: 0.9, flatShading: true });
  DM.tuft = std({ color: '#ffffff', roughness: 0.9 });
  DM.wood = std({ color: '#9a6a3a', roughness: 0.85 });
  DM.bale = std({ color: '#ffffff', roughness: 0.95 });
  DM.log = [std({ color: '#5e4128', roughness: 0.95 }), std({ color: '#c9a06a', roughness: 0.8 }), std({ color: '#c9a06a', roughness: 0.8 })];
  DM.post = std({ color: '#5c6168', roughness: 0.6, metalness: 0.4 });
  DG.house = {};
}
const PINE_C = ['#2f6b2a', '#3a7d32', '#2a5e2a', '#356f2c'].map(c => new THREE.Color(c));
const ROUND_C = ['#4f9a35', '#5fae3f', '#6dbb47', '#82c24b', '#4a8f33'].map(c => new THREE.Color(c));
const BIRCH_C = ['#86c34e', '#9ccc55', '#78b845'].map(c => new THREE.Color(c));
const TUFT_C = ['#4e9f2c', '#5cb338', '#6ec244', '#3f8f27'].map(c => new THREE.Color(c));
const FLOWER_C = ['#ffffff', '#ffd84a', '#ff7aa8', '#b58cff', '#ff9d3a', '#5aa0ff'].map(c => new THREE.Color(c));
const ROCK_C = ['#8c8f96', '#9da1a8', '#7c7f86', '#a8a49a'].map(c => new THREE.Color(c));
const BALE_C = ['#d9b24c', '#cfa641', '#e2c060'].map(c => new THREE.Color(c));
const TRUNK_C = new THREE.Color('#7a4f2a'), BIRCHT_C = new THREE.Color('#ece8de');
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new V3(), _s = new V3(), XV = new V3(1, 0, 0);
const _white = new THREE.Color('#ffffff');
function inst(geo, mat, list, cast) {
  if (!list.length) return null;
  const im = new THREE.InstancedMesh(geo, mat, list.length);
  list.forEach((it, i) => {
    if (it.q) _q.copy(it.q); else { _e.set(it.rx || 0, it.ry || 0, it.rz || 0, 'YXZ'); _q.setFromEuler(_e); }
    _p.set(it.x, it.y, it.z); _s.set(it.sx ?? it.s, it.sy ?? it.s, it.sz ?? it.s); _m4.compose(_p, _q, _s);
    im.setMatrixAt(i, _m4); im.setColorAt(i, it.c || _white);
  });
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  im.castShadow = !!cast; im.receiveShadow = true; im.frustumCulled = false;
  return im;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
function bannerTex(text, start) {
  return canvasTex(512, 128, (x, W, H) => {
    x.fillStyle = start ? '#1f6fe0' : '#13284a'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#13284a' : '#ffffff'; x.fillRect(i * 32, j * 13, 32, 13); x.fillRect(i * 32, H - 26 + j * 13, 32, 13); }
    x.fillStyle = start ? '#ffffff' : '#ffc400'; x.font = "70px 'Lilita One','Arial Black',sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, H / 2 + 4);
  });
}
function buildGate(s, text, start, grp, disp) {
  const g = new THREE.Group(); trackPos(s, 0, C.prof(s), g.position); g.rotation.y = -C.heading(s); grp.add(g);
  const w = start ? 7.4 : 5.6, tx = bannerTex(text, start), fm = std({ map: tx, roughness: 0.6 }), sm = std({ color: start ? '#1f6fe0' : '#13284a', roughness: 0.6 });
  const ban = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, w), [fm, fm, sm, sm, sm, sm]); ban.position.y = 3.75; ban.castShadow = true; g.add(ban);
  const pg = merge([at(new THREE.CylinderGeometry(0.15, 0.17, 4.7, 14), 0, 2.35, -6.7), at(new THREE.CylinderGeometry(0.15, 0.17, 4.7, 14), 0, 2.35, 6.7), at(new THREE.BoxGeometry(0.26, 0.26, 13.7), 0, 4.55, 0),
    at(new THREE.BoxGeometry(0.03, 0.22, 0.03), 0, 4.35, w / 2 - 0.3), at(new THREE.BoxGeometry(0.03, 0.22, 0.03), 0, 4.35, -w / 2 + 0.3)]);
  mk(pg, MAT.dark, g);
  disp.push(tx, fm, sm, ban.geometry, pg);
  if (start) {
    const chk = canvasTex(64, 640, (x) => { for (let j = 0; j < 20; j++) for (let i = 0; i < 2; i++) { x.fillStyle = (i + j) % 2 ? '#13284a' : '#ffffff'; x.fillRect(i * 32, j * 32, 32, 32); } });
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 10), std({ map: chk, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    line.rotation.x = -Math.PI / 2; line.position.y = 0.02; line.receiveShadow = true; g.add(line);
    disp.push(chk, line.geometry, line.material);
  }
}
const WOOD = [new THREE.Color('#c38c45'), new THREE.Color('#ae7834')], WSIDE = new THREE.Color('#7a4f22'), WLIP = new THREE.Color('#e5484d');
function buildRamp(R, grp, disp) {
  const pos = [], col = [], P = (s, u, y) => trackPos(s, u, y, new V3());
  const put = (vs, cl) => { for (const v of vs) { pos.push(v.x, v.y, v.z); col.push(cl.r, cl.g, cl.b); } };
  const quad = (a, b, c, d, cl) => put([a, b, c, a, c, d], cl);
  const top = d => R.H * Math.pow(d / R.L, 1.6), uL = R.u - R.W / 2, uR = R.u + R.W / 2, n = 12;
  for (let i = 0; i < n; i++) {
    const d0 = R.L * i / n, d1 = R.L * (i + 1) / n, s0 = R.s0 + d0, s1 = R.s0 + d1, y0 = C.prof(s0), y1 = C.prof(s1);
    const a = P(s0, uL, y0 + top(d0)), b = P(s0, uR, y0 + top(d0)), c = P(s1, uR, y1 + top(d1)), d = P(s1, uL, y1 + top(d1));
    quad(a, b, c, d, i === n - 1 ? WLIP : WOOD[i & 1]);
    quad(P(s0, uL, y0 - 0.05), a, d, P(s1, uL, y1 - 0.05), WSIDE);
    quad(P(s0, uR, y0 - 0.05), P(s1, uR, y1 - 0.05), c, b, WSIDE);
  }
  const sL = R.s0 + R.L, sG = sL + 0.9, yl = C.prof(sL) + R.H, yg = C.prof(sG) - 0.03;
  const lL = P(sL, uL, yl), lR = P(sL, uR, yl), gL = P(sG, uL, yg), gR = P(sG, uR, yg);
  quad(lL, lR, gR, gL, WSIDE);
  put([P(sL, uL, C.prof(sL) - 0.05), lL, gL], WSIDE); put([P(sL, uR, C.prof(sL) - 0.05), gR, lR], WSIDE);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, M_RAMP); m.castShadow = true; m.receiveShadow = true; grp.add(m); disp.push(g);
}
// Bånd langs løypa (kantstein, veioppmerking, rekkverk)
function ribbon(s0, s1, ds, prof, colorAt, mat, grp, disp, cast) {
  const pos = [], col = [], A = new V3(), B = new V3(), Cc = new V3(), D = new V3(), cl = new THREE.Color();
  for (let s = s0; s < s1 - 1e-6; s += ds) {
    const sb = Math.min(s1, s + ds), ya = C.prof(s) + C.dip(s), yb = C.prof(sb) + C.dip(sb);
    if (!colorAt(s + ds / 2, cl)) continue;
    for (let j = 0; j < prof.length - 1; j++) {
      const [u0, h0] = prof[j], [u1, h1] = prof[j + 1];
      trackPos(s, u0, ya + h0, A); trackPos(s, u1, ya + h1, B); trackPos(sb, u1, yb + h1, Cc); trackPos(sb, u0, yb + h0, D);
      for (const v of [A, B, Cc, A, Cc, D]) { pos.push(v.x, v.y, v.z); col.push(cl.r, cl.g, cl.b); }
    }
  }
  if (!pos.length) return;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = !!cast; grp.add(m); disp.push(g);
}
const CURB_R = new THREE.Color('#e5484d'), CURB_W = new THREE.Color('#f4f4f4'), MARK_Y = new THREE.Color('#f2c230'), MARK_W = new THREE.Color('#f2f2f2'), RAIL_C = new THREE.Color('#ffffff');
function houseTemplate(kind) {
  if (DG.house[kind]) return DG.house[kind];
  const g = new THREE.Group(), wallC = { red: '#a8322a', white: '#efece4', yellow: '#e2b850', blue: '#6f8fa8', boat: '#9c2f27' }[kind];
  const boat = kind === 'boat', W = boat ? 3.2 : 4.6, D = boat ? 4.2 : 3.6, H = boat ? 2.2 : 2.7;
  mk(at(new THREE.BoxGeometry(W, H, D), 0, H / 2), std({ color: wallC, roughness: 0.8 }), g);
  const roof = new THREE.Shape(); roof.moveTo(-W / 2 - 0.3, 0); roof.lineTo(0, 1.5); roof.lineTo(W / 2 + 0.3, 0); roof.closePath();
  const rg = extrude(roof, D + 0.4, 0.02); rg.translate(0, H, 0);
  mk(rg, std({ color: boat ? '#2b2b30' : '#5d7a36', roughness: 0.95 }), g);
  const trim = std({ color: '#f4f2ea', roughness: 0.6 }), glass = std({ color: '#25303a', roughness: 0.2, metalness: 0.3 });
  if (!boat) {
    for (const x of [-1.2, 1.2]) { mk(at(new THREE.BoxGeometry(0.9, 0.95, 0.06), x, 1.55, D / 2 + 0.02), trim, g, false); mk(at(new THREE.BoxGeometry(0.72, 0.78, 0.07), x, 1.55, D / 2 + 0.03), glass, g, false); }
    mk(at(new THREE.BoxGeometry(0.9, 1.9, 0.07), 0, 0.95, D / 2 + 0.03), std({ color: '#3d2a1c', roughness: 0.7 }), g, false);
    mk(at(new THREE.BoxGeometry(0.4, 1.2, 0.4), W / 4, H + 1.0, 0), std({ color: '#7a3b2e', roughness: 0.9 }), g);
  } else mk(at(new THREE.BoxGeometry(0.06, 1.7, 2.2), W / 2 + 0.03, 0.85, 0), std({ color: '#5a1d18', roughness: 0.8 }), g, false);
  DG.house[kind] = g; return g;
}
function boatMesh() {
  if (DG.boat) return DG.boat.clone();
  const g = new THREE.Group();
  const hull = shapeOf([[-2.2, 0.4], [2.4, 0.4], [1.9, -0.25], [-1.9, -0.3]]);
  mk(extrude(hull, 1.4, 0.15), std({ color: '#f2f0ea', roughness: 0.5 }), g);
  mk(segGeo([0.2, 0.4, 0], [0.2, 5.2, 0], 0.05, 8), std({ color: '#d8d8d8', metalness: 0.5, roughness: 0.4 }), g);
  const sl = new THREE.BufferGeometry(); sl.setAttribute('position', new THREE.Float32BufferAttribute([0.25, 0.8, 0, 0.25, 5.0, 0, 2.0, 0.85, 0, 0.15, 0.8, 0, -1.6, 0.85, 0, 0.15, 4.4, 0], 3)); sl.computeVertexNormals();
  mk(sl, std({ color: '#fbfaf6', roughness: 0.8, side: THREE.DoubleSide }), g);
  DG.boat = g; return g.clone();
}
function buildChunk(ci) {
  if (save.track === 'mountain') return buildChunkMtn(ci);
  if (save.track === 'winter') return buildChunkWin(ci);
  const s0 = ci * CH, Q = QUAL[save.set.q], hi = Q.hires, tex = !!Q.tex && !!TEX.size, fj = save.track === 'fjord';
  const r = rng(ci * 7919 + (fj ? 5 : 13)), grp = new THREE.Group(), disp = [], pick = a => a[(r() * a.length) | 0];
  const col = new THREE.Color(), UL = hi ? UL_HI : UL_LO, nu = UL.length, ds = hi ? 0.5 : 1, ns = Math.round(CH / ds);
  const BGc = new Map(), bgAt = s => { const k = Math.round(s); if (!BGc.has(k)) BGc.set(k, C.bgH(k)); return BGc.get(k); };
  const hy = (s, u) => Math.abs(u) <= 5.6 ? C.groundVis(s, u) : C.sideH(s, u, bgAt(s));
  // ---- Bakken ----
  {
    const N = (ns + 1) * nu, pos = new Float32Array(N * 3), cols = new Float32Array(N * 3), uvs = new Float32Array(N * 2), mix = new Float32Array(N * 3), idx = [];
    let k = 0;
    for (let i = 0; i <= ns; i++) {
      const s = s0 + i * ds; C.center(s, _c); const h = C.heading(s), sn = Math.sin(h), cs = Math.cos(h), bg = bgAt(s), stripe = Math.floor((s - C.STARTX) / 6) & 1;
      for (let j = 0; j < nu; j++, k++) {
        const u0 = UL[j], u = compU(s, u0), a = Math.abs(u0);
        const y = a <= 5.0 ? C.groundVis(s, u) : a <= 5.6 ? C.prof(s) + C.dip(s) - (a - 5.0) * 0.05 : C.sideH(s, u, bg);
        pos[k * 3] = _c.x - sn * u; pos[k * 3 + 1] = y; pos[k * 3 + 2] = _c.z + cs * u;
        uvs[k * 2] = u / 2.5; uvs[k * 2 + 1] = s / 2.5;
        const n = C.noise(s * 0.21 + u * 0.37) * 0.5 + 0.5, n2 = C.noise(s * 0.9 + u * 1.3 + 40) * 0.5 + 0.5;
        let md = 0, mm = 0, ma = 0;
        if (!fj) {
          if (a < 5.0) {
            const rc = 1.6 * C.noise(s * 0.018 + 5), du = Math.abs(u - rc), rut = Math.exp(-((du - 0.95) ** 2) / 0.09) * (0.55 + 0.45 * (C.noise(s * 0.3 + u) * 0.5 + 0.5));
            md = 0.93 - 0.5 * Math.exp(-((u - rc) ** 2) / 0.3) * (0.55 + 0.45 * n2) - 0.35 * smooth(4.35, 5.0, a) * n + rut * 0.15; mm = C.mudW(s, u);
          }
          else if (a <= 5.6) { md = 0.85; mm = C.mudW(s, u) * 0.6; }
          else { md = smooth(0.62, 0.92, C.noise(s * 0.05 + u * 0.09 + 3) * 0.5 + 0.5) * 0.45; mm = C.mudW(s, u) * 0.8; }
        } else {
          if (a < 4.7) ma = 1;
          else if (a <= 5.6) md = 0.95;
          else if (u0 < 0) md = clamp(0.35 + smooth(1, 8, a - 5.6) * 0.55 + (n - 0.5) * 0.5, 0, 1);
          else md = clamp(smooth(SEA + 3.5, SEA + 0.4, y) * 0.95 + smooth(0.65, 0.95, n2) * 0.35, 0, 1);
        }
        md = clamp(md, 0, 1); mm = clamp(mm, 0, 1);
        mix[k * 3] = md; mix[k * 3 + 1] = mm; mix[k * 3 + 2] = ma;
        if (tex) {
          const v = 0.88 + n * 0.2; col.setRGB(v, v, v);
          if (fj && a > 5.6 && md > 0.3) col.setRGB(v * 0.82, v * 0.86, v * 0.95);
          if (a > 12) col.r *= 1 + 0.06 * smooth(14, 36, a);
        } else if (!fj) {
          col.copy(a < 5 ? (stripe ? PALM.gA : PALM.gB) : PALM.s1);
          if (a > 5.6) col.lerp(PALM.s2, n).lerp(PALM.s3, n2 * 0.4).lerp(PALM.hi, smooth(14, 36, a) * 0.45);
          col.lerp(a <= 5.6 && a >= 5 ? PALM.curb : PALM.dirt, md).lerp(PALM.mud, mm).multiplyScalar(0.92 + n * 0.16);
        } else {
          col.copy(PALF.grass).lerp(u0 < 0 && a > 5.6 ? PALF.rock : PALF.shore, md).lerp(PALF.asph, ma);
          if (a > 4.7 && a <= 5.6) col.copy(PALF.grav);
          col.multiplyScalar(0.9 + n * 0.18);
        }
        cols[k * 3] = col.r; cols[k * 3 + 1] = col.g; cols[k * 3 + 2] = col.b;
      }
    }
    for (let i = 0; i < ns; i++) for (let j = 0; j < nu - 1; j++) { const a = i * nu + j, b = (i + 1) * nu + j; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); g.setAttribute('aMix', new THREE.BufferAttribute(mix, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, tex ? landTexMat() : M_LAND); m.receiveShadow = true; grp.add(m); disp.push(g);
  }
  const P3 = new V3(), place = (s, u, y) => { trackPos(s, u, y, P3); return { x: P3.x, y: P3.y, z: P3.z }; };
  const trunks = [], pines = [], spruces = [], rounds = [], birches = [], bushes = [], rocks = [], tufts = [], flowers = [], posts = [], rails = [], bales = [], logs = [];
  const startOK = s0 + CH > C.STARTX - 40, wet = s => !fj && C.dip(s) < -0.02;
  if (!fj && startOK) {
    // Kantstein som følger bakken både sideveis og opp og ned
    for (const sd of [-1, 1]) {
      const pr = [[5.0, 0.004], [5.06, 0.075], [5.32, 0.075], [5.38, 0.004]].map(([u, h]) => [sd * u, h]); if (sd < 0) pr.reverse();
      ribbon(s0, s0 + CH, ds, pr, (s, cl) => { cl.copy(Math.floor(s - C.STARTX) & 1 ? CURB_W : CURB_R); return true; }, M_CURB, grp, disp, false);
    }
    // Gjerde
    for (let s = Math.ceil(s0 / 2.5) * 2.5; s < s0 + CH; s += 2.5) {
      for (const sd of [-1, 1]) {
        const u = sd * 6.4, p0 = place(s, u, hy(s, u)), p1 = place(s + 2.5, u, hy(s + 2.5, u));
        posts.push({ ...p0, y: p0.y - 0.1, s: 1, sy: 1.05, ry: -C.heading(s) + r() * 0.2 });
        const dir = new V3(p1.x - p0.x, p1.y - p0.y, p1.z - p0.z), L = dir.length(); dir.multiplyScalar(1 / L);
        const q = new THREE.Quaternion().setFromUnitVectors(XV, dir);
        for (const hh of [0.42, 0.8]) rails.push({ x: p0.x, y: p0.y + hh, z: p0.z, q, s: 1, sx: L });
      }
    }
    for (let s = s0 + 2; s < s0 + CH; s += 10) if (s > C.STARTX + 20 && r() < 0.3) { const sd = r() < 0.5 ? -1 : 1, h = C.heading(s); for (let b = 0; b < 1 + ((r() * 2) | 0); b++) { const ss = s + b * 1.25; if (wet(ss) || C.mudW(ss, sd * 5.95) > 0.3) continue; bales.push({ ...place(ss, sd * 5.95, C.prof(ss) + C.dip(ss) + 0.45), ry: -h, s: 1, c: pick(BALE_C) }); } }
  }
  if (fj && startOK) {
    // Veioppmerking: gul stiplet midtlinje og hvite kantlinjer
    ribbon(s0, s0 + CH, 1, [[-0.08, 0.012], [0.08, 0.012]], (s, cl) => { if (((s - C.STARTX) % 12 + 12) % 12 > 4) return false; cl.copy(MARK_Y); return true; }, M_MARK, grp, disp);
    for (const sd of [-1, 1]) { const pr = [[sd * 4.45, 0.012], [sd * 4.6, 0.012]]; if (sd < 0) pr.reverse(); ribbon(s0, s0 + CH, ds, pr, (s, cl) => { cl.copy(MARK_W); return true; }, M_MARK, grp, disp); }
    // Rekkverk på begge sider
    for (const sd of [-1, 1]) {
      const pr = [[sd * 5.4, 0.55], [sd * 5.46, 0.66], [sd * 5.4, 0.77], [sd * 5.46, 0.88]];
      ribbon(s0, s0 + CH, 1, pr, (s, cl) => { cl.copy(RAIL_C); return true; }, M_RAIL, grp, disp, true);
      for (let s = Math.ceil(s0 / 2) * 2; s < s0 + CH; s += 2) posts.push({ ...place(s, sd * 5.52, C.prof(s) - 0.05), s: 1, ry: -C.heading(s) });
    }
  }
  // Gårder og kyr
  const fz = !fj ? placeFarm({ s0, r: rng(ci * 31337 + 5), hy, grp, disp, ci }) : []; FARMZ.set(ci, fz);
  const inFarm = (s, u) => { if (!fz.length) return false; trackPos(s, u, 0, _fzp); return fz.some(z => (z.x - _fzp.x) ** 2 + (z.z - _fzp.z) ** 2 < z.r * z.r); };
  // Trær og planter
  for (let k = 0; k < Math.round((fj ? 12 : 9) * Q.deco); k++) { const s = s0 + r() * CH, u = compU(s, (r() < 0.5 ? -1 : 1) * (7 + r() * 27)); rocks.push({ ...place(s, u, hy(s, u) - 0.1), s: (fj ? 0.4 : 0.25) + r() * (fj ? 1.2 : 0.7), ry: r() * 6, rx: r() * 0.4, c: pick(ROCK_C) }); }
  let vlod = null;
  if (!Q.veg) {
    const nTree = Math.round((fj ? 13 : 20) * Q.deco);
    for (let k = 0; k < nTree; k++) {
      const s = s0 + r() * CH, sd = fj ? (r() < 0.55 ? -1 : 1) : (r() < 0.5 ? -1 : 1);
      const u = compU(s, sd * (fj ? 8 + Math.pow(r(), 0.9) * 27 : 11.5 + Math.pow(r(), 0.8) * 24)), y = hy(s, u);
      if ((fj && y < SEA + 0.6) || wet(s) || inFarm(s, u) || (s > -45 && s < 30 && Math.abs(u) < 25)) continue;
      const p = place(s, u, y - 0.05), sc = 0.85 + r() * 0.8, kind = r();
      if (kind < (fj ? 0.35 : 0.28)) { trunks.push({ ...p, s: sc, sy: sc * 0.9, c: TRUNK_C }); pines.push({ ...p, s: sc, ry: r() * 6, c: pick(PINE_C) }); }
      else if (kind < (fj ? 0.6 : 0.48)) { trunks.push({ ...p, s: sc * 0.9, sy: sc * 1.0, c: TRUNK_C }); spruces.push({ ...p, s: sc * 1.05, sy: sc * 1.25, ry: r() * 6, c: pick(PINE_C) }); }
      else if (kind < (fj ? 0.92 : 0.7)) { trunks.push({ ...p, s: sc * 0.75, sy: sc * 2.4, c: BIRCHT_C }); birches.push({ ...p, s: sc, ry: r() * 6, c: pick(BIRCH_C) }); }
      else { trunks.push({ ...p, s: sc * 1.1, sy: sc * 1.7, c: TRUNK_C }); rounds.push({ ...p, s: sc, ry: r() * 6, c: pick(ROUND_C) }); }
    }
    for (let k = 0; k < Math.round((fj ? 4 : 10) * Q.deco); k++) { const s = s0 + r() * CH, u = compU(s, (r() < 0.5 ? -1 : 1) * (7.3 + r() * 4.2)), y = hy(s, u); if ((fj && y < SEA + 0.4) || wet(s)) continue; bushes.push({ ...place(s, u, y - 0.08), s: 0.55 + r() * 0.6, ry: r() * 6, c: pick(ROUND_C) }); }
    const nT = Math.round((fj ? 40 : 80) * Q.grass);
    for (let k = 0; k < nT; k++) { const s = s0 + r() * CH, u = compU(s, (r() < 0.5 ? -1 : 1) * (5.65 + Math.pow(r(), 1.5) * 12)), y = hy(s, u); if ((fj && (y < SEA + 0.3 || (u < 0 && Math.abs(u) > 8))) || wet(s)) continue; tufts.push({ ...place(s, u, y), s: 0.8 + r() * 0.8, ry: r() * 6, c: pick(TUFT_C) }); }
    for (let k = 0; k < Math.round((fj ? 10 : 30) * Q.grass); k++) { const s = s0 + r() * CH, u = compU(s, (r() < 0.5 ? -1 : 1) * (6 + r() * 14)), y = hy(s, u); if ((fj && y < SEA + 0.3) || wet(s)) continue; flowers.push({ ...place(s, u, y), s: 0.8 + r() * 0.6, ry: r() * 6, c: pick(FLOWER_C) }); }
  } else {
    const vr = rng(ci * 104729 + 77);
    vlod = () => vegChunk({ s0, r: vr, hy, place, grp, disp, Q, kind: fj ? 'fjord' : 'meadow', wet, compU, uMax: 34,
      skip: fj ? (s, u, y) => y < SEA + 0.6 : (s, u) => inFarm(s, u),
      grassOK: fj ? (s, u) => Math.abs(u) < 5.75 ? 0 : (u < -8.5 && C.noise(s * 0.31 + u * 0.47) < 0.15) ? 0 : 1
        : (s, u) => { const a = Math.abs(u); if (a >= 4.95 && a <= 5.5) return 0; if (C.mudW(s, u) > 0.28) return 0; if (a < 4.95) return Math.abs(u - 1.6 * C.noise(s * 0.018 + 5)) < 0.4 && !C.surfAt(s, u) && C.noise(s * 0.2) > -0.2 ? 0.32 : 0; return 1; },
      grassK: fj ? 0.55 : 1, flowerK: fj ? 0.4 : 1 });
  }
  // Hinder: stokker, hoppkanter, pytter og bekker
  if (!fj) {
    const k0 = Math.floor(s0 / C.SEG) - 1;
    for (let kk = k0; kk <= k0 + 2; kk++) for (const f of C.featList(kk)) {
      if (f.s0 < s0 || f.s0 >= s0 + CH) continue;
      if (f.type === 'ramp') buildRamp(f, grp, disp);
      else if (f.type === 'boulder') rocks.push({ ...place(f.s0, f.u, C.prof(f.s0) - 0.08), sx: f.W * 0.5, sy: f.H * 1.35, sz: f.L * 0.55, ry: -C.heading(f.s0) + Math.PI / 2, rx: 0, c: pick(ROCK_C) });
      else if (f.type === 'log') { const sc = f.branch ? 0.68 : f.H / 0.3, y = C.prof(f.s0) + 0.15 * sc; logs.push({ ...place(f.s0, f.u, y), ry: -C.heading(f.s0) + (f.branch ? (r() - 0.5) * 0.35 : 0), rx: 0, s: sc, sz: f.W }); if (f.branch) for (let q = 0; q < 3; q++) { const ss = f.s0 + (r() - 0.5) * 0.5, uu = f.u + (r() - 0.5) * f.W * 0.8; logs.push({ ...place(ss, uu, C.prof(ss) + 0.06), ry: -C.heading(f.s0) + (r() - 0.5) * 1.6 + 1.2, rx: 0, s: 0.3, sz: 0.5 + r() * 0.6 }); } }
      else if (f.type === 'stone') rocks.push({ ...place(f.s0, f.u, C.prof(f.s0) - 0.05), s: f.W * 0.48, sy: 0.42, sz: 0.62, ry: -C.heading(f.s0) + 1.57, rx: 0, c: pick(ROCK_C) });
      else if (f.type === 'puddle') {
        const sc = f.s0 + f.L / 2, g = new THREE.CircleGeometry(1, 32), pa = g.attributes.position, uv = g.attributes.uv;
        for (let q = 0; q < pa.count; q++) { const ss = sc + pa.getX(q) * f.L / 2 * 0.95, uu = f.u - pa.getY(q) * f.W / 2 * 0.95; trackPos(ss, uu, C.prof(ss) - 0.022, P3); pa.setXYZ(q, P3.x, P3.y, P3.z); uv.setXY(q, uu / 3, ss / 3); }
        g.computeVertexNormals(); const w = new THREE.Mesh(g, M_WATER); w.receiveShadow = true; w.renderOrder = 1; grp.add(w); disp.push(g);
      } else if (f.type === 'creek') {
        const sc = f.s0 + f.L / 2, HS = (f.L + 3) / 2 * 0.86, us = [];
        for (let u = -34; u <= 34.01; u += Math.abs(u) < 7 ? 0.5 : 1.5) us.push(u);
        const NS = 12, pos = [], uvs = [], idx = [], edge = [];
        for (let i = 0; i <= NS; i++) {
          const t = i / NS * 2 - 1, ss = sc + t * HS;
          for (const u0 of us) { const uu = compU(ss, u0), y = hy(sc, compU(sc, u0)) + 0.3; trackPos(ss, uu, y, P3); pos.push(P3.x, P3.y, P3.z); uvs.push(u0 / 3, ss / 3); edge.push(Math.abs(t)); }
        }
        const nu2 = us.length; for (let i = 0; i < NS; i++) for (let j = 0; j < nu2 - 1; j++) { const a = i * nu2 + j, b = a + nu2; idx.push(a, a + 1, b, a + 1, b + 1, b); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('aE', new THREE.Float32BufferAttribute(edge, 1)); g.setIndex(idx); g.computeVertexNormals();
        const w = new THREE.Mesh(g, M_CREEK); w.receiveShadow = true; w.renderOrder = 1; grp.add(w); disp.push(g);
        for (let q = 0; q < 10; q++) { const ss = sc + (r() - 0.5) * (f.L + 4), u = compU(ss, (r() < 0.5 ? -1 : 1) * (5.8 + r() * 10)); rocks.push({ ...place(ss, u, hy(ss, u) - 0.1), s: 0.2 + r() * 0.35, ry: r() * 6, c: pick(ROCK_C) }); }
      }
    }
  } else {
    // Hus og naust ved fjorden, båter, fossefall
    if (r() < 0.55) {
      for (let tries = 0; tries < 8; tries++) {
        const s = s0 + 3 + r() * (CH - 6), u = compU(s, 15 + r() * 16), y = hy(s, u);
        if (y > SEA + 0.9 && y < SEA + 9) { const h = houseTemplate(pick(['red', 'white', 'yellow', 'red', 'blue'])).clone(); trackPos(s, u, y - 0.2, h.position); h.rotation.y = -C.heading(s) + (r() < 0.5 ? 0 : Math.PI / 2) + (r() - 0.5) * 0.3; grp.add(h); break; }
      }
    }
    if (r() < 0.35) {
      for (let tries = 0; tries < 10; tries++) {
        const s = s0 + 3 + r() * (CH - 6), u = compU(s, 18 + r() * 18), y = hy(s, u);
        if (Math.abs(y - SEA) < 0.6) { const h = houseTemplate('boat').clone(); trackPos(s, u, SEA - 0.3, h.position); h.rotation.y = -C.heading(s) + Math.PI / 2; grp.add(h); break; }
      }
    }
    if (r() < 0.18) { const b = boatMesh(), s = s0 + r() * CH; trackPos(s, 55 + r() * 90, SEA - 0.05, b.position); b.rotation.y = r() * 6; grp.add(b); }
    if (ci % 11 === 4) {
      const s = s0 + CH / 2, h = C.heading(s), top = C.sideH(s, compU(s, -15), bgAt(s)), base = C.prof(s) + 0.3;
      const A = trackPos(s, compU(s, -15), top, new V3()), B = trackPos(s, -6.3, base, new V3());
      const T = new V3(Math.cos(h), 0, Math.sin(h)).multiplyScalar(1.1), g = new THREE.BufferGeometry(), len = A.distanceTo(B) / 6;
      const v = [A.clone().sub(T), A.clone().add(T), B.clone().add(T), B.clone().sub(T)];
      g.setAttribute('position', new THREE.Float32BufferAttribute([...v[0].toArray(), ...v[1].toArray(), ...v[2].toArray(), ...v[0].toArray(), ...v[2].toArray(), ...v[3].toArray()], 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, len, 1, len, 1, 0, 0, len, 1, 0, 0, 0], 2)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, M_FALL); m.renderOrder = 2;
      grp.add(m); disp.push(g); grp.userData.fall = { s, u: -9 };
      for (let q = 0; q < 6; q++) rocks.push({ ...place(s + (r() - 0.5) * 4, -6 - r() * 1.5, base - 0.4), s: 0.3 + r() * 0.5, ry: r() * 6, c: pick(ROCK_C) });
    }
  }
  const leafMat = DM.leaf, tuftMat = DM.tuft;
  for (const im of [inst(DG.trunk, DM.trunk, trunks, true), inst(DG.pine, leafMat, pines, true), inst(DG.spruce, leafMat, spruces, true), inst(DG.round, leafMat, rounds, true), inst(DG.birch, leafMat, birches, true), inst(DG.bush, leafMat, bushes, true),
    inst(Q.veg ? VEG.boulder[1] : DG.rock, Q.veg ? VEG.mat.rock : DM.rock, rocks, true), inst(DG.tuft, tuftMat, tufts, false), inst(DG.flower, tuftMat, flowers, false), inst(fj ? DG.rpost : DG.post, fj ? DM.post : DM.wood, posts, true), inst(DG.rail, DM.wood, rails, true), inst(DG.bale, DM.bale, bales, true), inst(DG.log, DM.log, logs, true)]) {
    if (im) { grp.add(im); disp.push({ dispose: () => im.dispose() }); }
  }
  if (s0 <= C.STARTX + 16 && C.STARTX + 16 < s0 + CH) buildGate(C.STARTX + 16, 'START', true, grp, disp);
  if (!fj && s0 <= C.MEAD.END && C.MEAD.END < s0 + CH) buildGate(C.MEAD.END, save.set.lang === 'en' ? 'FINISH' : 'MÅL', false, grp, disp);
  const cc = trackPos(s0 + CH / 2, 0, C.prof(s0 + CH / 2), new V3());
  return { grp, disp, lod: null, vegFn: vlod, cx: cc.x, cz: cc.z };
}
const world = new THREE.Group(); scene.add(world);
const chunks = new Map();
function updateChunks(sx, all) {
  const a = Math.floor((sx - 50) / CH), b = Math.floor((sx + 285) / CH);
  let built = 0;
  for (let i = a; i <= b; i++) if (!chunks.has(i)) { if (!all && built >= 1) break; const ch = buildChunk(i); world.add(ch.grp); chunks.set(i, ch); built++; if (all && ch.vegFn) { ch.lod = ch.vegFn(); ch.vegFn = null; } }
  if (!built) for (let i = a; i <= b; i++) { const ch = chunks.get(i); if (ch && ch.vegFn) { ch.lod = ch.vegFn(); ch.vegFn = null; ch.lodNear = ch.grassOn = undefined; break; } }
  for (const [i, ch] of chunks) if (i < a - 1 || i > b + 1) { world.remove(ch.grp); ch.disp.forEach(d => d.dispose()); chunks.delete(i); FARMZ.delete(i); }
}
function clearChunks() { for (const [, ch] of chunks) { world.remove(ch.grp); ch.disp.forEach(d => d.dispose()); } chunks.clear(); FARMZ.clear(); }

// ================= Fjell, skyer og fjord =================
const far = new THREE.Group(), clouds = new THREE.Group(); scene.add(far, clouds);
const sea = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), M_SEA); sea.rotation.x = -Math.PI / 2; sea.position.y = SEA; sea.receiveShadow = true; scene.add(sea);
const M_MTN = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, fog: false });
const M_CLOUD = std({ color: '#ffffff', roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.42, flatShading: true, fog: false, transparent: true, opacity: 0.95 });
function buildFar() {
  while (far.children.length) { const m = far.children.pop(); m.geometry.dispose(); }
  while (clouds.children.length) { const m = clouds.children.pop(); m.geometry.dispose(); }
  const fj = save.track === 'fjord', mt = save.track === 'mountain', wi = save.track === 'winter', r = rng(fj ? 91 : mt ? 63 : wi ? 55 : 77);
  const mc = (fj ? ['#6d7f92', '#7a8ea2', '#62768b', '#839aaf'] : ['#7d93ad', '#8aa0b8', '#6f86a1', '#90a5b9']).map(c => new THREE.Color(c).lerp(HORIZON, 0.25)), snow = new THREE.Color('#f6f9ff').lerp(HORIZON, 0.15);
  const paint = (g, cl) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = cl.r; a[i * 3 + 1] = cl.g; a[i * 3 + 2] = cl.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const N = fj ? 46 : mt ? 60 : 40;
  // Fjellkjede rundt hele horisonten
  const rg = mt ? buildRange(2500, 4400, 560, 63, true) : wi ? buildRange(520, 1400, 300, 55, false, true) : buildRange(440, 1250, 235, fj ? 91 : 77);
  const rm = new THREE.Mesh(rg, M_RANGE); rm.position.y = mt ? 10 : wi ? 20 : -8; far.add(rm);
  M_RANGE.userData.hz.uHazeR.value.set(mt ? 2000 : 380, mt ? 5600 : 1300); M_RANGE.userData.hz.uHazeK.value = mt ? 0.42 : 0.62;
  const cg = new THREE.IcosahedronGeometry(1, 1);
  for (let k = 0; k < 26; k++) {
    const n = 4 + ((r() * 4) | 0), parts = [];
    for (let j = 0; j < n; j++) { const sc = 4 + r() * 5, q = cg.clone(); q.scale(sc * 1.3, sc * 0.8, sc); q.translate((j - n / 2) * 5 + r() * 2, r() * 2.4, r() * 3); parts.push(q); }
    const g = new THREE.Mesh(merge(parts), M_CLOUD), ang = r() * Math.PI * 2, R = 170 + r() * 220;
    g.position.set(Math.cos(ang) * R, 60 + r() * 40, Math.sin(ang) * R); g.rotation.y = r() * 6; clouds.add(g);
  }
  sea.visible = fj;
}

// ================= Vegetasjon for Middels/Høy: trær med greiner og blader, tett gress, blomster =================
const VEG = { ready: false };
const SUNV = { value: new V3(0, 1, 0) }, DAYU = { value: 1 };
const GRASSU = { uFadeA: { value: 55 }, uFadeB: { value: 82 }, near: { value: new THREE.Vector4(60, 76, 190, 0.4) }, far: { value: new THREE.Vector4(60, 76, 190, 0.4) }, flower: { value: new THREE.Vector4(110, 145, 0, 0) }, lupine: { value: new THREE.Vector4(190, 245, 0, 0) } };
function vtex(w, h, seed, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h, rng(seed));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
function drawLeaf(x, px, py, len, wid, ang, fill, rib) {
  x.save(); x.translate(px, py); x.rotate(ang);
  x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len * 0.35, -wid, len, 0); x.quadraticCurveTo(len * 0.35, wid, 0, 0); x.fillStyle = fill; x.fill();
  if (rib) { x.beginPath(); x.moveTo(len * 0.05, 0); x.lineTo(len * 0.85, 0); x.strokeStyle = rib; x.lineWidth = 1; x.stroke(); }
  x.restore();
}
function makeVegTextures() {
  const T = {};
  // Løvklase: mange blader rundt små kvister
  // Malerisk løvklase: tydelige enkeltblader med lyse kanter og mørkere midtparti
  const leafCluster = (seed, nL, lenA, lenB, hue0, hueR, lightA, lightB, droop) => vtex(256, 256, seed, (x, w, h, r) => {
    x.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const a = r() * 6.28; x.strokeStyle = 'rgba(70,52,34,0.9)'; x.lineWidth = 1.5 + r() * 1.5; x.beginPath(); x.moveTo(128, 128); x.quadraticCurveTo(128 + Math.cos(a + 0.3) * 45, 128 + Math.sin(a + 0.3) * 45 + droop * 20, 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92 + droop * 40); x.stroke(); }
    const L = [];
    for (let i = 0; i < nL; i++) { const a = r() * 6.28, d = 96 * Math.pow(r(), 0.62); L.push([a, d, r()]); }
    L.sort((p, q) => p[1] - q[1]);
    L.forEach(([a, d, k], i) => {
      const px = 128 + Math.cos(a) * d, py = 128 + Math.sin(a) * d + droop * d * 0.25, len = lenA + r() * (lenB - lenA), wid = len * (0.42 + r() * 0.12), ang = a + (r() - 0.5) * 0.9 + droop * 0.6;
      const lt = lightA + (lightB - lightA) * (0.35 + 0.65 * (d / 96)) * (0.75 + r() * 0.35), hh = hue0 + r() * hueR;
      x.save(); x.translate(px, py); x.rotate(ang);
      const g = x.createLinearGradient(0, 0, len, 0); g.addColorStop(0, hsl(hh, 52, lt * 0.78)); g.addColorStop(0.65, hsl(hh - 4, 58, lt)); g.addColorStop(1, hsl(hh - 10, 62, lt * 1.12));
      x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(len * 0.25, -wid * 1.05, len * 0.75, -wid * 0.7, len, 0); x.bezierCurveTo(len * 0.75, wid * 0.7, len * 0.25, wid * 1.05, 0, 0); x.fillStyle = g; x.fill();
      x.strokeStyle = hsl(hh - 8, 45, Math.min(80, lt * 1.35), 0.55); x.lineWidth = 1.1; x.beginPath(); x.moveTo(len * 0.08, 0); x.lineTo(len * 0.86, 0); x.stroke();
      x.restore();
    });
  });
  T.leaf = leafCluster(11, 95, 30, 46, 80, 26, 30, 52, 0);
  T.birch = leafCluster(23, 120, 20, 30, 70, 24, 36, 60, 1);
  T.spruce = vtex(256, 128, 37, (x, w, h, r) => {
    const env = px => 6 + 56 * Math.pow(1 - px / 256, 0.75);
    const needles = (x0, y0, dirA, len, scale) => {
      for (let i = 0; i < len; i += 2.2) {
        const px = x0 + Math.cos(dirA) * i, py = y0 + Math.sin(dirA) * i, e = env(px) * scale;
        for (const sd of [-1, 1]) {
          const a = dirA + sd * (0.85 + r() * 0.45), L = e * (0.45 + r() * 0.5);
          x.strokeStyle = hsl(118 + r() * 26, 34 + r() * 18, 16 + r() * 20); x.lineWidth = 1.5 + r();
          x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke();
        }
      }
    };
    x.lineCap = 'round';
    for (let k = 0; k < 7; k++) { const bx = 20 + k * 30 + r() * 10, sd = k % 2 ? 1 : -1, a = sd * (0.55 + r() * 0.2), L = env(bx) * 0.9; needles(bx, 64, a, L, 0.45); }
    x.strokeStyle = '#4a3624'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 64); x.lineTo(250, 64); x.stroke();
    needles(2, 64, 0, 248, 1);
  });
  // Furunåler i dusker
  T.pine = vtex(256, 256, 41, (x, w, h, r) => {
    x.lineCap = 'round';
    for (let c = 0; c < 9; c++) {
      const cx = 50 + r() * 156, cy = 50 + r() * 156;
      for (let i = 0; i < 70; i++) { const a = r() * 6.28, L = 28 + r() * 34, d = r() * 8; x.strokeStyle = hsl(92 + r() * 30, 36 + r() * 16, 20 + r() * 22); x.lineWidth = 1.3 + r() * 0.8; x.beginPath(); x.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); x.lineTo(cx + Math.cos(a) * (d + L), cy + Math.sin(a) * (d + L)); x.stroke(); }
    }
  });
  // Bark
  T.bark = vtex(128, 256, 53, (x, w, h, r) => {
    x.fillStyle = '#5b4330'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) { x.fillStyle = r() < 0.5 ? 'rgba(30,20,12,0.35)' : 'rgba(140,110,80,0.22)'; x.fillRect(r() * w, r() * h, 1 + r() * 3, 12 + r() * 50); }
    for (let i = 0; i < 26; i++) { let px = r() * w; x.strokeStyle = 'rgba(20,12,6,0.6)'; x.lineWidth = 1.5 + r() * 2; x.beginPath(); let py = r() * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.5) * 6; py += 10 + r() * 14; x.lineTo(px, py); } x.stroke(); }
  }, true);
  T.birchBark = vtex(128, 256, 59, (x, w, h, r) => {
    x.fillStyle = '#ebe7dc'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(${150 + r() * 60},${150 + r() * 60},${140 + r() * 60},0.25)`; x.fillRect(r() * w, r() * h, 2 + r() * 6, 1 + r() * 3); }
    for (let i = 0; i < 70; i++) { x.fillStyle = 'rgba(25,22,20,0.85)'; x.fillRect(r() * w, r() * h, 4 + r() * 20, 1.2 + r() * 2.2); }
    for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(30,26,24,0.75)'; x.beginPath(); x.ellipse(r() * w, r() * h, 6 + r() * 14, 3 + r() * 8, 0, 0, 6.28); x.fill(); }
  }, true);
  T.pineBark = vtex(128, 256, 61, (x, w, h, r) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#b4683a'); g.addColorStop(1, '#8a5234'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { x.fillStyle = r() < 0.5 ? 'rgba(60,30,15,0.35)' : 'rgba(230,160,110,0.25)'; x.fillRect(r() * w, r() * h, 6 + r() * 18, 2 + r() * 5); }
  }, true);
  // Blomster: 4 hoder øverst, stengel-grønt nederst
  T.flower = vtex(256, 128, 67, (x, w, h, r) => {
    const cell = (i, f) => { x.save(); x.translate(32 + i * 64, 32); f(); x.restore(); };
    cell(0, () => { for (let p = 0; p < 14; p++) { x.save(); x.rotate(p / 14 * 6.28); x.fillStyle = '#fbfbf6'; x.beginPath(); x.ellipse(0, -15, 4.5, 13, 0, 0, 6.28); x.fill(); x.restore(); } x.fillStyle = '#f2c42c'; x.beginPath(); x.arc(0, 0, 7, 0, 6.28); x.fill(); });
    cell(1, () => { for (let p = 0; p < 5; p++) { x.save(); x.rotate(p / 5 * 6.28); x.fillStyle = '#ffd21f'; x.beginPath(); x.ellipse(0, -12, 10, 13, 0, 0, 6.28); x.fill(); x.restore(); } x.fillStyle = '#e0a400'; x.beginPath(); x.arc(0, 0, 5, 0, 6.28); x.fill(); });
    cell(2, () => { for (let p = 0; p < 6; p++) { x.save(); x.rotate(p / 6 * 6.28); x.fillStyle = '#8d5fd6'; x.beginPath(); x.ellipse(0, -11, 7, 14, 0, 0, 6.28); x.fill(); x.restore(); } x.fillStyle = '#efe6ff'; x.beginPath(); x.arc(0, 0, 4, 0, 6.28); x.fill(); });
    cell(3, () => { for (let p = 0; p < 26; p++) { const a = r() * 6.28, d = r() * 16; x.fillStyle = hsl(330 + r() * 20, 60, 62 + r() * 15); x.beginPath(); x.arc(Math.cos(a) * d, Math.sin(a) * d, 4 + r() * 2, 0, 6.28); x.fill(); } });
    x.fillStyle = '#3f7a2a'; x.fillRect(0, 64, 64, 64);
  });
  // Lupiner: tårn av små blomster i fire farger (64 px brede felt)
  T.lupine = vtex(256, 256, 71, (x, w, h, r) => {
    const cols = [[318, 62, 70], [268, 48, 62], [40, 30, 94], [225, 55, 66]];
    cols.forEach(([hh, ss, ll], c) => {
      const cx = 32 + c * 64;
      x.fillStyle = '#4f7d2e'; x.fillRect(cx - 2, 120, 4, 136);
      for (let i = 0; i < 46; i++) {
        const t = i / 46, y = 10 + t * 150, rad = 4 + 15 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.5) * (1 - t * 0.25), a = r() * 6.28, px = cx + Math.cos(a) * rad * 0.8;
        const l = ll * (0.8 + 0.3 * r()) - t * 8;
        x.fillStyle = hsl(hh + (r() - 0.5) * 16, ss, Math.max(25, Math.min(96, l))); x.beginPath(); x.ellipse(px, y + r() * 4, 5.5 + r() * 2.5, 4 + r() * 2, r() * 3, 0, 6.28); x.fill();
      }
      for (let i = 0; i < 6; i++) { x.fillStyle = hsl(hh, ss * 0.6, 88, 0.7); x.beginPath(); x.ellipse(cx + (r() - 0.5) * 8, 14 + r() * 16, 3, 2, 0, 0, 6.28); x.fill(); }
    });
  });
  return T;
}

// ---- Geometribygger ----
function GB() { return { p: [], n: [], uv: [], idx: [], c: [], h: [] }; }
function gbGeo(b, withColor, withH) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
  if (withColor) g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
  if (withH) g.setAttribute('aH', new THREE.Float32BufferAttribute(b.h, 1));
  g.setIndex(b.idx); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
const _vd = new V3(), _vt1 = new V3(), _vt2 = new V3();
function vcyl(b, A, B, r0, r1, seg, v0 = 0, vs = 0.45) {
  _vd.subVectors(B, A); const len = _vd.length(); _vd.multiplyScalar(1 / len);
  _vt1.set(0, 1, 0); if (Math.abs(_vd.y) > 0.9) _vt1.set(1, 0, 0);
  _vt1.cross(_vd).normalize(); _vt2.crossVectors(_vd, _vt1).normalize();
  const base = b.p.length / 3;
  for (let ring = 0; ring < 2; ring++) {
    const Cc = ring ? B : A, rr = ring ? r1 : r0;
    for (let j = 0; j <= seg; j++) {
      const a = j / seg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      const nx = _vt1.x * ca + _vt2.x * sa, ny = _vt1.y * ca + _vt2.y * sa, nz = _vt1.z * ca + _vt2.z * sa;
      b.p.push(Cc.x + nx * rr, Cc.y + ny * rr, Cc.z + nz * rr); b.n.push(nx, ny, nz); b.uv.push(j / seg * Math.max(1, Math.round(rr * 9)), v0 + (ring ? len * vs : 0));
    }
  }
  for (let j = 0; j < seg; j++) { const a = base + j, c = base + seg + 1 + j; b.idx.push(a, a + 1, c, a + 1, c + 1, c); }
  return v0 + len * vs;
}
function vcard(b, Cc, ax, ay, w, h, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
  const base = b.p.length / 3;
  for (const [sx, sy, u, v] of [[-1, -1, u0, v0], [1, -1, u1, v0], [1, 1, u1, v1], [-1, 1, u0, v1]]) {
    b.p.push(Cc.x + ax.x * sx * w / 2 + ay.x * sy * h / 2, Cc.y + ax.y * sx * w / 2 + ay.y * sy * h / 2, Cc.z + ax.z * sx * w / 2 + ay.z * sy * h / 2); b.n.push(0, 1, 0); b.uv.push(u, v);
  }
  b.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
}
function randCard(b, Cc, sz, r) {
  const n = new V3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize(), t = Math.abs(n.y) < 0.9 ? new V3(0, 1, 0) : new V3(1, 0, 0);
  const ax = new V3().crossVectors(n, t).normalize(), ay = new V3().crossVectors(n, ax), a = r() * 6.28;
  const ax2 = ax.clone().multiplyScalar(Math.cos(a)).addScaledVector(ay, Math.sin(a)), ay2 = new V3().crossVectors(n, ax2);
  vcard(b, Cc, ax2, ay2, sz, sz);
}
function radialNormals(b, cc, ys, bias) {
  let md = 0.001; for (let i = 0; i < b.p.length; i += 3) md = Math.max(md, Math.hypot(b.p[i] - cc.x, (b.p[i + 1] - cc.y) * 1.2, b.p[i + 2] - cc.z));
  b.h = [];
  for (let i = 0; i < b.p.length; i += 3) {
    let nx = b.p[i] - cc.x, ny = (b.p[i + 1] - cc.y) * ys + bias, nz = b.p[i + 2] - cc.z; const l = Math.hypot(nx, ny, nz) || 1;
    b.n[i] = nx / l; b.n[i + 1] = ny / l; b.n[i + 2] = nz / l;
    const d = Math.hypot(b.p[i] - cc.x, (b.p[i + 1] - cc.y) * 1.2, b.p[i + 2] - cc.z) / md;
    b.h.push(Math.min(1, Math.pow(d, 0.7) * 0.85 + Math.max(0, ny / l) * 0.25));
  }
}
const dirOf = (az, el) => new V3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));

// Løvtre: stamme som deler seg i hovedgreiner og kvister, med bladklaser
function genBroad(seed) {
  const r = rng(seed), sk = { wood: [], clusters: [] };
  const trunkH = 1.7 + r() * 0.9, T = new V3((r() - 0.5) * 0.35, trunkH, (r() - 0.5) * 0.35);
  sk.wood.push([new V3(0, -0.2, 0), T, 0.27, 0.18, 0]);
  const nb = 3 + (r() * 2 | 0);
  for (let i = 0; i < nb; i++) {
    const az = i / nb * 6.28 + r() * 0.8, el = 0.75 + r() * 0.45, len = 1.6 + r() * 1.1, P = T.clone().addScaledVector(dirOf(az, el), len);
    sk.wood.push([T, P, 0.15, 0.08, 1]);
    const ns = 2 + (r() * 2 | 0);
    for (let j = 0; j < ns; j++) { const Q = P.clone().addScaledVector(dirOf(az + (r() - 0.5) * 1.6, el - 0.25 + (r() - 0.3) * 0.8), 0.9 + r() * 0.9); sk.wood.push([P, Q, 0.075, 0.03, 2]); sk.clusters.push([Q, 1.0]); }
    sk.clusters.push([P.clone().addScaledVector(dirOf(az, el), 0.3), 1.05]);
  }
  sk.clusters.push([T.clone().add(new V3(0, 2.3 + r() * 0.6, 0)), 1.15]);
  return sk;
}
function emitBroad(sk, seed, lod, leafScale = 1.75) {
  const r = rng(seed + 999), W = GB(), L = GB();
  for (const [A, B, r0, r1, lv] of sk.wood) { if (lod && lv === 2) continue; vcyl(W, A, B, r0, r1, lod ? 5 : lv === 2 ? 4 : 7); }
  const cc = new V3(); sk.clusters.forEach(c => cc.add(c[0])); cc.multiplyScalar(1 / sk.clusters.length);
  for (const [E, s] of sk.clusters) { const n = lod ? 3 : 6; for (let k = 0; k < n; k++) randCard(L, E.clone().add(new V3((r() - 0.5) * 0.9, (r() - 0.5) * 0.6, (r() - 0.5) * 0.9)), leafScale * s * (lod ? 1.35 : 1) * (0.8 + r() * 0.45), r); }
  for (let k = 0; k < (lod ? 4 : 9); k++) randCard(L, cc.clone().add(new V3((r() - 0.5) * 1.4, (r() - 0.5) * 1.0, (r() - 0.5) * 1.4)), 2.2, r);
  radialNormals(L, cc, 0.85, 0.35);
  return { wood: gbGeo(W), leaf: gbGeo(L, false, true) };
}
// Bjørk: slank hvit stamme, mange tynne greiner med hengende løv
function genBirch(seed) {
  const r = rng(seed), sk = { wood: [], clusters: [] }, H = 7 + r() * 3.5;
  const M = new V3((r() - 0.5) * 0.4, H * 0.5, (r() - 0.5) * 0.4), Tp = new V3(M.x + (r() - 0.5) * 0.5, H, M.z + (r() - 0.5) * 0.5);
  sk.wood.push([new V3(0, -0.2, 0), M, 0.17, 0.1, 0], [M, Tp, 0.1, 0.025, 1]);
  const nb = 9 + (r() * 5 | 0);
  for (let i = 0; i < nb; i++) {
    const rel = 0.38 + r() * 0.56, base = new V3().lerpVectors(rel < 0.5 ? new V3(0, 0, 0) : M, rel < 0.5 ? M : Tp, rel < 0.5 ? rel / 0.5 : (rel - 0.5) / 0.5);
    const az = r() * 6.28, el = 0.55 + r() * 0.55, len = (1.2 + r() * 1.0) * (1.1 - 0.55 * rel), P = base.clone().addScaledVector(dirOf(az, el), len);
    sk.wood.push([base, P, 0.05, 0.015, 2]); sk.clusters.push([P.clone().add(new V3(0, -0.35, 0)), 1]); if (r() < 0.6) sk.clusters.push([base.clone().lerp(P, 0.55).add(new V3(0, -0.3, 0)), 0.85]);
  }
  sk.clusters.push([Tp.clone().add(new V3(0, -0.4, 0)), 0.9]);
  return sk;
}
function emitBirch(sk, seed, lod) {
  const r = rng(seed + 777), W = GB(), L = GB();
  for (const [A, B, r0, r1, lv] of sk.wood) { if (lod && lv === 2) continue; vcyl(W, A, B, r0, r1, lod ? 5 : lv === 2 ? 3 : 7, 0, 0.3); }
  const cc = new V3(); sk.clusters.forEach(c => cc.add(c[0])); cc.multiplyScalar(1 / sk.clusters.length);
  for (const [E, s] of sk.clusters) {
    const n = lod ? 2 : 4;
    for (let k = 0; k < n; k++) {
      const a = r() * 6.28, ax = new V3(Math.cos(a), 0, Math.sin(a)), ay = new V3((r() - 0.5) * 0.4, 1, (r() - 0.5) * 0.4).normalize();
      const sz = 1.35 * s * (lod ? 1.6 : 1) * (0.85 + r() * 0.35);
      vcard(L, E.clone().add(new V3((r() - 0.5) * 0.5, (r() - 0.5) * 0.4, (r() - 0.5) * 0.5)), ax, ay, sz, sz * 1.1);
    }
  }
  radialNormals(L, cc, 0.7, 0.4);
  return { wood: gbGeo(W), leaf: gbGeo(L, false, true) };
}
// Gran: kranser av granbar som blir kortere mot toppen
function genSpruce(seed) {
  const r = rng(seed), H = 7.5 + r() * 5, wh = [], h0 = 0.6 + r() * 0.5;
  let wi = 0;
  for (let h = h0; h < H - 0.35; h += 0.42 * (0.85 + r() * 0.3), wi++) {
    const rel = (h - h0) / (H - h0), Lw = (0.35 + 2.5 * Math.pow(1 - rel, 1.1) * (0.85 + r() * 0.3)) * (0.75 + H / 40), droop = -0.12 - 0.32 * (1 - rel), rot = wi * 2.39 + r();
    const fr = []; for (let i = 0; i < 6; i++) fr.push([rot + i / 6 * 6.28 + (r() - 0.5) * 0.4, Lw * (0.85 + r() * 0.3), droop + (r() - 0.5) * 0.15]);
    wh.push([h, fr]);
  }
  return { H, wh };
}
function emitSpruce(sk, lod) {
  const W = GB(), L = GB(), H = sk.H;
  vcyl(W, new V3(0, -0.2, 0), new V3(0, H * 0.5, 0), 0.08 + H * 0.017, 0.1, lod ? 5 : 7, 0, 0.35); vcyl(W, new V3(0, H * 0.5, 0), new V3(0, H, 0), 0.1, 0.02, 5, 0, 0.35);
  sk.wh.forEach(([h, fr], wi) => {
    if (lod && wi % 2) return;
    fr.forEach(([az, Lw, droop], i) => {
      if (lod && i % 3 === 2) return;
      const d = dirOf(az, droop), mid = new V3(0, h, 0).addScaledVector(d, Lw / 2), side = new V3(-Math.sin(az), 0, Math.cos(az));
      const up = new V3().crossVectors(side, d).normalize(), wdt = Lw * 0.6 + 0.25;
      vcard(L, mid, d, side, Lw, wdt * (lod ? 1.5 : 1));
      if (!lod) vcard(L, mid, d, up.clone().multiplyScalar(0.75).addScaledVector(side, 0.65).normalize(), Lw, wdt * 0.8);
    });
  });
  vcard(L, new V3(0, H - 0.25, 0), new V3(0, 1, 0), new V3(1, 0, 0), 1.0, 0.45); vcard(L, new V3(0, H - 0.25, 0), new V3(0, 1, 0), new V3(0, 0, 1), 1.0, 0.45);
  L.h = [];
  for (let i = 0; i < L.p.length; i += 3) { const nx = L.p[i], nz = L.p[i + 2], ny = 0.55 + 0.25 * (L.p[i + 1] / H), l = Math.hypot(nx, ny, nz) || 1; L.n[i] = nx / l; L.n[i + 1] = ny / l; L.n[i + 2] = nz / l; L.h.push(Math.min(1, 0.25 + Math.hypot(nx, nz) / (0.6 + 2.4 * (1 - L.p[i + 1] / H)) * 0.8 + 0.2 * L.p[i + 1] / H)); }
  return { wood: gbGeo(W), leaf: gbGeo(L, false, true) };
}
// Furu: høy rett stamme, greiner bare i toppen, nåledusker
function genPine(seed) {
  const r = rng(seed), H = 9.5 + r() * 4, sk = { wood: [], clusters: [], H };
  const P1 = new V3((r() - 0.5) * 0.6, H * 0.45, (r() - 0.5) * 0.6), P2 = new V3(P1.x + (r() - 0.5) * 0.8, H * 0.8, P1.z + (r() - 0.5) * 0.8), P3 = new V3(P2.x + (r() - 0.5) * 0.5, H, P2.z + (r() - 0.5) * 0.5);
  sk.wood.push([new V3(0, -0.2, 0), P1, 0.26, 0.17, 0], [P1, P2, 0.17, 0.1, 0], [P2, P3, 0.1, 0.03, 1]);
  const nb = 13 + (r() * 5 | 0);
  for (let i = 0; i < nb; i++) {
    const rel = 0.48 + r() * 0.5, base = rel < 0.8 ? new V3().lerpVectors(P1, P2, (rel - 0.45) / 0.35) : new V3().lerpVectors(P2, P3, (rel - 0.8) / 0.2);
    const az = i * 2.4 + r() * 0.8, el = 0.02 + r() * 0.4, len = (1.3 + r() * 1.5) * (1.35 - rel), P = base.clone().addScaledVector(dirOf(az, el), len);
    sk.wood.push([base, P, 0.075, 0.03, 2]); sk.clusters.push([P.clone().add(new V3(0, 0.15, 0)), 1.1]); if (len > 0.9) sk.clusters.push([base.clone().lerp(P, 0.55).add(new V3(0, 0.25, 0)), 0.95]);
  }
  sk.clusters.push([P3.clone().add(new V3(0, 0.1, 0)), 1.1]);
  return sk;
}
function emitPine(sk, seed, lod) {
  const r = rng(seed + 555), W = GB(), L = GB();
  for (const [A, B, r0, r1, lv] of sk.wood) { if (lod && lv === 2) continue; vcyl(W, A, B, r0, r1, lod ? 5 : lv === 2 ? 4 : 7, 0, 0.3); }
  const cc = new V3(); sk.clusters.forEach(c => cc.add(c[0])); cc.multiplyScalar(1 / sk.clusters.length);
  for (const [E, s] of sk.clusters) { const n = lod ? 2 : 4; for (let k = 0; k < n; k++) { const sz = 1.7 * s * (lod ? 1.5 : 1) * (0.8 + r() * 0.4), a = r() * 6.28; const ax = new V3(Math.cos(a), (r() - 0.5) * 0.5, Math.sin(a)).normalize(), ay = new V3().crossVectors(ax, new V3(r() - 0.5, 1, r() - 0.5).normalize()).normalize(); vcard(L, E.clone().add(new V3((r() - 0.5) * 0.4, (r() - 0.5) * 0.3, (r() - 0.5) * 0.4)), ax, ay.lengthSq() > 0 ? ay : new V3(0, 0, 1), sz, sz * 0.8); } }
  radialNormals(L, cc, 1.3, 0.5);
  return { wood: gbGeo(W), leaf: gbGeo(L, false, true) };
}
// Busk og einer
function genBush(seed, lod) {
  const r = rng(seed), L = GB(), R = 0.75 + r() * 0.35, cc = new V3(0, R * 0.55, 0), n = lod ? 7 : 16;
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, el = Math.acos(1 - r() * 1.1), E = new V3(Math.cos(a) * Math.sin(el) * R * 0.75, R * 0.5 + Math.cos(el) * R * 0.55, Math.sin(a) * Math.sin(el) * R * 0.75);
    for (let k = 0; k < (lod ? 2 : 3); k++) randCard(L, E, (0.85 + r() * 0.35) * (lod ? 1.3 : 1), r);
  }
  radialNormals(L, cc, 1, 0.3);
  return gbGeo(L, false, true);
}
function genJuniper(seed, lod) {
  const r = rng(seed), L = GB(), H = 1.3 + r() * 1.6;
  for (let h = 0.15; h < H; h += lod ? 0.45 : 0.22) {
    const rel = h / H, Lw = 0.3 + 0.55 * Math.sin(Math.PI * Math.min(1, rel * 1.15 + 0.1)) * (0.8 + r() * 0.4);
    for (let i = 0; i < (lod ? 3 : 5); i++) { const az = r() * 6.28, d = dirOf(az, 0.9 + r() * 0.4), side = new V3(-Math.sin(az), 0, Math.cos(az)); vcard(L, new V3(0, h, 0).addScaledVector(d, Lw / 2), d, side, Lw, Lw * 0.7); }
  }
  L.h = [];
  for (let i = 0; i < L.p.length; i += 3) { const nx = L.p[i], nz = L.p[i + 2], l = Math.hypot(nx, 0.6, nz); L.n[i] = nx / l; L.n[i + 1] = 0.6 / l; L.n[i + 2] = nz / l; L.h.push(Math.min(1, 0.35 + Math.hypot(nx, nz) * 1.2)); }
  return gbGeo(L, false, true);
}
// Gresstust: mange buede strå med farge fra mørk rot til lys tupp
function genGrassClump(seed, blades, tall) {
  const r = rng(seed), b = GB(), base = new THREE.Color(), tip = new THREE.Color(), col = new THREE.Color();
  for (let k = 0; k < blades; k++) {
    const a = r() * 6.28, rr = 0.2 * Math.sqrt(r()), x0 = Math.cos(a) * rr, z0 = Math.sin(a) * rr;
    const hb = tall * (0.5 + r() * 0.7), w = 0.011 + r() * 0.011, lean = r() * 6.28, bend = 0.15 + r() * 0.35, face = r() * 6.28;
    const lx = Math.cos(lean), lz = Math.sin(lean), fx = Math.cos(face), fz = Math.sin(face);
    const dry = r() < 0.1, SR = THREE.SRGBColorSpace;
    base.setHSL(0.24 + r() * 0.03, 0.6, 0.16 + r() * 0.05, SR); tip.setHSL(dry ? 0.14 + r() * 0.03 : 0.19 + r() * 0.05, dry ? 0.5 : 0.58 + r() * 0.15, dry ? 0.58 : 0.4 + r() * 0.12, SR);
    const i0 = b.p.length / 3, LV = [0, 0.4, 0.75];
    for (const t of LV) {
      const cx = x0 + lx * bend * hb * t * t, cy = hb * t, cz = z0 + lz * bend * hb * t * t, ww = w * (1 - t * 0.75);
      col.lerpColors(base, tip, Math.pow(t, 0.8));
      for (const sd of [-1, 1]) { b.p.push(cx + fx * ww * sd, cy, cz + fz * ww * sd); b.n.push(0, 1, 0); b.uv.push(0, t); b.c.push(col.r, col.g, col.b); b.h.push(t); }
    }
    b.p.push(x0 + lx * bend * hb, hb, z0 + lz * bend * hb); b.n.push(0, 1, 0); b.uv.push(0, 1); b.c.push(tip.r, tip.g, tip.b); b.h.push(1);
    for (let s = 0; s < 2; s++) { const a0 = i0 + s * 2; b.idx.push(a0, a0 + 1, a0 + 3, a0, a0 + 3, a0 + 2); }
    b.idx.push(i0 + 4, i0 + 5, i0 + 6);
  }
  return gbGeo(b, true, true);
}
// Gresstue med stil: bredde, spredning, tørre topper, frøaks og fargetone
function genGrassClump2(seed, blades, tall, st) {
  const r = rng(seed), b = GB(), base = new THREE.Color(), tip = new THREE.Color(), col = new THREE.Color(), straw = new THREE.Color();
  for (let k = 0; k < blades; k++) {
    const a = r() * 6.28, rr = st.spread * Math.sqrt(r()), x0 = Math.cos(a) * rr, z0 = Math.sin(a) * rr;
    const hb = tall * (0.42 + r() * 0.78), w = (0.011 + r() * 0.012) * st.w, lean = r() * 6.28, bend = (0.12 + r() * 0.38) * (st.bend || 1), face = r() * 6.28;
    const lx = Math.cos(lean), lz = Math.sin(lean), fx = Math.cos(face), fz = Math.sin(face);
    const dry = r() < st.dry, SR = THREE.SRGBColorSpace;
    base.setHSL(0.23 + r() * 0.04 + st.hue, 0.6, 0.14 + r() * 0.06, SR);
    tip.setHSL(dry ? 0.12 + r() * 0.04 : 0.19 + r() * 0.06 + st.hue, dry ? 0.45 + r() * 0.15 : 0.58 + r() * 0.17, dry ? 0.56 + r() * 0.1 : 0.36 + r() * 0.14 + (st.light || 0), SR);
    const i0 = b.p.length / 3, LV = [0, 0.4, 0.75];
    for (const t of LV) {
      const cx = x0 + lx * bend * hb * t * t, cy = hb * t, cz = z0 + lz * bend * hb * t * t, ww = w * (1 - t * 0.75);
      col.lerpColors(base, tip, Math.pow(t, 0.8));
      for (const sd of [-1, 1]) { b.p.push(cx + fx * ww * sd, cy, cz + fz * ww * sd); b.n.push(0, 1, 0); b.uv.push(0, t); b.c.push(col.r, col.g, col.b); b.h.push(t); }
    }
    const tx = x0 + lx * bend * hb, tz = z0 + lz * bend * hb;
    b.p.push(tx, hb, tz); b.n.push(0, 1, 0); b.uv.push(0, 1); b.c.push(tip.r, tip.g, tip.b); b.h.push(1);
    for (let q = 0; q < 2; q++) { const a0 = i0 + q * 2; b.idx.push(a0, a0 + 1, a0 + 3, a0, a0 + 3, a0 + 2); }
    b.idx.push(i0 + 4, i0 + 5, i0 + 6);
    if (st.seed && r() < st.seed) {
      // Frøaks på toppen av strået
      straw.setHSL(0.11 + r() * 0.03, 0.42, 0.55 + r() * 0.12, SR); const L = 0.07 + r() * 0.05, sw = 0.014, j0 = b.p.length / 3, ty = hb + L * 0.15;
      for (const [px, py, pz] of [[tx, hb - 0.01, tz], [tx + fx * sw, hb + L * 0.45, tz + fz * sw], [tx + lx * 0.02, hb + L, tz + lz * 0.02], [tx - fx * sw, hb + L * 0.45, tz - fz * sw]]) { b.p.push(px, py, pz); b.n.push(0, 1, 0); b.uv.push(0, 1); b.c.push(straw.r, straw.g, straw.b); b.h.push(1); }
      b.idx.push(j0, j0 + 1, j0 + 2, j0, j0 + 2, j0 + 3);
    }
  }
  return gbGeo(b, true, true);
}
const GSTY = [
  { n: 1.0, tall: 0.62, w: 1.0, spread: 0.2, dry: 0.06, hue: 0, seed: 0, far: 0 },
  { n: 1.0, tall: 0.54, w: 1.1, spread: 0.25, dry: 0.03, hue: 0.012, light: 0.03, seed: 0, far: 0 },
  { n: 0.8, tall: 0.95, w: 0.85, spread: 0.16, dry: 0.2, hue: -0.005, seed: 0.35, far: 1 },
  { n: 1.1, tall: 0.34, w: 1.15, spread: 0.23, dry: 0.02, hue: 0.016, light: 0.05, seed: 0, far: 2 },
  { n: 1.0, tall: 0.72, w: 1.0, spread: 0.22, dry: 0.34, hue: -0.012, seed: 0.15, far: 1 },
  { n: 0.9, tall: 0.5, w: 1.05, spread: 0.32, dry: 0.08, hue: 0.006, bend: 1.6, seed: 0, far: 0 }
];
function genFlowers(seed, n) {
  const r = rng(seed), b = GB();
  for (let k = 0; k < n; k++) {
    const a = r() * 6.28, rr = 0.25 * Math.sqrt(r()), x0 = Math.cos(a) * rr, z0 = Math.sin(a) * rr, hgt = 0.22 + r() * 0.3, kind = r() * 4 | 0, fs = 0.07 + r() * 0.05;
    const i0 = b.p.length / 3, sw = 0.006;
    for (const [px, py, pz, u, v, h] of [[x0 - sw, 0, z0, 0.01, 0.01, 0], [x0 + sw, 0, z0, 0.24, 0.01, 0], [x0 + sw, hgt, z0, 0.24, 0.49, 1], [x0 - sw, hgt, z0, 0.01, 0.49, 1]]) { b.p.push(px, py, pz); b.n.push(0, 1, 0); b.uv.push(u, v); b.h.push(h); }
    b.idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
    const tilt = (r() - 0.5) * 0.5, j0 = b.p.length / 3, u0 = kind * 0.25, ca = Math.cos(tilt), sa = Math.sin(tilt);
    for (const [sx, sz, u, v] of [[-1, -1, u0, 0.5], [1, -1, u0 + 0.25, 0.5], [1, 1, u0 + 0.25, 0], [-1, 1, u0, 0]]) { b.p.push(x0 + sx * fs, hgt + sz * fs * sa, z0 + sz * fs * ca); b.n.push(0, 1, 0); b.uv.push(u, 1 - v); b.h.push(1); }
    b.idx.push(j0, j0 + 1, j0 + 2, j0, j0 + 2, j0 + 3);
  }
  return gbGeo(b, false, true);
}

// ---- Materialer ----
const NOFLIP = `#include <normal_fragment_begin>
normal = normalize( vNormal );`;
const BACKLIT = amt => `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{ float bl = pow(max(dot(-normalize(vViewPosition), directionalLights[0].direction), 0.0), 4.0);
  reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * bl * ${amt}; }
#endif`;
const FOLIAGE_TINT = `#include <normal_fragment_maps>
{ float sl = dot(normal, uSunV), lit = smoothstep(-0.45, 0.8, sl);
  vec3 tnt = mix(vec3(0.5, 0.68, 0.72), vec3(1.16, 1.12, 0.76), lit);
  diffuseColor.rgb *= mix(vec3(0.9), tnt, uDay) * mix(0.42, 1.1, vAO); }`;
function leafMaterial(map, key, sway) {
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.86, metalness: 0 });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = WIND; sh.uniforms.uWindStr = WSTR; sh.uniforms.uSunV = SUNV; sh.uniforms.uDay = DAYU;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform float uWindStr;\nattribute float aH;\nvarying float vAO;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vAO = aH;
#ifdef USE_INSTANCING
float wph = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.23;
#else
float wph = 0.0;
#endif
float wy = max(position.y - 1.0, 0.0);
float wsw = (sin(uTime * 1.3 + wph) + 0.45 * sin(uTime * 2.9 + wph * 1.9 + position.x)) * ${sway.toFixed(4)} * uWindStr * wy;
transformed.x += wsw; transformed.z += wsw * 0.6; transformed.y += sin(uTime * 4.1 + position.x * 3.0 + position.z * 2.0) * 0.012 * uWindStr * wy * 0.3;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSunV; uniform float uDay;\nvarying float vAO;').replace('#include <normal_fragment_begin>', NOFLIP).replace('#include <normal_fragment_maps>', FOLIAGE_TINT).replace('#include <lights_fragment_end>', BACKLIT('0.55'));
  };
  m.customProgramCacheKey = () => 'vleaf2-' + key;
  return m;
}
function grassMaterial(map, key, mode) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: !map, map: map || null, alphaTest: map ? 0.4 : 0, side: THREE.DoubleSide, roughness: 0.92, metalness: 0 });
  const GM = mode === 'far' ? 1 : mode === 'near' ? 0 : 2, U = GRASSU[mode || 'flower'];
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = WIND; sh.uniforms.uWindStr = WSTR; sh.uniforms.uGL = U;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; uniform float uWindStr; uniform vec4 uGL;\nattribute float aH;' + (GM === 1 ? '\nattribute float aHf;' : '') + '\nfloat gHash(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
vec3 iRoot = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz;
float gd = distance(cameraPosition.xz, iRoot.xz), fadeK;
#if ${GM} == 0
fadeK = 1.0 - smoothstep(uGL.x, uGL.y, gd);
#elif ${GM} == 1
float gh = aHf, keep = mix(1.0, uGL.w, smoothstep(uGL.y, uGL.z, gd));
fadeK = smoothstep(uGL.x, uGL.y, gd) * (1.0 - smoothstep(keep - 0.12, keep, gh)) * (1.0 - smoothstep(uGL.z + 45.0, uGL.z + 90.0, gd));
#else
fadeK = 1.0 - smoothstep(uGL.x, uGL.y, gd);
#endif
transformed *= fadeK;
float gph = iRoot.x * 0.19 + iRoot.z * 0.13;
float gsw = (sin(uTime * 1.9 + gph) + 0.55 * sin(uTime * 3.4 + gph * 1.7) + 0.7 * sin(uTime * 0.65 + gph * 0.27)) * uWindStr;
vec3 gw = vec3(0.12, 0.0, 0.055) * gsw * aH * aH;
mat3 im3 = mat3(instanceMatrix);
transformed += transpose(im3) * gw / max(dot(im3[0], im3[0]), 1e-4) * fadeK;
transformed.y -= 0.03 * abs(gsw) * aH * aH * fadeK;
#endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', NOFLIP).replace('#include <lights_fragment_end>', BACKLIT('0.35'));
  };
  m.customProgramCacheKey = () => 'vgrass3-' + key + GM;
  return m;
}
function mossRock() {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.88 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
vec4 wpp = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
wpp = instanceMatrix * wpp;
#endif
vWP = (modelMatrix * wpp).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\nfloat rh(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }\nfloat rn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(mix(rh(i), rh(i+vec3(1,0,0)), f.x), mix(rh(i+vec3(0,1,0)), rh(i+vec3(1,1,0)), f.x), f.y), mix(mix(rh(i+vec3(0,0,1)), rh(i+vec3(1,0,1)), f.x), mix(rh(i+vec3(0,1,1)), rh(i+vec3(1,1,1)), f.x), f.y), f.z); }')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec3 wN = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
  float n1 = rn(vWP * 1.3), n2 = rn(vWP * 5.0 + 7.0);
  diffuseColor.rgb *= 0.82 + 0.3 * n1 + 0.08 * n2;
  float moss = smoothstep(0.35, 0.8, wN.y + (n1 - 0.5) * 0.5);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.34, 0.5, 0.16) * (0.8 + 0.4 * n2), moss * 0.85); }`);
  };
  m.customProgramCacheKey = () => 'vboulder';
  return m;
}
function genBoulder(seed) {
  const r = rng(seed), g = mergeVertices(new THREE.IcosahedronGeometry(1, 3)), p = g.attributes.position;
  const f = [[r() * 6, r() * 6, r() * 6, 1.6 + r()], [r() * 6, r() * 6, r() * 6, 3.1 + r()], [r() * 6, r() * 6, r() * 6, 5.5 + r()]];
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const d = 1 + 0.16 * Math.sin(x * f[0][3] + f[0][0]) * Math.sin(y * f[0][3] + f[0][1]) * Math.sin(z * f[0][3] + f[0][2]) + 0.07 * Math.sin(x * f[1][3] + f[1][0] + z * 2) + 0.03 * Math.sin(y * f[2][3] + f[2][1] + x * 3);
    x *= d * (1.15 + r() * 0.02); y *= d * 0.72; z *= d;
    if (y < -0.25) y = -0.25 + (y + 0.25) * 0.3;
    p.setXYZ(i, x, y + 0.2, z);
  }
  g.computeVertexNormals(); return g;
}
// Lupintust: noen stengler med blomstertårn
function genLupine(seed, n) {
  const r = rng(seed), b = GB();
  for (let k = 0; k < n; k++) {
    const a = r() * 6.28, rr = 0.22 * Math.sqrt(r()), x0 = Math.cos(a) * rr, z0 = Math.sin(a) * rr, hgt = 0.55 + r() * 0.45, col = (r() < 0.45 ? 0 : r() < 0.6 ? 1 : r() < 0.6 ? 2 : 3), u0 = col * 0.25, lean = (r() - 0.5) * 0.15;
    for (const rot of [0, Math.PI / 2]) {
      const cx = Math.cos(a * 3 + rot) * 0.09, cz = Math.sin(a * 3 + rot) * 0.09, i0 = b.p.length / 3;
      for (const [sx, t, u, v] of [[-1, 0, u0 + 0.01, 0.0], [1, 0, u0 + 0.24, 0.0], [1, 1, u0 + 0.24, 1.0], [-1, 1, u0 + 0.01, 1.0]]) { b.p.push(x0 + cx * sx + lean * t, hgt * t, z0 + cz * sx); b.n.push(0, 1, 0); b.uv.push(u, v * 0.98); b.h.push(t); }
      b.idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
    }
  }
  return gbGeo(b, false, true);
}
function initVeg(Q) {
  if (VEG.ready && VEG.blades === Q.blades) return;
  if (!VEG.tex) VEG.tex = makeVegTextures();
  const T = VEG.tex;
  if (!VEG.mat) VEG.mat = {
    bark: std({ map: T.bark, roughness: 0.95 }), birchBark: std({ map: T.birchBark, roughness: 0.8 }), pineBark: std({ map: T.pineBark, roughness: 0.9 }),
    leaf: leafMaterial(T.leaf, 'leaf', 0.012), birch: leafMaterial(T.birch, 'birch', 0.018), spruce: leafMaterial(T.spruce, 'spruce', 0.007), pine: leafMaterial(T.pine, 'pine', 0.008),
    grass: grassMaterial(null, 'g', 'near'), grassFar: grassMaterial(null, 'gf', 'far'), flower: grassMaterial(T.flower, 'f', 'flower'), lupine: grassMaterial(T.lupine, 'l', 'lupine'), rock: mossRock()
  };
  if (!VEG.trees) {
    VEG.trees = { broad: [], birch: [], spruce: [], pine: [] };
    for (let v = 0; v < 3; v++) {
      const b = genBroad(100 + v); VEG.trees.broad.push({ hi: emitBroad(b, 100 + v, false), lo: emitBroad(b, 100 + v, true), wm: 'bark', lm: 'leaf' });
      const bi = genBirch(200 + v); VEG.trees.birch.push({ hi: emitBirch(bi, 200 + v, false), lo: emitBirch(bi, 200 + v, true), wm: 'birchBark', lm: 'birch' });
      const sp = genSpruce(300 + v); VEG.trees.spruce.push({ hi: emitSpruce(sp, false), lo: emitSpruce(sp, true), wm: 'bark', lm: 'spruce' });
      const pi = genPine(400 + v); VEG.trees.pine.push({ hi: emitPine(pi, 400 + v, false), lo: emitPine(pi, 400 + v, true), wm: 'pineBark', lm: 'pine' });
    }
    VEG.bush = [0, 1, 2].map(v => ({ hi: genBush(500 + v, false), lo: genBush(500 + v, true) }));
    VEG.juniper = [0, 1].map(v => ({ hi: genJuniper(600 + v, false), lo: genJuniper(600 + v, true) }));
  }
  VEG.grass = GSTY.map((st, v) => genGrassClump2(700 + v, Math.round(Q.blades * st.n), st.tall, st));
  VEG.grassFar = [0, 2, 3].map((v, i) => genGrassClump2(760 + i, 4, GSTY[v].tall, { ...GSTY[v], w: GSTY[v].w * 2.6, seed: 0 }));
  VEG.flowers = [0, 1].map(v => genFlowers(800 + v, 5));
  if (!VEG.lupine) VEG.lupine = [0, 1, 2].map(v => genLupine(900 + v, 4 + v)); if (!VEG.boulder) VEG.boulder = [0, 1, 2].map(v => genBoulder(950 + v));
  VEG.blades = Q.blades; VEG.ready = true;
}

// Instanser med frustum-culling (beregner grensekule)
function vinst(geo, mat, list, cast) {
  const im = inst(geo, mat, list, cast); if (!im) return null;
  im.frustumCulled = true; im.computeBoundingSphere(); return im;
}
const TREE_TINT = ['#ffffff', '#f2f7e6', '#e6eed8', '#fbffe8', '#dfe9cf', '#fff2c0', '#e9f7b0'].map(c => new THREE.Color(c));
const BUSH_TINT = ['#e8f0d8', '#f4f0c0', '#e0f0c0', '#d4e4c0', '#f0e6b0'].map(c => new THREE.Color(c));
const BOULDER_C = ['#a7a9a6', '#9a9c9b', '#b4b3ad', '#8f9293', '#a59f95'].map(c => new THREE.Color(c));
const GRASS_TINT = ['#ffffff', '#f4f8e4', '#e8f2d2', '#fff8dc', '#dcebc8'].map(c => new THREE.Color(c));
function rutAt(s, u) { const rc = 1.6 * C.noise(s * 0.018 + 5), du = Math.abs(u - rc); return Math.exp(-((du - 0.95) ** 2) / 0.09); }

// Legger trær, busker, gress og blomster i en bit av løypa. kind: 'meadow' | 'fjord' | 'mountain'
function vegChunk(o) {
  const { s0, r, hy, place, grp, disp, Q, kind, wet, skip } = o, lists = {}, lod = { near: [], far: [], gNear: [], gFar: [], flw: [] };
  const occ = new Set(), cellK = (x, z) => Math.round(x / 2.2) + ',' + Math.round(z / 2.2);
  const add = (sp, v, item) => { const k = sp + v; (lists[k] || (lists[k] = { sp, v, items: [] })).items.push(item); };
  // Trær: skogsområder styrt av støy, åpnere nær løypa
  const nCand = Math.round((kind === 'fjord' ? 150 : kind === 'mountain' ? 90 : 230) * Q.forest);
  for (let k = 0; k < nCand; k++) {
    const s = s0 + r() * CH, side = r() < 0.5 ? -1 : 1;
    const uA = kind === 'mountain' ? 7 + r() * (o.uMax - 7) : kind === 'fjord' ? (side < 0 ? 7.5 + Math.pow(r(), 0.9) * 24 : 8 + Math.pow(r(), 0.9) * 26) : 7.6 + Math.pow(r(), 0.8) * 28.5;
    const zone = C.noise(s * 0.011 + side * 31.7 + 3), conif = C.noise(s * 0.006 + side * 11.3 + 40);
    let dens;
    if (kind === 'meadow') dens = (0.12 + 0.88 * smooth(-0.2, 0.3, zone)) * (0.25 + 0.75 * smooth(9, 15, uA));
    else if (kind === 'fjord') dens = 0.25 + 0.75 * smooth(-0.3, 0.25, zone);
    else dens = o.treeDens ? o.treeDens(s, side * uA) : 0.3;
    if (r() > dens || (s > -45 && s < 30 && uA < 25)) continue;
    const u = o.compU ? o.compU(s, side * uA) : side * uA, y = hy(s, u);
    if (skip && skip(s, u, y)) continue;
    if (wet && wet(s)) continue;
    const p = place(s, u, y - 0.1), ck = cellK(p.x, p.z); if (occ.has(ck)) continue; occ.add(ck);
    let sp; const q = r();
    if (kind === 'meadow') sp = uA < 14 ? (q < 0.5 ? 'birch' : q < 0.88 ? 'broad' : 'spruce') : conif > 0.05 ? (q < 0.7 ? 'spruce' : q < 0.85 ? 'pine' : 'birch') : (q < 0.4 ? 'broad' : q < 0.72 ? 'birch' : 'spruce');
    else if (kind === 'fjord') sp = side < 0 ? (q < 0.45 ? 'pine' : q < 0.8 ? 'spruce' : 'birch') : (q < 0.45 ? 'birch' : q < 0.75 ? 'broad' : 'spruce');
    else sp = o.species(s, u, y, q);
    const sc = (sp === 'spruce' ? 0.75 : 0.8) + r() * 0.5;
    add(sp, (r() * 3) | 0, { ...p, s: sc, sy: sc * (0.9 + r() * 0.2), ry: r() * 6.28, c: TREE_TINT[(r() * TREE_TINT.length) | 0] });
  }
  // Busker og einer
  const nB = Math.round((kind === 'mountain' ? 34 : 60) * Q.forest);
  for (let k = 0; k < nB; k++) {
    const s = s0 + r() * CH, side = r() < 0.5 ? -1 : 1, uA = 6.9 + Math.pow(r(), 1.2) * 24, u = o.compU ? o.compU(s, side * uA) : side * uA, y = hy(s, u);
    if ((skip && skip(s, u, y)) || (wet && wet(s)) || (s > -45 && s < 30 && uA < 20)) continue;
    const jun = kind !== 'meadow' && r() < 0.5, sc = 0.6 + r() * 0.9;
    add(jun ? 'juniper' : 'bush', (r() * (jun ? 2 : 3)) | 0, { ...place(s, u, y - 0.12), s: sc, sy: sc * (0.8 + r() * 0.3), ry: r() * 6.28, c: BUSH_TINT[(r() * BUSH_TINT.length) | 0] });
  }
  for (const k in lists) {
    const { sp, v, items } = lists[k];
    if (sp === 'bush' || sp === 'juniper') {
      const G = VEG[sp][v], m = sp === 'bush' ? VEG.mat.leaf : VEG.mat.spruce;
      const a = vinst(G.hi, m, items, true), b = vinst(G.lo, m, items, true);
      if (a) { grp.add(a); lod.near.push(a); disp.push({ dispose: () => a.dispose() }); } if (b) { grp.add(b); lod.far.push(b); disp.push({ dispose: () => b.dispose() }); }
      continue;
    }
    const V = VEG.trees[sp][v];
    for (const [lvl, arr] of [['hi', lod.near], ['lo', lod.far]]) {
      const w = vinst(V[lvl].wood, VEG.mat[V.wm], items, true), l = vinst(V[lvl].leaf, VEG.mat[V.lm], items, true);
      for (const m of [w, l]) if (m) { grp.add(m); arr.push(m); disp.push({ dispose: () => m.dispose() }); }
    }
  }
  // Gress: flekkvis og i små klynger, varierte tuer, tettest langs veikanten
  const gl = GSTY.map(() => []), fl = [[], []], nG = Math.round(Q.grassN * (o.grassK ?? 1));
  for (let k = 0; k < nG; k++) {
    const s = s0 + r() * CH, side = r() < 0.5 ? -1 : 1, um = o.uMin ? o.uMin(s) : 5.7, uA = r() < 0.7 ? um + Math.pow(r(), 1.15) * 15 : um + 14.3 + r() * (o.uMax ? o.uMax - 20 : 14), ue = uA - um + 5.7;
    const pz = C.noise(s * 0.061 + side * 17.3 + uA * 0.093), pz2 = C.noise(s * 0.17 + side * 5.1 + uA * 0.31 + 40);
    const dens = Math.max(0.12 + 0.88 * smooth(-0.3, 0.3, pz) * (0.55 + 0.45 * smooth(-0.4, 0.4, pz2)), ue < 8.5 ? 0.75 : 0);
    if (r() > dens) continue;
    const tallZ = smooth(0.05, 0.55, C.noise(s * 0.027 + side * 9.7 + uA * 0.041 + 11)), nc = 1 + ((r() * (dens > 0.6 ? 4 : 2)) | 0);
    for (let c = 0; c < nc; c++) {
      const ss = s + (r() - 0.5) * 0.9, uu = side * Math.max(um - 0.05, uA + (r() - 0.5) * 0.9);
      let u = uu, sc = 0.72 + r() * 0.55;
      if (o.grassOK) { const g = o.grassOK(ss, u); if (!g) continue; sc *= g; }
      if (Math.abs(u) > um - 0.1 && o.compU) u = o.compU(ss, u);
      const y = hy(ss, u);
      if (skip && skip(ss, u, y)) continue;
      const q = r(), v = ue < 7.2 ? (q < 0.55 ? 3 : q < 0.85 ? 1 : 0) : tallZ > 0.5 ? (q < 0.45 ? 2 : q < 0.8 ? 4 : 0) : (q < 0.34 ? 0 : q < 0.62 ? 1 : q < 0.8 ? 5 : q < 0.92 ? 3 : 4);
      gl[v].push({ ...place(ss, u, y - 0.02), s: sc, sy: sc * (0.78 + r() * 0.5) * (1 + 0.25 * tallZ), ry: r() * 6.28, c: GRASS_TINT[(r() * GRASS_TINT.length) | 0] });
    }
  }
  const nF = Math.round(Q.flowerN * (o.flowerK ?? 1));
  for (let k = 0; k < nF; k++) {
    const s = s0 + r() * CH, side = r() < 0.5 ? -1 : 1, uA = 5.7 + r() * 22;
    if (C.noise(s * 0.05 + side * 7 + uA * 0.08) < -0.05) continue;
    let u = side * uA; if (o.compU) u = o.compU(s, u);
    const y = hy(s, u); if ((skip && skip(s, u, y)) || (wet && wet(s))) continue;
    fl[(r() * 2) | 0].push({ ...place(s, u, y - 0.02), s: 0.8 + r() * 0.5, ry: r() * 6.28 });
  }
  const lu = [[], [], []], nLu = Math.round((Q.lupineN || 0) * (o.flowerK ?? 1));
  for (let k = 0; k < nLu; k++) {
    const s = s0 + r() * CH, side = r() < 0.5 ? -1 : 1, uA = 5.9 + r() * 24;
    if (C.noise(s * 0.035 + side * 13 + uA * 0.05) < 0.1) continue;
    let u = side * uA; if (o.compU) u = o.compU(s, u);
    const y = hy(s, u); if ((skip && skip(s, u, y)) || (wet && wet(s))) continue;
    lu[(r() * 3) | 0].push({ ...place(s, u, y - 0.03), s: 0.8 + r() * 0.5, sy: 0.8 + r() * 0.5, ry: r() * 6.28 });
  }
  lu.forEach((L, i) => { const m = vinst(VEG.lupine[i], VEG.mat.lupine, L, false); if (m) { grp.add(m); disp.push({ dispose: () => m.dispose() }); } });
  const bo = [[], [], []], nBo = Math.round((kind === 'mountain' ? 10 : 9) * Q.forest);
  for (let k = 0; k < nBo; k++) {
    const s = s0 + r() * CH, side = r() < 0.5 ? -1 : 1, uA = 6.8 + Math.pow(r(), 1.2) * 26; let u = side * uA; if (o.compU) u = o.compU(s, u);
    const y = hy(s, u); if (skip && skip(s, u, y)) continue;
    const sc = 0.35 + Math.pow(r(), 2) * 1.3; bo[(r() * 3) | 0].push({ ...place(s, u, y - 0.08 * sc), s: sc, sy: sc * (0.8 + r() * 0.4), ry: r() * 6.28, c: BOULDER_C[(r() * BOULDER_C.length) | 0] });
  }
  bo.forEach((L, i) => { const m = vinst(VEG.boulder[i], VEG.mat.rock, L, true); if (m) { grp.add(m); lod.near.push(m); disp.push({ dispose: () => m.dispose() }); const m2 = vinst(VEG.boulder[i], VEG.mat.rock, L, false); grp.add(m2); lod.far.push(m2); disp.push({ dispose: () => m2.dispose() }); } });
  gl.forEach((L, i) => { const m = vinst(VEG.grass[i], VEG.mat.grass, L, false); if (m) { m.receiveShadow = true; grp.add(m); lod.gNear.push(m); disp.push({ dispose: () => m.dispose() }); } });
  // Fjerne tuer: sortert etter et tilfeldig tall, så de første i lista er de som står igjen lengst unna (færre hjørner å regne på)
  [0, 1, 2].forEach(f => {
    const L = []; GSTY.forEach((st, i) => { if (st.far === f) L.push(...gl[i]); }); if (!L.length) return;
    const hs = L.map(() => r()).sort((a, b) => a - b), geo = VEG.grassFar[f].clone(), hf = new Float32Array(hs);
    geo.setAttribute('aHf', new THREE.InstancedBufferAttribute(hf, 1));
    const m = vinst(geo, VEG.mat.grassFar, L, false); if (!m) { geo.dispose(); return; }
    m.userData.hs = hf; m.receiveShadow = true; grp.add(m); lod.gFar.push(m); disp.push({ dispose: () => { m.dispose(); geo.dispose(); } });
  });
  fl.forEach((L, i) => { const m = vinst(VEG.flowers[i], VEG.mat.flower, L, false); if (m) { grp.add(m); lod.flw.push(m); disp.push({ dispose: () => m.dispose() }); } });
  lod.far.forEach(m => m.visible = false);
  return lod;
}
// ================= Fjellet: fjellvei fra bygda til toppen =================
const MT = C.MT;
const mtU = (s, u) => u;
const mtY = (s, u) => C.groundVis(s, u);
const mtSlope = (s, u) => Math.abs(mtY(s, u + 0.9) - mtY(s, u - 0.9)) / 1.8;
const MTC = { grass: new THREE.Color('#5e8f3a'), heath: new THREE.Color('#7d7a4a'), alp: new THREE.Color('#8a8f6a'), rock: new THREE.Color('#6f6c66'), snow: new THREE.Color('#eef3f8'), grav: new THREE.Color('#b59a72'), forest: new THREE.Color('#3f6a2c') };
const _mw = new V3();
// Bilineær oppslag i terrengets rutenett
function mtGrid(A, x, z) { const G = MT.G, gx = Math.max(0, Math.min(G.NX - 1.001, (x - G.GX0) / G.GC)), gz = Math.max(0, Math.min(G.NZ - 1.001, (z - G.GZ0) / G.GC)), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, k = j * G.NX + i; return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + G.NX] * (1 - u) + A[k + G.NX + 1] * u) * v; }
// Farge og blanding for fjellterreng: gress → lyng → fjellmark, berg i bratt, snø høyt oppe
const MTK = { tex: true };
const MTTI = { grass: new THREE.Color(0.66, 0.74, 0.54), forest: new THREE.Color(0.46, 0.56, 0.4), heath: new THREE.Color(0.86, 0.7, 0.5), alp: new THREE.Color(0.86, 0.84, 0.68), rock: new THREE.Color(0.96, 0.95, 0.93), road: new THREE.Color(0.97, 0.95, 0.92) };
function mtSurf(x, y, z, ny, col, mix) {
  const moh = MT.BASE + y, n = C.n2(x * 0.03, z * 0.03), n2 = C.n2(x * 0.11 + 5, z * 0.11), steep = 1 - ny;
  const rk = Math.min(1, smooth(0.26, 0.42, steep + n * 0.07) + smooth(1150, 1450, moh + n * 90) * 0.6 * smooth(0.1, 0.26, steep + n2 * 0.05));
  const sn = smooth(1380, 1480, moh + n * 70 + n2 * 25) * (1 - smooth(0.32, 0.5, steep));
  const fz = (1 - smooth(900, 1060, moh)) * smooth(-0.05, 0.35, C.n2(x * 0.012 + 3, z * 0.012));
  const P = MTK.tex ? MTTI : MTC;
  col.copy(P.grass).lerp(P.forest, fz * 0.7).lerp(P.heath, smooth(980, 1180, moh + n * 60)).lerp(P.alp, smooth(1200, 1380, moh + n * 60) * 0.8).lerp(P.rock, rk);
  if (!MTK.tex) col.lerp(MTC.snow, sn);
  col.multiplyScalar(0.88 + 0.18 * n2);
  if (mix) { mix[0] = rk; mix[1] = sn; mix[2] = fz; }
  return col;
}

// ---- Materiale for terrengflisene: tekstur fra tre retninger, så stupene ikke blir strøket ut ----
const MTL0U = { value: new THREE.Vector3(0, 0, -1) };
function mtTerrainMat(l1) {
  const tex = !!TEX.size && !!QUAL[save.set.q].tex;
  if (!tex) { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }); if (l1) mtL1Hook(m, 'lo'); return m; }
  if (!TEX.grav) for (const k of ['grav', 'rock', 'snow']) TEX[k] = makeSurface(k, TEX.size);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0, map: TEX.grass.map, normalMap: TEX.grass.normal, normalScale: new THREE.Vector2(0.8, 0.8) });
  const U = { rockMap: { value: TEX.rock.map }, snowMap: { value: TEX.snow.map }, gravMap: { value: TEX.grav.map }, uL0: MTL0U };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMix;\nvarying vec3 vMix; varying vec3 vWP; varying vec3 vWN;' + (l1 ? '\nattribute vec2 aTile; uniform vec3 uL0;' : ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (l1 ? 'if (distance(aTile, uL0.xy) < uL0.z) transformed = vec3(aTile.x, -6000.0, aTile.y);\n' : '') + 'vMix = aMix; vWP = transformed; vWN = objectNormal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + NOTILE_GLSL.replace('varying vec3 vMix;', 'varying vec3 vMix; varying vec3 vWP; varying vec3 vWN;').replace('uniform sampler2D dirtMap, mudMap, asphMap, dirtN, mudN, asphN;', 'uniform sampler2D rockMap, snowMap, gravMap;').replace('uniform float uWet, uMudGloss;', '') + `
vec3 mtBump(vec3 sp, vec3 sn, vec2 dH, float fd) { vec3 sx = normalize(dFdx(sp)), sy = normalize(dFdy(sp)), r1 = cross(sy, sn), r2 = cross(sn, sx); float det = dot(sx, r1) * fd; return normalize(abs(det) * sn - sign(det) * (dH.x * r1 + dH.y * r2)); }`)
      .replace('#include <map_fragment>', `
  vec3 wn = normalize(vWN);
  vec2 P = vWP.xz / 2.5;
  float k1 = lnoise(P * 0.09), k2 = lnoise(P * 0.05 + 11.0);
  vec4 grass = texNT(map, P * 0.62, k1);
  float m1 = lfbm(P * 0.028), m2 = lfbm(P * 0.09 + 7.0), m3 = lnoise(P * 0.55 + 3.0);
  vec3 tint = mix(vec3(0.88, 1.04, 0.8), vec3(1.18, 1.08, 0.72), smoothstep(0.52, 0.78, m1));
  tint = mix(tint, vec3(0.72, 0.86, 0.66), smoothstep(0.55, 0.8, m2) * 0.7);
  grass.rgb *= tint * (0.9 + 0.2 * m3);
  grass = mix(grass, texNT(gravMap, P * 0.8, k2) * vec4(0.86, 0.8, 0.74, 1.0), smoothstep(0.7, 0.85, lfbm(P * 0.18 + 40.0)) * 0.55);
  vec3 bw = pow(abs(wn), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
  vec4 rk = texNT(rockMap, vWP.zy / 3.4, k1) * bw.x + texNT(rockMap, vWP.xz / 3.4, k2) * bw.y + texNT(rockMap, vWP.xy / 3.4 + 0.37, k1) * bw.z;
  float rkB = lfbm(vWP.xz * 0.045 + vWP.y * 0.03);
  rk.rgb *= mix(vec3(0.78, 0.76, 0.72), vec3(1.08, 1.05, 1.0), rkB) * (0.86 + 0.28 * m3);
  float mtRW = clamp(vMix.x + (lnoise(P * 0.4) - 0.5) * 0.3 * vMix.x, 0.0, 1.0);
  float mtH = dot(rk.rgb, vec3(0.3, 0.5, 0.2));
  vec4 col = mix(grass, rk, mtRW);
  col = mix(col, texNT(snowMap, P * 0.7, k1), clamp(vMix.y, 0.0, 1.0));
  diffuseColor *= col;`)
      .replace('#include <normal_fragment_maps>', `#ifdef USE_NORMALMAP_TANGENTSPACE
  if (wn.y > 0.45) { vec3 mapN = texNT(normalMap, P * 0.62, k1).xyz * 2.0 - 1.0; mapN.xy *= normalScale * (1.0 - mtRW) * smoothstep(0.45, 0.7, wn.y); normal = normalize(tbn * mapN); }
#endif
  normal = mtBump(-vViewPosition, normal, vec2(dFdx(mtH), dFdy(mtH)) * 2.2 * mtRW, faceDirection);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = mix(roughnessFactor, 0.78, vMix.y);');
  };
  m.customProgramCacheKey = () => 'mt-terrain-' + (l1 ? 'l1' : 'l0');
  return m;
}
function mtL1Hook(m, key) {
  m.onBeforeCompile = sh => { sh.uniforms.uL0 = MTL0U; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aTile; uniform vec3 uL0;').replace('#include <begin_vertex>', '#include <begin_vertex>\nif (distance(aTile, uL0.xy) < uL0.z) transformed = vec3(aTile.x, -6000.0, aTile.y);'); };
  m.customProgramCacheKey = () => 'mt-l1-' + key;
}

// ---- Terrengfliser: fine nær kamera, grove for resten ----
const TL = 64;
const MTT = { grp: new THREE.Group(), l0: new Map(), want: null, key: '', matL0: null, matL1: null, l0Step: 2, R: 190, ready: false };
scene.add(MTT.grp);
function mtTileGeo(tx, tz, step, l1) {
  const N = TL / step, M = N + 3, H = new Float32Array(M * M), x0 = tx * TL, z0 = tz * TL, G = MT.G;
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const x = x0 + (i - 1) * step, z = z0 + (j - 1) * step;
    if (l1) { let h = mtGrid(G.TD, x, z); const d = mtGrid(G.GD, x, z); if (d < 9) h -= 1.4 * (1 - smooth(5, 9, d)); H[j * M + i] = h; }
    else H[j * M + i] = MT.TV(x, z);
  }
  const n1 = N + 1, skirt = !l1, nv = n1 * n1 + (skirt ? 4 * n1 : 0);
  const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), col = new Float32Array(nv * 3), mix = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), tile = l1 ? new Float32Array(nv * 2) : null, idx = [];
  const c = new THREE.Color(), mx = [0, 0, 0], tcx = x0 + TL / 2, tcz = z0 + TL / 2;
  let k = 0;
  for (let j = 0; j < n1; j++) for (let i = 0; i < n1; i++, k++) {
    const q = (j + 1) * M + i + 1, x = x0 + i * step, z = z0 + j * step, y = H[q];
    let nx = H[q - 1] - H[q + 1], nz = H[q - M] - H[q + M], ny = 2 * step; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; nrm[k * 3] = nx; nrm[k * 3 + 1] = ny; nrm[k * 3 + 2] = nz;
    mtSurf(x, y, z, ny, c, mx); col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b; mix[k * 3] = mx[0]; mix[k * 3 + 1] = mx[1]; mix[k * 3 + 2] = mx[2];
    uv[k * 2] = x / 2.5; uv[k * 2 + 1] = z / 2.5; if (tile) { tile[k * 2] = tcx; tile[k * 2 + 1] = tcz; }
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * n1 + i, b = a + n1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  if (skirt) {
    // Skjørt langs kanten skjuler sprekker mot grovere naboer
    const edge = []; for (let i = 0; i < n1; i++) edge.push(i); for (let j = 1; j < n1; j++) edge.push(j * n1 + N); for (let i = N - 1; i >= 0; i--) edge.push(N * n1 + i); for (let j = N - 1; j >= 1; j--) edge.push(j * n1);
    const base = k;
    for (const e of edge) { pos[k * 3] = pos[e * 3]; pos[k * 3 + 1] = pos[e * 3 + 1] - 7; pos[k * 3 + 2] = pos[e * 3 + 2]; for (let q = 0; q < 3; q++) { nrm[k * 3 + q] = nrm[e * 3 + q]; col[k * 3 + q] = col[e * 3 + q]; mix[k * 3 + q] = mix[e * 3 + q]; } uv[k * 2] = uv[e * 2]; uv[k * 2 + 1] = uv[e * 2 + 1]; k++; }
    for (let q = 0; q < edge.length; q++) { const a = edge[q], b = edge[(q + 1) % edge.length], a2 = base + q, b2 = base + (q + 1) % edge.length; idx.push(a, a2, b, b, a2, b2, a, b, a2, b, b2, a2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, k * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm.subarray(0, k * 3), 3));
  g.setAttribute('color', new THREE.BufferAttribute(col.subarray(0, k * 3), 3)); g.setAttribute('aMix', new THREE.BufferAttribute(mix.subarray(0, k * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv.subarray(0, k * 2), 2));
  if (tile) g.setAttribute('aTile', new THREE.BufferAttribute(tile, 2));
  g.setIndex(idx); g.computeBoundingSphere();
  return g;
}
function mtTileRange() { const G = MT.G; return { a: Math.floor(G.GX0 / TL), b: Math.floor((G.GX0 + (G.NX - 1) * G.GC) / TL) - 1, c: Math.floor(G.GZ0 / TL), d: Math.floor((G.GZ0 + (G.NZ - 1) * G.GC) / TL) - 1 }; }
function mtBuildL1() {
  const Q = QUAL[save.set.q], step = Q.hires ? 8 : 16, R = mtTileRange(), SUP = 4;
  MTT.matL1 = mtTerrainMat(true); MTT.matL0 = mtTerrainMat(false);
  for (let tz = R.c; tz <= R.d; tz += SUP) for (let tx = R.a; tx <= R.b; tx += SUP) {
    const gs = []; for (let j = tz; j < Math.min(tz + SUP, R.d + 1); j++) for (let i = tx; i < Math.min(tx + SUP, R.b + 1); i++) gs.push(mtTileGeo(i, j, step, true));
    const g = mergeGeometries(gs); gs.forEach(q => q.dispose()); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, MTT.matL1); m.receiveShadow = true; MTT.grp.add(m);
  }
}
function mtUpdateTiles(all) {
  if (!MT.G.built || !MTT.matL0) return;
  const Q = QUAL[save.set.q], R = MTT.R, cx = Math.round(camera.position.x / 32) * 32, cz = Math.round(camera.position.z / 32) * 32, key = cx + ',' + cz;
  if (key !== MTT.key) {
    MTT.key = key; const TR = mtTileRange(), w = [];
    for (let tz = Math.floor((cz - R) / TL); tz <= Math.floor((cz + R) / TL); tz++) for (let tx = Math.floor((cx - R) / TL); tx <= Math.floor((cx + R) / TL); tx++) {
      if (tx < TR.a || tx > TR.b || tz < TR.c || tz > TR.d) continue;
      if (Math.hypot(tx * TL + TL / 2 - cx, tz * TL + TL / 2 - cz) < R) w.push(tx + ',' + tz);
    }
    MTT.want = { list: w, cx, cz };
  }
  const W = MTT.want; if (!W) return;
  let built = 0, max = all ? 999 : Q.hires ? 2 : 1;
  for (const id of W.list) { if (MTT.l0.has(id)) continue; if (built >= max) return; const [tx, tz] = id.split(',').map(Number), g = mtTileGeo(tx, tz, MTT.l0Step, false), m = new THREE.Mesh(g, MTT.matL0); m.receiveShadow = true; MTT.grp.add(m); MTT.l0.set(id, m); built++; }
  if (built) return;
  // Alle fine fliser er klare: bytt over og rydd bort de som ikke trengs
  MTL0U.value.set(W.cx, W.cz, R);
  const keep = new Set(W.list);
  for (const [id, m] of MTT.l0) if (!keep.has(id)) { MTT.grp.remove(m); m.geometry.dispose(); MTT.l0.delete(id); }
  MTT.want = null;
}

// ---- Pynt: stabbesteiner, brøytestikker, sau, varde, hytte på toppen ----
const DGM = {};
function initMtnDeco() {
  if (DGM.gstone) return;
  DGM.gstone = (() => { const g = new THREE.DodecahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.12 * Math.sin(p.getX(i) * 7 + p.getY(i) * 5 + p.getZ(i) * 3); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.scale(0.3, 0.42, 0.26); g.translate(0, 0.3, 0); g.computeVertexNormals(); return g; })();
  DGM.pole = (() => { const g = new THREE.CylinderGeometry(0.022, 0.028, 1.9, 6); g.translate(0, 0.95, 0); return g; })();
  DGM.poleTop = (() => { const g = new THREE.CylinderGeometry(0.03, 0.03, 0.32, 6); g.translate(0, 1.72, 0); return g; })();
  const wool = [], dark = [];
  wool.push(at(new THREE.IcosahedronGeometry(1, 1).scale(0.5, 0.36, 0.33), 0, 0.62));
  wool.push(at(new THREE.IcosahedronGeometry(1, 1).scale(0.2, 0.18, 0.2), -0.42, 0.72));
  dark.push(at(new THREE.BoxGeometry(0.26, 0.17, 0.16), 0.58, 0.76), at(new THREE.BoxGeometry(0.07, 0.04, 0.16), 0.5, 0.84, 0.13), at(new THREE.BoxGeometry(0.07, 0.04, 0.16), 0.5, 0.84, -0.13));
  for (const [x, z] of [[0.28, 0.16], [0.28, -0.16], [-0.3, 0.16], [-0.3, -0.16]]) dark.push(at(new THREE.CylinderGeometry(0.035, 0.03, 0.42, 5), x, 0.21, z));
  DGM.sheepW = merge(wool); DGM.sheepD = merge(dark);
  DGM.mat = { granite: std({ color: '#ffffff', roughness: 0.9, flatShading: true }), pole: std({ color: '#c9a25a', roughness: 0.7 }), poleTop: std({ color: '#e0442a', roughness: 0.5, emissive: '#e0442a', emissiveIntensity: 0.15 }), wool: std({ color: '#f1ede4', roughness: 1 }), dark: std({ color: '#2b2622', roughness: 0.9 }) };
  // Murstein: grå blokker med fuger
  DGM.masonry = canvasTex(256, 256, (x, W, H) => {
    x.fillStyle = '#5b5853'; x.fillRect(0, 0, W, H); const r = rng(77);
    for (let row = 0; row < 8; row++) { let cx = row % 2 ? -18 : 0; while (cx < W) { const w = 34 + r() * 30, v = 120 + r() * 50 | 0, t = r() * 14 | 0; x.fillStyle = `rgb(${v + t},${v + t - 4},${v - 8})`; x.fillRect(cx + 2, row * 32 + 2, w - 4, 28); x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(cx + 2, row * 32 + 22, w - 4, 8); x.fillStyle = 'rgba(255,255,255,0.08)'; x.fillRect(cx + 2, row * 32 + 2, w - 4, 4); cx += w; } }
  });
  DGM.masonry.wrapS = DGM.masonry.wrapT = THREE.RepeatWrapping;
  DGM.mat.stone = std({ map: DGM.masonry, roughness: 0.92, side: THREE.DoubleSide });
}
const GRANITE_C = ['#b9b6ae', '#a9a7a2', '#c4c0b6', '#9c9a95'].map(c => new THREE.Color(c));
function flagTex() {
  return canvasTex(330, 240, (x, W, H) => { x.fillStyle = '#ba0c2f'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffffff'; x.fillRect(90, 0, 60, H); x.fillRect(0, 90, W, 60); x.fillStyle = '#00205b'; x.fillRect(105, 0, 30, H); x.fillRect(0, 105, W, 30); });
}
// Toppen: steinhytte, varde, flaggstang og benker på et lite platå
function buildSummit(grp, disp) {
  const s = MT.S_END + 26, up = MT.up(s), P0 = trackPos(s, up * 13, 0, new V3()), top = MT.H_END, g = new THREE.Group(), h = -C.heading(s);
  g.position.set(P0.x, Math.min(C.groundVis(s, up * 13), MT.TV(P0.x, P0.z)) - 0.15, P0.z); g.rotation.y = h; grp.add(g);
  const sm = DGM.mat.stone, roofM = std({ color: '#55534f', roughness: 0.85, flatShading: true }), wood = std({ color: '#6b4a2e', roughness: 0.8 });
  // Hytta: tykke steinvegger, steinheller på taket, dør og et lite vindu
  const wallG = [], W = 6.2, D = 4.4, Hh = 2.3;
  for (const [x, z, w, d] of [[0, D / 2, W, 0.5], [0, -D / 2, W, 0.5], [W / 2, 0, 0.5, D], [-W / 2, 0, 0.5, D]]) { const b = new THREE.BoxGeometry(w, Hh + 0.6, d); b.translate(x, (Hh + 0.6) / 2 - 0.5, z); wallG.push(b); }
  for (const sx of [1, -1]) { const sh = new THREE.Shape([new THREE.Vector2(-D / 2 - 0.25, 0), new THREE.Vector2(D / 2 + 0.25, 0), new THREE.Vector2(0, 1.5)]), eg = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false }); eg.rotateY(Math.PI / 2); eg.translate(sx * W / 2 - 0.25, Hh + 0.1, 0); wallG.push(eg); }
  const walls = merge(wallG);
  const uvA = walls.attributes.uv, pA = walls.attributes.position, nA = walls.attributes.normal;
  for (let i = 0; i < pA.count; i++) { const ax = Math.abs(nA.getX(i)) > 0.5; uvA.setXY(i, (ax ? pA.getZ(i) : pA.getX(i)) / 2.2, pA.getY(i) / 2.2); }
  const wm = new THREE.Mesh(walls, sm); wm.castShadow = wm.receiveShadow = true; g.add(wm);
  const slabs = []; const rr = rng(909);
  for (const sx of [1, -1]) for (let row = 0; row < 5; row++) for (let q = 0; q < 8; q++) { const t = (row + 0.5) / 5, b = new THREE.BoxGeometry(0.9 + rr() * 0.3, 0.12, 0.62 + rr() * 0.2); b.rotateZ(-sx * 0.5); b.translate(q * 0.88 - 3.1 + rr() * 0.1, Hh + 0.3 + (1 - t) * 0.1 + t * 1.45 - 0.05 * rr(), sx * (D / 2 + 0.6) * (1 - t)); slabs.push(b); }
  const roof = new THREE.Mesh(merge(slabs), roofM); roof.castShadow = roof.receiveShadow = true; g.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.85, 0.08), wood); door.position.set(1.2, 0.75, D / 2 + 0.27); g.add(door);
  const win = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.06), std({ color: '#203040', roughness: 0.2, metalness: 0.3 })); win.position.set(-1.4, 1.35, D / 2 + 0.27); g.add(win);
  const chim = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.2, 0.55), sm); chim.position.set(-2.1, Hh + 1.6, 0.4); chim.castShadow = true; g.add(chim);
  // Varde
  const stones = [], rv = rng(4242);
  for (let lvl = 0; lvl < 9; lvl++) { const rad = 1.4 * (1 - lvl / 10), n = Math.max(1, Math.round(rad * 5)); for (let i = 0; i < n; i++) { const a = i / n * 6.28 + lvl; stones.push({ x: 7 + Math.cos(a) * rad * 0.75, y: lvl * 0.3 + 0.15, z: -3 + Math.sin(a) * rad * 0.7, s: 0.32 + rv() * 0.18, ry: rv() * 6, c: GRANITE_C[(rv() * 4) | 0] }); } }
  const im = inst(DG.rock, DGM.mat.granite, stones, true); g.add(im); disp.push({ dispose: () => im.dispose() });
  // Flaggstang med norsk flagg
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 6, 8), std({ color: '#f2f2f2', roughness: 0.4 })); pole.position.set(-5.5, 3, -2.5); pole.castShadow = true; g.add(pole);
  const fg = new THREE.PlaneGeometry(1.65, 1.2, 8, 1); fg.translate(0.82, 0, 0);
  const flag = new THREE.Mesh(fg, std({ map: flagTex(), side: THREE.DoubleSide, roughness: 0.8 })); flag.position.set(-5.45, 5.3, -2.5); flag.castShadow = true; g.add(flag); g.userData.flag = flag; MTNW.flag = flag;
  // To benker med utsikt
  for (const [bx, bz, br] of [[3.5, -5, 0.3], [-2, -5.5, -0.2]]) { const b = new THREE.Group(); for (const [x, y, z, w, hh, d] of [[0, 0.45, 0, 1.6, 0.07, 0.4], [-0.7, 0.22, 0, 0.08, 0.45, 0.36], [0.7, 0.22, 0, 0.08, 0.45, 0.36], [0, 0.75, -0.19, 1.6, 0.25, 0.05]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), wood); m.position.set(x, y, z); m.castShadow = true; b.add(m); } b.position.set(bx, 0, bz); b.rotation.y = br; g.add(b); }
  disp.push(walls, pole.geometry, fg);
  return g;
}

// Tunnel gjennom fjellet: steinbue over veien, portaler og lamper
const M_TUN = std({ color: '#ffffff', vertexColors: true, roughness: 0.95, flatShading: true, side: THREE.DoubleSide });
function buildTunnel(sA, sB, grp, disp) {
  const a = Math.max(sA, MT.T0), b = Math.min(sB, MT.T1); if (b <= a) return;
  const ns = Math.max(2, Math.ceil(b - a)), NA = 16, P = new V3(), pos = [], cols = [], idx = [];
  for (let sh = 0; sh < 2; sh++) {
    const k0 = pos.length / 3;
    for (let i = 0; i <= ns; i++) {
      const s = a + (b - a) * i / ns, W = MT.RH(s) + 0.6 + sh * 1.6, H = 4.8 + sh * 1.8, base = C.prof(s) - 0.05;
      for (let k = 0; k <= NA; k++) {
        const t = Math.PI * k / NA, ct = Math.cos(t), st = Math.sin(t), n = sh ? C.n2(s * 0.3 + k, k * 0.7) * 0.7 : C.n2(s * 0.5 + k * 0.4, k) * 0.12;
        const u = Math.sign(ct) * Math.pow(Math.abs(ct), 0.55) * (W + n), y = base - (sh ? 0.8 : 0) + Math.pow(st, 0.6) * (H + n);
        trackPos(s, u, y, P); pos.push(P.x, P.y, P.z);
        const v = (sh ? 0.62 : 0.3) + (sh ? 0.12 : 0.08) * C.n2(s * 0.8 + k, k * 1.3); cols.push(v * 1.02, v, v * 0.94);
      }
    }
    for (let i = 0; i < ns; i++) for (let k = 0; k < NA; k++) { const p = k0 + i * (NA + 1) + k, q = p + NA + 1; if (sh) idx.push(p, q, p + 1, p + 1, q, q + 1); else idx.push(p, p + 1, q, p + 1, q + 1, q); }
  }
  for (const end of [0, ns]) { if ((end === 0 && a > MT.T0 + 0.01) || (end === ns && b < MT.T1 - 0.01)) continue; const i0 = end * (NA + 1), o0 = (ns + 1) * (NA + 1) + end * (NA + 1); for (let k = 0; k < NA; k++) idx.push(i0 + k, o0 + k, i0 + k + 1, i0 + k + 1, o0 + k, o0 + k + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, M_TUN); m.castShadow = true; m.receiveShadow = true; grp.add(m); disp.push(g);
  for (let s = Math.ceil(a / 14) * 14; s < b; s += 14) { const L = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.5), MAT.lamp); trackPos(s, MT.RH(s) + 0.35, C.prof(s) + 3.2, L.position); L.rotation.y = -C.heading(s); grp.add(L); disp.push(L.geometry); }
}

// Steinbru med bue over gjelet
function buildBridge(sA, sB, grp, disp) {
  const a = Math.max(sA, MT.B0 - 5), b = Math.min(sB, MT.B1 + 5); if (b <= a) return;
  const P = new V3(), sc = (MT.B0 + MT.B1) / 2, half = (MT.B1 - MT.B0) / 2 + 1, pos = [], uv = [], idx = [];
  const quad = (A, B, Cc, D, ua, ub, va, vb) => { const k = pos.length / 3; pos.push(...A, ...B, ...Cc, ...D); uv.push(ua, va, ub, va, ub, vb, ua, vb); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  const ns = Math.ceil((b - a) / 0.75);
  const archY = s => { const d = (s - sc) / half; return Math.abs(d) >= 1 ? -999 : C.prof(s) - 1.1 - 8.4 * (1 - Math.sqrt(1 - d * d)); };
  const botY = (s, u) => { const ay = archY(s); trackPos(s, u, 0, P); const t = MT.T(P.x, P.z) - 1.2; return ay > -900 ? Math.max(ay, t) : Math.min(C.prof(s) - 0.6, t); };
  for (let i = 0; i < ns; i++) {
    const s0 = a + (b - a) * i / ns, s1 = a + (b - a) * (i + 1) / ns;
    for (const sd of [-1, 1]) {
      const w0 = MT.RH(s0) + 0.75, w1 = MT.RH(s1) + 0.75, t0 = C.prof(s0) + 0.75, t1 = C.prof(s1) + 0.75, b0 = botY(s0, sd * w0), b1 = botY(s1, sd * w1);
      const A = trackPos(s0, sd * w0, b0, P).toArray(), B = trackPos(s1, sd * w1, b1, P).toArray(), Cc = trackPos(s1, sd * w1, t1, P).toArray(), D = trackPos(s0, sd * w0, t0, P).toArray();
      if (sd > 0) quad(A, B, Cc, D, s0 / 2.2, s1 / 2.2, b0 / 2.2, t1 / 2.2); else quad(B, A, D, Cc, s1 / 2.2, s0 / 2.2, b1 / 2.2, t0 / 2.2);
      // Rekkverk av stein: innsiden
      const wi0 = MT.RH(s0) + 0.3, wi1 = MT.RH(s1) + 0.3, g0 = C.prof(s0) - 0.05, g1 = C.prof(s1) - 0.05;
      const E = trackPos(s0, sd * wi0, g0, P).toArray(), F = trackPos(s1, sd * wi1, g1, P).toArray(), Gg = trackPos(s1, sd * wi1, t1, P).toArray(), Hh = trackPos(s0, sd * wi0, t0, P).toArray();
      if (sd < 0) quad(E, F, Gg, Hh, s0 / 2.2, s1 / 2.2, g0 / 2.2, t1 / 2.2); else quad(F, E, Hh, Gg, s1 / 2.2, s0 / 2.2, g1 / 2.2, t0 / 2.2);
      // Topp på rekkverket
      quad(trackPos(s0, sd * wi0, t0, P).toArray(), trackPos(s1, sd * wi1, t1, P).toArray(), trackPos(s1, sd * w1, t1, P).toArray(), trackPos(s0, sd * w0, t0, P).toArray(), s0 / 2.2, s1 / 2.2, 0, 0.2);
    }
    // Undersiden av buen
    const wl0 = MT.RH(s0) + 0.75, wl1 = MT.RH(s1) + 0.75, ay0 = archY(s0), ay1 = archY(s1);
    if (ay0 > -900 && ay1 > -900) { const A = trackPos(s0, wl0, ay0, P).toArray(), B = trackPos(s1, wl1, ay1, P).toArray(), Cc = trackPos(s1, -wl1, ay1, P).toArray(), D = trackPos(s0, -wl0, ay0, P).toArray(); quad(A, D, Cc, B, 0, 2.4, s0 / 2.2, s1 / 2.2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, DGM.mat.stone); m.castShadow = m.receiveShadow = true; grp.add(m); disp.push(g);
}

// Hus i bygda ved starten
const MTV = { houses: [] };
function mtVillage() {
  MTV.houses = []; const r = rng(2024), kinds = ['house', 'barn', 'cottage', 'stabbur', 'house', 'cabin', 'cottage', 'house', 'stabbur', 'cottage', 'barn', 'house'];
  for (let q = 0; q < 26 && MTV.houses.length < 12; q++) {
    const s = -240 + r() * 330, side = r() < 0.5 ? -1 : 1, u = side * (15 + r() * 32);
    if (s > -30 && s < 40 && Math.abs(u) < 26) continue;
    if (MTV.houses.some(h => Math.hypot(h.s - s, h.u - u) < 24)) continue;
    MTV.houses.push({ s, u, kind: kinds[MTV.houses.length % kinds.length], ry: (r() - 0.5) * 0.5 + (side < 0 ? Math.PI : 0), col: r() < 0.5 ? 'white' : 'yellow' });
  }
}
function mtHouseIn(s, u, R) { return MTV.houses.some(h => Math.abs(h.s - s) < R && Math.abs(h.u - u) < R); }

// ---- Én bit (30 m) av fjellveien: veibane, kanter, pynt og vegetasjon ----
const MT_ROAD = (() => { const a = []; for (let k = -10; k <= 10; k++) a.push(k / 10); return a; })(), MT_ROAD_LO = [-1, -0.6, -0.25, 0, 0.25, 0.6, 1], MT_SH = [0.25, 0.6, 1.05, 1.6, 2.25, 2.9, 3.35];
function buildChunkMtn(ci) {
  const s0 = ci * CH, Q = QUAL[save.set.q], hi = Q.hires, tex = !!Q.tex && !!TEX.size;
  const grp = new THREE.Group(), disp = [], r = rng(ci * 7919 + 31), pick = a => a[(r() * a.length) | 0];
  if (s0 + CH < MT.S_MIN || s0 > MT.END + 30) return { grp, disp, lod: null, cx: 0, cz: 0 };
  initMtnDeco();
  const sA = Math.max(s0, MT.S_MIN), sB = Math.min(s0 + CH, MT.END + 30), ds = hi ? 0.5 : 1, ns = Math.max(1, Math.round((sB - sA) / ds));
  const RD = hi ? MT_ROAD : MT_ROAD_LO;
  // Rader på tvers: veibane + skulder som går over i terrenget
  const rowsAt = s => { const rh = MT.RH(s), out = [], inner = MT.inTunnel(s) || MT.inBridge(s); const sh = inner ? [0.3, 0.6] : MT_SH; for (let k = sh.length - 1; k >= 0; k--) out.push(-(rh + sh[k])); for (const f of RD) out.push(f * rh); for (const v of sh) out.push(rh + v); return out; };
  const nu = RD.length + 2 * MT_SH.length, N = (ns + 1) * nu;
  const pos = new Float32Array(N * 3), uvs = new Float32Array(N * 2), mix = new Float32Array(N * 3), cols = new Float32Array(N * 3), idx = [];
  const col = new THREE.Color(), mx = [0, 0, 0];
  let k = 0;
  for (let i = 0; i <= ns; i++) {
    const s = sA + (sB - sA) * i / ns, rh = MT.RH(s); C.center(s, _c); const h = C.heading(s), sn = Math.sin(h), cs = Math.cos(h);
    let rows = rowsAt(s); while (rows.length < nu) { rows = [rows[0], ...rows, rows[rows.length - 1]]; }
    for (let j = 0; j < nu; j++, k++) {
      const u = rows[j], y = C.groundVis(s, u), x = _c.x - sn * u, z = _c.z + cs * u, a = Math.abs(u);
      pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; uvs[k * 2] = u / 2.5; uvs[k * 2 + 1] = s / 2.5;
    }
  }
  for (let i = 0; i < ns; i++) for (let j = 0; j < nu - 1; j++) { const a = i * nu + j, b = (i + 1) * nu + j; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const nrm = g.attributes.normal;
  k = 0;
  for (let i = 0; i <= ns; i++) {
    const s = sA + (sB - sA) * i / ns, rh = MT.RH(s);
    for (let j = 0; j < nu; j++, k++) {
      const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2], u = uvs[k * 2] * 2.5, a = Math.abs(u);
      const road = 1 - smooth(rh - 0.15, rh + 0.5, a), rut = Math.exp(-((Math.abs(u) - 0.95) ** 2) / 0.09) * 0.25;
      mtSurf(x, y, z, road > 0.5 ? 1 : nrm.getY(k), col, mx);
      const sn2 = Math.max(C.snowAt(s, u), mx[1] * (1 - road * 0.7));
      const gv = MTK.tex ? MTTI.road : MTC.grav;
      mix[k * 3] = Math.min(1, road * (1 - rut * 0.4) + (1 - road) * 0.15 * smooth(rh + 2.5, rh + 0.6, a)); mix[k * 3 + 1] = (1 - road) * mx[0]; mix[k * 3 + 2] = sn2;
      col.lerp(gv, road); cols[k * 3] = col.r; cols[k * 3 + 1] = col.g; cols[k * 3 + 2] = col.b;
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); g.setAttribute('aMix', new THREE.BufferAttribute(mix, 3)); g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const land = new THREE.Mesh(g, tex ? landTexMat('mtnR') : MTT.ribLo || (MTT.ribLo = (() => { const m = M_LAND.clone(); m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -6; return m; })())); land.receiveShadow = true; grp.add(land); disp.push(g);
  const P3 = new V3(), place = (s, u, y) => { trackPos(s, u, y, P3); return { x: P3.x, y: P3.y, z: P3.z }; };
  const roadNear = (s, u) => { trackPos(s, u, 0, P3); const q = MT.near(P3.x, P3.z); return q.i >= 0 ? q.d - MT.RH(q.s) : 99; };
  const stones = [], poles = [], rocks = [], sheepL = [];
  // Stabbesteiner på nedsiden der veien er sikret, brøytestikker høyt oppe
  for (let s = Math.ceil(sA / 3.4) * 3.4; s < sB; s += 3.4) { if (s > MT.S_END - 2 || s < 90 || !MT.PROT(s) || MT.inTunnel(s) || MT.inBridge(s)) continue; const u = -MT.up(s) * (MT.RH(s) + 0.42); stones.push({ ...place(s, u, C.prof(s) - 0.05), s: 0.9 + r() * 0.25, sy: 0.85 + r() * 0.3, ry: -C.heading(s) + (r() - 0.5) * 0.4, c: pick(GRANITE_C) }); }
  for (let s = Math.ceil(sA / 20) * 20; s < sB; s += 20) { if (MT.BASE + C.prof(s) < 1250 || s > MT.S_END - 4 || MT.inTunnel(s)) continue; for (const sd of [-1, 1]) poles.push({ ...place(s, sd * (MT.RH(s) + 0.2), C.prof(s) - 0.05), s: 1, rz: (r() - 0.5) * 0.06 }); }
  // Hus i bygda
  for (const hs of MTV.houses) {
    if (hs.s < sA || hs.s >= sB) continue; initFarm(); initHouses();
    const b = (hs.kind === 'house' ? FARM.house[hs.col] : FARM[hs.kind]).clone(), p = place(hs.s, hs.u, 0); b.position.set(p.x, 0, p.z); b.rotation.y = -C.heading(hs.s) + hs.ry; seatWorld(b, MT.TV); grp.add(b);
  }
  // Steinblokker og ur
  const nR = Math.round(14 * Q.deco);
  for (let q = 0; q < nR; q++) { const s = sA + r() * (sB - sA), u = (r() < 0.5 ? -1 : 1) * (MT.RH(s) + 1.6 + Math.pow(r(), 0.8) * 30), y = mtY(s, u), hgt = MT.BASE + y; if (roadNear(s, u) < 1.5 || mtSlope(s, u) > 1.2 || mtHouseIn(s, u, 9)) continue; rocks.push({ ...place(s, u, y - 0.15), s: 0.35 + r() * (hgt > 1300 ? 1.6 : 0.9), sy: 0.3 + r() * 0.9, ry: r() * 6, rx: r() * 0.4, c: pick(ROCK_C) }); }
  // Sauer på slake beiter
  if (r() < 0.4 && sA > 200) {
    const s = sA + r() * (sB - sA), side = r() < 0.5 ? -1 : 1, u = side * (9 + r() * 14), y = mtY(s, u);
    if (MT.BASE + y < 1400 && mtSlope(s, u) < 0.5 && roadNear(s, u) > 4) for (let q = 0; q < 2 + ((r() * 3) | 0); q++) { const ss = s + (r() - 0.5) * 6, uu = u + (r() - 0.5) * 5, yy = mtY(ss, uu); if (mtSlope(ss, uu) < 0.55 && roadNear(ss, uu) > 3) sheepL.push({ ...place(ss, uu, yy - 0.04), s: 0.9 + r() * 0.25, ry: r() * 6.28 }); }
  }
  // Vegetasjon langs veien
  let vfn = null;
  const SPn = Math.abs(sA - MT.Bc) < 200 ? MT.G.SP.filter(p => Math.abs(p.t) < 260) : [];
  const nearStream = (s, u) => { if (!SPn.length) return false; trackPos(s, u, 0, P3); for (const p of SPn) if (Math.hypot(p.x - P3.x, p.z - P3.z) < 7) return true; return false; };
  const skip = (s, u, y) => { const hgt = MT.BASE + y; return hgt > 1420 || mtSlope(s, u) > 1.05 || roadNear(s, u) < 1.2 || ((MT.inTunnel(s) || MT.inBridge(s)) && Math.abs(u) < 16) || mtHouseIn(s, u, 8.5) || nearStream(s, u); };
  if (Q.veg) {
    const vr = rng(ci * 104729 + 91);
    vfn = () => vegChunk({ s0: sA, r: vr, hy: mtY, place, grp, disp, Q, kind: 'mountain', compU: mtU, uMax: 37, uMin: s => MT.RH(s) + 1.3,
      treeDens: (s, u) => { const y = mtY(s, u); return 0.7 * (1 - smooth(980, 1180, MT.BASE + y)) + 0.04; },
      species: (s, u, y, q) => { const hgt = MT.BASE + y; return hgt < 1000 ? (q < 0.45 ? 'spruce' : q < 0.8 ? 'birch' : 'pine') : (q < 0.75 ? 'birch' : 'pine'); },
      skip, grassK: 0.9, flowerK: 0.5,
      grassOK: (s, u) => { const a = Math.abs(u), rh = MT.RH(s); if (a < rh) return a < 0.3 && MT.BASE + C.prof(s) < 1100 && C.noise(s * 0.05) > 0 ? 0.5 : 0; if (a < rh + 1.3) return 0; if (MT.inTunnel(s) || MT.inBridge(s)) return 0; const y = mtY(s, u), hgt = MT.BASE + y; if (hgt > 1450 || C.snowAt(s, u) > 0.2) return 0; if (mtSlope(s, u) > 0.85) return 0; return hgt > 1250 ? 0.65 : 0.9; } });
  } else {
    const trunks = [], spr = [];
    for (let q = 0; q < Math.round(10 * Q.deco); q++) {
      const s = sA + r() * (sB - sA), u = (r() < 0.5 ? -1 : 1) * (7 + r() * 28), y = mtY(s, u); if (skip(s, u, y) || MT.BASE + y > 1150) continue;
      const p = place(s, u, y - 0.05), sc = 0.8 + r() * 0.6; trunks.push({ ...p, s: sc * 0.9, sy: sc, c: TRUNK_C }); spr.push({ ...p, s: sc * 1.05, sy: sc * 1.3, ry: r() * 6, c: pick(PINE_C) });
    }
    for (const im of [inst(DG.trunk, DM.trunk, trunks, true), inst(DG.spruce, DM.leaf, spr, true)]) if (im) { grp.add(im); disp.push({ dispose: () => im.dispose() }); }
  }
  // Hinder: steiner i veien, vannpytter
  const k0 = Math.floor(sA / C.SEG) - 1;
  for (let kk = k0; kk <= k0 + 2; kk++) {
    const f = C.featAt(kk); if (!f || f.s0 < sA || f.s0 >= sB) continue;
    if (f.type === 'stone') rocks.push({ ...place(f.s0, f.u, C.prof(f.s0) - 0.05), s: f.W * 0.48, sy: 0.42, sz: 0.62, ry: -C.heading(f.s0) + 1.57, c: pick(ROCK_C) });
    else if (f.type === 'puddle') {
      const sc = f.s0 + f.L / 2, pg = new THREE.CircleGeometry(1, 28), pa = pg.attributes.position, uv = pg.attributes.uv;
      for (let q = 0; q < pa.count; q++) { const ss = sc + pa.getX(q) * f.L / 2 * 0.95, uu = f.u - pa.getY(q) * f.W / 2 * 0.95; trackPos(ss, uu, C.prof(ss) - 0.022, P3); pa.setXYZ(q, P3.x, P3.y, P3.z); uv.setXY(q, uu / 3, ss / 3); }
      pg.computeVertexNormals(); const w = new THREE.Mesh(pg, M_WATER); w.renderOrder = 1; grp.add(w); disp.push(pg);
    }
  }
  const rockMat = Q.veg ? VEG.mat.rock : DM.rock;
  for (const im of [inst(DGM.gstone, DGM.mat.granite, stones, true), inst(DGM.pole, DGM.mat.pole, poles, true), inst(DGM.poleTop, DGM.mat.poleTop, poles, false), inst(Q.veg ? VEG.boulder[2] : DG.rock, rockMat, rocks, true),
    inst(DGM.sheepW, DGM.mat.wool, sheepL, true), inst(DGM.sheepD, DGM.mat.dark, sheepL, true)]) if (im) { grp.add(im); disp.push({ dispose: () => im.dispose() }); }
  buildTunnel(sA, sB, grp, disp);
  buildBridge(sA, sB, grp, disp);
  if (sA <= C.STARTX + 16 && C.STARTX + 16 < sB) buildGate(C.STARTX + 16, 'START', true, grp, disp);
  if (sA <= MT.S_END - 2 && MT.S_END - 2 < sB) buildGate(MT.S_END - 2, t('summitGate'), true, grp, disp);
  if (sA <= MT.S_END + 26 && MT.S_END + 26 < sB) grp.userData.summit = buildSummit(grp, disp);
  const cc = trackPos(s0 + CH / 2, 0, C.prof(s0 + CH / 2), new V3());
  return { grp, disp, lod: null, vegFn: vfn, cx: cc.x, cz: cc.z };
}

// ---- Resten av fjellet: terreng, skog, bekken og tjernet ----
const MTNW = { grp: new THREE.Group(), flag: null };
scene.add(MTNW.grp);
function buildMtnWorld() {
  const clear = grp => { while (grp.children.length) { const m = grp.children.pop(); if (m.geometry) m.geometry.dispose(); if (m.dispose && m.isInstancedMesh) m.dispose(); } };
  clear(MTNW.grp); clear(MTT.grp); MTT.l0.clear(); MTT.key = ''; MTT.want = null; MTNW.flag = null; MTL0U.value.set(0, 0, -1);
  if (save.track !== 'mountain' || !MT.G.built) return;
  initMtnDeco(); mtVillage();
  const Q = QUAL[save.set.q]; MTT.l0Step = Q.hires ? 2 : 4; MTT.R = Q.hires ? 190 : 150; MTK.tex = !!TEX.size && !!Q.tex;
  mtBuildL1();
  const G = MT.G;
  // Skog i lia og dalen
  const r = rng(515), trees = [], trunks = [], birch = [], btr = [];
  const NT = save.set.q === 'low' ? 9000 : save.set.q === 'mid' ? 18000 : 32000, X0 = G.GX0, Z0 = G.GZ0, XW = (G.NX - 1) * G.GC, ZW = (G.NZ - 1) * G.GC;
  const vS = trackPos(-60, 0, 0, new V3()), lake = G.LAKE[0];
  for (let q = 0; q < NT * 3 && trees.length + birch.length < NT; q++) {
    const x = X0 + r() * XW, z = Z0 + r() * ZW, d = mtGrid(G.GD, x, z); if (d < 38) continue;
    const y = mtGrid(G.TD, x, z), hg = MT.BASE + y; if (hg > 1080 || (lake && Math.hypot(x - lake.x, z - lake.z) < lake.r + 6) || Math.hypot(x - vS.x, z - vS.z) < 210) continue;
    const e = 6, sl = Math.hypot(mtGrid(G.TD, x + e, z) - mtGrid(G.TD, x - e, z), mtGrid(G.TD, x, z + e) - mtGrid(G.TD, x, z - e)) / (2 * e); if (sl > 0.75) continue;
    const nf = C.n2(x * 0.012 + 3, z * 0.012) + 0.35 * C.n2(x * 0.05, z * 0.05 + 7); if (nf < -0.25 + 0.5 * smooth(850, 1080, hg)) continue;
    const sc = 1.5 + r() * 1.4 - 0.5 * smooth(850, 1080, hg), yy = MT.T(x, z) - 0.3;
    if (r() < 0.25 + 0.3 * smooth(700, 1000, hg)) { birch.push({ x, y: yy, z, s: sc * 0.9, ry: r() * 6, c: BIRCH_C[(r() * 3) | 0] }); btr.push({ x, y: yy, z, s: sc * 0.7, sy: sc * 1.4, c: BIRCHT_C }); }
    else { trees.push({ x, y: yy, z, s: sc, sy: sc * 1.3, ry: r() * 6, c: PINE_C[(r() * 4) | 0] }); trunks.push({ x, y: yy, z, s: sc, sy: sc * 1.1, c: TRUNK_C }); }
  }
  if (!DGM.farSpruce) { DGM.farSpruce = merge([at(new THREE.ConeGeometry(0.95, 2.4, 6), 0, 1.6), at(new THREE.ConeGeometry(0.7, 1.8, 6), 0, 2.8)]); DGM.farBirch = merge([at(new THREE.IcosahedronGeometry(0.85, 0).scale(1, 1.3, 1), 0, 2.4), at(new THREE.CylinderGeometry(0.06, 0.08, 1.6, 4), 0, 0.8)]); }
  for (const im of [inst(DGM.farSpruce, DM.leaf, trees, false), inst(DGM.farBirch, DM.leaf, birch, false)]) if (im) { im.receiveShadow = false; MTNW.grp.add(im); }
  // Bekken: renner nedover fra fjellet, under brua og ned i tjernet
  if (G.SP.length > 2) {
    const pos = [], uv = [], ed = [], idx = []; let dist = 0;
    for (let q = 0; q < G.SP.length; q++) {
      const A = G.SP[Math.max(0, q - 1)], B = G.SP[Math.min(G.SP.length - 1, q + 1)], p = G.SP[q], dx = B.x - A.x, dz = B.z - A.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
      if (q) dist += Math.hypot(p.x - G.SP[q - 1].x, p.z - G.SP[q - 1].z);
      const w = 1.1 + 1.4 * smooth(-200, 900, p.t);
      for (const sd of [-1, -0.4, 0.4, 1]) { pos.push(p.x + nx * w * sd, p.y + 0.35, p.z + nz * w * sd); uv.push(dist / 3, sd); ed.push(Math.abs(sd)); }
    }
    for (let q = 0; q < G.SP.length - 1; q++) for (let j = 0; j < 3; j++) { const a = q * 4 + j, b = a + 4; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aE', new THREE.Float32BufferAttribute(ed, 1)); g.setIndex(idx); g.computeVertexNormals();
    const w = new THREE.Mesh(g, M_CREEK); w.renderOrder = 1; w.receiveShadow = true; MTNW.grp.add(w);
    // Småstein langs bekken
    const rs = [], rr = rng(31);
    for (let q = 0; q < G.SP.length; q += 1) for (let n = 0; n < 2; n++) { const p = G.SP[q], a = rr() * 6.28, d = 1.4 + rr() * 2.5; rs.push({ x: p.x + Math.cos(a) * d, y: p.y + 0.2, z: p.z + Math.sin(a) * d, s: 0.2 + rr() * 0.45, sy: 0.15 + rr() * 0.3, ry: rr() * 6, c: ROCK_C[(rr() * 4) | 0] }); }
    const im = inst(DG.rock, DM.rock, rs, false); if (im) MTNW.grp.add(im);
  }
  if (lake) { const lg = new THREE.CircleGeometry(lake.r * 1.25, 64); lg.rotateX(-Math.PI / 2); lg.translate(lake.x, lake.y, lake.z); const lm = new THREE.Mesh(lg, M_SEA); lm.receiveShadow = true; MTNW.grp.add(lm); }
  mtUpdateTiles(true);
}
function updateMtnWorld() { if (save.track === 'mountain') mtUpdateTiles(false); }

// ================= Spillere: Christoffer, Francin og Finn =================
const PLAYERS = {
  christoffer: { name: 'Christoffer', tag: 'tagChristoffer', skin: '#f1c6a6', hair: '#8f6a43', hairStyle: 'swept', shirt: '#4a84c8', top: 'polo', pants: '#2f3644', shoes: '#efeee8', glasses: null },
  francin: { name: 'Francin', tag: 'tagFrancin', skin: '#8a5a3d', hair: '#1b1512', hairStyle: 'curly', shirt: '#c8c5be', top: 'vest', outer: '#1f2c4b', pants: '#2a2f39', shoes: '#3b3029', glasses: { col: '#3a2a20', th: 0.011, r: 0.04 } },
  finn: { name: 'Finn', tag: 'tagFinn', skin: '#f2ccb3', hair: '#e2c27e', hairStyle: 'blond', shirt: '#a6998a', top: 'blazer', outer: '#1c2538', pants: '#1f2531', shoes: '#2b241f', glasses: { col: '#cbb98f', th: 0.005, r: 0.037 } }
};
const _ya = new V3(0, 1, 0), _sv = new V3();
function cmat(c, r = 0.75) { return std({ color: c, roughness: r }); }
// Kapsel fra A til B, kan flyttes senere med aimSeg
function capsule(r, L, mat, parent) {
  const g = new THREE.CapsuleGeometry(r, Math.max(0.001, L), 6, 14); g.translate(0, L / 2, 0);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; parent.add(m); m.userData.L = L; return m;
}
function aimSeg(m, A, B) { _sv.subVectors(B, A); const L = _sv.length(); m.position.copy(A); m.quaternion.setFromUnitVectors(_ya, _sv.normalize()); m.scale.y = L / Math.max(0.001, m.userData.L); }
function seg(r, A, B, mat, parent) { const m = capsule(r, A.distanceTo(B), mat, parent); aimSeg(m, A, B); return m; }
const v3 = a => new V3(a[0], a[1], a[2]);

// ---- Realistiske figurer: formet kropp, ansikt, hender med fingre, hår og klær ----
// Loft: lukket rør gjennom ellipse-snitt langs +y. secs: [y, rx (fram/bak), rz (side), x-forskyvning]
function loft(secs, seg = 20) {
  const pos = [], idx = [], n = secs.length;
  for (const [y, rx, rz, ox = 0] of secs) for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2; pos.push(ox + Math.cos(a) * rx, y, Math.sin(a) * rz); }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const uv = []; for (let i = 0; i < n; i++) for (let j = 0; j <= seg; j++) uv.push(j / seg, i / (n - 1)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
// Lem langs +y med lengde L og radier gitt som [t, r] (t = 0..1)
function limbGeo(L, prof, seg = 16, sx = 1) { const s = prof.map(([t, r]) => [t * L, r * sx, r]); s.unshift([0 - prof[0][1] * 0.6, 0.002, 0.002]); s.splice(1, 0, [-prof[0][1] * 0.3, prof[0][1] * 0.8 * sx, prof[0][1] * 0.8]); const e = prof[prof.length - 1]; s.push([L + e[1] * 0.3, e[1] * 0.8 * sx, e[1] * 0.8], [L + e[1] * 0.6, 0.002, 0.002]); return loft(s, seg); }
function limbMesh(L, prof, mat, parent, sx) { const m = new THREE.Mesh(limbGeo(L, prof, 16, sx), mat); m.userData.L = L; m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
function limb(A, B, prof, mat, parent, sx) { const m = limbMesh(A.distanceTo(B), prof, mat, parent, sx); aimSeg(m, A, B); return m; }
function tubeAlong(pts, r, seg = 8) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => v3(p))), Math.max(8, pts.length * 6), r, seg, false); }
// Hånd i lokalt rom: +y fra håndledd mot fingertupper, tommel mot +x
function handGeo(sd) {
  const parts = [], palm = new THREE.SphereGeometry(1, 16, 12); palm.scale(0.026, 0.05, 0.016); palm.translate(0, 0.045, 0); parts.push(palm);
  for (let f = 0; f < 4; f++) {
    const x = -0.024 + f * 0.016, L = [0.042, 0.048, 0.045, 0.036][f], base = new V3(x * 0.95, 0.088, 0);
    const mid = base.clone().add(new V3(0, L * 0.55, -0.012)), tip = mid.clone().add(new V3(0, L * 0.45, -0.018));
    parts.push(segGeo(base.toArray(), mid.toArray(), 0.0075, 8), segGeo(mid.toArray(), tip.toArray(), 0.0068, 8), new THREE.SphereGeometry(0.0068, 8, 6).translate(tip.x, tip.y, tip.z), new THREE.SphereGeometry(0.0075, 8, 6).translate(mid.x, mid.y, mid.z));
  }
  const tb = new V3(0.022, 0.03, -0.004), tm = new V3(0.04, 0.06, -0.016), tt = new V3(0.046, 0.085, -0.024);
  parts.push(segGeo(tb.toArray(), tm.toArray(), 0.0095, 8), segGeo(tm.toArray(), tt.toArray(), 0.008, 8), new THREE.SphereGeometry(0.008, 8, 6).translate(tt.x, tt.y, tt.z), new THREE.SphereGeometry(0.0095, 8, 6).translate(tm.x, tm.y, tm.z));
  const g = merge(parts); if (sd > 0) g.scale(1, 1, -1); return g;
}
// Hodeform: deformert kule med kjeve, hake, kinnben, øyehuler og panne
function headDeform(nx, ny, nz) {
  let x = nx, y = ny, z = nz;
  if (y < 0) { const t = -y; z *= 1 - 0.3 * t * t; x *= 1 - 0.1 * t * t; }
  if (y < -0.5 && x > 0) x += 0.1 * ((-y - 0.5) / 0.5) * x;
  if (x < 0 && y > -0.3) x *= 1.07;
  const cb = Math.exp(-(y * y) / 0.025 - ((Math.abs(z) - 0.72) ** 2) / 0.03) * (x > 0.2 ? 1 : 0); z *= 1 + 0.05 * cb;
  const es = Math.exp(-((y - 0.16) ** 2) / 0.01 - ((Math.abs(z) - 0.4) ** 2) / 0.018) * Math.max(0, x - 0.55) / 0.45; x -= 0.09 * es;
  const br = Math.exp(-((y - 0.3) ** 2) / 0.006) * Math.max(0, x - 0.65) / 0.35 * Math.exp(-(z * z) / 0.3); x += 0.035 * br;
  return [x * 0.1, y * 0.118, z * 0.08];
}
function hairMask(nx, ny, nz, front, side, back) {
  const th = lerp(front, back, smooth(0.45, -0.65, nx)); let t = th;
  if (Math.abs(nz) > 0.7 && nx > -0.35 && nx < 0.45) t = Math.max(t, side);
  return ny > t;
}
const FACE = {
  christoffer: { eye: '#5f7f96', lip: '#c4776c', brow: '#6e5034', build: 1.0, hairF: 0.36, hairS: 0.16, hairB: -0.5, shell: 1.07 },
  francin: { eye: '#3a2416', lip: '#7a4334', brow: '#1b1512', build: 0.93, hairF: 0.42, hairS: 0.2, hairB: -0.48, shell: 1.04 },
  finn: { eye: '#6c8ca4', lip: '#d08276', brow: '#a9874e', build: 0.98, hairF: 0.4, hairS: 0.22, hairB: -0.42, shell: 1.07 }
};
function buildHead(P, M, pid) {
  const F = FACE[pid], h = new THREE.Group(), r = rng(pid.length * 131 + 7);
  const sk = new THREE.SphereGeometry(1, 56, 42), p = sk.attributes.position, dirs = [];
  for (let i = 0; i < p.count; i++) { const v = new V3(p.getX(i), p.getY(i), p.getZ(i)).normalize(); dirs.push(v); const d = headDeform(v.x, v.y, v.z); p.setXYZ(i, d[0], d[1], d[2]); }
  sk.computeVertexNormals();
  const skull = new THREE.Mesh(sk, M.skin); skull.castShadow = true; h.add(skull);
  const skin = [];
  for (const z of [-1, 1]) { const e = new THREE.SphereGeometry(1, 14, 12); e.scale(0.013, 0.031, 0.02); e.rotateX(z * 0.15); e.translate(-0.006, 0.004, z * 0.08); skin.push(e); const lobe = new THREE.SphereGeometry(0.008, 8, 6); lobe.translate(-0.002, -0.022, z * 0.082); skin.push(lobe); }
  skin.push(segGeo([0.094, 0.028, 0], [0.11, -0.024, 0], 0.0082, 10), new THREE.SphereGeometry(0.0128, 14, 10).translate(0.111, -0.029, 0));
  for (const z of [-1, 1]) skin.push(new THREE.SphereGeometry(0.0088, 10, 8).translate(0.103, -0.034, z * 0.012));
  for (const z of [-1, 1]) skin.push(new THREE.SphereGeometry(1, 12, 10).scale(0.006, 0.008, 0.008).translate(0.09, -0.053, z * 0.03));
  h.add(new THREE.Mesh(merge(skin), M.skin));
  // Øyne med lokk
  const eyeW = [], lids = [], iris = [], pup = [];
  for (const z of [-1, 1]) {
    const c = new V3(0.079, 0.02, z * 0.032);
    eyeW.push(new THREE.SphereGeometry(0.0118, 16, 12).translate(c.x, c.y, c.z));
    const ir = new THREE.CircleGeometry(0.0058, 20); ir.rotateY(Math.PI / 2); ir.translate(c.x + 0.0117, c.y, c.z); iris.push(ir);
    const pu = new THREE.CircleGeometry(0.0026, 14); pu.rotateY(Math.PI / 2); pu.translate(c.x + 0.0119, c.y, c.z); pup.push(pu);
    const up = new THREE.SphereGeometry(0.0128, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.4); up.rotateZ(-0.35); up.translate(c.x, c.y, c.z); lids.push(up);
    const lo = new THREE.SphereGeometry(0.0126, 16, 6, 0, Math.PI * 2, Math.PI * 0.72, Math.PI * 0.28); lo.rotateZ(0.2); lo.translate(c.x, c.y, c.z); lids.push(lo);
  }
  h.add(new THREE.Mesh(merge(eyeW), M.sclera)); h.add(new THREE.Mesh(merge(iris), M.iris)); h.add(new THREE.Mesh(merge(pup), M.eye)); h.add(new THREE.Mesh(merge(lids), M.skin));
  const hl = []; for (const z of [-1, 1]) hl.push(new THREE.SphereGeometry(0.0018, 6, 4).translate(0.0915, 0.0225, z * 0.032 + 0.0025)); h.add(new THREE.Mesh(merge(hl), M.eyeHl));
  // Øyenbryn
  const brows = []; for (const z of [-1, 1]) brows.push(tubeAlong([[0.094, 0.038, z * 0.013], [0.097, 0.044, z * 0.028], [0.092, 0.043, z * 0.045]], 0.0032, 6));
  h.add(new THREE.Mesh(merge(brows), M.brow));
  // Smilende munn med tenner
  const cav = new THREE.SphereGeometry(1, 16, 10); cav.scale(0.006, 0.0095, 0.023); cav.translate(0.092, -0.06, 0); h.add(new THREE.Mesh(cav, M.mouth));
  const teeth = new THREE.SphereGeometry(1, 16, 8); teeth.scale(0.0045, 0.0045, 0.018); teeth.translate(0.0935, -0.0555, 0); h.add(new THREE.Mesh(teeth, M.teeth));
  const lips = [tubeAlong([[0.088, -0.054, -0.028], [0.095, -0.05, -0.012], [0.097, -0.0505, 0], [0.095, -0.05, 0.012], [0.088, -0.054, 0.028]], 0.0028, 8), tubeAlong([[0.088, -0.056, -0.028], [0.094, -0.066, -0.013], [0.096, -0.069, 0], [0.094, -0.066, 0.013], [0.088, -0.056, 0.028]], 0.0036, 8)];
  h.add(new THREE.Mesh(merge(lips), M.lip));
  // Hår: et skall som følger hodeformen + lokker eller krøller
  const sh = sk.clone(), sp = sh.attributes.position;
  for (let i = 0; i < sp.count; i++) { const k = F.shell + (dirs[i].y > 0.5 ? 0.02 : 0); sp.setXYZ(i, sp.getX(i) * k, sp.getY(i) * k, sp.getZ(i) * k); }
  const ix = sk.index.array, keep = [];
  for (let i = 0; i < ix.length; i += 3) { if ([ix[i], ix[i + 1], ix[i + 2]].every(j => hairMask(dirs[j].x, dirs[j].y, dirs[j].z, F.hairF, F.hairS, F.hairB))) keep.push(ix[i], ix[i + 1], ix[i + 2]); }
  sh.setIndex(keep); sh.computeVertexNormals();
  const hairG = [sh], surf = (nx, ny, nz, k) => { const d = headDeform(nx, ny, nz); return new V3(d[0] * k, d[1] * k, d[2] * k); };
  if (P.hairStyle === 'curly') {
    for (let i = 0; i < 420; i++) {
      const v = new V3(r() * 2 - 1, r() * 1.4 - 0.4, r() * 2 - 1).normalize(); if (!hairMask(v.x, v.y, v.z, F.hairF + 0.02, F.hairS + 0.03, F.hairB + 0.05)) continue;
      const q = surf(v.x, v.y, v.z, F.shell + 0.03 + r() * 0.05 + (v.y > 0.5 ? 0.04 : 0)), b = new THREE.IcosahedronGeometry(0.0085 + r() * 0.006, 1); b.translate(q.x, q.y, q.z); hairG.push(b);
    }
    const mu = tubeAlong([[0.1, -0.045, -0.024], [0.106, -0.043, -0.01], [0.107, -0.044, 0], [0.106, -0.043, 0.01], [0.1, -0.045, 0.024]], 0.0028, 6); hairG.push(mu);
    for (let i = 0; i < 40; i++) { const a = (r() - 0.5) * 1.6, yy = -0.085 - r() * 0.02; const q = surf(Math.cos(a) * 0.9, yy / 0.118, Math.sin(a) * 0.6, 1.02); hairG.push(new THREE.SphereGeometry(0.0035, 5, 4).translate(q.x, q.y, q.z)); }
  } else {
    const swept = P.hairStyle === 'swept', n = swept ? 150 : 170;
    for (let i = 0; i < n; i++) {
      const a = r() * 6.28, el = 0.35 + r() * 0.65;
      const start = new V3(Math.cos(a) * Math.cos(el) * 0.7, Math.sin(el), Math.sin(a) * Math.cos(el)).normalize();
      if (!hairMask(start.x, start.y, start.z, F.hairF + 0.05, F.hairS + 0.1, F.hairB + 0.15)) continue;
      // Retning: Christoffer feies fram og til siden, Finn bakover og litt til siden med volum
      const flow = swept ? new V3(0.75, -0.25, 0.65) : new V3(-0.8, -0.15, 0.35);
      const pts = [];
      for (let k = 0; k < 6; k++) {
        const t = k / 5, d = start.clone().addScaledVector(flow, t * (swept ? 0.55 : 0.5)).normalize();
        if (!swept && d.x > 0.55) d.y += 0.12 * (1 - t);
        const q = surf(d.x, Math.max(d.y, F.hairF - 0.25), d.z, F.shell + 0.015 + (swept ? 0.035 : 0.06) * Math.sin(Math.PI * Math.min(1, t * 1.2)) + 0.012 * r());
        pts.push(q.toArray());
      }
      hairG.push(tubeAlong(pts, (swept ? 0.0062 : 0.0072) * (0.7 + r() * 0.6), 5));
    }
    // Pannelugg: tynne lokker som faller ned på siden av pannen
    for (let i = 0; i < (swept ? 26 : 18); i++) { const z0 = -0.05 + r() * 0.07, y0 = 0.1 + r() * 0.03, pts = swept ? [[0.075, y0 + 0.02, z0], [0.098, y0 - 0.005, z0 + 0.02], [0.104, y0 - 0.03, z0 + 0.045], [0.097, y0 - 0.045, z0 + 0.07]] : [[0.1, y0, z0], [0.11, y0 + 0.012, z0 + 0.012], [0.088, y0 + 0.024, z0 + 0.025], [0.04, y0 + 0.03, z0 + 0.035]]; hairG.push(tubeAlong(pts, 0.006 * (0.7 + r() * 0.5), 5)); }
  }
  const hair = new THREE.Mesh(merge(hairG.map(g => g.index ? g.toNonIndexed() : g).map(g => { if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); if (!g.attributes.normal) g.computeVertexNormals(); return g; })), M.hair);
  hair.castShadow = true; h.add(hair);
  // Briller
  if (P.glasses) {
    const G = P.glasses, R = 0.02, th = G.th * 0.32, gl = [];
    for (const z of [-1, 1]) {
      const rim = new THREE.TorusGeometry(R, th, 8, 32); rim.scale(1, 0.92, 1); rim.rotateY(Math.PI / 2); rim.translate(0.104, 0.021, z * 0.033); gl.push(rim);
      gl.push(tubeAlong([[0.104, 0.028, z * (0.033 + R)], [0.09, 0.03, z * 0.078], [0.02, 0.026, z * 0.086], [-0.005, 0.012, z * 0.083]], th * 0.85, 5));
    }
    gl.push(tubeAlong([[0.106, 0.026, -0.013], [0.109, 0.031, 0], [0.106, 0.026, 0.013]], th * 0.9, 5));
    h.add(new THREE.Mesh(merge(gl), M.glass));
    for (const z of [-1, 1]) { const ln = new THREE.CircleGeometry(R, 24); ln.scale(1, 0.92, 1); ln.rotateY(Math.PI / 2); ln.translate(0.104, 0.021, z * 0.033); const lm = new THREE.Mesh(ln, M.lens); lm.renderOrder = 2; h.add(lm); }
  }
  return h;
}
function fabric(c, sheen, rough = 0.85) { return new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, sheen, sheenRoughness: 0.6, sheenColor: new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.5) }); }
function charMats(P, pid) {
  const F = FACE[pid];
  return {
    skin: new THREE.MeshPhysicalMaterial({ color: P.skin, roughness: 0.55, sheen: 0.4, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ff9f8a') }),
    hair: new THREE.MeshPhysicalMaterial({ color: P.hair, roughness: 0.55, sheen: 0.8, sheenRoughness: 0.35, sheenColor: new THREE.Color(P.hair).lerp(new THREE.Color('#ffffff'), 0.4) }),
    brow: std({ color: F.brow, roughness: 0.7 }), lip: std({ color: new THREE.Color(F.lip).lerp(new THREE.Color(P.skin), 0.45), roughness: 0.45 }),
    shirt: fabric(P.shirt, P.top === 'polo' ? 0.4 : 0.9), outer: P.outer ? fabric(P.outer, P.top === 'vest' ? 1 : 0.25, P.top === 'vest' ? 1 : 0.7) : null,
    pants: fabric(P.pants, 0.3, 0.8), shoes: std({ color: P.shoes, roughness: 0.5 }), sole: std({ color: '#efeae0', roughness: 0.7 }),
    sclera: std({ color: '#f4efe8', roughness: 0.25 }), iris: std({ color: F.eye, roughness: 0.3 }),
    eye: std({ color: '#0e0b0a', roughness: 0.2 }), eyeHl: std({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.8 }), mouth: std({ color: '#5a1f1c', roughness: 0.6 }), teeth: std({ color: '#fbf7ee', roughness: 0.35 }),
    glass: P.glasses ? std({ color: P.glasses.col, metalness: P.glasses.th < 0.008 ? 0.9 : 0.15, roughness: P.glasses.th < 0.008 ? 0.25 : 0.35 }) : null,
    lens: new THREE.MeshPhysicalMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false }),
    button: std({ color: '#e9e4da', roughness: 0.4 }), zip: std({ color: '#9aa3b3', metalness: 0.8, roughness: 0.3 })
  };
}
const ARM_UP = [[0, 0.054], [0.25, 0.05], [0.55, 0.046], [1, 0.039]], ARM_LO = [[0, 0.041], [0.3, 0.04], [0.75, 0.032], [1, 0.027]];
const LEG_UP = [[0, 0.088], [0.3, 0.08], [0.75, 0.064], [1, 0.054]], LEG_LO = [[0, 0.053], [0.3, 0.054], [0.7, 0.042], [1, 0.035]];
function buildFigureOld(pid, pose) {
  const P = PLAYERS[pid], M = charMats(P, pid), F = FACE[pid], g = new THREE.Group(), J = {}; for (const k in pose) J[k] = v3(pose[k]);
  const b = F.build, top = P.top, torsoM = top === 'polo' ? M.shirt : M.outer;
  const sleeveM = top === 'blazer' ? M.outer : M.shirt;
  // Overkropp som formet loft fra hofte til hals
  const neck = J.chest.clone().add(new V3(0, 0.07, 0)), loose = top === 'polo' ? 0.012 : top === 'vest' ? 0.02 : 0.016;
  const T = [[-0.06, 0.106 + loose, (0.178 + loose) * b], [0.0, 0.106 + loose, (0.176 + loose) * b], [0.2, 0.1 + loose, (0.165 + loose) * b], [0.4, 0.097 + loose, (0.158 + loose) * b], [0.62, 0.112 + loose, (0.172 + loose) * b, 0.006], [0.8, 0.108 + loose, (0.188 + loose) * b, 0.004], [0.92, 0.088 + loose * 0.5, (0.168 + loose) * b], [1.0, 0.062, 0.072], [1.02, 0.002, 0.002]];
  const tL = J.pelvis.distanceTo(neck), torso = new THREE.Mesh(loft(T.map(([y, rx, rz, ox]) => [y * tL, rx, rz, ox || 0]), 28), torsoM); torso.userData.L = tL; torso.castShadow = true; g.add(torso); aimSeg(torso, J.pelvis, neck);
  // Skuldre (myk overgang til armene)
  for (const sd of ['L', 'R']) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.05 * b + loose * 0.5, 16, 12), top === 'vest' ? M.shirt : torsoM); s.position.copy(J['sh' + sd]); s.castShadow = true; g.add(s); }
  // Hals
  const headBot = J.head.clone().add(new V3(-0.01, -0.09, 0));
  limb(neck.clone().add(new V3(0, -0.04, 0)), headBot, [[0, 0.05], [0.6, 0.046], [1, 0.044]], M.skin, g, 1.05);
  if (top === 'polo') {
    const col = []; for (const z of [-1, 1]) col.push(tubeAlong([[0.025, 0.02, z * 0.012], [0.02, 0.03, z * 0.045], [-0.01, 0.04, z * 0.065], [-0.05, 0.045, z * 0.05], [-0.07, 0.05, 0]].map(([x, y, zz]) => [x, y, zz]), 0.012, 6));
    const cg = new THREE.Mesh(merge(col), M.shirt); cg.position.copy(neck).add(new V3(0.04, -0.03, 0)); g.add(cg);
    const plk = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.11, 0.024), M.shirt); plk.position.copy(neck).add(new V3(0.118, -0.1, 0)); plk.rotation.z = -0.08; g.add(plk);
    for (let i = 0; i < 2; i++) { const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.004, 10), M.button); bt.rotation.z = Math.PI / 2; bt.position.copy(neck).add(new V3(0.123, -0.075 - i * 0.035, 0)); g.add(bt); }
  } else {
    const rollM = top === 'vest' ? M.outer : M.shirt, roll = limb(neck.clone().add(new V3(0, -0.03, 0)), neck.clone().add(new V3(0.005, top === 'vest' ? 0.045 : 0.06, 0)), [[0, 0.07], [0.5, 0.068], [1, 0.064]], rollM, g, 1.1); roll.castShadow = false;
  }
  if (top === 'blazer') {
    const vee = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 3, 1), M.shirt); vee.rotation.z = Math.PI; vee.position.copy(J.chest).add(new V3(0.122, -0.06, 0)); vee.scale.set(0.15, 1, 1); g.add(vee);
    for (const z of [-1, 1]) { const lp = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.28, 0.055), M.outer); lp.position.copy(J.chest).add(new V3(0.128, -0.07, z * 0.052)); lp.rotation.x = z * 0.32; g.add(lp); }
    for (let i = 0; i < 2; i++) { const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.005, 12), std({ color: '#0c111c', roughness: 0.3 })); bt.rotation.z = Math.PI / 2; bt.position.copy(J.pelvis).lerp(J.chest, 0.28 + i * 0.12).add(new V3(0.122, 0, 0)); g.add(bt); }
    const pk = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, 0.07), M.outer); pk.position.copy(J.chest).add(new V3(0.12, -0.06, 0.1)); g.add(pk);
  }
  if (top === 'vest') { const zp = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.5, 0.008), M.zip); zp.position.copy(J.pelvis).lerp(neck, 0.48).add(new V3(0.128, 0, 0)); zp.rotation.z = -Math.atan2(neck.x - J.pelvis.x, neck.y - J.pelvis.y); g.add(zp); }
  // Armer: overarm, underarm og hånd med fingre
  const parts = { arms: [] };
  for (const sd of ['L', 'R']) {
    const longS = top !== 'polo';
    const up = limb(J['sh' + sd], J['el' + sd], ARM_UP, longS ? sleeveM : M.skin, g, 0.95), lo = limb(J['el' + sd], J['ha' + sd], ARM_LO, longS ? sleeveM : M.skin, g, 0.92);
    let cuff = null;
    if (!longS) { cuff = limbMesh(J['sh' + sd].distanceTo(J['el' + sd]), [[0, 0.064], [0.3, 0.062], [0.55, 0.058]], M.shirt, g, 1); aimSeg(cuff, J['sh' + sd], J['el' + sd]); }
    else { const cf = limbMesh(J['el' + sd].distanceTo(J['ha' + sd]), [[0.86, 0.033], [1, 0.032]], top === 'blazer' ? M.shirt : M.shirt, g, 1); aimSeg(cf, J['el' + sd], J['ha' + sd]); lo.userData.cf = cf; }
    const hand = new THREE.Mesh(handGeo(sd === 'R' ? 1 : -1), M.skin); hand.castShadow = true; g.add(hand); hand.position.copy(J['ha' + sd]); hand.quaternion.copy(lo.quaternion);
    parts.arms.push({ sd, up, lo, cuff, hand });
  }
  // Hofte og bein
  const hip = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), M.pants); hip.scale.set(0.1, 0.085, 0.165 * b); hip.position.copy(J.pelvis).add(new V3(0, -0.02, 0)); hip.castShadow = true; g.add(hip);
  for (const sd of ['L', 'R']) {
    limb(J['hip' + sd], J['kn' + sd], LEG_UP, M.pants, g, 1); limb(J['kn' + sd], J['ft' + sd], LEG_LO, M.pants, g, 1);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), M.pants); kn.position.copy(J['kn' + sd]); g.add(kn);
    const shoe = new THREE.Group(); shoe.position.copy(J['ft' + sd]); g.add(shoe);
    const up = new THREE.SphereGeometry(1, 18, 12); up.scale(0.13, 0.05, 0.05); up.translate(0.05, 0.0, 0); const toe = new THREE.SphereGeometry(1, 14, 10); toe.scale(0.05, 0.035, 0.046); toe.translate(0.14, -0.012, 0);
    const sm = new THREE.Mesh(merge([up, toe]), M.shoes); sm.castShadow = true; shoe.add(sm);
    const so = new THREE.Mesh(rbox(0.29, 0.025, 0.1, 0.012), P.top === 'polo' ? M.sole : M.shoes); so.position.set(0.06, -0.045, 0); shoe.add(so);
  }
  const head = buildHead(P, M, pid); head.position.copy(J.head); g.add(head);
  return { g, head, parts, J, M };
}

const POSES = {
  stand: { pelvis: [0, 0.97, 0], chest: [0.01, 1.4, 0], head: [0.02, 1.66, 0], shL: [0, 1.42, -0.19], shR: [0, 1.42, 0.19], elL: [-0.02, 1.13, -0.22], elR: [-0.02, 1.13, 0.22], haL: [0.02, 0.865, -0.23], haR: [0.02, 0.865, 0.23],
    hipL: [0, 0.93, -0.09], hipR: [0, 0.93, 0.09], knL: [0.015, 0.51, -0.095], knR: [0.015, 0.51, 0.095], ftL: [0, 0.085, -0.1], ftR: [0, 0.085, 0.1] },
  car: { pelvis: [-0.42, 0.33, 0.3], chest: [-0.37, 0.7, 0.3], head: [-0.31, 0.93, 0.3], shL: [-0.37, 0.69, 0.11], shR: [-0.37, 0.69, 0.49], elL: [-0.1, 0.5, 0.08], elR: [-0.1, 0.5, 0.52], haL: [0.18, 0.62, 0.17], haR: [0.18, 0.62, 0.43],
    hipL: [-0.38, 0.31, 0.2], hipR: [-0.38, 0.31, 0.4], knL: [0.08, 0.42, 0.2], knR: [0.08, 0.42, 0.4], ftL: [0.42, 0.12, 0.2], ftR: [0.42, 0.12, 0.4] },
  bike: { pelvis: [-0.27, 0.7, 0], chest: [0.02, 1.02, 0], head: [0.14, 1.25, 0], shL: [0.02, 1.0, -0.19], shR: [0.02, 1.0, 0.19], elL: [0.22, 0.88, -0.29], elR: [0.22, 0.88, 0.29], haL: [0.44, 0.8, -0.34], haR: [0.44, 0.8, 0.34],
    hipL: [-0.25, 0.66, -0.13], hipR: [-0.25, 0.66, 0.13], knL: [0.12, 0.58, -0.23], knR: [0.12, 0.58, 0.23], ftL: [-0.03, 0.12, -0.21], ftR: [-0.03, 0.12, 0.21] },
  racer: { pelvis: [-0.6, 0.36, 0.26], chest: [-0.6, 0.75, 0.26], head: [-0.56, 1.0, 0.26], shL: [-0.6, 0.73, 0.07], shR: [-0.6, 0.73, 0.45], elL: [-0.28, 0.6, 0.05], elR: [-0.28, 0.6, 0.47], haL: [0.12, 0.64, 0.14], haR: [0.12, 0.64, 0.38],
    hipL: [-0.58, 0.34, 0.16], hipR: [-0.58, 0.34, 0.36], knL: [-0.12, 0.44, 0.16], knR: [-0.12, 0.44, 0.36], ftL: [0.3, 0.06, 0.16], ftR: [0.3, 0.06, 0.36] },
  sled: { pelvis: [-0.5, 0.6, 0], chest: [-0.32, 0.98, 0], head: [-0.2, 1.24, 0], shL: [-0.32, 0.96, -0.19], shR: [-0.32, 0.96, 0.19], elL: [-0.06, 0.82, -0.3], elR: [-0.06, 0.82, 0.3], haL: [0.22, 0.95, -0.35], haR: [0.22, 0.95, 0.35],
    hipL: [-0.48, 0.56, -0.12], hipR: [-0.48, 0.56, 0.12], knL: [-0.08, 0.58, -0.26], knR: [-0.08, 0.58, 0.26], ftL: [-0.22, 0.08, -0.38], ftR: [-0.22, 0.08, 0.38] },
  tractor: { pelvis: [-0.6, 0.66, 0], chest: [-0.56, 1.04, 0], head: [-0.5, 1.3, 0], shL: [-0.56, 1.02, -0.19], shR: [-0.56, 1.02, 0.19], elL: [-0.3, 0.86, -0.24], elR: [-0.3, 0.86, 0.24], haL: [-0.08, 1.1, -0.15], haR: [-0.08, 1.1, 0.15],
    hipL: [-0.58, 0.63, -0.1], hipR: [-0.58, 0.63, 0.1], knL: [-0.14, 0.7, -0.13], knR: [-0.14, 0.7, 0.13], ftL: [0.05, 0.3, -0.14], ftR: [0.05, 0.3, 0.14] },
  monster: { pelvis: [-0.45, 0.98, 0.38], chest: [-0.4, 1.35, 0.38], head: [-0.34, 1.58, 0.38], shL: [-0.4, 1.34, 0.19], shR: [-0.4, 1.34, 0.57], elL: [-0.12, 1.15, 0.16], elR: [-0.12, 1.15, 0.6], haL: [0.16, 1.27, 0.25], haR: [0.16, 1.27, 0.51],
    hipL: [-0.42, 0.96, 0.28], hipR: [-0.42, 0.96, 0.48], knL: [0.05, 1.06, 0.28], knR: [0.05, 1.06, 0.48], ftL: [0.38, 0.75, 0.28], ftR: [0.38, 0.75, 0.48] }
};
// Setter valgt spiller som sjåfør i alle kjøretøy
function applyDriver() {
  for (const k of VEHS) {
    const V = VIS[k]; if (!V) continue;
    const old = V.body.getObjectByName('driver'); if (old) old.visible = false;
    const prev = V.body.getObjectByName('pdriver'); if (prev) V.body.remove(prev);
    if (V.drv && V.drv.out) scene.remove(V.drv.g);
    const f = buildFigure(PLAYER, POSES[k]); f.g.name = 'pdriver'; V.body.add(f.g); V.drv = f;
  }
}
// ---- Åpningsmeny: hvem kjører? ----
const SEL = { g: new THREE.Group(), figs: {}, ring: null, pick: PLAYER, t: 0 };
scene.add(SEL.g); SEL.g.visible = false;
function buildSelect() {
  while (SEL.g.children.length) SEL.g.remove(SEL.g.children[0]);
  SEL.figs = {};
  const s = C.STARTX + 24, h = C.heading(s);
  PIDS.forEach((pid, i) => {
    const u = (1 - i) * 1.5, f = buildFigure(pid, POSES.stand);
    trackPos(s, u, C.groundVis(s, u) - 0.02, f.g.position); f.g.rotation.y = -h; SEL.g.add(f.g); SEL.figs[pid] = f;
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.045, 10, 48), std({ color: '#ffd34a', emissive: '#ffb800', emissiveIntensity: 1.2 })); ring.rotation.x = Math.PI / 2; SEL.g.add(ring); SEL.ring = ring;
}
function selectCam(out, look) {
  const s = C.STARTX + 24, port = camera.aspect < 0.9, low = !port && innerHeight < 520, iu = port ? (1 - PIDS.indexOf(SEL.pick)) * 1.5 : 0;
  // Lav, liggende mobilskjerm: kameraet trekkes bakover så hele figurene får plass mellom overskriften og kortene
  trackPos(s + (port ? 5.2 : low ? 6.4 : 3.9), iu, C.prof(s) + (port ? 1.65 : low ? 1.6 : 1.75), out); trackPos(s, iu, C.prof(s) + (port ? 1.1 : low ? 0.55 : 0.95), look);
}
function animateSelect(dt, time) {
  SEL.t += dt;
  for (const pid of PIDS) {
    const f = SEL.figs[pid]; if (!f) continue;
    const on = pid === SEL.pick, br = Math.sin(time * 2 + PIDS.indexOf(pid)) * 0.008;
    f.g.scale.set(1, 1 + br, 1);
    const R = f.parts.arms.find(a => a.sd === 'R'), J = f.J;
    const setArm = (sh, el, ha) => { aimSeg(R.up, sh, el); aimSeg(R.lo, el, ha); R.hand.position.copy(ha); R.hand.quaternion.copy(R.lo.quaternion); if (R.cuff) aimSeg(R.cuff, sh, el); if (R.lo.userData.cf) aimSeg(R.lo.userData.cf, el, ha); };
    if (on) {
      const w = Math.sin(time * 7) * 0.35, sh = J.shR.clone(), el = sh.clone().add(new V3(0.04, 0.2, 0.2)), ha = el.clone().add(new V3(0.02, Math.cos(w) * 0.26, 0.04 + Math.sin(w) * 0.24));
      setArm(sh, el, ha);
      f.head.rotation.z = Math.sin(time * 2.2) * 0.06; f.head.rotation.x = Math.sin(time * 3.1) * 0.08;
    } else { setArm(J.shR, J.elR, J.haR); f.head.rotation.set(0, 0, 0); }
  }
  const f = SEL.figs[SEL.pick]; if (f && SEL.ring) { SEL.ring.position.copy(f.g.position).add(new V3(0, 0.04, 0)); SEL.ring.scale.setScalar(1 + Math.sin(time * 4) * 0.05); }
}
function renderSelect() {
  $('psCards').innerHTML = PIDS.map(pid => { const P = PLAYERS[pid], sv = pid === PLAYER ? save : loadSave(pid);
    return `<button class="pcard${pid === SEL.pick ? ' sel' : ''}" data-pid="${pid}" aria-pressed="${pid === SEL.pick}"><b>${P.name}</b><small>${t(P.tag)}</small><span class="pcoins"><span class="coin"></span>${sv.coins}</span></button>`; }).join('');
}
// ================= Karikaturfigurer: store hoder, enkle kropper, tydelige kjennetegn =================
const CARI = {
  christoffer: { skin: '#f2c4a4', hair: '#a07a4e', shirt: '#3f7fd6', pants: '#2c3444', shoes: '#f4f2ec', top: 'polo', tall: 1.0, slim: 1.0, hairStyle: 'swept', glasses: null },
  francin: { skin: '#8d5a3c', hair: '#1c1512', shirt: '#b9b6ae', outer: '#1d2a48', pants: '#2a2f3a', shoes: '#3a2e26', top: 'vest', tall: 1.07, slim: 0.86, hairStyle: 'curly', glasses: { col: '#2b1d14', r: 0.06, t: 0.013 }, beard: '#3a2618' },
  finn: { skin: '#f4cdb2', hair: '#e2c06c', shirt: '#cdbb9e', outer: '#1d2740', pants: '#1f2533', shoes: '#2a221c', top: 'blazer', tall: 1.0, slim: 1.0, hairStyle: 'blond', glasses: { col: '#c9a54e', r: 0.056, t: 0.006 } }
};
function cariHead(K, M) {
  const h = new THREE.Group(), R = 0.2;
  const sk = new THREE.SphereGeometry(R, 40, 30); sk.scale(1.0, 1.08, 0.96);
  const skull = mk(sk, M.skin, h); skull.castShadow = true;
  const sk2 = [];
  for (const z of [-1, 1]) sk2.push(new THREE.SphereGeometry(0.045, 14, 10).scale(0.6, 1, 0.5).translate(-0.01, -0.01, z * 0.19));
  sk2.push(new THREE.SphereGeometry(0.036, 16, 12).scale(1.15, 0.95, 1.05).translate(0.2, -0.025, 0));
  mk(merge(sk2), M.skin, h);
  // Øyne: blanke ovaler med høylys, bryn og et stort smil
  const eyes = [], hl = [], brows = [];
  for (const z of [-1, 1]) {
    eyes.push(new THREE.SphereGeometry(1, 16, 12).scale(0.016, 0.03, 0.022).translate(0.183, 0.035, z * 0.066));
    hl.push(new THREE.SphereGeometry(0.0075, 8, 6).translate(0.2, 0.048, z * 0.066 + 0.006));
    brows.push(tubeAlong([[0.178, 0.085, z * 0.03], [0.188, 0.095, z * 0.065], [0.178, 0.09, z * 0.1]], 0.009, 6));
  }
  mk(merge(eyes), M.eye, h, false); mk(merge(hl), M.white, h, false); mk(merge(brows), M.brow, h, false);
  const sm = new THREE.TorusGeometry(0.06, 0.012, 8, 24, Math.PI * 0.9); sm.rotateZ(Math.PI + Math.PI * 0.05); sm.rotateY(Math.PI / 2); sm.scale(1, 0.85, 1.1); sm.translate(0.178, -0.045, 0);
  mk(sm, M.mouth, h, false);
  const teeth = new THREE.SphereGeometry(1, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); teeth.scale(0.012, 0.028, 0.05); teeth.rotateZ(Math.PI); teeth.translate(0.186, -0.072, 0);
  mk(teeth, M.white, h, false);
  const ck = []; for (const z of [-1, 1]) ck.push(new THREE.SphereGeometry(1, 12, 8).scale(0.012, 0.022, 0.035).translate(0.172, -0.035, z * 0.12));
  mk(merge(ck), M.cheek, h, false);
  // Hår
  const hair = [], r = rng(K.hairStyle.length * 77 + 5);
  if (K.hairStyle === 'curly') {
    const cap = new THREE.SphereGeometry(R * 1.02, 30, 20, 0, Math.PI * 2, 0, Math.PI * 0.42); cap.scale(1, 1.1, 0.98); cap.translate(-0.012, 0.012, 0); hair.push(cap);
    for (let i = 0; i < 70; i++) { const th = r() * Math.PI * 2, ph = r() * 1.05; const v = new V3(Math.cos(th) * Math.sin(ph), Math.cos(ph), Math.sin(th) * Math.sin(ph)); if (v.x > 0.55 && v.y < 0.72) continue; const rr = 0.04 + r() * 0.022; hair.push(new THREE.IcosahedronGeometry(rr, 1).translate(v.x * R * 1.03 - 0.01, v.y * R * 1.12 + 0.03, v.z * R * 1.0)); }
  } else if (K.hairStyle === 'swept') {
    const cap = new THREE.SphereGeometry(R * 1.03, 30, 20, 0, Math.PI * 2, 0, Math.PI * 0.45); cap.scale(1, 1.08, 1.0); cap.translate(-0.015, 0.008, 0); hair.push(cap);
    // Sveis: feid opp og til siden
    for (let i = 0; i < 6; i++) { const t = i / 5, e = new THREE.SphereGeometry(1, 16, 12); e.scale(0.085, 0.05, 0.075); e.rotateX(0.5 - t * 0.4); e.rotateZ(0.35); e.translate(0.12 - t * 0.04, 0.175 + Math.sin(t * Math.PI) * 0.03, -0.1 + t * 0.2); hair.push(e); }
    for (const z of [-1, 1]) { const sb = new THREE.SphereGeometry(1, 12, 10); sb.scale(0.05, 0.08, 0.03); sb.translate(0.03, 0.02, z * 0.185); hair.push(sb); }
  } else {
    const cap = new THREE.SphereGeometry(R * 1.05, 30, 20, 0, Math.PI * 2, 0, Math.PI * 0.5); cap.scale(1.02, 1.1, 1.04); cap.translate(-0.02, 0.0, 0); hair.push(cap);
    // Lys lugg med sideskill som faller over pannen og ørene
    for (let i = 0; i < 7; i++) { const t = i / 6, e = new THREE.SphereGeometry(1, 16, 12); e.scale(0.07, 0.055, 0.06); e.rotateZ(-0.5); e.translate(0.15 - Math.abs(t - 0.3) * 0.05, 0.13 - t * 0.03, -0.12 + t * 0.25); hair.push(e); }
    for (const z of [-1, 1]) { const sd = new THREE.SphereGeometry(1, 14, 10); sd.scale(0.08, 0.1, 0.045); sd.translate(-0.02, 0.06, z * 0.19); hair.push(sd); }
  }
  const hm = mk(merge(hair), M.hair, h); hm.castShadow = true;
  if (K.beard) { const bd = new THREE.SphereGeometry(R * 1.005, 30, 16, -Math.PI * 0.42, Math.PI * 0.84, Math.PI * 0.6, Math.PI * 0.3); bd.rotateY(Math.PI / 2); bd.scale(1, 1.08, 0.96); mk(bd, M.beard, h, false); }
  if (K.glasses) {
    const G = K.glasses, gl = [];
    for (const z of [-1, 1]) {
      const ring = new THREE.TorusGeometry(G.r, G.t, 8, 28); ring.rotateY(Math.PI / 2); ring.translate(0.212, 0.035, z * 0.068); gl.push(ring);
      gl.push(tubeAlong([[0.21, 0.05, z * (0.068 + G.r)], [0.15, 0.055, z * 0.19], [0.0, 0.045, z * 0.2]], G.t * 0.8, 5));
    }
    gl.push(tubeAlong([[0.215, 0.045, -0.012], [0.222, 0.05, 0], [0.215, 0.045, 0.012]], G.t * 0.8, 5));
    mk(merge(gl), M.glass, h, false);
    const ln = []; for (const z of [-1, 1]) { const c = new THREE.CircleGeometry(G.r, 24); c.rotateY(Math.PI / 2); c.translate(0.21, 0.035, z * 0.068); ln.push(c); }
    const lm = mk(merge(ln), M.lens, h, false); lm.renderOrder = 2;
  }
  return h;
}
function buildFigure(pid, pose) {
  const K = CARI[pid], g = new THREE.Group(), J = {}; for (const k in pose) J[k] = v3(pose[k]);
  const M = {
    skin: std({ color: K.skin, roughness: 0.62 }), hair: std({ color: K.hair, roughness: 0.7 }), shirt: std({ color: K.shirt, roughness: 0.8 }),
    outer: K.outer ? std({ color: K.outer, roughness: 0.85 }) : null, pants: std({ color: K.pants, roughness: 0.85 }), shoes: std({ color: K.shoes, roughness: 0.5 }),
    eye: std({ color: '#191311', roughness: 0.25 }), white: std({ color: '#ffffff', roughness: 0.3 }), brow: std({ color: new THREE.Color(K.hair).multiplyScalar(0.6), roughness: 0.8 }),
    mouth: std({ color: '#7a2a22', roughness: 0.5 }), cheek: std({ color: new THREE.Color(K.skin).lerp(new THREE.Color('#ff6f6f'), 0.35), roughness: 0.7 }),
    glass: K.glasses ? std({ color: K.glasses.col, metalness: K.glasses.t < 0.01 ? 0.85 : 0.1, roughness: 0.3 }) : null,
    lens: new THREE.MeshPhysicalMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.15, roughness: 0.05, depthWrite: false }),
    beard: K.beard ? std({ color: K.beard, roughness: 0.95, transparent: true, opacity: 0.55 }) : null, button: std({ color: '#f1ede4', roughness: 0.4 })
  };
  const sl = K.slim, top = K.top, torsoM = top === 'polo' ? M.shirt : M.outer, sleeveM = top === 'blazer' ? M.outer : M.shirt;
  // Kraftig, rund overkropp
  const neck = J.chest.clone().add(new V3(0, 0.06, 0)), tL = J.pelvis.distanceTo(neck);
  const T = [[-0.08, 0.13, 0.2 * sl], [0.0, 0.135, 0.205 * sl], [0.3, 0.13, 0.2 * sl], [0.6, 0.135, 0.215 * sl], [0.82, 0.125, 0.215 * sl], [0.95, 0.1, 0.17 * sl], [1.02, 0.06, 0.08], [1.05, 0.002, 0.002]];
  const torso = new THREE.Mesh(loft(T.map(([y, rx, rz]) => [y * tL, rx, rz, 0]), 28), torsoM); torso.userData.L = tL; torso.castShadow = true; g.add(torso); aimSeg(torso, J.pelvis, neck);
  if (top === 'vest') { const inner = new THREE.Mesh(loft([[0.7, 0.11, 0.16 * sl], [1.0, 0.07, 0.09], [1.06, 0.06, 0.07]].map(([y, rx, rz]) => [y * tL, rx, rz, 0.02]), 20), M.shirt); inner.userData.L = tL; g.add(inner); aimSeg(inner, J.pelvis, neck);
    const zp = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.46, 0.012), M.button); zp.position.copy(J.pelvis).lerp(neck, 0.5).add(new V3(0.14, 0, 0)); g.add(zp); }
  if (top === 'polo') {
    const col = []; for (const z of [-1, 1]) { const c = new THREE.BoxGeometry(0.1, 0.02, 0.09); c.rotateX(z * 0.35); c.rotateZ(-0.3); c.translate(0.07, 0.02, z * 0.06); col.push(c); }
    const cg = new THREE.Mesh(merge(col), M.shirt); cg.position.copy(neck); g.add(cg);
    for (let i = 0; i < 2; i++) { const bt = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), M.button); bt.position.copy(neck).add(new V3(0.135, -0.08 - i * 0.05, 0)); g.add(bt); }
  }
  if (top === 'blazer') {
    const tn = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.09, 18), M.shirt); tn.position.copy(neck).add(new V3(0.005, 0.02, 0)); g.add(tn);
    const vee = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 3), M.shirt); vee.rotation.z = Math.PI; vee.scale.set(0.14, 1, 1.1); vee.position.copy(J.chest).add(new V3(0.13, -0.04, 0)); g.add(vee);
    for (const z of [-1, 1]) { const lp = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.26, 0.06), M.outer); lp.position.copy(J.chest).add(new V3(0.138, -0.05, z * 0.06)); lp.rotation.x = z * 0.35; g.add(lp); }
    const bt = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), std({ color: '#0d1220' })); bt.position.copy(J.pelvis).lerp(J.chest, 0.35).add(new V3(0.135, 0, 0)); g.add(bt);
  }
  // Armer (tykke, myke) med votteaktige hender
  const parts = { arms: [] }, aw = 0.058 * (sl > 0.95 ? 1 : 0.92);
  for (const sd of ['L', 'R']) {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(aw * 1.25, 14, 10), top === 'vest' ? M.shirt : torsoM); sh.position.copy(J['sh' + sd]); g.add(sh);
    const shortS = top === 'polo';
    const up = limb(J['sh' + sd], J['el' + sd], [[0, aw * 1.15], [1, aw]], shortS || top === 'vest' ? M.shirt : sleeveM, g, 1);
    const lo = limb(J['el' + sd], J['ha' + sd], [[0, aw * 0.95], [1, aw * 0.85]], shortS ? M.skin : sleeveM, g, 1);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(aw * 1.15, 14, 10), M.skin); hand.scale.set(1.1, 1, 0.85); hand.position.copy(J['ha' + sd]); g.add(hand);
    parts.arms.push({ sd, up, lo, cuff: null, hand });
  }
  // Bein og store sko
  const hip = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), M.pants); hip.scale.set(0.13, 0.1, 0.19 * sl); hip.position.copy(J.pelvis).add(new V3(0, -0.02, 0)); g.add(hip);
  for (const sd of ['L', 'R']) {
    limb(J['hip' + sd], J['kn' + sd], [[0, 0.085 * sl], [1, 0.07]], M.pants, g, 1); limb(J['kn' + sd], J['ft' + sd], [[0, 0.07], [1, 0.06]], M.pants, g, 1);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), M.pants); kn.position.copy(J['kn' + sd]); g.add(kn);
    const shoe = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), M.shoes); shoe.scale.set(0.15, 0.07, 0.085); shoe.position.copy(J['ft' + sd]).add(new V3(0.06, -0.01, 0)); shoe.castShadow = true; g.add(shoe);
  }
  limb(neck.clone().add(new V3(0, -0.03, 0)), J.head.clone().add(new V3(0, -0.05, 0)), [[0, 0.065], [1, 0.06]], M.skin, g, 1);
  const head = cariHead(K, M); head.position.copy(J.head).add(new V3(0.0, 0.11, 0)); g.add(head);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { g, head, parts, J, M };
}

// ================= Gårder: rød låve, våningshus med lys i vinduene, og kyr på beite =================
const FARM = {}, _fzp = new V3();
function boxUV(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); const su = ax > 0.5 ? d : w, sv = ay > 0.5 ? d : h; uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); }
  return g;
}
// Grunnmur: huset settes så ingen del henger i lufta, og muren går helt ned til det laveste punktet under huset.
// hAt(x, z) gir bakkehøyden under punktet (x, z) i husets eget koordinatsystem.
function seatOn(b, hAt, sink = 0.4) {
  const fp = b.userData.fp || [6, 5, 0, 0], [W, D, cx, cz] = [fp[0], fp[1], fp[2] || 0, fp[3] || 0], sc = b.scale.y || 1, n = 5;
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const h = hAt((cx + (i / n - 0.5) * (W + 0.5)) * sc, (cz + (j / n - 0.5) * (D + 0.5)) * sc); if (h < lo) lo = h; if (h > hi) hi = h; }
  const y = Math.max(lo + 0.06, hi - sink); b.position.y = y;
  b.userData.fh = y - lo;
  const M = FARM.m.stone;
  if (b.userData.piers) {
    for (const [px, pz] of b.userData.piers) { const d = (y - hAt(px * sc, pz * sc)) / sc + 0.6; if (d > 0.3) { const m = new THREE.Mesh(boxUV(0.44, d, 0.44), M); m.position.set(px, 0.04 - d / 2, pz); m.castShadow = m.receiveShadow = true; b.add(m); } }
  } else {
    const d = (y - lo) / sc + 0.7, m = new THREE.Mesh(boxUV(W + 0.3, d, D + 0.3), M); m.position.set(cx, 0.06 - d / 2, cz); m.castShadow = m.receiveShadow = true; b.add(m);
    // Trapp ned til bakken foran døra når muren blir høy
    const fr = hAt(cx * sc, (cz + D / 2 + 1.2) * sc), st = (y - fr) / sc;
    if (st > 0.55 && b.userData.door !== false) for (let k = 0, nS = Math.min(12, Math.ceil(st / 0.2)); k < nS; k++) { const ss = new THREE.Mesh(boxUV(1.4, 0.2, 0.34), M); ss.position.set(cx, -0.1 - k * 0.2, cz + D / 2 + 0.32 + k * 0.3); ss.castShadow = ss.receiveShadow = true; b.add(ss); }
  }
  return y;
}
// Plasserer et hus ved (s, u) langs veien, dreid ry i forhold til veien, med grunnmur ned til bakken
function seatTrack(b, s, u, ry, hy, sink) {
  trackPos(s, u, 0, b.position); b.rotation.y = -C.heading(s) + ry;
  const c = Math.cos(ry), sn = Math.sin(ry);
  const y = seatOn(b, (x, z) => hy(s + x * c + z * sn, u - x * sn + z * c), sink);
  if (window.__seats) window.__seats.push([C.track, s, u, b.userData.fh]);
  return y;
}
// Samme for hus som plasseres i verdenskoordinater (fjellbanen)
function seatWorld(b, gw, sink) {
  const th = b.rotation.y, c = Math.cos(th), sn = Math.sin(th), px = b.position.x, pz = b.position.z;
  return seatOn(b, (x, z) => gw(px + x * c + z * sn, pz - x * sn + z * c), sink);
}
function farmTex(w, h, draw) { const t = vtex(w, h, 5, draw, true); return t; }
function initFarm() {
  if (FARM.ready) return;
  const planks = (base, dark) => farmTex(128, 128, (x, W, H, r) => {
    x.fillStyle = base; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { const v = 0.88 + r() * 0.2; x.fillStyle = `rgba(${v > 1 ? 255 : 0},${v > 1 ? 255 : 0},${v > 1 ? 255 : 0},${Math.abs(v - 1) * 0.6})`; x.fillRect(i * 16, 0, 16, H); }
    for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.08})`; x.fillRect(r() * W, r() * H, 1 + r() * 2, 6 + r() * 30); }
    x.fillStyle = dark; for (let i = 0; i <= 8; i++) x.fillRect(i * 16 - 1, 0, 2, H);
  });
  const siding = (base) => farmTex(128, 128, (x, W, H, r) => {
    x.fillStyle = base; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(0, i * 16 + 13, W, 3); x.fillStyle = 'rgba(255,255,255,0.18)'; x.fillRect(0, i * 16, W, 2); }
    for (let i = 0; i < 200; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.05})`; x.fillRect(r() * W, r() * H, 8 + r() * 30, 1); }
  });
  const shingles = (base) => farmTex(128, 128, (x, W, H, r) => {
    x.fillStyle = base; x.fillRect(0, 0, W, H);
    for (let row = 0; row < 8; row++) for (let c = 0; c < 9; c++) { const off = row % 2 ? 8 : 0, l = 0.75 + r() * 0.4; x.fillStyle = `rgba(${l > 1 ? 255 : 0},${l > 1 ? 255 : 0},${l > 1 ? 255 : 0},${Math.abs(l - 1) * 0.7})`; x.fillRect(c * 16 - off, row * 16, 15, 14); x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(c * 16 - off, row * 16 + 14, 16, 2); }
  });
  const stone = farmTex(128, 64, (x, W, H, r) => { x.fillStyle = '#7d7a72'; x.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { const l = 100 + r() * 70; x.fillStyle = `rgb(${l},${l - 4},${l - 10})`; x.beginPath(); x.ellipse(r() * W, r() * H, 8 + r() * 10, 5 + r() * 6, 0, 0, 6.28); x.fill(); } });
  const repeat = (t, a, b) => { t.repeat.set(a, b); return t; };
  FARM.m = {
    barn: std({ map: repeat(planks('#a8362b', 'rgba(60,15,10,0.6)'), 0.5, 0.5), roughness: 0.85 }),
    white: std({ map: repeat(siding('#efeae0'), 0.5, 0.5), roughness: 0.8 }), yellow: std({ map: repeat(siding('#e7c46a'), 0.5, 0.5), roughness: 0.8 }),
    roof: std({ map: repeat(shingles('#4a4642'), 0.45, 0.45), roughness: 0.9 }), roofR: std({ map: repeat(shingles('#6b3a2c'), 0.45, 0.45), roughness: 0.9 }),
    trim: std({ color: '#f6f3ea', roughness: 0.6 }), stone: std({ map: repeat(stone, 0.4, 0.8), roughness: 0.95 }), door: std({ color: '#5b3a24', roughness: 0.7 }),
    win: std({ color: '#2a3440', roughness: 0.15, metalness: 0.2, emissive: '#ffb45a', emissiveIntensity: 0 })
  };
  FARM.barn = buildBarn(); FARM.house = { white: buildFarmhouse('white'), yellow: buildFarmhouse('yellow') }; FARM.cow = buildCow();
  FARM.ready = true;
}
function addWin(g, x, y, z, w, h, ry) {
  const f = new THREE.Group(); f.position.set(x, y, z); f.rotation.y = ry; g.add(f);
  f.add(new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.06), FARM.m.trim));
  const gl = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.07), FARM.m.win); f.add(gl);
  f.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.09), FARM.m.trim)); f.add(new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.09), FARM.m.trim));
  const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, 0.06, 0.16), FARM.m.trim); sill.position.set(0, -h / 2 - 0.09, 0.04); f.add(sill);
}
function buildBarn() {
  const g = new THREE.Group(), W = 7.5, D = 9, H = 3.6, M = FARM.m;
  const base = new THREE.Mesh(boxUV(W + 0.3, 0.6, D + 0.3), M.stone); base.position.y = 0.3; g.add(base);
  const walls = new THREE.Mesh(boxUV(W, H, D), M.barn); walls.position.y = 0.6 + H / 2; g.add(walls);
  const prof = [[-W / 2 - 0.35, 0], [-W / 2 + 0.35, 2.0], [0, 3.7], [W / 2 - 0.35, 2.0], [W / 2 + 0.35, 0]];
  const sh = new THREE.Shape(); sh.moveTo(prof[0][0], prof[0][1]); prof.slice(1).forEach(p => sh.lineTo(p[0], p[1])); sh.lineTo(W / 2 + 0.35, -0.15); sh.lineTo(-W / 2 - 0.35, -0.15); sh.closePath();
  const roof = new THREE.ExtrudeGeometry(sh, { depth: D + 0.7, bevelEnabled: false }); roof.translate(0, 0.6 + H, -D / 2 - 0.35);
  g.add(new THREE.Mesh(roof, M.roof));
  const gable = new THREE.Shape(); gable.moveTo(-W / 2, 0); gable.lineTo(-W / 2 + 0.3, 1.85); gable.lineTo(0, 3.45); gable.lineTo(W / 2 - 0.3, 1.85); gable.lineTo(W / 2, 0); gable.closePath();
  for (const z of [D / 2 + 0.01, -D / 2 - 0.06]) { const gg = new THREE.ExtrudeGeometry(gable, { depth: 0.05, bevelEnabled: false }); gg.translate(0, 0.6 + H, z); g.add(new THREE.Mesh(gg, M.barn)); }
  // Stor port med kryss og hvite lister
  const door = new THREE.Group(); door.position.set(0, 0.6, D / 2 + 0.04); g.add(door);
  door.add(new THREE.Mesh(at(new THREE.BoxGeometry(3.2, 2.9, 0.06), 0, 1.45), M.barn));
  for (const [w, h, x, y] of [[3.4, 0.16, 0, 2.95], [0.16, 2.95, -1.68, 1.47], [0.16, 2.95, 1.68, 1.47], [0.14, 2.9, 0, 1.45]]) door.add(new THREE.Mesh(at(new THREE.BoxGeometry(w, h, 0.09), x, y), M.trim));
  for (const sx of [-1, 1]) for (const d of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.12, 0.08), M.trim); b.position.set(sx * 0.8, 1.45, 0.02); b.rotation.z = d * 1.06; door.add(b); }
  addWin(g, 0, 0.6 + H + 1.6, D / 2 + 0.07, 0.8, 0.8, 0);
  for (const z of [-2.5, 0, 2.5]) for (const sx of [-1, 1]) addWin(g, sx * (W / 2 + 0.03), 2.5, z, 0.7, 0.55, sx * Math.PI / 2);
  for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) { const c = new THREE.Mesh(at(new THREE.BoxGeometry(0.16, H, 0.16), x, 0.6 + H / 2, z), M.trim); g.add(c); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.fp = [W, D];
  return g;
}
function buildFarmhouse(col) {
  const g = new THREE.Group(), W = 6.4, D = 5.2, H = 4.6, M = FARM.m;
  const base = new THREE.Mesh(boxUV(W + 0.25, 0.55, D + 0.25), M.stone); base.position.y = 0.27; g.add(base);
  const walls = new THREE.Mesh(boxUV(W, H, D), M[col]); walls.position.y = 0.55 + H / 2; g.add(walls);
  const sh = new THREE.Shape(); sh.moveTo(-W / 2 - 0.45, -0.1); sh.lineTo(0, 2.5); sh.lineTo(W / 2 + 0.45, -0.1); sh.lineTo(W / 2 + 0.45, -0.3); sh.lineTo(0, 2.3); sh.lineTo(-W / 2 - 0.45, -0.3); sh.closePath();
  const roof = new THREE.ExtrudeGeometry(sh, { depth: D + 0.8, bevelEnabled: false }); roof.translate(0, 0.55 + H, -D / 2 - 0.4); g.add(new THREE.Mesh(roof, M.roofR));
  const gable = new THREE.Shape(); gable.moveTo(-W / 2, 0); gable.lineTo(0, 2.25); gable.lineTo(W / 2, 0); gable.closePath();
  for (const z of [D / 2 + 0.005, -D / 2 - 0.055]) { const gg = new THREE.ExtrudeGeometry(gable, { depth: 0.05, bevelEnabled: false }); gg.translate(0, 0.55 + H, z); g.add(new THREE.Mesh(gg, M[col])); }
  for (const x of [-1.9, -0.65, 0.65, 1.9]) for (const y of [1.65, 3.75]) { if (y < 2 && Math.abs(x) < 1) continue; addWin(g, x, 0.55 + y, D / 2 + 0.04, 0.68, 0.95, 0); addWin(g, x, 0.55 + y, -D / 2 - 0.04, 0.68, 0.95, Math.PI); }
  addWin(g, 0, 0.55 + H + 1.0, D / 2 + 0.06, 0.6, 0.6, 0);
  const door = new THREE.Mesh(at(new THREE.BoxGeometry(1.0, 2.0, 0.08), 0, 1.55, D / 2 + 0.05), M.door); g.add(door);
  for (let i = 0; i < 3; i++) g.add(new THREE.Mesh(at(boxUV(1.6, 0.18, 0.4), 0, 0.09 + i * 0.18, D / 2 + 0.85 - i * 0.32), M.stone));
  const porch = new THREE.Mesh(at(new THREE.BoxGeometry(1.9, 0.08, 1.2), 0, 2.85, D / 2 + 0.6), M.trim); g.add(porch);
  for (const x of [-0.85, 0.85]) g.add(new THREE.Mesh(at(new THREE.CylinderGeometry(0.06, 0.06, 2.3, 8), x, 1.7, D / 2 + 1.1), M.trim));
  const lamp = new THREE.Mesh(at(new THREE.SphereGeometry(0.1, 10, 8), 0.7, 2.6, D / 2 + 0.12), M.win); g.add(lamp);
  const ch = new THREE.Mesh(at(boxUV(0.6, 1.8, 0.6), 1.4, 0.55 + H + 1.6, -0.8), M.stone); g.add(ch);
  for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) g.add(new THREE.Mesh(at(new THREE.BoxGeometry(0.15, H, 0.15), x, 0.55 + H / 2, z), M.trim));
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.fp = [W, D + 0.9, 0, 0.45];
  return g;
}
function buildCow() {
  const r = rng(77), Wc = '#f4f1ea', Bc = '#25221f', Pc = '#e7a59b', Dc = '#3a332c', body = [], head = [], tail = [];
  const add = (arr, g, c) => arr.push(vcol(g, c));
  add(body, new THREE.SphereGeometry(1, 20, 14).scale(0.85, 0.46, 0.42).translate(0, 1.05, 0), Wc);
  for (let i = 0; i < 9; i++) { const a = r() * 6.28, b = (r() - 0.5) * 2.2, s = 0.18 + r() * 0.16; const p = new THREE.SphereGeometry(1, 12, 8); p.scale(s * 1.4, s, s * 0.6); const x = Math.cos(a) * 0.7, y = 1.05 + Math.sin(b) * 0.36, z = Math.sin(a) * 0.38 * Math.sign(Math.sin(a) || 1); p.translate(x * 0.95, y, (Math.abs(z) < 0.2 ? Math.sign(z || 1) * 0.36 : z)); add(body, p, Bc); }
  for (const [x, z] of [[0.55, 0.22], [0.55, -0.22], [-0.55, 0.22], [-0.55, -0.22]]) { add(body, new THREE.CylinderGeometry(0.075, 0.065, 0.75, 8).translate(x, 0.4, z), Wc); add(body, new THREE.CylinderGeometry(0.075, 0.08, 0.1, 8).translate(x, 0.04, z), Dc); }
  add(body, new THREE.SphereGeometry(0.14, 10, 8).translate(-0.35, 0.65, 0), Pc);
  // Hode og nakke bygges rundt skulderleddet (0.55, 1.2)
  const hx = 0.55, hy = 1.2;
  add(head, new THREE.SphereGeometry(1, 14, 10).scale(0.34, 0.26, 0.24).translate(0.75 - hx, 1.22 - hy, 0), Wc);
  add(head, new THREE.SphereGeometry(1, 16, 12).scale(0.3, 0.22, 0.2).rotateZ(-0.5).translate(1.02 - hx, 1.16 - hy, 0), Bc);
  add(head, new THREE.SphereGeometry(1, 12, 10).scale(0.14, 0.12, 0.16).translate(1.2 - hx, 1.0 - hy, 0), Pc);
  for (const z of [-1, 1]) { add(head, new THREE.SphereGeometry(1, 8, 6).scale(0.1, 0.04, 0.07).translate(0.96 - hx, 1.3 - hy, z * 0.2), Bc); add(head, new THREE.ConeGeometry(0.035, 0.14, 6).rotateX(-z * 0.9).translate(0.98 - hx, 1.38 - hy, z * 0.12), Dc); add(head, new THREE.SphereGeometry(0.022, 8, 6).translate(1.08 - hx, 1.21 - hy, z * 0.15), '#0d0c0b'); }
  add(tail, new THREE.CylinderGeometry(0.02, 0.02, 0.6, 5).translate(0, -0.3, 0), Dc); add(tail, new THREE.SphereGeometry(0.05, 8, 6).scale(1, 1.6, 1).translate(0, -0.6, 0), Dc);
  const m = std({ vertexColors: true, roughness: 0.85 });
  return { body: merge(body), head: merge(head), tail: merge(tail), m, hx, hy };
}
function cowInstance(Cw) {
  const g = new THREE.Group(), b = new THREE.Mesh(Cw.body, Cw.m); b.castShadow = true; b.receiveShadow = true; g.add(b);
  const head = new THREE.Group(); head.position.set(Cw.hx, Cw.hy, 0); g.add(head); const hm = new THREE.Mesh(Cw.head, Cw.m); hm.castShadow = true; head.add(hm);
  const tail = new THREE.Group(); tail.position.set(-0.86, 1.18, 0); tail.rotation.z = -0.25; g.add(tail); tail.add(new THREE.Mesh(Cw.tail, Cw.m));
  return { g, head, tail };
}
// Plasserer en gård i en bit av Grønne enger. Returnerer områder der det ikke skal stå trær.
function placeFarm(ctx) {
  const { s0, r, hy, grp, disp, ci } = ctx, zones = [];
  if (ci < 2) return zones;
  initFarm();
  const P = new V3();
  if (r() < 0.24) {
    const side = r() < 0.5 ? -1 : 1, s = s0 + 8 + r() * 14, u = side * (15.5 + r() * 6);
    const flat = Math.abs(hy(s, u + 3) - hy(s, u - 3)) + Math.abs(hy(s + 3, u) - hy(s - 3, u));
    if (flat < 4.5) {
      const barn = r() < 0.55, b = (barn ? FARM.barn : FARM.house[r() < 0.6 ? 'white' : 'yellow']).clone();
      seatTrack(b, s, u, (side > 0 ? Math.PI : 0) + (r() - 0.5) * 0.25, hy); grp.add(b);
      zones.push({ x: b.position.x, z: b.position.z, r: barn ? 8 : 6.5 });
    }
  } else if (r() < 0.1) placeRareHouse(ctx, zones, ['cabin', 'stabbur', 'cottage', 'cabin']);
  if (r() < 0.3) {
    const side = r() < 0.5 ? -1 : 1, s = s0 + 4 + r() * 22, items = [];
    for (let k = 0; k < 2 + ((r() * 3) | 0); k++) {
      const ss = s + (r() - 0.5) * 9, uu = side * (9.5 + r() * 8), y = hy(ss, uu); trackPos(ss, uu, y, P);
      items.push({ x: P.x, y: P.y - 0.02, z: P.z, s: 0.9 + r() * 0.15, ry: r() * 6.28 }); zones.push({ x: P.x, z: P.z, r: 2 });
    }
    const cows = grp.userData.cows || (grp.userData.cows = []);
    for (const it of items) { const c = cowInstance(FARM.cow); c.g.position.set(it.x, it.y, it.z); c.g.rotation.y = it.ry; c.g.scale.setScalar(it.s); grp.add(c.g); cows.push({ head: c.head, tail: c.tail, up: r() < 0.4, t: r() * 5, hp: -0.5, ph: r() * 6 }); }
  }
  return zones;
}
// ================= Sjeldne hus: tømmerhytte med torvtak, stabbur og rødt småbruk =================
function initHouses() {
  if (FARM.cabin) return;
  initFarm();
  const logs = farmTex(128, 128, (x, W, H, r) => {
    x.fillStyle = '#6b4a2e'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { const y = i * 16, g = x.createLinearGradient(0, y, 0, y + 16); g.addColorStop(0, '#4a311e'); g.addColorStop(0.18, '#8a6340'); g.addColorStop(0.55, '#7a5535'); g.addColorStop(0.9, '#5a3d25'); g.addColorStop(1, '#2c1d12'); x.fillStyle = g; x.fillRect(0, y, W, 16); }
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.12})`; x.fillRect(r() * W, r() * H, 6 + r() * 26, 1); }
  });
  const turf = farmTex(128, 128, (x, W, H, r) => {
    x.fillStyle = '#5d7d32'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 1400; i++) { const l = 30 + r() * 30; x.strokeStyle = `hsl(${78 + r() * 30},${45 + r() * 20}%,${l}%)`; x.lineWidth = 1; const px = r() * W, py = r() * H; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 3, py - 3 - r() * 5); x.stroke(); }
    for (let i = 0; i < 30; i++) { x.fillStyle = ['#f4e36a', '#ffffff', '#c98bd8'][(r() * 3) | 0]; x.beginPath(); x.arc(r() * W, r() * H, 1.2, 0, 6.28); x.fill(); }
  });
  const brown = farmTex(128, 128, (x, W, H, r) => {
    x.fillStyle = '#5a3422'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { const v = 0.85 + r() * 0.3; x.fillStyle = `rgba(${v > 1 ? 255 : 0},${v > 1 ? 255 : 0},${v > 1 ? 255 : 0},${Math.abs(v - 1) * 0.5})`; x.fillRect(i * 16, 0, 16, H); }
    x.fillStyle = 'rgba(20,10,5,0.6)'; for (let i = 0; i <= 8; i++) x.fillRect(i * 16 - 1, 0, 2, H);
  });
  const rp = (t, a, b) => { t.repeat.set(a, b); return t; };
  Object.assign(FARM.m, { logs: std({ map: rp(logs, 0.45, 0.9), roughness: 0.9 }), turf: std({ map: rp(turf, 0.5, 0.5), roughness: 1 }), brown: std({ map: rp(brown, 0.5, 0.5), roughness: 0.85 }), dark: std({ color: '#3b2a1d', roughness: 0.85 }) });
  FARM.cabin = buildCabin(); FARM.stabbur = buildStabbur(); FARM.cottage = buildCottage();
  for (const k of ['cabin', 'stabbur', 'cottage']) FARM[k].userData.house = k;
}
function gableRoof(W, D, rise, over, thick, mats) {
  const sh = new THREE.Shape(); sh.moveTo(-W / 2 - over, -0.05); sh.lineTo(0, rise); sh.lineTo(W / 2 + over, -0.05); sh.lineTo(W / 2 + over, -0.05 - thick); sh.lineTo(0, rise - thick); sh.lineTo(-W / 2 - over, -0.05 - thick); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: D + over * 2, bevelEnabled: false }); g.translate(0, 0, -D / 2 - over);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i));
  return new THREE.Mesh(g, mats);
}
function buildCabin() {
  const g = new THREE.Group(), M = FARM.m, W = 5.4, D = 4.2, H = 2.5;
  g.add(new THREE.Mesh(at(boxUV(W + 0.2, 0.4, D + 0.2), 0, 0.2), M.stone));
  const walls = new THREE.Mesh(boxUV(W, H, D), M.logs); walls.position.y = 0.4 + H / 2; g.add(walls);
  // Laftede hjørner: stokkender som stikker ut
  const ends = [];
  for (let i = 0; i < 9; i++) for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const y = 0.4 + 0.14 + i * 0.28; ends.push(at(new THREE.CylinderGeometry(0.13, 0.13, 0.5, 10).rotateZ(Math.PI / 2), sx * (W / 2 + 0.05), y, sz * (D / 2 + 0.08))); ends.push(at(new THREE.CylinderGeometry(0.13, 0.13, 0.5, 10).rotateX(Math.PI / 2), sx * (W / 2 + 0.08), y + 0.14, sz * (D / 2 + 0.05))); }
  g.add(new THREE.Mesh(merge(ends), M.logs));
  const gable = new THREE.Shape(); gable.moveTo(-W / 2, 0); gable.lineTo(0, 1.25); gable.lineTo(W / 2, 0); gable.closePath();
  for (const z of [D / 2, -D / 2 - 0.08]) { const gg = new THREE.ExtrudeGeometry(gable, { depth: 0.08, bevelEnabled: false }); gg.translate(0, 0.4 + H, z); g.add(new THREE.Mesh(gg, M.logs)); }
  const roof = gableRoof(W, D, 1.35, 0.45, 0.32, [M.dark, M.turf]); roof.position.y = 0.4 + H; g.add(roof);
  // Gresstuster og noen små bjørkekvister på taket
  const tufts = [], rr = rng(31);
  for (let i = 0; i < 46; i++) { const side = rr() < 0.5 ? -1 : 1, t = rr(), x = side * t * (W / 2 + 0.35), y = 0.4 + H + 1.35 * (1 - t) - 0.02 + 0.02, z = (rr() - 0.5) * (D + 0.7); const c = new THREE.ConeGeometry(0.07 + rr() * 0.06, 0.25 + rr() * 0.25, 5); c.rotateZ(-side * 0.42); c.translate(x, y + 0.1, z); tufts.push(c); }
  g.add(new THREE.Mesh(merge(tufts), std({ color: '#5f8a33', roughness: 1 })));
  addWin(g, -1.3, 1.85, D / 2 + 0.05, 0.75, 0.75, 0); addWin(g, 1.35, 1.85, D / 2 + 0.05, 0.75, 0.75, 0); addWin(g, W / 2 + 0.05, 1.85, 0, 0.7, 0.7, Math.PI / 2); addWin(g, 0, 0.4 + H + 0.55, D / 2 + 0.09, 0.45, 0.45, 0);
  g.add(new THREE.Mesh(at(new THREE.BoxGeometry(0.85, 1.75, 0.08), 0.05, 1.27, D / 2 + 0.05), M.door));
  g.add(new THREE.Mesh(at(boxUV(0.6, 1.4, 0.6), -1.5, 0.4 + H + 1.0, -0.6), M.stone));
  g.add(new THREE.Mesh(at(boxUV(1.4, 0.2, 0.8), 0.05, 0.1, D / 2 + 0.55), M.stone));
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.fp = [W, D + 0.6, 0, 0.3];
  return g;
}
function buildStabbur() {
  const g = new THREE.Group(), M = FARM.m;
  for (const x of [-1.2, 0, 1.2]) for (const z of [-1.2, 1.2]) { g.add(new THREE.Mesh(at(boxUV(0.4, 0.5, 0.4), x, 0.25, z), M.stone)); g.add(new THREE.Mesh(at(new THREE.CylinderGeometry(0.13, 0.16, 0.7, 8), x, 0.85, z), M.logs)); g.add(new THREE.Mesh(at(new THREE.BoxGeometry(0.5, 0.08, 0.5), x, 1.22, z), M.stone)); }
  const low = new THREE.Mesh(boxUV(3.2, 1.9, 3.0), M.logs); low.position.y = 1.26 + 0.95; g.add(low);
  const up = new THREE.Mesh(boxUV(4.0, 1.25, 3.8), M.brown); up.position.y = 1.26 + 1.9 + 0.62; g.add(up);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(new THREE.Mesh(at(new THREE.BoxGeometry(0.12, 1.3, 0.12), sx * 2.0, 1.26 + 1.9 + 0.62, sz * 1.9), M.dark));
  const roof = gableRoof(4.0, 3.8, 1.9, 0.35, 0.16, [M.dark, M.roofR]); roof.position.y = 1.26 + 1.9 + 1.25; g.add(roof);
  const gable = new THREE.Shape(); gable.moveTo(-2.0, 0); gable.lineTo(0, 1.8); gable.lineTo(2.0, 0); gable.closePath();
  for (const z of [1.9, -1.98]) { const gg = new THREE.ExtrudeGeometry(gable, { depth: 0.08, bevelEnabled: false }); gg.translate(0, 1.26 + 1.9 + 1.25, z); g.add(new THREE.Mesh(gg, M.brown)); }
  g.add(new THREE.Mesh(at(new THREE.BoxGeometry(0.9, 1.6, 0.08), 0, 1.26 + 0.85, 1.52), M.door));
  for (let i = 0; i < 4; i++) g.add(new THREE.Mesh(at(new THREE.BoxGeometry(1.0, 0.08, 0.28), 0, 0.25 + i * 0.25, 2.55 - i * 0.22), M.logs));
  addWin(g, 1.2, 1.26 + 1.9 + 0.62, 1.93, 0.4, 0.35, 0);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.fp = [2.8, 2.8]; g.userData.piers = [[-1.2, -1.2], [0, -1.2], [1.2, -1.2], [-1.2, 1.2], [0, 1.2], [1.2, 1.2]];
  return g;
}
function buildCottage() {
  const g = new THREE.Group(), M = FARM.m, W = 6.0, D = 4.4, H = 2.9;
  g.add(new THREE.Mesh(at(boxUV(W + 0.25, 0.5, D + 0.25), 0, 0.25), M.stone));
  const walls = new THREE.Mesh(boxUV(W, H, D), M.barn); walls.position.y = 0.5 + H / 2; g.add(walls);
  for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) g.add(new THREE.Mesh(at(new THREE.BoxGeometry(0.16, H, 0.16), x, 0.5 + H / 2, z), M.trim));
  const roof = gableRoof(W, D, 2.0, 0.4, 0.2, [M.trim, M.roof]); roof.position.y = 0.5 + H; g.add(roof);
  const gable = new THREE.Shape(); gable.moveTo(-W / 2, 0); gable.lineTo(0, 1.9); gable.lineTo(W / 2, 0); gable.closePath();
  for (const z of [D / 2, -D / 2 - 0.06]) { const gg = new THREE.ExtrudeGeometry(gable, { depth: 0.06, bevelEnabled: false }); gg.translate(0, 0.5 + H, z); g.add(new THREE.Mesh(gg, M.barn)); }
  for (const x of [-1.8, 1.8]) { addWin(g, x, 2.0, D / 2 + 0.04, 0.8, 1.0, 0); addWin(g, x, 2.0, -D / 2 - 0.04, 0.8, 1.0, Math.PI); }
  addWin(g, 0, 0.5 + H + 0.8, D / 2 + 0.08, 0.55, 0.55, 0); addWin(g, -W / 2 - 0.04, 2.0, 0, 0.8, 1.0, -Math.PI / 2);
  g.add(new THREE.Mesh(at(new THREE.BoxGeometry(0.95, 1.95, 0.08), 0, 1.47, D / 2 + 0.05), M.door));
  g.add(new THREE.Mesh(at(new THREE.BoxGeometry(1.6, 0.07, 1.0), 0, 2.65, D / 2 + 0.5), M.trim));
  for (let i = 0; i < 2; i++) g.add(new THREE.Mesh(at(boxUV(1.5, 0.2, 0.4), 0, 0.1 + i * 0.2, D / 2 + 0.75 - i * 0.3), M.stone));
  g.add(new THREE.Mesh(at(boxUV(0.55, 1.5, 0.55), 1.6, 0.5 + H + 1.3, 0.4), M.stone));
  // Liten hvit stakittgjerde-bit og flaggstang
  const pick = []; for (let i = 0; i < 9; i++) pick.push(at(new THREE.BoxGeometry(0.07, 0.75, 0.03), -2.6 + i * 0.32, 0.38, D / 2 + 2.2)); pick.push(at(new THREE.BoxGeometry(2.7, 0.06, 0.04), -1.32, 0.5, D / 2 + 2.18));
  g.add(new THREE.Mesh(merge(pick), M.trim));
  g.add(new THREE.Mesh(at(new THREE.CylinderGeometry(0.04, 0.05, 6.5, 8), 3.6, 3.25, D / 2 + 1.5), M.trim));
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.fp = [W, D + 0.5, 0, 0.25];
  return g;
}
// Et sjeldent hus i en bit (kalles når gården ikke har satt et hus der)
function placeRareHouse(ctx, zones, kinds) {
  const { s0, r, hy, grp } = ctx;
  initHouses();
  for (let tries = 0; tries < 4; tries++) {
    const side = r() < 0.5 ? -1 : 1, s = s0 + 6 + r() * 18, u = side * (14 + r() * 9);
    const flat = Math.abs(hy(s, u + 3) - hy(s, u - 3)) + Math.abs(hy(s + 3, u) - hy(s - 3, u));
    if (flat > 3.6) continue;
    const kind = kinds[(r() * kinds.length) | 0], b = FARM[kind].clone();
    seatTrack(b, s, u, (side > 0 ? Math.PI : 0) + (r() - 0.5) * 0.5, hy); grp.add(b);
    zones.push({ x: b.position.x, z: b.position.z, r: kind === 'stabbur' ? 7.5 : 9.5 });
    return true;
  }
  return false;
}
// ================= Ny himmel: atmosfære, drivende skyer, stjerner og skyskygger på bakken =================
const CLOUD_Y = 760, CSC = 900;
const CSV = { x: 0, y: 0, z: 0, w: 0.45 };          // x: skyggestyrke, y/z: vindforskyvning, w: skydekke
const CSUN = { x: 0, y: 1, z: 0 };
const CLOUD_GLSL = `
float cH12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float cVN(vec2 p){ vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(cH12(i), cH12(i + vec2(1.0, 0.0)), u.x), mix(cH12(i + vec2(0.0, 1.0)), cH12(i + vec2(1.0, 1.0)), u.x), u.y); }
float cFBM(vec2 p, int n){ float a = 0.5, s = 0.0; for (int i = 0; i < 6; i++) { if (i >= n) break; s += a * cVN(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 1.7; a *= 0.5; } return s; }
float cDen(vec2 p, int n, float cov){
  vec2 q = p + 0.5 * vec2(cVN(p * 0.6 + 3.1), cVN(p * 0.6 + 7.7)) - 0.25;
  float f = cFBM(q * 2.2, n) + 0.5 * (exp2(-float(n)) - 0.015625);
  float e0 = 0.79 - 0.5 * cov;
  return smoothstep(e0, e0 + 0.15, f);
}
`;
// --- Skyskygger: legges inn i alle belyste materialer (bare direkte sollys dempes) ---
{
  const CH_ = THREE.ShaderChunk;
  CH_.common = CH_.common + '\nvarying vec3 vCSW;\n';
  CH_.worldpos_vertex = `
vec4 worldPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
  worldPosition = batchingMatrix * worldPosition;
#endif
#ifdef USE_INSTANCING
  worldPosition = instanceMatrix * worldPosition;
#endif
worldPosition = modelMatrix * worldPosition;
vCSW = worldPosition.xyz;
`;
  CH_.lights_pars_begin = CH_.lights_pars_begin + `
uniform vec4 uCS; uniform vec3 uCSun;
${CLOUD_GLSL}
float cloudShade(){
  if (uCS.x <= 0.0) return 1.0;
  float k = (max(${CLOUD_Y.toFixed(1)}, cameraPosition.y + 650.0) - vCSW.y) / max(uCSun.y, 0.2);
  vec2 p = (vCSW.xz + uCSun.xz * k) / ${CSC.toFixed(1)} + uCS.yz;
  return 1.0 - uCS.x * smoothstep(0.04, 0.62, cDen(p, 3, uCS.w));
}
`;
  const lf = CH_.lights_fragment_begin, i0 = lf.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), key = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  const i1 = lf.indexOf(key, i0);
  if (i0 >= 0 && i1 > i0) CH_.lights_fragment_begin = lf.slice(0, i1) + 'directLight.color *= cloudShade();\n\t\t' + lf.slice(i1);
  for (const k of ['standard', 'physical', 'lambert', 'phong', 'toon']) { const L = THREE.ShaderLib[k]; if (L) { L.uniforms.uCS = { value: CSV }; L.uniforms.uCSun = { value: CSUN }; } }
}
// --- Himmelshader ---
skyU.uCS = { value: CSV }; skyU.uSkyP = { value: new THREE.Vector4(1, 0, 0, 0) }; skyU.uFog = { value: scene.fog.color };
skyMat.defines = { OCT: 5 };
skyMat.vertexShader = `varying vec3 vDir; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vDir = wp.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * wp; gl_Position.z = gl_Position.w; }`;
skyMat.fragmentShader = `uniform vec3 uZen, uHor, uSunDir, uSunCol, uMoonDir, uFog; uniform float uNight, uSunVis; uniform vec4 uCS, uSkyP; varying vec3 vDir;
${CLOUD_GLSL}
float h13(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vn3(vec3 p){ vec3 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h13(i), h13(i + vec3(1, 0, 0)), u.x), mix(h13(i + vec3(0, 1, 0)), h13(i + vec3(1, 1, 0)), u.x), u.y),
             mix(mix(h13(i + vec3(0, 0, 1)), h13(i + vec3(1, 0, 1)), u.x), mix(h13(i + vec3(0, 1, 1)), h13(i + vec3(1, 1, 1)), u.x), u.y), u.z); }
float fbm3(vec3 p, int n){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { if (i >= n) break; s += a * vn3(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vDir); float h = d.y, hh = max(h, 0.0);
  vec3 col = mix(uHor, uZen, pow(hh, 0.38));
  col = mix(col, uFog, exp(-hh * 30.0) * 0.6);
  float mu = dot(d, uSunDir), sd = max(mu, 0.0);
  col += uSunCol * (pow(sd, 6.0) * 0.12 + pow(sd, 32.0) * 0.28) * uSunVis;
  if (uNight > 0.01) {
    vec3 sp = d * 280.0, c = floor(sp); float hs = h13(c);
    if (hs > 0.9965) { vec3 o = vec3(h13(c + 1.3), h13(c + 7.1), h13(c + 3.7)) * 0.6 + 0.2; float st = smoothstep(0.32, 0.0, length(fract(sp) - o)) * (0.65 + 0.35 * sin(uSkyP.z * 2.5 + hs * 900.0)); col += vec3(0.9, 0.95, 1.0) * st * uNight * 1.7 * smoothstep(0.0, 0.12, h); }
  }
  float md = max(dot(d, uMoonDir), 0.0);
  col += vec3(0.82, 0.88, 1.0) * (smoothstep(0.9994, 0.99965, md) * 2.2 + pow(md, 60.0) * 0.12) * uNight;
  vec3 amb = mix(uZen, uHor, 0.6) * 0.9 + 0.035, sunL = uSunCol * uSunVis;
  float lowSun = 1.0 - smoothstep(0.05, 0.5, uSunDir.y);
  if (h > 0.0) {
    // Tynne fjærskyer høyt oppe
    float t2 = (2600.0 - cameraPosition.y) / max(h, 0.015);
    vec2 p2 = (cameraPosition.xz + d.xz * t2) / 3000.0 + uCS.yz * 0.5;
    float ci = cFBM(vec2(p2.x * 1.5 + p2.y * 0.6, (p2.y - p2.x * 0.3) * 6.0), 4);
    float ca = smoothstep(0.52, 0.8, ci) * 0.45 * (1.0 - uSkyP.y) * smoothstep(0.02, 0.25, h) * (1.0 - uCS.w * 0.6);
    col = mix(col, amb * 0.75 + sunL * (0.75 + lowSun * 0.4) + vec3(0.03) * uNight, ca);
  }
  col += uSunCol * (smoothstep(0.99955, 0.9998, sd) * 18.0 + pow(sd, 260.0) * 1.2) * uSunVis;
  if (h > 0.0) {
    // Bomullsskyer: tetthet, lys fra sola og sølvkant i motlys
    float t = (max(${CLOUD_Y.toFixed(1)}, cameraPosition.y + 650.0) - cameraPosition.y) / max(h, 0.012);
    vec2 p = (cameraPosition.xz + d.xz * t) / ${CSC.toFixed(1)} + uCS.yz;
    float den = cDen(p, OCT, uCS.w);
    if (den > 0.002) {
      vec2 sv = normalize(uSunDir.xz + vec2(1e-4)) * 0.035;
      float l1 = cDen(p + sv, OCT - 2, uCS.w), l2 = cDen(p + sv * 2.6, OCT - 2, uCS.w);
      float tr = exp(-(l1 * 1.1 + l2 * 0.8) * 1.4);
      float L = mix(1.0 - den * 0.55, tr, 0.35 + lowSun * 0.5);
      float ph = 0.05 / pow(1.36 - 1.2 * mu, 1.5);
      vec3 cc = amb * (0.7 - den * 0.32) + sunL * (L * 1.0 + ph * (1.0 - den) * 0.7);
      cc += vec3(0.09, 0.11, 0.17) * uNight * (0.75 - den * 0.3);
      cc = mix(cc, amb * 0.55 + sunL * 0.22, uSkyP.y * 0.6);
      float a = smoothstep(0.0, 0.3, den) * smoothstep(0.03, 0.16, h);
      float far = 1.0 - exp(-t * 0.00007);
      cc = mix(cc, mix(uHor, uFog, 0.5), far * 0.9);
      a *= 1.0 - far * 0.35;
      col = mix(col, cc, a);
    }
  }
  if (h > -0.03 && h < 0.42) {
    // Skybanker med tårn langs horisonten (sett fra siden)
    vec2 cxz = normalize(d.xz + vec2(1e-5)); float el = asin(clamp(h, -1.0, 1.0)), dr = uSkyP.z * 0.0035;
    vec2 rz = vec2(cos(dr) * cxz.x - sin(dr) * cxz.y, sin(dr) * cxz.x + cos(dr) * cxz.y);
    float topH = (0.05 + 0.2 * smoothstep(0.3, 0.75, vn3(vec3(rz * 3.0, 3.0)))) * (0.6 + uCS.w * 0.8);
    float n = fbm3(vec3(rz * 11.0, el * 22.0), OCT - 1);
    float rel = el / topH, sh = n - smoothstep(0.0, 1.0, rel) * 0.55 + (uCS.w - 0.45) * 0.35;
    float hd = smoothstep(0.3, 0.37, sh) * smoothstep(-0.012, 0.012, el);
    if (hd > 0.001) {
      vec2 sxz = normalize(uSunDir.xz + vec2(1e-4));
      float n2 = fbm3(vec3((rz + vec2(-rz.y, rz.x) * dot(vec2(-rz.y, rz.x), sxz) * 0.012) * 11.0, (el + 0.01) * 22.0), OCT - 2);
      float lit = clamp(0.3 + (n - n2) * 3.0 + rel * 0.55, 0.0, 1.2);
      float facing = 0.82 + 0.18 * dot(cxz, sxz);
      vec3 hc = amb * (0.42 + 0.12 * rel) + sunL * lit * facing * 1.75 + sunL * pow(sd, 6.0) * (1.0 - smoothstep(0.3, 0.45, sh)) * 1.4;
      hc += vec3(0.12, 0.14, 0.22) * uNight * (0.5 + 0.3 * rel);
      hc = mix(hc, amb * 0.6 + sunL * 0.2, uSkyP.y * 0.6);
      hc = mix(hc, uFog, 0.35 * (1.0 - smoothstep(0.0, 0.06, el)));
      col = mix(col, hc, hd * 0.97);
    }
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
skyMat.depthTest = true; skyMat.needsUpdate = true;
sky.renderOrder = 10000;
stars.visible = false; clouds.visible = false;
const SKYFX = { oct: 0, t: 0, covT: 0, cov: 0.45, wind: new THREE.Vector2(0.82, 0.57) };
function updateSkyFx(dt) {
  const q = save.set.q, oct = q === 'low' ? 4 : 5;
  if (SKYFX.oct !== oct) { SKYFX.oct = oct; skyMat.defines.OCT = oct; skyMat.needsUpdate = true; }
  SKYFX.t += dt; SKYFX.covT += dt;
  // Skydekket varierer sakte; regn og tåke gir tettere skyer
  const base = 0.4 + 0.16 * Math.sin(SKYFX.covT / 170) + 0.08 * Math.sin(SKYFX.covT / 61 + 1.3);
  const target = save.track === 'winter' ? 0.36 - 0.3 * smooth(0.25, 0.6, winQ()) + mist * 0.2 : Math.min(1, base + rain * 0.75 + mist * 0.2);
  SKYFX.cov += (target - SKYFX.cov) * Math.min(1, dt * 0.5);
  const ws = 0.006 + rain * 0.006;
  CSV.y += SKYFX.wind.x * ws * dt; CSV.z += SKYFX.wind.y * ws * dt; CSV.w = SKYFX.cov;
  CSV.x = q === 'low' ? 0 : 0.62 * smooth(0.02, 0.2, sunDir.y) * (1 - rain) * (1 - mist * 0.6);
  CSUN.x = sunDir.x; CSUN.y = sunDir.y; CSUN.z = sunDir.z;
  skyU.uSkyP.value.set(dayF, rain, SKYFX.t, 0);
}

// ================= Dyr langs veien: rådyr, rev, hare, musvåk og rein =================
const AMB = { list: [], t: 0, next: 4, bird: null, birdNext: 25, lastX: 0, mat: null };
function vcol(g, c) { const col = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
const ell = (rx, ry, rz, x, y, z, seg = 16) => new THREE.SphereGeometry(1, seg, Math.max(8, Math.round(seg * 0.7))).scale(rx, ry, rz).translate(x, y, z);
const cap = (a, b, r, c) => vcol(capGeo(a, b, r), c);
function aMat() { return AMB.mat || (AMB.mat = std({ vertexColors: true, roughness: 0.88 })); }
function part(list, parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); if (parent) parent.add(g); if (list && list.length) { const m = mk(merge(list), aMat(), g); m.receiveShadow = false; } return g; }
function legSet(body, spots, up, lo, r1, r2, c1, c2, hoof) {
  return spots.map(([x, y, z, front]) => { const L = part([cap([0, 0, 0], [0.012, -up, 0], r1, c1), cap([0.012, -up, 0], [0, -up - lo, 0], r2, c2), vcol(ell(r2 * 1.15, r2 * 0.9, r2 * 1.1, 0.008, -up - lo - r2 * 0.4, 0, 8), hoof)], body, x, y, z); L.userData.front = front; L.userData.z = z; return L; });
}
function buildDeer(buck) {
  const C1 = '#9b5a31', C2 = '#7a4526', W = '#efe6d6', B = '#1a1412', g = new THREE.Group(), body = part([
    vcol(ell(0.44, 0.19, 0.155, 0, 0.8, 0), C1), vcol(ell(0.21, 0.19, 0.15, 0.27, 0.83, 0), C1), vcol(ell(0.21, 0.2, 0.155, -0.27, 0.83, 0), C1),
    vcol(ell(0.09, 0.11, 0.1, -0.44, 0.85, 0), W), vcol(ell(0.3, 0.07, 0.115, 0, 0.66, 0), '#c49a72')], g);
  const neck = part([cap([0, 0, 0], [0.15, 0.36, 0], 0.062, C1), vcol(ell(0.05, 0.06, 0.055, 0.12, 0.25, 0), W)], body, 0.34, 0.88, 0);
  const headL = [vcol(ell(0.115, 0.075, 0.066, 0.06, 0, 0), C1), vcol(ell(0.065, 0.048, 0.046, 0.16, -0.035, 0), C2), vcol(ell(0.024, 0.02, 0.028, 0.218, -0.035, 0, 8), B)];
  for (const s of [-1, 1]) { headL.push(vcol(ell(0.012, 0.012, 0.01, 0.1, 0.022, s * 0.056, 8), B)); const e = ell(0.026, 0.075, 0.045, 0, 0, 0, 10); e.rotateX(-s * 0.55); e.translate(-0.01, 0.075, s * 0.055); headL.push(vcol(e, C2)); }
  if (buck) for (const s of [-1, 1]) { headL.push(cap([0.0, 0.06, s * 0.03], [-0.02, 0.22, s * 0.05], 0.011, '#cbb48a'), cap([-0.01, 0.15, s * 0.045], [0.05, 0.2, s * 0.05], 0.008, '#cbb48a')); }
  const head = part(headL, neck, 0.17, 0.39, 0);
  part([vcol(ell(0.04, 0.05, 0.035, -0.47, 0.88, 0, 8), W)], body);
  const legs = legSet(body, [[0.3, 0.72, 0.085, 1], [0.3, 0.72, -0.085, 1], [-0.3, 0.74, 0.09, 0], [-0.3, 0.74, -0.09, 0]], 0.33, 0.36, 0.045, 0.022, C1, C2, B);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, body, neck, head, legs, tail: null, kind: 'deer', H: 0, graze: -2.25, hg: -0.6 };
}
function buildFox() {
  const O = '#c8621f', W = '#f1e8da', D = '#2e1e16', g = new THREE.Group(), body = part([vcol(ell(0.3, 0.115, 0.1, 0, 0.36, 0), O), vcol(ell(0.12, 0.1, 0.085, 0.22, 0.35, 0), W)], g);
  const neck = part([cap([0, 0, 0], [0.06, 0.09, 0], 0.06, O)], body, 0.26, 0.4, 0);
  const sn = new THREE.ConeGeometry(0.042, 0.15, 10); sn.rotateZ(-Math.PI / 2); sn.translate(0.13, -0.02, 0);
  const hl = [vcol(ell(0.085, 0.075, 0.075, 0.02, 0, 0), O), vcol(sn, O), vcol(ell(0.05, 0.035, 0.06, 0.05, -0.04, 0), W), vcol(ell(0.016, 0.014, 0.016, 0.205, -0.02, 0, 8), D)];
  for (const s of [-1, 1]) { const e = new THREE.ConeGeometry(0.032, 0.09, 8); e.rotateX(-s * 0.3); e.translate(-0.01, 0.1, s * 0.042); hl.push(vcol(e, O)); const t = new THREE.ConeGeometry(0.014, 0.035, 6); t.rotateX(-s * 0.3); t.translate(-0.01, 0.14, s * 0.054); hl.push(vcol(t, D)); hl.push(vcol(ell(0.01, 0.01, 0.008, 0.07, 0.02, s * 0.05, 8), D)); }
  const head = part(hl, neck, 0.08, 0.12, 0);
  const tg = ell(0.24, 0.075, 0.075, -0.22, 0, 0); tg.rotateZ(0.25);
  const tail = part([vcol(tg, O), vcol(ell(0.07, 0.055, 0.055, -0.45, -0.1, 0, 10), W)], body, -0.27, 0.38, 0);
  const legs = legSet(body, [[0.18, 0.3, 0.055, 1], [0.18, 0.3, -0.055, 1], [-0.19, 0.31, 0.06, 0], [-0.19, 0.31, -0.06, 0]], 0.15, 0.15, 0.03, 0.02, D, D, D);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, body, neck, head, legs, tail, kind: 'fox', H: 0, graze: -1.3, hg: -0.4 };
}
function buildRein() {
  const C1 = '#7b6a57', L = '#d8d1c3', D = '#3a3129', A = '#d9cdb0', g = new THREE.Group(), body = part([
    vcol(ell(0.58, 0.27, 0.22, 0, 1.0, 0), C1), vcol(ell(0.3, 0.25, 0.22, 0.32, 1.05, 0), C1), vcol(ell(0.46, 0.09, 0.17, 0, 0.8, 0), L), vcol(ell(0.12, 0.12, 0.13, -0.56, 1.05, 0), L)], g);
  const neck = part([cap([0, 0, 0], [0.17, 0.3, 0], 0.11, L), vcol(ell(0.12, 0.16, 0.1, 0.06, -0.05, 0), L)], body, 0.5, 1.1, 0);
  const hl = [vcol(ell(0.17, 0.1, 0.09, 0.08, 0, 0), C1), vcol(ell(0.08, 0.07, 0.07, 0.22, -0.04, 0), D)];
  for (const s of [-1, 1]) {
    hl.push(vcol(ell(0.014, 0.014, 0.012, 0.1, 0.035, s * 0.08, 8), '#111'));
    const e = ell(0.03, 0.07, 0.04, 0, 0, 0, 10); e.rotateX(-s * 0.9); e.translate(-0.03, 0.06, s * 0.08); hl.push(vcol(e, C1));
    const P = [[0, 0.06, s * 0.04], [-0.12, 0.3, s * 0.16], [-0.06, 0.55, s * 0.22], [0.08, 0.66, s * 0.16]];
    for (let i = 0; i < 3; i++) hl.push(cap(P[i], P[i + 1], 0.018 - i * 0.003, A));
    hl.push(cap([-0.1, 0.26, s * 0.14], [0.1, 0.36, s * 0.12], 0.012, A), cap([-0.07, 0.48, s * 0.2], [0.06, 0.52, s * 0.24], 0.01, A), cap([0.02, 0.08, s * 0.05], [0.16, 0.16, s * 0.04], 0.01, A));
  }
  const head = part(hl, neck, 0.2, 0.34, 0);
  const legs = legSet(body, [[0.36, 0.9, 0.12, 1], [0.36, 0.9, -0.12, 1], [-0.38, 0.92, 0.13, 0], [-0.38, 0.92, -0.13, 0]], 0.42, 0.42, 0.07, 0.035, C1, L, D);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, body, neck, head, legs, tail: null, kind: 'rein', H: 0, graze: -2.0, hg: -0.5 };
}
function buildHare2() {
  const B = '#8e7356', W = '#efe8dc', g = new THREE.Group(), body = part([vcol(ell(0.2, 0.14, 0.12, 0, 0.17, 0), B), vcol(ell(0.12, 0.12, 0.11, -0.1, 0.15, 0), B), vcol(ell(0.05, 0.05, 0.05, -0.21, 0.2, 0, 10), W), vcol(ell(0.12, 0.05, 0.09, 0.07, 0.07, 0), B)], g);
  const neck = part([], body, 0.14, 0.24, 0);
  const hl = [vcol(ell(0.085, 0.07, 0.065, 0.03, 0, 0), B), vcol(ell(0.014, 0.012, 0.014, 0.11, -0.01, 0, 8), '#3a2a22')];
  for (const s of [-1, 1]) { hl.push(cap([-0.01, 0.05, s * 0.025], [-0.05, 0.2, s * 0.045], 0.02, B), vcol(ell(0.012, 0.012, 0.01, 0.06, 0.02, s * 0.05, 8), '#111')); }
  const head = part(hl, neck, 0, 0, 0);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, body, neck, head, legs: [], tail: null, kind: 'hare', H: 0, graze: -0.5, hg: -0.3 };
}
function buildBuzzard() {
  const Br = '#5b4331', Lt = '#cdb894', g = new THREE.Group(), m = std({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
  const body = new THREE.Mesh(merge([vcol(ell(0.24, 0.075, 0.075, 0, 0, 0), Br), vcol(ell(0.07, 0.065, 0.06, 0.23, 0.02, 0, 10), Br), vcol(ell(0.13, 0.05, 0.06, 0.05, -0.03, 0), Lt)]), m); g.add(body);
  const tsh = new THREE.Shape(); tsh.moveTo(0, -0.04); tsh.lineTo(-0.22, -0.11); tsh.lineTo(-0.25, 0); tsh.lineTo(-0.22, 0.11); tsh.lineTo(0, 0.04); tsh.closePath();
  const tail = new THREE.ShapeGeometry(tsh); tail.rotateX(Math.PI / 2); tail.translate(-0.18, 0, 0); g.add(new THREE.Mesh(vcol(tail, Br), m));
  const ws = new THREE.Shape(); ws.moveTo(0.1, 0); ws.lineTo(0.12, 0.2); ws.lineTo(0.08, 0.45); ws.lineTo(0.0, 0.62); ws.lineTo(-0.08, 0.6); ws.lineTo(-0.1, 0.4); ws.lineTo(-0.12, 0.15); ws.lineTo(-0.1, 0); ws.closePath();
  const wings = [];
  for (const s of [-1, 1]) { const wg = new THREE.ShapeGeometry(ws); wg.rotateX(Math.PI / 2); if (s < 0) wg.scale(1, 1, -1); const pv = new THREE.Group(); pv.position.set(0.04, 0.01, s * 0.05); pv.add(new THREE.Mesh(vcol(wg, Br), m)); g.add(pv); wings.push(pv); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, wings };
}
// Bakkehøyde for dyr, på begge baner
function aniY(s, u) { if (save.track === 'mountain') return mtY(s, mtU(s, u)); return terrainY(s, u); }
function aniOK(s, u) {
  if (save.track === 'mountain') { const uu = mtU(s, u); if (Math.abs(uu - u) > 0.5) return false; const y = mtY(s, u); return mtSlope(s, u) < 0.5 && C.MT.BASE + y < 1600; }
  if (C.dip(s) < -0.05 || C.mudW(s, u) > 0.2) return false;
  for (const [, zs] of FARMZ) for (const z of zs) { trackPos(s, u, 0, _fzp); if ((z.x - _fzp.x) ** 2 + (z.z - _fzp.z) ** 2 < (z.r + 2) ** 2) return false; }
  return true;
}
const FARMZ = new Map();
function ambSpawn() {
  const mt = save.track === 'mountain', side = Math.random() < 0.5 ? -1 : 1, rr = Math.random();
  let kind, n = 1, u0, s0 = veh.x + 70 + Math.random() * 110;
  const lowMt = mt && C.MT.BASE + C.prof(veh.x) < 950;
  if (mt && !lowMt) { kind = rr < 0.75 ? 'rein' : 'fox'; n = kind === 'rein' ? 2 + ((Math.random() * 4) | 0) : 1; u0 = side * (10 + Math.random() * 20); }
  else if (rr < 0.45) { kind = 'deer'; n = 1 + ((Math.random() * 2.4) | 0); u0 = side * (10 + Math.random() * 18); }
  else if (rr < 0.68) { kind = 'fox'; u0 = side * (8 + Math.random() * 14); }
  else { kind = 'hare'; n = 1 + (Math.random() < 0.3 ? 1 : 0); u0 = side * (6.8 + Math.random() * 9); }
  let made = 0;
  for (let i = 0; i < n; i++) {
    const s = s0 + (Math.random() - 0.5) * 7, u = u0 + (Math.random() - 0.5) * 5;
    if (Math.abs(u) < (mt ? C.MT.RH(s) + 3 : 6.3) || !aniOK(s, u)) continue;
    const A = kind === 'deer' ? buildDeer(i === 0 && Math.random() < 0.5) : kind === 'fox' ? buildFox() : kind === 'rein' ? buildRein() : buildHare2();
    const sc = kind === 'rein' ? 0.92 + Math.random() * 0.16 : kind === 'deer' ? 0.92 + Math.random() * 0.15 : 1;
    A.g.scale.setScalar(sc); scene.add(A.g);
    Object.assign(A, { s, u, a: (Math.random() < 0.5 ? 0 : Math.PI) + (Math.random() - 0.5) * 1.2, st: 'idle', t: 1 + Math.random() * 4, ph: Math.random() * 6, sp: 0, look: 0, gz: Math.random() < 0.6 ? 1 : 0, gzT: 0, hop: 0 });
    AMB.list.push(A); made++;
  }
  return made;
}
function ambRemove(A) { scene.remove(A.g); A.g.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); }
function updateAmbient(dt, time) {
  const mt = save.track === 'mountain';
  if (veh.x < AMB.lastX - 40 || state === 'select') { AMB.list.forEach(ambRemove); AMB.list.length = 0; }
  AMB.lastX = veh.x;
  const spd = Math.abs(veh.vx);
  // Nye dyr dukker opp foran bilen
  if (state === 'play') {
    AMB.next -= dt;
    const max = mt ? 7 : 6;
    if (AMB.next <= 0) { AMB.next = 3 + Math.random() * 5; if (AMB.list.length < max) ambSpawn(); }
  }
  for (let i = AMB.list.length - 1; i >= 0; i--) {
    const A = AMB.list[i];
    const ds = A.s - veh.x, du = A.u - veh.u, dist = Math.hypot(ds, du);
    if (ds < -70 || ds > 300 || Math.abs(A.u) > 60) { ambRemove(A); AMB.list.splice(i, 1); continue; }
    const scare = A.kind === 'rein' ? 30 : A.kind === 'deer' ? 24 : A.kind === 'fox' ? 15 : 10;
    if (A.st !== 'flee' && (dist < scare * (spd > 3 ? 1 : 0.45))) {
      A.st = 'flee'; A.t = 99; A.a = Math.atan2(Math.sign(A.u || 1) * (0.8 + Math.random() * 0.4), (Math.random() - 0.3)); A.gz = 0;
      // rein i flokk flykter samme vei
      if (A.kind === 'rein') for (const B of AMB.list) if (B !== A && B.kind === 'rein' && Math.abs(B.s - A.s) < 15) { B.st = 'flee'; B.t = 99; B.a = A.a + (Math.random() - 0.5) * 0.4; B.gz = 0; }
    }
    A.t -= dt;
    if (A.t <= 0 && A.st !== 'flee') {
      const r = Math.random();
      if (A.st === 'idle' && r < 0.45) { A.st = 'walk'; A.t = 2 + Math.random() * 4; A.a += (Math.random() - 0.5) * 1.6; if (Math.abs(A.u) < 8) A.a = Math.atan2(Math.sign(A.u), 0.3); }
      else { A.st = 'idle'; A.t = 2 + Math.random() * 5; A.gz = Math.random() < 0.65 ? 1 : 0; }
    }
    const k = A.kind;
    const walkV = k === 'rein' ? 1.1 : k === 'deer' ? 0.9 : k === 'fox' ? 2.2 : 0.9;
    const fleeV = k === 'rein' ? 7 : k === 'deer' ? 8.5 : k === 'fox' ? 7.5 : 8;
    const tv = A.st === 'flee' ? fleeV : A.st === 'walk' ? walkV : 0;
    A.sp += (tv - A.sp) * Math.min(1, dt * (A.st === 'flee' ? 3 : 2));
    // Gå/løp i retning a (a = 0 langs veien)
    A.s += Math.cos(A.a) * A.sp * dt; A.u += Math.sin(A.a) * A.sp * dt;
    if (A.st !== 'flee' && Math.abs(A.u) < 6.8) { A.u = Math.sign(A.u || 1) * 6.8; A.a = Math.atan2(Math.sign(A.u), 0.2); }
    A.ph += dt * (A.sp > 3 ? 2.2 + A.sp * 0.9 : 1.5 + A.sp * 4.5);
    const gallop = A.sp > 3;
    let lift = 0;
    if (k === 'hare') { if (A.sp > 0.2 || A.hop > 0) { A.hop = (A.hop + dt * (gallop ? 3.2 : 2.2)) % 1; lift = Math.sin(A.hop * Math.PI) * (gallop ? 0.35 : 0.12); } }
    else if (gallop) lift = Math.abs(Math.sin(A.ph)) * (k === 'deer' ? 0.3 : 0.12);
    const y = aniY(A.s, A.u);
    trackPos(A.s, A.u, y + lift * A.g.scale.y, A.g.position);
    A.g.rotation.y = -(C.heading(A.s) + A.a);
    // Bein
    for (const L of A.legs) {
      const off = gallop ? (L.userData.front ? 0 : Math.PI * 0.85) + (L.userData.z > 0 ? 0.25 : 0) : (L.userData.front ? 0 : Math.PI) + (L.userData.z > 0 ? Math.PI : 0);
      L.rotation.z = A.sp > 0.05 ? Math.sin(A.ph + off) * Math.min(0.65, 0.18 + A.sp * 0.12) : L.rotation.z * 0.9;
    }
    // Hode: beite eller se opp, snu hodet mot bilen når den nærmer seg
    const wantGz = A.st === 'idle' && A.gz ? 1 : 0;
    A.gzT += (wantGz - A.gzT) * Math.min(1, dt * 2.2);
    const nod = A.gz && A.st === 'idle' ? Math.sin(time * 3 + A.ph) * 0.06 : 0;
    A.neck.rotation.z = A.graze * A.gzT + nod + (gallop ? 0.25 : 0); A.head.rotation.z = (A.hg || 0) * A.gzT;
    if (k !== 'hare') A.body.rotation.z = (gallop ? Math.sin(A.ph) * 0.12 : 0) - 0.08 * A.gzT;
    const toCar = Math.atan2(-du, -ds) - A.a, lookW = A.st === 'idle' && !A.gz && dist < 60 ? 1 : 0;
    A.look += ((lookW ? Math.max(-1.1, Math.min(1.1, Math.atan2(Math.sin(toCar), Math.cos(toCar)))) : 0) - A.look) * Math.min(1, dt * 3);
    A.neck.rotation.y = A.look * 0.6; A.head.rotation.y = A.look * 0.5;
    if (k === 'hare') A.head.rotation.z += Math.sin(time * 7 + A.ph) * 0.05;
    if (A.tail) A.tail.rotation.z = (gallop ? 0.3 : -0.25) + Math.sin(time * 2 + A.ph) * 0.12;
    if (k === 'hare' && A.st === 'idle') A.body.rotation.z = -0.15;
  }
  // Musvåk som sirkler høyt over landskapet om dagen
  if (state === 'play' && !AMB.bird && dayF > 0.5 && rain < 0.4) { AMB.birdNext -= dt; if (AMB.birdNext <= 0) { const B = buildBuzzard(); scene.add(B.g); AMB.bird = Object.assign(B, { s: veh.x + 60 + Math.random() * 60, u: (Math.random() < 0.5 ? -1 : 1) * (15 + Math.random() * 25), R: 18 + Math.random() * 16, h: 32 + Math.random() * 20, ang: Math.random() * 6, life: 45 + Math.random() * 30, dir: Math.random() < 0.5 ? 1 : -1 }); } }
  const B = AMB.bird;
  if (B) {
    B.life -= dt; B.ang += B.dir * dt * 0.32;
    const cs = B.s + Math.cos(B.ang) * B.R, cu = B.u + Math.sin(B.ang) * B.R, gy = aniY(B.s, B.u);
    trackPos(cs, cu, gy + B.h + Math.sin(time * 0.4) * 2, B.g.position);
    const yaw = B.ang + B.dir * Math.PI / 2;
    B.g.rotation.set(0, -(C.heading(cs) + yaw), 0); B.g.rotateX(B.dir * 0.32);
    const flap = Math.sin(time * 0.35 + B.R) > 0.85 ? Math.sin(time * 9) * 0.5 : 0.08 + Math.sin(time * 1.3) * 0.03;
    B.wings[0].rotation.x = -flap; B.wings[1].rotation.x = flap;
    if (B.life <= 0 || B.s < veh.x - 120) { scene.remove(B.g); AMB.bird = null; AMB.birdNext = 40 + Math.random() * 50; }
  }
  // Kyr på gårdene: beiter, løfter hodet og svinger med halen
  for (const [, ch] of chunks) {
    const cows = ch.grp.userData.cows; if (!cows) continue;
    for (const c of cows) {
      c.t -= dt; if (c.t <= 0) { c.up = !c.up; c.t = c.up ? 2 + Math.random() * 3 : 4 + Math.random() * 7; }
      c.hp += ((c.up ? 0.05 : -0.95) - c.hp) * Math.min(1, dt * 1.6);
      c.head.rotation.z = c.hp + (c.up ? 0 : Math.sin(time * 2.4 + c.ph) * 0.05); c.head.rotation.y = c.up ? Math.sin(time * 0.6 + c.ph) * 0.35 : 0;
      c.tail.rotation.x = Math.sin(time * 1.7 + c.ph) * 0.35;
    }
  }
}

window.__amb = { list: AMB.list, add(kind, s, u, o) { const A = kind === 'deer' ? buildDeer(!!(o && o.buck)) : kind === 'fox' ? buildFox() : kind === 'rein' ? buildRein() : buildHare2(); scene.add(A.g); Object.assign(A, { s, u, a: 0, st: 'idle', t: 99, ph: 0, sp: 0, look: 0, gz: 0, gzT: 0, hop: 0 }, o || {}); AMB.list.push(A); return A; }, clear() { AMB.list.forEach(ambRemove); AMB.list.length = 0; },
  scan(i0, i1) { const out = []; for (let i = i0; i <= i1; i++) { const ch = buildChunk(i); ch.grp.traverse(o => { if (o.userData && o.userData.house) out.push({ i, kind: o.userData.house, p: o.position.toArray().map(v => +v.toFixed(1)) }); }); ch.disp.forEach(d => d.dispose()); FARMZ.delete(i); } return out; } };

// ================= Fjellkjeder i det fjerne (erstatter de kantete kjeglene) =================
camera.far = 6000; camera.near = 0.15; camera.updateProjectionMatrix();
const M_RANGE = (() => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, fog: false });
  m.userData.hz = { uHazeC: { value: scene.fog.color }, uHazeR: { value: new THREE.Vector2(350, 1200) }, uHazeK: { value: 0.62 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, m.userData.hz);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHazeC; uniform vec2 uHazeR; uniform float uHazeK;')
      .replace('#include <fog_fragment>', '#include <fog_fragment>\n  { float hzd = smoothstep(uHazeR.x, uHazeR.y, length(vViewPosition)); gl_FragColor.rgb = mix(gl_FragColor.rgb, uHazeC, hzd * uHazeK); }');
  };
  return m;
})();
function buildRange(R0, R1, hMax, seed, round, snowy) {
  const NA = round ? 720 : 640, NR = round ? 56 : 64, r = rng(seed), ox = r() * 50, oz = r() * 50;
  const vn = (x, z) => (C.n2(x, z) + 1) * 0.5;
  const H = (x, z, rr) => {
    const e = smooth(R0, R0 + (R1 - R0) * 0.38, rr) * (1 - smooth(R1 - (R1 - R0) * 0.14, R1, rr));
    if (round) { const v = 0.58 * vn(x / 720 + ox, z / 720 + oz) + 0.3 * vn(x / 310 + 4, z / 310 + oz) + 0.12 * vn(x / 150 + 9, z / 150); return e * hMax * Math.pow(v, 1.35) * 1.5 + smooth(R0, R0 + 60, rr) * hMax * 0.05 * vn(x / 90, z / 90); }
    let a = 0.55, f = 1 / 260, s = 0, w = 1;
    for (let o = 0; o < 5; o++) { let n = round ? (C.n2(x * f + ox, z * f + oz) * 0.5 + 0.5) : 1 - Math.abs(C.n2(x * f + ox, z * f + oz)); n = round ? n * n * (3 - 2 * n) : n * n * w; s += n * a * (round && o > 1 ? 0.6 : 1); w = clamp(n * 1.7, 0, 1); a *= 0.5; f *= 2.05; }
    const big = 0.45 + 0.55 * vn(x / 1100 + 3, z / 1100);
    const hills = (0.35 + 0.65 * vn(x / 120 + 7, z / 120)) * smooth(R0, R0 + 70, rr) * (1 - smooth(R0 + (R1 - R0) * 0.15, R0 + (R1 - R0) * 0.5, rr));
    return e * s * hMax * big * 1.25 + hills * hMax * 0.16;
  };
  const pos = new Float32Array((NA + 1) * (NR + 1) * 3), hs = new Float32Array((NA + 1) * (NR + 1)), rs = new Float32Array((NA + 1) * (NR + 1));
  let k = 0;
  for (let i = 0; i <= NA; i++) { const th = i / NA * Math.PI * 2; for (let j = 0; j <= NR; j++, k++) { const rr = R0 + (R1 - R0) * Math.pow(j / NR, 1.15), x = Math.cos(th) * rr, z = Math.sin(th) * rr, h = H(x, z, rr); pos[k * 3] = x; pos[k * 3 + 1] = h - 34; pos[k * 3 + 2] = z; hs[k] = h; rs[k] = rr; } }
  const idx = []; for (let i = 0; i < NA; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const nrm = g.attributes.normal, cols = new Float32Array(pos.length), c = new THREE.Color();
  const FOR = new THREE.Color('#2c4728'), FOR2 = new THREE.Color('#3f5f2f'), MEAD = new THREE.Color('#64813f'), ROCK = new THREE.Color('#6a6d74'), ROCK2 = new THREE.Color('#857f76'), SNOW = new THREE.Color('#eef2f8'), HEATH = new THREE.Color('#6b6a45');
  for (let q = 0; q < hs.length; q++) {
    const h = hs[q], ny = nrm.getY(q), x = pos[q * 3], z = pos[q * 3 + 2], n = vn(x / 60, z / 60), rel = h / hMax;
    const tl = 0.42 + 0.14 * n, sl = 0.5 + 0.14 * vn(x / 90 + 5, z / 90);
    c.copy(FOR).lerp(FOR2, n);
    if (snowy) { c.copy(SNOW).multiplyScalar(0.93 + 0.07 * n); const fo = smooth(0.42, 0.22, rel + 0.12 * n) * smooth(0.55, 0.8, ny) * (0.55 + 0.45 * vn(x / 35, z / 35)); c.lerp(FOR, fo * 0.85); c.lerp(ROCK, smooth(0.66, 0.45, ny) * 0.8); cols[q * 3] = c.r; cols[q * 3 + 1] = c.g; cols[q * 3 + 2] = c.b; continue; }
    if (round) { if (ny > 0.9 && rel < 0.25) c.lerp(MEAD, 0.45 * n); c.lerp(HEATH, smooth(0.55, 0.85, rel + 0.15 * n) * 0.8); c.lerp(ROCK2, smooth(0.7, 0.5, ny) * 0.7); cols[q * 3] = c.r; cols[q * 3 + 1] = c.g; cols[q * 3 + 2] = c.b; continue; }
    if (rel < 0.12 && ny > 0.85) c.lerp(MEAD, 0.5 * n);
    const rock = smooth(tl - 0.05, tl + 0.1, rel) * 0.75 + smooth(0.62, 0.42, ny) * 0.75;
    c.lerp(n > 0.5 ? ROCK : ROCK2, clamp(rock, 0, 1));
    const snow = smooth(sl - 0.04, sl + 0.08, rel) * smooth(0.22, 0.5, ny);
    c.lerp(SNOW, clamp(snow, 0, 1));
    cols[q * 3] = c.r; cols[q * 3 + 1] = c.g; cols[q * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return g;
}
window.__sky = { CSV, SKYFX };
// ================= Vinterbanen: julebygda, isen på vannet, hoppbakken, juvet, vidda og fjellstua =================
const WT = C.WT;
const WIN = { grp: new THREE.Group(), built: false, upd: [], snowmen: [], jump: { rec: 0, last: 0 }, board: null, fw: null, q: 0 };
scene.add(WIN.grp);
const WC = {
  snow: new THREE.Color('#f4f8ff'), snowB: new THREE.Color('#e2eaf7'), snowS: new THREE.Color('#d4def0'), road: new THREE.Color('#e2ddd6'), rut: new THREE.Color('#b4aa9e'), slush: new THREE.Color('#9a9086'),
  ice: new THREE.Color('#b7cfe0'), iceD: new THREE.Color('#7fa2bd'), rock: new THREE.Color('#6a6c72'), rockD: new THREE.Color('#45474d'), lake: new THREE.Color('#9fbad0')
};
const winQ = () => clamp((veh ? veh.x - C.STARTX : 0) / (WT.LODGE_END - C.STARTX), 0, 1);
// Hvor langt forbi fjellstua du er kommet (0 ved stua, 1 på toppen)
const winQ2 = () => clamp((veh ? veh.x - WT.LODGE_END : 0) / (WT.S_END - WT.LODGE_END), 0, 1);
function paintGeo(g, c) { const col = c instanceof THREE.Color ? c : new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
// Fargelegger etter flatens retning: oppovervendte flater blir snø
function snowTop(g, base, k = 0.45, seed = 1) {
  const p = g.attributes.position, nAttr = (g.computeVertexNormals(), g.attributes.normal), a = new Float32Array(p.count * 3), bc = new THREE.Color(base), sc = WC.snow, t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const ny = nAttr.getY(i), j = Math.sin(p.getX(i) * 7.1 + p.getZ(i) * 5.3 + seed) * 0.12; t.copy(ny > k + j ? sc : bc); a[i * 3] = t.r; a[i * 3 + 1] = t.g; a[i * 3 + 2] = t.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
function jitter(g, amt, seed) { const p = g.attributes.position, r = rng(seed), m = new Map(); for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; if (!m.has(k)) m.set(k, [(r() - 0.5) * amt, (r() - 0.5) * amt * 0.6, (r() - 0.5) * amt]); const d = m.get(k); p.setXYZ(i, p.getX(i) + d[0], p.getY(i) + d[1], p.getZ(i) + d[2]); } return g; }
const nonIdx = g => g.index ? g.toNonIndexed() : g;

// ---------- Lysglød: ett punktsett med myk glød, flimring for fakler og bål ----------
const GLOW_MAT = new THREE.ShaderMaterial({
  uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 }, uScale: { value: 400 }, uGain: { value: 1 } }]),
  vertexShader: `attribute float aSize, aFlick; attribute vec3 aCol; uniform float uTime, uScale, uGain; varying vec3 vCol; varying float vA;
  #include <fog_pars_vertex>
  void main(){ vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); float f = aFlick > 0.0 ? 0.78 + 0.14 * sin(uTime * 11.0 + aFlick * 37.0) + 0.08 * sin(uTime * 23.0 + aFlick * 11.0) : 1.0;
    vCol = aCol * f * uGain; vA = f; gl_PointSize = aSize * uScale / max(0.5, -mvPosition.z) * (0.9 + 0.1 * f); gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }`,
  fragmentShader: `varying vec3 vCol; varying float vA;
  #include <fog_pars_fragment>
  void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d) * 2.0; if (r > 1.0) discard; float a = pow(1.0 - r, 2.2) + 0.35 * pow(max(0.0, 1.0 - r * 3.2), 2.0);
    gl_FragColor = vec4(vCol * a, 1.0);
    #include <fog_fragment>
  }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true
});
GLOW_MAT.onBeforeRender = () => {};
function glowPoints(list) {
  if (!list.length) return null;
  const n = list.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3), s = new Float32Array(n), f = new Float32Array(n);
  list.forEach((g, i) => { p[i * 3] = g.x; p[i * 3 + 1] = g.y; p[i * 3 + 2] = g.z; c[i * 3] = g.c.r * (g.k || 1); c[i * 3 + 1] = g.c.g * (g.k || 1); c[i * 3 + 2] = g.c.b * (g.k || 1); s[i] = g.s; f[i] = g.f || 0; });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setAttribute('aCol', new THREE.BufferAttribute(c, 3)); geo.setAttribute('aSize', new THREE.BufferAttribute(s, 1)); geo.setAttribute('aFlick', new THREE.BufferAttribute(f, 1));
  const pts = new THREE.Points(geo, GLOW_MAT); pts.frustumCulled = false; pts.renderOrder = 3; return pts;
}
const GL_WARM = new THREE.Color('#ffb860'), GL_FIRE = new THREE.Color('#ff8a2a'), GL_COLD = new THREE.Color('#dfe9ff');

// ---------- Materialer ----------
const WM = {};
function winTerrainMat(tex) {
  const key = tex ? 'tex' : 'plain'; if (WM['terr' + key]) return WM['terr' + key];
  if (tex && !TEX.snow) for (const k of ['grav', 'rock', 'snow']) if (!TEX[k]) TEX[k] = makeSurface(k, TEX.size);
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, map: tex ? TEX.snow.map : null, normalMap: tex ? TEX.snow.normal : null, normalScale: new THREE.Vector2(0.55, 0.55) });
  const u = { rockMap: { value: tex ? TEX.rock.map : null }, rockN: { value: tex ? TEX.rock.normal : null }, uSpark: { value: 1 } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aMix;\nvarying vec3 vMix;\nvarying vec3 vWP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMix = aMix;\nvWP = (modelMatrix * vec4(position, 1.0)).xyz;');
    let fs = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vMix; varying vec3 vWP; uniform float uSpark;
${tex ? 'uniform sampler2D rockMap, rockN;' : ''}
float wh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float wn(vec2 p){ vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(wh(i), wh(i + vec2(1, 0)), u.x), mix(wh(i + vec2(0, 1)), wh(i + vec2(1, 1)), u.x), u.y); }`);
    if (tex) fs = fs.replace('#include <map_fragment>', `
  vec2 P = vWP.xz;
  vec4 sn = texture2D(map, P * 0.21) * 0.5 + texture2D(map, P.yx * 0.083 + 0.37) * 0.5;
  sn.rgb = mix(vec3(1.0), sn.rgb, 0.55);
  vec4 rk = texture2D(rockMap, P * 0.12 + vWP.y * 0.05);
  vec4 sampledDiffuseColor = mix(sn, rk * 1.15, vMix.z);
  // Is: sprekker og luftbobler
  float cr = smoothstep(0.035, 0.0, abs(wn(P * 0.9) - 0.5)) * 0.6 + smoothstep(0.02, 0.0, abs(wn(P * 2.7 + 7.0) - 0.5)) * 0.4;
  sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, vec3(1.0) + cr * 0.35, vMix.y * 0.6);
  diffuseColor *= sampledDiffuseColor;`)
      .replace('#include <normal_fragment_maps>', `#ifdef USE_NORMALMAP_TANGENTSPACE
  vec3 nS = texture2D(normalMap, vWP.xz * 0.21).xyz;
  nS = mix(nS, texture2D(rockN, vWP.xz * 0.12 + vWP.y * 0.05).xyz, vMix.z);
  nS = mix(nS, vec3(0.5, 0.5, 1.0), vMix.y * 0.8);
  vec3 mapN = nS * 2.0 - 1.0; mapN.xy *= normalScale * (1.0 + vMix.z * 1.6);
  normal = normalize( tbn * mapN );
#endif`);
    fs = fs.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  roughnessFactor = mix(roughnessFactor, 0.3, vMix.y);
  roughnessFactor = mix(roughnessFactor, 0.7, vMix.x * 0.5);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  // Glitrende snø: små lyspunkter som blinker når kameraet beveger seg
  { vec3 vd = normalize(cameraPosition - vWP); vec3 cell = floor(vWP * 9.0); float h = wh(cell.xz + cell.y * 0.37 + floor(vd.xz * 5.0) * 13.1);
    float sp = smoothstep(0.9965, 0.9995, h) * (1.0 - vMix.z) * (1.0 - vMix.x * 0.7) * smoothstep(60.0, 8.0, length(cameraPosition - vWP));
    totalEmissiveRadiance += vec3(0.9, 0.95, 1.0) * sp * 1.6 * uSpark; }`);
    sh.fragmentShader = fs;
  };
  m.customProgramCacheKey = () => 'win-terr-' + key;
  WM['terr' + key] = m; WM.spark = u.uSpark; return m;
}
function initWinter() {
  if (WM.ready) return;
  initFarm(); initHouses();
  Object.assign(WM, {
    tree: std({ vertexColors: true, roughness: 0.9, flatShading: true }),
    vc: std({ vertexColors: true, roughness: 0.8 }), plain: std({ color: '#ffffff', roughness: 0.85 }),
    vcf: std({ vertexColors: true, roughness: 0.85, flatShading: true }),
    cap: std({ color: '#f4f8ff', roughness: 0.92 }),
    icicle: std({ color: '#d9efff', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.82, emissive: '#5f8fbf', emissiveIntensity: 0.25 }),
    blueice: std({ color: '#8cc3ea', roughness: 0.12, metalness: 0, transparent: true, opacity: 0.9, emissive: '#2c6a9e', emissiveIntensity: 0.35, flatShading: true }),
    ice: std({ color: '#a8c7de', roughness: 0.2, metalness: 0.05 }),
    darkice: std({ color: '#4d6f8a', roughness: 0.04, metalness: 0.1 }),
    water: std({ color: '#1d3442', roughness: 0.02, metalness: 0.2 }),
    wood: std({ color: '#7a5232', roughness: 0.85 }), woodL: std({ color: '#a9794a', roughness: 0.8 }), woodD: std({ color: '#4a3220', roughness: 0.9 }),
    iron: std({ color: '#1f2a24', roughness: 0.5, metalness: 0.6 }), steel: std({ color: '#8a929c', roughness: 0.4, metalness: 0.8 }),
    red: std({ color: '#c8102e', roughness: 0.6 }), white: std({ color: '#f2f2f0', roughness: 0.7 }), orange: std({ color: '#ff6a1a', roughness: 0.5 }),
    bulb: new THREE.MeshBasicMaterial({ vertexColors: false, color: '#ffffff' }),
    lampOn: new THREE.MeshBasicMaterial({ color: '#ffd9a0' }),
    flame: new THREE.MeshBasicMaterial({ color: '#ffb24a' }),
    win: FARM.m.win.clone(),
    star: std({ color: '#ffd36a', emissive: '#ffb030', emissiveIntensity: 2.2, roughness: 0.4 }),
    concrete: std({ color: '#c9ccd0', roughness: 0.9 }),
    tent: std({ color: '#d43a2a', roughness: 0.8, side: THREE.DoubleSide }),
    cloth: std({ color: '#ffffff', roughness: 0.8, side: THREE.DoubleSide, vertexColors: true })
  });
  WM.win.emissive.set('#ffb45a'); WM.win.emissiveIntensity = 1.6;
  initWinterGeo();
  WM.ready = true;
}

// ---------- Geometri ----------
const WG = {};
function coneTier(r, h, y, seg, seed, col) { const g = nonIdx(new THREE.ConeGeometry(r, h, seg, 2, false)); g.rotateY(seed * 1.7); jitter(g, r * 0.16, seed * 13 + 1); g.translate(0, y + h / 2, 0); return paintGeo(g, col); }
function snowSpruceGeo(seed, tiers = 6, H = 6.2, R = 1.7) {
  const parts = [], r = rng(seed * 101 + 7), green = new THREE.Color('#1f4a2c'), greenD = new THREE.Color('#173a23'), snow = WC.snow;
  parts.push(paintGeo(nonIdx(at(new THREE.CylinderGeometry(0.09, 0.16, 1.2, 6), 0, 0.6)), '#4a3322'));
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1), y = 0.55 + t * H * 0.74, rr = R * (1 - t * 0.8) * (0.92 + r() * 0.16), h = H * 0.3 * (1 - t * 0.35);
    parts.push(coneTier(rr, h, y, 10, seed * 10 + i, (i & 1) ? green : greenD));
    const sh = h * 0.5, sg = coneTier(rr * 0.82, sh, y + h - sh * 0.92, 10, seed * 10 + i + 5, snow); sg.scale(1, 0.92, 1); parts.push(sg);
  }
  parts.push(paintGeo(nonIdx(at(new THREE.ConeGeometry(0.16, 0.5, 6), 0, 0.55 + H * 0.74 + H * 0.22)), snow));
  return mergeGeometries(parts, false);
}
function birchGeo(seed) {
  const parts = [], r = rng(seed * 31 + 3), H = 5.2 + r() * 1.5;
  const tr = nonIdx(new THREE.CylinderGeometry(0.06, 0.13, H, 7, 6)); tr.translate(0, H / 2, 0);
  { const p = tr.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const y = p.getY(i), d = Math.sin(y * 9 + seed) > 0.75 || y < 0.4 ? 0.2 : 0.93; a[i * 3] = d; a[i * 3 + 1] = d; a[i * 3 + 2] = d * 0.97; } tr.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
  parts.push(tr);
  for (let i = 0; i < 9; i++) { const y = H * (0.45 + 0.5 * r()), a = r() * 6.28, L = 0.8 + r() * 1.1, b = segGeo([0, y, 0], [Math.cos(a) * L, y + L * (0.6 + r() * 0.5), Math.sin(a) * L], 0.025, 4); parts.push(paintGeo(nonIdx(b), '#5a3d38')); }
  for (let i = 0; i < 7; i++) { const g = nonIdx(new THREE.IcosahedronGeometry(0.42 + r() * 0.3, 0)); g.scale(1, 1.3, 1); g.translate((r() - 0.5) * 1.6, H * (0.62 + r() * 0.36), (r() - 0.5) * 1.6); snowTop(g, '#8d7d84', 0.5, seed + i); parts.push(g); }
  return mergeGeometries(parts, false);
}
function personGeo(pose) {
  // Tre deler: jakke (farges per person), lue og votter (farges), resten (fast farge)
  const J = [], H = [], F = [], sit = pose === 'sit', skin = '#f1c7a5', pants = '#2b2f3a', boot = '#26221f';
  const hipY = sit ? 0.5 : 0.92;
  if (sit) { for (const z of [-0.11, 0.11]) { F.push(paintGeo(nonIdx(segGeo([0, hipY, z], [0.45, hipY - 0.02, z], 0.08, 6)), pants)); F.push(paintGeo(nonIdx(segGeo([0.45, hipY - 0.02, z], [0.5, 0.1, z], 0.07, 6)), pants)); F.push(paintGeo(nonIdx(at(new THREE.BoxGeometry(0.22, 0.12, 0.12), 0.56, 0.06, z)), boot)); } }
  else for (const z of [-0.11, 0.11]) { F.push(paintGeo(nonIdx(segGeo([0, hipY, z], [0, 0.12, z], 0.085, 6)), pants)); F.push(paintGeo(nonIdx(at(new THREE.BoxGeometry(0.24, 0.13, 0.13), 0.04, 0.065, z)), boot)); }
  const tb = nonIdx(new THREE.CylinderGeometry(0.2, 0.24, 0.62, 10)); tb.translate(0, hipY + 0.31, 0); J.push(paintGeo(tb, '#ffffff'));
  const sh = nonIdx(new THREE.SphereGeometry(0.21, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2)); sh.scale(1, 0.55, 1); sh.translate(0, hipY + 0.62, 0); J.push(paintGeo(sh, '#ffffff'));
  for (const z of [-0.27, 0.27]) { J.push(paintGeo(nonIdx(segGeo([0, hipY + 0.6, z], [0.12, hipY + 0.2, z * 1.1], 0.065, 6)), '#ffffff')); H.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(0.075, 8, 6), 0.13, hipY + 0.17, z * 1.1)), '#ffffff')); }
  F.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(0.15, 12, 9), 0, hipY + 0.86)), skin));
  F.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(0.035, 6, 4), 0.15, hipY + 0.84)), '#e8a08a'));
  const hat = nonIdx(new THREE.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2)); hat.scale(1, 1.15, 1); hat.translate(0, hipY + 0.88, 0); H.push(paintGeo(hat, '#ffffff'));
  H.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(0.065, 8, 6), 0, hipY + 1.08)), '#f4f4f4'));
  H.push(paintGeo(nonIdx(at(new THREE.TorusGeometry(0.13, 0.035, 6, 14).rotateX(Math.PI / 2), 0, hipY + 0.74)), '#ffffff'));
  return { J: mergeGeometries(J, false), H: mergeGeometries(H, false), F: mergeGeometries(F, false) };
}
function initWinterGeo() {
  WG.spruce = [1, 2, 3].map(s => snowSpruceGeo(s));
  WG.spruceS = snowSpruceGeo(9, 4, 4.2, 1.5);
  WG.birch = [1, 2].map(s => birchGeo(s));
  WG.rock = (() => { const g = nonIdx(DG.rock.clone()); return snowTop(g, '#6d6f75', 0.42, 3); })();
  WG.far = (() => { const g = mergeGeometries([paintGeo(nonIdx(at(new THREE.ConeGeometry(1.5, 3.2, 6), 0, 2.2)), '#203e2a'), paintGeo(nonIdx(at(new THREE.ConeGeometry(1.05, 2.2, 6), 0, 3.9)), '#e9f0fb'), paintGeo(nonIdx(at(new THREE.ConeGeometry(0.7, 1.6, 6), 0, 4.9)), '#203e2a'), paintGeo(nonIdx(at(new THREE.ConeGeometry(0.5, 1.2, 6), 0, 5.5)), '#f2f6ff')], false); return g; })();
  // Brøytestikke: trestang med oransje topp og refleks
  WG.pole = mergeGeometries([paintGeo(nonIdx(at(new THREE.CylinderGeometry(0.022, 0.03, 2.4, 5), 0, 1.2)), '#b08a52'), paintGeo(nonIdx(at(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 6), 0, 2.2)), '#ff5a14'), paintGeo(nonIdx(at(new THREE.CylinderGeometry(0.032, 0.032, 0.08, 6), 0, 1.92)), '#f0f4ff')], false);
  WG.snowman = (() => {
    const p = [], w = WC.snow;
    p.push(paintGeo(nonIdx(jitter(at(new THREE.SphereGeometry(0.55, 14, 10), 0, 0.48), 0.04, 3)), w), paintGeo(nonIdx(jitter(at(new THREE.SphereGeometry(0.4, 12, 9), 0, 1.25), 0.03, 4)), w), paintGeo(nonIdx(at(new THREE.SphereGeometry(0.29, 12, 9), 0, 1.82)), w));
    for (const [y, z] of [[1.9, -0.1], [1.9, 0.1]]) p.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(0.035, 6, 4), 0.27, y, z)), '#111111'));
    for (const y of [1.15, 1.3, 1.45]) p.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(0.04, 6, 4), 0.39, y, 0)), '#111111'));
    p.push(paintGeo(nonIdx(at(new THREE.ConeGeometry(0.045, 0.32, 8).rotateZ(-Math.PI / 2), 0.43, 1.82, 0)), '#ff7a1a'));
    p.push(paintGeo(nonIdx(segGeo([0, 1.35, 0.32], [0.1, 1.75, 0.85], 0.025, 4)), '#5a3a22'), paintGeo(nonIdx(segGeo([0, 1.35, -0.32], [0.15, 1.6, -0.88], 0.025, 4)), '#5a3a22'));
    const hat = nonIdx(new THREE.SphereGeometry(0.25, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2)); hat.scale(1, 1.2, 1); hat.translate(0, 1.95, 0); p.push(paintGeo(hat, '#c8102e'));
    p.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(0.08, 8, 6), 0, 2.27)), '#ffffff'), paintGeo(nonIdx(at(new THREE.TorusGeometry(0.27, 0.06, 6, 16).rotateX(Math.PI / 2), 0, 1.6)), '#c8102e'));
    return mergeGeometries(p, false);
  })();
  WG.bale = (() => { const g = nonIdx(DG.bale.clone()); return paintGeo(g, '#eef3f2'); })();
  WG.post = mergeGeometries([paintGeo(nonIdx(at(new THREE.BoxGeometry(0.1, 1.2, 0.1), 0, 0.6)), '#6b4a2e'), paintGeo(nonIdx(at(new THREE.BoxGeometry(0.16, 0.1, 0.16), 0, 1.24)), WC.snow)], false);
  WG.rail = (() => { const g = new THREE.BoxGeometry(1, 0.08, 0.05); g.translate(0.5, 0, 0); return paintGeo(nonIdx(g), '#7a5434'); })();
  WG.picket = mergeGeometries([paintGeo(nonIdx(at(new THREE.BoxGeometry(0.06, 0.9, 0.025), 0, 0.45)), '#f4f2ec'), paintGeo(nonIdx(at(new THREE.BoxGeometry(0.09, 0.06, 0.05), 0, 0.93)), WC.snow)], false);
  WG.lamp = mergeGeometries([paintGeo(nonIdx(at(new THREE.CylinderGeometry(0.06, 0.1, 3.8, 8), 0, 1.9)), '#1d2622'), paintGeo(nonIdx(at(new THREE.CylinderGeometry(0.16, 0.12, 0.12, 8), 0, 3.85)), '#1d2622'), paintGeo(nonIdx(at(new THREE.ConeGeometry(0.3, 0.3, 8), 0, 4.45)), '#1d2622'), paintGeo(nonIdx(at(new THREE.ConeGeometry(0.31, 0.12, 8), 0, 4.62)), WC.snow)], false);
  WG.lampHead = at(new THREE.CylinderGeometry(0.2, 0.15, 0.38, 8), 0, 4.1);
  WG.torch = mergeGeometries([paintGeo(nonIdx(at(new THREE.CylinderGeometry(0.035, 0.045, 1.4, 6), 0, 0.7)), '#4a3220'), paintGeo(nonIdx(at(new THREE.CylinderGeometry(0.07, 0.05, 0.22, 8), 0, 1.45)), '#2a2018')], false);
  WG.flame = at(new THREE.ConeGeometry(0.09, 0.32, 7), 0, 1.7);
  WG.bulb = new THREE.SphereGeometry(0.06, 6, 4);
  WG.cube = new THREE.BoxGeometry(1, 1, 1);
  WG.person = { stand: personGeo('stand'), sit: personGeo('sit') };
  WG.sled = mergeGeometries([paintGeo(nonIdx(at(new THREE.BoxGeometry(0.9, 0.06, 0.45), 0, 0.2)), '#b8402e'), ...[-0.2, 0.2].map(z => paintGeo(nonIdx(segGeo([-0.45, 0.06, z], [0.5, 0.06, z], 0.02, 4)), '#2b2b2b')), ...[-0.3, 0.3].map(x => paintGeo(nonIdx(at(new THREE.BoxGeometry(0.05, 0.14, 0.45), x, 0.12)), '#b8402e')), paintGeo(nonIdx(segGeo([0.5, 0.06, -0.2], [0.58, 0.2, 0], 0.02, 4)), '#2b2b2b'), paintGeo(nonIdx(segGeo([0.5, 0.06, 0.2], [0.58, 0.2, 0], 0.02, 4)), '#2b2b2b')], false);
  WG.reindeer = (() => {
    const b = [], body = '#7d6f63', dark = '#4a4038', light = '#e9e2d6';
    b.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(1, 12, 9).scale(0.62, 0.36, 0.3), 0, 1.0)), body));
    b.push(paintGeo(nonIdx(at(new THREE.SphereGeometry(1, 8, 6).scale(0.2, 0.24, 0.25), -0.55, 1.02)), light));
    b.push(paintGeo(nonIdx(segGeo([0.45, 1.1, 0], [0.72, 1.45, 0], 0.13, 7)), light));
    b.push(paintGeo(nonIdx(at(new THREE.BoxGeometry(0.34, 0.17, 0.16), 0.84, 1.48)), body));
    for (const [x, z] of [[0.38, 0.14], [0.38, -0.14], [-0.38, 0.14], [-0.38, -0.14]]) b.push(paintGeo(nonIdx(segGeo([x, 0.9, z], [x + 0.03, 0.02, z], 0.045, 5)), dark));
    for (const z of [-1, 1]) { const A = [0.74, 1.56, 0.06 * z], B = [0.62, 2.05, 0.3 * z], Cq = [0.4, 2.3, 0.42 * z]; b.push(paintGeo(nonIdx(segGeo(A, B, 0.025, 4)), '#d8c8a8'), paintGeo(nonIdx(segGeo(B, Cq, 0.02, 4)), '#d8c8a8'), paintGeo(nonIdx(segGeo(B, [0.86, 2.18, 0.36 * z], 0.018, 4)), '#d8c8a8'), paintGeo(nonIdx(segGeo([0.68, 1.82, 0.17 * z], [0.92, 1.9, 0.2 * z], 0.016, 4)), '#d8c8a8')); }
    return mergeGeometries(b, false);
  })();
}
// Folk: tre instanserte deler med egne farger på jakke og lue
const JACKETS = ['#c8102e', '#1f6fe0', '#2a9d5c', '#ffb000', '#7b4dff', '#ff6a1a', '#12a4a4', '#e84a8a', '#2b3a67', '#f4f4f4'].map(c => new THREE.Color(c));
const HATS = ['#ffffff', '#c8102e', '#ffd23f', '#1f6fe0', '#2a9d5c', '#ff7aa8', '#202020'].map(c => new THREE.Color(c));
function crowd(list, pose, parent, cast = true) {
  if (!list.length) return null;
  const G = WG.person[pose], ms = ['J', 'H', 'F'].map(k => { const m = new THREE.InstancedMesh(G[k], WM.vc, list.length); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m; });
  const o = { list, ms, set(i, it) { _e.set(it.rx || 0, it.ry || 0, it.rz || 0, 'YXZ'); _q.setFromEuler(_e); _p.set(it.x, it.y, it.z); _s.setScalar(it.s || 1); _m4.compose(_p, _q, _s); for (const m of ms) m.setMatrixAt(i, _m4); }, commit() { for (const m of ms) m.instanceMatrix.needsUpdate = true; } };
  list.forEach((it, i) => { o.set(i, it); ms[0].setColorAt(i, it.j || JACKETS[i % JACKETS.length]); ms[1].setColorAt(i, it.h || HATS[(i * 3) % HATS.length]); ms[2].setColorAt(i, _white); });
  for (const m of ms) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  return o;
}

// ================= Bitene av vinterløypa =================
const UW_HI = (() => { const tr = []; for (let u = -5; u <= 5.001; u += 0.5) tr.push(+u.toFixed(2)); const sd = [5.25, 5.6, 6.0, 6.4, 6.8, 7.3, 7.8, 8.5, 9.3, 10.3, 11.5, 13, 15, 17.5, 20.5, 24, 28, 33, 39, 46, 54, 63, 73, 84, 96, 110]; return [...sd.slice().reverse().map(v => -v), ...tr, ...sd]; })();
const UW_LO = (() => { const tr = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5]; const sd = [5.3, 5.8, 6.4, 7.2, 8.3, 10, 12.5, 16, 21, 27, 35, 45, 58, 75, 92, 110]; return [...sd.slice().reverse().map(v => -v), ...tr, ...sd]; })();
const inZ = (s, a, b) => s > a && s < b;
function wZone(s) { return WT.tagAt(s); }
// Tetthet av skog langs løypa
function wForest(s) {
  const t = WT.tagAt(s);
  return t === 'forest' || t === 'jumpup' ? 1 : t === 'birch' ? 0.85 : t === 'shore' || t === 'shore2' ? 0.75 : t === 'outrun' || t === 'climb' ? 0.6 : t === 'sled' || t === 'sled2' ? 0.35 : t === 'gorge' || t === 'wbridge' ? 0.5 : t === 'drift' ? 0.3 : t === 'lake' ? 0.6 : t === 'lodge' ? 0.25 : t === 'vidde' ? 0.05 : t === 'jump' ? 0.7 : t === 'ascent' ? 0.16 : t === 'moraine' ? 0.02 : t === 'glacier' || t === 'ridge' || t === 'storm' || t === 'peak' ? 0 : 0.12;
}
function wTreeOK(s, u, y) {
  const a = Math.abs(u);
  if (WT.lakeK(s) > 0.05 && a < WT.lakeW(s, Math.sign(u)) + 7) return false;
  if (s > WT.J0 - 34 && s < WT.J1 + 26 && a < 24) return false;
  if (WT.riverK(s) > 0.05 && Math.abs(u - WT.riverU(s)) < 7) return false;
  if (s < 195 && a < 30) return false;
  for (const b of WT.BRS) if (s > b.F && s < b.J && Math.abs(u - WT.off(b, s)) < 10.5) return false;
  if (s > WT.SLED - 10 && s < WT.SLED + 150 && u > 8 && u < 52) return false;
  if (s > WT.LODGE - 30 && a < 34 && Math.abs(u + 26) < 14 && s < WT.LODGE_END + 40) return false;
  if (s > WT.S_END - 40 && a < 40) return false;
  return true;
}
function buildChunkWin(ci) {
  const pb = C.brId(); C.setBranchId(0);
  try { return buildChunkWin0(ci); } finally { C.setBranchId(pb); }
}
function buildChunkWin0(ci) {
  initWinter();
  const s0 = ci * CH, Q = QUAL[save.set.q], hi = Q.hires, tex = !!Q.tex && !!TEX.size;
  const r = rng(ci * 7919 + 23), grp = new THREE.Group(), disp = [], pick = a => a[(r() * a.length) | 0];
  let UL = hi ? UW_HI : UW_LO; const ds = hi ? 0.5 : 1, ns = Math.round(CH / ds);
  { const ex = []; for (const b of WT.BRS) { if (s0 + CH < b.F || s0 > b.J) continue; let mn = 1e9, mx = -1e9; for (let s = s0; s <= s0 + CH; s += 2) { const o = WT.off(b, s); mn = Math.min(mn, o); mx = Math.max(mx, o); } if (Math.max(Math.abs(mn), Math.abs(mx)) < 5.5) continue; for (let u = mn - 9.5; u <= mx + 9.5; u += hi ? 0.7 : 1.3) if (Math.abs(u) > 5.4) ex.push(+u.toFixed(2)); }
    if (ex.length) UL = [...UL, ...ex].sort((a, b) => a - b).filter((v, i, A) => i === 0 || v - A[i - 1] > 0.24); }
  const nu = UL.length;
  const BGc = new Map(), bgAt = s => { const k = Math.round(s); if (!BGc.has(k)) BGc.set(k, C.bgH(k)); return BGc.get(k); };
  const hy = (s, u) => Math.abs(u) <= 5.0 && !(s > WT.BR0 - 1.5 && s < WT.BR1 + 1.5) ? C.groundVis(s, u) : WT.side(s, u, bgAt(s));
  const col = new THREE.Color(), tmp = new THREE.Color();
  // ---- Bakken ----
  {
    const N = (ns + 1) * nu, pos = new Float32Array(N * 3), cols = new Float32Array(N * 3), uvs = new Float32Array(N * 2), mix = new Float32Array(N * 3), idx = [];
    const lakeY = WT.LAKEY();
    let k = 0;
    for (let i = 0; i <= ns; i++) {
      const s = s0 + i * ds; C.center(s, _c); const h = C.heading(s), sn = Math.sin(h), cs = Math.cos(h);
      const hz = s > WT.GLA - 60 && s < WT.RID + 60 ? WT.zone(s) : null, rc = WT.line(s), vil = s < 185, lk = WT.lakeK(s), jmp = s > WT.J0 + 6 && s < WT.J1, rk = WT.riverK(s), ru = WT.riverU(s), bed = WT.riverBed(s);
      for (let j = 0; j < nu; j++, k++) {
        const u = UL[j], a = Math.abs(u), y = hy(s, u);
        pos[k * 3] = _c.x - sn * u; pos[k * 3 + 1] = y; pos[k * 3 + 2] = _c.z + cs * u;
        uvs[k * 2] = u / 2.5; uvs[k * 2 + 1] = s / 2.5;
        const n1 = C.noise(s * 0.21 + u * 0.37) * 0.5 + 0.5, n2 = C.noise(s * 0.9 + u * 1.3 + 40) * 0.5 + 0.5, n3 = C.noise(s * 0.045 + u * 0.06 + 9) * 0.5 + 0.5;
        let road = 0, ice = 0, rock = 0, rb = null;
        for (const b of WT.BRS) if (s > b.F && s < b.J) { const o = WT.off(b, s); if (Math.abs(o) > 5.5 && Math.abs(u - o) < 5.05) rb = u - o; }
        col.copy(WC.snow).lerp(WC.snowB, smooth(0.45, 0.9, n3) * 0.6).multiplyScalar(0.96 + n1 * 0.06);
        if (rb !== null) {
          const du = Math.abs(rb), rut = Math.exp(-((du - 0.95) ** 2) / 0.07) * (0.6 + 0.4 * n2), mid = Math.exp(-(du * du) / 0.12);
          col.copy(WC.road).lerp(WC.rut, rut * 0.7).lerp(WC.snow, mid * 0.35 + smooth(4.2, 5.05, du) * 0.55).multiplyScalar(0.95 + n1 * 0.08); road = 0.6 + rut * 0.4;
        } else if (a < 5.05 && !jmp) {
          // Veien: hardpakket snø med hjulspor, mer slaps i bygda
          const du = Math.abs(u - rc), rut = Math.exp(-((du - 0.95) ** 2) / 0.07) * (0.6 + 0.4 * n2), mid = Math.exp(-(du * du) / 0.12);
          col.copy(WC.road).lerp(WC.rut, rut * (vil ? 0.95 : 0.7)).lerp(WC.snow, mid * 0.35 + smooth(4.2, 5.05, a) * 0.55).multiplyScalar(0.95 + n1 * 0.08);
          if (vil) col.lerp(WC.slush, rut * 0.35 * n2);
          road = 0.6 + rut * 0.4;
          const iw = WT.ice(s, u); if (iw > 0.05) { col.lerp(lk > 0.3 ? WC.lake : WC.ice, iw * 0.85).lerp(WC.snow, rut * 0.2 * lk); ice = iw * (lk > 0.3 ? 0.75 : 1); road *= 1 - iw * 0.8; }
          const dw = C.snowAt(s, u); if (dw > 0.02) { col.lerp(WC.snow, dw); road *= 1 - dw; ice *= 1 - dw; }
          if (hz) { col.lerp(WC.ice, 0.32 * hz.G); ice = Math.max(ice, 0.3 * hz.G); }
          // Sprekk i breen: blå is nedover i dypet
          const dep = C.prof(s) - y; if (dep > 0.25) { col.copy(WC.iceD).lerp(WC.ice, smooth(1.6, 0.3, dep) * 0.5).multiplyScalar(0.55 + 0.45 * smooth(2, 0.3, dep)); road = 0; ice = 1; }
        } else if (jmp && a < 18) {
          // Hoppbakken: preparert snø, litt blank i tilløpet
          const inrun = s < WT.LIP; col.copy(WC.snow).lerp(WC.snowB, n2 * 0.3); if (inrun && a < 1.6) { col.lerp(WC.ice, 0.35); ice = 0.35; }
        } else if (a >= 5.05) {
          // Brøytekanten er litt grå mot veien
          if (a < 5.6 && !jmp && lk < 0.3) col.lerp(WC.snowB, (1 - smooth(5.05, 5.6, a)) * 0.6);
          if (lk > 0.05 && y < lakeY + 0.25) { const pat = smooth(0.5, 0.7, C.noise(s * 0.05 + u * 0.07 + 3) * 0.5 + 0.5 + 0.15 * (n2 - 0.5)); col.copy(WC.lake).lerp(WC.iceD, (1 - pat) * (0.35 + 0.4 * n3)).lerp(WC.snow, pat * 0.9); ice = (1 - pat) * 0.95; }
          if (rk > 0.05 && Math.abs(u - ru) < 4.4 && y < bed + 0.7) { const pat = smooth(0.35, 0.7, n2); col.copy(WC.ice).lerp(WC.snow, pat * 0.7); ice = (1 - pat) * 0.9; }
        }
        cols[k * 3] = col.r; cols[k * 3 + 1] = col.g; cols[k * 3 + 2] = col.b;
        mix[k * 3] = road; mix[k * 3 + 1] = ice; mix[k * 3 + 2] = rock;
      }
    }
    for (let i = 0; i < ns; i++) for (let j = 0; j < nu - 1; j++) { const a = i * nu + j, b = (i + 1) * nu + j; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const nb = new Uint8Array(N); for (let i = 0; i <= ns; i++) { const s = s0 + i * ds; for (const b of WT.BRS) if (s > b.F && s < b.J) { const o = WT.off(b, s); if (Math.abs(o) > 0.5) for (let j = 0; j < nu; j++) if (Math.abs(UL[j] - o) < 9) nb[i * nu + j] = 1; } }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    // Bratte skrenter blir bart berg, snø ligger igjen på hyllene
    const nr = g.attributes.normal;
    for (let q = 0; q < N; q++) {
      const aq = Math.abs(UL[q % nu]); if (aq < 8.4 || nb[q]) continue;
      const ny = nr.getY(q), rk2 = smooth(0.78, 0.6, ny + 0.05 * Math.sin(pos[q * 3] * 0.3 + pos[q * 3 + 2] * 0.2)) * smooth(8.4, 10, aq);
      if (rk2 > 0.01) { tmp.copy(WC.rock).lerp(WC.rockD, 0.5 + 0.5 * Math.sin(pos[q * 3 + 1] * 1.3)); col.setRGB(cols[q * 3], cols[q * 3 + 1], cols[q * 3 + 2]).lerp(tmp, rk2); cols[q * 3] = col.r; cols[q * 3 + 1] = col.g; cols[q * 3 + 2] = col.b; mix[q * 3 + 2] = rk2; mix[q * 3 + 1] *= 1 - rk2; }
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3)); g.setAttribute('aMix', new THREE.BufferAttribute(mix, 3));
    const m = new THREE.Mesh(g, winTerrainMat(tex)); m.receiveShadow = true; grp.add(m); disp.push(g);
  }
  const P3 = new V3(), place = (s, u, y) => { trackPos(s, u, y, P3); return { x: P3.x, y: P3.y, z: P3.z }; };
  const trees = [[], [], []], birches = [[], []], fars = [], rocks = [], poles = [], markers = [], posts = [], rails = [], bales = [], pickets = [], lamps = [], heads = [], torches = [], flames = [], glows = [], bulbs = [];
  const fz = wForest(s0 + CH / 2);
  // ---- Trær ----
  const nT = Math.round(44 * fz * Q.deco * (hi ? 1 : 0.7));
  for (let q = 0; q < nT; q++) {
    const s = s0 + r() * CH, sd = r() < 0.5 ? -1 : 1, u = sd * (8.2 + Math.pow(r(), 0.85) * 34), y = hy(s, u);
    if (!wTreeOK(s, u, y)) continue;
    const p = place(s, u, y - 0.15), sc = 0.7 + r() * 0.75, b = WT.tagAt(s) === 'birch' ? 0.7 : WT.tagAt(s) === 'vidde' ? 0.9 : 0.15;
    if (r() < b) birches[(r() * 2) | 0].push({ ...p, s: sc * (WT.tagAt(s) === 'vidde' ? 0.45 : 0.95), ry: r() * 6, rx: (r() - 0.5) * 0.08, rz: (r() - 0.5) * 0.08 });
    else trees[(r() * 3) | 0].push({ ...p, s: sc, sy: sc * (0.9 + r() * 0.3), ry: r() * 6, c: tmp.setScalar(0.82 + r() * 0.22).clone() });
  }
  const nF = Math.round(70 * fz * (hi ? 1 : 0.6));
  for (let q = 0; q < nF; q++) { const s = s0 + r() * CH, sd = r() < 0.5 ? -1 : 1, u = sd * (42 + r() * 66), y = hy(s, u); if (!wTreeOK(s, u, y)) continue; fars.push({ ...place(s, u, y - 0.2), s: 1 + r() * 0.9, ry: r() * 6, c: tmp.setScalar(0.75 + r() * 0.3).clone() }); }
  // ---- Steiner med snøhette ----
  const tg0 = WT.tagAt(s0), nR = Math.round((tg0 === 'vidde' || tg0 === 'gorge' ? 10 : tg0 === 'moraine' ? 22 : tg0 === 'ridge' || tg0 === 'storm' ? 14 : tg0 === 'peak' ? 8 : tg0 === 'ascent' ? 8 : 4) * Q.deco);
  for (let q = 0; q < nR; q++) { const s = s0 + r() * CH, u = (r() < 0.5 ? -1 : 1) * (8 + r() * 30), y = hy(s, u); if (!wTreeOK(s, u, y)) continue; rocks.push({ ...place(s, u, y - 0.15), s: 0.4 + r() * 1.1, sy: 0.4 + r() * 0.9, ry: r() * 6, rx: r() * 0.3 }); }
  // ---- Brøytestikker langs veien ----
  const noPole = s => s < 195 || inZ(s, WT.LK0 - 12, WT.LK1 + 12) || inZ(s, WT.J0 - 8, WT.J1 + 6) || inZ(s, WT.BR0 - 6, WT.BR1 + 6) || inZ(s, WT.LODGE - 70, WT.LODGE_END + 40) || s > WT.S_END - 30;
  for (let s = Math.ceil(s0 / 11) * 11; s < s0 + CH; s += 11) {
    const sd = (Math.round(s / 11) & 1) ? 1 : -1; if (noPole(s)) continue;
    const tgp = WT.tagAt(s), u = sd * (6.85 + 0.2 * C.noise(s * 0.3)), tall = tgp === 'vidde' || tgp === 'drift' ? 1.35 : s > WT.ASC ? 1.6 : 1;
    poles.push({ ...place(s, u, hy(s, u) - 0.35), s: 1, sy: tall, ry: r() * 6, rx: (r() - 0.5) * 0.1, rz: (r() - 0.5) * 0.1 });
  }
  for (const b of WT.BRS) for (let s = Math.ceil(s0 / 11) * 11; s < s0 + CH; s += 11) { if (s < b.F + 20 || s > b.J - 20) continue; const o = WT.off(b, s); if (Math.abs(o) < 9) continue; const sd = (Math.round(s / 11) & 1) ? 1 : -1, u = o + sd * 6.85; if (Math.abs(u) < 8) continue; poles.push({ ...place(s, u, hy(s, u) - 0.35), s: 1, ry: r() * 6, rx: (r() - 0.5) * 0.1, rz: (r() - 0.5) * 0.1 }); }
  // ---- Isveien: små graner som merker veien over vannet ----
  for (let s = Math.ceil(s0 / 13) * 13; s < s0 + CH; s += 13) if (inZ(s, WT.LK0 + 6, WT.LK1 - 6)) for (const sd of [-1, 1]) { const u = sd * 6.3; markers.push({ ...place(s + sd * 3, u, WT.LAKEY() - 0.05), s: 0.32 + r() * 0.08, ry: r() * 6, c: _white }); }
  // ---- Gården: gjerde med snø på stolpene, rundballer i plast ----
  if (s0 + CH > 190 && s0 < 335) {
    for (let s = Math.ceil(s0 / 3) * 3; s < s0 + CH; s += 3) if (s > 195 && s < 326) for (const sd of [-1, 1]) {
      const u = sd * 9.5, p0 = place(s, u, hy(s, u) - 0.1), p1 = place(s + 3, u, hy(s + 3, u) - 0.1);
      posts.push({ ...p0, s: 1, ry: -C.heading(s) });
      const dir = new V3(p1.x - p0.x, p1.y - p0.y, p1.z - p0.z), L = dir.length(); dir.multiplyScalar(1 / L); const qq = new THREE.Quaternion().setFromUnitVectors(XV, dir);
      for (const hh of [0.55, 0.95]) rails.push({ x: p0.x, y: p0.y + hh, z: p0.z, q: qq, s: 1, sx: L });
    }
    for (let q = 0; q < 5; q++) { const s = s0 + r() * CH, u = (r() < 0.5 ? -1 : 1) * (16 + r() * 30); if (s < 200 || s > 320) continue; bales.push({ ...place(s, u, hy(s, u) + 0.42), s: 1, ry: r() * 6 }); }
  }
  // ---- Bygda: lyktestolper, lysslynger over gata, hus og stakittgjerder ----
  if (s0 < 185) {
    for (let s = Math.ceil((s0 - 15) / 30) * 30 + 15; s < s0 + CH; s += 30) if (s > -70 && s < 180) for (const sd of [-1, 1]) {
      const u = sd * 6.9, y = hy(s, u) - 0.1, p = place(s, u, y); lamps.push({ ...p, s: 1, ry: 0 }); heads.push({ ...p, s: 1 });
      glows.push({ ...place(s, u, y + 4.1), c: GL_WARM, s: 2.2, k: 1 });
    }
    for (let s = Math.ceil((s0 + 5) / 25) * 25 - 5; s < s0 + CH; s += 25) if (s > -60 && s < 176) {
      const A = place(s, -7.6, hy(s, -7.6) + 5.6), B = place(s, 7.6, hy(s, 7.6) + 5.6), n = 26, BC = [new THREE.Color('#ff3b30'), new THREE.Color('#ffd23f'), new THREE.Color('#34c759'), new THREE.Color('#0a84ff'), new THREE.Color('#ffffff')];
      for (const sd of [-1, 1]) lamps.push({ ...place(s, sd * 7.6, hy(s, sd * 7.6) - 0.1), s: 1, sy: 1.35, ry: 0 });
      for (let q = 1; q < n; q++) { const t = q / n, x = A.x + (B.x - A.x) * t, z = A.z + (B.z - A.z) * t, yy = A.y + (B.y - A.y) * t - 1.1 * Math.sin(t * Math.PI); const c = BC[q % BC.length]; bulbs.push({ x, y: yy, z, s: 1, c }); if (q % 2 === 0) glows.push({ x, y: yy, z, c, s: 0.55, k: 0.9 }); }
    }
    for (let s = Math.ceil(s0 / 0.5) * 0.5; s < s0 + CH; s += 0.45) if (s > -50 && s < 172 && (Math.floor((s + 500) / 22) % 2 === 0)) for (const sd of [-1, 1]) pickets.push({ ...place(s, sd * 10.5, hy(s, sd * 10.5) - 0.05), s: 1, ry: -C.heading(s) + Math.PI / 2 });
    // Hus langs gata
    if (r() < 0.9) for (const sd of [-1, 1]) {
      const s = s0 + 6 + r() * (CH - 12), u = sd * (15 + r() * 5); if (s < -60 || s > 172 || (sd < 0 && s > 95 && s < 150) || (sd > 0 && s > 45 && s < 75)) continue;
      const kind = pick(['white', 'yellow', 'cottage', 'cabin', 'white', 'cottage']), b = winterHouse(kind);
      seatTrack(b, s, u, sd > 0 ? Math.PI : 0, hy); grp.add(b);
      if (b.userData.glow) for (const gp of b.userData.glow) { const v = gp.clone().applyMatrix4(b.updateMatrixWorld(true) || b.matrixWorld); glows.push({ x: v.x, y: v.y, z: v.z, c: GL_WARM, s: 1.1, k: 0.6 }); }
    }
  }
  // ---- Fakler mot fjellstua ----
  for (let s = Math.ceil(s0 / 9) * 9; s < s0 + CH; s += 9) if ((s > WT.LODGE - 110 && s < WT.LODGE_END + 30) || (s > WT.S_END - 60 && s < WT.S_END + 20)) for (const sd of [-1, 1]) {
    const u = sd * 6.4, y = hy(s, u) - 0.2, p = place(s, u, y); torches.push({ ...p, s: 1, ry: 0 }); flames.push({ ...p, s: 1 }); glows.push({ ...place(s, u, y + 1.72), c: GL_FIRE, s: 1.6, k: 1.2, f: 1 + r() * 9 });
  }
  // ---- Hinder: snømenn, hoppkanter av snø, isskruger ----
  const k0 = Math.floor(s0 / C.SEG) - 1, snowmen = [], seracs = [];
  for (let kk = k0; kk <= k0 + 2; kk++) for (const f of C.featList(kk)) {
    if (f.s0 < s0 || f.s0 >= s0 + CH) continue;
    if (f.type === 'boulder') { rocks.push({ ...place(f.s0, f.u, C.prof(f.s0) - 0.08), sx: f.W * 0.52, sy: f.H * 1.3, sz: f.L * 0.55, ry: -C.heading(f.s0) + Math.PI / 2, rx: 0 }); continue; }
    if (f.type === 'crev') {
      // Isflak langs kantene og to røde stikker som varsler om sprekken
      for (let q = 0; q < 10; q++) { const uu = f.u + (r() - 0.5) * f.W, ss = f.s0 + (r() < 0.5 ? -0.2 : f.L + 0.3) + (r() - 0.5) * 0.4; seracs.push({ ...place(ss, uu, C.groundVis(ss, uu) - 0.05), s: 0.2 + r() * 0.25, sy: 0.15 + r() * 0.2, ry: r() * 6, rx: r() * 0.5, rz: r() * 0.5 }); }
      for (const e of [-1, 1]) { const uu = f.u + e * (f.W / 2 + 0.35); if (Math.abs(uu) < 7.5) poles.push({ ...place(f.s0 - 4, uu, hy(f.s0 - 4, uu) - 0.3), s: 1, sy: 1.3, ry: 0, rx: 0, rz: e * 0.08 }); }
      continue;
    }
    if (f.type === 'snowman') { const m = new THREE.Mesh(WG.snowman, WM.vc); trackPos(f.s0, f.u, C.prof(f.s0) - 0.05, m.position); m.rotation.y = -C.heading(f.s0) + Math.PI + (r() - 0.5) * 0.6; m.castShadow = true; m.receiveShadow = true; grp.add(m); snowmen.push({ k: f.k, s: f.s0, u: f.u, m }); if (WIN.hit && WIN.hit.has(f.k)) m.visible = false; }
    else if (f.type === 'ramp') buildSnowRamp(f, grp, disp);
    else if (f.type === 'whoops' && f.ridge) { for (let q = 0; q < 12; q++) { const uu = (r() - 0.5) * 13, ss = f.s0 + f.L / 2 + (r() - 0.5) * 1.2; const b = new THREE.Mesh(WG.cube, WM.blueice); const sc = 0.3 + r() * 0.5; trackPos(ss, uu, C.groundVis(ss, uu) + sc * 0.15, b.position); b.scale.set(sc * 1.4, sc * 0.6, sc); b.rotation.set(r() * 0.6, r() * 6, r() * 0.6); b.castShadow = true; grp.add(b); } }
  }
  // Breen: store blå isblokker (seracer) ute på sidene
  if (WT.tagAt(s0 + CH / 2) === 'glacier') for (let q = 0; q < Math.round(9 * Q.deco); q++) { const s = s0 + r() * CH, u = (r() < 0.5 ? -1 : 1) * (13 + r() * 42), y = hy(s, u); seracs.push({ ...place(s, u, y - 0.4), sx: 1.6 + r() * 2.6, sy: 1.2 + r() * 3.2, sz: 1.5 + r() * 2.2, ry: r() * 6, rx: (r() - 0.5) * 0.35, rz: (r() - 0.5) * 0.35 }); }
  for (const im of [inst(WG.spruce[0], WM.tree, trees[0], true), inst(WG.spruce[1], WM.tree, trees[1], true), inst(WG.spruce[2], WM.tree, trees[2], true), inst(WG.birch[0], WM.tree, birches[0], true), inst(WG.birch[1], WM.tree, birches[1], true),
    inst(WG.far, WM.tree, fars, false), inst(WG.rock, WM.vcf, rocks, true), inst(WG.cube, WM.blueice, seracs, true), inst(WG.pole, WM.vc, poles, true), inst(WG.spruceS, WM.tree, markers, true), inst(WG.post, WM.vc, posts, true), inst(WG.rail, WM.vc, rails, true), inst(WG.bale, WM.vc, bales, true),
    inst(WG.picket, WM.vc, pickets, true), inst(WG.lamp, WM.vc, lamps, true), inst(WG.lampHead, WM.lampOn, heads, false), inst(WG.torch, WM.vc, torches, true), inst(WG.flame, WM.flame, flames, false), inst(WG.bulb, WM.bulb, bulbs, false)]) {
    if (im) { grp.add(im); disp.push({ dispose: () => im.dispose() }); }
  }
  const gp = glowPoints(glows); if (gp) { grp.add(gp); disp.push(gp.geometry); }
  if (s0 <= C.STARTX + 16 && C.STARTX + 16 < s0 + CH) buildGate(C.STARTX + 16, 'START', true, grp, disp);
  const cc = trackPos(s0 + CH / 2, 0, C.prof(s0 + CH / 2), new V3());
  return { grp, disp, lod: null, vegFn: null, cx: cc.x, cz: cc.z, snowmen };
}
// Hoppkant laget av snø (barna har bygget den)
function buildSnowRamp(R, grp, disp) {
  const pos = [], col = [], Pq = (s, u, y) => trackPos(s, u, y, new V3()), top = d => R.H * Math.pow(d / R.L, 1.6), n = 12, ext = 1.2;
  const put = (vs, cl) => { for (const v of vs) { pos.push(v.x, v.y, v.z); col.push(cl.r, cl.g, cl.b); } }, quad = (a, b, c, d, cl) => put([a, b, c, a, c, d], cl);
  const sA = WC.snow, sB = WC.snowS;
  for (let i = 0; i < n; i++) {
    const d0 = R.L * i / n, d1 = R.L * (i + 1) / n, s0 = R.s0 + d0, s1 = R.s0 + d1, y0 = C.prof(s0), y1 = C.prof(s1), uL = R.u - R.W / 2, uR = R.u + R.W / 2;
    const a = Pq(s0, uL, y0 + top(d0)), b = Pq(s0, uR, y0 + top(d0)), c = Pq(s1, uR, y1 + top(d1)), d = Pq(s1, uL, y1 + top(d1));
    quad(a, b, c, d, i === n - 1 ? WC.ice : sA);
    quad(Pq(s0, uL - ext * top(d0) / R.H, y0 - 0.05), a, d, Pq(s1, uL - ext * top(d1) / R.H, y1 - 0.05), sB);
    quad(b, Pq(s0, uR + ext * top(d0) / R.H, y0 - 0.05), Pq(s1, uR + ext * top(d1) / R.H, y1 - 0.05), c, sB);
  }
  const sL = R.s0 + R.L, sG = sL + 0.9, uL = R.u - R.W / 2, uR = R.u + R.W / 2, yl = C.prof(sL) + R.H, yg = C.prof(sG) - 0.03;
  quad(Pq(sL, uL, yl), Pq(sL, uR, yl), Pq(sG, uR, yg), Pq(sG, uL, yg), sB);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, WM.vc); m.castShadow = true; m.receiveShadow = true; grp.add(m); disp.push(g);
}
// Hus med tykk snø på taket, istapper, lys i vinduene og adventsstake
const WHOUSE = {};
function winterHouse(kind) {
  if (!WHOUSE[kind]) {
    const src = kind === 'white' || kind === 'yellow' ? FARM.house[kind] : FARM[kind] || FARM.cottage, g = src.clone(true);
    g.traverse(o => { if (o.isMesh && o.material === FARM.m.win) o.material = WM.win; });
    const D = { white: [6.4, 5.2, 0.55 + 4.6, 2.5, 0.45], yellow: [6.4, 5.2, 0.55 + 4.6, 2.5, 0.45], cottage: [6.0, 4.4, 0.5 + 2.9, 2.0, 0.4], cabin: [5.4, 4.2, 0.4 + 2.5, 1.35, 0.45], barn: [7.5, 9, 0.6 + 3.6, 3.7, 0.35] }[kind] || [6, 4.4, 3.4, 2, 0.4];
    const [W, Dp, y0, rise, over] = D, th = 0.32;
    const sh = new THREE.Shape(); sh.moveTo(-W / 2 - over - 0.05, -0.02); sh.lineTo(0, rise + 0.08); sh.lineTo(W / 2 + over + 0.05, -0.02); sh.lineTo(W / 2 + over - 0.1, th * 0.4); sh.lineTo(0, rise + th + 0.05); sh.lineTo(-W / 2 - over + 0.1, th * 0.4); sh.closePath();
    const cg = new THREE.ExtrudeGeometry(sh, { depth: Dp + over * 2 + 0.1, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }); cg.translate(0, y0 + 0.02, -Dp / 2 - over - 0.05);
    const cap = new THREE.Mesh(cg, WM.cap); cap.castShadow = true; cap.receiveShadow = true; g.add(cap);
    // Istapper langs takskjegget
    const ic = [], rr = rng(W * 100);
    for (const sd of [-1, 1]) for (let z = -Dp / 2 - over + 0.2; z < Dp / 2 + over - 0.1; z += 0.22 + rr() * 0.2) { const L = 0.12 + rr() * rr() * 0.6, c = new THREE.ConeGeometry(0.035 + rr() * 0.02, L, 5); c.rotateX(Math.PI); c.translate(sd * (W / 2 + over - 0.05), y0 - 0.06 - L / 2, z); ic.push(c); }
    const icm = new THREE.Mesh(merge(ic), WM.icicle); g.add(icm);
    // Adventsstake i vinduet og en julestjerne
    const glow = [];
    if (kind !== 'barn') {
      const stake = new THREE.Group(), zF = kind === 'cabin' ? 4.2 / 2 + 0.09 : Dp / 2 + 0.1, xw = kind === 'white' || kind === 'yellow' ? -1.9 : kind === 'cabin' ? -1.3 : -1.8, yw = kind === 'white' || kind === 'yellow' ? 0.55 + 1.65 : kind === 'cabin' ? 1.85 : 2.0;
      const arc = new THREE.TorusGeometry(0.32, 0.03, 5, 16, Math.PI); arc.translate(0, -0.18, 0); stake.add(new THREE.Mesh(arc, WM.woodD));
      for (let q = 0; q < 7; q++) { const t = (q / 6) * Math.PI, b = new THREE.Mesh(WG.bulb, WM.lampOn); b.position.set(Math.cos(t) * 0.3, Math.sin(t) * 0.3 - 0.18 + 0.05, 0); b.scale.setScalar(0.7); stake.add(b); }
      stake.position.set(xw, yw, zF); g.add(stake); glow.push(new V3(xw, yw, zF + 0.2));
      const st = starMesh(0.28); st.position.set(-xw, yw + 0.2, zF + 0.02); g.add(st); glow.push(new V3(-xw, yw + 0.2, zF + 0.25));
    }
    g.userData.glow = glow;
    WHOUSE[kind] = g;
  }
  const c = WHOUSE[kind].clone(true); c.userData.glow = WHOUSE[kind].userData.glow; return c;
}
function starMesh(R) {
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? R * 0.45 : R; if (i) sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: R * 0.25, bevelEnabled: true, bevelSize: R * 0.06, bevelThickness: R * 0.06, bevelSegments: 1 }); g.translate(0, 0, -R * 0.12);
  return new THREE.Mesh(g, WM.star);
}

// ================= Faste ting langs vinterløypa (bygges én gang) =================
const wY = (s, u) => Math.abs(u) <= 5.0 ? C.groundVis(s, u) : WT.side(s, u, C.bgH(s));
const wP = (s, u, dy = 0) => trackPos(s, u, wY(s, u) + dy, new V3());
function wAdd(obj, s, u, dy = 0, ry = 0) { wP(s, u, dy).toArray().forEach((v, i) => obj.position.setComponent(i, v)); obj.rotation.y = -C.heading(s) + ry; WIN.grp.add(obj); return obj; }
function wShadow(o) { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }
function textTex(lines, w, h, bg, fg, font) { return canvasTex(w, h, (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((l, i) => { x.font = l.f || font; x.fillStyle = l.c || fg; x.fillText(l.t, W / 2, H * (i + 0.5) / lines.length + (l.dy || 0)); }); }); }
function clearWinWorld() {
  WIN.grp.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); });
  while (WIN.grp.children.length) WIN.grp.remove(WIN.grp.children[0]);
  WIN.upd = []; WIN.board = null; WIN.fw = null; WIN.snow = null; WIN.herd = null; WIN.crowd = null;
}
function buildWinWorld() {
  clearWinWorld();
  if (save.track !== 'winter') { WIN.grp.visible = false; WIN.built = false; W_AUR.value.set(0, 0, 0, 0); return; }
  initWinter(); WIN.grp.visible = true; WIN.built = true; WIN.hit = WIN.hit || new Set();
  WIN.jump.rec = (save.jump && save.jump[vtype]) || 0;
  wVillage(); wSledHill(); wLake(); wSkiJump(); wGorge(); wVidde(); wLodge(); wPeak(); wForkSigns(); wSnowfall(); wFireworks();
}
// ---------- Bygda: kirke, juletre og folk ----------
function wVillage() {
  const M = FARM.m;
  // Hvit trekirke med tårn og spir
  {
    const g = new THREE.Group(), W = 7.5, D = 15, H = 5.4;
    g.add(mk(at(boxUV(W + 0.3, 0.6, D + 0.3), 0, 0.3), M.stone));
    g.add(mk(at(boxUV(W, H, D), 0, 0.6 + H / 2), M.white));
    const rf = gableRoof(W, D, 3.4, 0.5, 0.25, [M.trim, M.roof]); rf.position.y = 0.6 + H; g.add(rf);
    const sh = new THREE.Shape(); sh.moveTo(-W / 2 - 0.55, -0.02); sh.lineTo(0, 3.48); sh.lineTo(W / 2 + 0.55, -0.02); sh.lineTo(W / 2 + 0.45, 0.14); sh.lineTo(0, 3.75); sh.lineTo(-W / 2 - 0.45, 0.14); sh.closePath();
    const cg = new THREE.ExtrudeGeometry(sh, { depth: D + 1.1, bevelEnabled: false }); cg.translate(0, 0.6 + H + 0.03, -D / 2 - 0.55); g.add(mk(cg, WM.cap));
    const gable = new THREE.Shape(); gable.moveTo(-W / 2, 0); gable.lineTo(0, 3.3); gable.lineTo(W / 2, 0); gable.closePath();
    const gg = new THREE.ExtrudeGeometry(gable, { depth: 0.05, bevelEnabled: false }); gg.translate(0, 0.6 + H, D / 2); g.add(mk(gg, M.white));
    const T = 3.6, TH = 10.5; g.add(mk(at(boxUV(T, TH, T), 0, 0.6 + TH / 2, -D / 2 - T / 2 + 0.2), M.white));
    const sp = new THREE.ConeGeometry(T * 0.78, 8.5, 8); sp.rotateY(Math.PI / 8); g.add(mk(at(sp, 0, 0.6 + TH + 4.25, -D / 2 - T / 2 + 0.2), M.roof));
    const sc = new THREE.ConeGeometry(T * 0.8, 2.2, 8); sc.rotateY(Math.PI / 8); g.add(mk(at(sc, 0, 0.6 + TH + 1.0, -D / 2 - T / 2 + 0.2), WM.cap));
    g.add(mk(at(new THREE.BoxGeometry(0.12, 1.3, 0.12), 0, 0.6 + TH + 9.1, -D / 2 - T / 2 + 0.2), MAT.gold), mk(at(new THREE.BoxGeometry(0.7, 0.12, 0.12), 0, 0.6 + TH + 9.3, -D / 2 - T / 2 + 0.2), MAT.gold));
    for (const sd of [-1, 1]) for (let z = -D / 2 + 2.5; z < D / 2 - 1; z += 3.2) addWin(g, sd * (W / 2 + 0.04), 0.6 + 2.6, z, 0.9, 2.1, sd * Math.PI / 2);
    addWin(g, 0, 0.6 + 6.5, -D / 2 - T + 0.15, 0.8, 1.2, Math.PI); g.add(mk(at(new THREE.BoxGeometry(1.4, 2.6, 0.1), 0, 0.6 + 1.3, D / 2 + 0.05), M.door));
    g.traverse(o => { if (o.isMesh && o.material === FARM.m.win) o.material = WM.win; });
    g.userData.fp = [W, D + 3.6, 0, -1.8]; wShadow(g); seatTrack(g, 122, -34, Math.PI / 2, wY); WIN.grp.add(g);
    const gl = []; for (const sd of [-1, 1]) for (let z = -D / 2 + 2.5; z < D / 2 - 1; z += 3.2) { const v = new V3(sd * (W / 2 + 0.6), 3.2, z).applyMatrix4(g.updateMatrixWorld(true) || g.matrixWorld); gl.push({ x: v.x, y: v.y, z: v.z, c: GL_WARM, s: 2.4, k: 0.55 }); }
    const gp = glowPoints(gl); if (gp) WIN.grp.add(gp);
    WIN.church = g.position.clone();
  }
  // Juletreet på torget med lys og stjerne i toppen
  {
    const g = new THREE.Group(), r = rng(11), H = 11, bulbs = [], gl = [];
    const tree = new THREE.Mesh(snowSpruceGeo(21, 8, H, 3.2), WM.tree); tree.castShadow = true; g.add(tree);
    const BC = ['#ff3b30', '#ffd23f', '#ffffff', '#ffb000', '#ff6ad5', '#40c4ff'].map(c => new THREE.Color(c));
    for (let i = 0; i < 170; i++) { const t = i / 170, y = 0.9 + t * H * 0.9, rad = 3.2 * (1 - t * 0.85) * 0.9 + 0.1, a = t * 34 + r() * 0.3; const c = BC[i % BC.length]; bulbs.push({ x: Math.cos(a) * rad, y, z: Math.sin(a) * rad, c }); }
    const im = new THREE.InstancedMesh(WG.bulb, WM.bulb, bulbs.length); bulbs.forEach((b, i) => { _m4.makeTranslation(b.x, b.y, b.z); _m4.scale(_s.setScalar(1.3)); im.setMatrixAt(i, _m4); im.setColorAt(i, b.c); }); g.add(im);
    const st = starMesh(0.75); st.position.y = H * 0.9 + 1.6; g.add(st); WIN.treeStar = st;
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(WG.cube, std({ color: ['#c8102e', '#1f6fe0', '#ffd23f', '#2a9d5c', '#7b4dff', '#ffffff'][i], roughness: 0.6 })); const sz = 0.5 + r() * 0.4; b.scale.set(sz, sz * 0.8, sz); b.position.set(Math.cos(i * 1.1) * 2.4, sz * 0.4, Math.sin(i * 1.1) * 2.4); b.rotation.y = r() * 6; b.castShadow = true; g.add(b); }
    wAdd(g, 60, 17.5, -0.1);
    g.updateMatrixWorld(true); for (const b of bulbs) if (r() < 0.5) { const v = new V3(b.x, b.y, b.z).applyMatrix4(g.matrixWorld); gl.push({ x: v.x, y: v.y, z: v.z, c: b.c, s: 0.7, k: 0.9 }); }
    const sv = st.position.clone().applyMatrix4(g.matrixWorld); gl.push({ x: sv.x, y: sv.y, z: sv.z, c: new THREE.Color('#ffd36a'), s: 6, k: 1.3 });
    const gp = glowPoints(gl); if (gp) WIN.grp.add(gp);
    WIN.upd.push((dt, t) => { st.rotation.y = t * 0.6; });
  }
  // Folk på torget, barn som bygger snømann og sparker
  {
    const r = rng(5), list = [];
    for (let i = 0; i < 12; i++) { const s = 46 + r() * 30, u = 10 + r() * 12, p = wP(s, u); list.push({ x: p.x, y: p.y - 0.05, z: p.z, ry: r() * 6, s: i < 4 ? 0.62 : 0.95 + r() * 0.1, b: r() * 6 }); }
    for (let i = 0; i < 6; i++) { const s = 100 + r() * 60, u = -(9 + r() * 4), p = wP(s, u); list.push({ x: p.x, y: p.y - 0.05, z: p.z, ry: -C.heading(s) + (r() < 0.5 ? 0 : Math.PI), s: 0.95, b: r() * 6, walk: { s, u, v: (r() < 0.5 ? 1 : -1) * (0.8 + r() * 0.4) } }); }
    const cr = crowd(list, 'stand', WIN.grp);
    WIN.upd.push((dt, t) => { list.forEach((it, i) => { if (it.walk) { it.walk.s += it.walk.v * dt; if (it.walk.s > 172 || it.walk.s < 90) it.walk.v *= -1; const p = wP(it.walk.s, it.walk.u); it.x = p.x; it.z = p.z; it.y = p.y - 0.05 + Math.abs(Math.sin(t * 5 + it.b)) * 0.04; it.ry = -C.heading(it.walk.s) + (it.walk.v > 0 ? 0 : Math.PI); } else { it.rz = Math.sin(t * 1.3 + it.b) * 0.04; } cr.set(i, it); }); cr.commit(); });
    const sm = new THREE.Mesh(WG.snowman, WM.vc); sm.castShadow = true; wAdd(sm, 40, 14, -0.05, Math.PI);
    const sm2 = new THREE.Mesh(WG.snowman, WM.vc); sm2.castShadow = true; sm2.scale.setScalar(0.8); wAdd(sm2, 145, -12.5, -0.05, 0.4);
    // Spark (sparkstøtting)
    const kick = mergeGeometries([...[-0.22, 0.22].map(z => paintGeo(nonIdx(segGeo([-1.3, 0.05, z], [0.6, 0.05, z], 0.02, 4)), '#30353a')), ...[-0.22, 0.22].map(z => paintGeo(nonIdx(segGeo([-0.6, 0.05, z], [-0.5, 1.1, z * 0.9], 0.02, 4)), '#30353a')), paintGeo(nonIdx(segGeo([-0.5, 1.1, -0.22], [-0.5, 1.1, 0.22], 0.02, 4)), '#30353a'),
      paintGeo(nonIdx(at(new THREE.BoxGeometry(0.45, 0.05, 0.45), 0.1, 0.55)), '#b8402e'), paintGeo(nonIdx(at(new THREE.BoxGeometry(0.05, 0.4, 0.45), -0.12, 0.75)), '#b8402e'), ...[-0.2, 0.2].map(z => paintGeo(nonIdx(segGeo([0.3, 0.05, z], [0.3, 0.55, z], 0.018, 4)), '#30353a'))], false);
    for (const [s, u, ry] of [[30, -9.5, 0.3], [88, 11, 2.2], [160, 12, 1.2]]) { const k = new THREE.Mesh(kick, WM.vc); k.castShadow = true; wAdd(k, s, u, -0.03, ry); }
  }
}
// ---------- Akebakken: barn som aker ned, går opp igjen ----------
function wSledHill() {
  const r = rng(17), list = [], sleds = [], lanes = [];
  for (let i = 0; i < 5; i++) lanes.push({ s: WT.SLED + 30 + i * 24 + r() * 6, ph: r(), top: 40 + r() * 6, bot: 11 + r() * 2, kid: list.length });
  for (const L of lanes) { list.push({ x: 0, y: 0, z: 0, s: 0.62, j: JACKETS[(L.kid * 3 + 1) % JACKETS.length] }); }
  const parents = [];
  for (let i = 0; i < 5; i++) { const s = WT.SLED + 40 + r() * 100, u = 46 + r() * 5, p = wP(s, u); parents.push({ x: p.x, y: p.y - 0.05, z: p.z, ry: -C.heading(s) - Math.PI / 2, s: 0.97 }); }
  const kids = crowd(list, 'sit', WIN.grp), kidsW = crowd(list.map(() => ({ x: 0, y: -50, z: 0, s: 0.62 })), 'stand', WIN.grp); crowd(parents, 'stand', WIN.grp);
  const sm = new THREE.InstancedMesh(WG.sled, WM.vc, lanes.length); sm.castShadow = true; sm.frustumCulled = false; WIN.grp.add(sm);
  const T = new V3(), T2 = new V3();
  WIN.upd.push((dt, t) => {
    lanes.forEach((L, i) => {
      const cyc = 16, ph = ((t / cyc + L.ph) % 1), down = ph < 0.28, k = down ? Math.pow(ph / 0.28, 1.7) : 1 - (ph - 0.28) / 0.72;
      const u = L.top + (L.bot - L.top) * (down ? k : 1 - k), uu = Math.max(L.bot, u), p = wP(L.s, uu), p2 = wP(L.s, uu - 1);
      const slope = Math.atan2(p.y - p2.y, 1), face = -C.heading(L.s) - Math.PI / 2;
      if (down) { kids.set(i, { x: p.x, y: p.y + 0.2, z: p.z, ry: face, rz: -slope * 0.9, s: 0.62 }); kidsW.set(i, { x: 0, y: -60, z: 0, s: 0.01 }); }
      else { kidsW.set(i, { x: p.x, y: p.y - 0.05 + Math.abs(Math.sin(t * 6 + i)) * 0.04, z: p.z, ry: face + Math.PI, s: 0.62 }); kids.set(i, { x: 0, y: -60, z: 0, s: 0.01 }); }
      const ps = down ? p : wP(L.s, uu - 1.1); _e.set(0, face + (down ? 0 : Math.PI), down ? -slope : -slope * 0.6, 'YXZ'); _q.setFromEuler(_e); _p.set(ps.x, ps.y + 0.02, ps.z); _s.setScalar(1); _m4.compose(_p, _q, _s); sm.setMatrixAt(i, _m4);
    });
    kids.commit(); kidsW.commit(); sm.instanceMatrix.needsUpdate = true;
  });
}
// ---------- Vannet: isfiske, skøytebane og bål ----------
function wLake() {
  const r = rng(29), LY = WT.LAKEY();
  // Isfiskere med telt, pulk og snøscooter
  {
    const s0 = 1195, uc = -Math.min(Math.max(WT.lakeW(s0, -1) - 14, 14), 30), fish = [];
    for (let i = 0; i < 4; i++) { const s = s0 + i * 7 + r() * 3, u = uc + (r() - 0.5) * 8, p = trackPos(s, u, LY, new V3()); fish.push({ x: p.x, y: LY + 0.28, z: p.z, ry: r() * 6, s: 1, b: r() * 6 });
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.22, 14), WM.water); hole.rotation.x = -Math.PI / 2; hole.position.set(p.x + Math.cos(fish[i].ry) * 0.75, LY + 0.015, p.z - Math.sin(fish[i].ry) * 0.75); WIN.grp.add(hole);
      const box = new THREE.Mesh(WG.cube, std({ color: ['#2f6fb0', '#d43a2a', '#e8e2d0', '#3a8a4a'][i], roughness: 0.6 })); box.scale.set(0.45, 0.42, 0.35); box.position.set(p.x, LY + 0.21, p.z); box.castShadow = true; WIN.grp.add(box);
      const rod = new THREE.Mesh(segGeo([0, 0, 0], [0.55, 0.25, 0], 0.012, 4), WM.iron); rod.position.set(p.x, LY + 0.55, p.z); rod.rotation.y = fish[i].ry; WIN.grp.add(rod); }
    crowd(fish, 'sit', WIN.grp);
    const tent = new THREE.Mesh(new THREE.SphereGeometry(1.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), WM.tent); tent.scale.set(1, 0.85, 1); tent.castShadow = true; const tp = trackPos(s0 - 8, uc + 3, LY, new V3()); tent.position.copy(tp); WIN.grp.add(tent);
    const pulk = new THREE.Mesh(WG.sled, WM.vc); pulk.scale.set(1.8, 1.4, 1.4); const pp = trackPos(s0 + 26, uc - 2, LY, new V3()); pulk.position.copy(pp); pulk.rotation.y = 1; WIN.grp.add(pulk);
    WIN.grp.add(snowmobile(trackPos(s0 + 14, uc + 7, LY, new V3()), 2.4));
  }
  // Skøytebane med folk som går på skøyter rundt og rundt
  {
    const s0 = 1352, uc = -Math.min(Math.max(WT.lakeW(s0, -1) - 15, 14), 34), L = 34, W = 18, h = C.heading(s0), cx = trackPos(s0, uc, LY, new V3());
    const rk = new THREE.Mesh(new THREE.PlaneGeometry(L, W), WM.darkice); rk.rotation.set(-Math.PI / 2, 0, -h); rk.position.set(cx.x, LY + 0.02, cx.z); rk.receiveShadow = true; WIN.grp.add(rk);
    const bank = []; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, x = Math.cos(a) * (L / 2 + 0.6), z = Math.sin(a) * (W / 2 + 0.6), ex = Math.max(Math.abs(Math.cos(a)) * L / 2, Math.abs(Math.sin(a)) * W / 2) / Math.hypot(Math.cos(a) * L / 2, Math.sin(a) * W / 2); bank.push({ x: x * ex, z: z * ex }); }
    const bg = bank.map(b => at(new THREE.SphereGeometry(0.9, 8, 6).scale(1.3, 0.5, 1), b.x, 0, b.z)); const bm = new THREE.Mesh(merge(bg), WM.cap); bm.position.set(cx.x, LY, cx.z); bm.rotation.y = -h; bm.receiveShadow = true; WIN.grp.add(bm);
    const sk = []; for (let i = 0; i < 7; i++) sk.push({ x: 0, y: LY, z: 0, s: i < 2 ? 0.65 : 1, ph: i / 7 + r() * 0.05, rr: 0.78 + r() * 0.18, sp: 0.06 + r() * 0.02, b: r() * 6 });
    const cr = crowd(sk, 'stand', WIN.grp);
    const ca = Math.cos(-h), sa = Math.sin(-h);
    WIN.upd.push((dt, t) => { sk.forEach((it, i) => { const a = (t * it.sp + it.ph) * Math.PI * 2, lx = Math.cos(a) * (L / 2 - 4) * it.rr, lz = Math.sin(a) * (W / 2 - 3) * it.rr; it.x = cx.x + lx * ca + lz * sa; it.z = cx.z - lx * sa + lz * ca; it.y = LY + 0.02;
      const dx = -Math.sin(a) * (L / 2 - 4), dz = Math.cos(a) * (W / 2 - 3), wdx = dx * ca + dz * sa, wdz = -dx * sa + dz * ca; it.ry = Math.atan2(-wdz, wdx); it.rz = -0.32; it.rx = Math.sin(t * 3.2 + it.b) * 0.12; cr.set(i, it); }); cr.commit(); });
    // Bål med benker og folk rundt
    const fs = s0 + L / 2 + 6, fu = uc, fp = trackPos(fs, fu, LY, new V3());
    const logs = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; logs.push(at(segGeo([Math.cos(a) * 0.55, 0.05, Math.sin(a) * 0.55], [Math.cos(a) * 0.08, 0.5, Math.sin(a) * 0.08], 0.07, 5), 0, 0)); }
    const lm = new THREE.Mesh(merge(logs), WM.woodD); lm.position.copy(fp); WIN.grp.add(lm);
    const fl = []; for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.28 - i * 0.04, 0.9 - i * 0.1, 7), i % 2 ? WM.flame : WM.lampOn); f.position.set(fp.x + (r() - 0.5) * 0.2, LY + 0.5, fp.z + (r() - 0.5) * 0.2); WIN.grp.add(f); fl.push(f); }
    const gp = glowPoints([{ x: fp.x, y: LY + 0.9, z: fp.z, c: GL_FIRE, s: 7, k: 1.1, f: 3 }, { x: fp.x, y: LY + 0.6, z: fp.z, c: GL_WARM, s: 2.5, k: 1.2, f: 7 }]); WIN.grp.add(gp);
    const sit = []; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; sit.push({ x: fp.x + Math.cos(a) * 2.2, y: LY + 0.02, z: fp.z + Math.sin(a) * 2.2, ry: Math.atan2(Math.sin(a), -Math.cos(a)) + Math.PI, s: 1 });
      const bench = new THREE.Mesh(WG.cube, WM.wood); bench.scale.set(1.4, 0.45, 0.4); bench.position.set(fp.x + Math.cos(a) * 2.35, LY + 0.22, fp.z + Math.sin(a) * 2.35); bench.rotation.y = -a + Math.PI / 2; bench.castShadow = true; WIN.grp.add(bench); }
    crowd(sit, 'sit', WIN.grp);
    WIN.fire = fp;
    WIN.upd.push((dt, t) => { fl.forEach((f, i) => { f.scale.set(1 + 0.15 * Math.sin(t * 13 + i * 2), 0.8 + 0.35 * Math.abs(Math.sin(t * 9 + i * 1.7)), 1 + 0.15 * Math.cos(t * 11 + i)); }); if (Math.abs(veh.x - fs) < 120 && Math.random() < dt * 6) emit(fp.x + (Math.random() - 0.5) * 0.3, LY + 1, fp.z + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.6, 2 + Math.random() * 2, (Math.random() - 0.5) * 0.6, 0.03, 1.2, FIREP, -0.5); });
    for (const [lx, lz] of [[-L / 2, -W / 2], [L / 2, -W / 2], [-L / 2, W / 2], [L / 2, W / 2]]) { const x = cx.x + lx * ca + lz * sa, z = cx.z - lx * sa + lz * ca, lp = new THREE.Mesh(WG.lamp, WM.vc); lp.position.set(x, LY, z); lp.scale.setScalar(1.2); WIN.grp.add(lp); WIN.grp.add(glowPoints([{ x, y: LY + 4.9, z, c: GL_WARM, s: 3, k: 1 }])); }
  }
  // Røde hytter langs strendene
  for (const [s, sd] of [[1120, -1], [1290, 1], [1470, -1], [1510, 1]]) { const u = sd > 0 ? 74 : -(WT.lakeW(s, sd) + 13); const h = winterHouse(r() < 0.5 ? 'cottage' : 'cabin'); seatTrack(h, s, u, (sd > 0 ? Math.PI : 0) + (r() - 0.5) * 0.5, wY); WIN.grp.add(h); }
}
const FIREP = new THREE.Color('#ffb24a');
function snowmobile(pos, ry) {
  const g = new THREE.Group();
  g.add(mk(at(new THREE.BoxGeometry(1.7, 0.45, 0.75), 0, 0.45), std({ color: '#ffb000', roughness: 0.4 })));
  g.add(mk(at(new THREE.BoxGeometry(0.9, 0.18, 0.5), -0.35, 0.77), MAT.seat));
  g.add(mk(at(new THREE.BoxGeometry(1.3, 0.28, 0.55), -0.2, 0.17), MAT.rubber));
  for (const z of [-0.35, 0.35]) g.add(mk(at(new THREE.BoxGeometry(1.0, 0.05, 0.12), 0.95, 0.05, z), MAT.dark));
  g.add(mk(at(new THREE.BoxGeometry(0.3, 0.3, 0.6), 0.6, 0.82), MAT.glass));
  g.add(mk(segGeo([0.35, 0.8, -0.35], [0.35, 0.8, 0.35], 0.025, 5), MAT.dark));
  g.position.copy(pos); g.rotation.y = ry; return g;
}
// ---------- Hoppbakken ----------
const faceBack = h => Math.atan2(-Math.cos(h), -Math.sin(h));
function stripe(s0, s1, prof, colorAt, mat, cast) { const d = []; ribbon(s0, s1, 0.5, prof, colorAt, mat || WM.cloth, WIN.grp, d, cast); }
function wSkiJump() {
  const J0 = WT.J0, LIP = WT.LIP, J1 = WT.J1, r = rng(41), RED = new THREE.Color('#c8102e'), WHT = new THREE.Color('#f4f4f4'), BLU = new THREE.Color('#2f7fd8');
  // Startportal med banner og flagg
  {
    const s = J0 + 8, g = new THREE.Group();
    for (const sd of [-1, 1]) { g.add(mk(at(new THREE.BoxGeometry(0.35, 5.6, 0.35), 0, 2.8, sd * 6.4), WM.woodD)); g.add(mk(at(new THREE.BoxGeometry(0.5, 0.2, 0.5), 0, 5.7, sd * 6.4), WM.cap)); }
    g.add(mk(at(new THREE.BoxGeometry(0.4, 0.4, 13.2), 0, 5.4), WM.woodD));
    const tx = textTex([{ t: save.set.lang === 'en' ? 'SKI JUMP' : 'HOPPBAKKEN' }], 512, 128, '#c8102e', '#ffffff', "72px 'Lilita One','Arial Black',sans-serif");
    const fm = new THREE.MeshBasicMaterial({ map: tx }); const ban = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.2, 7.6), [fm, fm, WM.red, WM.red, WM.red, WM.red]); ban.position.y = 4.5; g.add(ban);
    const ft = flagTex(), fmat = std({ map: ft, side: THREE.DoubleSide, roughness: 0.8 });
    for (const sd of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0, 8, 1), fmat); f.rotation.y = sd > 0 ? Math.PI / 2 : -Math.PI / 2; f.position.set(0, 6.6, sd * 7.1); g.add(f); g.add(mk(at(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 5), 0, 6.3, sd * 6.4), WM.white)); WIN.upd.push((dt, t) => { const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 3 + t * 6) * 0.08 * (x + 0.7)); } p.needsUpdate = true; }); }
    wShadow(g); g.position.copy(trackPos(s, 0, C.prof(s), new V3())); g.rotation.y = -C.heading(s); WIN.grp.add(g);
    const hut = winterHouse('cabin'); hut.scale.setScalar(0.65); seatTrack(hut, J0 + 3, 11, Math.PI, wY); WIN.grp.add(hut);
  }
  // Vant langs tilløpet og unnarennet, rød strek på hoppkanten
  for (const sd of [-1, 1]) {
    const u = sd * 5.45, pr = sd < 0 ? [[u, 0], [u, 0.85]] : [[u, 0.85], [u, 0]];
    stripe(J0 + 14, LIP, pr, (s, cl) => { cl.copy(Math.floor(s / 2) & 1 ? RED : WHT); return true; }, null, true);
    stripe(LIP + 76, J1 - 4, [[sd * 14.2, sd < 0 ? 0 : 1.0], [sd * 14.2, sd < 0 ? 1.0 : 0]], (s, cl) => { cl.copy(Math.floor(s / 3) & 1 ? RED : WHT); return true; }, null, true);
  }
  stripe(LIP - 0.35, LIP, [[-5.2, 0.03], [5.2, 0.03]], (s, cl) => { cl.copy(RED); return true; }, WM.vc);
  // Streker i unnarennet: rød K-strek og blå avstandsstreker
  for (const [x, c] of [[10, BLU], [WT.JXK, RED], [30, BLU], [40, BLU], [50, BLU], [60, RED]]) { const s = LIP + x; stripe(s - 0.15, s + 0.15, [[-14, 0.04], [14, 0.04]], (ss, cl) => { cl.copy(c); return true; }, WM.vc); }
  // Avstandsskilt langs kanten
  for (let x = 10; x <= 70; x += 10) for (const sd of [-1, 1]) {
    const s = LIP + x, tx = textTex([{ t: x + ' m' }], 128, 64, '#ffffff', '#13284a', "44px 'Lilita One','Arial Black',sans-serif");
    const b = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshBasicMaterial({ map: tx })); const p = wP(s, sd * 16.2, 1.1); b.position.copy(p); b.rotation.y = faceBack(C.heading(s)); WIN.grp.add(b);
    const post = new THREE.Mesh(WG.post, WM.vc); post.position.copy(wP(s, sd * 16.2, -0.1)); WIN.grp.add(post);
  }
  // Granbar langs kanten av bakken
  { const tw = []; for (let s = LIP + 2; s < LIP + 74; s += 1.1) for (const sd of [-1, 1]) { const p = wP(s, sd * 13.4, 0.02); tw.push({ ...p, s: 1, sx: 0.7, sy: 0.08, sz: 0.25, ry: -C.heading(s) + (r() - 0.5) * 0.6, rx: 0, c: new THREE.Color('#1f4a2c') }); } const im = inst(WG.cube, WM.plain, tw, false); WIN.grp.add(im); }
  // Dommertårn
  {
    const g = new THREE.Group(); g.add(mk(at(new THREE.BoxGeometry(4.2, 8, 4.2), 0, 4), WM.concrete));
    g.add(mk(at(new THREE.BoxGeometry(5.2, 2.6, 5.2), 0, 9.3), std({ color: '#2a3440', roughness: 0.2, metalness: 0.3, emissive: '#ffcf8a', emissiveIntensity: 0.9 })));
    g.add(mk(at(new THREE.BoxGeometry(5.8, 0.35, 5.8), 0, 10.8), WM.woodD)); g.add(mk(at(new THREE.BoxGeometry(5.9, 0.3, 5.9), 0, 11.1), WM.cap));
    for (let i = 0; i < 8; i++) g.add(mk(at(new THREE.BoxGeometry(1.2, 0.15, 0.5), 2.9, 0.6 + i * 0.95, -1.8 + i * 0.45), WM.steel));
    wShadow(g); wAdd(g, LIP + 24, -27, -0.3, Math.PI / 2);
  }
  // Lysmaster
  {
    const gl = [];
    for (const [x, sd] of [[J0 + 30, -1], [J0 + 30, 1], [LIP + 14, -1], [LIP + 14, 1], [LIP + 52, -1], [LIP + 52, 1], [LIP + 100, 1]]) {
      const u = sd * 21.5, p = wP(x, u, -0.3), g = new THREE.Group(); g.add(mk(at(new THREE.CylinderGeometry(0.18, 0.3, 17, 8), 0, 8.5), WM.steel));
      g.add(mk(at(new THREE.BoxGeometry(0.6, 1.4, 2.6), 0, 17.2), WM.steel)); const pan = mk(at(new THREE.BoxGeometry(0.1, 1.1, 2.3), -0.32, 17.2), WM.lampOn); g.add(pan);
      g.position.copy(p); g.rotation.y = -C.heading(x) + (sd > 0 ? Math.PI / 2 : -Math.PI / 2) + Math.PI / 2; WIN.grp.add(g);
      gl.push({ x: p.x, y: p.y + 17.2, z: p.z, c: GL_COLD, s: 9, k: 0.9 });
    }
    WIN.grp.add(glowPoints(gl));
  }
  // Publikum i unnarennet med flagg, og en resultattavle
  {
    const list = [], flags = [], nP = save.set.q === 'low' ? 50 : 96;
    for (let i = 0; i < nP; i++) { const sd = r() < 0.5 ? -1 : 1, s = LIP + 92 + r() * 40, u = sd * (15.5 + r() * 8), p = wP(s, u); list.push({ x: p.x, y: p.y - 0.05, z: p.z, ry: -C.heading(s) + (sd > 0 ? Math.PI / 2 : -Math.PI / 2) + (r() - 0.5) * 0.8, s: r() < 0.15 ? 0.65 : 0.92 + r() * 0.12, b: r() * 6, y0: p.y - 0.05 }); if (r() < 0.25) flags.push(i); }
    const cr = crowd(list, 'stand', WIN.grp); WIN.crowd = { list, cr, cheer: 0 };
    const ft = flagTex(), fm = std({ map: ft, side: THREE.DoubleSide, roughness: 0.8 }), fg = new THREE.PlaneGeometry(0.6, 0.42); fg.translate(0.3, 0, 0);
    const fl = new THREE.InstancedMesh(fg, fm, flags.length); fl.frustumCulled = false; WIN.grp.add(fl);
    WIN.upd.push((dt, t) => {
      const C2 = WIN.crowd; C2.cheer = Math.max(0, C2.cheer - dt);
      const near = Math.abs(veh.x - (LIP + 110)) < 220; if (!near) return;
      list.forEach((it, i) => { const ch = C2.cheer > 0 ? Math.abs(Math.sin(t * 9 + it.b)) * 0.28 : Math.abs(Math.sin(t * 1.5 + it.b)) * 0.02; it.y = it.y0 + ch; cr.set(i, it); });
      flags.forEach((i, k) => { const it = list[i]; _e.set(0, it.ry + Math.sin(t * (C2.cheer > 0 ? 9 : 2) + it.b) * 0.6, 0, 'YXZ'); _q.setFromEuler(_e); _p.set(it.x + Math.cos(it.ry) * 0.25, it.y + 2.0 * it.s, it.z - Math.sin(it.ry) * 0.25); _s.setScalar(1); _m4.compose(_p, _q, _s); fl.setMatrixAt(k, _m4); });
      cr.commit(); fl.instanceMatrix.needsUpdate = true;
    });
    // Resultattavle
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const bd = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.6), new THREE.MeshBasicMaterial({ map: tx })), s = LIP + 118, p = wP(s, 24, 2.6);
    bd.position.copy(p); bd.rotation.y = faceBack(C.heading(s)) - 0.35; WIN.grp.add(bd);
    for (const dz of [-3, 3]) { const pl = new THREE.Mesh(at(new THREE.CylinderGeometry(0.12, 0.12, 4.6, 6), 0, 2.3), WM.steel); pl.position.copy(wP(s + dz * 0.3, 24 + dz, -0.2)); WIN.grp.add(pl); }
    WIN.board = { cv, tx }; drawBoard();
  }
}
function drawBoard() {
  const B = WIN.board; if (!B) return; const x = B.cv.getContext('2d'), en = save.set.lang === 'en', f = v => v ? v.toFixed(1).replace('.', en ? '.' : ',') + ' m' : '–';
  x.fillStyle = '#0d1424'; x.fillRect(0, 0, 512, 256); x.strokeStyle = '#ffc400'; x.lineWidth = 8; x.strokeRect(6, 6, 500, 244);
  x.textAlign = 'center'; x.fillStyle = '#ffc400'; x.font = "46px 'Lilita One','Arial Black',sans-serif"; x.fillText(en ? 'SKI JUMP' : 'HOPPBAKKEN', 256, 58);
  x.fillStyle = '#ffffff'; x.font = "38px 'Lilita One','Arial Black',sans-serif"; x.fillText((en ? 'Last: ' : 'Siste hopp: ') + f(WIN.jump.last), 256, 130);
  x.fillStyle = '#7fd4ff'; x.fillText((en ? 'Record: ' : 'Bakkerekord: ') + f(WIN.jump.rec), 256, 196);
  B.tx.needsUpdate = true;
}
// ---------- Juvet: isfall på bergveggen, frossen elv og trebru ----------
function wGorge() {
  const G0 = WT.G0, r = rng(53);
  for (const s of [G0 + 40, G0 + 92, G0 + 140]) {
    const p = C.prof(s), parts = [], top = wY(s, -18);
    for (let c = 0; c < 5; c++) {
      const ds = (c - 2) * 1.6 + (r() - 0.5), n = 7; let prev = null;
      for (let i = 0; i <= n; i++) { const f = i / n, y = p + 0.3 + f * (top - p - 1.5), u = -6.4 - (y - p) / 1.75 - 0.4; const pt = trackPos(s + ds, u, y, new V3()); if (prev) { const g = nonIdx(segGeo(prev.toArray(), pt.toArray(), 0.35 + r() * 0.45 + (1 - f) * 0.3, 7)); jitter(g, 0.25, c * 31 + i); parts.push(g); } prev = pt; }
    }
    const base = nonIdx(new THREE.SphereGeometry(2.2, 10, 7)); base.scale(1.4, 0.55, 1); const bp = trackPos(s, -6.8, p + 0.1, new V3()); base.translate(bp.x, bp.y, bp.z); jitter(base, 0.4, 7); parts.push(base);
    const m = new THREE.Mesh(mergeGeometries(parts, false), WM.blueice); m.castShadow = true; m.receiveShadow = true; WIN.grp.add(m);
  }
  // Istapper på hyllene i bergveggen
  { const ic = []; for (let q = 0; q < 160; q++) { const s = G0 + r() * 175, u = -7.5 - r() * 9, y = wY(s, u); const L = 0.4 + r() * r() * 2.2; ic.push({ ...trackPos(s, u + 0.4, y - L / 2 + 0.1, new V3()), s: 1, sx: 0.12 + r() * 0.1, sy: L, sz: 0.12 + r() * 0.1, rx: Math.PI, ry: r() * 6 }); }
    const g = new THREE.ConeGeometry(1, 1, 5); const im = inst(g, WM.icicle, ic.map(i => ({ x: i.x, y: i.y, z: i.z, sx: i.sx, sy: i.sy, sz: i.sz, rx: i.rx, ry: i.ry })), false); WIN.grp.add(im); }
  // Råk i elva: mørkt åpent vann
  for (const s of [G0 + 70, G0 + 120]) { const u = WT.riverU(s), y = WT.riverBed(s) + 0.38, w = new THREE.Mesh(new THREE.CircleGeometry(1, 18), WM.water); w.rotation.x = -Math.PI / 2; w.scale.set(2.6, 1.3, 1); w.position.copy(trackPos(s, u, y, new V3())); w.rotation.z = -C.heading(s); WIN.grp.add(w); }
  // Trebrua
  {
    const A = WT.BR0, B = WT.BR1, d = [], deckM = WM.woodL;
    for (let s = A; s < B; s += 0.5) { const p = trackPos(s + 0.25, 0, C.prof(s + 0.25) - 0.2, new V3()); const b = new THREE.Mesh(WG.cube, (Math.floor(s * 2) & 1) ? WM.woodL : WM.wood); b.position.copy(p); b.scale.set(0.48, 0.4, 10.8); b.rotation.y = -C.heading(s) + Math.PI / 2 + Math.PI / 2; b.rotation.y = -C.heading(s); b.receiveShadow = true; b.castShadow = true; WIN.grp.add(b); }
    for (const sd of [-1, 1]) {
      for (let s = A; s <= B + 0.01; s += 2) { const p = trackPos(s, sd * 5.5, C.prof(s), new V3()); const post = new THREE.Mesh(at(new THREE.BoxGeometry(0.18, 1.2, 0.18), 0, 0.6), WM.woodD); post.position.copy(p); post.castShadow = true; WIN.grp.add(post); }
      stripe(A, B, sd < 0 ? [[sd * 5.5, 1.05], [sd * 5.5, 1.2]] : [[sd * 5.5, 1.2], [sd * 5.5, 1.05]], (s, cl) => { cl.set('#4a3220'); return true; }, WM.cloth, true);
      stripe(A, B, sd < 0 ? [[sd * 5.6, 1.22], [sd * 5.4, 1.32]] : [[sd * 5.4, 1.32], [sd * 5.6, 1.22]], (s, cl) => { cl.copy(WC.snow); return true; }, WM.cloth, false);
      stripe(A, B, sd < 0 ? [[sd * 5.5, 0.5], [sd * 5.5, 0.62]] : [[sd * 5.5, 0.62], [sd * 5.5, 0.5]], (s, cl) => { cl.set('#4a3220'); return true; }, WM.cloth, true);
    }
    for (const s of [A - 0.5, B + 0.5]) { const p = C.prof(s), bed = WT.riverBed(s); const ab = new THREE.Mesh(WG.cube, DGM.mat ? DGM.mat.stone : WM.concrete); const c = trackPos(s, 0, (p + bed) / 2 - 0.2, new V3()); ab.position.copy(c); ab.scale.set(1.6, p - bed + 0.6, 11.5); ab.rotation.y = -C.heading(s); ab.castShadow = true; ab.receiveShadow = true; WIN.grp.add(ab); }
    for (const s of [A + 8, B - 8]) for (const u of [-4, -1.3, 1.3, 4]) { const p = C.prof(s), bed = WT.riverBed(s), pl = new THREE.Mesh(at(new THREE.CylinderGeometry(0.16, 0.2, p - bed, 7), 0, (p - bed) / 2), WM.woodD); pl.position.copy(trackPos(s, u, bed, new V3())); pl.castShadow = true; WIN.grp.add(pl); }
  }
}
// ---------- Vidda: reinflokk, brøytebil, varder og snøskjermer ----------
function wVidde() {
  const r = rng(71), V0 = WT.V0;
  // Reinflokk som krysser veien når du nærmer deg
  {
    const RS = V0 + 330, n = 14, herd = [];
    for (let i = 0; i < n; i++) herd.push({ du: (r() - 0.5) * 16, ds: (r() - 0.5) * 22, sp: 0.9 + r() * 0.25, b: r() * 6, s: 0.9 + r() * 0.25, push: 0 });
    const im = new THREE.InstancedMesh(WG.reindeer, WM.vcf, n); im.castShadow = true; im.frustumCulled = false; WIN.grp.add(im);
    WIN.herd = { RS, herd, im, t: -1 };
    WIN.upd.push((dt, t) => {
      const H = WIN.herd; if (H.t < 0 && veh.x > RS - 230 && state === 'play') H.t = 0; if (H.t >= 0) H.t += dt;
      const base = H.t < 0 ? -70 : -70 + H.t * 4.2;
      herd.forEach((d, i) => {
        const s = RS + d.ds, u0 = base * d.sp + d.du; let u = u0;
        if (state === 'play' && Math.abs(veh.x - s) < 6 && Math.abs(veh.u - u) < 4) d.push += dt * 9 * Math.sign(u - veh.u || 1); u += d.push;
        const y = wY(s, u), hd = -C.heading(s) - Math.PI / 2, bob = Math.abs(Math.sin(t * 7 * d.sp + d.b)) * 0.06 * (H.t >= 0 && u < 90 ? 1 : 0);
        _e.set(0, hd, 0, 'YXZ'); _q.setFromEuler(_e); trackPos(s, Math.min(u, 140), y + bob - 0.05, _p); _s.setScalar(d.s); _m4.compose(_p, _q, _s); im.setMatrixAt(i, _m4);
      });
      im.instanceMatrix.needsUpdate = true;
    });
  }
  // Brøytebil med blinkende varsellys
  {
    const s = V0 + 120, u = 11.5, g = new THREE.Group(), OR = std({ color: '#ff7a12', roughness: 0.45, metalness: 0.2 });
    g.add(mk(at(new THREE.BoxGeometry(2.2, 2.2, 2.4), 2.2, 1.9), OR)); g.add(mk(at(new THREE.BoxGeometry(1.3, 0.9, 2.3), 2.7, 2.5), MAT.glass));
    g.add(mk(at(new THREE.BoxGeometry(5.2, 1.9, 2.4), -1.7, 1.75), OR)); g.add(mk(at(new THREE.BoxGeometry(5.3, 0.4, 2.5), -1.7, 2.85), WM.cap));
    for (const x of [2.2, -0.8, -2.8]) for (const z of [-1.15, 1.15]) g.add(mk(at(new THREE.CylinderGeometry(0.55, 0.55, 0.45, 14).rotateX(Math.PI / 2), x, 0.55, z), MAT.rubber));
    const blade = new THREE.Mesh(at(new THREE.BoxGeometry(0.25, 1.1, 3.6), 3.9, 0.6), std({ color: '#ffc400', roughness: 0.5 })); blade.rotation.y = 0.35; g.add(blade);
    const bea = new THREE.Mesh(at(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 10), 2.2, 3.1), std({ color: '#ff8a00', emissive: '#ff8a00', emissiveIntensity: 2 })); g.add(bea);
    wShadow(g); wAdd(g, s, u, -0.1, 0);
    const bp = new V3(2.2, 3.15, 0).applyMatrix4(g.updateMatrixWorld(true) || g.matrixWorld), gp = glowPoints([{ x: bp.x, y: bp.y, z: bp.z, c: new THREE.Color('#ff8a00'), s: 3.5, k: 1.2 }]); WIN.grp.add(gp);
    WIN.upd.push((dt, t) => { const on = (t * 2.2) % 1 < 0.5; gp.visible = on; bea.material.emissiveIntensity = on ? 2.4 : 0.3; });
  }
  // Varder og en hytte langt borte
  { const st = []; for (let q = 0; q < 9; q++) { const s = V0 + 40 + q * 80 + r() * 30, u = (r() < 0.5 ? -1 : 1) * (18 + r() * 25), y = wY(s, u) - 0.1; for (let k = 0; k < 6; k++) { const p = trackPos(s + (r() - 0.5) * 0.3, u + (r() - 0.5) * 0.3, y + k * 0.32 + 0.18, new V3()); st.push({ ...p, s: 0.42 - k * 0.04, sy: 0.32 - k * 0.025, ry: r() * 6 }); } } WIN.grp.add(inst(WG.rock, WM.vcf, st, true)); }
  { const h = winterHouse('cabin'), s = V0 + 460, u = -62; seatTrack(h, s, u, 0.3, wY); WIN.grp.add(h); }
  // Snøskjermer: glisne treplanker som stopper snøfokket
  { const pl = []; for (let s = WT.DRIFT - 20; s < V0 + 260; s += 0.35) { if ((Math.floor(s / 14) % 3) === 2) continue; const u = 13 + 2 * C.noise(s * 0.01), y = wY(s, u); pl.push({ ...trackPos(s, u, y - 0.2, new V3()), s: 1, sx: 0.12, sy: 2.2 + (Math.floor(s / 0.35) % 2) * 0.1, sz: 0.04, ry: -C.heading(s), c: new THREE.Color('#5c4430') }); } const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); WIN.grp.add(inst(g, WM.plain, pl, true)); }
}
// ---------- Fjellstua: mål med fakler, juletre, flagg og en nisse i døra ----------
function wLodge() {
  const S = WT.LODGE_END, r = rng(83), M = FARM.m;
  {
    const g = new THREE.Group(), W = 16, D = 9, H = 6.2;
    g.add(mk(at(boxUV(W + 0.4, 0.7, D + 0.4), 0, 0.35), M.stone)); g.add(mk(at(boxUV(W, H, D), 0, 0.7 + H / 2), M.logs));
    const rf = gableRoof(W, D, 3.4, 0.7, 0.3, [M.dark, M.roofR]); rf.rotation.y = Math.PI / 2; rf.position.y = 0.7 + H;
    const sh = new THREE.Shape(); sh.moveTo(-D / 2 - 0.75, -0.02); sh.lineTo(0, 3.48); sh.lineTo(D / 2 + 0.75, -0.02); sh.lineTo(D / 2 + 0.6, 0.2); sh.lineTo(0, 3.85); sh.lineTo(-D / 2 - 0.6, 0.2); sh.closePath();
    const cg = new THREE.ExtrudeGeometry(sh, { depth: W + 1.5, bevelEnabled: false }); cg.translate(0, 0.7 + H + 0.02, -W / 2 - 0.75); cg.rotateY(Math.PI / 2); g.add(mk(cg, WM.cap));
    const rfg = rf.geometry.clone(); rfg.rotateY(Math.PI / 2); rfg.translate(0, 0.7 + H, 0); g.add(new THREE.Mesh(rfg, rf.material));
    const gable = new THREE.Shape(); gable.moveTo(-D / 2, 0); gable.lineTo(0, 3.3); gable.lineTo(D / 2, 0); gable.closePath();
    for (const x of [W / 2, -W / 2 - 0.06]) { const gg = new THREE.ExtrudeGeometry(gable, { depth: 0.06, bevelEnabled: false }); gg.rotateY(Math.PI / 2); gg.translate(x, 0.7 + H, 0); g.add(mk(gg, M.logs)); }
    for (let x = -6; x <= 6; x += 2.4) for (const y of [2.1, 4.9]) { if (y < 3 && Math.abs(x) < 1.5) continue; addWin(g, x, 0.7 + y - 0.7, D / 2 + 0.05, 1.0, 1.2, 0); }
    g.add(mk(at(new THREE.BoxGeometry(1.4, 2.4, 0.1), 0, 1.9, D / 2 + 0.06), M.door));
    g.add(mk(at(new THREE.BoxGeometry(5, 0.15, 2.2), 0, 3.4, D / 2 + 1.1), M.dark)); g.add(mk(at(new THREE.BoxGeometry(5.1, 0.25, 2.3), 0, 3.58, D / 2 + 1.1), WM.cap));
    g.add(mk(at(boxUV(0.9, 2.6, 0.9), 4.5, 0.7 + H + 2.4, -1.5), M.stone));
    g.traverse(o => { if (o.isMesh && o.material === FARM.m.win) o.material = WM.win; });
    g.userData.fp = [W, D + 2.2, 0, 1.1]; wShadow(g); seatTrack(g, S + 22, -25, Math.PI, wY); WIN.grp.add(g);
    g.updateMatrixWorld(true); const gl = []; for (let x = -6; x <= 6; x += 2.4) for (const y of [2.1, 4.9]) { if (y < 3 && Math.abs(x) < 1.5) continue; const v = new V3(x, 0.7 + y - 0.7, D / 2 + 0.6).applyMatrix4(g.matrixWorld); gl.push({ x: v.x, y: v.y, z: v.z, c: GL_WARM, s: 2.2, k: 0.55 }); }
    WIN.grp.add(glowPoints(gl));
    const cp = new V3(4.5, 0.7 + H + 3.8, -1.5).applyMatrix4(g.matrixWorld); WIN.chimney = cp;
  }
  // Juletre, flaggstang, nisse og folk som tar imot
  {
    const tree = new THREE.Group(), H = 7, bl = [], gl = []; tree.add(new THREE.Mesh(snowSpruceGeo(33, 7, H, 2.2), WM.tree)); const st = starMesh(0.5); st.position.y = H * 0.9 + 1.1; tree.add(st);
    for (let i = 0; i < 90; i++) { const t = i / 90, a = t * 26; bl.push({ x: Math.cos(a) * 2.1 * (1 - t * 0.85), y: 0.8 + t * H * 0.9, z: Math.sin(a) * 2.1 * (1 - t * 0.85) }); }
    const im = new THREE.InstancedMesh(WG.bulb, WM.bulb, bl.length); bl.forEach((b, i) => { _m4.makeTranslation(b.x, b.y, b.z); im.setMatrixAt(i, _m4); im.setColorAt(i, new THREE.Color(i % 3 ? '#ffd9a0' : '#ff3b30')); }); tree.add(im);
    wShadow(tree); wAdd(tree, S + 6, 14, -0.1); tree.updateMatrixWorld(true);
    for (const b of bl) if (r() < 0.5) { const v = new V3(b.x, b.y, b.z).applyMatrix4(tree.matrixWorld); gl.push({ x: v.x, y: v.y, z: v.z, c: GL_WARM, s: 0.6, k: 0.9 }); }
    const sv = st.position.clone().applyMatrix4(tree.matrixWorld); gl.push({ x: sv.x, y: sv.y, z: sv.z, c: new THREE.Color('#ffd36a'), s: 4.5, k: 1.2 }); WIN.grp.add(glowPoints(gl));
    const fp = new THREE.Group(); fp.add(mk(at(new THREE.CylinderGeometry(0.06, 0.08, 9, 8), 0, 4.5), WM.white)); const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.5, 10, 1), std({ map: flagTex(), side: THREE.DoubleSide, roughness: 0.8 })); fl.position.set(1.05, 8.2, 0); fp.add(fl); wAdd(fp, S - 6, -10, -0.1, Math.PI / 2);
    WIN.upd.push((dt, t) => { const p = fl.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 1.05; p.setZ(i, Math.sin(x * 2.6 - t * 5) * 0.13 * x); } p.needsUpdate = true; });
    // Nissen: grå klær, rød lue og hvitt skjegg
    const nisse = crowd([{ ...wP(S + 16, -16.5, -0.05), ry: -C.heading(S) - Math.PI / 2, s: 0.75, j: new THREE.Color('#8b8f97'), h: new THREE.Color('#c8102e') }], 'stand', WIN.grp);
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8).scale(0.8, 1.1, 1), WM.white); WIN.grp.add(beard);
    WIN.upd.push((dt, t) => { const it = nisse.list[0], s0 = S + 16; it.rz = Math.sin(t * 2) * 0.05; nisse.set(0, it); nisse.commit(); const ry = it.ry; beard.position.set(it.x + Math.cos(ry) * 0.11 * 0.75, it.y + 1.58 * 0.75, it.z - Math.sin(ry) * 0.11 * 0.75); });
    const fans = []; for (let i = 0; i < 14; i++) { const sd = r() < 0.5 ? -1 : 1, s = S - 30 + r() * 40, u = sd * (8 + r() * 6); fans.push({ ...wP(s, u, -0.05), ry: -C.heading(s) + (sd > 0 ? Math.PI / 2 : -Math.PI / 2), s: r() < 0.3 ? 0.65 : 0.95, b: r() * 6 }); fans[i].y0 = fans[i].y; }
    const fc = crowd(fans, 'stand', WIN.grp);
    WIN.upd.push((dt, t) => { if (Math.abs(veh.x - S) > 150) return; const ch = state === 'over' || (WIN.fw && WIN.fw.t > 0); fans.forEach((it, i) => { it.y = it.y0 + (ch ? Math.abs(Math.sin(t * 8 + it.b)) * 0.25 : 0); fc.set(i, it); }); fc.commit(); });
  }
  const gate = []; buildGate(S, save.set.lang === 'en' ? 'LODGE' : 'FJELLSTUA', false, WIN.grp, gate);
}
// ---------- Toppen: varde, flagg, mål og en liten nødbu i stormen ----------
function wPeak() {
  const S = WT.S_END, r = rng(131);
  const gate = []; buildGate(S, save.set.lang === 'en' ? 'SUMMIT' : 'TOPPEN', false, WIN.grp, gate);
  // Stor varde av steiner med snø på
  { const st = [], s = S + 14, u = -11, y = wY(s, u) - 0.15; for (let k = 0; k < 14; k++) { const R = 1.5 - k * 0.09, a = r() * 6; const p = trackPos(s + Math.cos(a) * 0.12, u + Math.sin(a) * 0.12, y + k * 0.34 + 0.3, new V3()); st.push({ ...p, s: R, sy: 0.42, ry: r() * 6 }); } WIN.grp.add(inst(WG.rock, WM.vcf, st, true)); }
  // Flaggstang med norsk flagg som blafrer i vinden
  { const fp = new THREE.Group(); fp.add(mk(at(new THREE.CylinderGeometry(0.06, 0.08, 7, 8), 0, 3.5), WM.white)); const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.5, 10, 1), std({ map: flagTex(), side: THREE.DoubleSide, roughness: 0.8 })); fl.position.set(1.05, 6.2, 0); fp.add(fl); wAdd(fp, S + 10, 9, -0.1, Math.PI / 2);
    WIN.upd.push((dt, t) => { if (Math.abs(veh.x - S) > 200) return; const p = fl.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 1.05; p.setZ(i, Math.sin(x * 3.4 - t * 9) * 0.18 * x); } p.needsUpdate = true; }); }
  // Liten nødbu med grunnmur
  { const h = winterHouse('cabin'); seatTrack(h, S + 34, -24, Math.PI, wY); WIN.grp.add(h); }
  // Skilt med høyden
  { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#13284a'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#fff'; x.font = '900 44px system-ui,sans-serif'; x.textAlign = 'center'; x.fillText(Math.round(WT.BASE + WT.H_END) + ' moh', 128, 64);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const g = new THREE.Group(); g.add(mk(at(new THREE.BoxGeometry(0.1, 1.6, 0.1), 0, 0.8), WM.woodD)); const b = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.6), std({ map: tx, roughness: 0.7 })); b.position.y = 1.75; g.add(b); wAdd(g, S + 3, 7.2, -0.1, -Math.PI / 2); }
}
// ---------- Navn på strekningene etter fjellstua ----------
const WZN = { ascent: ['Lia over stua', 'The slope above the lodge'], moraine: ['Morenen – steiner overalt!', 'The moraine – rocks everywhere!'], glacier: ['Breen – pass deg for sprekkene!', 'The glacier – watch out for crevasses!'], ridge: ['Eggen – det stuper på begge sider', 'The ridge – sheer drops on both sides'], storm: ['Stormen – siste stykke til toppen!', 'The storm – last push to the summit!'] };
function winZones() {
  if (state !== 'play') return; const tg = WT.tagAt(veh.x); if (!WZN[tg] || WIN.zone === tg) return;
  WIN.zone = tg; toast(WZN[tg][save.set.lang === 'en' ? 1 : 0]); blip([392, 523], 0.08, 'triangle', 0.12);
}
// ---------- Snøfall rundt kameraet: stille i bygda, tett fokk på vidda ----------
function wSnowfall() {
  const n = save.set.q === 'low' ? 900 : save.set.q === 'mid' ? 1700 : 2600, R = 34, HH = 26;
  const pos = new Float32Array(n * 3), sd = new Float32Array(n * 2), r = rng(97);
  for (let i = 0; i < n; i++) { pos[i * 3] = (r() - 0.5) * 2 * R; pos[i * 3 + 1] = r() * HH; pos[i * 3 + 2] = (r() - 0.5) * 2 * R; sd[i * 2] = r(); sd[i * 2 + 1] = r() * 6.28; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const tex = canvasTex(32, 32, (x, W, H) => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); });
  const mat = new THREE.PointsMaterial({ map: tex, size: 0.11, sizeAttenuation: true, transparent: true, depthWrite: false, color: '#ffffff', opacity: 0.95, fog: true });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 4; WIN.grp.add(pts);
  let init = false, wind = 1, dens = 0.5;
  WIN.snow = { pts };
  WIN.upd.push((dt, t) => {
    const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
    if (!init) { for (let i = 0; i < n; i++) { pos[i * 3] += cx; pos[i * 3 + 1] += cy - 8; pos[i * 3 + 2] += cz; } init = true; }
    const tag = WT.tagAt(veh.x), wT = tag === 'storm' ? 13 : tag === 'ridge' ? 10 : tag === 'glacier' ? 6 : tag === 'moraine' || tag === 'peak' ? 4.5 : tag === 'ascent' ? 3 : tag === 'vidde' || tag === 'drift' ? 7.5 : tag === 'lake' ? 3.5 : tag === 'jump' || tag === 'outrun' ? 2 : 1;
    const dT = (tag === 'vidde' || tag === 'drift' || tag === 'storm' || tag === 'ridge' ? 1 : tag === 'glacier' ? 0.85 : tag === 'village' ? 0.35 : tag === 'lake' ? 0.55 : 0.7) * (save.set.weather === 'rain' ? 1.6 : save.set.weather === 'sun' ? 0.35 : 1);
    wind += (wT - wind) * Math.min(1, dt * 0.4); dens += (dT - dens) * Math.min(1, dt * 0.4);
    const h = C.heading(veh.x), wx = -Math.sin(h + 0.6) * wind, wz = Math.cos(h + 0.6) * wind, m = Math.min(n, Math.round(n * Math.min(1, dens)));
    for (let i = 0; i < m; i++) {
      const k = i * 3, a = sd[i * 2], b = sd[i * 2 + 1];
      pos[k] += (wx * (0.7 + a * 0.6) + Math.sin(t * 0.9 + b) * 0.35) * dt; pos[k + 1] -= (0.7 + a * 0.6 + wind * 0.05) * dt; pos[k + 2] += (wz * (0.7 + a * 0.6) + Math.cos(t * 0.8 + b) * 0.35) * dt;
      if (pos[k] - cx > R) pos[k] -= 2 * R; else if (pos[k] - cx < -R) pos[k] += 2 * R;
      if (pos[k + 2] - cz > R) pos[k + 2] -= 2 * R; else if (pos[k + 2] - cz < -R) pos[k + 2] += 2 * R;
      if (pos[k + 1] < cy - 10) pos[k + 1] += HH; else if (pos[k + 1] > cy - 10 + HH) pos[k + 1] -= HH;
    }
    geo.setDrawRange(0, m); geo.attributes.position.needsUpdate = true;
    mat.size = 0.1 + wind * 0.004;
  });
}
// ---------- Fyrverkeri over fjellstua ----------
function wFireworks() {
  const N = 1800, pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), col = new Float32Array(N * 3), base = new Float32Array(N * 3), size = new Float32Array(N), fl = new Float32Array(N), life = new Float32Array(N), max = new Float32Array(N), kind = new Uint8Array(N);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3)); geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1)); geo.setAttribute('aFlick', new THREE.BufferAttribute(fl, 1));
  const pts = new THREE.Points(geo, GLOW_MAT); pts.frustumCulled = false; pts.renderOrder = 5; WIN.grp.add(pts);
  const FC = ['#ff3b30', '#ffd23f', '#34c759', '#40c4ff', '#ff6ad5', '#ffffff', '#ff9f0a', '#bf5af2'].map(c => new THREE.Color(c));
  let next = 0, nx = 0;
  const spawn = (x, y, z, vx, vy, vz, c, L, sz, k) => { const i = next; next = (next + 1) % N; pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; vel[i * 3] = vx; vel[i * 3 + 1] = vy; vel[i * 3 + 2] = vz; base[i * 3] = c.r; base[i * 3 + 1] = c.g; base[i * 3 + 2] = c.b; life[i] = max[i] = L; size[i] = sz; kind[i] = k; fl[i] = k === 1 ? 0 : 1 + Math.random() * 9; };
  const F = { t: 0, rockets: [], launch() {
    const S = (F.at || WT.LODGE_END) + 50 + Math.random() * 60, u = (Math.random() - 0.5) * 70, p = trackPos(S, u, C.prof(S) + 2, new V3());
    F.rockets.push({ x: p.x, y: p.y, z: p.z, vy: 30 + Math.random() * 8, t: 1.1 + Math.random() * 0.5, c: FC[(Math.random() * FC.length) | 0], c2: FC[(Math.random() * FC.length) | 0] }); fwSound('launch', p);
  } };
  WIN.fw = F;
  WIN.upd.push((dt, t) => {
    if (F.t > 0) { F.t -= dt; nx -= dt; if (nx <= 0) { nx = 0.25 + Math.random() * 0.45; F.launch(); if (Math.random() < 0.35) F.launch(); } }
    for (let q = F.rockets.length - 1; q >= 0; q--) {
      const R = F.rockets[q]; R.t -= dt; R.y += R.vy * dt; R.vy -= 6 * dt; spawn(R.x + (Math.random() - 0.5) * 0.2, R.y, R.z + (Math.random() - 0.5) * 0.2, 0, -2, 0, GL_FIRE, 0.5, 0.6, 1);
      if (R.t <= 0) { F.rockets.splice(q, 1); const n = 110 + (Math.random() * 60 | 0), sp = 13 + Math.random() * 6, ring = Math.random() < 0.3;
        for (let k = 0; k < n; k++) { let x = Math.random() * 2 - 1, y = Math.random() * 2 - 1, z = Math.random() * 2 - 1; if (ring) y *= 0.15; const l = Math.hypot(x, y, z) || 1; const v = sp * (ring ? 1 : 0.6 + Math.random() * 0.4) / l; spawn(R.x, R.y, R.z, x * v, y * v, z * v, k & 1 ? R.c : R.c2, 1.6 + Math.random() * 0.8, 1.3, 2); }
        fwSound('boom', new V3(R.x, R.y, R.z)); }
    }
    let any = false;
    for (let i = 0; i < N; i++) {
      if (life[i] <= 0) { if (size[i] > 0) { size[i] = 0; any = true; } continue; }
      any = true; life[i] -= dt; const k = i * 3, dr = kind[i] === 2 ? Math.exp(-dt * 1.6) : 1;
      vel[k] *= dr; vel[k + 1] = vel[k + 1] * dr - (kind[i] === 2 ? 3.2 : 0) * dt; vel[k + 2] *= dr;
      pos[k] += vel[k] * dt; pos[k + 1] += vel[k + 1] * dt; pos[k + 2] += vel[k + 2] * dt;
      const f = Math.max(0, life[i] / max[i]), tw = kind[i] === 2 && f < 0.4 ? (Math.random() < 0.5 ? 1 : 0.2) : 1;
      col[k] = base[k] * f * tw * 2.2; col[k + 1] = base[k + 1] * f * tw * 2.2; col[k + 2] = base[k + 2] * f * tw * 2.2;
    }
    if (any) { geo.attributes.position.needsUpdate = true; geo.attributes.aCol.needsUpdate = true; geo.attributes.aSize.needsUpdate = true; geo.attributes.aFlick.needsUpdate = true; }
  });
}
function fwSound(k, p) {
  if (!AU.ctx || !save.set.sound) return; const d = p ? Math.hypot(p.x - camera.position.x, p.y - camera.position.y, p.z - camera.position.z) : 60, v = Math.min(1, 50 / Math.max(20, d)), delay = d / 340;
  if (k === 'launch') { const c = AU.ctx, t0 = c.currentTime + delay; tone(500, t0, 1.1, 0.03 * v, 'sine', 3.2, AU.sfx, (Math.random() - 0.5)); noiseHit(0.5, 0.03 * v, 'highpass', 3000, AU.sfx, delay); }
  else { noiseHit(1.4, 0.45 * v, 'lowpass', 220, AU.sfx, delay); noiseHit(0.5, 0.25 * v, 'lowpass', 900, AU.sfx, delay); for (let i = 0; i < 10; i++) noiseHit(0.05, 0.05 * v, 'highpass', 2500, AU.sfx, delay + 0.4 + Math.random() * 0.9); }
}
// ================= Oppdatering hver frame =================
const SNOWP = new THREE.Color('#f2f6ff');
function winterReset() {
  forkReset();
  if (WIN.hit) WIN.hit.clear();
  for (const [, ch] of chunks) if (ch.snowmen) for (const sm of ch.snowmen) sm.m.visible = true;
  if (WIN.herd) { WIN.herd.t = -1; for (const d of WIN.herd.herd) d.push = 0; }
  WIN.jump.fly = false; WIN.smash = 0; WIN.zone = null; if (WIN.fw) { WIN.fw.t = 0; WIN.fw.rockets.length = 0; WIN.fw.at = WT.LODGE_END; }
  WIN.jump.rec = (save.jump && save.jump[vtype]) || 0; drawBoard();
}
function updateWinWorld(dt, t) {
  if (!WIN.built) return;
  GLOW_MAT.uniforms.uTime.value = t; GLOW_MAT.uniforms.uScale.value = renderer.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
  const pb = C.brId(); C.setBranchId(0); for (const f of WIN.upd) f(dt, t); C.setBranchId(pb);
  forkUpdate(); winZones();
  if (state !== 'play') return;
  // Snømenn: kjør gjennom dem for mynter
  for (const [, ch] of chunks) if (ch.snowmen) for (const sm of ch.snowmen) if (sm.m.visible && Math.abs(veh.x - sm.s) < 1.9 && Math.abs(veh.u - sm.u) < 1.6) {
    sm.m.visible = false; WIN.hit.add(sm.k); WIN.smash = (WIN.smash || 0) + 1; RS.snow++;
    const p = sm.m.position; for (let k = 0; k < 34; k++) emit(p.x + (Math.random() - 0.5) * 0.8, p.y + 0.4 + Math.random() * 1.6, p.z + (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 5 + Math.cos(C.heading(veh.x)) * veh.vx * 0.4, 1 + Math.random() * 4, (Math.random() - 0.5) * 5 + Math.sin(C.heading(veh.x)) * veh.vx * 0.4, 0.1 + Math.random() * 0.12, 1.1, SNOWP, 6);
    const b = 10; runCoins += b; runBonus += b; save.coins += b; toast(t2('snowman') + '  +' + b); noiseHit(0.35, 0.35, 'lowpass', 900); noiseHit(0.12, 0.12, 'bandpass', 2400);
    const pill = $('hCoinPill'); pill.classList.add('bump'); setTimeout(() => pill.classList.remove('bump'), 250);
  }
  // Hopplengde i hoppbakken
  const J = WIN.jump, on = veh.wh[0].on || veh.wh[1].on; J.justT = Math.max(0, (J.justT || 0) - dt);
  if (!J.fly && !on && C.brId() === 0 && veh.x > WT.LIP - 1.5 && veh.x < WT.LIP + 6 && veh.vx > 5) { J.fly = true; J.t = 0; }
  if (J.fly) {
    J.t += dt;
    if (J.t > 7 || veh.headHit) J.fly = false;
    else if (on && J.t > 0.3) {
      J.fly = false; const wx = veh.wh[0].on && veh.wh[1].on ? Math.min(veh.wh[0].x, veh.wh[1].x) : veh.wh[0].on ? veh.wh[0].x : veh.wh[1].x;
      const d = Math.round(Math.max(0, wx - WT.LIP) * 2) / 2;
      if (d >= 5) {
        const en = save.set.lang === 'en', bonus = Math.round(d * 1.5), rec = d > J.rec; J.last = d; J.justT = 2.5; RS.jump = Math.max(RS.jump, d);
        if (rec) { J.rec = d; save.jump = save.jump || {}; save.jump[vtype] = d; store(); }
        runCoins += bonus; runBonus += bonus; save.coins += bonus;
        toast(`${t2('jump')} ${d.toFixed(1).replace('.', en ? '.' : ',')} m${rec ? ' · ' + t2('jumpRec') : ''}  +${bonus}`);
        blip(rec ? [659, 784, 988, 1319] : [784, 988], 0.1, 'triangle', 0.16); if (WIN.crowd) WIN.crowd.cheer = rec ? 4 : 2.5; cheer(rec ? 1 : 0.7); drawBoard();
      }
    }
  }
  // Isen synger under hjulene på vannet
  if (veh.x > WT.LK0 && veh.x < WT.LK1 && Math.random() < dt / (Math.abs(veh.vx) > 8 ? 3.5 : 7)) iceSing();
  if (WIN.fw && WIN.fw.t < 3) { if (veh.x > WT.LODGE_END - 90 && veh.x < WT.LODGE_END + 40) { WIN.fw.at = WT.LODGE_END; WIN.fw.t = 3; } else if (veh.x > WT.S_END - 90) { WIN.fw.at = WT.S_END - 30; WIN.fw.t = 3; } }
}
const t2 = k => (WINSTR[save.set.lang] || WINSTR.no)[k];
const WINSTR = {
  no: { snowman: 'Snømann!', jump: 'Hopp:', jumpRec: 'Ny bakkerekord!' },
  en: { snowman: 'Snowman!', jump: 'Jump:', jumpRec: 'New hill record!' }
};
// Publikum som jubler: støy med klapp og rop
function cheer(k) {
  if (!AU.ctx || !save.set.sound) return; const c = AU.ctx, t0 = c.currentTime;
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = AU.noise; f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 0.6;
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.16 * k, t0 + 0.25); g.gain.setTargetAtTime(0.0001, t0 + 1.2, 0.7); s.connect(f); f.connect(g); g.connect(AU.sfx); s.start(t0, Math.random() * 2); s.stop(t0 + 4);
  for (let i = 0; i < 40; i++) noiseHit(0.03, 0.05 * k, 'bandpass', 1800 + Math.random() * 1500, AU.sfx, 0.1 + Math.random() * 2.2);
  for (let i = 0; i < 5; i++) tone(300 + Math.random() * 300, t0 + 0.1 + Math.random() * 0.6, 0.5, 0.025 * k, 'sawtooth', 1.3 + Math.random() * 0.4, AU.sfx, (Math.random() - 0.5));
}
// Isen som synger: dype, fallende toner som går langt
function iceSing() {
  if (!AU.ctx || !save.set.sound || save.set.nvol <= 0) return; const c = AU.ctx, t0 = c.currentTime, p = Math.random() * 1.6 - 0.8, f = 900 + Math.random() * 900;
  tone(f, t0, 1.4 + Math.random(), 0.05, 'sine', 0.18 + Math.random() * 0.15, AU.nat, p); tone(f * 1.5, t0 + 0.05, 0.9, 0.02, 'sine', 0.25, AU.nat, p); noiseHit(0.08, 0.06, 'highpass', 2000, AU.nat);
}
// ================= Lys og himmel på vinterbanen =================
// Lav sol midt på dagen i bygda, solnedgang ved hoppbakken og nordlys over vidda
const W_AUR = { value: new THREE.Vector4(0, 0, 0, 0) };
skyU.uAur = W_AUR;
skyMat.fragmentShader = skyMat.fragmentShader.replace('uniform vec4 uCS, uSkyP;', 'uniform vec4 uCS, uSkyP, uAur;').replace('  vec3 amb = mix(uZen, uHor, 0.6) * 0.9 + 0.035, sunL = uSunCol * uSunVis;', `  if (uAur.x > 0.01 && h > 0.0) {
    // Nordlys: gardiner med skarp underkant, loddrette stråler og farge fra grønt til lilla
    float az = atan(d.z, d.x) - uAur.z, el = asin(clamp(h, 0.0, 1.0)), tA = uAur.y; vec3 ac = vec3(0.0);
    for (int k = 0; k < 3; k++) {
      float fk = float(k), b0 = 0.16 + fk * 0.11 + 0.07 * sin(az * 2.1 + tA * 0.06 + fk * 2.3) + 0.035 * sin(az * 5.3 - tA * 0.09 + fk) + 0.02 * sin(az * 11.0 + tA * 0.21);
      float x = el - b0, sh = smoothstep(-0.012, 0.006, x) * exp(-max(x, 0.0) * (7.0 + fk * 3.0));
      float ray = 0.45 + 0.55 * vn3(vec3(az * 55.0 + fk * 13.0, tA * 0.35, fk)); ray *= 0.55 + 0.45 * vn3(vec3(az * 7.0 - tA * 0.05, fk * 4.0, 2.0));
      float span = smoothstep(1.9, 0.4, abs(az - 0.25 * fk + 0.2)) * (0.6 + 0.4 * sin(az * 1.3 + tA * 0.03 + fk));
      vec3 c = mix(vec3(0.12, 1.0, 0.5), vec3(0.6, 0.25, 0.95), smoothstep(0.02, 0.2, x)) + vec3(0.6, 0.05, 0.25) * smoothstep(0.18, 0.35, x);
      ac += c * sh * ray * span * (1.0 - fk * 0.22);
    }
    col += ac * 0.55 * uAur.x * smoothstep(0.0, 0.06, h);
  }
  vec3 amb = mix(uZen, uHor, 0.6) * 0.9 + 0.035, sunL = uSunCol * uSunVis;`);
skyMat.needsUpdate = true;
const WFOG = new THREE.Color('#c4d3ec'), WSUNC = new THREE.Color('#ffb27a'), WHEMI_N = new THREE.Color('#8ea6e6'), WGRD = new THREE.Color('#c4d2f2'), WGRD_N = new THREE.Color('#33406a');
function winterDayH() { const q = state === 'play' || state === 'crashed' || state === 'over' || state === 'paused' ? winQ() : 0.02; return 17.55 + 2.45 * Math.pow(q, 1.15); }
function winterSun() {
  const q = winQ(), el = Math.sin(Math.PI * (dayH - 6) / 12) * 1.05, ce = Math.cos(el);
  sunDir.set(0.55 * ce, Math.sin(el), -0.83 * ce).normalize();
  moonDir.set(-0.35, 0.5, 0.79).normalize();
}
function winterLightPost(dt) {
  const zz = veh && veh.x > WT.ASC - 60 ? WT.zone(veh.x) : null, storm = zz ? Math.max(zz.S * 0.9, zz.R * 0.45, zz.G * 0.2) : 0;
  const q = winQ(), aur = smooth(0.4, 0.75, q) * (1 - rain) * (1 - 0.85 * storm);
  if (aoPass) { aoPass.configuration.intensity = 1.5; aoPass.configuration.aoRadius = 1.4; aoPass.configuration.color.set('#26304f'); }
  hemi.intensity *= 1.25 + 0.35 * night; hemi.color.lerp(WHEMI_N, night * 0.6); hemi.groundColor.copy(WGRD_N).lerp(WGRD, dayF * 0.8 + 0.2);
  if (dayF > 0.05) sun.color.lerp(WSUNC, 0.18);
  scene.fog.color.lerp(WFOG, 0.35 * dayF + 0.2);
  scene.fog.far = lerp(lerp(lerp(430, 180, rain), 120, mist), 95, storm); scene.fog.near = lerp(lerp(40, 4, mist), 2, storm);
  W_AUR.value.set(aur * (0.85 + 0.35 * Math.sin(SKYFX.t * 0.07)) * (1 + night * 0.6), SKYFX.t, -C.heading(veh ? veh.x : 0) * 0.3, 0);
  if (WM.win) WM.win.emissiveIntensity = 1.3 + 2.2 * night;
  if (WM.spark) WM.spark.value = 0.6 + 0.8 * dayF + 0.5 * night;
  GLOW_MAT.uniforms.uGain.value = 0.35 + 0.9 * night;
  const h = 13.5 + 3.2 * Math.pow(winQ(), 1.15) + 2.2 * winQ2(); setText('hTime', fmtTime(h)); setText('mTime', fmtTime(h));
}

// ================= Veiskiller: skilt ved veien og valg på skjermen =================
const FORK = { pick: {}, b: null };
const FORKLAB = { shore: { no: ['Isveien', 'Rundt vannet'], en: ['Ice road', 'Around the lake'] }, bypass: { no: ['Hoppbakken!', 'Omkjøringen'], en: ['Ski jump!', 'Detour'] } };
const forkLab = (b, alt) => (FORKLAB[b.key][save.set.lang] || FORKLAB[b.key].no)[alt ? 1 : 0];
function wForkSigns() {
  for (const b of WT.BRS) {
    const s = b.F - 32, u = -b.side * 7.4, g = new THREE.Group(), p = wP(s, u, -0.1);
    g.add(mk(at(new THREE.CylinderGeometry(0.07, 0.08, 3.4, 8), 0, 1.7), WM.steel));
    const mkBoard = (txt, dir, y) => { const tx = textTex([{ t: (dir < 0 ? '◀ ' : '') + txt + (dir > 0 ? ' ▶' : '') + (dir === 0 ? ' ▲' : '') }], 512, 128, '#1e5aa8', '#ffffff', "60px 'Lilita One','Arial Black',sans-serif"); const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 2.5), [new THREE.MeshBasicMaterial({ map: tx }), new THREE.MeshBasicMaterial({ map: tx }), WM.white, WM.white, WM.white, WM.white]); m.position.set(0, y, 0); g.add(m); g.add(mk(at(new THREE.BoxGeometry(0.1, 0.08, 2.55), 0, y + 0.36), WM.cap)); };
    mkBoard(forkLab(b, false), 0, 2.9); mkBoard(forkLab(b, true), b.side < 0 ? -1 : 1, 2.15);
    g.position.copy(p); g.rotation.y = Math.PI - C.heading(s); wShadow(g); WIN.grp.add(g);
  }
}
function forkReset() { FORK.pick = {}; FORK.b = null; if (C.setBranchId) C.setBranchId(0); show('fork', false); }
function forkUpdate() {
  if (state !== 'play' || save.track !== 'winter') { if (FORK.b) { FORK.b = null; show('fork', false); } return; }
  let cur = null; for (const b of WT.BRS) if (veh.x > b.F - 130 && veh.x < b.F + 10 && FORK.pick[b.id] === undefined) cur = b;
  if (cur !== FORK.b) {
    FORK.b = cur;
    if (cur) { const leftAlt = cur.side < 0; $('forkL').innerHTML = leftAlt ? `◀ ${forkLab(cur, true)}` : `▲ ${forkLab(cur, false)}`; $('forkR').innerHTML = leftAlt ? `▲ ${forkLab(cur, false)}` : `${forkLab(cur, true)} ▶`; $('forkQ').textContent = save.set.lang === 'en' ? 'Steer towards the road you want' : 'Styr mot veien du vil ta'; show('fork', true); $('hint').style.opacity = 0; }
    else show('fork', false);
  }
  // Viser hvilken vei du er på vei mot: den siden du styrer eller ligger mot lyser grønt
  if (FORK.b) { const sd = FORK.b.side, lean = (inp.right ? 1 : 0) - (inp.left ? 1 : 0) || (veh.u > 1.2 ? 1 : veh.u < -1.2 ? -1 : 0), alt = lean === sd, altL = sd < 0; $('forkL').classList.toggle('on', altL ? alt : !alt); $('forkR').classList.toggle('on', altL ? !alt : alt); }
  for (const b of WT.BRS) {
    if (FORK.pick[b.id] === 'alt' && veh.x > b.F - 2 && veh.x < b.F + 3 && C.brId() !== b.id) C.setBranchId(b.id);
    // Styr deg inn på grenveien: nærmest grenen når veiene skiller lag, så tar du den
    if (FORK.pick[b.id] === undefined && C.brId() === 0 && veh.x > b.F + 3 && veh.x < b.F + b.L) {
      const o = WT.off(b, veh.x);
      if (Math.abs(o) > 2.2 && (veh.u - o / 2) * Math.sign(o) > 0) {
        const d1 = Math.atan((WT.off(b, veh.x + 0.25) - WT.off(b, veh.x - 0.25)) * 2);
        C.setBranchId(b.id); veh.u -= o; if (veh.lane !== undefined) veh.lane -= o; veh.psi -= d1; FORK.pick[b.id] = 'alt';
        toast((save.set.lang === 'en' ? 'You chose: ' : 'Du valgte: ') + forkLab(b, true));
      } else if (Math.abs(o) > 7) FORK.pick[b.id] = 'main';
    }
  }
  const bi = C.brId(); if (bi) { const b = WT.BRS.find(x => x.id === bi); if (veh.x >= b.J - 0.5 || veh.x < b.F - 5) C.setBranchId(0); }
}
function forkPick(sd) {
  const b = FORK.b; if (!b) return; const alt = (sd === 'L') === (b.side < 0);
  FORK.pick[b.id] = alt ? 'alt' : 'main'; FORK.b = null; show('fork', false); tick();
  if (veh.x > b.F - 2 && alt && C.brId() !== b.id) { const o = WT.off(b, veh.x), d1 = Math.atan((WT.off(b, veh.x + 0.25) - WT.off(b, veh.x - 0.25)) * 2); C.setBranchId(b.id); veh.u -= o; if (veh.lane !== undefined) veh.lane -= o; veh.psi -= d1; } toast((save.set.lang === 'en' ? 'You chose: ' : 'Du valgte: ') + forkLab(b, alt));
}
window.addEventListener('keydown', e => { if (!FORK.b) return; const k = e.key.toLowerCase(); if (k === 'q' || k === '1') forkPick('L'); else if (k === 'e' || k === '2') forkPick('R'); });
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
// ================= Nye kjøretøy: ekte terrengbil og veteranbil fra 30-tallet =================
function sideShape(pts) { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; }
function glassQuad(a, b, c, d) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.computeVertexNormals(); return g; }
// ---------- Terrengbil: kantete 4x4 med hardtopp, snorkel, takstativ og reservehjul ----------
function buildCar2() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const W = 0.8;
  // Karosseri sett fra siden, med hjulbuer
  const s = new THREE.Shape();
  s.moveTo(-1.95, -0.2); s.lineTo(-1.95, 0.42); s.quadraticCurveTo(-1.95, 0.48, -1.89, 0.48); s.lineTo(0.56, 0.48); s.lineTo(0.64, 0.53);
  s.lineTo(1.9, 0.48); s.quadraticCurveTo(2.0, 0.47, 2.0, 0.38); s.lineTo(2.0, -0.1); s.quadraticCurveTo(2.0, -0.2, 1.9, -0.2); s.lineTo(1.79, -0.2);
  const a0 = Math.asin(0.15 / 0.62);
  s.absarc(1.2, -0.35, 0.62, a0, Math.PI - a0, false); s.lineTo(-0.56, -0.2); s.absarc(-1.15, -0.35, 0.62, a0, Math.PI - a0, false); s.lineTo(-1.95, -0.2);
  const shell = new THREE.ExtrudeGeometry(s, { depth: W * 2 - 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 36 });
  shell.translate(0, 0, -(W - 0.05));
  mk(shell, MAT.paint, body);
  // Hjulbuer med svarte utvidere
  const flares = [];
  for (const cx of [-1.15, 1.2]) for (const z of [-W - 0.02, W + 0.02]) {
    const pts = []; for (let k = 0; k <= 26; k++) { const a = a0 * 0.6 + (Math.PI - a0 * 1.2) * k / 26; pts.push(new V3(cx + Math.cos(a) * 0.66, -0.35 + Math.sin(a) * 0.66, z + Math.sign(z) * 0.05 * Math.sin(a))); }
    flares.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 52, 0.07, 8, false));
  }
  // Steinbeskyttelse, støtfangere og skjermer
  for (const z of [-1, 1]) flares.push(at(rbox(1.08, 0.1, 0.12, 0.03), 0.02, -0.27, z * (W + 0.04)));
  flares.push(at(rbox(0.24, 0.2, 1.92, 0.04), 2.08, -0.18), at(rbox(0.2, 0.2, 1.8, 0.04), -2.03, -0.16));
  flares.push(at(rbox(0.04, 0.38, 0.92, 0.01), 2.02, 0.14));
  for (const z of [-1, 1]) flares.push(at(rbox(0.03, 0.28, 0.3, 0.02), 1.72, -0.06, z * 0.86), at(rbox(0.03, 0.28, 0.3, 0.02), -1.62, -0.06, z * 0.86));
  mk(merge(flares), MAT.black, body);
  // Grill med vertikale spiler, runde lykter og kufanger
  const chrome = [];
  for (let k = 0; k < 9; k++) chrome.push(at(new THREE.BoxGeometry(0.03, 0.3, 0.035), 2.035, 0.14, -0.36 + k * 0.09));
  for (const z of [-1, 1]) { const b = new THREE.TorusGeometry(0.115, 0.02, 10, 28); b.rotateY(Math.PI / 2); b.translate(2.02, 0.25, z * 0.62); chrome.push(b); }
  for (const z of [-1, 1]) chrome.push(tubeGeo([[2.18, -0.1, z * 0.75], [2.28, 0.15, z * 0.7], [2.26, 0.42, z * 0.55], [2.22, 0.45, 0]].map(p => p), 0.032, 24));
  chrome.push(tubeGeo([[2.26, 0.42, -0.55], [2.22, 0.45, 0], [2.26, 0.42, 0.55]], 0.032, 20), segGeo([2.18, 0.05, -0.7], [2.18, 0.05, 0.7], 0.03));
  const exh = new THREE.CylinderGeometry(0.045, 0.045, 0.3, 14); exh.rotateZ(Math.PI / 2); exh.translate(-2.0, -0.28, -0.5); chrome.push(exh);
  for (const z of [-1, 1]) chrome.push(at(rbox(0.06, 0.03, 0.18, 0.01), 0.15, 0.32, z * (W + 0.05)));
  mk(merge(chrome), MAT.chrome, body);
  const lamps = [];
  for (const z of [-1, 1]) { const l = new THREE.CylinderGeometry(0.1, 0.1, 0.03, 26); l.rotateZ(Math.PI / 2); l.translate(2.03, 0.25, z * 0.62); lamps.push(l); }
  for (let k = 0; k < 4; k++) { const l = new THREE.CylinderGeometry(0.07, 0.07, 0.05, 20); l.rotateZ(Math.PI / 2); l.translate(0.36, 1.55, -0.45 + k * 0.3); lamps.push(l); }
  mk(merge(lamps), MAT.lamp, body, false);
  mk(merge([at(rbox(0.04, 0.12, 0.1, 0.02), 2.02, 0.03, 0.62), at(rbox(0.04, 0.12, 0.1, 0.02), 2.02, 0.03, -0.62)]), std({ color: '#ff9a1f', emissive: '#ff8a00', emissiveIntensity: 0.4 }), body, false);
  mk(merge([at(rbox(0.04, 0.3, 0.1, 0.02), -1.97, 0.22, 0.72), at(rbox(0.04, 0.3, 0.1, 0.02), -1.97, 0.22, -0.72)]), MAT.tail, body, false);
  // Hytte: stolper i lakk, tak i mønsterfarge, glass rundt
  const RY = 1.34, pil = [];
  const pillars = [[0.62, 0.5, 0.42, RY], [-0.42, 0.48, -0.44, RY], [-1.12, 0.48, -1.12, RY], [-1.88, 0.48, -1.86, RY]];
  for (const [x0, y0, x1, y1] of pillars) for (const z of [-1, 1]) pil.push(segGeo([x0, y0, z * (W - 0.03)], [x1, y1 - 0.02, z * (W - 0.05)], 0.045, 8));
  pil.push(segGeo([0.62, 0.5, -(W - 0.03)], [0.62, 0.5, W - 0.03], 0.04), segGeo([-1.9, 0.5, -(W - 0.03)], [-1.9, 0.5, W - 0.03], 0.04));
  mk(merge(pil), MAT.paint, body);
  mk(at(rbox(2.5, 0.08, W * 2 + 0.06, 0.035), -0.73, RY), MAT.stripe, body);
  const gl = [glassQuad([0.6, 0.52, -W + 0.06], [0.6, 0.52, W - 0.06], [0.44, RY - 0.03, W - 0.07], [0.44, RY - 0.03, -W + 0.07]), glassQuad([-1.9, 0.52, W - 0.05], [-1.9, 0.52, -W + 0.05], [-1.88, RY - 0.03, -W + 0.06], [-1.88, RY - 0.03, W - 0.06])];
  for (const z of [-1, 1]) {
    const zz = z * (W - 0.04);
    gl.push(glassQuad([0.58, 0.52, zz], [-0.42, 0.5, zz], [-0.44, RY - 0.03, zz], [0.42, RY - 0.03, zz]));
    gl.push(glassQuad([-0.46, 0.5, zz], [-1.1, 0.5, zz], [-1.12, RY - 0.03, zz], [-0.46, RY - 0.03, zz]));
    gl.push(glassQuad([-1.14, 0.5, zz], [-1.86, 0.5, zz], [-1.86, RY - 0.03, zz], [-1.14, RY - 0.03, zz]));
  }
  mk(merge(gl), MAT.glass, body, false);
  // Takstativ med kanner, snorkel, speil, reservehjul, dørhåndtak
  const dark = [];
  for (const z of [-1, 1]) dark.push(segGeo([-1.75, RY + 0.12, z * 0.72], [0.3, RY + 0.12, z * 0.72], 0.022));
  for (let k = 0; k < 5; k++) { const x = -1.7 + k * 0.48; dark.push(segGeo([x, RY + 0.04, -0.72], [x, RY + 0.12, -0.72], 0.018), segGeo([x, RY + 0.04, 0.72], [x, RY + 0.12, 0.72], 0.018), segGeo([x, RY + 0.12, -0.72], [x, RY + 0.12, 0.72], 0.018)); }
  dark.push(segGeo([0.36, RY + 0.12, -0.6], [0.36, RY + 0.12, 0.6], 0.03));
  // Snorkel på høyre side
  dark.push(tubeGeo([[1.25, 0.5, -W - 0.06], [0.75, 0.56, -W - 0.06], [0.58, 0.8, -W - 0.06], [0.46, RY + 0.1, -W - 0.04]], 0.045, 24));
  dark.push(at(rbox(0.16, 0.12, 0.12, 0.04), 0.48, RY + 0.16, -W - 0.04));
  for (const z of [-1, 1]) dark.push(segGeo([0.58, 0.62, z * (W + 0.0)], [0.66, 0.72, z * (W + 0.18)], 0.015), at(rbox(0.05, 0.14, 0.2, 0.03), 0.67, 0.76, z * (W + 0.24)));
  dark.push(at(rbox(0.2, 0.06, 1.4, 0.02), 0.6, 0.55)); // dashbord-kant
  mk(merge(dark), MAT.dark, body);
  const cans = [];
  for (const z of [-0.35, 0.35]) cans.push(at(rbox(0.44, 0.3, 0.16, 0.04), -1.25, RY + 0.27, z));
  mk(merge(cans), std({ color: '#3f5a2a', roughness: 0.6 }), body);
  mk(at(rbox(0.5, 0.18, 0.5, 0.04), -0.45, RY + 0.21, 0), std({ color: '#5a4a35', roughness: 0.9 }), body);
  const spare = new THREE.Group(); spare.position.set(-2.12, 0.42, 0); spare.rotation.y = Math.PI / 2; body.add(spare);
  { mk(tireGeo(0.44, 0.3, 0.27, 20, 0.44), MAT.rubber, spare); const rimG = new THREE.CylinderGeometry(0.27, 0.27, 0.22, 24); rimG.rotateX(Math.PI / 2); mk(rimG, MAT.rim, spare); const cv = new THREE.CylinderGeometry(0.2, 0.2, 0.05, 24); cv.rotateX(Math.PI / 2); cv.translate(0, 0, -0.14); mk(cv, MAT.stripe, spare, false); }
  // Interiør: seter og ratt
  const seats = [];
  for (const z of [0.3, -0.32]) { seats.push(at(rbox(0.46, 0.12, 0.44, 0.05), -0.42, 0.18, z), at(rbox(0.12, 0.62, 0.44, 0.05), -0.66, 0.48, z, 0.12)); }
  const sw = new THREE.TorusGeometry(0.17, 0.022, 8, 28); sw.rotateY(Math.PI / 2); sw.rotateZ(Math.atan2(-0.3, 0.2)); sw.translate(0.22, 0.6, 0.3); seats.push(sw);
  mk(merge(seats), MAT.seat, body);
  // Startnummer på dørene
  for (const z of [1, -1]) { const p = new THREE.PlaneGeometry(0.38, 0.38); if (z < 0) p.rotateY(Math.PI); p.translate(0.05, 0.14, z * (W + 0.006)); mk(p, DECAL.car.mat, body, false); }
  // Antenne med vimpel
  const flagG = new THREE.Group(); flagG.position.set(-1.8, 2.25, -0.72); body.add(flagG);
  mk(segGeo([-1.8, 0.5, -0.74], [-1.8, 2.26, -0.72], 0.01, 6), MAT.dark, body);
  const fl = new THREE.BufferGeometry(); fl.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -0.38, -0.09, 0, 0, -0.2, 0], 3)); fl.computeVertexNormals();
  const flag = mk(fl, MAT.stripe.clone(), flagG, false); flag.material.side = THREE.DoubleSide; MAT.flag = flag.material;
  // Hjul og hjuloppheng (dynamiske)
  const wheels = [[carWheel(false), carWheel(true)], [carWheel(false), carWheel(true)]];
  wheels.flat().forEach(w => { if (w.far) w.hub.rotation.y = Math.PI; root.add(w.hub); });
  const springG = new THREE.TubeGeometry(new Helix(0.075, 8), 140, 0.015, 6, false), damperG = unitCyl(0.032), armG = unitBox(0.08, 0.08), axleG = unitCyl(0.06);
  const susp = [];
  for (let i = 0; i < 2; i++) for (const sd of [1, -1]) susp.push({ i, sd, spring: mk(springG, MAT.spring, root), damper: mk(damperG, MAT.dark, root), arm: mk(armG, MAT.dark, root) });
  const axles = [mk(axleG, MAT.dark, root), mk(axleG, MAT.dark, root)];
  const diffs = [mk(new THREE.SphereGeometry(0.15, 16, 12), MAT.dark, root), mk(new THREE.SphereGeometry(0.15, 16, 12), MAT.dark, root)];
  body.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { type: 'car', root, body, wheels, susp, axles, diffs, flagG, wz: 0.98 };
}
// ---------- Veteranbil: 30-talls roadster med frittstående skjermer, stigtrinn og eikehjul ----------
function vintageWheel(far) {
  if (!GEO.vtTire) {
    const R = 0.4, w = 0.15;
    const prof = [[0.3, -w * 0.45], [R - 0.05, -w * 0.5], [R - 0.01, -w * 0.38], [R, -w * 0.15], [R, w * 0.15], [R - 0.01, w * 0.38], [R - 0.05, w * 0.5], [0.3, w * 0.45]];
    const t = new THREE.LatheGeometry(prof.map(([a, b]) => new V2(a, b)), 48); t.rotateX(Math.PI / 2); GEO.vtTire = t;
    const ww = new THREE.RingGeometry(0.305, 0.355, 48); ww.translate(0, 0, w * 0.5 + 0.003); GEO.vtWhite = ww;
    const rim = new THREE.TorusGeometry(0.29, 0.018, 8, 48); GEO.vtRim = rim;
    const sp = []; for (let k = 0; k < 36; k++) { const a = k / 36 * Math.PI * 2, sd = k % 2 ? 1 : -1; sp.push(segGeo([Math.cos(a) * 0.05, Math.sin(a) * 0.05, sd * 0.05], [Math.cos(a + 0.15 * sd) * 0.285, Math.sin(a + 0.15 * sd) * 0.285, 0], 0.005, 4)); }
    GEO.vtSpokes = merge(sp);
    const hb = new THREE.CylinderGeometry(0.06, 0.075, 0.12, 20); hb.rotateX(Math.PI / 2); hb.translate(0, 0, 0.04); GEO.vtHub = hb;
  }
  const hub = new THREE.Group(), spin = new THREE.Group(); hub.add(spin);
  mk(GEO.vtTire, MAT.rubber, spin); mk(GEO.vtWhite, MAT.white2 || (MAT.white2 = std({ color: '#f3f0e6', roughness: 0.7, side: THREE.DoubleSide })), spin, false);
  mk(GEO.vtRim, MAT.chrome, spin, false); mk(GEO.vtSpokes, MAT.chrome, spin, false); mk(GEO.vtHub, MAT.chrome, spin, false);
  return { hub, spin, far };
}
function fenderGeo(cx, cy, r0, a0, a1, width, zc) {
  const sh = new THREE.Shape(); sh.absarc(0, 0, r0 + 0.035, a0, a1, false); sh.absarc(0, 0, r0, a1, a0, true); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: width, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 3, curveSegments: 40 });
  g.translate(cx, cy, zc - width / 2); return g;
}
function buildVintage() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const FB = std({ color: '#141518', roughness: 0.25, metalness: 0.3 });
  // Ramme, stigtrinn og skjermer (svarte)
  const blk = [at(rbox(3.4, 0.08, 0.9, 0.02), 0.0, -0.08)];
  for (const z of [-1, 1]) {
    blk.push(at(rbox(1.25, 0.04, 0.26, 0.015), -0.05, -0.18, z * 0.72));
    blk.push(fenderGeo(1.15, -0.12, 0.46, 0.15, 2.7, 0.27, z * 0.71));
    blk.push(fenderGeo(-1.2, -0.12, 0.46, 0.35, 3.0, 0.27, z * 0.71));
    // Overgang fra skjerm ned til stigtrinnet
    blk.push(tubeGeo([[0.62, -0.17, z * 0.71], [0.55, -0.18, z * 0.72]], 0.02, 4));
  }
  mk(merge(blk), FB, body);
  // Motorpanser: avrundet, smalt, med kjølespjeld
  const hood = loft([[0, 0.22, 0.36], [0.5, 0.235, 0.36], [1.0, 0.24, 0.34]].map(([y, rx, rz]) => [y, rx, rz]), 28);
  hood.rotateZ(-Math.PI / 2); hood.translate(0.55, 0.3, 0); hood.scale(1, 1, 1);
  const hm = new THREE.Mesh(hood, MAT.paint); body.add(hm); hm.castShadow = true;
  // Karosseri: cockpit og avrundet bakparti
  const tub = new THREE.Shape(); tub.moveTo(0.58, -0.04); tub.lineTo(0.58, 0.56); tub.lineTo(0.26, 0.6); tub.quadraticCurveTo(0.18, 0.6, 0.18, 0.5); tub.lineTo(0.18, 0.12); tub.lineTo(-1.02, 0.12); tub.lineTo(-1.02, 0.5); tub.quadraticCurveTo(-1.3, 0.62, -1.55, 0.52);
  tub.quadraticCurveTo(-1.95, 0.38, -1.95, 0.12); tub.quadraticCurveTo(-1.95, -0.04, -1.75, -0.04); tub.closePath();
  const tubG = new THREE.ExtrudeGeometry(tub, { depth: 1.12, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 5, curveSegments: 24 }); tubG.translate(0, 0, -0.56);
  mk(tubG, MAT.paint, body);
  // Lave dører på hver side av cockpiten
  const door = new THREE.Shape(); door.moveTo(0.2, 0.1); door.lineTo(0.2, 0.52); door.quadraticCurveTo(-0.4, 0.4, -1.04, 0.5); door.lineTo(-1.04, 0.1); door.closePath();
  for (const z of [-1, 1]) { const dg = new THREE.ExtrudeGeometry(door, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 16 }); dg.translate(0, 0, z * 0.56 - 0.03); mk(dg, MAT.paint, body); }
  // Kjølergrill i krom med vertikale spiler, lykter på bøyle, støtfangere
  const ch = [at(rbox(0.12, 0.72, 0.56, 0.05), 1.6, 0.26)];
  const grill = []; for (let k = 0; k < 11; k++) grill.push(at(new THREE.BoxGeometry(0.02, 0.58, 0.018), 1.665, 0.25, -0.2 + k * 0.04));
  for (const z of [-1, 1]) { const b = new THREE.SphereGeometry(0.15, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2); b.rotateZ(-Math.PI / 2); b.translate(1.6, 0.5, z * 0.48); ch.push(b); ch.push(segGeo([1.55, 0.5, z * 0.48], [1.55, 0.5, 0], 0.016)); }
  ch.push(segGeo([1.95, -0.12, -0.75], [1.95, -0.12, 0.75], 0.035), segGeo([-2.0, -0.08, -0.7], [-2.0, -0.08, 0.7], 0.035));
  for (const z of [-1, 1]) ch.push(segGeo([1.95, -0.12, z * 0.5], [1.7, -0.1, z * 0.4], 0.02), segGeo([-2.0, -0.08, z * 0.5], [-1.85, -0.05, z * 0.4], 0.02));
  ch.push(at(new THREE.SphereGeometry(0.035, 10, 8), 1.6, 0.66), segGeo([1.6, 0.66, 0], [1.66, 0.74, 0], 0.012));
  // Frontrute-ramme
  for (const z of [-1, 1]) ch.push(segGeo([0.48, 0.58, z * 0.52], [0.44, 1.02, z * 0.52], 0.018));
  ch.push(segGeo([0.44, 1.02, -0.52], [0.44, 1.02, 0.52], 0.018), segGeo([0.48, 0.58, -0.52], [0.48, 0.58, 0.52], 0.018));
  // Eksosrør og sidespeil
  ch.push(segGeo([0.3, -0.16, -0.62], [-1.6, -0.16, -0.62], 0.03), segGeo([0.55, 0.62, 0.56], [0.6, 0.74, 0.64], 0.01));
  mk(merge(ch), MAT.chrome, body); mk(merge(grill), MAT.dark, body);
  const lamps = []; for (const z of [-1, 1]) { const l = new THREE.CircleGeometry(0.13, 24); l.rotateY(Math.PI / 2); l.translate(1.605, 0.5, z * 0.48); lamps.push(l); }
  mk(merge(lamps), MAT.lamp, body, false);
  mk(merge([at(new THREE.SphereGeometry(0.05, 12, 10), -1.96, 0.3, 0.42), at(new THREE.SphereGeometry(0.05, 12, 10), -1.96, 0.3, -0.42)]), MAT.tail, body, false);
  mk(glassQuad([0.47, 0.6, -0.5], [0.47, 0.6, 0.5], [0.44, 1.0, 0.5], [0.44, 1.0, -0.5]), MAT.glass, body, false);
  // Panserlister og kjølespjeld
  const lv = []; for (const z of [-1, 1]) for (let k = 0; k < 7; k++) lv.push(at(new THREE.BoxGeometry(0.03, 0.14, 0.012), 1.25 - k * 0.07, 0.3, z * 0.365));
  mk(merge(lv), MAT.dark, body);
  // Skinnseter, sammenslått kalesje, ratt
  const leather = std({ color: '#7a3e22', roughness: 0.6 });
  mk(merge([at(rbox(0.5, 0.16, 1.0, 0.07), -0.62, 0.2), at(rbox(0.16, 0.5, 1.0, 0.07), -0.86, 0.45, 0, 0.18)]), leather, body);
  const top = new THREE.CylinderGeometry(0.13, 0.13, 1.08, 16); top.rotateX(Math.PI / 2); top.scale(1.4, 1, 1); top.translate(-1.2, 0.62, 0);
  mk(top, std({ color: '#d9cdae', roughness: 0.9 }), body);
  const sw = new THREE.TorusGeometry(0.2, 0.015, 8, 30); sw.rotateY(Math.PI / 2); sw.rotateZ(-0.6); sw.translate(0.18, 0.58, 0.26);
  mk(merge([sw, segGeo([0.18, 0.58, 0.26], [0.45, 0.3, 0.26], 0.018), at(rbox(0.06, 0.3, 1.1, 0.02), 0.45, 0.42)]), FB, body);
  // Reservehjul bak
  const spare = new THREE.Group(); spare.position.set(-2.03, 0.28, 0); spare.rotation.y = Math.PI / 2; body.add(spare);
  { const w = vintageWheel(false); spare.add(w.hub); }
  // Startnummer på sidene
  for (const z of [1, -1]) { const p = new THREE.PlaneGeometry(0.32, 0.32); if (z < 0) p.rotateY(Math.PI); p.translate(-1.3, 0.26, z * 0.625); mk(p, DECAL.racer.mat, body, false); }
  // Skjerf som vaier
  const scarfG = new THREE.Group(); scarfG.position.set(-0.6, 0.95, 0.38); body.add(scarfG);
  const sc = new THREE.BufferGeometry(); sc.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -0.5, -0.05, 0.02, -0.48, -0.14, 0.03, 0, 0, 0, -0.48, -0.14, 0.03, 0, -0.08, 0], 3)); sc.computeVertexNormals();
  const scarf = mk(sc, MAT.stripe.clone(), scarfG, false); scarf.material.side = THREE.DoubleSide; MAT.scarf = scarf.material;
  // Hjul (dynamiske)
  const wheels = [[vintageWheel(false), vintageWheel(true)], [vintageWheel(false), vintageWheel(true)]];
  wheels.flat().forEach(w => { if (w.far) w.hub.rotation.y = Math.PI; root.add(w.hub); });
  const arms = [];
  for (let i = 0; i < 2; i++) for (const sd of [1, -1]) arms.push({ i, sd, up: 0.02, m: mk(unitBox(0.05, 0.05), FB, root) });
  body.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { type: 'racer', root, body, wheels, arms, scarfG, wz: 0.71 };
}

// ================= Motorsykkel: crossersykkel-detaljer =================
function upgradeBike(B) {
  const body = B.body, WP = std({ color: '#f2f3ef', roughness: 0.42, metalness: 0 });
  // Lav skjerm på forhjulet byttes mot en høy crosserskjerm under styret
  for (const c of B.fw.hub.children) if (c.isMesh && c.material === MAT.paintPlain) c.visible = false;
  const fe = shapeOf([[0.4, 0.44], [0.52, 0.475], [0.68, 0.49], [0.86, 0.47], [1.02, 0.425], [1.16, 0.35], [1.2, 0.31], [1.15, 0.315], [1.0, 0.395], [0.85, 0.44], [0.68, 0.46], [0.52, 0.447], [0.41, 0.415]]);
  mk(extrude(fe, 0.13, 0.025, undefined, 4), WP, body);
  // Bakskjerm som stikker opp bak setet
  mk(extrude(shapeOf([[-1.0, 0.5], [-1.2, 0.54], [-1.42, 0.62], [-1.47, 0.6], [-1.24, 0.49], [-1.0, 0.46]]), 0.2, 0.02, undefined, 3), WP, body);
  // Håndbeskyttere
  for (const sd of [1, -1]) {
    const hg = tubeGeo([[0.43, 0.8, sd * 0.33], [0.55, 0.83, sd * 0.4], [0.58, 0.8, sd * 0.45], [0.49, 0.78, sd * 0.47]], 0.03, 20, 8);
    mk(hg, WP, body);
    const sh = new THREE.SphereGeometry(0.09, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2); sh.scale(1.1, 0.55, 0.42); sh.rotateZ(-Math.PI / 2); sh.translate(0.55, 0.81, sd * 0.42); mk(sh, MAT.paint, body);
  }
  // Motorbeskyttelse, gaffelbeskyttere og kjøleribber
  mk(merge([at(rbox(0.52, 0.03, 0.27, 0.012), 0.04, -0.355), at(rbox(0.03, 0.12, 0.27, 0.012), 0.31, -0.29, 0, -0.5)]), MAT.dark, body);
  const lv = []; for (let k = 0; k < 4; k++) for (const z of [0.218, -0.218]) lv.push(at(new THREE.BoxGeometry(0.16, 0.012, 0.01), 0.38, 0.22 + k * 0.05, z, -0.9));
  mk(merge(lv), MAT.dark, body);
  for (const f of B.fork) { const g = new THREE.BoxGeometry(0.05, 0.22, 0.03); g.translate(0.02, 0, f.sd * 0.025); const m = mk(g, WP, f.lo); m.position.set(0, 0.34, 0); }
  // Startnummer på frontplaten
  const np = canvasTex(128, 128, (x, W, H) => { x.fillStyle = '#ffd400'; x.fillRect(0, 0, W, H); x.fillStyle = '#111'; x.font = "bold 92px 'Arial Black',sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('21', W / 2, H / 2 + 6); });
  const pl = new THREE.PlaneGeometry(0.2, 0.2); pl.rotateY(Math.PI / 2); pl.rotateZ(-0.35); pl.translate(0.66, 0.53, 0); mk(pl, new THREE.MeshStandardMaterial({ map: np, roughness: 0.5 }), body, false);
  return B;
}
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

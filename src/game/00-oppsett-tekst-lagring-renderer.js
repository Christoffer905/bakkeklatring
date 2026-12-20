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

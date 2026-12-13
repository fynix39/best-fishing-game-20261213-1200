// Pure harbour simulation: clock, tide, weather, casting, the fight, contracts.
// Rendering and input live elsewhere; this file can be driven headlessly by tools.
import { makeRng } from './rng.js';
import { SPECIES, SPOTS, WEATHERS, CONTRACTS, UPGRADES, LINES } from './data.js';

export const DAY_START = 360;   // 06:00
export const DAY_END = 1200;    // 20:00, ledger bell

export function tideAt(minutes) {
  const phase = ((minutes - DAY_START) / 360) * Math.PI; // two full turns a day
  const level = Math.sin(phase);
  const rising = Math.cos(phase) > 0;
  const name = level > 0.72 ? 'high' : level < -0.72 ? 'low' : rising ? 'rising' : 'falling';
  return { level, name, label: { high: 'HIGH TIDE', low: 'LOW TIDE', rising: 'TIDE RISING', falling: 'TIDE FALLING' }[name] };
}

export function newDay(seed) {
  const rng = makeRng(seed * 7919 + 13);
  const weatherPlan = [];
  let t = DAY_START;
  while (t < DAY_END) { weatherPlan.push({ from: t, id: rng.pick(WEATHERS).id }); t += rng.int(95, 150); }
  return {
    seed, rng, minutes: DAY_START + 95, phase: 'aim', spot: 0,
    aim: 0.62, power: 0, powerDir: 1, bobber: null, waitT: 0, biteT: 0,
    hooked: null, tension: 0, progress: 0, surgeT: 0, surgeState: 'calm',
    coins: 90, dayValue: 0, catches: 0, snaps: 0, bestKg: 0,
    log: [], owned: new Set(), weatherPlan, weatherIdx: 0,
    contracts: CONTRACTS.map((c) => ({ ...c, got: 0, done: false })),
    banner: 'PORT SABLE — the tide ledger opens', bannerT: 4,
    dialogue: 'Odo: "Sign the ledger, mind the tide, feed the town."',
    card: null, events: [], shake: 0, splash: [], castCount: 0,
  };
}

export const weatherOf = (s) => WEATHERS.find((w) => w.id === s.weatherPlan[s.weatherIdx].id);
export const spotOf = (s) => SPOTS[s.spot];
export const tensionLimit = (s) => 100 + (s.owned.has('line3') ? 65 : s.owned.has('line2') ? 30 : 0);
export const reelSpeed = (s) => 13 * (s.owned.has('rod3') ? 1.55 : s.owned.has('rod2') ? 1.25 : 1);
export const biteWindow = (s) => 1.15 * (s.owned.has('lantern') ? 1.6 : 1);

function say(s, pool) { s.dialogue = s.rng.pick(LINES[pool]); }
function banner(s, text) { s.banner = text; s.bannerT = 4.5; }

export function chooseSpecies(s, distance) {
  const tide = tideAt(s.minutes).name;
  const weather = weatherOf(s).id;
  const spot = spotOf(s).id;
  const pool = [];
  for (const sp of SPECIES) {
    let w = sp.rarity === 'common' ? 30 : sp.rarity === 'uncommon' ? 16 : sp.rarity === 'rare' ? 6 : 1.6;
    if (!sp.spots.includes(spot)) w *= 0.12;
    if (sp.tide !== 'any') w *= sp.tide === tide ? 3.2 : 0.35;
    if (sp.weather !== 'any') w *= sp.weather === weather ? 3.6 : 0.3;
    if (distance > 0.72 && (sp.rarity === 'rare' || sp.rarity === 'legendary')) w *= 2.4;
    if (distance < 0.3 && sp.rarity === 'legendary') w *= 0.2;
    if (s.owned.has('bait3') && sp.rarity !== 'common') w *= 1.8;
    pool.push([sp, w]);
  }
  let roll = s.rng.next() * pool.reduce((a, [, w]) => a + w, 0);
  for (const [sp, w] of pool) { roll -= w; if (roll <= 0) return sp; }
  return pool[0][0];
}

function landCatch(s) {
  const f = s.hooked;
  const midKg = (f.species.kg[0] + f.species.kg[1]) / 2;
  const value = Math.round(f.species.coins * (0.6 + 0.8 * (f.kg / midKg)) * (s.owned.has('creel') ? 1.2 : 1));
  s.coins += value; s.dayValue += value; s.catches += 1;
  s.bestKg = Math.max(s.bestKg, f.kg);
  const entry = { name: f.species.name, kg: f.kg, value, at: clockLabel(s.minutes), rarity: f.species.rarity };
  s.log.unshift(entry);
  let contractNote = '';
  for (const c of s.contracts) {
    if (!c.done && c.want === f.species.id && f.kg >= c.minKg) {
      c.got += 1;
      if (c.got >= c.count) {
        c.done = true; s.coins += c.pay; s.dayValue += c.pay;
        contractNote = `Contract complete: ${c.title} +${c.pay} coins`;
        banner(s, `CONTRACT COMPLETE — ${c.title} +${c.pay}`);
        say(s, 'contract');
      } else contractNote = `${c.title}: ${c.got}/${c.count}`;
      break;
    }
  }
  s.card = { ...entry, species: f.species, contractNote };
  s.phase = 'card'; s.hooked = null; s.events.push('catch');
  if (f.species.rarity === 'rare' || f.species.rarity === 'legendary') say(s, 'rare');
}

export function clockLabel(minutes) {
  const h = Math.floor(minutes / 60), m = Math.floor(minutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function buyUpgrade(s, id) {
  const up = UPGRADES.find((u) => u.id === id);
  if (!up || s.owned.has(id) || s.coins < up.cost) return false;
  // a better rod/line replaces its slot-mate in the owned set
  for (const other of UPGRADES) if (other.slot === up.slot && other.id !== id) s.owned.delete(other.id);
  s.owned.add(id); s.coins -= up.cost; s.events.push('buy');
  s.dialogue = `Tam: "${up.name}. The fish have been notified."`;
  return true;
}

// input: {aimDelta, hold, pressed, spot} — pressed is an edge trigger for this tick.
export function tick(s, dt, input = {}) {
  if (s.phase === 'ledger') return s;
  s.minutes += dt * 1.6; // a harbour day in about nine real minutes
  s.bannerT = Math.max(0, s.bannerT - dt);
  s.shake = Math.max(0, s.shake - dt * 2.2);
  while (s.weatherIdx + 1 < s.weatherPlan.length && s.minutes >= s.weatherPlan[s.weatherIdx + 1].from) {
    s.weatherIdx += 1;
    const w = weatherOf(s);
    banner(s, `${w.name.toUpperCase()} — ${w.note}`);
    say(s, 'weather'); s.events.push('weather');
  }
  if (s.minutes >= DAY_END) { s.phase = 'ledger'; s.events.push('ledger'); return s; }
  if (input.spot !== undefined && (s.phase === 'aim')) s.spot = input.spot;

  if (s.phase === 'aim') {
    s.aim = Math.min(1, Math.max(0.12, s.aim + (input.aimDelta || 0) * dt));
    if (input.pressed) { s.phase = 'charge'; s.power = 0; s.powerDir = 1; }
  } else if (s.phase === 'charge') {
    s.power += s.powerDir * dt * 0.85;
    if (s.power >= 1) { s.power = 1; s.powerDir = -1; }
    if (s.power <= 0) { s.power = 0; s.powerDir = 1; }
    if (!input.hold) {
      const dist = 0.18 + s.power * 0.78;
      s.bobber = { dist, x: 0, y: 0, fly: 0 };
      s.phase = 'castfly'; s.castCount += 1; s.events.push('cast');
    }
  } else if (s.phase === 'castfly') {
    s.bobber.fly += dt * 1.7;
    if (s.bobber.fly >= 1) {
      s.phase = 'wait';
      const lure = s.owned.has('bait2') ? 0.65 : 1;
      s.waitT = s.rng.range(1.2, 3.6) * lure / weatherOf(s).bite;
      s.events.push('splash');
    }
  } else if (s.phase === 'wait') {
    s.waitT -= dt;
    if (s.waitT <= 0) {
      const species = chooseSpecies(s, s.bobber.dist);
      const kg = Math.round(s.rng.range(species.kg[0], species.kg[1]) * 10) / 10;
      s.hooked = { species, kg, stamina: 0.7 + kg / 9 };
      s.phase = 'bite'; s.biteT = biteWindow(s); say(s, 'bite'); s.events.push('bite');
    }
  } else if (s.phase === 'bite') {
    s.biteT -= dt;
    if (input.pressed) {
      s.phase = 'reel'; s.tension = 18; s.progress = 4;
      s.surgeT = s.rng.range(1.4, 2.6); s.surgeState = 'calm'; s.events.push('hook');
      if (s.hooked.species.rarity === 'legendary') banner(s, `${s.hooked.species.name.toUpperCase()} ON THE LINE!`);
    } else if (s.biteT <= 0) {
      s.phase = 'aim'; s.hooked = null; s.bobber = null;
      s.dialogue = 'Pip: "It nibbled and left. Rude."'; s.events.push('miss');
    }
  } else if (s.phase === 'reel') {
    const f = s.hooked;
    s.surgeT -= dt;
    const rhythm = { calm: 3.4, darting: 2.1, bulldog: 2.7, leaper: 2.4, royal: 1.9 }[f.species.fight];
    if (s.surgeState === 'calm' && s.surgeT <= 0.65) { s.surgeState = 'telegraph'; s.events.push('telegraph'); }
    if (s.surgeState === 'telegraph' && s.surgeT <= 0) { s.surgeState = 'surge'; s.surgeT = 0.95; s.shake = 0.7; s.events.push('surge'); }
    if (s.surgeState === 'surge' && s.surgeT <= 0) { s.surgeState = 'calm'; s.surgeT = rhythm * s.rng.range(0.8, 1.25); }
    const surging = s.surgeState === 'surge';
    if (input.hold) {
      s.progress += reelSpeed(s) * dt * (surging ? 0.25 : 1) / f.stamina;
      s.tension += dt * (surging ? 52 : 17) * (0.75 + f.kg / 14) * (s.owned.has('rod3') ? 0.82 : 1);
    } else {
      s.tension -= dt * 46;
      s.progress -= dt * (surging ? 4.5 : 1.1);
    }
    s.tension = Math.max(0, s.tension);
    s.progress = Math.max(0, s.progress);
    if (s.tension >= tensionLimit(s)) {
      s.phase = 'aim'; s.snaps += 1; s.hooked = null; s.bobber = null; s.shake = 1;
      banner(s, 'LINE SNAPPED — the ledger records a loss');
      say(s, 'snap'); s.events.push('snap');
    } else if (s.progress >= 100) landCatch(s);
  } else if (s.phase === 'card') {
    if (input.pressed) { s.phase = 'aim'; s.card = null; s.bobber = null; }
  }
  return s;
}

// The harbour autopilot: reads the same telegraphs a player reads.
// Used by ?auto=1 demo mode, the screenshot scenes, and the headless verifier.
import { tick, buyUpgrade, tensionLimit } from './sim.js';
import { UPGRADES, CONTRACTS } from './data.js';

// Spot whose water best serves the earliest unfinished contract.
function contractSpot(s) {
  const open = s.contracts.find((c) => !c.done);
  if (!open) return s.spot;
  const want = { bream: 2, eel: 1, bass: 0, sprat: 0, wrasse: 1, mackerel: 0, ray: 1, mooncarp: 2, tuna: 3, sole: 2 };
  return want[open.want] ?? s.spot;
}

export function autopilotInput(s) {
  const input = { aimDelta: 0, hold: false, pressed: false };
  if (s.phase === 'aim') {
    input.spot = contractSpot(s);
    const targetAim = 0.78;
    input.aimDelta = Math.sign(targetAim - s.aim) * 0.9;
    if (Math.abs(targetAim - s.aim) < 0.03) input.pressed = true;
  } else if (s.phase === 'charge') {
    input.hold = s.power < 0.82; // long cast: bigger, rarer fish
  } else if (s.phase === 'bite') {
    input.pressed = true;
  } else if (s.phase === 'reel') {
    const limit = tensionLimit(s);
    // Reel hard in the calm, ease off the instant a surge is telegraphed.
    input.hold = s.surgeState === 'calm' && s.tension < limit * 0.72;
  } else if (s.phase === 'card') {
    input.pressed = true;
  }
  return input;
}

export function autopilotShop(s) {
  for (const up of [...UPGRADES].sort((a, b) => a.cost - b.cost)) {
    if (!s.owned.has(up.id) && s.coins >= up.cost + 40) buyUpgrade(s, up.id);
  }
}

// Play whole casts headlessly until `goal` catches are banked or the day ends.
export function playUntil(s, goal, maxTicks = 400000) {
  let ticks = 0;
  while (s.catches < goal && s.phase !== 'ledger' && ticks < maxTicks) {
    if (s.phase === 'aim') autopilotShop(s);
    tick(s, 1 / 30, autopilotInput(s));
    ticks += 1;
  }
  return { ticks, catches: s.catches, phase: s.phase };
}

export const contractCount = () => CONTRACTS.length;

// Headless harbour audit: content counts, autopilot reliability across seeds,
// and that a full day always reaches the ledger bell.
import { newDay } from '../game/src/sim.js';
import { playUntil } from '../game/src/autopilot.js';
import { SPECIES, CONTRACTS, UPGRADES, SPOTS, WEATHERS, PEOPLE } from '../game/src/data.js';

let failures = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures += 1;
};

check('species >= 12', SPECIES.length >= 12, `${SPECIES.length} species`);
check('contracts >= 8', CONTRACTS.length >= 8, `${CONTRACTS.length} contracts`);
check('upgrades >= 6', UPGRADES.length >= 6, `${UPGRADES.length} upgrades`);
check('spots >= 4', SPOTS.length >= 4, SPOTS.map((s) => s.name).join(', '));
check('weathers >= 4', WEATHERS.length >= 4, WEATHERS.map((w) => w.name).join(', '));
check('named people >= 4', Object.keys(PEOPLE).length >= 4, Object.values(PEOPLE).map((p) => p.name).join(', '));
check('every contract wants a real species',
  CONTRACTS.every((c) => SPECIES.some((sp) => sp.id === c.want)));

for (let seed = 1; seed <= 10; seed++) {
  const s = newDay(seed);
  const result = playUntil(s, 999); // play the whole day out
  check(`seed ${seed} autopilot finishes the day`,
    s.phase === 'ledger' && s.catches >= 6,
    `${s.catches} catches, ${s.snaps} snaps, day value ${s.dayValue}, ${result.ticks} ticks`);
}

// Determinism of the simulation itself: same seed, same harbour.
const a = newDay(7); playUntil(a, 999);
const b = newDay(7); playUntil(b, 999);
check('simulation deterministic for seed 7',
  a.catches === b.catches && a.dayValue === b.dayValue && a.coins === b.coins,
  `${a.catches} catches / ${a.dayValue} day value both runs`);

console.log(failures === 0 ? 'ALL PASS' : `${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);

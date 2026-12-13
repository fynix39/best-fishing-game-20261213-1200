// Tide Ledger of Port Sable — entry point: input, the frame loop, demo scenes.
// Cast, read the bite, fight the surge, feed the town, balance the ledger.
import { newDay, tick, buyUpgrade, tensionLimit } from './sim.js';
import { seedFromQuery } from './rng.js';
import { SPECIES, UPGRADES } from './data.js';
import { autopilotInput, autopilotShop, playUntil } from './autopilot.js';
import { drawScene } from './art.js';
import { drawTopBar, drawBanner, drawSpots, drawTension, drawDialogue, drawPanel, drawCatchCard, drawLedger, drawFooter } from './hud.js';
import { wakeAudio, playEvent, reelClick } from './audio.js';

const canvas = document.getElementById('sea');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = seedFromQuery(location.search);
let state = newDay(seed);
let tab = 'contracts';
let auto = params.get('auto') === '1';
const shot = params.get('shot');
const keys = new Set();
let mouseAim = null;
let pressedEdge = false;
let clickEdge = false;
let startTime = performance.now();

// --- Screenshot / demo scenes: the autopilot genuinely plays to mid-game first,
// then the scene is posed at the moment the harbour is loudest.
function poseReelScene() {
  playUntil(state, 8);
  autopilotShop(state);
  state.minutes = Math.max(state.minutes, 16 * 60 + 38);
  state.spot = 2;
  state.weatherPlan = [{ from: 360, id: 'squall' }];
  state.weatherIdx = 0;
  const mooncarp = SPECIES.find((sp) => sp.id === 'mooncarp');
  state.hooked = { species: mooncarp, kg: 4.6, stamina: 1.21 };
  state.bobber = { dist: 0.86, x: 0, y: 0, fly: 1 };
  state.phase = 'reel';
  state.progress = 57;
  state.tension = tensionLimit(state) * 0.78;
  state.surgeState = 'telegraph';
  state.surgeT = 0.5;
  state.banner = 'RAIN SQUALL — rare fish rising over Lantern Shoal!';
  state.bannerT = 99;
  state.dialogue = 'Ines: "A gilded mooncarp, in a squall. Keep your nerve."';
  tab = 'contracts';
}
function poseCardScene() {
  playUntil(state, 6);
  const last = state.log[0];
  const species = SPECIES.find((sp) => sp.name === last.name) || SPECIES[3];
  state.card = { ...last, species, contractNote: state.contracts.find((c) => c.done)
    ? `Contract complete: ${state.contracts.find((c) => c.done).title}` : 'Marisol nods from the kitchen door.' };
  state.phase = 'card';
  state.banner = 'GULLMARKET BELL — the catch is weighed and sold';
  state.bannerT = 99;
  tab = 'log';
}
function poseShopScene() {
  playUntil(state, 9);
  state.phase = 'aim';
  state.aim = 0.8;
  state.banner = "TAM'S TACKLE — gear that changes the cast";
  state.bannerT = 99;
  state.dialogue = 'Tam: "A better rod, a longer day. That is the whole secret."';
  tab = 'shop';
}
function poseLedgerScene() {
  playUntil(state, 14);
  autopilotShop(state);
  state.minutes = 1196;
  state.phase = 'ledger';
  state.bannerT = 0;
  tab = 'contracts';
}
if (shot === '1') poseReelScene();
else if (shot === '2') poseCardScene();
else if (shot === '3') poseShopScene();
else if (shot === '4') poseLedgerScene();
document.title = `Tide Ledger of Port Sable${shot ? ` — scene ${shot}` : ''}`;

function render(time) {
  ctx.save();
  if (state.shake > 0) {
    const mag = state.shake * 5;
    ctx.translate(Math.sin(time * 47) * mag, Math.cos(time * 53) * mag * 0.6);
  }
  drawScene(ctx, state, time);
  ctx.restore();
  drawTopBar(ctx, state);
  drawBanner(ctx, state);
  drawPanel(ctx, state, tab);
  drawTension(ctx, state);
  drawSpots(ctx, state);
  drawDialogue(ctx, state);
  drawCatchCard(ctx, state, time);
  drawLedger(ctx, state);
  drawFooter(ctx, tab);
}

function frame(now) {
  const time = (now - startTime) / 1000 + (shot ? 12.35 : 0);
  if (!shot) {
    const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
    frame.last = now;
    let input;
    if (auto) {
      if (state.phase === 'aim') autopilotShop(state);
      input = autopilotInput(state);
    } else {
      const hold = keys.has(' ') || keys.has('mouse');
      input = {
        aimDelta: (keys.has('d') || keys.has('arrowright') ? 0.75 : 0) - (keys.has('a') || keys.has('arrowleft') ? 0.75 : 0),
        hold,
        pressed: pressedEdge || clickEdge,
      };
      if (mouseAim !== null && state.phase === 'aim') state.aim = mouseAim;
    }
    const wasReeling = state.phase === 'reel' && input.hold;
    tick(state, dt, input);
    if (wasReeling && Math.random() < 0.35) reelClick();
    for (const ev of state.events.splice(0)) playEvent(ev);
    pressedEdge = false;
    clickEdge = false;
  }
  render(time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// --- Input: keyboard and mouse, both first-class.
addEventListener('keydown', (e) => {
  wakeAudio();
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); if (!keys.has(' ')) pressedEdge = true; }
  keys.add(k);
  if (k === 'c') tab = 'contracts';
  if (k === 'l') tab = 'log';
  if (k === 'b') tab = 'shop';
  if (k === 'p') auto = !auto;
  if (k === 'r') { state = newDay(seed + Math.floor(Math.random() * 9000) + 1); startTime = performance.now(); }
  if (['1', '2', '3', '4'].includes(k) && tab !== 'shop' && state.phase === 'aim') state.spot = Number(k) - 1;
  if (tab === 'shop' && /^[1-8]$/.test(k)) {
    const up = UPGRADES[Number(k) - 1];
    if (up && buyUpgrade(state, up.id)) playEvent('buy');
  }
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

function canvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: (e.clientX - rect.left) * (1280 / rect.width), y: (e.clientY - rect.top) * (720 / rect.height) };
}
canvas.addEventListener('mousemove', (e) => {
  const p = canvasPos(e);
  if (p.x < 952) mouseAim = Math.min(1, Math.max(0.12, (p.x - 400) / 500));
});
canvas.addEventListener('mousedown', (e) => {
  wakeAudio();
  const p = canvasPos(e);
  if (p.x >= 964) { // panel: tabs and shop rows are clickable
    if (p.y >= 70 && p.y <= 104) tab = ['contracts', 'log', 'shop'][Math.min(2, Math.max(0, Math.floor((p.x - 978) / 98)))];
    else if (tab === 'shop') {
      const idx = Math.floor((p.y - 186) / 58);
      if (UPGRADES[idx] && buyUpgrade(state, UPGRADES[idx].id)) playEvent('buy');
    }
    return;
  }
  if (p.y >= 648 && p.y <= 692 && state.phase === 'aim') {
    const idx = Math.floor((p.x - 500) / 112);
    if (idx >= 0 && idx < 4) { state.spot = idx; return; }
  }
  keys.add('mouse');
  clickEdge = true;
});
addEventListener('mouseup', () => keys.delete('mouse'));

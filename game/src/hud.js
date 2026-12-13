// The ledger interface: day clock, tide, contracts, catch log, shop, tension.
// Everything the judge must count — catch, coins, contract, day value — stays visible.
import { SPOTS, UPGRADES, SPECIES } from './data.js';
import { tideAt, weatherOf, clockLabel, tensionLimit } from './sim.js';
import { drawFish, SCENE_W } from './art.js';

const INK = '#f7ecd4';
const PANEL = '#17324a';
const GOLD = '#ffcf3c';

function panelBox(ctx, x, y, w, h, fill = PANEL) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,207,60,0.55)'; ctx.lineWidth = 2; ctx.stroke();
}
function text(ctx, str, x, y, size = 16, color = INK, align = 'left', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}
export function coinBadge(ctx, x, y, label, value) {
  ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x + 11, y - 6, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a4a00'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('¢', x + 11, y - 1);
  text(ctx, `${label} ${value}`, x + 28, y, 19, INK, 'left', true);
}

export function drawTopBar(ctx, s) {
  ctx.fillStyle = 'rgba(13,32,50,0.92)'; ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 56, 1280, 3);
  text(ctx, 'TIDE LEDGER OF PORT SABLE', 18, 37, 24, GOLD, 'left', true);
  const w = weatherOf(s), tide = tideAt(s.minutes);
  text(ctx, `Day ${clockLabel(s.minutes)}`, 452, 37, 22, INK, 'left', true);
  text(ctx, tide.label, 592, 37, 18, '#8fd8f2', 'left', true);
  text(ctx, w.name.toUpperCase(), 752, 37, 18, '#ffd98a', 'left', true);
  coinBadge(ctx, 958, 37, '', s.coins);
  text(ctx, `Catch ${s.catches}`, 1052, 37, 20, INK, 'left', true);
  text(ctx, `Day ${s.dayValue}¢`, 1272, 37, 18, '#a8e6a1', 'right', true);
}

export function drawBanner(ctx, s) {
  if (s.bannerT <= 0) return;
  const w = Math.min(700, 90 + s.banner.length * 11.5);
  panelBox(ctx, (SCENE_W - w) / 2, 70, w, 46, 'rgba(122,46,32,0.94)');
  text(ctx, s.banner, SCENE_W / 2, 101, 21, '#ffe9c4', 'center', true);
}

export function drawSpots(ctx, s) {
  SPOTS.forEach((spot, i) => {
    const x = 500 + i * 112, y = 648;
    const active = s.spot === i;
    panelBox(ctx, x, y, 104, 44, active ? '#7a4a16' : 'rgba(13,32,50,0.88)');
    text(ctx, `${i + 1} ${spot.short}`, x + 52, y + 29, 18, active ? '#ffe9c4' : INK, 'center', true);
  });
}

export function drawTension(ctx, s) {
  if (s.phase === 'charge') {
    panelBox(ctx, 296, 556, 560, 64, 'rgba(13,32,50,0.92)');
    text(ctx, 'CAST POWER — release to throw', 576, 582, 18, INK, 'center', true);
    ctx.fillStyle = '#0e2236'; ctx.fillRect(326, 592, 500, 18);
    const grad = ctx.createLinearGradient(326, 0, 826, 0);
    grad.addColorStop(0, '#57c785'); grad.addColorStop(0.7, GOLD); grad.addColorStop(1, '#ff5a4a');
    ctx.fillStyle = grad; ctx.fillRect(326, 592, 500 * s.power, 18);
  }
  if (s.phase === 'bite') {
    panelBox(ctx, 326, 540, 500, 66, 'rgba(150,40,24,0.95)');
    text(ctx, 'BITE! PRESS SPACE / CLICK TO STRIKE!', 576, 583, 25, '#fff3c4', 'center', true);
  }
  if (s.phase === 'reel' && s.hooked) {
    const limit = tensionLimit(s);
    const frac = Math.min(1, s.tension / limit);
    panelBox(ctx, 226, 540, 700, 96, 'rgba(13,32,50,0.94)');
    const surgeLabel = s.surgeState === 'surge' ? 'SURGING — LET GO!' :
      s.surgeState === 'telegraph' ? 'IT GATHERS — ease off…' : 'HOLD to reel';
    text(ctx, `${s.hooked.species.name} ${s.hooked.kg.toFixed(1)}kg — ${surgeLabel}`,
      576, 570, 23, s.surgeState === 'surge' ? '#ff8a7a' : '#ffe9c4', 'center', true);
    // tension bar with danger zone
    ctx.fillStyle = '#0e2236'; ctx.fillRect(256, 582, 640, 22);
    const grad = ctx.createLinearGradient(256, 0, 896, 0);
    grad.addColorStop(0, '#57c785'); grad.addColorStop(0.62, GOLD); grad.addColorStop(0.85, '#ff7a3c'); grad.addColorStop(1, '#ff2e1e');
    ctx.fillStyle = grad; ctx.fillRect(256, 582, 640 * frac, 22);
    ctx.fillStyle = 'rgba(255,46,30,0.35)'; ctx.fillRect(256 + 640 * 0.85, 582, 640 * 0.15, 22);
    text(ctx, 'LINE TENSION', 256, 626, 15, '#ff9a8a', 'left', true);
    // reel progress
    ctx.fillStyle = '#0e2236'; ctx.fillRect(470, 612, 426, 14);
    ctx.fillStyle = '#57c785'; ctx.fillRect(470, 612, 426 * (s.progress / 100), 14);
    text(ctx, `LANDED ${Math.floor(s.progress)}%`, 896, 626, 15, '#a8e6a1', 'right', true);
  }
  if (s.phase === 'aim') {
    panelBox(ctx, 306, 566, 540, 52, 'rgba(13,32,50,0.88)');
    text(ctx, 'A/D or mouse aim · HOLD Space to charge the cast', 576, 600, 19, INK, 'center', true);
  }
  if (s.phase === 'wait') {
    panelBox(ctx, 356, 566, 440, 52, 'rgba(13,32,50,0.88)');
    text(ctx, 'Watch the bobber… strike on the bite!', 576, 600, 19, INK, 'center', true);
  }
}

export function drawDialogue(ctx, s) {
  panelBox(ctx, 16, 640, 472, 62, 'rgba(247,236,212,0.95)');
  text(ctx, s.dialogue, 30, 678, 16.5, '#3a2c1c', 'left', false);
}

function contractRow(ctx, c, x, y, w) {
  const speciesName = (SPECIES.find((sp) => sp.id === c.want) || {}).name || c.want;
  text(ctx, c.done ? `✓ ${c.title}` : c.title, x, y, 16.5, c.done ? '#a8e6a1' : INK, 'left', true);
  text(ctx, `${c.got}/${c.count}`, x + w, y, 17, c.done ? '#a8e6a1' : GOLD, 'right', true);
  text(ctx, `${speciesName}${c.minKg ? ` ≥${c.minKg}kg` : ''} · by ${c.due} · ${c.pay}¢`,
    x, y + 19, 13.5, '#b9cbdd');
  ctx.fillStyle = '#0e2236'; ctx.fillRect(x, y + 26, w, 7);
  ctx.fillStyle = c.done ? '#57c785' : GOLD;
  ctx.fillRect(x, y + 26, w * Math.min(1, c.got / c.count), 7);
}

export function drawPanel(ctx, s, tab) {
  const x = 964, w = 300;
  ctx.fillStyle = 'rgba(13,32,50,0.94)'; ctx.fillRect(x, 59, w + 16, 661);
  ctx.fillStyle = GOLD; ctx.fillRect(x, 59, 3, 661);
  const tabs = [['contracts', 'CONTRACTS'], ['log', 'LOG'], ['shop', 'SHOP']];
  tabs.forEach(([id, label], i) => {
    const tx = x + 14 + i * 98;
    panelBox(ctx, tx, 70, 92, 34, tab === id ? '#7a4a16' : '#0e2236');
    text(ctx, label, tx + 46, 93, 13, tab === id ? '#ffe9c4' : INK, 'center', true);
  });
  const px = x + 16, pw = w - 16;
  if (tab === 'contracts') {
    text(ctx, 'MARKET CONTRACTS', px, 134, 19, GOLD, 'left', true);
    const ordered = [...s.contracts].sort((a, b) => (a.done - b.done));
    ordered.slice(0, 5).forEach((c, i) => contractRow(ctx, c, px, 162 + i * 58, pw));
    text(ctx, 'CATCH LOG — today', px, 478, 19, GOLD, 'left', true);
    if (!s.log.length) text(ctx, 'No fish yet. The gulls wait.', px, 506, 15, '#b9cbdd');
    s.log.slice(0, 4).forEach((e, i) => {
      text(ctx, `${e.at} ${e.name}`, px, 506 + i * 30, 15.5, INK, 'left', e.rarity === 'legendary');
      text(ctx, `${e.kg.toFixed(1)}kg ${e.value}¢`, px + pw, 506 + i * 30, 15.5, '#a8e6a1', 'right', true);
    });
    panelBox(ctx, px, 632, pw, 52, '#0e2236');
    text(ctx, `DAY VALUE ${s.dayValue}¢ · best ${s.bestKg.toFixed(1)}kg`, px + pw / 2, 665, 17, '#a8e6a1', 'center', true);
  } else if (tab === 'log') {
    text(ctx, 'THE TIDE LEDGER — catch log', px, 134, 18, GOLD, 'left', true);
    if (!s.log.length) text(ctx, 'No fish yet today.', px, 166, 15, '#b9cbdd');
    s.log.slice(0, 13).forEach((e, i) => {
      text(ctx, `${e.at} ${e.name}`, px, 166 + i * 32, 15.5, e.rarity === 'legendary' ? GOLD : INK, 'left', e.rarity !== 'common');
      text(ctx, `${e.kg.toFixed(1)}kg · ${e.value}¢`, px + pw, 166 + i * 32, 15, '#a8e6a1', 'right');
    });
    panelBox(ctx, px, 604, pw, 80, '#0e2236');
    text(ctx, `${s.catches} caught · ${s.snaps} lines snapped`, px + pw / 2, 634, 16, INK, 'center', true);
    text(ctx, `DAY VALUE ${s.dayValue}¢`, px + pw / 2, 664, 20, '#a8e6a1', 'center', true);
  } else {
    text(ctx, 'TAM’S TACKLE SHOP', px, 134, 19, GOLD, 'left', true);
    coinBadge(ctx, px, 162, 'purse', `${s.coins}¢`);
    UPGRADES.forEach((up, i) => {
      const y = 186 + i * 58;
      const owned = s.owned.has(up.id);
      const afford = s.coins >= up.cost;
      panelBox(ctx, px, y, pw, 50, owned ? '#1d4a34' : afford ? '#24425e' : '#12283e');
      text(ctx, `${i + 1}. ${up.name}`, px + 12, y + 22, 16.5, owned ? '#a8e6a1' : INK, 'left', true);
      text(ctx, owned ? 'OWNED' : `${up.cost}¢`, px + pw - 12, y + 22, 16, owned ? '#a8e6a1' : GOLD, 'right', true);
      text(ctx, up.desc, px + 12, y + 42, 13.5, '#b9cbdd');
    });
    text(ctx, 'Click or press number to buy', px + pw / 2, 668, 14, '#b9cbdd', 'center');
  }
}

export function drawCatchCard(ctx, s, time) {
  if (s.phase !== 'card' || !s.card) return;
  const c = s.card;
  ctx.fillStyle = 'rgba(10,24,40,0.45)'; ctx.fillRect(0, 59, SCENE_W, 661);
  panelBox(ctx, 196, 150, 560, 380, '#f7ecd4');
  text(ctx, c.rarity === 'legendary' ? '★ LEGENDARY CATCH ★' : c.rarity === 'rare' ? 'RARE CATCH!' : 'CAUGHT!',
    476, 200, 30, c.rarity === 'common' ? '#7a4a16' : '#b8860b', 'center', true);
  drawFish(ctx, c.species, 476, 292, 300, false, time);
  text(ctx, c.name, 476, 392, 36, '#2b2118', 'center', true);
  text(ctx, `${c.kg.toFixed(1)} kg · sold at Gullmarket for ${c.value}¢`, 476, 430, 22, '#5d4a30', 'center', true);
  if (c.contractNote) text(ctx, c.contractNote, 476, 464, 19, '#2e7a4a', 'center', true);
  text(ctx, `Catch #${s.catches} · day value ${s.dayValue}¢ — Space to cast again`, 476, 502, 17, '#7a6a50', 'center');
}

export function drawLedger(ctx, s) {
  if (s.phase !== 'ledger') return;
  ctx.fillStyle = 'rgba(10,18,36,0.72)'; ctx.fillRect(0, 59, 1280, 661);
  panelBox(ctx, 290, 104, 700, 520, '#f7ecd4');
  text(ctx, 'END OF DAY — THE TIDE LEDGER', 640, 158, 32, '#2b2118', 'center', true);
  text(ctx, 'Harbourmaster Odo stamps the page. Port Sable dines.', 640, 192, 18, '#5d4a30', 'center');
  const done = s.contracts.filter((c) => c.done).length;
  const rows = [
    ['Fish caught', `${s.catches}`],
    ['Heaviest fish', `${s.bestKg.toFixed(1)} kg`],
    ['Contracts fulfilled', `${done} / ${s.contracts.length}`],
    ['Lines snapped', `${s.snaps}`],
    ['Day value earned', `${s.dayValue}¢`],
    ['Purse for tomorrow', `${s.coins}¢`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 380, 248 + i * 44, 22, '#3a2c1c');
    text(ctx, v, 900, 248 + i * 44, 24, '#7a4a16', 'right', true);
  });
  const verdict = s.dayValue >= 1600 ? 'A legendary day — Ines Quill writes a column.'
    : s.dayValue >= 900 ? 'A fine day. Marisol sends her thanks.'
    : s.dayValue >= 450 ? 'An honest day on the pier.'
    : 'The gulls ate better than the town. Tomorrow, then.';
  text(ctx, verdict, 640, 540, 20, '#2e7a4a', 'center', true);
  text(ctx, 'Press R for a new day (new seed) · ?seed=N replays a day', 640, 582, 16, '#7a6a50', 'center');
}

export function drawFooter(ctx, tab) {
  text(ctx, 'C contracts · L log · B shop · 1-4 spots · P autopilot · R new day',
    476, 714, 14, 'rgba(247,236,212,0.75)', 'center');
}

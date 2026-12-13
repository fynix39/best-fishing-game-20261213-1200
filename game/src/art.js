// Port Sable drawn in code: sky by the clock, tide water, the pier, the angler,
// and fish that look like their species. Scene occupies x 0..952 of 1280x720.
import { tideAt, weatherOf, spotOf } from './sim.js';

export const SCENE_W = 952;
export const WATER_Y = 438;
const ROD_BASE = { x: 196, y: 356 };

function lerp(a, b, t) { return a + (b - a) * t; }
function mix(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const [a, b] = [p(c1), p(c2)];
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
}
function skyPalette(minutes) {
  const stops = [
    [360, '#2e4a7a', '#e8a56b'], [540, '#5ea8cf', '#cfe8f2'], [780, '#4a9ec9', '#dff2f7'],
    [1020, '#5b7fb8', '#f2c184'], [1140, '#3d3a6e', '#e8835a'], [1200, '#23224a', '#8a5a7a'],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, top0, hor0] = stops[i], [t1, top1, hor1] = stops[i + 1];
    if (minutes <= t1) { const t = (minutes - t0) / (t1 - t0); return [mix(top0, top1, t), mix(hor0, hor1, t)]; }
  }
  return ['#23224a', '#8a5a7a'];
}

export function rodTip(s, time) {
  const bend = s.phase === 'reel' ? Math.min(1, s.tension / 110) : s.phase === 'charge' ? s.power * 0.5 : 0.12;
  const sway = Math.sin(time * 1.7) * 3;
  return { x: ROD_BASE.x + 150 - bend * 46, y: ROD_BASE.y - 128 + bend * 62 + sway };
}
export function bobberPos(s, time) {
  if (!s.bobber) return null;
  const targetX = 400 + s.bobber.dist * 500;
  if (s.phase === 'castfly') {
    const f = s.bobber.fly, tip = rodTip(s, time);
    return { x: lerp(tip.x, targetX, f), y: lerp(tip.y, WATER_Y + 26, f) - Math.sin(f * Math.PI) * 120 };
  }
  if (s.phase === 'reel' && s.hooked) {
    const x = lerp(targetX, 330, s.progress / 100);
    const leap = s.hooked.species.fight === 'leaper' || s.hooked.species.fight === 'royal';
    const arc = leap ? Math.abs(Math.sin(time * 2.6)) * 74 : Math.abs(Math.sin(time * 3.4)) * 26;
    return { x, y: WATER_Y + 30 - arc };
  }
  return { x: targetX, y: WATER_Y + 26 + Math.sin(time * 2.2 + targetX) * 4 };
}

export function drawFish(ctx, species, x, y, size, flip, time, ghost = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -1 : 1, 1);
  ctx.rotate(Math.sin(time * 6) * 0.08);
  const L = size, H = size * 0.42;
  ctx.globalAlpha = ghost ? 0.35 : 1;
  // tail
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.lineTo(-L * 0.72, -H * 0.62 + Math.sin(time * 9) * 4);
  ctx.lineTo(-L * 0.66, 0);
  ctx.lineTo(-L * 0.72, H * 0.62 - Math.sin(time * 9) * 4);
  ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  grad.addColorStop(0, species.body); grad.addColorStop(0.62, species.body); grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, L * 0.5, H * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // dorsal + pectoral fins
  ctx.fillStyle = species.fin;
  ctx.beginPath(); ctx.moveTo(-L * 0.1, -H * 0.42); ctx.lineTo(L * 0.12, -H * 0.68); ctx.lineTo(L * 0.26, -H * 0.36); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(L * 0.08, H * 0.28, L * 0.16, H * 0.2, 0.7, 0, Math.PI * 2); ctx.fill();
  // scale arcs + gill
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(1.5, size / 60);
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.arc(L * (0.18 - i * 0.16), 0, H * 0.34, -1.1, 1.1); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.arc(L * 0.3, 0, H * 0.4, -1.2, 1.2); ctx.stroke();
  // eye + mouth
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(L * 0.36, -H * 0.14, H * 0.13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14202b'; ctx.beginPath(); ctx.arc(L * 0.39, -H * 0.14, H * 0.07, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,32,43,0.7)'; ctx.lineWidth = Math.max(1.5, size / 70);
  ctx.beginPath(); ctx.arc(L * 0.47, H * 0.1, H * 0.12, 0.4, 2.4); ctx.stroke();
  if (species.rarity === 'legendary' && !ghost) {
    ctx.fillStyle = 'rgba(255,230,140,0.9)';
    for (let i = 0; i < 5; i++) {
      const sx = Math.sin(time * 3 + i * 2.1) * L * 0.4, sy = -H * 0.5 - (i % 3) * 9;
      ctx.beginPath(); ctx.arc(sx, sy, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawTown(ctx, time, minutes) {
  ctx.fillStyle = 'rgba(38,52,84,0.85)';
  const houses = [[470, 318, 52, 92], [528, 338, 40, 72], [574, 306, 58, 104], [638, 330, 44, 80], [688, 318, 50, 92]];
  for (const [x, y, w, h] of houses) {
    ctx.fillRect(x, y, w, h);
    ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + w / 2, y - 24); ctx.lineTo(x + w + 4, y); ctx.closePath(); ctx.fill();
  }
  const lit = minutes > 1020 || minutes < 480;
  ctx.fillStyle = lit ? '#ffd98a' : 'rgba(210,230,245,0.75)';
  for (const [x, y, w] of houses) for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++)
    ctx.fillRect(x + 8 + c * (w / 2), y + 14 + r * 26, 9, 12);
  // lighthouse on the point
  ctx.fillStyle = '#e8e2d4'; ctx.fillRect(858, 262, 30, 148);
  ctx.fillStyle = '#b03a48'; ctx.fillRect(858, 292, 30, 22); ctx.fillRect(858, 340, 30, 22);
  ctx.fillStyle = '#2b3242'; ctx.fillRect(852, 240, 42, 24);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(864, 246, 18, 13);
  if (lit) {
    const grad = ctx.createLinearGradient(873, 252, 560, 300);
    grad.addColorStop(0, 'rgba(255,233,168,0.4)'); grad.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.moveTo(873, 246); ctx.lineTo(540, 268 + Math.sin(time * 0.5) * 26); ctx.lineTo(540, 336 + Math.sin(time * 0.5) * 26); ctx.lineTo(873, 259); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#33415e';
  ctx.beginPath(); ctx.moveTo(820, WATER_Y); ctx.lineTo(952, WATER_Y); ctx.lineTo(952, WATER_Y - 26); ctx.lineTo(872, WATER_Y - 34); ctx.closePath(); ctx.fill();
}

function drawBoat(ctx, x, y, scale, hull, time, bob) {
  ctx.save(); ctx.translate(x, y + Math.sin(time * 1.4 + bob) * 3); ctx.scale(scale, scale);
  ctx.fillStyle = hull;
  ctx.beginPath(); ctx.moveTo(-52, 0); ctx.lineTo(52, 0); ctx.lineTo(36, 20); ctx.lineTo(-36, 20); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a3826'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -64); ctx.stroke();
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath(); ctx.moveTo(3, -62); ctx.lineTo(3, -6); ctx.lineTo(38, -6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9c9a3';
  ctx.beginPath(); ctx.moveTo(-3, -56); ctx.lineTo(-3, -6); ctx.lineTo(-30, -6); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawAngler(ctx, s, time) {
  const x = 168, feet = WATER_Y - 6;
  const lean = s.phase === 'reel' ? Math.min(0.16, s.tension / 700) : 0.03;
  ctx.save(); ctx.translate(x, feet); ctx.rotate(-lean);
  // legs + boots
  ctx.fillStyle = '#31435c'; ctx.fillRect(-13, -58, 11, 52); ctx.fillRect(4, -58, 11, 52);
  ctx.fillStyle = '#241a12'; ctx.fillRect(-16, -8, 17, 8); ctx.fillRect(2, -8, 17, 8);
  // oilskin coat
  const coat = ctx.createLinearGradient(0, -128, 0, -48);
  coat.addColorStop(0, '#e0a83c'); coat.addColorStop(1, '#b97e22');
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.moveTo(-20, -52); ctx.lineTo(-15, -122); ctx.quadraticCurveTo(0, -132, 16, -122); ctx.lineTo(22, -52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5d16'; ctx.fillRect(-19, -78, 40, 7);
  // head + sou'wester hat
  ctx.fillStyle = '#c98a5e'; ctx.beginPath(); ctx.arc(2, -140, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b1a12'; ctx.beginPath(); ctx.arc(8, -142, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a4a2e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(9, -132, 5, 0.2, 1.6); ctx.stroke();
  ctx.fillStyle = '#c98f2a';
  ctx.beginPath(); ctx.ellipse(0, -152, 26, 7, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -154, 15, Math.PI, 0); ctx.fill();
  // arms reaching to the rod grip
  ctx.strokeStyle = '#c98f2a'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(12, -112); ctx.lineTo(34, -88); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -100); ctx.lineTo(26, -76); ctx.stroke();
  ctx.fillStyle = '#c98a5e';
  ctx.beginPath(); ctx.arc(35, -87, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(27, -75, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // rod, bent by the fight
  const tip = rodTip(s, time);
  ctx.strokeStyle = '#5d4028'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ROD_BASE.x - 14, ROD_BASE.y + 16);
  ctx.quadraticCurveTo(ROD_BASE.x + 66, ROD_BASE.y - 84, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = '#8a6b42'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(ROD_BASE.x - 14, ROD_BASE.y + 16);
  ctx.quadraticCurveTo(ROD_BASE.x + 66, ROD_BASE.y - 84, tip.x, tip.y); ctx.stroke();
  // reel
  ctx.fillStyle = '#c8ccd4'; ctx.beginPath(); ctx.arc(ROD_BASE.x + 6, ROD_BASE.y + 2, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a6270'; ctx.beginPath(); ctx.arc(ROD_BASE.x + 6, ROD_BASE.y + 2, 4, 0, Math.PI * 2); ctx.fill();
}

export function drawScene(ctx, s, time) {
  const [skyTop, skyHor] = skyPalette(s.minutes);
  const weather = weatherOf(s).id;
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, weather === 'squall' ? '#3d4a63' : skyTop);
  sky.addColorStop(1, weather === 'squall' ? '#7d8aa0' : skyHor);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, SCENE_W, WATER_Y);
  // sun travelling the ledger day
  const sunT = (s.minutes - 360) / 840;
  const sunX = lerp(90, 860, sunT), sunY = 330 - Math.sin(sunT * Math.PI) * 240;
  if (weather !== 'squall' && weather !== 'rain') {
    const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 90);
    glow.addColorStop(0, 'rgba(255,240,190,0.95)'); glow.addColorStop(0.25, 'rgba(255,220,150,0.55)'); glow.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sunX, sunY, 90, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(sunX, sunY, 26, 0, Math.PI * 2); ctx.fill();
  }
  // clouds
  ctx.fillStyle = weather === 'squall' || weather === 'rain' ? 'rgba(70,84,110,0.9)' : 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 190 + time * (weather === 'squall' ? 26 : 7)) % 1100) - 70;
    const cy = 66 + (i % 3) * 44;
    for (const [dx, dy, r] of [[0, 0, 25], [24, 5, 19], [-25, 6, 18], [6, -10, 18]]) {
      ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  // gulls
  ctx.strokeStyle = 'rgba(30,42,60,0.8)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const gx = ((i * 230 + time * 17) % 1050) - 40, gy = 110 + (i % 3) * 36 + Math.sin(time * 2 + i) * 5;
    const flap = Math.sin(time * 7 + i * 1.7) * 6;
    ctx.beginPath(); ctx.moveTo(gx - 13, gy + flap); ctx.quadraticCurveTo(gx, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx, gy - 6, gx + 13, gy + flap); ctx.stroke();
  }
  drawTown(ctx, time, s.minutes);
  drawBoat(ctx, 560, WATER_Y - 8, 0.85, '#7a3b34', time, 1);
  drawBoat(ctx, 760, WATER_Y - 4, 0.6, '#2e5f6e', time, 4);

  // water body
  const tide = tideAt(s.minutes);
  const water = ctx.createLinearGradient(0, WATER_Y, 0, 720);
  water.addColorStop(0, weather === 'squall' ? '#2a5a74' : '#2f88ad');
  water.addColorStop(0.35, '#1d6f8e'); water.addColorStop(1, '#0e3d57');
  ctx.fillStyle = water; ctx.fillRect(0, WATER_Y, SCENE_W, 720 - WATER_Y);
  // sun glitter path
  if (weather !== 'squall') {
    ctx.fillStyle = 'rgba(255,236,170,0.35)';
    for (let i = 0; i < 26; i++) {
      const gy = WATER_Y + 8 + i * 10;
      const gw = 16 + i * 3.4 + Math.sin(time * 3 + i * 2.4) * 12;
      ctx.fillRect(sunX - gw / 2 + Math.sin(i * 7.3) * 22, gy, gw, 3);
    }
  }
  // kelp beds + fish shadows below
  ctx.strokeStyle = 'rgba(24,110,80,0.75)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const kx = 330 + i * 68, sway = Math.sin(time * 1.3 + i) * 12;
    ctx.beginPath(); ctx.moveTo(kx, 716);
    ctx.quadraticCurveTo(kx + sway, 640, kx + sway * 1.6, 580 + (i % 3) * 22); ctx.stroke();
  }
  const shadows = [
    { sp: 3, y: 560, speed: 22, size: 74 }, { sp: 7, y: 618, speed: -16, size: 96 },
    { sp: 1, y: 520, speed: 30, size: 56 }, { sp: 10, y: 662, speed: 12, size: 120 },
  ];
  for (const sh of shadows) {
    const range = 980;
    let fx = ((time * sh.speed + sh.y * 3) % range + range) % range - 20;
    drawFish(ctx, { body: '#0a2e42', fin: '#0a2e42', belly: '#0a2e42', rarity: 'common' },
      fx, sh.y + Math.sin(time * 2 + sh.y) * 6, sh.size, sh.speed < 0, time, true);
  }
  // surface wave strokes
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2.4;
  for (let row = 0; row < 4; row++) {
    const wy = WATER_Y + 12 + row * 30;
    ctx.beginPath();
    for (let x = 0; x <= SCENE_W; x += 16) {
      const y = wy + Math.sin(x / 46 + time * 2.4 + row * 1.7) * 3.4;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // pier: planks, posts, crates, lantern, market awning
  ctx.fillStyle = '#6e4f30'; ctx.fillRect(0, WATER_Y - 14, 330, 16);
  ctx.fillStyle = '#84603a';
  for (let x = 2; x < 330; x += 34) ctx.fillRect(x, WATER_Y - 14, 30, 16);
  ctx.fillStyle = '#4e3820';
  for (const px of [24, 130, 236, 316]) ctx.fillRect(px, WATER_Y, 15, 150);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  for (const px of [24, 130, 236, 316]) ctx.fillRect(px - 6, WATER_Y + 66 + Math.sin(time * 2 + px) * 3, 27, 4);
  // crates + bucket of sprats
  ctx.fillStyle = '#9a7448'; ctx.fillRect(34, WATER_Y - 52, 44, 38); ctx.fillRect(46, WATER_Y - 86, 38, 34);
  ctx.strokeStyle = '#6e4f30'; ctx.lineWidth = 3;
  ctx.strokeRect(34, WATER_Y - 52, 44, 38); ctx.strokeRect(46, WATER_Y - 86, 38, 34);
  ctx.fillStyle = '#5a6270'; ctx.beginPath();
  ctx.moveTo(238, WATER_Y - 44); ctx.lineTo(276, WATER_Y - 44); ctx.lineTo(270, WATER_Y - 12); ctx.lineTo(244, WATER_Y - 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c97b3d';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(246 + i * 8, WATER_Y - 46, 7, 3.4, -0.5 + i * 0.3, 0, Math.PI * 2); ctx.fill(); }
  // awning stall behind angler
  ctx.fillStyle = '#7a4a2e'; ctx.fillRect(6, WATER_Y - 150, 8, 136); ctx.fillRect(112, WATER_Y - 150, 8, 136);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#f2e6cf' : '#b03a48'; ctx.fillRect(0 + i * 22, WATER_Y - 168, 22, 24); }
  ctx.fillStyle = '#5d4028'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('GULLMARKET', 66, WATER_Y - 176);
  // lantern post
  ctx.fillStyle = '#3a2c1c'; ctx.fillRect(298, WATER_Y - 128, 7, 114);
  const lampGlow = ctx.createRadialGradient(302, WATER_Y - 140, 2, 302, WATER_Y - 140, 46);
  lampGlow.addColorStop(0, 'rgba(255,220,140,0.85)'); lampGlow.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = lampGlow; ctx.beginPath(); ctx.arc(302, WATER_Y - 140, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b3242'; ctx.fillRect(291, WATER_Y - 154, 22, 28);
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(295, WATER_Y - 150, 14, 20);
  // spot sign
  ctx.fillStyle = '#f2e6cf'; ctx.fillRect(120, WATER_Y + 26, 168, 34);
  ctx.strokeStyle = '#6e4f30'; ctx.lineWidth = 3; ctx.strokeRect(120, WATER_Y + 26, 168, 34);
  ctx.fillStyle = '#3a2c1c'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(spotOf(s).name.toUpperCase(), 204, WATER_Y + 49);

  drawAngler(ctx, s, time);

  // aim guide
  const tip = rodTip(s, time);
  if (s.phase === 'aim' || s.phase === 'charge') {
    const dist = s.phase === 'charge' ? 0.18 + s.power * 0.78 : 0.18 + s.aim * 0.78;
    const tx = 400 + dist * 500;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 1; i <= 12; i++) {
      const f = i / 12;
      const x = lerp(tip.x, tx, f), y = lerp(tip.y, WATER_Y + 26, f) - Math.sin(f * Math.PI) * 120;
      ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(tx, WATER_Y + 28, 30, 9, 0, 0, Math.PI * 2); ctx.stroke();
  }

  // line + bobber + hooked fish
  const bp = bobberPos(s, time);
  if (bp && s.phase !== 'aim' && s.phase !== 'charge') {
    const taut = s.phase === 'reel' ? Math.min(1, s.tension / 100) : 0.15;
    ctx.strokeStyle = taut > 0.75 ? '#ff5a4a' : 'rgba(245,250,255,0.95)';
    ctx.lineWidth = taut > 0.6 ? 3.4 : 2.4;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + bp.x) / 2, Math.min(tip.y, bp.y) + (1 - taut) * 66, bp.x, bp.y);
    ctx.stroke();
    if (s.phase === 'reel' && s.hooked) {
      const size = 92 + Math.min(120, s.hooked.kg * 15);
      drawFish(ctx, s.hooked.species, bp.x, bp.y + 16, size, true, time);
      // splash crown
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI * (0.12 + i * 0.095);
        const r1 = size * 0.34, r2 = r1 + 20 + Math.sin(time * 11 + i * 2) * 9;
        ctx.beginPath();
        ctx.moveTo(bp.x + Math.cos(a) * r1, WATER_Y + 30 + Math.sin(a) * r1 * 0.4);
        ctx.lineTo(bp.x + Math.cos(a) * r2, WATER_Y + 30 + Math.sin(a) * r2 * 0.55);
        ctx.stroke();
      }
      ctx.beginPath(); ctx.ellipse(bp.x, WATER_Y + 32, size * 0.55, 13, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.stroke();
    } else {
      // bobber
      ctx.fillStyle = '#e23b2e'; ctx.beginPath(); ctx.arc(bp.x, bp.y, 10, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bp.x, bp.y, 10, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2.4;
      const ringR = s.phase === 'bite' ? 30 + Math.sin(time * 12) * 7 : 22 + Math.sin(time * 3) * 4;
      ctx.beginPath(); ctx.ellipse(bp.x, bp.y + 8, ringR, ringR * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
      if (s.phase === 'wait') {
        // approaching shadow under the bobber
        drawFish(ctx, { body: '#0a2e42', fin: '#0a2e42', belly: '#0a2e42', rarity: 'common' },
          bp.x - 40 + Math.sin(time * 1.8) * 26, bp.y + 52, 88, false, time, true);
      }
      if (s.phase === 'bite') {
        ctx.fillStyle = '#ffcf3c'; ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(bp.x + 30, bp.y - 58, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#7a2e00'; ctx.font = 'bold 34px Georgia, serif'; ctx.textAlign = 'center';
        ctx.fillText('!', bp.x + 30, bp.y - 46);
      }
    }
  }

  // rain
  if (weather === 'rain' || weather === 'squall') {
    ctx.strokeStyle = 'rgba(220,238,250,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath();
    const slant = weather === 'squall' ? 14 : 6;
    for (let i = 0; i < 110; i++) {
      const rx = (i * 97 + time * 320) % SCENE_W;
      const ry = (i * 61 + time * 560) % 720;
      ctx.moveTo(rx, ry); ctx.lineTo(rx - slant, ry + 22);
    }
    ctx.stroke();
  }
  // tide marker on pier post
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(316, WATER_Y + 52 - tide.level * 26, 15, 5);
}

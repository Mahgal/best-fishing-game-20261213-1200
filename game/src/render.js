// Painting the lake: sky, hills, dock and angler, water with a lit
// surface, the school below, the line, and whatever is on the end of it.
import { VIEW } from './config.js';
import { timeOf, spotOf, fishPixels } from './world.js';
import { drawFish, shade } from './fish-art.js';

const ROD_TIP = { x: 322, y: 262 };

export function rodTip() { return ROD_TIP; }

export function drawScene(ctx, state) {
  const time = timeOf(state);
  drawSky(ctx, state, time);
  drawHills(ctx, time);
  drawWater(ctx, state, time);
  drawUnderwater(ctx, state);
  for (const fish of state.fish) {
    if (fish === state.hooked && (state.phase === 'reeling' || state.phase === 'bite')) continue;
    const bend = Math.sin(fish.phase) * 0.5;
    drawFish(ctx, fish.sp, fish.x, fish.y, fishPixels(fish), fish.dir, bend, 0.92);
  }
  drawSurface(ctx, state, time);
  drawDockAndAngler(ctx, state);
  drawLineAndBobber(ctx, state);
  if (state.hooked && (state.phase === 'reeling' || state.phase === 'bite')) {
    const fish = state.hooked;
    const bend = Math.sin(state.t * 9) * 0.8;
    drawFish(ctx, fish.sp, fish.x, fish.y, fishPixels(fish) * 1.06, fish.dir, bend, 1);
    drawFightMarks(ctx, state, fish);
  }
  if (state.phase === 'landed' && state.landed) drawLandedFish(ctx, state);
  drawSplash(ctx, state);
}

function drawSky(ctx, state, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.waterY);
  g.addColorStop(0, time.sky[0]);
  g.addColorStop(0.62, time.sky[1]);
  g.addColorStop(1, time.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.panelX, VIEW.waterY + 2);
  // sun or moon with a soft halo
  const sunX = time.id === 'night' ? 790 : 648;
  const halo = ctx.createRadialGradient(sunX, time.sunY, 8, sunX, time.sunY, 190);
  halo.addColorStop(0, hexA(time.sun, 0.75 * time.glow));
  halo.addColorStop(1, hexA(time.sun, 0));
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, time.sunY - 200, 400, 400);
  ctx.fillStyle = time.sun;
  ctx.beginPath();
  ctx.arc(sunX, time.sunY, time.id === 'night' ? 26 : 34, 0, Math.PI * 2);
  ctx.fill();
  if (time.id === 'night') {
    ctx.fillStyle = time.sky[0];
    ctx.beginPath();
    ctx.arc(sunX + 13, time.sunY - 7, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 70; i++) {
      const sx = (i * 137) % VIEW.panelX;
      const sy = (i * 89) % 300;
      ctx.globalAlpha = 0.35 + ((i * 31) % 60) / 100;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // drifting cloud bands
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 260 + state.t * 6) % (VIEW.panelX + 240)) - 120;
    const cy = 56 + i * 44;
    cloud(ctx, cx, cy, 66 + i * 13);
  }
  // distant birds at first and last light
  if (time.id === 'dawn' || time.id === 'dusk') {
    ctx.strokeStyle = 'rgba(30,34,52,0.75)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const bx = 520 + i * 64 + Math.sin(state.t * 0.7 + i) * 8;
      const by = 120 + i * 18 + Math.cos(state.t * 1.3 + i * 2) * 5;
      const flap = Math.sin(state.t * 6 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 11, by + flap);
      ctx.stroke();
    }
  }
}

function cloud(ctx, x, y, r) {
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2);
  ctx.ellipse(x - r * 0.42, y + 7, r * 0.58, r * 0.22, 0, 0, Math.PI * 2);
  ctx.ellipse(x + r * 0.48, y + 8, r * 0.6, r * 0.2, 0, 0, Math.PI * 2);
  ctx.ellipse(x - r * 0.1, y - r * 0.16, r * 0.5, r * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHills(ctx, time) {
  ridge(ctx, 356, 90, shade(time.sky[0], 26), 0.16);
  ridge(ctx, 392, 64, shade(time.sky[0], -6), 0.3);
  // pine silhouettes on the near shore
  ctx.fillStyle = shade(time.sky[0], -34);
  for (let i = 0; i < 26; i++) {
    const x = 8 + i * 38 + ((i * 53) % 17);
    const h = 34 + ((i * 37) % 42);
    if (x > 240 && x < 330) continue; // keep the dock clearing open
    pine(ctx, x, VIEW.waterY + 4, h);
  }
  ctx.fillRect(0, VIEW.waterY - 4, VIEW.panelX, 8);
}

function ridge(ctx, baseY, amp, color, seedK) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY);
  for (let x = 0; x <= VIEW.panelX; x += 24) {
    const y = baseY - Math.abs(Math.sin(x * 0.006 + seedK * 9)) * amp - Math.sin(x * 0.017 + seedK * 4) * amp * 0.22;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW.panelX, VIEW.waterY);
  ctx.closePath();
  ctx.fill();
}

function pine(ctx, x, baseY, h) {
  ctx.fillRect(x - 2, baseY - h * 0.22, 4, h * 0.22);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.1);
    const y = baseY - h * 0.18 - i * h * 0.26;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x, y - h * 0.42);
    ctx.lineTo(x + w / 2, y);
    ctx.closePath();
    ctx.fill();
  }
}

function drawWater(ctx, state, time) {
  const g = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.h);
  g.addColorStop(0, time.water[0]);
  g.addColorStop(1, time.water[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, VIEW.waterY, VIEW.panelX, VIEW.h - VIEW.waterY);
  // sun glitter path
  const sunX = time.id === 'night' ? 790 : 648;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) {
    const y = VIEW.waterY + 8 + i * 6.2;
    const spread = 26 + i * 2.6;
    const x = sunX + Math.sin(i * 12.9898 + state.t * 1.4) * spread;
    const w = 14 + ((i * 29) % 40);
    ctx.fillStyle = hexA(time.sun, Math.max(0, 0.34 - i * 0.006) * time.glow);
    ctx.fillRect(x - w / 2, y, w, 2.4);
  }
  ctx.restore();
  // depth bands naming the three spots
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(0, 520, VIEW.panelX, 2);
  ctx.fillRect(0, 596, VIEW.panelX, 2);
}

function drawUnderwater(ctx, state) {
  const spot = spotOf(state).id;
  // weed beds in the shallows
  ctx.strokeStyle = 'rgba(52,110,74,0.8)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const x = 316 + i * 15 + ((i * 41) % 9);
    const sway = Math.sin(state.t * 1.2 + i * 1.3) * 7;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.h);
    ctx.quadraticCurveTo(x + sway, 640, x + sway * 1.8, 566 + ((i * 29) % 40));
    ctx.stroke();
  }
  // sunken logs mid-depth
  ctx.fillStyle = 'rgba(74,56,40,0.9)';
  logShape(ctx, 560, 636, 250, 26, -0.05);
  logShape(ctx, 770, 668, 190, 22, 0.07);
  ctx.strokeStyle = 'rgba(40,30,20,0.85)';
  ctx.lineWidth = 7;
  branch(ctx, 620, 626, 596, 578);
  branch(ctx, 700, 630, 736, 584);
  branch(ctx, 812, 660, 788, 614);
  // lake bed
  ctx.fillStyle = 'rgba(16,34,40,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.h);
  for (let x = 0; x <= VIEW.panelX; x += 32) ctx.lineTo(x, 700 - Math.sin(x * 0.01) * 9 - ((x * 7) % 5));
  ctx.lineTo(VIEW.panelX, VIEW.h);
  ctx.closePath();
  ctx.fill();
  // bubbles rising from the deep
  ctx.strokeStyle = 'rgba(220,240,245,0.5)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 12; i++) {
    const bx = 360 + ((i * 173) % 560);
    const by = VIEW.h - ((state.t * (14 + i * 2) + i * 67) % 250);
    ctx.beginPath();
    ctx.arc(bx + Math.sin(state.t * 2 + i) * 4, by, 2 + (i % 3), 0, Math.PI * 2);
    ctx.stroke();
  }
  if (spot === 'deep') {
    ctx.fillStyle = 'rgba(6,18,28,0.28)';
    ctx.fillRect(0, 596, VIEW.panelX, VIEW.h - 596);
  }
}

function logShape(ctx, x, y, w, h, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(120,92,62,0.9)';
  ctx.beginPath();
  ctx.ellipse(-w / 2 + 4, 0, 7, h / 2 - 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function branch(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2 + 8, (y1 + y2) / 2, x2, y2);
  ctx.stroke();
}

function drawSurface(ctx, state, time) {
  ctx.strokeStyle = hexA(time.sun, 0.55);
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.panelX; x += 8) {
    const y = VIEW.waterY + Math.sin(x * 0.045 + state.t * 2.1) * 1.8;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // reeds at the near shore
  ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const x = 252 + i * 7 + ((i * 31) % 5);
    const h = 52 + ((i * 43) % 46);
    const sway = Math.sin(state.t * 1.1 + i) * 4;
    ctx.strokeStyle = i % 3 ? 'rgba(64,116,72,0.95)' : 'rgba(92,140,80,0.95)';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.waterY + 16);
    ctx.quadraticCurveTo(x + sway * 0.4, VIEW.waterY - h * 0.6, x + sway, VIEW.waterY - h);
    ctx.stroke();
    if (i % 4 === 0) {
      ctx.fillStyle = '#7a5230';
      ctx.beginPath();
      ctx.roundRect(x + sway - 3, VIEW.waterY - h - 16, 6, 22, 3);
      ctx.fill();
    }
  }
  for (const r of state.ripples) {
    ctx.strokeStyle = `rgba(235,248,250,${0.5 * r.life})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawDockAndAngler(ctx, state) {
  // posts and planks
  ctx.fillStyle = '#4c3826';
  for (const px of [66, 150, 238]) ctx.fillRect(px, 404, 13, 96);
  ctx.fillStyle = '#6e5136';
  ctx.fillRect(28, 396, 262, 13);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let i = 0; i < 9; i++) ctx.fillRect(34 + i * 29, 396, 3, 13);
  ctx.fillStyle = '#7d5f40';
  ctx.fillRect(28, 392, 262, 5);
  // tackle box + lantern + bucket
  ctx.fillStyle = '#37505e';
  ctx.beginPath(); ctx.roundRect(96, 366, 52, 28, 4); ctx.fill();
  ctx.fillStyle = '#d8b25c'; ctx.fillRect(96, 377, 52, 4);
  const flicker = 0.8 + Math.sin(state.t * 11) * 0.12;
  const lg = ctx.createRadialGradient(66, 372, 2, 66, 372, 52);
  lg.addColorStop(0, `rgba(255,196,96,${0.75 * flicker})`);
  lg.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(10, 316, 112, 112);
  ctx.fillStyle = '#2c2c30';
  ctx.fillRect(58, 356, 16, 6);
  ctx.fillStyle = '#ffcf7d';
  ctx.beginPath(); ctx.roundRect(59, 362, 14, 18, 3); ctx.fill();
  ctx.fillStyle = '#8a9299';
  ctx.beginPath();
  ctx.moveTo(196, 368); ctx.lineTo(228, 368); ctx.lineTo(223, 394); ctx.lineTo(201, 394);
  ctx.closePath(); ctx.fill();

  // the angler: coat, hat, legs braced on the planks
  const lean = state.phase === 'reeling' ? -0.1 - state.tension * 0.12
    : state.phase === 'charging' ? -0.16 - state.charge * 0.2 : -0.04;
  ctx.save();
  ctx.translate(238, 394);
  ctx.strokeStyle = '#33404d';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-16, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -52); ctx.lineTo(20, 0); ctx.stroke();
  ctx.rotate(lean);
  ctx.fillStyle = '#b3543e'; // rust-red coat
  ctx.beginPath();
  ctx.moveTo(-17, -52);
  ctx.quadraticCurveTo(-20, -104, -6, -118);
  ctx.lineTo(14, -118);
  ctx.quadraticCurveTo(24, -96, 18, -52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(5, -130, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3d5a4c'; // wide-brim hat
  ctx.beginPath(); ctx.ellipse(5, -140, 24, 6, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-8, -156, 27, 17, 6); ctx.fill();
  ctx.fillStyle = '#d8b25c'; ctx.fillRect(-8, -144, 27, 4);
  // arms to the rod grip
  ctx.strokeStyle = '#a04a34';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(12, -106); ctx.quadraticCurveTo(38, -96, 56, -84); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -92); ctx.quadraticCurveTo(30, -78, 46, -72); ctx.stroke();
  ctx.restore();

  // the rod, bent by charge or by the fish
  const bendAmt = state.phase === 'reeling' ? state.tension * 46
    : state.phase === 'charging' ? state.charge * 34 : 6;
  ctx.strokeStyle = '#2e2620';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(282, 318);
  ctx.quadraticCurveTo(318, 292 + bendAmt * 0.35, ROD_TIP.x, ROD_TIP.y + bendAmt);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(282, 316);
  ctx.quadraticCurveTo(318, 290 + bendAmt * 0.35, ROD_TIP.x, ROD_TIP.y + bendAmt - 2);
  ctx.stroke();
  // reel
  ctx.fillStyle = '#c9a24d';
  ctx.beginPath(); ctx.arc(292, 322, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5c4a22';
  ctx.beginPath(); ctx.arc(292, 322, 3.4, 0, Math.PI * 2); ctx.fill();
}

function lineEnd(state) {
  if (state.phase === 'casting' && state.castAnim) {
    const a = state.castAnim;
    const x = a.fromX + (a.toX - a.fromX) * a.t;
    const y = a.fromY + (a.toY - a.fromY) * a.t - Math.sin(a.t * Math.PI) * 130;
    return { x, y, lure: true };
  }
  if (state.phase === 'reeling' || state.phase === 'bite') {
    const f = state.hooked;
    return { x: f.x + f.dir * fishPixels(f) * 0.48, y: f.y };
  }
  if (state.bobber) return { x: state.bobber.x, y: state.bobber.y + state.bobber.dip * 13 };
  return { x: ROD_TIP.x + 14, y: ROD_TIP.y + 58 + Math.sin(state.t * 1.6) * 4 };
}

function drawLineAndBobber(ctx, state) {
  const bendAmt = state.phase === 'reeling' ? state.tension * 46
    : state.phase === 'charging' ? state.charge * 34 : 6;
  const tip = { x: ROD_TIP.x, y: ROD_TIP.y + bendAmt };
  const end = lineEnd(state);
  const taut = state.phase === 'reeling' || state.phase === 'bite';
  ctx.strokeStyle = taut ? 'rgba(255,244,214,0.95)' : 'rgba(240,248,250,0.75)';
  ctx.lineWidth = taut ? 2 : 1.5;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  const sag = taut ? 4 : Math.max(10, (end.x - tip.x) * 0.12);
  ctx.quadraticCurveTo((tip.x + end.x) / 2, Math.max(tip.y, end.y) + sag * 0.4, end.x, end.y);
  ctx.stroke();
  if (state.bobber && state.phase !== 'reeling') {
    const b = state.bobber;
    const y = b.y + b.dip * 13 + Math.sin(state.t * 2.4) * 1.6;
    ctx.fillStyle = '#e8e2d4';
    ctx.beginPath(); ctx.arc(b.x, y, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c63b2e';
    ctx.beginPath(); ctx.arc(b.x, y, 8, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2c2c30'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(b.x, y - 8); ctx.lineTo(b.x, y - 17); ctx.stroke();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(b.x, y - 19, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  if (end.lure) {
    ctx.fillStyle = '#d8b25c';
    ctx.beginPath(); ctx.ellipse(end.x, end.y, 7, 3.4, 0.6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawFightMarks(ctx, state, fish) {
  if (state.phase === 'bite') {
    ctx.save();
    ctx.translate(fish.x, VIEW.waterY - 46);
    ctx.scale(1 + Math.sin(state.t * 14) * 0.08, 1 + Math.sin(state.t * 14) * 0.08);
    ctx.fillStyle = '#ffd94d';
    ctx.strokeStyle = '#7a4d12';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-17, -26, 34, 44, 9);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7a2d12';
    ctx.font = '900 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, 10);
    ctx.restore();
  }
  if (state.phase === 'reeling' && state.runDir !== 0) {
    ctx.fillStyle = '#ffdf6b';
    ctx.font = '900 30px Georgia, serif';
    ctx.textAlign = 'center';
    const arrow = state.runDir > 0 ? 'RUNNING ▸▸  RELEASE!' : '◂◂ RUNNING  RELEASE!';
    ctx.strokeStyle = 'rgba(10,20,28,0.8)';
    ctx.lineWidth = 5;
    ctx.strokeText(arrow, fish.x, VIEW.waterY - 40);
    ctx.fillText(arrow, fish.x, VIEW.waterY - 40);
  }
}

function drawLandedFish(ctx, state) {
  const { sp, lenM } = state.landed;
  const lift = Math.min(1, state.landed.t * 2.2);
  const x = 352;
  const y = VIEW.waterY - 30 - lift * 74 + Math.sin(state.t * 7) * 3;
  // a short line from rod tip to the hanging fish
  ctx.strokeStyle = 'rgba(255,244,214,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ROD_TIP.x, ROD_TIP.y + 10);
  ctx.lineTo(x + 40, y - 6);
  ctx.stroke();
  drawFish(ctx, sp, x, y, 60 + lenM * 170, 1, Math.sin(state.t * 8) * 0.7, 1);
}

function drawSplash(ctx, state) {
  ctx.fillStyle = 'rgba(238,250,252,0.9)';
  for (const p of state.splash) {
    ctx.globalAlpha = Math.min(1, p.life * 1.8);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function hexA(hex, alpha) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 0xff},${n & 0xff},${Math.max(0, Math.min(1, alpha))})`;
}

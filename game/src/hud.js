// The ledger panel and overlays: catch counter, day log, shop value,
// tension meter and the landed-fish card. Kept off the water.
import { VIEW, SPOTS, GEAR, BAITS } from './config.js';
import { timeOf, spotOf, gearTier } from './world.js';
import { drawFish } from './fish-art.js';

const PANEL = { x: VIEW.panelX, w: VIEW.w - VIEW.panelX };

export function drawHud(ctx, state) {
  drawPanel(ctx, state);
  drawMessageBar(ctx, state);
  if (state.phase === 'charging') drawChargeMeter(ctx, state);
  if (state.phase === 'reeling') drawFightMeters(ctx, state);
  if (state.phase === 'landed' && state.landed) drawCatchCard(ctx, state);
  if (state.phase === 'shop') drawShop(ctx, state);
}

function panelBox(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
}

function drawPanel(ctx, state) {
  const { x, w } = PANEL;
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#1d2a33');
  g.addColorStop(1, '#141e26');
  ctx.fillStyle = g;
  ctx.fillRect(x, 0, w, VIEW.h);
  ctx.fillStyle = '#d8b25c';
  ctx.fillRect(x, 0, 3, VIEW.h);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2e7cf';
  ctx.font = '700 27px Georgia, serif';
  ctx.fillText('Stillwater Ledger', x + 20, 42);
  ctx.fillStyle = '#9db4bd';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('every catch, entered by hand', x + 20, 64);

  const time = timeOf(state);
  ctx.fillStyle = '#24343f';
  panelBox(ctx, x + 16, 78, w - 32, 52, '#24343f');
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 21px Georgia, serif';
  ctx.fillText(`Day ${state.day} · ${time.label} ${time.clock}`, x + 30, 104);
  ctx.fillStyle = '#9db4bd';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(spotOf(state).label + ' — ' + spotOf(state).note, x + 30, 122);

  // the catch counter, big enough to read across the room
  panelBox(ctx, x + 16, 142, (w - 42) / 2, 86, '#2b3d47');
  ctx.fillStyle = '#9db4bd';
  ctx.font = '700 12px Georgia, serif';
  ctx.fillText('FISH CAUGHT', x + 30, 166);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 46px Georgia, serif';
  ctx.fillText(String(state.caught), x + 30, 214);
  panelBox(ctx, x + 26 + (w - 42) / 2, 142, (w - 42) / 2, 86, '#2b3d47');
  ctx.fillStyle = '#9db4bd';
  ctx.font = '700 12px Georgia, serif';
  ctx.fillText('COINS IN PURSE', x + 40 + (w - 42) / 2, 166);
  ctx.fillStyle = '#ffd94d';
  ctx.font = '900 40px Georgia, serif';
  ctx.fillText(String(state.coins), x + 40 + (w - 42) / 2, 212);

  ctx.fillStyle = '#f2e7cf';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText(`Today's catch is worth ${state.dayWorth} coins`, x + 20, 254);
  ctx.fillStyle = '#9db4bd';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(state.bestKg > 0 ? `Heaviest so far: ${state.bestKg.toFixed(2)} kg` : 'No fish weighed yet today.', x + 20, 274);

  // spot tabs
  ctx.fillStyle = '#f2e7cf';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('FISHING SPOT  (keys 1 · 2 · 3)', x + 20, 302);
  SPOTS.forEach((spot, i) => {
    const bx = x + 16 + i * ((w - 32) / 3);
    const bw = (w - 32) / 3 - 6;
    panelBox(ctx, bx, 312, bw, 40, i === state.spotIdx ? '#b3543e' : '#24343f');
    ctx.fillStyle = i === state.spotIdx ? '#fff4e0' : '#b9cdd4';
    ctx.font = '700 12.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(spot.label, bx + bw / 2, 337);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#9db4bd';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`Bait: ${BAITS[state.baitIdx]}   (Q to change)`, x + 20, 376);

  // the day log
  ctx.fillStyle = '#f2e7cf';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('Day log — what the lake paid', x + 20, 406);
  ctx.strokeStyle = 'rgba(216,178,92,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 20, 414); ctx.lineTo(x + w - 20, 414); ctx.stroke();
  if (state.log.length === 0) {
    ctx.fillStyle = '#7e959f';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('The page is blank. Cast, and write the first line.', x + 20, 440);
  }
  state.log.slice(0, 6).forEach((entry, i) => {
    const y = 440 + i * 30;
    ctx.fillStyle = i === 0 ? '#ffe9b0' : '#cfdde2';
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText(entry.name, x + 20, y);
    ctx.fillStyle = '#9db4bd';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(`${entry.kg.toFixed(2)} kg · ${entry.time}`, x + 20, y + 15);
    ctx.fillStyle = '#ffd94d';
    ctx.font = '700 16px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`+${entry.worth}`, x + w - 22, y + 4);
    ctx.textAlign = 'left';
  });

  // owned gear + shop hint
  const gy = 636;
  ctx.fillStyle = '#9db4bd';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`${gearTier(state, 'rod').name} · ${gearTier(state, 'line').name}`, x + 20, gy);
  ctx.fillText(`${gearTier(state, 'lure').name} · bait ${BAITS[state.baitIdx]}`, x + 20, gy + 19);
  panelBox(ctx, x + 16, gy + 30, w - 32, 38, '#37505e');
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('B — dock shop: rods, line, lures', x + w / 2, gy + 54);
  ctx.textAlign = 'left';
}

function drawMessageBar(ctx, state) {
  const w = VIEW.panelX - 36;
  ctx.fillStyle = 'rgba(13,22,29,0.82)';
  ctx.beginPath();
  ctx.roundRect(18, VIEW.h - 58, w, 42, 10);
  ctx.fill();
  ctx.fillStyle = state.messageKind === 'alert' ? '#ffd94d'
    : state.messageKind === 'warn' ? '#ffb08a'
    : state.messageKind === 'good' ? '#a8e6b0' : '#e8f0f2';
  ctx.font = '700 18px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.message, 36, VIEW.h - 30);
}

function meter(ctx, x, y, w, frac, color, label) {
  ctx.fillStyle = 'rgba(13,22,29,0.85)';
  ctx.beginPath(); ctx.roundRect(x - 8, y - 24, w + 16, 52, 10); ctx.fill();
  ctx.fillStyle = '#e8f0f2';
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y - 6);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 14, 7); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(8, w * Math.min(1, frac)), 14, 7); ctx.fill();
}

function drawChargeMeter(ctx, state) {
  const color = state.charge > 0.85 ? '#ff9d5c' : '#ffd94d';
  meter(ctx, 330, 150, 320, state.charge, color, 'CAST POWER — release to throw');
}

function drawFightMeters(ctx, state) {
  const tColor = state.tension > 0.78 ? '#ff5c47' : state.tension > 0.5 ? '#ffb03a' : '#7dd87d';
  meter(ctx, 330, 96, 360, state.tension, tColor, 'LINE TENSION — red means snap');
  meter(ctx, 330, 158, 360, state.progress, '#6fc3df', 'FISH TO THE DOCK');
  ctx.fillStyle = state.runDir !== 0 ? '#ffdf6b' : '#a8e6b0';
  ctx.font = '900 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.runDir !== 0 ? 'IT RUNS — LET GO!' : 'HOLD TO REEL', 330, 222);
}

function drawCatchCard(ctx, state) {
  const { sp, kg, worth, lenM } = state.landed;
  const x = 430, y = 92, w = 470, h = 196;
  ctx.fillStyle = 'rgba(20,30,38,0.94)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = '#d8b25c';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('ENTERED IN THE LEDGER', x + 24, y + 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 36px Georgia, serif';
  ctx.fillText(sp.name, x + 24, y + 76);
  ctx.fillStyle = '#b9cdd4';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText(sp.latin, x + 24, y + 100);
  ctx.fillStyle = '#e8f0f2';
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText(`${(lenM * 100).toFixed(0)} cm · ${kg.toFixed(2)} kg`, x + 24, y + 140);
  ctx.fillStyle = '#ffd94d';
  ctx.font = '900 24px Georgia, serif';
  ctx.fillText(`sold for ${worth} coins`, x + 24, y + 172);
  drawFish(ctx, sp, x + w - 118, y + 96, 168, -1, Math.sin(state.t * 6) * 0.4, 1);
}

export function drawShop(ctx, state) {
  ctx.fillStyle = 'rgba(10,17,23,0.72)';
  ctx.fillRect(0, 0, VIEW.panelX, VIEW.h);
  const x = 150, y = 84, w = 668, h = 520;
  ctx.fillStyle = '#1d2a33';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#d8b25c';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.stroke();
  ctx.fillStyle = '#f2e7cf';
  ctx.font = '900 32px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('The Dock Shop', x + 32, y + 52);
  ctx.fillStyle = '#ffd94d';
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`purse: ${state.coins} coins`, x + w - 32, y + 52);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9db4bd';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Gear changes the cast, the fight and the bite. Keys 4 · 5 · 6 buy the next tier.', x + 32, y + 80);

  GEAR.forEach((gear, gi) => {
    const gy = y + 112 + gi * 128;
    ctx.fillStyle = '#ffd98a';
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText(`${gear.label.toUpperCase()}  —  press ${4 + gi}`, x + 32, gy);
    gear.tiers.forEach((tier, ti) => {
      const bx = x + 32 + ti * ((w - 64) / 3);
      const bw = (w - 64) / 3 - 10;
      const owned = state.gear[gear.id] >= ti;
      const next = state.gear[gear.id] + 1 === ti;
      panelBox(ctx, bx, gy + 12, bw, 88, owned ? '#2e4a3a' : next ? '#37505e' : '#24343f');
      if (next) {
        ctx.strokeStyle = '#ffd94d';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(bx, gy + 12, bw, 88, 12); ctx.stroke();
      }
      ctx.fillStyle = owned ? '#a8e6b0' : '#f2e7cf';
      ctx.font = '700 16px Georgia, serif';
      ctx.fillText(tier.name, bx + 14, gy + 40);
      ctx.fillStyle = '#b9cdd4';
      ctx.font = '13px Georgia, serif';
      ctx.fillText(tier.note, bx + 14, gy + 62);
      ctx.fillStyle = owned ? '#a8e6b0' : state.coins >= tier.cost ? '#ffd94d' : '#ff9d8a';
      ctx.font = '700 15px Georgia, serif';
      ctx.fillText(owned ? 'owned' : `${tier.cost} coins`, bx + 14, gy + 86);
    });
  });
  ctx.fillStyle = '#9db4bd';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('B or Esc — back to the water', x + 32, y + h - 24);
}

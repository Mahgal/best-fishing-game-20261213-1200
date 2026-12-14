// Keyboard and mouse: hold to charge and reel, release to cast,
// strike on the bite, number keys for spots and shop tiers.
import { SPOTS, GEAR, BAITS, VIEW } from './config.js';
import { startCharge, releaseCast, hookAttempt, spawnFish } from './world.js';
import { sound } from './audio.js';

export function createInput(state, canvas) {
  const input = { reel: false, held: false };

  function press() {
    if (input.held) return;
    input.held = true;
    if (state.phase === 'idle') startCharge(state);
    else if (state.phase === 'bite' || state.phase === 'waiting') {
      hookAttempt(state);
      if (state.phase === 'reeling') sound.bite();
    }
    input.reel = state.phase === 'reeling';
  }

  function release() {
    input.held = false;
    input.reel = false;
    if (state.phase === 'charging') { releaseCast(state); sound.cast(); }
  }

  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (VIEW.w / rect.width);
    if (x > VIEW.panelX) { handlePanelClick(state, x, (e.clientY - rect.top) * (VIEW.h / rect.height)); return; }
    press();
  });
  window.addEventListener('mouseup', release);
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    state.aimX = (e.clientX - rect.left) * (VIEW.w / rect.width);
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const key = e.key.toLowerCase();
    if (key === ' ') { e.preventDefault(); press(); }
    else if (key === '1' || key === '2' || key === '3') setSpot(state, Number(key) - 1);
    else if (key === 'q') {
      state.baitIdx = (state.baitIdx + 1) % BAITS.length;
      state.message = `Bait changed to ${BAITS[state.baitIdx]}.`;
    } else if (key === 'b') {
      state.phase = state.phase === 'shop' ? 'idle' : (state.phase === 'idle' ? 'shop' : state.phase);
    } else if (key === 'escape' && state.phase === 'shop') state.phase = 'idle';
    else if (key === '4' || key === '5' || key === '6') buyTier(state, Number(key) - 4);
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === ' ') release();
  });
  return input;
}

function setSpot(state, idx) {
  if (state.phase !== 'idle' && state.phase !== 'shop') return;
  state.spotIdx = idx;
  state.fish = [];
  for (let i = 0; i < 14; i++) state.fish.push(spawnFish(state, true));
  state.message = `${SPOTS[idx].label}: ${SPOTS[idx].note}.`;
  state.messageKind = 'info';
}

function handlePanelClick(state, x, y) {
  // spot tabs live at y 312..352 across the panel
  if (y >= 312 && y <= 352) {
    const idx = Math.floor((x - VIEW.panelX - 16) / ((VIEW.w - VIEW.panelX - 32) / 3));
    if (idx >= 0 && idx < 3) setSpot(state, idx);
  }
  if (y >= 666 && y <= 704 && state.phase === 'idle') state.phase = 'shop';
}

export function buyTier(state, gearIdx) {
  if (state.phase !== 'shop') return;
  const gear = GEAR[gearIdx];
  const next = state.gear[gear.id] + 1;
  if (next >= gear.tiers.length) { state.message = `${gear.label} is already the best the shop sells.`; return; }
  const tier = gear.tiers[next];
  if (state.coins < tier.cost) {
    state.message = `Not enough coins for the ${tier.name} (${tier.cost}). Catch and sell more fish.`;
    state.messageKind = 'warn';
    return;
  }
  state.coins -= tier.cost;
  state.gear[gear.id] = next;
  state.message = `Bought the ${tier.name} — ${tier.note}.`;
  state.messageKind = 'good';
  sound.coin();
}

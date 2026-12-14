// The lake simulation: state, the swimming school, and the
// cast -> wait -> bite -> reel -> land loop with its tension rules.
import { SPECIES, SPOTS, TIMES, GEAR, VIEW } from './config.js';
import { makeRandom, pick, range } from './random.js';

export function createState(seed = 7) {
  const rand = makeRandom(seed);
  const state = {
    rand, t: 0, day: 1, timeIdx: 0, spotIdx: 0, baitIdx: 1,
    phase: 'idle', // idle | charging | casting | waiting | bite | reeling | landed | shop
    charge: 0, aimX: 640,
    bobber: null, castAnim: null, hooked: null,
    tension: 0, slack: 1, progress: 0, stamina: 1, runDir: 0, runTimer: 0,
    message: 'Hold SPACE or mouse to charge a cast. Release to throw.',
    messageKind: 'info',
    coins: 24, caught: 0, dayWorth: 0, bestKg: 0,
    gear: { rod: 0, line: 0, lure: 0 },
    log: [], splash: [], ripples: [], frozen: false,
    fish: [],
  };
  for (let i = 0; i < 14; i++) state.fish.push(spawnFish(state, true));
  return state;
}

export function timeOf(state) { return TIMES[state.timeIdx]; }
export function spotOf(state) { return SPOTS[state.spotIdx]; }
export function gearTier(state, id) {
  const g = GEAR.find((x) => x.id === id);
  return g.tiers[state.gear[id]];
}

function speciesFor(state) {
  const spot = spotOf(state).id;
  const time = timeOf(state).id;
  const pool = SPECIES.filter((s) => s.spots.includes(spot));
  const weighted = [];
  for (const sp of pool) {
    let w = sp.active.includes(time) ? 3 : 0.6;
    if (sp.price > 40) w *= 0.35; // the rare ones stay rare
    weighted.push([sp, w]);
  }
  let roll = state.rand() * weighted.reduce((a, [, w]) => a + w, 0);
  for (const [sp, w] of weighted) { roll -= w; if (roll <= 0) return sp; }
  return weighted[0][0];
}

export function spawnFish(state, anywhere = false) {
  const sp = speciesFor(state);
  const [dLo, dHi] = spotOf(state).depth;
  const dir = state.rand() < 0.5 ? 1 : -1;
  return {
    sp, dir,
    x: anywhere ? range(state.rand, 300, 940) : (dir > 0 ? 270 : 950),
    y: range(state.rand, Math.max(dLo, VIEW.waterY + 26), dHi),
    lenM: range(state.rand, sp.len[0], sp.len[1]),
    speed: range(state.rand, 14, 34) * (sp.fight > 1 ? 0.8 : 1.15),
    phase: state.rand() * Math.PI * 2,
    interested: 0, nibbleAt: 0,
  };
}

export function fishPixels(fish) { return 42 + fish.lenM * 140; }

function say(state, text, kind = 'info') {
  state.message = text;
  state.messageKind = kind;
}

export function startCharge(state) {
  if (state.phase !== 'idle') return;
  state.phase = 'charging';
  state.charge = 0;
}

export function releaseCast(state) {
  if (state.phase !== 'charging') return;
  const reach = gearTier(state, 'rod').cast;
  const targetX = Math.min(936, 400 + state.charge * 470 * reach);
  state.castAnim = { t: 0, fromX: 318, fromY: 268, toX: targetX, toY: VIEW.waterY + 2 };
  state.phase = 'casting';
  say(state, 'Cast away… watch the bobber. A dip is a nibble; a plunge is the bite.');
}

export function hookAttempt(state) {
  if (state.phase === 'bite') {
    const fish = state.hooked;
    state.phase = 'reeling';
    state.tension = 0.35;
    state.progress = 0.12;
    state.stamina = fish.sp.fight;
    state.runTimer = 0.8;
    say(state, `Hooked — something ${fish.sp.fight > 1 ? 'heavy' : 'lively'}! HOLD to reel, RELEASE when it runs.`, 'good');
  } else if (state.phase === 'waiting') {
    say(state, 'Too soon — that was only a nibble. The fish drifts off…', 'warn');
    if (state.hooked) { state.hooked.interested = -2; state.hooked = null; }
    state.bobber = null;
    state.phase = 'idle';
    advanceClock(state);
  }
}

export function advanceClock(state) {
  state.timeIdx += 1;
  if (state.timeIdx >= TIMES.length) {
    state.timeIdx = 0;
    state.day += 1;
    state.dayWorth = 0;
    say(state, `Day ${state.day}. The ledger opens a fresh page.`, 'good');
  }
}

function landFish(state) {
  const fish = state.hooked;
  const sp = fish.sp;
  const kg = sp.kg[0] + (fish.lenM - sp.len[0]) / Math.max(0.01, sp.len[1] - sp.len[0]) * (sp.kg[1] - sp.kg[0]);
  const worth = Math.max(1, Math.round(sp.price * (0.6 + kg / sp.kg[1])));
  state.caught += 1;
  state.coins += worth;
  state.dayWorth += worth;
  state.bestKg = Math.max(state.bestKg, kg);
  state.log.unshift({ name: sp.name, kg, worth, time: timeOf(state).label, spot: spotOf(state).label });
  state.landed = { sp, kg, worth, lenM: fish.lenM, t: 0 };
  state.phase = 'landed';
  state.bobber = null;
  burst(state, 330, VIEW.waterY - 6, 26);
  say(state, `${sp.name} landed — ${kg.toFixed(2)} kg, sold at the dock for ${worth} coins.`, 'good');
  state.fish = state.fish.filter((f) => f !== fish);
  state.fish.push(spawnFish(state));
  state.hooked = null;
}

export function burst(state, x, y, n) {
  for (let i = 0; i < n; i++) {
    state.splash.push({
      x, y,
      vx: range(state.rand, -90, 90), vy: range(state.rand, -190, -40),
      life: range(state.rand, 0.35, 0.8),
    });
  }
  state.ripples.push({ x, y: VIEW.waterY + 3, r: 6, life: 1 });
}

export function update(state, dt, input) {
  if (state.frozen) return;
  state.t += dt;

  // the school always swims
  for (const fish of state.fish) {
    fish.phase += dt * (2.2 + fish.speed / 22);
    if (fish !== state.hooked || state.phase === 'waiting' || state.phase === 'bite') {
      fish.x += fish.dir * fish.speed * dt;
      fish.y += Math.sin(state.t * 0.9 + fish.phase) * 5 * dt;
      if (fish.x > 962) fish.dir = -1;
      if (fish.x < 282) fish.dir = 1;
    }
  }
  for (const p of state.splash) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt; }
  state.splash = state.splash.filter((p) => p.life > 0);
  for (const r of state.ripples) { r.r += 46 * dt; r.life -= dt * 0.8; }
  state.ripples = state.ripples.filter((r) => r.life > 0);

  if (state.phase === 'charging') {
    state.charge = Math.min(1, state.charge + dt * 0.85);
  } else if (state.phase === 'casting') {
    const a = state.castAnim;
    a.t += dt * 1.5;
    if (a.t >= 1) {
      state.bobber = { x: a.toX, y: a.toY, dip: 0, wait: 0, biteAt: range(state.rand, 1.6, 4.2) / gearTier(state, 'lure').draw };
      state.castAnim = null;
      state.phase = 'waiting';
      burst(state, a.toX, VIEW.waterY, 10);
    }
  } else if (state.phase === 'waiting') {
    const b = state.bobber;
    b.wait += dt;
    b.dip = Math.max(0, b.dip - dt * 2);
    // the nearest hungry fish slides under the bobber and nibbles first
    if (!state.hooked) {
      let best = null, bestD = 1e9;
      for (const fish of state.fish) {
        const d = Math.abs(fish.x - b.x);
        if (d < bestD && fish.interested >= 0) { bestD = d; best = fish; }
      }
      if (best) {
        state.hooked = best;
        best.nibbleAt = b.wait + range(state.rand, 0.5, 1.1);
      }
    }
    if (state.hooked) {
      const fish = state.hooked;
      fish.x += Math.sign(b.x - fish.x) * Math.min(Math.abs(b.x - fish.x), 62 * dt);
      fish.y += ((VIEW.waterY + 44) - fish.y) * dt * 0.9;
      fish.dir = b.x >= fish.x ? 1 : -1;
      if (b.wait >= fish.nibbleAt && fish.nibbleAt > 0) {
        b.dip = 0.45; // a nibble: the bobber kisses the surface
        fish.nibbleAt = b.wait + range(state.rand, 0.7, 1.3);
        state.ripples.push({ x: b.x, y: VIEW.waterY + 3, r: 4, life: 0.8 });
      }
    }
    if (b.wait >= b.biteAt && state.hooked) {
      state.phase = 'bite';
      state.biteTimer = 0.85;
      b.dip = 1;
      burst(state, b.x, VIEW.waterY, 14);
      say(state, 'BITE! Strike now — SPACE or click!', 'alert');
    } else if (b.wait > 9) {
      say(state, 'Nothing doing. Reel in and try another spot or bait.', 'warn');
      state.bobber = null; state.hooked = null; state.phase = 'idle';
      advanceClock(state);
    }
  } else if (state.phase === 'bite') {
    state.biteTimer -= dt;
    if (state.bobber) state.bobber.dip = 1;
    if (state.biteTimer <= 0) {
      say(state, 'It spat the hook. Read the plunge, not the nibble.', 'warn');
      if (state.hooked) state.hooked.interested = -1.5;
      state.hooked = null; state.bobber = null; state.phase = 'idle';
      advanceClock(state);
    }
  } else if (state.phase === 'reeling') {
    const fish = state.hooked;
    const slack = gearTier(state, 'line').slack;
    state.runTimer -= dt;
    if (state.runTimer <= 0) {
      state.runDir = state.rand() < 0.55 ? (state.rand() < 0.5 ? -1 : 1) : 0;
      state.runTimer = range(state.rand, 0.7, 1.5);
      if (state.runDir !== 0) burst(state, fish.x, VIEW.waterY, 8);
    }
    const running = state.runDir !== 0;
    if (input.reel) {
      state.tension += dt * (running ? 0.85 : 0.34) * fish.sp.fight / slack;
      state.progress += dt * (running ? 0.015 : 0.11);
      state.stamina -= dt * 0.16;
    } else {
      state.tension -= dt * 0.55;
      state.progress -= dt * (running ? 0.05 : 0.008);
      state.stamina -= dt * 0.05;
    }
    state.tension = Math.max(0, state.tension);
    state.progress = Math.max(0.03, Math.min(1, state.progress));
    // the fish fights toward open water, dragged closer as progress grows
    const targetX = 880 - state.progress * 520;
    fish.x += (targetX - fish.x) * dt * 1.6 + state.runDir * 46 * dt;
    fish.y += ((VIEW.waterY + 30 - state.progress * 16) - fish.y) * dt * 1.4;
    fish.dir = state.runDir !== 0 ? state.runDir : -1;
    if (state.rand() < dt * 6) burst(state, fish.x, VIEW.waterY, 3);
    if (state.tension >= 1) {
      say(state, 'Snap! The line parted under the strain. Ease off during a run.', 'warn');
      burst(state, fish.x, VIEW.waterY, 20);
      fish.interested = -2;
      state.hooked = null; state.bobber = null; state.phase = 'idle';
      advanceClock(state);
    } else if (state.progress >= 1 || state.stamina <= 0) {
      landFish(state);
    }
  } else if (state.phase === 'landed') {
    state.landed.t += dt;
    if (state.landed.t > 3.4) { state.phase = 'idle'; advanceClock(state); }
  }
  for (const fish of state.fish) if (fish.interested < 0) fish.interested += dt;
}

// Staged scenes for the entry screenshots (?shot=cover|bite|catch|shop).
// Each is the real game state, frozen mid-moment, rendered by the same code.
import { SPECIES, VIEW } from './config.js';
import { burst } from './world.js';

function byId(id) { return SPECIES.find((s) => s.id === id); }

function place(state, id, x, y, dir, lenM) {
  const sp = byId(id);
  return { sp, x, y, dir, lenM: lenM ?? (sp.len[0] + sp.len[1]) / 2,
    speed: 20, phase: x * 0.01, interested: 0, nibbleAt: 0 };
}

function school(state) {
  state.fish = [
    place(state, 'minnow', 430, 486, 1, 0.2),
    place(state, 'minnow', 486, 502, 1, 0.17),
    place(state, 'dace', 700, 492, -1, 0.27),
    place(state, 'perch', 820, 528, -1, 0.34),
    place(state, 'carp', 560, 596, 1, 0.58),
    place(state, 'pike', 806, 606, -1, 0.7),
    place(state, 'koi', 452, 560, 1, 0.5),
    place(state, 'eel', 660, 662, 1, 0.78),
    place(state, 'dace', 356, 540, 1, 0.24),
    place(state, 'perch', 612, 470, -1, 0.28),
  ];
}

function ledger(state) {
  state.caught = 7;
  state.coins = 132;
  state.dayWorth = 96;
  state.bestKg = 3.18;
  state.log = [
    { name: 'Lantern Pike', kg: 3.18, worth: 31, time: 'Dawn', spot: 'Sunken Logs' },
    { name: 'Moss Carp', kg: 2.44, worth: 19, time: 'Dawn', spot: 'Sunken Logs' },
    { name: 'Ember Perch', kg: 0.72, worth: 9, time: 'Dawn', spot: 'Reed Shallows' },
    { name: 'Silver Dace', kg: 0.38, worth: 6, time: 'Dawn', spot: 'Reed Shallows' },
    { name: 'Glass Minnow', kg: 0.12, worth: 3, time: 'Dawn', spot: 'Reed Shallows' },
  ];
}

export function applyShot(state, name) {
  state.frozen = true;
  state.t = 12.4;
  school(state);
  ledger(state);
  if (name === 'cover') {
    // dawn, a big pike on the line at the surface, mid-run
    state.timeIdx = 0;
    state.spotIdx = 1;
    const fish = place(state, 'pike', 648, VIEW.waterY + 16, 1, 0.78);
    state.fish.push(fish);
    state.hooked = fish;
    state.phase = 'reeling';
    state.tension = 0.64;
    state.progress = 0.52;
    state.runDir = 1;
    state.message = 'It runs for the logs — ease off, then reel when it tires.';
    burst(state, 648, VIEW.waterY, 30);
    burst(state, 596, VIEW.waterY, 14);
    state.ripples.push({ x: 648, y: VIEW.waterY + 4, r: 52, life: 0.9 });
    state.ripples.push({ x: 648, y: VIEW.waterY + 4, r: 96, life: 0.55 });
  } else if (name === 'bite') {
    // dusk, the bobber plunges and the perch is right under it
    state.timeIdx = 2;
    state.spotIdx = 0;
    const fish = place(state, 'perch', 706, VIEW.waterY + 40, -1, 0.36);
    state.fish.push(fish);
    state.hooked = fish;
    state.bobber = { x: 742, y: VIEW.waterY + 2, dip: 1, wait: 3, biteAt: 3 };
    state.phase = 'bite';
    state.message = 'BITE! Strike now — SPACE or click!';
    state.messageKind = 'alert';
    burst(state, 742, VIEW.waterY, 18);
    state.ripples.push({ x: 742, y: VIEW.waterY + 4, r: 40, life: 0.9 });
  } else if (name === 'catch') {
    // the copper koi, entered in the ledger
    state.timeIdx = 0;
    state.spotIdx = 0;
    state.caught = 8;
    state.coins = 174;
    state.dayWorth = 138;
    state.log.unshift({ name: 'Copper Koi', kg: 1.86, worth: 42, time: 'Dawn', spot: 'Reed Shallows' });
    state.phase = 'landed';
    state.landed = { sp: byId('koi'), kg: 1.86, worth: 42, lenM: 0.52, t: 0.8 };
    state.message = 'Copper Koi landed — 1.86 kg, sold at the dock for 42 coins.';
    state.messageKind = 'good';
    burst(state, 352, VIEW.waterY - 4, 22);
  } else if (name === 'shop') {
    // dusk at the dock shop, purse heavy enough to matter
    state.timeIdx = 2;
    state.spotIdx = 2;
    state.coins = 186;
    state.gear = { rod: 1, line: 1, lure: 0 };
    state.phase = 'shop';
    state.message = 'Sell the day, buy the gear, fish the deep channel at night.';
  }
  return state;
}

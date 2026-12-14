// Stillwater Ledger — species, spots, times of day and gear.
// Every name, price and habit here is invented for this lake.

export const VIEW = { w: 1280, h: 720, panelX: 968, waterY: 428 };

export const TIMES = [
  { id: 'dawn',  label: 'Dawn',  clock: '05:40', sky: ['#2b3a5e', '#7d5a78', '#e8906f'], sun: '#ffd9a0', sunY: 336, water: ['#3d6b7a', '#17394a'], glow: 0.85 },
  { id: 'noon',  label: 'Noon',  clock: '12:10', sky: ['#5fa8c9', '#9fd0dd', '#e8f3e2'], sun: '#fff3c4', sunY: 96,  water: ['#4d93a5', '#1d4e63'], glow: 0.35 },
  { id: 'dusk',  label: 'Dusk',  clock: '18:25', sky: ['#33305e', '#9c4f63', '#f2a65a'], sun: '#ffb26b', sunY: 342, water: ['#41657c', '#142f42'], glow: 0.95 },
  { id: 'night', label: 'Night', clock: '22:05', sky: ['#0b1226', '#1b2a4a', '#2c4460'], sun: '#e8ecf5', sunY: 110, water: ['#22455c', '#0a2033'], glow: 0.55 },
];

export const SPOTS = [
  { id: 'reeds', label: 'Reed Shallows', key: '1', depth: [452, 540], note: 'small fish, quick bites' },
  { id: 'logs',  label: 'Sunken Logs',   key: '2', depth: [520, 632], note: 'ambush hunters hide here' },
  { id: 'deep',  label: 'Deep Channel',  key: '3', depth: [596, 696], note: 'slow, heavy, worth it' },
];

// pattern: how fish-art.js paints the flank. fight: stamina + run strength.
// active: times of day when the species feeds. spots: where it lives.
export const SPECIES = [
  { id: 'minnow', name: 'Glass Minnow',  latin: 'the see-through sprat', len: [0.14, 0.22], kg: [0.05, 0.18], price: 3,  fight: 0.25, pattern: 'glass',  body: '#cfe8e4', fin: '#8fc4bd', spots: ['reeds'],          active: ['dawn', 'noon', 'dusk'] },
  { id: 'perch',  name: 'Ember Perch',   latin: 'stripes like banked coals', len: [0.24, 0.38], kg: [0.3, 0.9],  price: 9,  fight: 0.55, pattern: 'bars',   body: '#e08a3c', fin: '#b85c22', spots: ['reeds', 'logs'],  active: ['dawn', 'dusk'] },
  { id: 'dace',   name: 'Silver Dace',   latin: 'a coin that swims', len: [0.2, 0.3],  kg: [0.15, 0.45], price: 6,  fight: 0.4,  pattern: 'plain',  body: '#d7e3e8', fin: '#93aeb8', spots: ['reeds', 'deep'],  active: ['noon', 'dawn'] },
  { id: 'carp',   name: 'Moss Carp',     latin: 'old, green, unbothered', len: [0.42, 0.66], kg: [1.2, 3.4],  price: 18, fight: 0.9,  pattern: 'scales', body: '#7d9b57', fin: '#55703a', spots: ['logs', 'deep'],   active: ['dusk', 'night'] },
  { id: 'pike',   name: 'Lantern Pike',  latin: 'teeth first, questions later', len: [0.5, 0.82], kg: [1.6, 4.6],  price: 26, fight: 1.25, pattern: 'spots',  body: '#4e7d6b', fin: '#2f5747', spots: ['logs'],           active: ['dawn', 'dusk'] },
  { id: 'eel',    name: 'Moon Eel',      latin: 'only out when the lake sleeps', len: [0.55, 0.9], kg: [0.8, 2.2],  price: 34, fight: 1.1,  pattern: 'eel',    body: '#5a6fae', fin: '#3a4a7d', spots: ['deep', 'logs'],   active: ['night'] },
  { id: 'koi',    name: 'Copper Koi',    latin: 'the lake keeps one for luck', len: [0.4, 0.6],  kg: [1.0, 2.6],  price: 55, fight: 1.0,  pattern: 'patch',  body: '#f3e6d4', fin: '#d97b4a', spots: ['reeds', 'deep'],  active: ['dawn', 'dusk', 'night'] },
  { id: 'sturgeon', name: 'Old Ledgerback', latin: 'every scar is an entry', len: [0.8, 1.25], kg: [5.0, 11.0], price: 90, fight: 1.8,  pattern: 'plates', body: '#6b7280', fin: '#454b54', spots: ['deep'],           active: ['night', 'dusk'] },
];

export const GEAR = [
  { id: 'rod',  label: 'Rod',  tiers: [
    { name: 'Bamboo Cane',    cost: 0,   cast: 1.0,  note: 'casts to the reeds' },
    { name: 'Split-Cane Rod', cost: 60,  cast: 1.18, note: 'casts 18% farther' },
    { name: 'Graphite Wand',  cost: 160, cast: 1.38, note: 'the whole channel' },
  ] },
  { id: 'line', label: 'Line', tiers: [
    { name: 'Cotton Twine',   cost: 0,   slack: 1.0,  note: 'snaps if you bully it' },
    { name: 'Braided Silk',   cost: 50,  slack: 1.35, note: 'forgives a hard pull' },
    { name: 'Steel Leader',   cost: 140, slack: 1.8,  note: 'pike-proof' },
  ] },
  { id: 'lure', label: 'Lure', tiers: [
    { name: 'Bread Crumb',    cost: 0,   draw: 1.0,  note: 'honest, slow' },
    { name: 'Copper Spoon',   cost: 45,  draw: 1.5,  note: 'flashes at depth' },
    { name: 'Firefly Jig',    cost: 120, draw: 2.1,  note: 'glows for night feeders' },
  ] },
];

export const BAITS = ['Bread', 'Worm', 'Cricket', 'Glow Grub'];

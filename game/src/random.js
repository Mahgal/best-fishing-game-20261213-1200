// Deterministic seeded random so a screenshot scene renders the same every time.
export function makeRandom(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function pick(rand, list) {
  return list[Math.floor(rand() * list.length) % list.length];
}

export function range(rand, lo, hi) {
  return lo + rand() * (hi - lo);
}

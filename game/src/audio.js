// Small synthesized sounds, made on the spot: plop, bite alarm,
// reel clicks and the coin chime when a catch is sold.
let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sound = {
  cast() { tone(520, 0.28, 'sine', 0.05, 180); },
  plop() { tone(240, 0.16, 'sine', 0.09, 90); },
  nibble() { tone(880, 0.07, 'triangle', 0.04); },
  bite() { tone(1180, 0.14, 'square', 0.05); setTimeout(() => tone(1180, 0.14, 'square', 0.05), 130); },
  snap() { tone(1400, 0.2, 'sawtooth', 0.07, 160); },
  landed() { tone(660, 0.14, 'triangle', 0.07); setTimeout(() => tone(990, 0.2, 'triangle', 0.07), 120); },
  coin() { tone(1560, 0.1, 'square', 0.035); setTimeout(() => tone(2090, 0.16, 'square', 0.03), 80); },
};

// Stillwater Ledger — entry point. Wires the lake, the ledger panel
// and the player's hands together; fits the 1280x720 stage to the window.
import { VIEW } from './config.js';
import { createState, update } from './world.js';
import { drawScene } from './render.js';
import { drawHud } from './hud.js';
import { createInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');

function fitStage() {
  const scale = Math.min(window.innerWidth / VIEW.w, window.innerHeight / VIEW.h);
  canvas.style.width = `${Math.floor(VIEW.w * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.h * scale)}px`;
}
window.addEventListener('resize', fitStage);
fitStage();

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
const state = createState(seed);
const shot = params.get('shot');
if (shot) applyShot(state, shot);
const input = createInput(state, canvas);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(state, dt, input);
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  drawScene(ctx, state);
  drawHud(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

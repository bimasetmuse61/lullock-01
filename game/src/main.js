// Lullock's loop: one animation frame advances the world, quiets the hum
// with it, and draws the scene. A ?shot= name in the URL stages a fixed
// scene instead, so screenshots are renders of this same code.
import { SoftHum } from './audio.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { breathOf, createWorld, dimOf, progressOf, stepWorld } from './world.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const context = canvas.getContext('2d');
const world = createWorld();
const audio = new SoftHum();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, world);

const input = attachInput(canvas, world, audio, () => {
  status.textContent = 'Lullock: turn the dial and settle the motes.';
});

function resize() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

window.addEventListener('resize', resize);
resize();

let last = performance.now();
function frame(now) {
  const seconds = Math.min((now - last) / 1000, 0.1);
  last = now;
  const turn = shot ? 0 : input.turnThisFrame(seconds);
  const settled = stepWorld(world, seconds, turn);
  if (settled >= 0) {
    audio.chime(settled, progressOf(world));
    status.textContent = `A mote rests. ${world.settledCount} of 8 at rest.`;
  }
  audio.setQuiet(dimOf(world), world.phase === 'breathe' ? breathOf(world) : 0);
  render(context, world, window.innerWidth, window.innerHeight);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

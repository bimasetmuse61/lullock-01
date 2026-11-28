// Keyboard and mouse for the dial: hold ← → (or A / D) to turn it gently,
// or drag anywhere around the moon and the dial follows your hand. Any key
// or click begins the session from the title; M toggles the sound; R begins
// a new session once the night has fallen.
import { DRAG_MAX_SPEED, ROTATION_SPEED } from './config.js';
import { beginAgain, beginPlay } from './world.js';

const TAU = Math.PI * 2;

export function attachInput(canvas, world, audio, onFirstGesture) {
  const keys = new Set();
  let dragging = false;
  let lastPointerAngle = 0;
  let dragTurn = 0;
  let gestured = false;

  function gesture() {
    if (!gestured) {
      gestured = true;
      audio.begin();
      onFirstGesture();
    }
    beginPlay(world);
  }

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height * 0.5;
    return Math.atan2(y, x);
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    gesture();
    if (event.key === 'm' || event.key === 'M') {
      audio.toggleMute();
      return;
    }
    if ((event.key === 'r' || event.key === 'R') && world.phase === 'night') {
      beginAgain(world);
      return;
    }
    keys.add(event.key.toLowerCase());
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.key.toLowerCase());
  });

  canvas.addEventListener('pointerdown', (event) => {
    gesture();
    dragging = true;
    lastPointerAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const angle = pointerAngle(event);
    let delta = angle - lastPointerAngle;
    if (delta > Math.PI) delta -= TAU;
    if (delta < -Math.PI) delta += TAU;
    lastPointerAngle = angle;
    dragTurn += delta;
  });
  const endDrag = () => {
    dragging = false;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  /** Radians to turn the dial this frame, from keys and drags together. */
  return {
    turnThisFrame(seconds) {
      let turn = 0;
      if (keys.has('arrowleft') || keys.has('a')) turn -= ROTATION_SPEED * seconds;
      if (keys.has('arrowright') || keys.has('d')) turn += ROTATION_SPEED * seconds;
      if (dragTurn !== 0) {
        const maxTurn = DRAG_MAX_SPEED * seconds;
        const applied = Math.max(-maxTurn, Math.min(maxTurn, dragTurn));
        dragTurn -= applied;
        turn += applied;
      }
      return turn;
    },
  };
}

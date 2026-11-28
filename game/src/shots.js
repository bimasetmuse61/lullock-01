// The screenshot scenes behind ?shot=start|mid|dim|breathe. Each one stages
// a real state of the same world the player plays — a fresh title, a session
// half settled, a session nearly done and dim, and the closing breath — so
// every screenshot is a render of the game's own code, with the same seed.
import { MOTES } from './config.js';
import { PHASE_BREATHE, PHASE_NIGHT, PHASE_PLAY, PHASE_TITLE } from './world.js';

/** Put `world` into the named scene and return the phase to draw. */
export function stageShot(name, world) {
  if (name === 'mid') {
    world.phase = PHASE_PLAY;
    world.dialAngle = 0.5;
    settleFirst(world, 4);
    return world.phase;
  }
  if (name === 'dim') {
    world.phase = PHASE_PLAY;
    world.dialAngle = 1.9;
    settleFirst(world, 7);
    return world.phase;
  }
  if (name === 'breathe') {
    world.phase = PHASE_BREATHE;
    // Midway through the first slow inhale, the breath circle half open.
    world.breathTime = 2.0;
    settleFirst(world, MOTES);
    return world.phase;
  }
  if (name === 'night') {
    world.phase = PHASE_NIGHT;
    settleFirst(world, MOTES);
    return world.phase;
  }
  world.phase = PHASE_TITLE;
  world.dialAngle = 0.4;
  return world.phase;
}

/** Rest the first `count` motes in their hollows, as play would have. */
function settleFirst(world, count) {
  for (let index = 0; index < world.motes.length; index += 1) {
    const mote = world.motes[index];
    if (index < count) {
      mote.settled = true;
      mote.settlePulse = 0;
    }
  }
  world.settledCount = count;
}

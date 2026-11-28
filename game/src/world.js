// The puzzle itself: one moon dial, eight dream motes riding on it, eight
// hollows waiting around it. The player turns the dial slowly; when a mote
// drifts over the hollow of its own colour it rests there, the room dims a
// little and the hum quiets a little. When every mote rests, the session
// closes on slow breathing. No score, no timer, no fail state.
import {
  BREATHS_TOTAL,
  BREATH_IN_SECONDS,
  BREATH_OUT_SECONDS,
  MOTES,
  MOTE_HUES,
  NIGHT_DELAY_SECONDS,
  SETTLE_TOLERANCE,
} from './config.js';
import { mulberry32 } from './random.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_BREATHE = 'breathe';
export const PHASE_NIGHT = 'night';

const TAU = Math.PI * 2;

function wrapAngle(angle) {
  let wrapped = angle % TAU;
  if (wrapped > Math.PI) wrapped -= TAU;
  if (wrapped < -Math.PI) wrapped += TAU;
  return wrapped;
}

/** A fresh session: motes scattered on the dial, hollows evenly around it. */
export function createWorld() {
  const random = mulberry32(20261128);
  const motes = MOTE_HUES.map((colour, index) => ({
    index,
    colour,
    // Each mote starts at its own scattered angle on the dial.
    dialAngle: random() * TAU,
    // Its hollow sits at a fixed place around the ring.
    hollowAngle: (index / MOTES) * TAU + 0.35,
    settled: false,
    settlePulse: 0,
  }));
  const stars = [];
  for (let index = 0; index < 90; index += 1) {
    stars.push({
      x: random(),
      y: random() * 0.72,
      radius: 0.6 + random() * 1.5,
      twinkle: random() * TAU,
    });
  }
  return {
    phase: PHASE_TITLE,
    dialAngle: 0,
    motes,
    stars,
    settledCount: 0,
    time: 0,
    nightTimer: 0,
    breathTime: 0,
    justSettled: -1,
  };
}

export function progressOf(world) {
  return world.settledCount / MOTES;
}

/** How dark the room has grown: 0 at the first turn, 1 when all motes rest. */
export function dimOf(world) {
  const progress = progressOf(world);
  if (world.phase === PHASE_BREATHE || world.phase === PHASE_NIGHT) return 1;
  return progress * progress * (3 - 2 * progress);
}

/** Where the breath is: 0..1 in, then 1..0 out, over one slow breath. */
export function breathOf(world) {
  const cycle = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
  const at = world.breathTime % cycle;
  if (at < BREATH_IN_SECONDS) return at / BREATH_IN_SECONDS;
  return 1 - (at - BREATH_IN_SECONDS) / BREATH_OUT_SECONDS;
}

export function breathingIn(world) {
  const cycle = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
  return world.breathTime % cycle < BREATH_IN_SECONDS;
}

export function breathsDone(world) {
  const cycle = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
  return Math.floor(world.breathTime / cycle);
}

/**
 * Advance the world by `seconds`, turning the dial by `turn` radians.
 * Returns the index of a mote that settled on this step, or -1.
 */
export function stepWorld(world, seconds, turn) {
  world.time += seconds;
  world.justSettled = -1;
  if (world.phase === PHASE_TITLE) return -1;
  if (world.phase === PHASE_PLAY) {
    world.dialAngle = (world.dialAngle + turn) % TAU;
    for (const mote of world.motes) {
      if (mote.settled) {
        mote.settlePulse = Math.max(0, mote.settlePulse - seconds * 0.5);
        continue;
      }
      const worldAngle = world.dialAngle + mote.dialAngle;
      if (Math.abs(wrapAngle(worldAngle - mote.hollowAngle)) < SETTLE_TOLERANCE) {
        mote.settled = true;
        mote.settlePulse = 1;
        world.settledCount += 1;
        world.justSettled = mote.index;
      }
    }
    if (world.settledCount === MOTES) {
      world.nightTimer += seconds;
      if (world.nightTimer >= NIGHT_DELAY_SECONDS) {
        world.phase = PHASE_BREATHE;
        world.breathTime = 0;
      }
    }
    return world.justSettled;
  }
  if (world.phase === PHASE_BREATHE) {
    world.breathTime += seconds;
    if (breathsDone(world) >= BREATHS_TOTAL) world.phase = PHASE_NIGHT;
    return -1;
  }
  return -1;
}

export function beginPlay(world) {
  if (world.phase === PHASE_TITLE) world.phase = PHASE_PLAY;
}

export function beginAgain(world) {
  const fresh = createWorld();
  Object.assign(world, fresh);
  world.phase = PHASE_PLAY;
}

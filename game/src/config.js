// Lullock's tuning: every number that sets the pace, the palette and the
// dimming curve lives here, so the feel of the wind-down can be read at a glance.
export const MOTES = 8;
export const ROTATION_SPEED = 0.45; // radians per second while a key is held: slow on purpose
export const DRAG_MAX_SPEED = 1.2; // radians per second: a drag never whips the dial around
export const SETTLE_TOLERANCE = 0.09; // radians: how close a mote must be to its hollow to rest
export const DIAL_RADIUS = 200;
export const HOLLOW_RADIUS = 26;
export const MOTE_RADIUS = 17;
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
export const BREATHS_TOTAL = 3;
export const NIGHT_DELAY_SECONDS = 1.4; // pause after the last mote rests before breathing begins

// One muted pastel hue per mote, and the hollow that matches it.
export const MOTE_HUES = [
  { name: 'rose', hue: 348, light: 76 },
  { name: 'peach', hue: 28, light: 74 },
  { name: 'gold', hue: 44, light: 72 },
  { name: 'mint', hue: 158, light: 72 },
  { name: 'sky', hue: 205, light: 74 },
  { name: 'lilac', hue: 268, light: 76 },
  { name: 'coral', hue: 12, light: 72 },
  { name: 'teal', hue: 182, light: 68 },
];

// The pentatonic notes the chime plays as each mote settles, low to high.
export const CHIME_NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];

export const SKY_TOP = '#2a2350';
export const SKY_MID = '#3d3168';
export const SKY_BOTTOM = '#5a4470';
export const MOON_CORE = '#f4e8cf';
export const MOON_RIM = '#d9c49a';
export const TEXT_SOFT = '#efe6d4';
export const TEXT_FAINT = '#c9bdd4';

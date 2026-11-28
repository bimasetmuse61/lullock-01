// Everything the player sees, drawn on one canvas: the dusk sky, the stars
// that come out as the room dims, the moon dial with its motes and hollows,
// and the closing breathing cue. The palette stays soft and low-contrast so
// it remains readable even at its darkest.
import {
  DIAL_RADIUS,
  HOLLOW_RADIUS,
  MOTES,
  MOTE_RADIUS,
  MOON_CORE,
  MOON_RIM,
  SKY_BOTTOM,
  SKY_MID,
  SKY_TOP,
  TEXT_FAINT,
  TEXT_SOFT,
} from './config.js';
import { breathOf, breathingIn, breathsDone, dimOf } from './world.js';

const TAU = Math.PI * 2;

function moteColour(mote, alpha) {
  return `hsla(${mote.colour.hue}, 55%, ${mote.colour.light}%, ${alpha})`;
}

function drawSky(context, width, height, dim) {
  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, SKY_TOP);
  sky.addColorStop(0.55, SKY_MID);
  sky.addColorStop(1, SKY_BOTTOM);
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);
  // A faint warm glow low on the horizon, like the last light of the day.
  const horizon = context.createRadialGradient(
    width / 2, height * 1.05, 40,
    width / 2, height * 1.05, width * 0.55,
  );
  horizon.addColorStop(0, `rgba(214, 164, 120, ${0.22 * (1 - dim)})`);
  horizon.addColorStop(1, 'rgba(214, 164, 120, 0)');
  context.fillStyle = horizon;
  context.fillRect(0, 0, width, height);
}

function drawStars(context, world, width, height, dim) {
  if (dim <= 0.02) return;
  for (const star of world.stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(world.time * 0.6 + star.twinkle);
    context.globalAlpha = dim * 0.85 * twinkle;
    context.fillStyle = '#f2ead8';
    context.beginPath();
    context.arc(star.x * width, star.y * height, star.radius, 0, TAU);
    context.fill();
  }
  context.globalAlpha = 1;
}

function drawHollow(context, x, y, mote, dim) {
  context.save();
  context.strokeStyle = moteColour(mote, 0.5 + 0.3 * (1 - dim));
  context.lineWidth = 1.6;
  context.setLineDash([5, 7]);
  context.beginPath();
  context.arc(x, y, HOLLOW_RADIUS, 0, TAU);
  context.stroke();
  context.setLineDash([]);
  // A small crescent mark inside each hollow, so its colour reads even dimmed.
  context.fillStyle = moteColour(mote, 0.55);
  context.beginPath();
  context.arc(x - 3, y, 5, 0, TAU);
  context.fill();
  context.restore();
}

function drawMote(context, x, y, mote, world, dim) {
  const bob = Math.sin(world.time * 0.7 + mote.index * 1.7) * 2.5;
  const glow = context.createRadialGradient(x, y + bob, 2, x, y + bob, MOTE_RADIUS * 2.4);
  const alpha = mote.settled ? 0.95 : 0.85 - dim * 0.25;
  glow.addColorStop(0, moteColour(mote, alpha));
  glow.addColorStop(0.45, moteColour(mote, alpha * 0.45));
  glow.addColorStop(1, moteColour(mote, 0));
  context.fillStyle = glow;
  context.beginPath();
  context.arc(x, y + bob, MOTE_RADIUS * 2.4, 0, TAU);
  context.fill();
  context.fillStyle = moteColour(mote, alpha);
  context.beginPath();
  context.arc(x, y + bob, MOTE_RADIUS, 0, TAU);
  context.fill();
  // A bright heart, so each mote stays visible as the room darkens.
  context.fillStyle = `rgba(255, 250, 235, ${0.85 - dim * 0.3})`;
  context.beginPath();
  context.arc(x - 4, y + bob - 4, 4.5, 0, TAU);
  context.fill();
  if (mote.settlePulse > 0) {
    context.strokeStyle = moteColour(mote, mote.settlePulse * 0.7);
    context.lineWidth = 2;
    context.beginPath();
    context.arc(x, y + bob, MOTE_RADIUS + (1 - mote.settlePulse) * 26, 0, TAU);
    context.stroke();
  }
}

function drawDial(context, world, centreX, centreY, dim) {
  // The moon: a soft disc the dial turns around.
  const moon = context.createRadialGradient(
    centreX - 30, centreY - 40, 20,
    centreX, centreY, DIAL_RADIUS * 0.62,
  );
  moon.addColorStop(0, MOON_CORE);
  moon.addColorStop(1, MOON_RIM);
  context.globalAlpha = 0.92 - dim * 0.35;
  context.fillStyle = moon;
  context.beginPath();
  context.arc(centreX, centreY, DIAL_RADIUS * 0.62, 0, TAU);
  context.fill();
  context.globalAlpha = 1;
  // Faint craters, for a hand-drawn moon.
  context.fillStyle = 'rgba(160, 135, 95, 0.20)';
  for (const [dx, dy, radius] of [[-38, -18, 16], [28, 26, 11], [44, -34, 8], [-8, 44, 9]]) {
    context.beginPath();
    context.arc(centreX + dx, centreY + dy, radius, 0, TAU);
    context.fill();
  }
  // The ring the hollows sit on.
  context.strokeStyle = `rgba(239, 230, 212, ${0.35 - dim * 0.12})`;
  context.lineWidth = 1.5;
  context.beginPath();
  context.arc(centreX, centreY, DIAL_RADIUS, 0, TAU);
  context.stroke();
  // Hollows stay fixed to the room; motes ride the turning dial.
  for (const mote of world.motes) {
    const x = centreX + Math.cos(mote.hollowAngle) * DIAL_RADIUS;
    const y = centreY + Math.sin(mote.hollowAngle) * DIAL_RADIUS;
    drawHollow(context, x, y, mote, dim);
  }
  for (const mote of world.motes) {
    if (mote.settled) continue;
    const angle = world.dialAngle + mote.dialAngle;
    const x = centreX + Math.cos(angle) * DIAL_RADIUS;
    const y = centreY + Math.sin(angle) * DIAL_RADIUS;
    drawMote(context, x, y, mote, world, dim);
  }
  // Settled motes rest in their hollows, glowing softly where they belong.
  for (const mote of world.motes) {
    if (!mote.settled) continue;
    const x = centreX + Math.cos(mote.hollowAngle) * DIAL_RADIUS;
    const y = centreY + Math.sin(mote.hollowAngle) * DIAL_RADIUS;
    drawMote(context, x, y, mote, world, dim);
  }
}

function drawSettledDots(context, world, width, height) {
  const gap = 26;
  const startX = width / 2 - ((MOTES - 1) * gap) / 2;
  const y = height - 46;
  for (let index = 0; index < MOTES; index += 1) {
    const settled = index < world.settledCount;
    context.fillStyle = settled ? 'rgba(239, 230, 212, 0.85)' : 'rgba(239, 230, 212, 0.25)';
    context.beginPath();
    context.arc(startX + index * gap, y, settled ? 5 : 3.5, 0, TAU);
    context.fill();
  }
}

function drawText(context, text, x, y, size, colour, weight = 300) {
  context.fillStyle = colour;
  context.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, x, y);
}

function drawTitle(context, world, width, height) {
  drawText(context, 'Lullock', width / 2, height * 0.13, 64, TEXT_SOFT);
  drawText(context, 'a slow puzzle for switching off', width / 2, height * 0.13 + 52, 21, TEXT_FAINT);
  drawText(context, 'Turn the dial with ← → or drag it. Guide each mote home to its hollow.', width / 2, height - 108, 18, TEXT_FAINT);
  drawText(context, 'As the motes rest, the room dims and the hum quiets.', width / 2, height - 80, 18, TEXT_FAINT);
}

function drawHint(context, width, height, dim) {
  const alpha = 0.75 - dim * 0.3;
  context.globalAlpha = Math.max(0.3, alpha);
  drawText(context, '← → or drag to turn the dial · M for sound', width / 2, height - 108, 16, TEXT_FAINT);
  context.globalAlpha = 1;
}

function drawBreath(context, world, width, height) {
  const breath = breathOf(world);
  const radius = 56 + breath * 100;
  const centreX = width / 2;
  const centreY = height * 0.44;
  const glow = context.createRadialGradient(centreX, centreY, 10, centreX, centreY, radius * 1.7);
  glow.addColorStop(0, 'rgba(190, 205, 235, 0.42)');
  glow.addColorStop(1, 'rgba(190, 205, 235, 0)');
  context.fillStyle = glow;
  context.beginPath();
  context.arc(centreX, centreY, radius * 1.7, 0, TAU);
  context.fill();
  context.strokeStyle = 'rgba(226, 232, 245, 0.95)';
  context.lineWidth = 1.8;
  context.beginPath();
  context.arc(centreX, centreY, radius, 0, TAU);
  context.stroke();
  drawText(context, breathingIn(world) ? 'breathe in' : 'breathe out', centreX, centreY, 30, TEXT_SOFT);
  const done = breathsDone(world);
  drawText(context, `slow breath ${done + 1} of ${3}`, centreX, height * 0.44 + 168, 18, TEXT_FAINT);
  drawText(context, 'let the day go', centreX, height * 0.44 + 200, 18, TEXT_FAINT);
}

function drawNight(context, width, height) {
  drawText(context, 'Good night.', width / 2, height * 0.4, 52, TEXT_SOFT);
  drawText(context, 'Lullock will keep the light low.', width / 2, height * 0.4 + 56, 20, TEXT_FAINT);
  drawText(context, 'Press R to begin again, whenever you like.', width / 2, height * 0.4 + 96, 17, TEXT_FAINT);
}

/** Draw the whole scene for this frame. */
export function render(context, world, width, height) {
  const dim = dimOf(world);
  drawSky(context, width, height, dim);
  drawStars(context, world, width, height, dim);
  const centreX = width / 2;
  const centreY = height * 0.5;
  if (world.phase === 'breathe') {
    drawBreath(context, world, width, height);
  } else if (world.phase === 'night') {
    drawNight(context, width, height);
  } else {
    drawDial(context, world, centreX, centreY, dim);
    if (world.phase === 'title') drawTitle(context, world, width, height);
    else drawHint(context, width, height, dim);
    drawSettledDots(context, world, width, height);
  }
  // The dimming veil: it deepens smoothly as motes settle, never in a jump.
  if (dim > 0) {
    context.fillStyle = `rgba(12, 10, 28, ${dim * 0.5})`;
    context.fillRect(0, 0, width, height);
  }
  // A small note, readable at a glance in every screenshot, of where the session is.
  context.globalAlpha = 0.9;
  const stage = world.phase === 'title' ? 'begin'
    : world.phase === 'play' ? `${world.settledCount} of ${MOTES} motes at rest`
    : world.phase === 'breathe' ? 'breathing'
    : 'good night';
  drawText(context, `Lullock · ${stage}`, 92, 26, 15, TEXT_FAINT);
  context.globalAlpha = 1;
}

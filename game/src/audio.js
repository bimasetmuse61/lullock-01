// The sound of Lullock: a low, soft hum that quiets as the session dims, and
// a single gentle chime each time a mote settles. Everything is synthesized
// with the Web Audio API — no audio files, no network — and nothing starts
// until the player's first gesture, so browsers never block it.
import { CHIME_NOTES } from './config.js';

export class SoftHum {
  constructor() {
    this.context = null;
    this.droneGain = null;
    this.muted = false;
    this.started = false;
  }

  /** Build the audio graph on the player's first gesture. Safe to call twice. */
  begin() {
    if (this.started) {
      if (this.context && this.context.state === 'suspended') void this.context.resume();
      return;
    }
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return;
    this.context = new AudioContext();
    const droneGain = this.context.createGain();
    droneGain.gain.value = 0;
    droneGain.connect(this.context.destination);
    this.droneGain = droneGain;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(droneGain);
    for (const [frequency, gain] of [[98, 0.5], [147, 0.28], [196, 0.12]]) {
      const voice = this.context.createOscillator();
      voice.type = 'sine';
      voice.frequency.value = frequency;
      const voiceGain = this.context.createGain();
      voiceGain.gain.value = gain;
      voice.connect(voiceGain);
      voiceGain.connect(filter);
      voice.start();
    }
    this.started = true;
    this.setQuiet(0, 0);
  }

  /**
   * Ease the hum toward its level for this much of the session done
   * (0 at the start, 1 when every mote rests) and this breath swell
   * (0..1 while breathing). Called every frame; the gain glides, never jumps.
   */
  setQuiet(progress, breathSwell) {
    if (!this.started || !this.droneGain) return;
    const base = 0.05 * (1 - 0.72 * progress);
    const target = this.muted ? 0 : base * (0.6 + 0.4 * breathSwell);
    this.droneGain.gain.setTargetAtTime(target, this.context.currentTime, 0.8);
  }

  /** One soft chime for the mote that just settled; quieter as the room dims. */
  chime(index, progress) {
    if (!this.started || this.muted) return;
    const now = this.context.currentTime;
    const frequency = CHIME_NOTES[index % CHIME_NOTES.length];
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.11 * (1 - 0.5 * progress), now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
    gain.connect(this.context.destination);
    const voice = this.context.createOscillator();
    voice.type = 'sine';
    voice.frequency.value = frequency;
    voice.connect(gain);
    voice.start(now);
    voice.stop(now + 2.7);
    const overtone = this.context.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.value = frequency * 2;
    const overtoneGain = this.context.createGain();
    overtoneGain.gain.setValueAtTime(0, now);
    overtoneGain.gain.linearRampToValueAtTime(0.02, now + 0.03);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
    overtone.connect(overtoneGain);
    overtoneGain.connect(this.context.destination);
    overtone.start(now);
    overtone.stop(now + 1.3);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (!this.started) return this.muted;
    this.setQuiet(0, 0);
    return this.muted;
  }
}

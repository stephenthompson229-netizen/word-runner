/* SOUND */
import { S } from '../core/save.js';
import { tape } from './tape.js';
import { quietClip, tapePlay } from './voices.js';

export let ac = null;
export const setAc = v => (ac = v);
/* phones only allow sound that starts from a finished tap, so every tap, click or key press wakes the sound up if it is asleep, for example after a phone call */
export const APPLE =
  /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
/* iPhones and iPads in silent mode mute the beeps and medal music unless the page asks to be treated like a music player. Older ones cannot be asked, but playing a silent clip does the same. */
export const loud = () => {
  if (!APPLE) return;
  try {
    if (navigator.audioSession) {
      if (navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
    } else {
      if (!tape.hold) {
        tape.hold = new Audio(quietClip());
        tape.hold.loop = true;
        tape.hold.setAttribute('playsinline', '');
      }
      if (tape.hold.paused) tape.hold.play().catch(() => {});
    }
  } catch {}
};
export const wake = () => {
  if (S.mute) return;
  loud();
  if (tape.want && tape.el && tape.el.paused) tapePlay();
  /* music that was blocked gets another try from this tap */ try {
    ac = ac || new (window.AudioContext || webkitAudioContext)();
    if (ac.state !== 'running') {
      ac.resume().catch(() => {});
      const n = ac.createBufferSource();
      n.buffer = ac.createBuffer(1, 1, 22050);
      n.connect(ac.destination);
      n.start();
    }
  } catch {}
};
['touchend', 'pointerup', 'click', 'keydown'].forEach(k => addEventListener(k, wake, { capture: true, passive: true }));
export const beep = (notes, type = 'triangle', len = 0.13) => {
  if (S.mute) return;
  try {
    ac = ac || new (window.AudioContext || webkitAudioContext)();
    ac.resume();
    notes.forEach((f, i) => {
      const o = ac.createOscillator(),
        g = ac.createGain(),
        t = ac.currentTime + i * len;
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + len * 1.6);
      o.connect(g).connect(ac.destination);
      o.start(t);
      o.stop(t + len * 1.7);
    });
  } catch {}
};
/* the award music: one tune that gains bars, a higher key and more instruments with each award.
   Notes are [semitones above the key note, beats]; chords are semitones above it too. */
const TUNE = [
  [
    [0, 7, 4],
    [
      [0, 0.5],
      [4, 0.5],
      [7, 1],
      [12, 2],
    ],
  ],
  [
    [7, 14, 11],
    [
      [11, 0.5],
      [7, 0.5],
      [11, 1],
      [14, 2],
    ],
  ],
  [
    [9, 16, 12],
    [
      [12, 1],
      [9, 0.5],
      [12, 0.5],
      [16, 2],
    ],
  ],
  [
    [5, 12, 9],
    [
      [12, 0.5],
      [14, 0.5],
      [17, 1],
      [16, 1],
      [14, 1],
    ],
  ],
  [
    [0, 7, 4],
    [
      [16, 1.5],
      [14, 0.5],
      [12, 1],
      [7, 1],
    ],
  ],
  [
    [5, 12, 9],
    [
      [9, 1],
      [12, 1],
      [17, 1.5],
      [16, 0.5],
    ],
  ],
  [
    [7, 14, 11],
    [
      [14, 1],
      [11, 0.5],
      [14, 0.5],
      [19, 2],
    ],
  ],
  [
    [0, 7, 4],
    [
      [12, 0.5],
      [16, 0.5],
      [19, 1],
      [24, 2],
    ],
  ],
];
const SONGS = [
  [60, [0, 1, 6, 7]],
  [62, [0, 1, 2, 3, 6, 7]],
  [63, [0, 1, 2, 3, 4, 5, 6, 7]],
  [65, [0, 1, 2, 3, 4, 5, 6, 7, 2, 3, 6, 7]],
  [65, [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7]],
];
export let player = null,
  hiss = null;
export const setHiss = v => (hiss = v);
export const noise = (out, t, len, vol, freq, type = 'lowpass') => {
  if (!hiss) {
    hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const n = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    g = ac.createGain();
  n.buffer = hiss;
  f.type = type;
  f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  n.connect(f).connect(g).connect(out);
  n.start(t);
  n.stop(t + len);
};
export const tone = (out, midi, t, len, vol, type, to) => {
  const o = ac.createOscillator(),
    g = ac.createGain(),
    f = 440 * 2 ** ((midi - 69) / 12);
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0008, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.015);
  g.gain.setValueAtTime(vol, t + len * 0.55);
  g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + len + 0.02);
};
export const stopMusic = () => {
  if (player) {
    const g = player;
    player = null;
    try {
      g.gain.cancelScheduledValues(0);
      g.gain.setTargetAtTime(0, ac.currentTime, 0.06);
      setTimeout(() => g.disconnect(), 500);
    } catch {}
  }
};
export const music = lv => {
  stopMusic();
  if (S.mute) return;
  try {
    ac = ac || new (window.AudioContext || webkitAudioContext)();
    ac.resume();
    const out = (player = ac.createGain()),
      squash = ac.createDynamicsCompressor();
    out.gain.value = 0.8;
    out.connect(squash).connect(ac.destination);
    const [key, bars] = SONGS[lv - 1],
      B = 60 / 132,
      t0 = ac.currentTime + 0.1;
    bars.forEach((n, i) => {
      const [chord, notes] = TUNE[n],
        t = t0 + i * 4 * B,
        k = key + (lv === 5 && i > 7 ? 2 : 0),
        last = i === bars.length - 1;
      let at = 0;
      notes.forEach(([s, b], j) => {
        const len = b * B * (last && j === notes.length - 1 ? 2.2 : 0.95);
        tone(out, k + s, t + at * B, len, 0.13, lv > 2 ? 'sawtooth' : 'triangle');
        if (lv > 1) tone(out, k + s + 12, t + at * B, len, 0.035, 'square');
        if (lv > 3) tone(out, k + s - 12, t + at * B, len, 0.07, 'sawtooth');
        at += b;
      });
      for (let q = 0; q < 4; q += 2) tone(out, k + chord[0] - 24, t + q * B, 1.8 * B, 0.2, 'triangle');
      if (lv > 1)
        for (let q = 0; q < 4; q++) {
          tone(out, 40, t + q * B, 0.16, 0.3, 'sine', 45);
          if (q & 1) noise(out, t + q * B, 0.14, 0.13, 1800, 'highpass');
        }
      if (lv > 2) {
        chord.forEach(s => tone(out, k + s - 12, t, 3.9 * B, 0.045, 'sawtooth'));
        for (let q = 0; q < 8; q++) noise(out, t + (q * B) / 2, 0.05, 0.05, 7000, 'highpass');
        if (!(i % 4) || last) noise(out, t, 1.6, 0.13, 5000, 'highpass');
      }
      if (lv > 3)
        for (let q = 0; q < 16; q++)
          tone(out, k + chord[q % 3] + 12 * (1 + (q % 6 > 2)), t + (q * B) / 4, 0.14, 0.03, 'square');
      if (lv > 4 && i % 8 === 7)
        for (let q = 0; q < 16; q++) tone(out, 43, t + (q * B) / 4, 0.16, 0.06 + q * 0.012, 'sine', 60);
    });
    if (lv > 4) {
      const t = t0 + bars.length * 4 * B;
      [-24, -12, 0, 4, 7, 12, 16, 24].forEach(s => tone(out, key + 2 + s, t, 3.4, 0.07, 'sawtooth'));
      noise(out, t, 3, 0.2, 4000, 'highpass');
    }
  } catch {}
};
export const bang = lv => {
  if (S.mute || !player) return;
  try {
    noise(player, ac.currentTime, 0.5 + lv * 0.12, 0.05 + lv * 0.018, 260 + 60 * lv);
    if (lv > 2) noise(player, ac.currentTime + 0.18, 0.5, 0.012, 5000, 'highpass');
  } catch {}
};

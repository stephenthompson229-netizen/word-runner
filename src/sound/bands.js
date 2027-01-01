/* MUSIC FOR THE TRAINING SESSIONS: two original tunes, written one bar at a time as they are played
   Notes are semitones above the key note. The music follows the session's own clock, so it stays in time with the taps and the lights, and it stops by itself if the page is hidden. */
import { S } from '../core/save.js';
import { APPLE, ac, noise, tone } from './sound.js';
import { follow, tapeStop, viaTape } from './voices.js';
import { PARKSONGS } from './tunes.js';
import { ANTHEM, ANTHEM_CHORDS, ANTHEM_KEYS, ANTHEM_LOW } from '../challenges/olympic/race.js';

export let jam = null;
export const setJam = v => (jam = v);
export const hushBand = (fade = 0.08) => {
  if (APPLE) tapeStop();
  if (!jam) return;
  const { out, src } = jam,
    t = ac.currentTime;
  jam = null;
  try {
    if (src) src.stop(t + fade * 6 + 0.1);
    out.gain.cancelScheduledValues(t);
    out.gain.setTargetAtTime(0, t, fade);
    setTimeout(() => out.disconnect(), fade * 6000 + 200);
  } catch {}
};
export const bandOut = (soft, vol) => {
  const out = ac.createGain(),
    f = ac.createBiquadFilter(),
    q = ac.createDynamicsCompressor();
  out.gain.value = vol;
  f.type = 'lowpass';
  f.frequency.value = soft;
  out.connect(f).connect(q).connect(ac.destination);
  return out;
};
/* call this on every frame. part: which piece of music. pos: seconds since it began. len: seconds in a bar. play(out, bar, time) writes one bar. */
export const keepPlaying = (part, pos, len, soft, vol, play) => {
  if (S.mute) return hushBand(0.03);
  if (viaTape()) return follow(part, pos);
  try {
    if (!ac || ac.state !== 'running') return;
    if (!jam || jam.part !== part) {
      hushBand();
      jam = { part, out: bandOut(soft, vol), bar: pos < 0.3 ? -1 : Math.floor(pos / len) };
    }
    const n = Math.floor((pos + 0.12) / len);
    if (n > jam.bar) {
      jam.bar = n;
      play(jam.out, n, Math.max(ac.currentTime + 0.005, ac.currentTime + n * len - pos));
    }
  } catch {}
};
/* dance: eight steps to a bar, one for each footfall. The kick lands on one foot and the open hi-hat on the other. Each rep adds more, and the last one goes up a key. */
const DANCE = [
    [
      [-3, 0, 4],
      [4, 4, 2, 4, 7, 4],
    ],
    [
      [-7, -3, 0],
      [7, 7, 4, 7, 9, 7],
    ],
    [
      [0, 4, 7],
      [4, 4, 2, 0, 2, 4],
    ],
    [
      [-5, -1, 2],
      [2, 2, -1, 2, 4, 2],
    ],
  ],
  HOOK = [0, 3, 6, 8, 11, 14];
export const danceBar = (step, rep) => (out, n, t) => {
  const [chord, tune] = DANCE[n % 4],
    k = 62 + (rep === TRACK.reps - 1 ? 2 : 0),
    H = step / 2,
    full = rep > 0 || n > 3;
  for (let i = 0; i < 8; i++) {
    const at = t + i * step;
    if (i % 2 === 0) tone(out, 43, at, 0.17, 0.42, 'sine', 42);
    else {
      noise(out, at, 0.11, 0.085, 7000, 'highpass');
      tone(out, k + chord[0] - 24, at, step * 0.8, 0.17, 'sawtooth');
    }
    if (i % 4 === 2) noise(out, at, 0.15, 0.17, 1500, 'highpass');
    if (rep > 0) noise(out, at + H, 0.035, 0.035, 9000, 'highpass');
    tone(out, k + chord[0] - (i % 2 ? 12 : 24), at + H, H * 0.8, 0.1, 'square');
  }
  HOOK.forEach(h => chord.forEach(c => tone(out, k + c, t + h * H, H * 1.5, 0.05, 'sawtooth')));
  if (full)
    HOOK.forEach((h, i) => {
      tone(out, k + 12 + tune[i], t + h * H, H * 1.9, 0.085, 'square');
      tone(out, k + 12.09 + tune[i], t + h * H, H * 1.9, 0.05, 'sawtooth');
    });
  if (rep > 1)
    for (let i = 0; i < 16; i++)
      tone(out, k + 12 + chord[i % 3] + (i % 6 > 2 ? 12 : 0), t + i * H, H * 0.7, 0.028, 'square');
  if (n % 4 === 3)
    for (let i = 0; i < 4; i++) noise(out, t + (14 + i / 2) * H, 0.07, 0.07 + i * 0.025, 1500, 'highpass');
  if (n % 4 === 0) noise(out, t, 1.1, 0.1, 5000, 'highpass');
};
/* the recovery: the drums drop out and the chords float, with a soft hat to keep the pulse */
export const floatBar = (step, rep) => (out, n, t) => {
  const [chord] = DANCE[n % 4],
    k = 62 + (rep === TRACK.reps - 1 ? 2 : 0);
  chord.forEach(c => {
    tone(out, k + c, t, step * 7.8, 0.055, 'triangle');
    tone(out, k + c + 12, t + 0.02, step * 7.6, 0.02, 'sawtooth');
  });
  tone(out, k + chord[0] - 24, t, step * 7.6, 0.15, 'sine');
  for (let i = 1; i < 8; i += 2) noise(out, t + i * step, 0.05, 0.025, 8000, 'highpass');
  [0, 2, 4].forEach(i => tone(out, k + 12 + chord[i / 2], t + i * step, step * 1.8, 0.05, 'sine'));
};
/* the build before each rep: faster and faster snares under a rising note */
export const buildBar = secs => (out, n, t) => {
  tone(out, 50, t, secs, 0.07, 'sawtooth', 587);
  let at = 0,
    gap = secs / 5;
  while (at < secs - 0.03) {
    noise(out, t + at, 0.07, 0.05 + (0.08 * at) / secs, 1500, 'highpass');
    at += gap;
    gap = Math.max(0.07, gap * 0.8);
  }
};
/* chilled pop: a bar is one green light long, with eight soft plucks in it. [chord, bass note, tune as [pluck, note, length]] */
const POP = {
  a: [
    [
      [0, 4, 7, 11],
      0,
      [
        [0, 7, 2],
        [2, 9, 1],
        [3, 7, 3],
        [6, 4, 2],
      ],
    ],
    [
      [-1, 2, 7],
      -1,
      [
        [0, 2, 3],
        [4, 4, 1],
        [5, 2, 3],
      ],
    ],
    [
      [-3, 0, 4, 7],
      -3,
      [
        [0, 4, 2],
        [2, 7, 1],
        [3, 4, 3],
        [6, 0, 2],
      ],
    ],
    [
      [-7, -3, 0, 4],
      -7,
      [
        [0, -3, 3],
        [4, 0, 3],
      ],
    ],
    [
      [0, 4, 7, 11],
      0,
      [
        [0, 7, 2],
        [2, 9, 1],
        [3, 12, 3],
        [6, 9, 2],
      ],
    ],
    [
      [-1, 2, 7],
      -1,
      [
        [0, 7, 3],
        [4, 4, 1],
        [5, 2, 3],
      ],
    ],
    [
      [-3, 0, 4, 7],
      -3,
      [
        [0, 4, 3],
        [3, 2, 1],
        [4, 0, 4],
      ],
    ],
    [[-7, -3, 0, 4], -7, [[0, 0, 6]]],
  ],
  b: [
    [
      [-7, -3, 0, 4],
      -7,
      [
        [0, 9, 3],
        [3, 9, 1],
        [4, 12, 3],
      ],
    ],
    [
      [-5, -1, 2],
      -5,
      [
        [0, 11, 2],
        [2, 7, 2],
        [4, 7, 3],
      ],
    ],
    [
      [-8, -5, -1, 2],
      -8,
      [
        [0, 7, 3],
        [4, 4, 3],
      ],
    ],
    [
      [-3, 0, 4, 7],
      -3,
      [
        [0, 4, 2],
        [2, 7, 1],
        [3, 9, 4],
      ],
    ],
    [
      [-7, -3, 0, 4],
      -7,
      [
        [0, 9, 3],
        [4, 5, 3],
      ],
    ],
    [
      [-5, -1, 2],
      -5,
      [
        [0, 7, 2],
        [2, 4, 1],
        [3, 2, 4],
      ],
    ],
    [
      [0, 4, 7],
      0,
      [
        [0, 4, 3],
        [4, 2, 1],
        [5, 0, 3],
      ],
    ],
    [[0, 4, 7, 11], 0, []],
  ],
};
export const popBar = (out, n, t) => {
  const m = n % 28,
    part = m < 8 ? 0 : m < 16 ? 1 : m < 20 ? 2 : 3,
    [chord, low, tune] = POP[part === 1 ? 'b' : 'a'][n % 8],
    k = 60,
    E = LONG.beat / 8,
    drums = n > 3 && part !== 2,
    sing = n > 3 && part !== 2;
  chord.forEach(c => tone(out, k + c, t, LONG.beat * 0.97, 0.042, 'triangle'));
  [0, 1, 2, 1, 3, 2, 1, 2].forEach((c, i) =>
    tone(out, k + 12 + chord[c % chord.length], t + i * E, E * 1.7, i ? 0.045 : 0.07, 'triangle'),
  );
  tone(out, k + low - 12, t, E * 2.8, 0.2, 'sine');
  tone(out, k + low - 12, t + 3 * E, E * 0.9, 0.13, 'sine');
  tone(out, k + low - 12, t + 5 * E, E * 2.6, 0.17, 'sine');
  if (drums) {
    [0, 5].forEach(i => tone(out, 41, t + i * E, 0.18, 0.3, 'sine', 44));
    noise(out, t + 4 * E, 0.13, 0.07, 1700, 'highpass');
  }
  if (n > 1) for (let i = 0; i < 8; i++) noise(out, t + i * E, 0.05, i % 2 ? 0.016 : 0.028, 6000, 'highpass');
  if (sing)
    tune.forEach(([i, c, l]) => {
      tone(out, k + 12 + c, t + i * E, l * E * 0.96, 0.11, 'sine');
      tone(out, k + 12 + c, t + i * E, l * E * 0.9, 0.03, 'triangle');
      if (part === 3) tone(out, k + c, t + i * E, l * E * 0.9, 0.035, 'sine');
    });
};
/* the threshold run: steady, driving electronic pop. One bar to get ready, then 8 bars for each rep and 2 for each rest. Later reps add more. */
const DRIVE = [
  [
    [-3, 0, 4],
    [
      [0, 4, 3],
      [3, 7, 3],
      [6, 9, 2],
    ],
  ],
  [
    [-8, -5, -1],
    [
      [0, 7, 3],
      [3, 4, 5],
    ],
  ],
  [
    [-7, -3, 0],
    [
      [0, 5, 3],
      [3, 9, 3],
      [6, 12, 2],
    ],
  ],
  [
    [-5, -1, 2],
    [
      [0, 11, 3],
      [3, 7, 5],
    ],
  ],
  [
    [-3, 0, 4],
    [
      [0, 12, 3],
      [3, 9, 3],
      [6, 7, 2],
    ],
  ],
  [
    [-8, -5, -1],
    [
      [0, 11, 3],
      [3, 7, 3],
      [6, 4, 2],
    ],
  ],
  [
    [-7, -3, 0],
    [
      [0, 9, 3],
      [3, 7, 3],
      [6, 5, 2],
    ],
  ],
  [
    [-5, -1, 2],
    [
      [0, 7, 4],
      [4, 11, 4],
    ],
  ],
];
export const driveBar = (out, n, t) => {
  const H = THRESH.bar / 8,
    k = 63,
    at = (n - 1) % 10,
    rep = Math.floor((n - 1) / 10),
    rest = n > 0 && at > 7,
    build = () => {
      for (let i = 0; i < 8; i++) noise(out, t + i * H, 0.07, 0.04 + i * 0.014, 1500, 'highpass');
    };
  if (!n) {
    build();
    tone(out, k - 27, t, H * 7.8, 0.12, 'sawtooth');
    return tone(out, 51, t, H * 7.8, 0.06, 'sawtooth', 622);
  }
  const [chord, tune] = DRIVE[rest ? at - 2 : at],
    low = k + chord[0] - 24;
  chord.forEach(c => tone(out, k + c, t, H * 7.8, rest ? 0.06 : 0.035, rest ? 'triangle' : 'sawtooth'));
  if (rest) {
    tone(out, low, t, H * 7.6, 0.15, 'sine');
    [0, 2, 4, 6].forEach((i, j) => tone(out, k + 12 + chord[j % 3], t + i * H, H * 1.8, 0.06, 'sine'));
    if (at === 9) build();
    return;
  }
  for (let i = 0; i < 8; i++) {
    const b = t + i * H;
    if (i % 2 === 0) tone(out, 43, b, 0.16, 0.4, 'sine', 42);
    else noise(out, b, 0.09, 0.07, 7000, 'highpass');
    if (i % 4 === 2) noise(out, b, 0.14, 0.15, 1500, 'highpass');
    tone(out, low + (i % 4 === 3 ? 12 : 0), b, H * 0.75, i % 2 ? 0.16 : 0.09, 'sawtooth');
    if (rep > 0) noise(out, b + H / 2, 0.03, 0.03, 9000, 'highpass');
  }
  if (rep > 0) for (let i = 0; i < 16; i++) tone(out, k + 12 + chord[i % 3], t + (i * H) / 2, H * 0.4, 0.035, 'square');
  if (rep > 0 || at > 3)
    tune.forEach(([i, c, l]) => {
      tone(out, k + c, t + i * H, l * H * 0.94, 0.085, 'square');
      tone(out, k + 0.08 + c, t + i * H, l * H * 0.94, 0.045, 'sawtooth');
      if (rep > 1) tone(out, k + 12 + c, t + i * H, l * H * 0.9, 0.03, 'triangle');
    });
  if (at === 7) for (let i = 0; i < 4; i++) noise(out, t + (6 + i / 2) * H, 0.07, 0.08 + i * 0.02, 1500, 'highpass');
  if (at === 0) noise(out, t, 1.1, 0.1, 5000, 'highpass');
};
/* plays one bar of a parkrun song. The songs are in songs.js. The second time round, a second part joins the tune. */
export const songLen = q => 480 / q.steps;
const VOICES = {
  synth: (o, m, t, l, v) => {
    tone(o, m, t, l, v * 0.8, 'square');
    tone(o, m + 0.09, t, l, v * 0.55, 'sawtooth');
  },
  steel: (o, m, t, l, v) => {
    tone(o, m, t, Math.max(l, 0.3), v * 1.5, 'sine');
    tone(o, m + 12, t, 0.2, v * 0.7, 'sine');
    tone(o, m + 24, t, 0.07, v * 0.4, 'sine');
  },
  brass: (o, m, t, l, v) => {
    tone(o, m, t, l, v * 0.8, 'sawtooth');
    tone(o, m - 0.07, t, l, v * 0.6, 'sawtooth');
    tone(o, m, t, l, v * 0.5, 'triangle');
  },
  flute: (o, m, t, l, v) => {
    tone(o, m + 12, t, l, v * 1.3, 'sine');
    tone(o, m + 24, t, l * 0.8, v * 0.25, 'sine');
    noise(o, t, 0.04, v * 0.25, 4000, 'highpass');
  },
  whistle: (o, m, t, l, v) => {
    tone(o, m + 12, t, l, v * 1.3, 'sine');
    tone(o, m + 12.05, t, l, v * 0.4, 'triangle');
  },
  banjo: (o, m, t, l, v) => {
    tone(o, m, t, 0.16, v * 0.9, 'square');
    tone(o, m + 12, t, 0.09, v * 0.7, 'triangle');
  },
  guitar: (o, m, t, l, v) => {
    tone(o, m, t, l, v * 0.8, 'sawtooth');
    tone(o, m + 0.1, t, l, v * 0.7, 'square');
  },
  pluck: (o, m, t, l, v) => {
    tone(o, m, t, 0.2, v * 1.5, 'triangle');
    tone(o, m + 12, t, 0.08, v * 0.5, 'square');
  },
  accordion: (o, m, t, l, v) => {
    tone(o, m, t, l, v * 0.6, 'square');
    tone(o, m + 0.12, t, l, v * 0.6, 'sawtooth');
    tone(o, m + 12, t, l, v * 0.3, 'square');
  },
  piano: (o, m, t, l, v) => {
    tone(o, m, t, Math.max(l, 0.25), v * 1.3, 'triangle');
    tone(o, m + 12, t, 0.22, v * 0.6, 'triangle');
    tone(o, m, t, 0.06, v * 0.5, 'square');
  },
};
/* one bar of the Olympic ceremony: two bars of fanfare, 14 of the national anthem, and then the party song */
const anthemBar = id => (out, n, t) => {
  if (n > 15) return songBar(id, true)(out, n - 16, t);
  const q = PARKSONGS[id],
    B = songLen(q) / 3,
    k = q.key,
    drum = (at, v) => {
      tone(out, 43, at, 0.3, v, 'sine', 38);
      noise(out, at, 0.16, v * 0.2, 300);
    };
  if (n < 2) {
    const f = [
      [0, 0.5, 7],
      [0.5, 0.5, 7],
      [1, 1, 12],
      [2, 1, 7],
    ];
    if (!n) f.forEach(([a, l, m]) => VOICES.brass(out, k + m, t + a * B, l * B * 0.85, 0.11));
    else {
      [0, 4, 7, 12].forEach(m => VOICES.brass(out, k + m, t, B * 1.7, 0.05));
    }
    for (let i = 0; i < 12; i++) noise(out, t + (i * B) / 4, 0.06, n ? 0.02 + i * 0.006 : 0.02, 1500, 'highpass');
    return n ? drum(t, 0.3) : undefined;
  }
  const i = n - 2,
    full = i > 5,
    last = i === 13;
  [0, 1, 2].forEach(b => {
    if (last && b) return;
    const z = ANTHEM_CHORDS[i][b],
      l = last ? B * 2.9 : B * 0.96;
    ANTHEM_KEYS[z].forEach(m => {
      tone(out, k + m, t + b * B, l, 0.035, 'triangle');
      tone(out, k + m - 12, t + b * B, l, 0.025, 'sawtooth');
    });
    tone(out, k + ANTHEM_LOW[z] - 24 + (ANTHEM_LOW[z] < -6 ? 12 : 0), t + b * B, l, 0.16, 'triangle');
  });
  ANTHEM[i].forEach(([a, l, m]) => {
    VOICES.brass(out, k + m, t + a * B, l * B * 0.94, full ? 0.1 : 0.085);
    if (full) VOICES.flute(out, k + m, t + a * B, l * B * 0.94, 0.035);
  });
  if (full || !(i % 2)) drum(t, full ? 0.26 : 0.16);
  if (i === 5 || last)
    for (let j = 4; j < 12; j++) noise(out, t + (j * B) / 4, 0.06, 0.01 + j * 0.005, 1500, 'highpass');
  if (i === 6 || last) noise(out, t, 1.4, 0.06, 5000, 'highpass');
};
export const songBar = (id, plain) =>
  PARKSONGS[id].anthem && !plain
    ? anthemBar(id)
    : (out, n, t) => {
        const song = PARKSONGS[id],
          q = song.late && n >= song.late.from ? { ...song, ...song.late } : song, // some get more exciting near the end
          b = n % 8,
          again = n > 7,
          H = 30 / q.steps,
          at = i => t + (i + (i % 2 ? q.swing || 0 : 0)) * H,
          note = d => q.key + q.scale[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7),
          root = +q.chords[b] - 1,
          triad = [0, 2, 4].map(k => note(root + k)).map(m => (m > q.key + 11 ? m - 12 : m));
        for (let i = 0; i < 16; i++) {
          if (q.kick[i] === 'x') tone(out, 43, at(i), 0.15, 0.36, 'sine', 42);
          if (q.snare[i] === 'x') noise(out, at(i), 0.12, 0.12, 1500, 'highpass');
          if (q.hat[i] === 'x') noise(out, at(i), 0.045, 0.05, 7500, 'highpass');
          if (q.comp[i] === 'x') triad.forEach(m => VOICES[q.chordal](out, m, at(i), H * 1.3, 0.034));
          const low = { 1: 0, 3: 2, 5: 4, 6: 5, 8: 7 }[q.low[i]];
          if (low !== undefined) {
            let m = note(root + low) - 24;
            if (root > 3) m -= 12;
            if (m < 33) m += 12;
            tone(out, m, at(i), H * 1.8, 0.2, 'triangle');
            tone(out, m, at(i), H * 1.4, 0.05, 'sawtooth');
          }
          const d = 'xyz1234567abcdefg'.indexOf(q.tune[b][i]);
          if (d >= 0) {
            let l = 1;
            while (q.tune[b][i + l] === '-') l++;
            VOICES[q.lead](out, note(d - 3), at(i), l * H * 0.92, 0.1);
            if (again) VOICES[q.lead](out, note(d - 1), at(i), l * H * 0.92, 0.045);
          }
        }
        if (b === 7) for (let i = 12; i < 16; i++) noise(out, at(i), 0.08, 0.06 + (i - 12) * 0.025, 1500, 'highpass');
        if (!b) noise(out, t, 1, 0.08, 5000, 'highpass');
      };

/* THE RECORDED VOICES
   They are a big download that nothing needs until a session starts, so they are fetched after the page has appeared. Until one has arrived, or if it never does, everything goes on without it. */
import { S } from '../core/save.js';
import { APPLE, loud } from './sound.js';
import { tape, wavOf } from './tape.js';
import { keptFile, makeTape } from './songs.js';
import { COUNT } from './countdown.js';

const VOICE_FILES = {
  countdown: 'voices/countdown.json?v=1',
  jake: 'voices/jake.json?v=1',
  tube: 'voices/tube.json?v=1',
};
export const voices = {}; /* the ones that have arrived: { rate, clips } */
let voiceJob = null;
export const fetchVoices = () =>
  (voiceJob =
    voiceJob ||
    Promise.all(
      Object.entries(VOICE_FILES).map(async ([k, url]) => {
        voices[k] = voices[k] || (await (await keptFile(url)).json());
      }),
    ).catch(() => {
      voiceJob = null; /* so that the next session tries again */
    }));
/* a tune waits a moment for the countdown that goes on top of it, but not for long */
export const voicesSoon = () => Promise.race([fetchVoices(), new Promise(ok => setTimeout(ok, 3000))]);
/* one clip as sound samples */
export const voiceSound = ({ clips }, k) => {
  const b = atob(clips[k]),
    n = b.length >> 1,
    x = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const v = b.charCodeAt(i * 2) | (b.charCodeAt(i * 2 + 1) << 8);
    x[i] = (v > 32767 ? v - 65536 : v) / 32768;
  }
  return x;
};
/* the countdown lines, or none if they are not here yet */
export const voiceClips = () => {
  const v = voices.countdown;
  return v ? (tape.words = tape.words || COUNT.map((_, k) => voiceSound(v, k))) : [];
};
/* mixes the voice into a track, with the countdown starting at "from" seconds. The music dips while somebody is speaking. */
export const addVoice = (all, rate, from) => {
  let top = 0;
  for (let i = 0; i < all.length; i++) top = Math.max(top, Math.abs(all[i]));
  top = top || 0.5;
  const fade = Math.round(rate * 0.15);
  voiceClips().forEach((y, k) => {
    const by = voices.countdown.rate / rate,
      x =
        by === 1
          ? y
          : Float32Array.from({ length: Math.floor(y.length / by) }, (_, i) => {
              const p = i * by,
                j = Math.floor(p);
              return y[j] + ((y[j + 1] || 0) - y[j]) * (p - j);
            }),
      at = Math.round((from + COUNT[k][0]) * rate);
    for (let i = Math.max(-fade, -at); i < x.length + fade && at + i < all.length; i++) {
      const near = i < 0 ? -i / fade : i > x.length ? (i - x.length) / fade : 0,
        v = all[at + i] * (0.3 + 0.7 * near) + (i >= 0 && i < x.length ? x[i] * top * 0.9 : 0);
      all[at + i] = Math.max(-top, Math.min(top, v));
    }
  });
  return all;
};
/* only the countdown, for when a tune is not ready in time */
export const countClip = () => {
  const url = tape.count || wavOf(addVoice(new Float32Array(22050 * 6), 22050, 0), 22050);
  if (voices.countdown) tape.count = url;
  return url;
};
export const quietClip = () => (tape.quiet = tape.quiet || wavOf(new Float32Array(22050), 22050));
/* bad: this device cannot play the tracks, so the tunes are played live instead, as on a computer */
export const viaTape = () => APPLE && !tape.bad;
export const tapePlay = () => {
  const q = tape.el.play();
  if (q && q.catch)
    q.catch(e => {
      if (e.name === 'NotSupportedError') tape.bad = true;
    });
};
/* call this from a tap. It has to start playing at once, so the countdown on its own stands in if the tune is not ready yet, and the tune joins in when it is.
   late: the session is already under way, so there is no countdown, and follow() finds the right place. */
export const tapeStart = (kind, late) => {
  if (!viaTape() || S.mute) return;
  loud();
  try {
    if (!tape.el) {
      tape.el = new Audio();
      tape.el.setAttribute('playsinline', '');
      tape.el.preload = 'auto';
      tape.el.onerror = () => {
        tape.bad = true;
      };
    }
    const el = tape.el,
      t0 = performance.now(),
      run = (tape.run = (tape.run || 0) + 1);
    const load = () => {
      const m = tape.made[kind],
        go = () => {
          el.currentTime = late ? 0 : m.begins + (performance.now() - t0 > 400 ? (performance.now() - t0) / 1000 : 0);
        };
      tape.kind = kind;
      el.loop = false;
      el.src = m.url;
      if (el.readyState) go();
      else
        el.onloadedmetadata = () => {
          el.onloadedmetadata = null;
          go();
        };
      tapePlay();
    };
    tape.want = true;
    tape.piece = '';
    tape.fixed = -9;
    if (tape.made[kind]) return load();
    tape.kind = '';
    el.loop = !!late;
    el.onloadedmetadata = null;
    el.src = late ? quietClip() : countClip();
    tapePlay();
    makeTape(kind).then(() => {
      if (tape.want && tape.run === run && tape.made[kind]) load();
    });
  } catch {}
};
export const tapeStop = () => {
  tape.want = false;
  if (tape.el && !tape.el.paused) tape.el.pause();
};
/* called on every frame of a session: keeps the track on the right piece and in time */
export const follow = (part, pos) => {
  try {
    const m = tape.made[tape.kind],
      el = tape.el,
      p = m && m.at[part];
    if (!p || !el.readyState || el.seeking) return;
    if (!tape.want || el.paused) {
      tape.want = true;
      tapePlay();
    }
    if (pos > p.len && p.again) pos = p.len - p.again + ((pos - p.len) % p.again);
    const now = performance.now() / 1000,
      err = p.t + Math.min(pos, p.len) - el.currentTime,
      fresh = tape.piece !== part;
    if (Math.abs(err) > 0.12 && (fresh || now - tape.fixed > 1.5)) {
      if (!fresh && now - tape.fixed < 4) tape.lag = Math.min(0.4, Math.max(0, tape.lag + err * 0.7));
      el.currentTime += err + tape.lag;
      tape.fixed = now;
    }
    tape.piece = part;
  } catch {}
};
export const tapeAway = () => {
  if (document.hidden) {
    tapeStop();
    if (tape.hold) tape.hold.pause();
  }
};
/* gets a tune ready while the player is reading, so that it starts on time */
export const warmUp = kind => {
  if (!S.mute) fetchVoices();
  if (viaTape() && !S.mute) setTimeout(() => makeTape(kind), 250);
};

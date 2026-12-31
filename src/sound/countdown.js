/* THE COUNTDOWN BEFORE EVERY SESSION AND RACE
   The words are recorded in voices/countdown.json, and shown in large letters. */
import { $ } from '../core/tools.js';
import { S, local } from '../core/save.js';
import { calm } from '../drawing/art.js';
import { ac, beep, wake } from './sound.js';
import { hushBand } from './bands.js';
import { tape } from './tape.js';
import { fetchVoices, tapeStart, viaTape, voiceClips, voices } from './voices.js';
import { running, session, view } from '../pages/moving.js';

export const COUNT = [
    [0, 'Runners, get ready!'],
    [1.7, 'On your marks!'],
    [3, 'Get set!'],
    [4.2, 'Go!'],
  ],
  COUNT_SECS = 4.2;
/* on iPhones and iPads the voice is already in the audio track with the music. Everywhere else it is played here. */
export let calling = [];
const speak = k => {
  if (S.mute || viaTape()) return;
  try {
    wake();
    const x = voiceClips()[k];
    if (!x) return;
    const b = ac.createBuffer(1, x.length, voices.countdown.rate),
      n = ac.createBufferSource(),
      g = ac.createGain();
    b.getChannelData(0).set(x);
    n.buffer = b;
    g.gain.value = 0.75;
    n.connect(g).connect(ac.destination);
    n.start();
    calling.push(n);
  } catch {}
};
export const hushCount = () => {
  calling.forEach(n => {
    try {
      n.stop();
    } catch {}
  });
  calling = [];
};
/* returns a function to call on every frame with the seconds since the start. show is given each new line. */
export const countIn = show => {
  let said = -1,
    shown = -1;
  hushCount();
  const f = t => {
    while (said < COUNT.length - 1 && t >= COUNT[said + 1][0]) speak(++said);
    while (shown < COUNT.length - 1 && t >= COUNT[shown + 1][0]) {
      show(COUNT[++shown][1]);
      if (shown === COUNT.length - 1) beep([880], 'square', 0.45);
    }
  };
  f(0);
  return f;
};
export const drawCount = (c, w, t) => {
  const k = COUNT.filter(x => t >= x[0]).length - 1,
    go = k === COUNT.length - 1,
    age = t - COUNT[k][0];
  if (go && age > 0.9) return;
  const size = Math.min(go ? 120 : 76, w / (go ? 3 : 7.6)) * (1 + 0.25 * Math.max(0, 1 - age * 6));
  c.save();
  c.globalAlpha = go ? Math.min(1, (0.9 - age) * 4) : 1;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.font = `800 ${size}px "Barlow Condensed","Arial Narrow",sans-serif`;
  c.lineWidth = size * 0.18;
  c.strokeStyle = '#24102f';
  c.strokeText(COUNT[k][1], w / 2, 132);
  c.fillStyle = go ? '#2bff88' : '#eaff3d';
  c.fillText(COUNT[k][1], w / 2, 132);
  c.restore();
};
/* the sound switch is on the settings page. Sound is on unless this device has turned it off. */
export const muteLabel = () => {
  $('setSound').checked = !S.mute;
};
$('setSound').onchange = () => {
  S.mute = !$('setSound').checked;
  if (S.mute) {
    hushBand(0.03);
    hushCount();
    if (tape.hold) tape.hold.pause();
  } else {
    fetchVoices();
    beep([784]);
    if (session && session.tap && !session.over)
      tapeStart(CHALLENGE[session.kind] ? 'race-' + CHALLENGE[session.kind].tune : session.kind, true);
    else if (view === 'race' && running && !running.over && !calm) tapeStart('race-' + running.tune, true);
  }
  local();
  muteLabel();
};

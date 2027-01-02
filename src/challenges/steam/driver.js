/* THE DRIVER OF THE STEAM TRAIN, who answers back, and the level crossings that the train shuts. The rules for them are in race.js. */
import { box, disc, limb } from '../../drawing/art.js';
import { OLY_TEXT } from '../olympic/race.js';

/* what the driver shouts: when the runner goes past, when the runner is getting away, when the train goes past the runner, and when the runner has to stop at the gates */
const SHOUTS = {
  pass: ['Oi! More coal!', 'Not on my railway!', 'Shovel faster, Gwyn!', 'Who was THAT?', 'Hold my tea!'],
  chase: ['I’m coming to get you!', 'You can’t hide!', 'Full speed ahead!', 'Here I come!'],
  behind: ['Toodle-pip!', 'Mind the smoke!', 'See you in Tywyn!', 'Two legs, no wheels!', 'Tickets, please!'],
  /* the passengers, when the runner is beside the carriages */
  people: [
    'Want a sandwich?',
    'My nan runs faster!',
    'Is this the slow train?',
    'Have you got a ticket?',
    'Look! A runner bean!',
    'Race you to the cake!',
    'You need more wheels!',
  ],
  gate: ['Trains go first!', 'Mind the gates!', 'Have a rest!'],
};
/* makes a driver, who goes through each list in turn and does not say the same thing twice until the end of it */
export const makeDriver = () => {
  const at = {},
    start = Math.floor(Math.random() * 5);
  let words = '',
    who = '',
    until = 0;
  return {
    shout: (kind, t) => {
      at[kind] = (at[kind] ?? start) + 1;
      words = SHOUTS[kind][at[kind] % SHOUTS[kind].length];
      who = kind;
      until = t + 2;
      return words;
    },
    now: t => (t < until ? [words, who === 'people'] : null),
  };
};
/* what the driver is shouting, in a bubble over the engine. x: who is shouting. side: 1 when the runner is on the left of the picture, and -1 on the right, so that the words stay off them. */
export const drawShout = (c, w, x, y, words, side) => {
  if (x < -60 || x > w + 60) return;
  c.font = '800 21px "Barlow Condensed","Arial Narrow",sans-serif';
  const wide = Math.min(w - 20, c.measureText(words).width + 30),
    edge = w * 0.38 + wide / 2,
    lo = side > 0 ? Math.min(edge, w - wide / 2 - 8) : wide / 2 + 8,
    hi = side > 0 ? w - wide / 2 - 8 : Math.max(w - edge, wide / 2 + 8),
    at = Math.max(lo, Math.min(hi, x));
  box(c, at - wide / 2, y - 25, wide, 34, '#fff', 14);
  const tail = Math.max(at - wide / 2 + 14, Math.min(at + wide / 2 - 14, x));
  limb(c, [tail, y + 6], [tail + (x < 0 ? -8 : x > w ? 8 : 0), y + 15], 7, '#fff');
  OLY_TEXT(c, words, at, y, 21, '#24102f', wide - 16);
};
/* a white gate with a red target, across the path when it is shut, and swung away when it is open */
export const drawGate = (c, x, y, s, shut, t) => {
  for (const d of [-30, 30]) box(c, x + (d - 4) * s, y - 46 * s, 8 * s, 48 * s, '#f4f0e6', 2);
  const wide = shut ? 30 : 7;
  for (const h of [-34, -12]) box(c, x - wide * s, y + h * s, 2 * wide * s, 7 * s, '#f4f0e6', 2);
  if (shut) {
    limb(c, [x - 28 * s, y - 8 * s], [x + 28 * s, y - 32 * s], 4 * s, '#d9d2c4');
    disc(c, x, y - 21 * s, 12 * s, '#e2321f');
    const on = Math.floor(t * 5) % 2;
    for (const d of [-30, 30]) disc(c, x + d * s, y - 52 * s, 6 * s, d > 0 === !!on ? '#ff3b26' : '#7a1424');
  }
};
/* smoke that blows across the runner. k: how thick it is, from 0 to 1 */
export const drawSmoke = (c, x, y, s, k, t) => {
  for (let i = 0; i < 16; i++) {
    const z = (t * 0.5 + i / 16) % 1,
      a = Math.min(1, z * 4) * (1 - z) * 0.95 * k;
    c.globalAlpha = a;
    disc(
      c,
      x + (330 - z * 560 + Math.sin(i * 2.3) * 34) * s,
      y + (Math.sin(i * 1.9) * 74 - 20) * s,
      (34 + z * 34) * s,
      ['#ffffff', '#e4e1ea', '#cfcad8'][i % 3],
    );
  }
  c.globalAlpha = 1;
};
/* the pull of the air beside the carriages */
export const drawSlip = (c, x, y, s, t) => {
  for (let i = 0; i < 7; i++) {
    const z = (t * 2.2 + i * 0.37) % 1,
      yy = y - (16 + i * 17) * s;
    c.globalAlpha = Math.sin(z * Math.PI) * 0.9;
    limb(c, [x + (110 - z * 230) * s, yy], [x + (164 - z * 230) * s, yy], 3.4 * s, i % 2 ? '#bdf3ff' : '#ffffff');
  }
  c.globalAlpha = 1;
};

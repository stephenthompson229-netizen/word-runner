/* CATCH THE SCHOOL BUS, THE HARDER LEVEL: pictures of your little brother on the way, and of what he finds. The rules are in brother.js. */
import { disc, drawRunner, limb, poly } from '../../drawing/art.js';
import { drawBag } from './house.js';
import { BROTHER, bubble } from './mess.js';
import { drawJump } from './moves.js';
import { BUS_MOVE } from './race.js';

/* kind: [what he says, what you hear, what is written at the end] */
export const FIND_SAYS = {
  snail: ['A SNAIL!', 'Your brother is talking to a snail. Call him!', 'a snail called Gary'],
  stick: ['GOOD STICK!', 'Your brother has found a very good stick. Call him!', 'a very good stick'],
  pigeon: ['HELLO, BIRD!', 'Your brother is making friends with a pigeon. Call him!', 'a pigeon'],
  worm: ['A WORM!', 'Your brother has met a worm. Call him!', 'a worm called Susan'],
};
/* each one stands on 0, 0 */
const FIND = {
  snail: (c, t) => {
    const s = Math.sin(t * 2) * 2;
    limb(c, [-15, -3], [15 + s, -3], 7, '#c9a26a');
    limb(c, [14 + s, -4], [18 + s, -13], 5, '#c9a26a');
    for (const a of [-2, 4]) {
      limb(c, [18 + s, -13], [18 + s + a, -22], 2, '#c9a26a');
      disc(c, 18 + s + a, -23, 2.2, '#17131f');
    }
    disc(c, -3, -13, 12, '#a3563f');
    disc(c, -3, -13, 7.5, '#d98b5a');
    disc(c, -3, -13, 3.4, '#a3563f');
  },
  stick: c => {
    limb(c, [-26, -3], [26, -7], 6, '#7a4b2a');
    limb(c, [4, -5], [14, -18], 4, '#7a4b2a');
    limb(c, [-10, -4], [-17, -13], 4, '#7a4b2a');
    disc(c, 15, -19, 4, '#3fa355', 2.6);
  },
  pigeon: (c, t) => {
    const s = Math.max(0, Math.sin(t * 6)) * 5;
    for (const a of [-3, 4]) limb(c, [a, -9], [a, 0], 2.4, '#e0668a');
    poly(
      c,
      [
        [-10, -18],
        [-27, -12],
        [-10, -9],
      ],
      '#5d6577',
    );
    disc(c, 0, -16, 14, '#8d93a3', 9.5);
    limb(c, [9, -20], [12 + s, -30], 9, '#5aa98a');
    disc(c, 13 + s, -33, 6.5, '#7d8499');
    limb(c, [18 + s, -32], [23 + s, -31], 3, '#ffb01f');
    disc(c, 15 + s, -34, 1.8, '#17131f');
  },
  worm: (c, t) => {
    const at = i => [-18 + i * 7, -4 - Math.max(0, Math.sin(t * 5 + i * 1.1)) * 9];
    for (let i = 0; i < 5; i++) limb(c, at(i), at(i + 1), 7, '#e58a92');
    const [x, y] = at(5);
    disc(c, x + 1, y - 2, 1.7, '#17131f');
  },
};
/* him, with everything that he has found so far: animals ride on his head, and the stick is in his hand. He puts on a cape, because nobody stopped him. */
export const drawBrother = (c, x, y, s, t, { got = [], pose = 'run', legs = 0, jump = 0 }) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const flap = Math.sin(t * 9) * 6,
    up = jump ? 4 * jump * (1 - jump) * 56 : 0;
  c.save();
  c.translate(0, -up);
  poly(
    c,
    [
      [-5, -66],
      [6, -66],
      [-20, -20 + flap * 0.5],
      [-40, -30 + flap],
    ],
    '#e0313f',
  );
  c.restore();
  if (jump) drawJump(c, 0, 0, 1, BROTHER, jump, 56);
  else drawRunner(c, 0, 0, 1, legs, BROTHER, pose);
  c.translate(0, -up);
  drawBag(c, -12, -50, 0.62, 2);
  let high = -88;
  for (const k of got) {
    c.save();
    if (k === 'stick') {
      c.translate(24, -46);
      c.rotate(-1.1);
    } else {
      c.translate(0, high);
      c.scale(0.8, 0.8);
      high -= 24;
    }
    FIND[k](c, t);
    c.restore();
  }
  c.restore();
};
/* on the way to school. at: from a place on the way to a place in the picture. X: where you are in it. */
export const drawAlong = (c, w, X, e, path, at, { tm, still }) => {
  const b = e.bro,
    m = e.me,
    x = at(b.d),
    hands = m.wait > 0 && m.d - b.d < 75 && !b.stop;
  for (const o of b.finds)
    if (!o.by || b.stop === o) at(o.x) < w + 60 && drawFind(c, at(o.x) + 34, path + 4, o.kind, tm);
  /* he is small enough to run under branches, and he jumps over the rest */
  const over = e.way.find(o => BUS_MOVE[o.kind] === 0 && b.d > o.x - 40 && b.d < o.x + o.len + 40),
    jump = over && !b.stop ? (b.d - over.x + 40) / (over.len + 80) : 0,
    halt = still || hands || b.stop || b.v < 0.15;
  if (x > -60)
    drawBrother(c, x, path, 0.96, tm, {
      got: b.got,
      jump,
      pose: halt ? 'rest' : 'run',
      legs: (b.d / 205) * 13,
    });
  if (hands) limb(c, [x + 14, path - 46], [X - 12, path - 62], 7, BROTHER.skin);
  if (!b.stop) return;
  /* when he is out of the picture, his words still show where he is */
  const q = Math.max(84, Math.min(w - 90, x + 10));
  bubble(c, q, 214, (x < 4 ? '← ' : '') + FIND_SAYS[b.stop.kind][0], 156);
};
const drawFind = (c, x, y, kind, t) => {
  c.save();
  c.translate(x, y);
  FIND[kind](c, t);
  c.restore();
};

/* CATCH THE SCHOOL BUS: what can go wrong in the morning, what there is to eat, and the way through the park. Which one it is, and how it is put right, is MESSES in race.js. */
import { TAU, along, box, disc, drawRunner, limb, poly, rnd, star, tree } from '../../drawing/art.js';
import { OLY_TEXT } from '../olympic/race.js';
import { MESSES } from './race.js';

export const BROTHER = {
  vest: { id: 'bub', c: '#1fa95f', d: '#ffcf33', style: 'band', long: true },
  shorts: { id: 'buc', c: '#3f7fd0', d: '#ffffff', style: 'plain' },
  tier: 0,
  shoe: '#ffffff',
  fit: 0,
  g: 'm',
  age: 'child',
  h: 'short',
  style: 'curly',
  hair: '#5a3420',
  skin: '#e8b48c',
  skinD: '#c98f68',
};
/* id: [the room, what is said, the words when it is put right] */
export const MESS_SAYS = {
  loo: [
    'hall',
    'Your brother has locked himself in the bathroom! Knock: left, right!',
    'At last! What was he doing in there?',
  ],
  cat: ['bedroom', 'The cat is asleep on your blazer! Tickle it: left, right!', 'Miaow! It will not forget this.'],
  sock: ['bedroom', 'One of your socks has gone! Which one matches?', 'A matching pair. A miracle!'],
  tie: ['bedroom', 'Where does a school tie go?', 'Very smart!'],
  toast: ['kitchen', 'The toast is burnt to a cinder! What will you eat?', 'Good choice. The dog looks sad.'],
  zip: ['hall', 'Your bag will not shut! Squash it: left, right!', 'Zip! Do not open it near anybody.'],
  bags: ['hall', 'Everybody has left a bag here. Which one is yours?', 'That is the one!'],
  dog: ['hall', 'The dog has your shoe! Pull: left, right!', 'Got it! It is a bit wet.'],
};

/* things to choose from, like the ones in BUS_ART in house.js */
const tie = (c, x, y, r = 0) => {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    poly(
      c,
      [
        [-5, 0],
        [5, 0],
        [4, 7],
        [7, 26],
        [0, 33],
        [-7, 26],
        [-4, 7],
      ],
      BUS_PRIZE.vest.c,
    );
    [10, 17, 24].forEach(a => limb(c, [-5, a + 3], [5, a - 2], 2, BUS_PRIZE.vest.d));
    c.restore();
  },
  face = (c, y) => {
    disc(c, 0, y, 18, '#e8b48c');
    disc(c, 0, y - 10, 18, '#5a3420', 10);
    disc(c, -6, y + 1, 2, '#17131f');
    disc(c, 6, y + 1, 2, '#17131f');
    c.beginPath();
    c.arc(0, y + 5, 6, 0.2, 2.9);
    c.lineWidth = 2;
    c.strokeStyle = '#7c0f19';
    c.stroke();
  },
  person = (c, y) => {
    box(c, -24, y + 18, 48, 34, '#ffffff', 10);
    face(c, y);
  },
  sock = (c, f, extra) => {
    limb(c, [-5, -28], [-5, 14], 21, f);
    limb(c, [-5, 16], [11, 22], 21, f);
    extra();
  },
  bag = (c, f, edge) => {
    c.beginPath();
    c.arc(0, -24, 11, Math.PI, TAU);
    c.lineWidth = 5;
    c.strokeStyle = edge;
    c.stroke();
    box(c, -27, -24, 54, 54, f, 14);
    box(c, -19, 2, 38, 23, edge, 7);
  };
export const drawToast = (c, x, y, s, what, burnt) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  if (what === 'banana') {
    c.beginPath();
    c.arc(0, -16, 28, 0.35, 2.6);
    c.lineWidth = 15;
    c.lineCap = 'round';
    c.strokeStyle = '#ffd23d';
    c.stroke();
    disc(c, 27, -5, 4, '#5a3a1a');
    disc(c, -25, -1, 4, '#5a3a1a');
  } else {
    box(c, -25, -24, 50, 50, burnt ? '#17131f' : '#a9662c', 13);
    box(c, -19, -18, 38, 38, burnt ? '#3a3138' : '#eebd72', 9);
    if (!burnt) disc(c, 2, 1, 11, '#ffe98a', 8);
  }
  c.restore();
};
export const MESS_ART = {
  tieNeck: c => (person(c, -18), tie(c, 0, 4)),
  tieHead: c => {
    person(c, -6);
    limb(c, [-17, -17], [17, -17], 8, BUS_PRIZE.vest.c);
    [-10, 0, 10].forEach(x => limb(c, [x - 2, -14], [x + 2, -20], 2, BUS_PRIZE.vest.d));
    tie(c, 18, -18, -0.5);
  },
  tieKnee: c => {
    limb(c, [-6, -36], [4, -2], 22, '#7d8088');
    limb(c, [4, 2], [0, 28], 15, '#e8b48c');
    limb(c, [-2, 33], [14, 33], 12, '#17131f');
    limb(c, [-7, 0], [15, -1], 7, BUS_PRIZE.vest.c);
    tie(c, 15, -2, -0.7);
  },
  sockGrey: c => sock(c, '#7d8088', () => [-25, -16].forEach(y => limb(c, [-14, y], [4, y], 4, '#f9c900'))),
  sockSpot: c =>
    sock(c, '#ff6fae', () =>
      [
        [-9, -24],
        [0, -12],
        [-8, 0],
        [0, 12],
        [10, 22],
      ].forEach(([x, y]) => disc(c, x, y, 4, '#fff')),
    ),
  sockHole: c =>
    sock(c, '#8a6a4a', () => {
      disc(c, 15, 20, 8, '#e8b48c');
      disc(c, 18, 18, 3, '#f6d3b8');
      disc(c, -6, -8, 6, '#fff');
    }),
  banana: c => drawToast(c, 0, 4, 1.15, 'banana'),
  cinder: c => {
    drawToast(c, 0, 8, 1, 'toast', true);
    [-12, 0, 12].forEach((x, i) => limb(c, [x, -22], [x + (i % 2 ? 6 : -6), -38], 4, '#b9b2c2'));
  },
  dogFood: c => {
    poly(
      c,
      [
        [-28, 0],
        [28, 0],
        [34, 30],
        [-34, 30],
      ],
      '#e0313f',
    );
    for (let i = 0; i < 9; i++) disc(c, -22 + i * 5.5, -2 - (i % 3) * 5, 6, i % 2 ? '#8a5a34' : '#6b4226');
    OLY_TEXT(c, 'DOG', 0, 24, 21, '#fff', 50);
  },
  bagMine: c => (bag(c, '#1f2d54', '#2c3f6e'), star(c, 0, -10, 8, '#eeaa1c')),
  bagDino: c => {
    bag(c, '#6cc24a', '#3f8f2b');
    [-18, -6, 6, 18].forEach(x =>
      poly(
        c,
        [
          [x - 7, -22],
          [x + 7, -22],
          [x, -36],
        ],
        '#ff8a1f',
      ),
    );
    [-9, 9].forEach(x => (disc(c, x, -10, 7, '#fff'), disc(c, x + 1, -9, 3, '#17131f')));
  },
  bagShop: c => {
    for (const x of [-12, 12]) limb(c, [x, -30], [x, -10], 5, '#5f97c8');
    poly(
      c,
      [
        [-25, -16],
        [25, -16],
        [29, 32],
        [-29, 32],
      ],
      '#9fd0ff',
    );
    limb(c, [14, -12], [24, -34], 9, '#3fa355');
    box(c, -25, 0, 50, 16, '#1f8a4c');
    OLY_TEXT(c, 'SHOP', 0, 14, 16, '#fff', 44);
  },
};

export const bubble = (c, x, y, words, wide) => {
  box(c, x - wide / 2, y - 26, wide, 40, '#fff', 16);
  poly(
    c,
    [
      [x + 8, y + 10],
      [x + 30, y + 10],
      [x + 30, y + 28],
    ],
    '#fff',
  );
  OLY_TEXT(c, words, x, y + 3, 25, '#24102f', wide - 14);
};
/* the ones that are put right with left and right. k: how much is done, from 0 to 1. side: where the hand is, from -1 to 1. */
const SCENE = {
  cat: (c, m, k, t, side, ok) => {
    box(c, m - 105, 222, 210, 26, '#8a5a34', 8);
    poly(
      c,
      [
        [m - 84, 222],
        [m - 60, 186],
        [m + 66, 186],
        [m + 88, 222],
      ],
      BUS_PRIZE.vest.c,
    );
    limb(c, [m - 30, 187], [m + 4, 221], 3, '#34436c');
    const y = ok ? 128 : 176,
      up = ok ? 1 : 0;
    for (const a of ok ? [-34, -14, 18, 36] : []) limb(c, [m + a, y + 12], [m + a * 1.3, y + 38], 9, '#ef8f35');
    limb(c, [m + 46, y + 4], [m + 74, y - 18 * k - 30 * up], 11, '#ef8f35');
    disc(c, m, y, 54, '#ef8f35', up ? 24 : 27);
    [-20, 0, 20].forEach(a => limb(c, [m + a, y - 23], [m + a + 4, y - 7], 5, '#c9661a'));
    disc(c, m - 50, y - 12, 25, '#ef8f35', 22);
    [-66, -40].forEach(a =>
      poly(
        c,
        [
          [m + a - 9, y - 26],
          [m + a + 9, y - 28],
          [m + a, y - 46],
        ],
        '#ef8f35',
      ),
    );
    for (const a of [-60, -42]) {
      if (ok) disc(c, m + a, y - 14, 5, '#eaff3d');
      if (ok) disc(c, m + a, y - 14, 2.4, '#17131f');
      else limb(c, [m + a - 5, y - 13], [m + a + 4, y - 13], k > 0.5 ? 4 : 2.4, '#5a3210');
    }
    disc(c, m - 52, y - 4, 3, '#ff6f8f');
    if (ok) return bubble(c, m - 20, 92, 'MIAOW!', 130);
    OLY_TEXT(c, k > 0.6 ? 'hee hee' : 'z z Z', m - 82, y - 52 - Math.sin(t * 3) * 5, 28, '#5a3aa0', 90);
    /* a feather */
    const x = m + 6 + side * 24;
    limb(c, [x, y - 20], [x + 30, y - 76], 3, '#8a5fd0');
    limb(c, [x + 8, y - 36], [x + 26, y - 68], 15, '#b996ff');
  },
  loo: (c, m, k, t, side, ok) => {
    const jump = Math.sin(t * 40) * (Math.abs(side) > 0.6 && !ok ? 2 : 0);
    box(c, m - 74, 72, 148, 268, '#fff', 6);
    box(c, m - 62, 84, 124, 256, ok ? '#bfe8ee' : '#3f7fd0', 4);
    if (ok) {
      c.save();
      c.translate(m, 334);
      drawRunner(c, 0, 0, 1.06, t * 4, BROTHER, 'win');
      c.restore();
      disc(c, m + 34, 196, 15, '#fff');
      return bubble(c, m - 96, 120, 'All yours!', 140);
    }
    box(c, m - 48 + jump, 180, 96, 130, '#2f63ab', 6);
    disc(c, m + 48, 214, 7, '#ffcf33');
    box(c, m - 36 + jump, 102, 72, 34, '#fff', 6);
    OLY_TEXT(c, 'BUSY', m + jump, 128, 26, '#d3202f', 64);
    disc(c, m + side * 30, 166, 13, '#e8b48c');
    if (Math.abs(side) > 0.6) OLY_TEXT(c, 'KNOCK', m + side * 104, 170, 30, '#ff8a1f', 90, '#24102f');
    bubble(c, m - 98, 110, k < 0.35 ? 'Go away!' : k < 0.7 ? 'Nearly…' : 'OK, OK!', 130);
  },
  zip: (c, m, k, t, side, ok) => {
    const fat = ok ? 0 : 1 - k,
      h = 92 + fat * 42,
      y = 250 - h;
    for (const [x, f, a] of fat > 0.05
      ? [
          [-38, '#e0313f', -0.3],
          [-12, '#ffcf33', 0.1],
          [14, '#8a5fd0', -0.1],
          [40, '#1fa95f', 0.35],
        ]
      : []) {
      c.save();
      c.translate(m + x, y + 8);
      c.rotate(a + Math.sin(t * 9 + x) * 0.05);
      box(c, -10, -46 * fat, 20, 60, f, 5);
      c.restore();
    }
    box(c, m - 72 - fat * 10, y, 144 + fat * 20, h, '#1f2d54', 30);
    box(c, m - 52, y + h * 0.5, 104, h * 0.4, '#2c3f6e', 12);
    star(c, m, y + h * 0.3, 14, '#eeaa1c');
    limb(c, [m - 58, y + 8], [m + 58, y + 8], 5, '#c9ced6');
    limb(c, [m - 58, y + 8], [m - 58 + 116 * (ok ? 1 : k), y + 8], 8, '#ffcf33');
    if (!ok)
      for (const s of [-1, 1])
        limb(
          c,
          [m + s * 46, y - 42 + (side * s > 0 ? 24 : 0)],
          [m + s * 46, y - 20 + (side * s > 0 ? 24 : 0)],
          19,
          '#e8b48c',
        );
  },
  dog: (c, m, k, t, side, ok) => {
    const x = m + 74 - k * 34 + side * 5,
      y = 244;
    limb(c, [x + 62, y - 34], [x + 84, y - 54 + Math.sin(t * 18) * 9], 9, '#b9773f');
    disc(c, x + 26, y - 34, 42, '#b9773f', 24);
    [0, 14, 42, 54].forEach(a => limb(c, [x + a, y - 20], [x + a + (ok ? 0 : 8), y + 6], 10, '#a3652f'));
    disc(c, x - 20, y - 50, 24, '#b9773f', 21);
    disc(c, x - 38, y - 42, 13, '#e3b27c', 11);
    disc(c, x - 50, y - 47, 5, '#17131f');
    disc(c, x - 22, y - 56, 4, '#17131f');
    disc(c, x - 4, y - 46, 10, '#7a4b2a', 19);
    /* the shoe */
    const s = ok ? m - 86 : x - 76;
    box(c, s - 30, y - 50, 56, 24, '#17131f', 10);
    box(c, s + 2, y - 64, 26, 34, '#17131f', 8);
    box(c, s - 32, y - 30, 62, 8, '#5c3a1c', 3);
    if (!ok) for (const a of [-16, 0]) disc(c, s + 24, y - 12 + a * 0.3, 3, '#9fd0ff', 5);
    bubble(c, m - 46, 112, ok ? 'Woof?' : 'Grrrr!', 110);
  },
};
export const messRoom = id => MESS_SAYS[id][0];
export const drawMess = (c, w, job, t, side) => {
  const ok = job.done >= MESSES[job.id].taps;
  SCENE[job.id](c, w / 2 + 26, Math.min(1, job.done / job.taps), t, side, ok);
  return ok;
};

/* WHICH WAY? Two signs, with a picture on each. */
const routeAt = (w, i) => {
  const wide = Math.min(250, (w - 30) / 2);
  return [w / 2 + (i ? 1 : -1) * (wide / 2 + 5), wide];
};
export const drawRoute = (c, w, chosen) => {
  for (const i of [0, 1]) {
    const [x, wide] = routeAt(w, i),
      on = chosen === i;
    limb(c, [x, 200], [x, 372], 12, '#8a5a34');
    box(c, x - wide / 2, 80, wide, 176, on ? '#d8f7c9' : '#fff', 16);
    c.save();
    c.beginPath();
    c.roundRect(x - wide / 2 + 9, 89, wide - 18, 98, 10);
    c.clip();
    box(c, x - wide / 2, 89, wide, 98, '#bfe8f7');
    if (i) {
      box(c, x - wide / 2, 150, wide, 40, '#62b455');
      [-52, 50].forEach(a => tree(c, x + a, 164, 0.5, '#3fa355', '#2f8a45'));
      poly(
        c,
        [
          [x - 10, 150],
          [x + 8, 150],
          [x + 34, 190],
          [x - 34, 190],
        ],
        '#b98a5a',
      );
      disc(c, x + 2, 178, 17, '#6b4226', 6);
    } else {
      [-58, 0, 58].forEach((a, n) => {
        box(c, x + a - 26, 122, 52, 46, ['#c9705a', '#e8c48a', '#b9c9d9'][n]);
        poly(
          c,
          [
            [x + a - 30, 124],
            [x + a, 98],
            [x + a + 30, 124],
          ],
          '#54586b',
        );
        box(c, x + a - 7, 142, 14, 26, '#1f3a6e', 2);
      });
      box(c, x - wide / 2, 166, wide, 24, '#c3c0c8');
    }
    c.restore();
    OLY_TEXT(c, i ? 'THE PARK' : 'THE STREET', x, 215, 29, '#24102f', wide - 16);
    OLY_TEXT(c, i ? 'Shorter, but muddy' : 'Longer, but clean', x, 241, 21, '#5d4a69', wide - 14);
  }
};

/* THE PARK. It goes as far as the gate, at x. After that is the street, with the bus stop. */
export const drawPark = (c, x, w, d, sky, tm) => {
  if (x <= 0) return;
  const cold = sky === 'cold',
    [a, b, path, line] = cold
      ? ['#f4f8fc', '#e0eaf4', '#dcd3c6', '#c2b6a6']
      : sky === 'rain'
        ? ['#4f8a4c', '#437a41', '#a87c50', '#8c6440']
        : ['#62b455', '#54a548', '#c89a68', '#a87c50'];
  c.save();
  c.beginPath();
  c.rect(0, 232, Math.min(w, x), 190);
  c.clip();
  box(c, 0, 232, w, 110, a);
  along(w, d * 0.3, 330, 200, (px, i) => {
    /* a pond with ducks on it */
    disc(c, px + 80, 268, 74, cold ? '#cfe6f2' : '#5aa9d6', 13);
    for (let n = 0; n < 2; n++) {
      const q = px + 52 + n * 42 + Math.sin(tm + i + n) * 6;
      disc(c, q, 263, 10, n ? '#fff' : '#8a5a34', 6);
      disc(c, q + 9, 255, 5, n ? '#fff' : '#1f8a4c');
      limb(c, [q + 13, 256], [q + 17, 256], 3, '#ff8a1f');
    }
  });
  c.restore();
  c.save();
  c.beginPath();
  c.rect(0, 0, Math.min(w, x), 420);
  c.clip();
  along(w, d * 0.55, 170, 140, (px, i) =>
    tree(c, px, 318, 1.5 + (i & 1) * 0.35, cold ? '#eef4fa' : '#3fa355', cold ? '#d3dfeb' : '#2f8a45'),
  );
  along(w, d * 0.8, 430, 160, px => {
    /* a park bench */
    for (const y of [286, 298, 312]) limb(c, [px, y], [px + 84, y], 6, '#8a5a34');
    for (const q of [8, 76]) limb(c, [px + q, 284], [px + q, 334], 5, '#3a3a4a');
  });
  box(c, 0, 326, w, 100, b);
  box(c, 0, 344, w, 62, path, 4);
  along(w, d, 46, 40, (px, i) => disc(c, px, 352 + rnd(i) * 46, 2 + rnd(i + 5) * 3, line, 2));
  along(w, d, 120, 60, (px, i) =>
    [0, 6, 12].forEach(q => limb(c, [px + q, 343], [px + q * 1.5 - 4, 331 - (i & 1) * 4], 2.4, a)),
  );
  c.restore();
  /* the gate */
  for (const q of [0, 54]) {
    box(c, x - 12 + q, 236, 20, 104, '#a3563f', 3);
    disc(c, x - 2 + q, 232, 12, '#e2dcc8');
  }
  c.beginPath();
  c.arc(x + 25, 236, 30, Math.PI, TAU);
  c.lineWidth = 6;
  c.strokeStyle = '#24304f';
  c.stroke();
};

/* more things in the way. Each one is drawn with its left end at x. */
export const PARK_WAY = {
  mud: (c, x, o, tm, path) => {
    const m = x + o.len / 2;
    disc(c, m, path + 1, o.len / 2 + 8, '#4f2f1a', 11);
    disc(c, m - 5, path - 1, o.len / 2 - 6, '#7a4b2a', 6);
    disc(c, m + 15, path + 3, 9, '#94613a', 2.6);
    for (let i = 0; i < 2; i++) {
      const k = (tm * 0.8 + i / 2) % 1;
      disc(c, m - 18 + i * 30, path - k * 3, 5 * Math.sin(k * Math.PI), '#94613a');
    }
  },
  /* somebody has kicked their football rather hard */
  ball: (c, x, o, tm) => {
    const y = 274 + Math.sin(tm * 5) * 4,
      m = x + 20;
    for (const q of [-12, 0, 12]) limb(c, [m + 28, y + q], [m + 56 - Math.abs(q), y + q], 3, 'rgba(255,255,255,.8)');
    disc(c, m, y, 21, '#17131f');
    disc(c, m, y, 19, '#ffffff');
    for (let i = 0; i < 5; i++) {
      const a = tm * -8 + (i * TAU) / 5;
      disc(c, m + Math.cos(a) * 14, y + Math.sin(a) * 14, 4.6, '#17131f');
    }
    disc(c, m, y, 5.5, '#17131f');
  },
  /* a seagull that wants your breakfast */
  gull: (c, x, o, tm) => {
    const y = 274 + Math.sin(tm * 6) * 5,
      m = x + 24,
      flap = Math.sin(tm * 15) * 22;
    limb(c, [m + 6, y - 6], [m + 32, y - 28 - flap], 12, '#aab4c4');
    disc(c, m + 6, y, 27, '#ffffff', 12);
    limb(c, [m + 30, y - 2], [m + 42, y - 6], 8, '#e9edf7');
    limb(c, [m + 4, y - 6], [m + 18, y - 34 - flap], 13, '#c9d2df');
    limb(c, [m + 18, y - 34 - flap], [m + 26, y - 44 - flap], 8, '#24304f');
    disc(c, m - 20, y - 7, 11, '#ffffff');
    poly(
      c,
      [
        [m - 28, y - 11],
        [m - 46, y - 3],
        [m - 28, y - 2],
      ],
      '#ffb01f',
    );
    poly(
      c,
      [
        [m - 27, y + 2],
        [m - 42, y + 5],
        [m - 26, y - 1],
      ],
      '#e08a00',
    );
    disc(c, m - 22, y - 10, 2.4, '#17131f');
    limb(c, [m - 28, y - 17], [m - 18, y - 14], 2.4, '#17131f');
  },
};
/* splashes on somebody's clothes. n: how many times they got dirty. */
export const drawMud = (c, n) => {
  for (let i = 0; i < Math.min(16, n * 4); i++)
    disc(
      c,
      -12 + rnd(i * 7 + 3) * 24,
      -14 - rnd(i * 5 + 1) * 88,
      2.4 + rnd(i + 2) * 3.4,
      i % 3 ? '#6b4226' : '#8a5a34',
    );
};

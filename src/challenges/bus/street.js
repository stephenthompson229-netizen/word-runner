/* CATCH THE SCHOOL BUS: the way to the bus stop, the bus, the golden pass and the school uniform. How the race works is in race.js. */
import {
  PRIZE_TRIMS,
  PRIZE_VESTS,
  TAU,
  along,
  box,
  cloud,
  disc,
  drawRunner,
  limb,
  poly,
  rnd,
  star,
  tint,
  tree,
} from '../../drawing/art.js';
import { OLY_TEXT } from '../olympic/race.js';
import { drawAlong } from './along.js';
import { badge, drawBag } from './house.js';
import { BUS_MOVE } from './race.js';
import { drawDuck, drawJump } from './moves.js';
import { PARK_WAY, drawMud, drawPark, drawToast } from './mess.js';

const PATH = 392, // where the feet go
  KERB = 330; // where the pavement begins
export const busX = w => Math.max(92, Math.min(250, w * 0.24));
const SKY = { rain: ['#6f819c', '#b9c6d6'], cold: ['#a9c4de', '#eef4fa'], sun: ['#54b4ee', '#e4f6ff'] };
const GRASS = { rain: '#4f8a4c', cold: '#f4f8fc', sun: '#62b455' };

/* a red double-decker bus, facing right. x is its middle and y is the road. t: seconds, for the wheels. go: how fast it is moving, from 0 to 1. open: how far the door is open, from 0 to 1. friend: somebody is in the doorway, 1 to wave and 2 to hold the doors. */
export const drawBus = (c, x, y, s, t, { go = 0, open = 1, faces = 1, friend = 0 } = {}) => {
  c.save();
  c.translate(x, y - (go ? Math.abs(Math.sin(t * 16)) * 1.5 : Math.sin(t * 24) * 0.6));
  c.scale(s, s);
  disc(c, 0, 2, 138, 'rgba(20,8,28,.25)', 7);
  box(c, -130, -196, 250, 184, '#d3202f', 16);
  box(c, -130, -196, 250, 15, '#f0565f', 10);
  box(c, -130, -110, 250, 12, '#f6ead2');
  box(c, -130, -46, 250, 5, '#8f0f1b');
  box(c, 100, -60, 28, 46, '#d3202f', 10);
  for (let i = 0; i < 12; i++) {
    /* five windows downstairs, and seven on the top deck */
    const up = i > 4,
      wx = up ? -122 + (i - 5) * 34 : -122 + i * 35,
      wy = up ? -174 : -92;
    box(c, wx, wy, 30, 36, '#17131f', 5);
    box(c, wx + 2, wy + 2, 26, 32, '#bfe8f7', 4);
    if (faces && i !== 8) {
      const b = Math.abs(Math.sin(t * 5 + i * 1.3)) * 3,
        y = wy + 24 - b,
        n = (i * 3) % 5;
      disc(c, wx + 15, y, 9, ['#e8b48c', '#8a5a3c', '#f6d3b8', '#5c3a28', '#c98f68'][n]);
      disc(c, wx + 15, y - 7, 9, ['#5a3420', '#17131f', '#d98b2b', '#17131f', '#7a2f10'][n], 5);
      disc(c, wx + 18, y, 1.5, '#17131f');
      c.beginPath();
      c.arc(wx + 17, y + 2, 3.4, 0.2, 2.6);
      c.lineWidth = 1.4;
      c.strokeStyle = '#7c0f19';
      c.stroke();
    }
  }
  /* the door at the front */
  box(c, 56, -98, 36, 84, '#17131f', 5);
  box(c, 60, -94, 28, 78, '#5d4a69', 3);
  box(c, 60, -30, 28, 7, '#c9c2d4');
  box(c, 60, -42, 28, 6, '#a9a2b6');
  if (friend) {
    limb(c, [73, -34], [73, -52], 15, BUS_PRIZE.vest.c);
    disc(c, 73, -68, 10, '#8a5a3c');
    disc(c, 73, -75, 10.5, '#17131f', 6);
    disc(c, 69, -68, 1.6, '#17131f');
    disc(c, 76, -68, 1.6, '#17131f');
    disc(c, 72.5, -62.5, 2.6, '#7c0f19');
  }
  const leaf = 14.5 * (1 - open);
  if (leaf > 0.5) {
    box(c, 59, -95, leaf, 78, '#bfe8f7', 3);
    box(c, 89 - leaf, -95, leaf, 78, '#bfe8f7', 3);
  }
  /* an arm that waves, or two that push the doors apart */
  if (friend === 1) limb(c, [67, -50], [56, -70 + Math.sin(t * 14) * 9], 5.5, '#8a5a3c');
  if (friend === 2) {
    limb(c, [68, -50], [60, -56], 5.5, '#8a5a3c');
    limb(c, [78, -50], [88, -56], 5.5, '#8a5a3c');
  }
  box(c, 97, -94, 20, 32, '#bfe8f7', 4);
  box(c, -98, -135, 150, 22, '#17131f', 4);
  OLY_TEXT(c, 'SCHOOL BUS', -23, -118, 20, '#ffc21a', 140);
  disc(c, 123, -34, 6, '#fff6c8');
  disc(c, -127, -42, 5, '#e0313f');
  [-82, 84].forEach(wx => {
    disc(c, wx, -12, 20, '#17131f');
    disc(c, wx, -12, 9, '#c9c2d4');
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + t * go * 14;
      disc(c, wx + Math.cos(a) * 5, -12 + Math.sin(a) * 5, 1.6, '#5d4a69');
    }
  });
  c.restore();
};

/* what is in the way. Each one is drawn with its left end at x. */
/* how far along the trunk of a tree is, from the start of its branch */
const trunkAt = o => o.len + 22;
/* it stands behind the runner, and only its branch is in front */
const drawTree = (c, x, o, sky) => {
  const cold = sky === 'cold',
    trunk = x + trunkAt(o);
  /* the tree, whose leaves are all high up */
  limb(c, [trunk + 4, KERB + 6], [trunk, 120], 30, '#4f2f1a');
  limb(c, [trunk - 3, KERB + 2], [trunk - 6, 124], 7, '#8a5a34');
  for (const a of [-12, 16]) limb(c, [trunk + 3, KERB - 8], [trunk + a * 1.5, KERB + 10], 11, '#4f2f1a');
  [
    [44, 116, 44],
    [-42, 112, 42],
    [0, 96, 54],
  ].forEach(([a, b, r], i) =>
    disc(c, trunk + a, b, r, cold ? ['#d9e6f2', '#f4f8fc'][i % 2] : ['#2f8a45', '#3fa355'][i % 2], r * 0.66),
  );
};
const WAY = {
  mud: (c, x, o, tm) => PARK_WAY.mud(c, x, o, tm, PATH),
  ball: PARK_WAY.ball,
  gull: PARK_WAY.gull,
  puddle: (c, x, o, tm, sky) => {
    const m = x + o.len / 2;
    disc(c, m, PATH + 1, o.len / 2 + 7, sky === 'cold' ? '#d9ecf7' : '#3f79b8', 10);
    disc(c, m - 4, PATH - 1, o.len / 2 - 5, sky === 'cold' ? '#f2faff' : '#8fc4ef', 6);
    if (sky === 'rain')
      for (let i = 0; i < 3; i++) {
        const k = (tm * 1.6 + i / 3) % 1;
        c.beginPath();
        c.ellipse(m - 16 + i * 16, PATH, k * 11, k * 4, 0, 0, TAU);
        c.lineWidth = 1.5;
        c.strokeStyle = `rgba(255,255,255,${1 - k})`;
        c.stroke();
      }
  },
  /* a wheelie bin that has blown over */
  bin: (c, x) => {
    poly(
      c,
      [
        [x - 4, PATH - 30],
        [x + 42, PATH - 26],
        [x + 42, PATH + 3],
        [x - 4, PATH + 4],
      ],
      '#1f8a4c',
    );
    poly(
      c,
      [
        [x - 4, PATH - 30],
        [x - 12, PATH - 34],
        [x - 12, PATH + 6],
        [x - 4, PATH + 4],
      ],
      '#146236',
    );
    [PATH - 16, PATH - 6].forEach(y => limb(c, [x + 4, y], [x + 38, y + 1], 2, '#146236'));
    disc(c, x + 42, PATH - 2, 7, '#17131f');
    disc(c, x - 20, PATH + 1, 6, '#ffcf33', 4);
    poly(
      c,
      [
        [x - 36, PATH + 4],
        [x - 28, PATH - 8],
        [x - 22, PATH + 4],
      ],
      '#f4f0e6',
    );
  },
  /* a friendly dog, who wants to play */
  dog: (c, x, o, tm) => {
    const w = Math.sin(tm * 16) * 5,
      b = Math.abs(Math.sin(tm * 8)) * 2,
      y = PATH - b;
    limb(c, [x + 2, y - 16], [x - 5, y - 27 + w], 5, '#b9773f');
    disc(c, x + 20, y - 17, 19, '#b9773f', 11);
    [6, 14, 26, 33].forEach((a, i) => limb(c, [x + a, y - 10], [x + a + (i % 2 ? 2 : -2), PATH + 2], 5, '#a3652f'));
    disc(c, x + 41, y - 27, 11, '#b9773f', 10);
    disc(c, x + 50, y - 24, 6, '#e3b27c', 5);
    disc(c, x + 55, y - 26, 2.6, '#17131f');
    disc(c, x + 43, y - 30, 1.9, '#17131f');
    disc(c, x + 35, y - 25, 5, '#7a4b2a', 9);
    limb(c, [x + 50, y - 18], [x + 51, y - 13], 4, '#ff6f8f');
    limb(c, [x + 33, y - 20], [x + 45, y - 17], 4, '#e0313f');
  },
  /* a frozen stretch of pavement */
  ice: (c, x, o, tm) => {
    const m = x + o.len / 2;
    disc(c, m, PATH + 2, o.len / 2 + 6, '#8fc4e4', 12);
    disc(c, m, PATH, o.len / 2, '#d3f1ff', 9);
    for (let i = 0; i < 4; i++) {
      const a = x + 22 + i * (o.len / 4.4);
      limb(c, [a, PATH + 3], [a + 20, PATH - 4], 2.4, '#ffffff');
    }
    const k = (tm * 0.8 + o.id * 0.3) % 1;
    star(c, x + 24 + k * (o.len - 48), PATH - 5, 7 * Math.sin(k * Math.PI), '#ffffff');
    poly(
      c,
      [
        [x - 28, PATH + 4],
        [x - 10, PATH - 34],
        [x + 8, PATH + 4],
      ],
      '#ffcf33',
    );
    OLY_TEXT(c, '!', x - 10, PATH - 2, 26, '#24102f', 20);
  },
  /* one long, thick, bare branch across the path, at the height of a head. Its tree is drawTree. Somebody has tied tape on it. A longer one swings about in the wind. */
  branch: (c, x, o, tm, sky) => {
    const more = o.len - 44,
      cold = sky === 'cold',
      sway = Math.sin(tm * (more ? 5 : 2) + o.id) * (more ? 6 : 2),
      trunk = x + trunkAt(o),
      tip = x - 34,
      y = PATH - 98;
    /* the branch gets thinner towards its end */
    const at = k => [trunk + (tip - trunk) * k, y - 20 * (1 - k) ** 2 + sway * k];
    for (let i = 0; i < 10; i++) limb(c, at(i / 10), at((i + 1) / 10), 27 - i * 1.1, '#3d2413');
    for (let i = 0; i < 10; i++) limb(c, at(i / 10), at((i + 1) / 10), 21 - i * 1.1, '#7a4b2a');
    for (let i = 1; i < 9; i++)
      limb(c, [at(i / 10)[0], at(i / 10)[1] - 5], [at(i / 10 + 0.07)[0], at(i / 10 + 0.07)[1] - 5], 3, '#b07a4a');
    if (cold) for (let i = 1; i < 10; i++) disc(c, at(i / 10)[0], at(i / 10)[1] - 11, 9, '#f4f8fc', 4);
    /* a few twigs and leaves, which do not hide it */
    for (const [k, a, b] of [
      [0.97, -16, -17],
      [0.8, -14, -24],
      [0.99, -20, 4],
    ]) {
      const [p, q] = at(k);
      limb(c, [p, q], [p + a, q + b], 5, '#7a4b2a');
      disc(c, p + a - 4, q + b - 2, 8, cold ? '#d9e6f2' : '#3fa355', 5);
      disc(c, p + a + 5, q + b - 6, 7, cold ? '#f4f8fc' : '#2f8a45', 5);
    }
    /* red and white tape */
    for (const k of more ? [0.3, 0.55, 0.8] : [0.45, 0.75]) {
      const [p, q] = at(k);
      for (let i = 0; i < 4; i++) box(c, p - 10 + i * 6, q - 13, 6, 25, i % 2 ? '#ffffff' : '#e0313f');
      limb(c, [p + 2, q + 11], [p + 2 + Math.sin(tm * 8 + k * 9) * 4, q + 25], 5, '#e0313f');
    }
  },
  /* two window cleaners are carrying a ladder */
  ladder: (c, x) => {
    const y = PATH - 102;
    for (const [dx, f] of [
      [-58, '#2f8dff'],
      [98, '#ff8a1f'],
    ]) {
      limb(c, [x + dx, PATH - 30], [x + dx - 5, PATH - 2], 8, '#24304f');
      limb(c, [x + dx, PATH - 30], [x + dx + 6, PATH - 2], 8, '#3a4a78');
      limb(c, [x + dx, PATH - 34], [x + dx, PATH - 74], 17, f);
      limb(c, [x + dx + 4, PATH - 74], [x + dx + 8, y + 6], 6, f);
      disc(c, x + dx, PATH - 91, 11, '#c98f68');
      box(c, x + dx - 12, PATH - 104, 24, 8, f, 4);
    }
    [y, y + 15].forEach(k => limb(c, [x - 78, k], [x + 118, k], 6, '#c9ced6'));
    for (let i = 0; i < 12; i++) limb(c, [x - 70 + i * 16.5, y], [x - 70 + i * 16.5, y + 15], 4, '#a3abb8');
    [20].forEach(a => box(c, x + a - 14, y + 16, 28, 12, '#e0313f', 2));
  },
};
/* a side road with a zebra crossing and a lollipop lady. o.by is set once somebody has stopped. */
/* what is up in the air, so it is drawn in front of the runner */
const HIGH = ['branch', 'ladder', 'ball', 'gull'];
/* a label over what comes next, until somebody has got past two of that sort. Only at the first level. */
const drawHints = (c, e, at) => {
  const next = e.way.find(o => !o.by && o.x + o.len > e.me.d),
    move = next && BUS_MOVE[next.kind];
  if (
    e.bro ||
    e.me.air ||
    e.me.low ||
    !next ||
    (move !== 0 && move !== 2) ||
    next.x - e.me.d > 330 ||
    next.x - e.me.d < 45
  )
    return;
  if (e.way.filter(o => o.by === 'past' && BUS_MOVE[o.kind] === move).length > 1) return;
  const x = at(next.x + next.len / 2),
    y = move ? PATH - 24 : PATH - 78;
  box(c, x - 52, y - 24, 104, 34, '#24102f', 11);
  box(c, x - 49, y - 21, 98, 28, move ? '#b4f07a' : '#a9e8f2', 9);
  OLY_TEXT(c, move ? 'DUCK ↓' : 'JUMP ↑', x, y + 3, 26, '#24102f', 90);
};
const drawRoad = (c, x, o, tm, waits) => {
  const l = o.len;
  poly(
    c,
    [
      [x + 26, KERB - 62],
      [x + l - 4, KERB - 62],
      [x + l, 420],
      [x, 420],
    ],
    '#5b5f6b',
  );
  for (let i = 0; i < 5; i++) {
    const a = x + 8 + i * ((l - 16) / 5);
    poly(
      c,
      [
        [a + 6, KERB + 24],
        [a + 20, KERB + 24],
        [a + 20, 412],
        [a + 2, 412],
      ],
      '#f4f4f8',
    );
  }
  [x - 2, x + l].forEach(a => box(c, a - 4, KERB - 4, 8, 94, '#c9ced6', 2));
  /* a car goes by while the runner looks */
  const passing = o.by ? Math.min(1, o.gone || 0) : 0;
  const k = o.by ? passing : 0.12 + Math.sin(tm * 3 + o.id) * 0.02;
  if (k < 1) {
    const s = 0.36 + k * 1.3,
      cy = KERB - 56 + k * k * 250,
      cx = x + l / 2;
    c.save();
    c.translate(cx, cy);
    c.scale(s, s);
    const f = ['#2f8dff', '#e0313f', '#8a5fd0'][o.id % 3];
    box(c, -34, -46, 68, 30, tint(f, 0.8), 12);
    box(c, -27, -42, 54, 20, '#bfe8f7', 6);
    box(c, -42, -24, 84, 26, f, 9);
    [-30, 30].forEach(a => {
      disc(c, a, -12, 6, '#fff6c8');
      box(c, a - 8, 0, 16, 10, '#17131f', 3);
    });
    box(c, -12, -8, 24, 7, '#fff', 2);
    c.restore();
  }
  /* the lollipop lady */
  const lx = x - 84,
    ly = KERB + 22,
    up = o.by ? 1 : 0;
  limb(c, [lx - 5, ly - 26], [lx - 6, ly], 7, '#24304f');
  limb(c, [lx + 5, ly - 26], [lx + 6, ly], 7, '#24304f');
  poly(
    c,
    [
      [lx - 13, ly - 66],
      [lx + 13, ly - 66],
      [lx + 18, ly - 18],
      [lx - 18, ly - 18],
    ],
    '#eaff3d',
  );
  limb(c, [lx - 15, ly - 36], [lx + 15, ly - 36], 5, '#e9edf7');
  disc(c, lx, ly - 78, 11, '#f0c4a4');
  box(c, lx - 13, ly - 92, 26, 9, '#24304f', 4);
  disc(c, lx + 4, ly - 79, 1.6, '#17131f');
  const sx = lx + 22,
    sy = ly - 104 - up * 8;
  limb(c, [sx, ly], [sx, sy], 4, '#ffcf33');
  limb(c, [lx + 9, ly - 58], [sx, ly - 50 - up * 8], 6, '#eaff3d');
  disc(c, sx, sy, 20, '#ffcf33');
  disc(c, sx, sy, 15, '#e0313f');
  OLY_TEXT(c, 'STOP', sx, sy + 5, 13, '#fff', 26);
  if (waits) {
    /* which way to look */
    const left = Math.sin(tm * 7) < 0;
    OLY_TEXT(c, left ? '← LOOK' : 'LOOK →', x - 16, 204, 36, '#fff', 200, '#17386b');
  }
};
const drawHouses = (c, d, w, sky) => {
  along(w, d * 0.5, 150, 180, (x, i) => {
    const f = ['#c9705a', '#e8c48a', '#b9c9d9', '#d99a7a', '#e2dcc8'][((i % 5) + 5) % 5],
      roof = sky === 'cold' ? '#f4f8fc' : ['#6b4a42', '#54586b'][i & 1];
    box(c, x, 160, 142, 150, f);
    poly(
      c,
      [
        [x - 8, 162],
        [x + 71, 104],
        [x + 150, 162],
      ],
      roof,
    );
    box(c, x + 104, 92, 20, 46, '#a3563f');
    for (const [a, b] of [
      [16, 180],
      [88, 180],
      [88, 242],
    ]) {
      box(c, x + a, b, 38, 40, '#fff', 3);
      box(c, x + a + 4, b + 4, 30, 32, rnd(i * 3 + a) > 0.5 ? '#ffe9a8' : '#9fc4dc');
      limb(c, [x + a + 19, b + 4], [x + a + 19, b + 36], 2.4, '#fff');
    }
    box(c, x + 18, 240, 34, 70, ['#1f3a6e', '#c8202f', '#1f8a4c', '#7a3fb0'][((i % 4) + 4) % 4], 3);
    disc(c, x + 45, 278, 3, '#ffcf33');
  });
};
/* the bus stop */
const drawStop = (c, x) => {
  limb(c, [x - 64, PATH - 8], [x - 64, 196], 6, '#8d93a3');
  box(c, x - 92, 166, 56, 44, '#e0313f', 6);
  OLY_TEXT(c, 'BUS', x - 64, 187, 21, '#fff', 50);
  OLY_TEXT(c, 'STOP', x - 64, 205, 18, '#fff', 50);
};
/* the bus goes past the runner and stops. Near the end the doors begin to close, and a friend holds them. */
const drawPassing = (c, w, at, e, tm) => {
  const { long, sprint } = BUS.run,
    k = e.bus === undefined ? 1 : e.bus,
    from = long - sprint - 430,
    x = at(from + (long - 32 - from) * (1 - (1 - k) ** 2)),
    left = BUS.leave - (e.t || 0);
  if (k < 0 || x < -260 || x > w + 260) return;
  drawBus(c, x, PATH + 4, 1.42, tm, {
    go: k < 1 ? 1 - k : 0,
    open: k < 1 ? 0 : e.held ? 0.55 + Math.sin(tm * 30) * 0.05 : Math.max(0.3, Math.min(1, left / 5)),
    friend: k < 1 ? 0 : e.held ? 2 : 1,
  });
};

/* everything outside. q: { look, legs: how far round the legs are, tm: seconds, still: nobody is running } */
export const drawStreet = (c, w, X, e, { look, legs, tm, still }) => {
  const m = e.me,
    d = m.d,
    at = x => X + x - d,
    { sky } = e,
    g = c.createLinearGradient(0, 0, 0, 250);
  g.addColorStop(0, SKY[sky][0]);
  g.addColorStop(1, SKY[sky][1]);
  c.fillStyle = g;
  c.fillRect(0, 0, w, 420);
  if (sky === 'sun') {
    disc(c, w * 0.84, 116, 44, 'rgba(255,244,190,.5)');
    disc(c, w * 0.84, 116, 30, '#ffe27a');
  }
  along(w, d * 0.08 + tm * 5, 210, 90, (x, i) => cloud(c, x, 98 + (i & 1) * 26, 0.7));
  along(w, d * 0.28, 120, 90, (x, i) =>
    tree(
      c,
      x,
      300,
      1.2 + (i & 1) * 0.3,
      sky === 'cold' ? '#e6eef6' : '#5aa35c',
      sky === 'cold' ? '#cbd9e6' : '#438a49',
    ),
  );
  drawHouses(c, d, w, sky);
  /* hedges and gates */
  box(c, 0, 300, w, 40, GRASS[sky]);
  along(w, d * 0.8, 74, 80, (x, i) => i % 4 && disc(c, x + 30, 306, 42, sky === 'cold' ? '#e3ecf4' : '#3a8547', 20));
  /* the pavement and the road */
  box(c, 0, KERB, w, 74, sky === 'cold' ? '#e6ebf2' : '#c3c0c8');
  along(w, d, 68, 60, x => limb(c, [x, KERB + 2], [x - 20, KERB + 72], 1.6, 'rgba(70,60,84,.28)'));
  box(c, 0, KERB + 70, w, 6, '#8d93a3');
  box(c, 0, KERB + 76, w, 20, '#5b5f6b');
  if (e.park) drawPark(c, at(BUS.run.long - BUS.run.sprint - 60), w, d, sky, tm);
  const stop = at(BUS.run.long);
  if (stop < w + 260 && !e.away) drawStop(c, stop + 250);
  if (!e.away) drawPassing(c, w, at, e, tm);
  for (const o of e.way) {
    const x = at(o.x);
    if (x > w + 140 || x + o.len < -160) continue;
    if (o.kind === 'road') drawRoad(c, x, o, tm, m.wait > 0 && o.x === m.kerb);
    else if (o.kind === 'branch') drawTree(c, x, o, sky);
    else if (!HIGH.includes(o.kind)) WAY[o.kind](c, x, o, tm, sky);
  }
  if (e.bro) drawAlong(c, w, X, e, PATH, at, { tm, still });
  /* the runner */
  const up = m.air > 0,
    low = m.low > 0 ? Math.min(1, m.low * 9, (BUS.run.low - m.low) * 12) : 0,
    halt = (m.wait > 0 || m.alone) && m.v < 0.3,
    slide = !up && !m.stuck && e.way.some(o => o.kind === 'ice' && !o.by && d > o.x && d < o.x + o.len);
  const look2 = { ...look, mood: m.stuck > 0 ? 'weary' : look.mood },
    carry = () => {
      if (e.dirt) drawMud(c, e.dirt);
      drawBag(c, -16, -70, 0.9, 3);
      if (e.snack) drawToast(c, 34, -92, 0.42, e.snack);
    };
  if (up) drawJump(c, X, PATH, 1.3, look2, 1 - m.air / BUS.run.air, 92, carry);
  else if (low) drawDuck(c, X, PATH, 1.3, look2, low, legs, carry);
  else {
    c.save();
    c.translate(X, PATH);
    if (m.stuck > 0) c.rotate(Math.sin(tm * 26) * 0.09);
    if (slide) c.rotate(-0.12 + Math.sin(tm * 9) * 0.07);
    drawRunner(c, 0, 0, 1.3, legs, look2, slide ? 'win' : still || halt ? 'rest' : 'run');
    carry();
    c.restore();
  }
  for (const o of e.way) {
    const x = at(o.x);
    if (x < w + 140 && x > -200 && HIGH.includes(o.kind)) WAY[o.kind](c, x, o, tm, sky);
  }
  drawHints(c, e, at);
  if (m.stuck > 0)
    for (let i = 0; i < 3; i++)
      star(c, X + Math.cos(tm * 7 + i * 2.1) * 26, PATH - 148 + Math.sin(tm * 7 + i * 2.1) * 8, 7, '#ffe27a');
  /* leaves, blown along by the wind */
  for (let i = 0; i < 9 && sky === 'sun'; i++) {
    const px = (((rnd(i) * (w + 60) - d * 0.5 - tm * 120) % (w + 60)) + w + 60) % (w + 60);
    disc(c, px - 20, 150 + rnd(i + 9) * 170 + Math.sin(tm * 3 + i) * 16, 5, ['#3fa355', '#d98b2b'][i % 2], 2.6);
  }
  for (let i = 0; i < 60 && sky !== 'sun'; i++) {
    const px = (((rnd(i) * w - d * 0.4) % w) + w) % w,
      y = (rnd(i + 70) * 420 + tm * (sky === 'rain' ? 520 : 70)) % 420;
    if (sky === 'rain') limb(c, [px, y], [px - 5, y + 15], 1.8, 'rgba(225,238,255,.7)');
    else disc(c, px + Math.sin(tm + i) * 9, y, 2.6, 'rgba(255,255,255,.95)');
  }
};
/* how far there is to go, along the top */
export const drawBusMap = (c, x, y, w, e) => {
  const L = BUS.run.long,
    k = Math.min(1, e.me.d / L);
  box(c, x, y, w, 56, '#0b2440d8', 12);
  limb(c, [x + 24, y + 36], [x + w - 42, y + 36], 8, '#ffffff40');
  limb(c, [x + 24, y + 36], [x + 24 + (w - 66) * k, y + 36], 8, '#ffcf33');
  for (const o of e.way) if (o.kind === 'road') box(c, x + 21 + ((w - 66) * o.x) / L, y + 28, 6, 16, '#fff', 2);
  disc(c, x + 24 + (w - 66) * k, y + 36, 9, '#e0313f');
  disc(c, x + 24 + (w - 66) * k, y + 36, 4, '#fff');
  drawBus(c, x + w - 28, y + 46, 0.18, 0, { faces: 0 });
};
/* the jobs at home, with a tick for each one that is done. list: [name, 0 for not yet, 1 for now, 2 for done] */
export const drawJobs = (c, x, y, w, list) => {
  box(c, x, y, w, 56, '#0b2440d8', 12);
  const wide = (w - 12) / list.length;
  list.forEach(([name, s], i) => {
    const m = x + 6 + wide * (i + 0.5);
    disc(c, m, y + 20, 11, ['#ffffff30', '#ffcf33', '#1fa95f'][s]);
    if (s > 1) {
      limb(c, [m - 5, y + 20], [m - 1, y + 25], 3.4, '#fff');
      limb(c, [m - 1, y + 25], [m + 6, y + 15], 3.4, '#fff');
    } else OLY_TEXT(c, i + 1, m, y + 26, 17, s ? '#24102f' : '#fff', 20);
    OLY_TEXT(c, name, m, y + 48, 16, s === 1 ? '#ffcf33' : '#fff', wide - 4);
  });
};
/* TOO LATE: the bus goes without you. t: seconds since it left. */
export const drawBusGone = (c, w, t, look, sky, bro) => {
  const e = {
      sky,
      bro: bro && { d: 238, v: 0, finds: [], stop: null, got: bro.got },
      away: true,
      me: { d: 300 + Math.min(t, 1) * 20, v: 0, air: 0, low: 0, stuck: 0, wait: 0 },
      way: [],
    },
    X = busX(w);
  drawStreet(c, w, X, e, { look: { ...look, mood: 'weary' }, legs: t * 3, tm: t, still: true });
  limb(c, [X + 74, PATH - 8], [X + 74, 196], 6, '#8d93a3');
  box(c, X + 46, 166, 56, 44, '#e0313f', 6);
  OLY_TEXT(c, 'BUS', X + 74, 187, 21, '#fff', 50);
  OLY_TEXT(c, 'STOP', X + 74, 205, 18, '#fff', 50);
  const x = X + 170 + t * t * 190;
  drawBus(c, x, PATH + 4, 1.2, t, { go: 1, open: 0 });
  for (let i = 0; i < 6; i++) {
    const k = (t * 1.4 + i / 6) % 1;
    disc(c, x - 170 - k * 70, PATH - 16 - k * 30, 8 + k * 18, `rgba(150,145,160,${0.5 * (1 - k)})`);
  }
};

/* THE GOLDEN BUS PASS. x, y: the middle. r: how big. turn: for spinning, 1 is flat. */
export const drawBusPass = (c, x, y, r, turn, won) => {
  c.save();
  c.translate(x, y);
  c.scale(turn, 1);
  c.rotate(-0.08);
  const ink = won ? '#7a4b00' : '#6b6375';
  box(c, -r, -r * 0.72, r * 2, r * 1.44, won ? '#8f5f00' : '#8f8599', r * 0.16);
  box(c, -r * 0.95, -r * 0.67, r * 1.9, r * 1.34, won ? '#ffcf4a' : '#cfc6d6', r * 0.13);
  box(c, -r * 0.95, -r * 0.5, r * 1.9, r * 0.32, won ? '#c8202f' : '#9d93a8');
  OLY_TEXT(c, 'BUS PASS', 0, -r * 0.25, r * 0.28, '#fff', r * 1.7);
  c.save();
  c.translate(-r * 0.1, r * 0.5);
  if (!won) c.filter = 'grayscale(1)';
  drawBus(c, 0, 0, r / 310, 0, {});
  c.restore();
  star(c, r * 0.72, r * 0.1, r * 0.17, won ? '#fff6b0' : '#eae5ee');
  OLY_TEXT(c, 'GOLD', r * 0.71, r * 0.5, r * 0.2, ink, r * 0.4);
  c.restore();
};
const passes = {};
export const busBadge = won => {
  won = !!won;
  if (!passes[won]) {
    const v = document.createElement('canvas');
    v.width = v.height = 240;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    drawBusPass(c, 120, 120, 108, 1, won);
    const u = v.toDataURL();
    if (!document.fonts.check('800 20px "Barlow Condensed"')) return `<img src="${u}" alt="">`;
    passes[won] = u;
  }
  return `<img src="${passes[won]}" alt="">`;
};
/* somebody in the uniform. i: which of the children. */
const KIDS = [
  ['f', 'pony', '#5a3420', '#e8b48c', '#c98f68'],
  ['m', 'curly', '#17131f', '#8a5a3c', '#6b4229'],
  ['f', 'bun', '#17131f', '#5c3a28', '#45291b'],
  ['m', 'short', '#d98b2b', '#f6d3b8', '#dba98a'],
  ['f', 'long', '#7a2f10', '#f0c4a4', '#cf9c7c'],
  ['m', 'fade', '#17131f', '#c98f68', '#a56f4b'],
];
export const schoolKid = i => {
  const [g, style, hair, skin, skinD] = KIDS[i % KIDS.length];
  return {
    vest: BUS_PRIZE.vest,
    shorts: BUS_PRIZE.kit.short,
    socks: BUS_PRIZE.kit.sock,
    tier: 0,
    shoe: '#17131f',
    fit: 0.1,
    g,
    age: 'child',
    h: ['mid', 'short', 'tall'][i % 3],
    style,
    hair,
    skin,
    skinD,
  };
};
let busArt = '';
export const busPic = () => {
  if (busArt) return `<img src="${busArt}" alt="">`;
  const v = document.createElement('canvas');
  v.width = 840;
  v.height = 420;
  const c = v.getContext('2d'),
    L = BUS.run.long;
  c.lineCap = c.lineJoin = 'round';
  drawStreet(
    c,
    840,
    250,
    {
      sky: 'sun',
      me: { d: L - 250, v: 1, air: BUS.run.air * 0.5, low: 0, stuck: 0, wait: 0 },
      way: [{ kind: 'puddle', x: L - 275, len: 62, id: 1 }],
    },
    { look: { ...schoolKid(0), hat: { style: 'beanie', c: '#18223f' } }, legs: 2.1, tm: 2.2 },
  );
  const u = v.toDataURL('image/jpeg', 0.86);
  if (document.fonts.check('800 20px "Barlow Condensed"')) busArt = u;
  return `<img src="${u}" alt="">`;
};
/* THE UNIFORM */
Object.assign(PRIZE_VESTS, {
  /* an open blazer over a grey jumper with striped edges, a white shirt and a striped tie. c: the blazer, d: the gold, e: the jumper */
  school: (c, v) => {
    poly(
      c,
      [
        [-3, -49],
        [18, -49],
        [17, -6],
        [12, 1],
      ],
      v.e,
    );
    poly(
      c,
      [
        [-1, -49],
        [17, -49],
        [11, -25],
      ],
      '#ffffff',
    );
    [v.d, '#ffffff', v.d].forEach((f, n) => {
      limb(c, [-1.6 - n * 1.2, -48], [11, -23.6 + n * 1.9], 1.3, f);
      limb(c, [17, -44 + n * 1.9], [11, -23.6 + n * 1.9], 1.3, f);
    });
    c.save();
    poly(
      c,
      [
        [7, -46],
        [13, -46],
        [12.4, -40],
        [13.6, -29],
        [11, -25],
        [7.4, -29],
        [8, -40],
      ],
      '#1c2f58',
    );
    c.clip();
    for (let y = -46; y < -22; y += 5.4) [0, 1.9].forEach(k => limb(c, [6, y + k + 2], [14.4, y + k - 2], 0.9, v.d));
    c.restore();
    /* the edge of the blazer, its badge and its button */
    limb(c, [-4, -48], [12, 0], 2, v.sleeve || tint(v.c, 1.7));
    badge(c, -3.4, -23, 3.8);
    disc(c, 8.6, -4, 1.4, v.sleeve || v.d);
  },
});
Object.assign(PRIZE_TRIMS, {
  school: (c, q, at, w, line) => {
    [0.1, 0.24].forEach((k, i) =>
      line(
        [
          [k, -w],
          [k, w],
        ],
        i ? q.e : q.d,
        2.2,
      ),
    );
  },
});

/* CATCH THE SCHOOL BUS: the jobs at home. Each thing that can be chosen has a picture in BUS_ART, about 80 units across with 0,0 in the middle. Its name is in BUS_WORDS in race.js. */
import { TAU, box, disc, drawRunner, limb, poly, star } from '../../drawing/art.js';
import { OLY_TEXT } from '../olympic/race.js';
import { BROTHER, MESS_ART, drawMess, drawRoute, messRoom } from './mess.js';
import { BUS_WORDS } from './race.js';

/* clothes, drawn as they look when they are laid out flat */
const top = (c, f, edge, extra) => {
  const shape = [
    [-14, -32],
    [14, -32],
    [38, -16],
    [30, 4],
    [20, -3],
    [20, 34],
    [-20, 34],
    [-20, -3],
    [-30, 4],
    [-38, -16],
  ];
  poly(c, shape, f);
  c.save();
  c.clip();
  if (extra) extra();
  c.restore();
  c.beginPath();
  shape.forEach(p => c.lineTo(...p));
  c.closePath();
  c.lineWidth = 2.5;
  c.strokeStyle = edge;
  c.stroke();
};
const legs = (c, f, edge, y, extra) => {
  const shape = [
    [-20, -34],
    [20, -34],
    [26, y],
    [5, y],
    [0, -10],
    [-5, y],
    [-26, y],
  ];
  poly(c, shape, f);
  c.save();
  c.clip();
  if (extra) extra();
  c.restore();
  c.beginPath();
  shape.forEach(p => c.lineTo(...p));
  c.closePath();
  c.lineWidth = 2.5;
  c.strokeStyle = edge;
  c.stroke();
  limb(c, [-19, -30], [19, -30], 4, edge);
};
/* two of something, side by side */
const pair = (c, f) =>
  [-18, 18].forEach(x => {
    c.save();
    c.translate(x, 0);
    f(x > 0 ? 1 : -1);
    c.restore();
  });
const moons = (c, f) =>
  [
    [-24, -14],
    [-8, -20],
    [10, -8],
    [26, -14],
    [-10, 6],
    [12, 14],
    [-12, 26],
    [8, 32],
  ].forEach(([x, y], i) =>
    i % 2 ? star(c, x, y, 5, '#ffe27a') : (disc(c, x, y, 5, '#fff'), disc(c, x + 2.5, y - 1, 4, f)),
  );
const page = (c, f = '#fff') => {
  box(c, -24, -34, 48, 68, '#c9c2d4', 4);
  box(c, -26, -36, 48, 68, f, 4);
};
const lines = (c, x, y, w, n, f = '#9aa7c4') => {
  for (let i = 0; i < n; i++) limb(c, [x, y + i * 9], [x + w - (i % 2) * 8, y + i * 9], 2.4, f);
};
/* the uniform: a navy blazer, mid grey, and gold */
const BLAZER = BUS_PRIZE.vest.c,
  GOLD = BUS_PRIZE.vest.d,
  GREY = BUS_PRIZE.kit.short.c;
/* a gold star on the chest. It is our own, and not the badge of a real school. */
export const badge = (c, x, y, r) => star(c, x, y, r, GOLD);
const coat = (c, f, edge, extra) =>
  top(c, f, edge, () => {
    limb(c, [0, -32], [0, 34], 2.5, edge);
    extra();
  });

const BUS_ART = {
  ...MESS_ART,
  blazer: c =>
    top(c, BLAZER, '#0b1122', () => {
      /* a grey jumper with gold and white round its neck, and a navy tie with thin gold stripes in pairs */
      poly(
        c,
        [
          [-14, -33],
          [14, -33],
          [0, 18],
        ],
        BUS_PRIZE.vest.e,
      );
      poly(
        c,
        [
          [-11, -33],
          [11, -33],
          [0, -7],
        ],
        '#fff',
      );
      for (const x of [-1, 1])
        [GOLD, '#fff', GOLD].forEach((f, n) => limb(c, [x * (11 + n * 1.3), -33], [0, -6 + n * 2.6], 1.5, f));
      c.save();
      poly(
        c,
        [
          [-4, -33],
          [4, -33],
          [3, -26],
          [5, -14],
          [0, -9],
          [-5, -14],
          [-3, -26],
        ],
        '#1c2f58',
      );
      c.clip();
      for (let y = -32; y < -6; y += 7) [0, 2.4].forEach(k => limb(c, [-7, y + k + 4], [7, y + k - 4], 1.3, GOLD));
      c.restore();
      limb(c, [0, 18], [0, 34], 2, '#0b1122');
      limb(c, [-15, -33], [0, 18], 2.6, '#34436c');
      limb(c, [15, -33], [0, 18], 2.6, '#34436c');
      badge(c, 13, 4, 5.4);
      disc(c, 3.6, 24, 1.8, '#4b5a86');
    }),
  pyjama: c => top(c, '#8a6fd0', '#5a3fa0', () => moons(c, '#8a6fd0')),
  cape: c => {
    poly(
      c,
      [
        [-12, -32],
        [12, -32],
        [34, 32],
        [12, 26],
        [0, 34],
        [-12, 26],
        [-34, 32],
      ],
      '#e2321f',
    );
    poly(
      c,
      [
        [-12, -32],
        [0, -32],
        [0, 34],
        [-12, 26],
        [-34, 32],
      ],
      '#b81f10',
    );
    limb(c, [-12, -32], [12, -32], 6, '#ffcf33');
    star(c, 0, 2, 14, '#ffcf33');
  },
  football: c =>
    top(c, '#ffffff', '#a02030', () => {
      [-32, -12, 8, 28].forEach(x => box(c, x, -36, 10, 74, '#e0313f'));
      OLY_TEXT(c, '9', 0, 22, 36, '#17131f', 40, '#fff');
    }),
  shorts: c =>
    legs(c, GREY, '#5b616e', 14, () => [-13, 13].forEach(x => limb(c, [x, -26], [x * 1.1, 14], 1.6, '#a9aeb9'))),
  pyjamaLegs: c => legs(c, '#8a6fd0', '#5a3fa0', 36, () => moons(c, '#8a6fd0')),
  tutu: c => {
    for (let k = 0; k < 3; k++)
      for (let i = -4; i <= 4; i++)
        disc(c, i * 9, 12 + k * 7 - Math.abs(i) * 2, 10, ['#ffc4e2', '#ff9acb', '#ffdcee'][k], 8);
    box(c, -15, -26, 30, 30, '#ff6fae', 6);
    star(c, 0, -12, 8, '#fff');
  },
  swim: c =>
    legs(c, '#23b5d8', '#0f6f8f', 12, () => {
      [-18, -2, 14].forEach((x, i) => {
        disc(c, x, -12 + i * 7, 7, '#ffcf33', 4);
        poly(
          c,
          [
            [x + 6, -12 + i * 7],
            [x + 12, -17 + i * 7],
            [x + 12, -7 + i * 7],
          ],
          '#ffcf33',
        );
      });
    }),
  socks: c =>
    pair(c, () => {
      limb(c, [-5, -30], [-5, 14], 17, GREY);
      limb(c, [-5, 16], [9, 21], 17, GREY);
      [-29, -21].forEach(y => limb(c, [-12, y], [2, y], 3.6, BUS_PRIZE.kit.sock.d));
    }),
  flippers: c =>
    pair(c, () => {
      poly(
        c,
        [
          [-7, -12],
          [7, -12],
          [17, 34],
          [6, 29],
          [0, 35],
          [-6, 29],
          [-17, 34],
        ],
        '#1fa95f',
      );
      [-7, 0, 7].forEach(x => limb(c, [x * 0.5, 0], [x * 1.3, 27], 2, '#0f6f3c'));
      disc(c, 0, -20, 10, '#0f6f3c', 13);
      disc(c, 0, -24, 6, '#17131f', 7);
    }),
  slippers: c =>
    pair(c, () => {
      disc(c, 0, 8, 15, '#ff9acb', 22);
      disc(c, 0, -10, 10, '#c9568f', 9);
      [-8, 8].forEach(x => {
        disc(c, x, 2, 4, '#ffc4e2', 11);
        disc(c, x * 0.7, 16, 2, '#17131f');
      });
      disc(c, 0, 21, 2.6, '#c9568f');
    }),
  skates: c =>
    pair(c, () => {
      limb(c, [-5, -24], [-5, 4], 17, '#ffffff');
      limb(c, [-5, 6], [9, 8], 15, '#ffffff');
      [-18, -10, -2].forEach(y => limb(c, [-9, y], [1, y + 2], 2, '#e0313f'));
      box(c, -14, 14, 30, 5, '#8d93a3', 2);
      [-8, 10].forEach(x => disc(c, x, 24, 7, '#ff8a1f'));
      [-8, 10].forEach(x => disc(c, x, 24, 2.6, '#fff'));
    }),
  kit: c => {
    poly(
      c,
      [
        [-24, -18],
        [24, -18],
        [30, 30],
        [-30, 30],
      ],
      '#1f2d54',
    );
    c.beginPath();
    c.moveTo(-20, -18);
    c.quadraticCurveTo(0, -46, 20, -18);
    c.lineWidth = 4;
    c.strokeStyle = '#f4f0e6';
    c.stroke();
    limb(c, [-24, -18], [24, -18], 6, '#0c1630');
    OLY_TEXT(c, 'PE', 0, 20, 34, '#fff', 44);
  },
  book: c => {
    poly(
      c,
      [
        [-38, -20],
        [0, -12],
        [38, -20],
        [38, 24],
        [0, 32],
        [-38, 24],
      ],
      '#c8202f',
    );
    poly(
      c,
      [
        [-34, -26],
        [0, -16],
        [0, 27],
        [-34, 18],
      ],
      '#fffdf4',
    );
    poly(
      c,
      [
        [34, -26],
        [0, -16],
        [0, 27],
        [34, 18],
      ],
      '#efe9da',
    );
    [-10, 0, 10].forEach(y => {
      limb(c, [-28, y - 5], [-6, y + 1], 2, '#a9a2b6');
      limb(c, [28, y - 5], [6, y + 1], 2, '#a9a2b6');
    });
  },
  water: c => {
    box(c, -14, -18, 28, 54, '#2f8dff', 8);
    box(c, -14, 2, 28, 16, '#ffffff', 0);
    box(c, -9, -30, 18, 13, '#17386b', 3);
    limb(c, [0, -30], [0, -38], 6, '#eaff3d');
    limb(c, [-8, -10], [-8, 28], 3, 'rgba(255,255,255,.5)');
  },
  lunch: c => {
    c.beginPath();
    c.arc(0, -16, 13, Math.PI, TAU);
    c.lineWidth = 5;
    c.strokeStyle = '#8a3f08';
    c.stroke();
    box(c, -34, -16, 68, 46, '#ff8a1f', 9);
    box(c, -34, 3, 68, 5, '#c65f08');
    box(c, -6, -1, 12, 13, '#ffcf33', 3);
    disc(c, 20, -6, 6, '#fff3d8');
  },
  recorder: c => {
    c.save();
    c.rotate(0.7);
    box(c, -6, -42, 12, 80, '#f2e3bd', 5);
    box(c, -8, -18, 16, 6, '#8a5a34', 2);
    box(c, -8, 22, 16, 6, '#8a5a34', 2);
    poly(
      c,
      [
        [-5, -42],
        [5, -42],
        [3, -52],
        [-3, -52],
      ],
      '#8a5a34',
    );
    [-6, 1, 8, 15].forEach(y => disc(c, 0, y, 2.4, '#17131f'));
    c.restore();
  },
  homework: c => {
    page(c);
    OLY_TEXT(c, '2 + 2', -2, -14, 17, '#2f55c9', 40);
    OLY_TEXT(c, '= 4', -2, 2, 17, '#2f55c9', 40);
    lines(c, -18, 12, 32, 2);
    limb(c, [4, 24], [10, 30], 4, '#1fa95f');
    limb(c, [10, 30], [24, 10], 4, '#1fa95f');
  },
  pencils: c => {
    [
      [-12, '#ffcf33', -5],
      [0, '#e0313f', 2],
      [12, '#2f8dff', 7],
    ].forEach(([x, f, a]) => {
      limb(c, [x, 0], [x + a, -24], 7, f);
      limb(c, [x + a, -25], [x + a * 1.15, -31], 4, '#f2d3a8');
    });
    box(c, -36, -4, 72, 34, '#7a3fb0', 10);
    limb(c, [-28, 4], [26, 4], 3, '#eaff3d');
    disc(c, 28, 7, 4, '#eaff3d');
  },
  apron: c => {
    limb(c, [-11, -24], [0, -40], 3, '#17386b');
    limb(c, [11, -24], [0, -40], 3, '#17386b');
    poly(
      c,
      [
        [-13, -28],
        [13, -28],
        [16, -8],
        [30, -2],
        [26, 36],
        [-26, 36],
        [-30, -2],
        [-16, -8],
      ],
      '#3f7fd0',
    );
    [
      [-12, 8, '#ffcf33', 7],
      [10, -4, '#e0313f', 6],
      [14, 20, '#1fa95f', 8],
      [-8, 26, '#ff6fae', 6],
    ].forEach(([x, y, f, r]) => {
      disc(c, x, y, r, f);
      disc(c, x + r, y + r * 0.6, r * 0.4, f);
    });
  },
  boots: c =>
    pair(c, () => {
      limb(c, [-7, -14], [-7, 2], 17, '#17131f');
      limb(c, [-6, 6], [9, 9], 15, '#17131f');
      [-6, 0, 6].forEach(x => limb(c, [x - 4, 0 + x * 0.4], [x, 8], 2.2, '#eaff3d'));
      limb(c, [-13, 17], [15, 18], 4, '#f4f0e6');
      [-10, 0, 10].forEach(x => limb(c, [x, 20], [x, 25], 4, '#c9c2d4'));
    }),
  letter: c => {
    box(c, -36, -22, 72, 48, '#fff3c9', 4);
    limb(c, [-35, -21], [0, 8], 3, '#c9a94f');
    limb(c, [35, -21], [0, 8], 3, '#c9a94f');
    box(c, 14, 6, 16, 14, '#1fa95f', 2);
    OLY_TEXT(c, 'TRIP', -14, 20, 15, '#7a4b00', 32);
  },
  ruler: c => {
    c.save();
    c.rotate(-0.6);
    box(c, -42, -9, 84, 18, '#ffcf33', 3);
    for (let i = 0; i < 11; i++) limb(c, [-36 + i * 7.2, -8], [-36 + i * 7.2, i % 5 ? -2 : 3], 1.8, '#7a4b00');
    c.restore();
  },
  teddy: c => {
    const f = '#b9773f',
      l = '#e3b27c';
    [-13, 13].forEach(x => {
      disc(c, x, -30, 7, f);
      disc(c, x, -30, 3.4, l);
      disc(c, x * 1.6, 4, 7, f, 11);
      disc(c, x * 1.1, 28, 9, f);
      disc(c, x * 1.1, 28, 4.4, l);
    });
    disc(c, 0, 10, 17, f, 20);
    disc(c, 0, 12, 10, l, 13);
    disc(c, 0, -19, 16, f);
    disc(c, 0, -14, 7, l, 5);
    [-6, 6].forEach(x => disc(c, x, -22, 2.3, '#17131f'));
    disc(c, 0, -16, 2.6, '#17131f', 2);
  },
  rain: c =>
    coat(c, '#24407e', '#0c1630', () => {
      [-14, 0, 14].forEach(y => disc(c, 5, y, 2.6, '#c9ced6'));
      poly(
        c,
        [
          [-15, -34],
          [15, -34],
          [0, -16],
        ],
        '#3a5aa0',
      );
      [
        [-22, -18],
        [-12, 2],
        [15, 8],
        [-9, 24],
        [20, -14],
      ].forEach(
        ([x, y]) => (
          disc(c, x, y, 2.6, '#9fd0ff', 3.4),
          poly(
            c,
            [
              [x - 1.8, y - 2],
              [x + 1.8, y - 2],
              [x, y - 7],
            ],
            '#9fd0ff',
          )
        ),
      );
    }),
  cold: c => {
    coat(c, '#1f2d54', '#0c1630', () => {
      for (let y = -22; y < 34; y += 12) limb(c, [-40, y], [40, y], 2, '#33477a');
      [-15, 0, 15].forEach(y => box(c, 3, y - 3, 9, 6, '#e3c892', 2));
    });
    limb(c, [-13, -31], [13, -31], 12, '#e9e2d6');
  },
  sun: c => {
    disc(c, 0, 10, 40, '#f2d38a', 13);
    disc(c, 0, 8, 40, '#ffe6a8', 12);
    c.beginPath();
    c.ellipse(0, 6, 21, 27, 0, Math.PI, TAU);
    c.fillStyle = '#ffe6a8';
    c.fill();
    c.beginPath();
    c.ellipse(0, 2, 22, 9, 0, 0, Math.PI);
    c.lineWidth = 7;
    c.strokeStyle = '#ff6fae';
    c.stroke();
  },
};
/* one thing, in the middle of x, y */
export const drawThing = (c, k, x, y, s = 1) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  BUS_ART[k](c);
  c.restore();
};

/* THE ROOMS */
const floor = (c, w, y, f, line) => {
  box(c, 0, y, w, 420 - y, f);
  box(c, 0, y, w, 7, line);
};
const ROOMS = {
  bathroom: (c, w) => {
    box(c, 0, 0, w, 420, '#bfe8ee');
    for (let x = 0; x < w; x += 42) limb(c, [x, 0], [x, 330], 1.6, '#a3d5dd');
    for (let y = 6; y < 330; y += 42) limb(c, [0, y], [w, y], 1.6, '#a3d5dd');
    floor(c, w, 330, '#7fb6c6', '#5f97a8');
  },
  bedroom: (c, w) => {
    box(c, 0, 0, w, 420, '#f6e3b8');
    for (let x = 10; x < w; x += 46) limb(c, [x, 0], [x, 330], 9, '#f1d9a3');
    floor(c, w, 330, '#c48b5a', '#9a6538');
    /* a bed that has not been made */
    const x = w - 150;
    box(c, x, 290, 190, 52, '#8a5a34', 6);
    box(c, x + 6, 268, 180, 40, '#fff', 12);
    box(c, x + 50, 262, 150, 50, '#3f7fd0', 16);
    [0, 1, 2].forEach(i => star(c, x + 78 + i * 34, 286 + (i % 2) * 10, 8, '#ffcf33'));
  },
  kitchen: (c, w) => {
    box(c, 0, 0, w, 420, '#d9ecc9');
    floor(c, w, 330, '#e9dcc4', '#b9a98a');
    for (let x = -30; x < w; x += 60) limb(c, [x, 337], [x - 50, 420], 2, '#d2c3a6');
    box(c, 0, 262, w, 20, '#8a5a34');
    for (let x = 6; x < w; x += 96) {
      box(c, x, 284, 88, 46, '#f7f3e8', 4);
      disc(c, x + 76, 306, 4, '#8a5a34');
    }
  },
  hall: (c, w) => {
    box(c, 0, 0, w, 420, '#cfd9f2');
    for (let x = 0; x < w; x += 64) {
      disc(c, x + 16, 120, 5, '#b7c5e8');
      disc(c, x + 48, 220, 5, '#b7c5e8');
    }
    floor(c, w, 330, '#a9794d', '#7c5230');
    box(c, w * 0.5 - 150, 360, 300, 40, '#c8202f', 20);
    box(c, w * 0.5 - 138, 367, 276, 26, '#e0565f', 13);
  },
};
/* what the weather is doing, in a window */
const drawWindow = (c, x, y, w, h, sky, t) => {
  box(c, x - 9, y - 9, w + 18, h + 18, '#fff', 6);
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  box(c, x, y, w, h, { rain: '#7d8ea8', cold: '#c3d5e8', sun: '#6cc5f5' }[sky]);
  if (sky === 'sun') {
    disc(c, x + w * 0.72, y + h * 0.3, h * 0.17, '#ffe27a');
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + t * 0.4;
      limb(
        c,
        [x + w * 0.72 + Math.cos(a) * h * 0.22, y + h * 0.3 + Math.sin(a) * h * 0.22],
        [x + w * 0.72 + Math.cos(a) * h * 0.3, y + h * 0.3 + Math.sin(a) * h * 0.3],
        4,
        '#ffe27a',
      );
    }
  } else disc(c, x + w * 0.4, y + 6, w * 0.34, sky === 'rain' ? '#5c6b85' : '#eef4fa', h * 0.2);
  disc(c, x + w * 0.3, y + h * 1.1, w * 0.6, sky === 'cold' ? '#fff' : '#4f9a52', h * 0.42);
  for (let i = 0; i < 34 && sky !== 'sun'; i++) {
    const px = x + ((i * 47) % w),
      fall = (i * 31 + t * (sky === 'rain' ? 330 : 46)) % (h + 20);
    if (sky === 'rain') limb(c, [px, y + fall - 14], [px - 4, y + fall], 2.4, '#dbe9ff');
    else disc(c, px + Math.sin(t * 2 + i) * 6, y + fall - 8, 3.2, '#fff');
  }
  c.restore();
  limb(c, [x + w / 2, y], [x + w / 2, y + h], 6, '#fff');
  limb(c, [x, y + h / 2], [x + w, y + h / 2], 6, '#fff');
};

/* the three cards to choose from. Each one is above its button. q: { no: the wrong ones that have been tried, last: the last choice } */
export const cardAt = (w, i) => {
  const gap = 10,
    wide = Math.min(190, (w - gap * 4) / 3);
  return [w / 2 + (i - 1) * (wide + gap), wide];
};
const TOP = 82,
  TALL = 172;
const drawCards = (c, w, job, e, t) => {
  job.of.forEach((k, i) => {
    const [x, wide] = cardAt(w, i),
      no = e.no.includes(i),
      hit = e.last && e.last[0] === i,
      good = hit && (e.last[1] || job.what === 'bag'),
      y = TOP + (good ? -6 : 0) + (hit && no && e.lock > 1.1 ? Math.sin(t * 50) * 4 : 0);
    box(c, x - wide / 2, y + 5, wide, TALL, 'rgba(36,16,47,.25)', 16);
    box(c, x - wide / 2, y, wide, TALL, good ? '#d8f7c9' : no ? '#e3dae6' : '#fff', 16);
    c.save();
    c.globalAlpha = no ? 0.35 : 1;
    drawThing(c, k, x, y + 70, Math.min(1.45, wide / 92));
    OLY_TEXT(c, BUS_WORDS[k], x, y + TALL - 14, 25, '#24102f', wide - 12);
    c.restore();
    if (no) {
      limb(c, [x - 26, y + 44], [x + 26, y + 96], 9, '#d3202f');
      limb(c, [x + 26, y + 44], [x - 26, y + 96], 9, '#d3202f');
    }
  });
};
/* the list on the fridge */
const drawList = (c, w, job, e) => {
  const many = job.of.length > 4,
    wide = Math.min(w - 24, many ? 430 : 360),
    x = (w - wide) / 2,
    rows = many ? Math.ceil(job.of.length / 2) : job.of.length,
    h = 62 + rows * 46;
  box(c, x + 5, 79, wide, h, 'rgba(36,16,47,.25)', 8);
  box(c, x, 74, wide, h, '#fffbe6', 8);
  disc(c, w / 2, 78, 9, '#e0313f');
  OLY_TEXT(c, `${job.day}: in your bag`, w / 2, 116, 31, '#c8202f', wide - 24);
  job.of.forEach((k, i) => {
    const col = many ? i % 2 : 0,
      row = many ? i >> 1 : i,
      px = x + 34 + (col * wide) / 2,
      y = 148 + row * 46;
    drawThing(c, k, px, y - 4, 0.45);
    c.textAlign = 'left';
    c.font = `800 ${many ? 23 : 29}px "Barlow Condensed","Arial Narrow",sans-serif`;
    c.fillStyle = '#24102f';
    c.fillText(BUS_WORDS[k], px + 27, y + 6, wide / (many ? 2 : 1) - 72);
  });
  /* how long it is still there */
  const k = Math.max(0, 1 - e.at / BUS.list.secs);
  box(c, x + 12, 74 + h - 12, wide - 24, 5, '#e9dfc0', 2);
  box(c, x + 12, 74 + h - 12, (wide - 24) * k, 5, '#e0313f', 2);
};
/* a big smile in the mirror, which gets cleaner with every stroke */
const drawTeeth = (c, w, job, e, t, side) => {
  const x = w / 2 + Math.min(40, w * 0.06),
    y = 172,
    k = Math.min(1, job.done / BUS.teeth.strokes);
  box(c, x - 148, y - 98, 296, 200, '#8a5a34', 22);
  box(c, x - 138, y - 88, 276, 180, '#e6f7fb', 16);
  poly(
    c,
    [
      [x - 110, y - 88],
      [x - 70, y - 88],
      [x - 120, y + 92],
      [x - 138, y + 92],
      [x - 138, y + 10],
    ],
    '#f6fdff',
  );
  disc(c, x, y, 112, '#c8404f', 62);
  disc(c, x, y, 98, '#5c1220', 48);
  c.save();
  c.beginPath();
  c.ellipse(x, y, 98, 48, 0, 0, TAU);
  c.clip();
  for (const [row, h] of [
    [y - 46, 44],
    [y + 4, 42],
  ])
    for (let i = -4; i < 4; i++) {
      box(c, x + i * 25 + 1, row, 23, h, '#fffef6', 6);
      /* the breakfast that has to come off, a bit at a time */
      const n = (i + 4) * 2 + (row > y ? 1 : 0);
      if (n / 16 >= k) disc(c, x + i * 25 + 12, row + h * 0.55, 7.5, n % 3 ? '#e2c04f' : '#9ac04a', 6);
    }
  c.restore();
  const froth = e.why === 'froth';
  for (let i = 0; i < 6 + k * 16 + (froth ? 26 : 0); i++)
    disc(
      c,
      x + Math.sin(i * 2.4 + t * 0.7) * (froth ? 132 : 92),
      y + Math.cos(i * 1.7) * (froth ? 84 : 42),
      5 + (i % 4) * (froth ? 4 : 2),
      'rgba(255,255,255,.88)',
    );
  if (k >= 1)
    [
      [-60, -34],
      [44, -20],
      [6, 30],
    ].forEach(([a, b], i) => star(c, x + a, y + b, 15 + Math.sin(t * 9 + i) * 5, '#ffe27a'));
  const bx = x + side * 52;
  limb(c, [bx + 20, y + 4], [bx + 132, y + 72], 15, '#2f8dff');
  box(c, bx - 32, y - 12, 60, 17, '#2f8dff', 7);
  for (let i = 0; i < 8; i++)
    limb(c, [bx - 27 + i * 7, y - 12], [bx - 27 + i * 7, y - 27], 5, i % 2 ? '#fff' : '#bfe8ee');
};
/* three boxes, and a little brother who will not stop moving them */
const drawBoxes = (c, w, job, e, t) => {
  const order = [0, 1, 2],
    [n, k] = e.swapping();
  job.swaps.slice(0, n).forEach(([a, b]) => ([order[a], order[b]] = [order[b], order[a]]));
  const now = job.swaps[n],
    found = e.last && e.last[1];
  order.forEach((id, slot) => {
    let [x] = cardAt(w, slot),
      y = 232;
    const [, wide] = cardAt(w, slot),
      z = Math.min(1, wide / 120);
    if (now && k && now.includes(slot)) {
      const to = now[0] === slot ? now[1] : now[0],
        u = k * k * (3 - 2 * k);
      x += (cardAt(w, to)[0] - x) * u;
      y += Math.sin(u * Math.PI) * (slot < to ? 30 : -30);
    }
    const has = id === job.at,
      open = (has && (e.at < BUS.hide.show || found)) || e.no.includes(slot);
    if (has && open) drawShoe(c, x, y - 78 - (found ? Math.abs(Math.sin(t * 8)) * 12 : 0), 0.62, 1);
    box(c, x - 46 * z, y - 52, 92 * z, 62, ['#ff8a1f', '#2f8dff', '#1fa95f'][id], 6);
    box(c, x - 46 * z, y - 52, 92 * z, 12, 'rgba(0,0,0,.18)', 4);
    OLY_TEXT(c, ['TOYS', 'BRICKS', 'HATS'][id], x, y - 8, 24, '#fff', 80 * z);
    if (!open) box(c, x - 51 * z, y - 64, 102 * z, 16, ['#c65f08', '#17386b', '#0f6f3c'][id], 5);
  });
};
/* one shoe from above, with half a sun inside. The two halves meet when the shoes are on the right feet. side: -1 for the left foot and 1 for the right. */
const drawShoe = (c, x, y, s, side) => {
  c.save();
  c.translate(x, y);
  c.scale(s * side, s);
  const sole = (k, f) => {
    c.beginPath();
    c.moveTo(-20 * k, -44 * k);
    c.bezierCurveTo(-4 * k, -66 * k, 26 * k, -44 * k, 26 * k, -14 * k);
    c.bezierCurveTo(26 * k, 8 * k, 20 * k, 16 * k, 20 * k, 36 * k);
    c.bezierCurveTo(20 * k, 60 * k, -20 * k, 60 * k, -20 * k, 36 * k);
    c.bezierCurveTo(-20 * k, 10 * k, -25 * k, -18 * k, -20 * k, -44 * k);
    c.closePath();
    c.fillStyle = f;
    c.fill();
  };
  sole(1.1, '#17131f');
  sole(1, '#2b2733');
  c.save();
  c.beginPath();
  c.ellipse(0, 26, 14, 22, 0, 0, TAU);
  c.fillStyle = '#f2e3bd';
  c.fill();
  c.clip();
  disc(c, -14, 26, 11, '#ffb52e');
  for (let i = -3; i <= 3; i++)
    limb(
      c,
      [-14 + Math.cos(i * 0.45) * 13, 26 + Math.sin(i * 0.45) * 13],
      [-14 + Math.cos(i * 0.45) * 19, 26 + Math.sin(i * 0.45) * 19],
      2.6,
      '#ffb52e',
    );
  c.restore();
  limb(c, [-18, -14], [22, -10], 11, '#c8202f');
  box(c, 12, -18, 15, 15, '#ffcf33', 3);
  c.restore();
};
const drawFeet = (c, w, job, e, t) => {
  const mid = w / 2,
    side = job.right ? 1 : -1,
    ok = e.last && e.last[1],
    off = e.last && !e.last[1] && e.lock > 0;
  box(c, mid - 165, 76, 330, 190, '#7a4b2a', 14);
  box(c, mid - 155, 86, 310, 170, '#a9794d', 10);
  for (const s of [-1, 1]) {
    const x = mid + s * 82;
    /* the foot on this side, in a grey sock. The big toe is next to the other foot. */
    c.save();
    c.translate(x, 166);
    c.scale(s * 1.15, 1.15);
    disc(c, 0, 24, 15, '#7b8191', 26);
    disc(c, 1, -14, 20, '#7b8191', 28);
    [
      [-12, -40, 9],
      [1, -41, 6.5],
      [11, -36, 6],
      [18, -29, 5],
    ].forEach(([a, b, r]) => disc(c, a, b, r, '#8d93a3'));
    c.restore();
    OLY_TEXT(c, s < 0 ? 'LEFT' : 'RIGHT', x, 250, 24, '#fff', 90, '#5c3a1c');
    if (ok && s === side) drawShoe(c, x, 164, 1.2, side);
    /* the other shoe follows by itself */
    if (ok && s !== side && e.lock < BUS.gap * 0.6) drawShoe(c, x, 164, 1.2, -side);
  }
  if (!ok)
    drawShoe(c, mid + (off ? (e.last[0] - 1) * 82 + Math.sin(t * 45) * 5 : 0), 160 + Math.sin(t * 4) * 5, 1, side);
};
const drawDoor = (c, w, e, t) => {
  const x = w / 2 - 62;
  box(c, x - 10, 72, 144, 268, '#fff', 6);
  box(c, x, 82, 124, 258, '#1fa95f', 4);
  box(c, x + 14, 98, 96, 70, '#bfe8ee', 30);
  box(c, x + 14, 190, 96, 120, '#178a4c', 6);
  disc(c, x + 110, 216, 7, '#ffcf33');
  if (!e.forgot.length) return;
  box(c, w / 2 - 190, 92, 380, 118, '#fff', 18);
  OLY_TEXT(c, 'Wait! You forgot:', w / 2, 128, 32, '#c8202f', 340);
  const got = e.forgot.length - Math.ceil(e.back / BUS.forgot.far);
  e.forgot.slice(0, 5).forEach((k, i, l) => {
    const m = w / 2 + (i - (l.length - 1) / 2) * 68;
    drawThing(c, k, m, 170 + (i < got ? 0 : Math.sin(t * 8 + i) * 4), 0.68);
    if (i >= got) return;
    disc(c, m + 20, 190, 13, '#1fa95f');
    limb(c, [m + 14, 190], [m + 18, 195], 3.6, '#fff');
    limb(c, [m + 18, 195], [m + 26, 184], 3.6, '#fff');
  });
};
/* the school bag, which gets fatter */
export const drawBag = (c, x, y, s, n = 0) => {
  const fat = Math.min(10, n * 2);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.beginPath();
  c.arc(0, -44, 10, Math.PI, TAU);
  c.lineWidth = 5;
  c.strokeStyle = '#0c1630';
  c.stroke();
  box(c, -24 - fat / 2, -44, 48 + fat, 46, '#1f2d54', 13);
  box(c, -17 - fat / 2, -22, 34 + fat, 21, '#2c3f6e', 7);
  limb(c, [-12, -16], [12, -16], 2.5, '#c9ced6');
  badge(c, 0, -32, 5);
  c.restore();
};

const roomOf = q =>
  q.kind === 'mess'
    ? messRoom(q.id)
    : q.kind === 'teeth'
      ? 'bathroom'
      : q.what === 'dress'
        ? 'bedroom'
        : q.kind === 'list' || q.what === 'bag'
          ? 'kitchen'
          : 'hall';
/* the whole picture of a job at home. q: { look: the runner as they are dressed now, tm: seconds, side: where the toothbrush is, from -1 to 1 } */
export const drawHouse = (c, w, e, { look, tm, side }) => {
  const job = e.job(),
    sad = e.lock > 0 && ['froth', 'pick', 'mess', 'feet', 'box'].includes(e.why),
    glad = e.last && (e.last[1] || job.what === 'bag'),
    back = job.kind === 'door' && e.back > 0,
    ready = job.kind === 'door' && !back,
    trip = back ? (-e.back / BUS.forgot.far) * TAU : 0; // there and back again for each thing
  ROOMS[roomOf(job)](c, w);
  if (job.what === 'coat') drawWindow(c, w - 148, 284, 124, 76, job.sky, tm);
  const fixed = !!job.taps && drawMess(c, w, job, tm, side);
  const px = job.taps
    ? Math.max(42, w * 0.13)
    : job.kind === 'teeth'
      ? Math.max(54, w / 2 - 190)
      : job.kind === 'box' || job.kind === 'feet'
        ? w * 0.14
        : back
          ? w / 2 + Math.sin(trip) * w * 0.36
          : w * 0.3;
  if (job.kind === 'teeth') drawTeeth(c, w, job, e, tm, side);
  else if (job.kind === 'list') drawList(c, w, job, e);
  else if (job.of) drawCards(c, w, job, e, tm);
  else if (job.kind === 'box') drawBoxes(c, w, job, e, tm);
  else if (job.kind === 'feet') drawFeet(c, w, job, e, tm);
  else if (job.kind === 'route') drawRoute(c, w, e.turned);
  else if (!job.taps) drawDoor(c, w, e, tm);
  if (job.kind === 'list') return;
  const hop = glad || fixed ? Math.abs(Math.sin(tm * 12)) * 9 : 0;
  c.save();
  c.translate(px, 408 - hop);
  if (back && Math.cos(trip) < 0) c.scale(-1, 1);
  drawRunner(
    c,
    0,
    0,
    1.24,
    back ? trip * 14 : tm * 2.6,
    { ...look, mood: sad || back ? 'weary' : look.mood },
    back ? 'run' : glad || fixed || ready ? 'win' : 'rest',
  );
  c.restore();
  if (job.what === 'bag') drawBag(c, w * 0.62, 404, 1.9, e.bag.length);
  if (job.kind === 'box') {
    /* the little brother thinks that it is very funny */
    drawRunner(c, w * 0.8, 404 - Math.abs(Math.sin(tm * 7)) * 8, 1, tm * 5, BROTHER, 'win');
  }
};

/* THE NEW YEAR'S SWIM: the beach from Seasalter to Whitstable, and the Old Neptune at the end of it.
   The pub is drawn by hand for the game, and looks like the real one in old-neptune.jpg: white boards, two pointed roofs and dark blue windows. */
import { TAU, along, box, cloud, disc, limb, people, poly, rnd } from '../../drawing/art.js';
import { drawBunting } from '../horse/race.js';
import { OLY_TEXT } from '../olympic/race.js';
import { swimLong, swimWay } from './race.js';

/* a drawing that does not move is made once, at twice the size, and copied after that. x is its middle, and y is the ground under it. */
const kept = {};
const stamp = (c, key, w, h, draw, x, y, s = 1) => {
  if (!kept[key]) {
    const v = document.createElement('canvas');
    v.width = w * 2;
    v.height = h * 2;
    const b = v.getContext('2d');
    b.scale(2, 2);
    b.translate(w / 2, h - 4);
    b.lineCap = b.lineJoin = 'round';
    draw(b);
    /* words drawn before the font has come are drawn again next time */
    if (!document.fonts.check('800 20px "Barlow Condensed"'))
      return c.drawImage(v, x - (w / 2) * s, y - (h - 4) * s, w * s, h * s);
    kept[key] = v;
  }
  c.drawImage(kept[key], x - (w / 2) * s, y - (h - 4) * s, w * s, h * s);
};
const window2 = (c, x, y, w, h, light, ink = '#1c2430') => {
  box(c, x - 2, y - 2, w + 4, h + 4, ink, 1);
  box(c, x, y, w, h, light, 1);
  limb(c, [x + w / 2, y], [x + w / 2, y + h], 1.4, ink);
  limb(c, [x, y + h / 2], [x + w, y + h / 2], 1.6, ink);
};
/* THE OLD NEPTUNE. x is near the middle of the front and y is the shingle. shut: the lights are out, and a notice says so.
   The front has two pointed roofs that meet at VALLEY. The side goes away from us, and has the door in it: PUB_DOOR is its middle. */
const NAVY = '#1d3474',
  VALLEY = -11,
  EAVES = -94;
export const PUB_DOOR = 73;
const pubWalls = (c, shut) => {
  const pane = shut ? '#54606e' : '#ffe08a',
    chimney = (x, y, w, h) => {
      box(c, x, y, w, h, '#7d5440');
      for (let i = 1; i * 5 < h; i++) limb(c, [x, y + i * 5], [x + w, y + i * 5], 0.7, '#a67a60');
      box(c, x - 2, y - 3, w + 4, 5, '#67432f');
    },
    pot = (x, y) => box(c, x, y, 5, 9, '#b8442f', 1);
  /* the white shelter over the tables */
  [-146, -118, -92].forEach(x => box(c, x, -42, 3.4, 42, '#f3f0e6'));
  box(c, -148, -40, 64, 4, '#3b4354');
  box(c, -150, -45, 66, 5.4, '#fbf9f1', 1);
  /* the chimneys go behind the roofs */
  pot(-5, -157);
  pot(1, -157);
  pot(7, -157);
  chimney(-6, -147, 19, 50);
  pot(69, -115);
  chimney(67, -106, 9, 26);
  /* the side: each board gets lower as it goes away */
  const far = y => y * 0.83;
  poly(
    c,
    [
      [62, EAVES],
      [98, far(EAVES)],
      [98, 0],
      [62, 0],
    ],
    '#dde1ea',
  );
  for (let i = 1; i < 17; i++) limb(c, [62, EAVES + i * 5.5], [98, far(EAVES + i * 5.5)], 0.7, '#bcc2cf');
  limb(c, [61, EAVES - 1], [100, far(EAVES) - 1], 4, '#2a2f3d');
  window2(c, 69, -76, 7, 21, pane, NAVY);
  window2(c, 85, -71, 6, 19, pane, NAVY);
  box(c, 64, -43, 18, 43, NAVY, 1);
  box(c, 66.5, -39, 13, 39, shut ? '#152654' : '#ffd98a');
  if (shut) disc(c, 77, -18, 1.3, '#ffcf4a');
  box(c, 84, -40, 13, 3, NAVY);
  window2(c, 87, -34, 7, 20, pane, NAVY);
  /* the front: white boards up to the two points, and the dark roof behind the first of them */
  poly(
    c,
    [
      [-47.5, -137],
      [-33, -134],
      [0, -98],
      [VALLEY, EAVES],
    ],
    '#4b4a52',
  );
  poly(
    c,
    [
      [-84, 0],
      [-84, EAVES],
      [-47.5, -136],
      [VALLEY, EAVES],
      [25.5, -136],
      [62, EAVES],
      [62, 0],
    ],
    '#fbf9f1',
  );
  for (let i = 1; i < 17; i++) limb(c, [-84, EAVES + i * 5.5], [62, EAVES + i * 5.5], 0.8, '#d5d0c2');
  [-47.5, 25.5].forEach(x => {
    for (let i = 0; i < 7; i++) {
      const half = 36.5 * (1 - (i * 5.5) / 42);
      limb(c, [x - half, EAVES - i * 5.5], [x + half, EAVES - i * 5.5], 0.8, '#d5d0c2');
    }
    /* blue boards along the edge of the roof, and a spike on the top */
    limb(c, [x - 38, EAVES + 2], [x, -137], 4.6, NAVY);
    limb(c, [x, -137], [x + 38, EAVES + 2], 4.6, NAVY);
    limb(c, [x, -126], [x, -144], 2, NAVY);
    poly(
      c,
      [
        [x - 2, -143],
        [x, -153],
        [x + 2, -143],
      ],
      NAVY,
    );
  });
  limb(c, [VALLEY, EAVES + 3], [VALLEY, 0], 1.6, '#e6e2d6');
  window2(c, -61, -77, 18, 26, pane, NAVY);
  window2(c, 17, -77, 18, 26, pane, NAVY);
  /* the name, in cream letters on a blue board */
  box(c, -37, -76, 50, 27, '#122352', 1);
  box(c, -36, -75, 48, 25, NAVY, 1);
  c.textAlign = 'center';
  c.fillStyle = '#f6e6b4';
  c.font = '700 11.5px Georgia, "Times New Roman", serif';
  c.fillText('OLD', -12, -64.5, 44);
  c.fillText('NEPTUNE', -12, -53.5, 44);
  /* the two bay windows */
  [-47.5, 25.5].forEach(x => {
    box(c, x - 24, -44, 48, 4, NAVY, 1);
    box(c, x - 21, -40, 42, 36, NAVY);
    window2(c, x - 18, -36, 21, 25, pane, NAVY);
    box(c, x + 7, -36, 10, 25, pane, 1);
    limb(c, [x + 7, -23.5], [x + 17, -23.5], 1.6, NAVY);
  });
  if (shut) {
    box(c, -25, -35, 28, 14, '#d3202f', 2);
    OLY_TEXT(c, 'SHUT', VALLEY, -24, 11.5, '#fff', 24);
  }
};
/* Neptune himself, with his trident, on the sign that swings outside */
const pubSign = (c, x, y, t) => {
  limb(c, [x, y + 62], [x, y - 22], 3.4, '#1c2430');
  limb(c, [x, y - 20], [x + 24, y - 20], 3, '#1c2430');
  c.save();
  c.translate(x + 15, y - 18);
  c.rotate(Math.sin(t * 3) * 0.14);
  box(c, -12, 2, 24, 31, '#ffcf4a', 2);
  box(c, -10, 4, 20, 27, '#17618f', 1);
  disc(c, -2, 14, 4.2, '#f0c4a4');
  disc(c, -2, 19, 5, '#fff', 5.4);
  disc(c, -2, 9.8, 4.6, '#ffcf4a', 1.6);
  limb(c, [6.4, 8], [6.4, 29], 1.4, '#ffcf4a');
  limb(c, [3.6, 9], [9.2, 9], 1.2, '#ffcf4a');
  [3.6, 9.2].forEach(k => limb(c, [k, 6], [k, 9], 1.2, '#ffcf4a'));
  c.restore();
};
export const drawNeptune = (c, x, y, s, t, shut) => {
  stamp(c, shut ? 'pubShut' : 'pub', 300, 168, b => pubWalls(b, shut), x, y, s);
  if (!shut)
    for (let i = 0; i < 6; i++) {
      const k = (t * 0.28 + i / 6) % 1;
      disc(c, x + (4 + k * 34) * s, y - (158 + k * 26) * s, (3 + k * 8) * s, `rgba(255,255,255,${0.55 * (1 - k)})`);
    }
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  pubSign(c, 112, -62, t);
  if (!shut) drawBunting(c, -84, 62, EAVES, 2, t);
  c.restore();
};
/* a wooden table with a bench on each side, as there are on the shingle outside */
export const drawBench = (c, x, y, s) =>
  stamp(
    c,
    'bench',
    90,
    44,
    b => {
      const wood = '#a9713f',
        dark = '#7b4c28';
      limb(b, [-20, -26], [-29, 0], 4, dark);
      limb(b, [20, -26], [29, 0], 4, dark);
      limb(b, [-34, -13], [34, -13], 3, dark);
      box(b, -36, -32, 72, 6, wood, 1.5);
      box(b, -36, -32, 72, 2, '#cf9a63', 1);
      box(b, -42, -16, 84, 5, wood, 1.5);
    },
    x,
    y,
    s,
  );
/* a pint of ale, or ginger beer for anybody under 18, or a glass of water. x and y are the bottom of it. k: how full. */
export const drawDrink = (c, x, y, s, kind, k = 1) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const glass = [
    [-6.4, -21],
    [6.4, -21],
    [4.8, 0],
    [-4.8, 0],
  ];
  poly(c, glass, 'rgba(255,255,255,.55)');
  c.save();
  c.beginPath();
  glass.forEach(p => c.lineTo(...p));
  c.clip();
  const top = -19 * k;
  box(c, -8, top, 16, 30, { ale: '#b4601c', ginger: '#f1c95a', water: '#a9dcf2' }[kind]);
  box(c, -3.6, top, 2.4, 30, 'rgba(255,255,255,.4)');
  if (kind === 'ginger') [0, 1, 2, 3].forEach(i => disc(c, -2 + i * 1.8, -4 - i * 3.6, 0.8, '#fff'));
  c.restore();
  if (kind === 'ale') {
    box(c, -7, top - 4, 14, 6, '#fff6dc', 2.6);
    disc(c, -3, top - 4, 3.2, '#fff6dc');
    disc(c, 3, top - 4.4, 3.4, '#fff6dc');
  }
  if (kind === 'ginger') {
    limb(c, [1, -8], [6, -31], 1.8, '#e2321f');
    limb(c, [6, -31], [11, -32], 1.8, '#e2321f');
  }
  c.beginPath();
  glass.forEach(p => c.lineTo(...p));
  c.closePath();
  c.lineWidth = 1;
  c.strokeStyle = 'rgba(255,255,255,.9)';
  c.stroke();
  c.restore();
};
export const drawGull = (c, x, y, s, t, i = 0) => {
  const f = Math.sin(t * 7 + i * 2) * 5;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.beginPath();
  c.moveTo(-16, -5 - f);
  c.quadraticCurveTo(-7, -8, 0, 0);
  c.quadraticCurveTo(7, -8, 16, -5 - f);
  c.lineWidth = 3.4;
  c.strokeStyle = '#fff';
  c.stroke();
  limb(c, [-17, -5.6 - f], [-13.6, -6 - f], 3.2, '#2b2b36');
  limb(c, [17, -5.6 - f], [13.6, -6 - f], 3.2, '#2b2b36');
  disc(c, 0, 0, 6, '#fff', 3);
  disc(c, 6, -1.4, 2.8, '#fff');
  limb(c, [8.4, -1.2], [11, -0.6], 1.6, '#ffae1a');
  c.restore();
};

/* ---------- the things on the beach ---------- */
const HUTS = ['#e4576b', '#2f8fc9', '#f1bd3a', '#35a07f', '#8a62c4', '#ff8f6b', '#7ccfe0'];
const ART = {
  hut: [
    58,
    72,
    (c, i) => {
      const q = HUTS[i % 7];
      [-18, 18].forEach(x => limb(c, [x, 0], [x, -10], 4, '#7b5a3a'));
      box(c, -22, -44, 44, 36, q);
      for (let k = -16; k < 22; k += 8) limb(c, [k, -44], [k, -9], 1.2, 'rgba(255,255,255,.55)');
      poly(
        c,
        [
          [-27, -43],
          [0, -64],
          [27, -43],
        ],
        i % 3 ? '#fff' : '#17386b',
      );
      poly(
        c,
        [
          [-17, -44],
          [0, -57],
          [17, -44],
        ],
        q,
      );
      box(c, -8, -36, 16, 28, '#fff', 1);
      box(c, -6, -34, 12, 26, ['#17386b', '#c8202f', '#12805a'][i % 3]);
      limb(c, [-24, -8], [24, -8], 3, '#fff');
      if (i % 2) limb(c, [-14, -8], [-18, 0], 2.4, '#d8d2c4');
    },
  ],
  caravan: [
    86,
    46,
    (c, i) => {
      disc(c, 0, -5, 6, '#24202e');
      disc(c, 0, -5, 2.6, '#cfd4dc');
      box(c, -36, -38, 72, 32, '#fdfaf0', 11);
      box(c, -36, -20, 72, 6, HUTS[i % 7]);
      [-28, -6].forEach(x => box(c, x, -32, 17, 10, '#9fd6ea', 2));
      box(c, 16, -33, 12, 26, '#fff', 2);
      limb(c, [36, -9], [44, -7], 2.6, '#6b6b76');
    },
  ],
  chalet: [
    80,
    62,
    (c, i) => {
      box(c, -32, -36, 64, 36, ['#cfe4ea', '#f4e2c4', '#dfeccb'][i % 3]);
      for (let k = 1; k < 6; k++) limb(c, [-32, -36 + k * 6], [32, -36 + k * 6], 0.8, 'rgba(60,60,90,.18)');
      poly(
        c,
        [
          [-37, -35],
          [-20, -56],
          [20, -56],
          [37, -35],
        ],
        '#5b7182',
      );
      window2(c, -25, -28, 14, 12, '#dff3fa');
      window2(c, 11, -28, 14, 12, '#dff3fa');
      box(c, -6, -28, 12, 28, '#17618f', 1);
      limb(c, [-36, -10], [36, -10], 1.6, '#fff');
      for (let k = -34; k < 36; k += 6) limb(c, [k, -10], [k, 0], 1.4, '#fff');
    },
  ],
  icecream: [
    108,
    72,
    c => {
      [-28, 26].forEach(x => {
        disc(c, x, -6, 7.6, '#24202e');
        disc(c, x, -6, 3.2, '#cfd4dc');
      });
      box(c, -46, -44, 82, 38, '#ffd3e2', 5);
      poly(
        c,
        [
          [36, -40],
          [44, -28],
          [48, -24],
          [48, -7],
          [34, -7],
        ],
        '#ffd3e2',
      );
      box(c, 34, -38, 8, 12, '#aee0f0', 2);
      box(c, -46, -20, 94, 5, '#ff6fae');
      box(c, -36, -38, 44, 18, '#fff', 2);
      box(c, -34, -36, 40, 13, '#7a4a62', 1);
      for (let i = 0; i < 6; i++) box(c, -38 + i * 8, -42, 8, 6, i % 2 ? '#fff' : '#ff6fae', 1);
      poly(
        c,
        [
          [-8, -45],
          [6, -45],
          [-1, -30],
        ],
        '#d99a4a',
      );
      disc(c, -1, -50, 8, '#fffbe8');
      disc(c, -1, -57, 5, '#fffbe8');
      limb(c, [2, -57], [8, -65], 3, '#6b3f22');
      OLY_TEXT(c, 'ICES', 22, -26, 11, '#c2185b');
    },
  ],
  punch: [
    54,
    84,
    c => {
      for (let i = 0; i < 6; i++) box(c, -21 + i * 7, -60, 7, 60, i % 2 ? '#fff' : '#d3202f');
      box(c, -17, -58, 34, 22, '#241638');
      poly(
        c,
        [
          [-25, -60],
          [0, -78],
          [25, -60],
        ],
        '#ffd23d',
      );
      limb(c, [0, -78], [0, -82], 1.4, '#24102f');
      [
        [-7, '#e2321f', '#ffcf4a'],
        [7, '#2f8dff', '#fff'],
      ].forEach(([x, f, h]) => {
        disc(c, x, -40, 4.6, f, 5);
        disc(c, x, -47, 3.8, '#f0b48c');
        poly(
          c,
          [
            [x - 4, -49],
            [x + 4, -49],
            [x, -56],
          ],
          h,
        );
      });
      limb(c, [-3, -42], [4, -50], 1.8, '#8a5a34');
      box(c, -21, -36, 42, 4, '#ffd23d');
    },
  ],
  chips: [
    92,
    74,
    c => {
      box(c, -38, -46, 76, 46, '#1f6f9a', 2);
      box(c, -31, -34, 62, 17, '#fff3c9');
      box(c, -35, -17, 70, 5, '#fff', 1);
      for (let i = 0; i < 10; i++)
        poly(
          c,
          [
            [-40 + i * 8, -46],
            [-32 + i * 8, -46],
            [-32 + i * 8, -36],
            [-36 + i * 8, -33],
            [-40 + i * 8, -36],
          ],
          i % 2 ? '#fff' : '#1b3f8f',
        );
      box(c, -36, -64, 72, 17, '#ffd23d', 3);
      OLY_TEXT(c, 'FISH & CHIPS', 0, -51, 14, '#17386b', 66);
      disc(c, -17, -21, 6, '#e8a94a', 3);
      [6, 10, 14, 18].forEach((x, i) => limb(c, [x, -18], [x + 1, -26 - (i % 2) * 3], 2.4, '#ffd76a'));
    },
  ],
  deck: [
    70,
    40,
    (c, i) => {
      [-17, 15].forEach((x, k) => {
        const q = ['#e2321f', '#2f8dff', '#12924a', '#ff8a1f'][(i + k) % 4];
        limb(c, [x - 12, 0], [x + 12, -28], 2.4, '#b98452');
        limb(c, [x + 12, 0], [x - 10, -14], 2.4, '#b98452');
        c.beginPath();
        c.moveTo(x + 12, -28);
        c.quadraticCurveTo(x + 4, -6, x - 10, -12);
        c.lineWidth = 7;
        c.strokeStyle = q;
        c.stroke();
        c.lineWidth = 2.2;
        c.strokeStyle = '#fff';
        c.stroke();
      });
    },
  ],
  windbreak: [
    84,
    36,
    (c, i) => {
      for (let k = 0; k < 6; k++) {
        box(
          c,
          -36 + k * 12,
          -26,
          12,
          22,
          [
            ['#e2321f', '#ffd23d', '#2f8dff'],
            ['#12924a', '#fff', '#ff8a1f'],
          ][i % 2][k % 3],
        );
      }
      [-36, -12, 12, 36].forEach(x => limb(c, [x, 0], [x, -30], 2.4, '#a9713f'));
    },
  ],
  castle: [
    66,
    44,
    c => {
      poly(
        c,
        [
          [-28, 0],
          [-22, -14],
          [18, -14],
          [24, 0],
        ],
        '#e8c06a',
      );
      [-18, -2, 14].forEach((x, i) => {
        box(c, x - 6, -26 - (i === 1 ? 6 : 0), 12, 18, '#f2cd7c');
        [-5, -1, 3].forEach(k => box(c, x + k, -29 - (i === 1 ? 6 : 0), 3, 4, '#f2cd7c'));
      });
      limb(c, [-2, -35], [-2, -42], 1.2, '#7b5a3a');
      poly(
        c,
        [
          [-2, -42],
          [7, -39],
          [-2, -36],
        ],
        '#e2321f',
      );
      poly(
        c,
        [
          [24, -14],
          [32, -14],
          [30, 0],
          [26, 0],
        ],
        '#2f8dff',
      );
    },
  ],
  heap: [
    84,
    40,
    c => {
      for (let i = 0; i < 60; i++) {
        const k = rnd(i),
          h = (1 - Math.abs(k * 2 - 1)) * 28;
        disc(c, -36 + k * 72, -3 - rnd(i + 60) * h, 4.2, ['#e9e4da', '#c9c3bd', '#a9a5a8', '#f6f2ea'][i % 4], 2.8);
      }
    },
  ],
  boatUp: [
    82,
    38,
    (c, i) => {
      c.beginPath();
      c.moveTo(-36, -17);
      c.quadraticCurveTo(0, -9, 36, -20);
      c.quadraticCurveTo(28, 0, 10, 0);
      c.lineTo(-18, 0);
      c.quadraticCurveTo(-32, -2, -36, -17);
      c.fillStyle = ['#17618f', '#c8202f', '#1f5b3c'][i % 3];
      c.fill();
      limb(c, [-36, -17], [36, -20], 3, '#fff');
      limb(c, [-10, -14], [24, -31], 2.4, '#b98452');
    },
  ],
  cottage: [
    72,
    84,
    (c, i) => {
      const q = ['#1f2733', '#f7f4ea', '#9ccbd9', '#f3d9b0', '#e9b7b4'][i % 5];
      box(c, -28, -52, 56, 52, q);
      for (let k = 1; k < 10; k++)
        limb(c, [-28, -52 + k * 5.2], [28, -52 + k * 5.2], 0.8, i % 5 ? 'rgba(30,30,60,.16)' : 'rgba(255,255,255,.18)');
      box(c, 10, -78, 9, 18, '#a4553c');
      poly(
        c,
        [
          [-33, -51],
          [-14, -72],
          [14, -72],
          [33, -51],
        ],
        ['#8f4a36', '#5b5561'][i % 2],
      );
      window2(c, -22, -44, 14, 13, '#fff0c0');
      window2(c, 8, -44, 14, 13, '#fff0c0');
      window2(c, -22, -22, 14, 13, '#fff0c0');
      box(c, 7, -25, 14, 25, ['#e2321f', '#17618f', '#12805a'][i % 3], 1);
    },
  ],
  stores: [
    120,
    92,
    c => {
      box(c, -50, -60, 100, 60, '#a8492f');
      for (let i = 0; i < 90; i++)
        box(c, -48 + rnd(i) * 92, -57 + Math.floor(rnd(i + 90) * 13) * 4.4, 6, 2.4, i % 2 ? '#c06a4c' : '#8f3a24');
      poly(
        c,
        [
          [-54, -59],
          [0, -86],
          [54, -59],
        ],
        '#5b4a4a',
      );
      box(c, -44, -56, 88, 14, '#f7f4ea', 1);
      OLY_TEXT(c, 'WHITSTABLE OYSTERS', 0, -45.6, 12, '#17386b', 82);
      [-38, 20].forEach(x => window2(c, x, -34, 18, 16, '#ffe9a8'));
      box(c, -11, -32, 22, 32, '#1f5b3c', 1);
    },
  ],
  club: [
    110,
    96,
    c => {
      box(c, -44, -34, 88, 34, '#f7f7f2', 1);
      box(c, -46, -38, 92, 6, '#17386b');
      for (let i = 0; i < 5; i++) window2(c, -38 + i * 16, -28, 11, 12, '#bfe6f2');
      limb(c, [28, -38], [28, -92], 2.6, '#f7f7f2');
      limb(c, [14, -72], [42, -72], 2, '#f7f7f2');
      [0, 1, 2, 3].forEach(i =>
        box(c, 29 + (i % 2), -90 + i * 13, 11, 8, ['#e2321f', '#ffd23d', '#2f8dff', '#12924a'][i], 1),
      );
      OLY_TEXT(c, 'SAILING CLUB', -8, -6, 11, '#17386b', 62);
    },
  ],
  rock: [
    60,
    66,
    c => {
      box(c, -24, -36, 48, 36, '#ff9ccb', 3);
      poly(
        c,
        [
          [-29, -36],
          [0, -56],
          [29, -36],
        ],
        '#fff',
      );
      OLY_TEXT(c, 'ROCK', 0, -21, 15, '#fff', 40, '#c2185b');
      [-14, -5, 4, 13].forEach((x, i) => {
        limb(c, [x, -2], [x, -14], 4, ['#ff5fa2', '#fff', '#7be0c8', '#ffd23d'][i]);
        disc(c, x, -14, 2.2, '#fff');
      });
    },
  ],
  donkey: [
    70,
    56,
    (c, i) => {
      const q = ['#8d8078', '#6f5a4a'][i % 2];
      [-14, -8, 10, 16].forEach(x => limb(c, [x, -18], [x, 0], 4, q));
      disc(c, 0, -23, 20, q, 9.6);
      limb(c, [16, -26], [23, -40], 8, q);
      disc(c, 27, -41, 8, q, 5);
      disc(c, 32, -39, 3.8, '#e9e0d6', 3.4);
      limb(c, [21, -45], [18, -54], 3.6, q);
      limb(c, [25, -45], [25, -54], 3.6, q);
      disc(c, 27, -42.6, 1.1, '#17131f');
      box(c, -10, -34, 20, 12, '#d3202f', 3);
      box(c, -10, -25, 20, 3, '#ffd23d');
      limb(c, [-19, -24], [-24, -14], 2, q);
    },
  ],
  start: [
    130,
    104,
    c => {
      [-52, 52].forEach(x => limb(c, [x, 0], [x, -88], 6, '#17386b'));
      box(c, -60, -96, 120, 34, '#ffd23d', 5);
      box(c, -57, -93, 114, 28, '#17386b', 4);
      OLY_TEXT(c, 'NEW YEAR’S SWIM', 0, -80, 15, '#fff', 104);
      OLY_TEXT(c, 'SEASALTER', 0, -68, 11, '#eaff3d', 90);
    },
  ],
};
/* what stands where, from one end of the beach to the other. Each kind of place has its own things. */
const STANDS = {
  marsh: ['caravan', 'chalet', 'deck', 'caravan', 'boatUp', 'chalet', 'windbreak'],
  oysters: ['heap', 'boatUp', 'chalet', 'heap', 'castle', 'chips', 'deck'],
  huts: ['hut', 'hut', 'hut', 'icecream', 'hut', 'hut', 'windbreak', 'punch', 'hut', 'hut', 'deck', 'donkey', 'castle'],
  club: ['club', 'boatUp', 'hut', 'hut', 'rock', 'boatUp', 'deck', 'chips'],
  kites: ['hut', 'hut', 'windbreak', 'icecream', 'hut', 'hut', 'donkey', 'donkey', 'castle', 'deck'],
  town: ['cottage', 'cottage', 'stores', 'cottage', 'cottage', 'heap', 'cottage', 'chips', 'cottage'],
};
const FAR = 0.62; /* the beach goes past more slowly than the sea in front of it */
let row = null;
/* the pub stands past the finish, and nothing else is near it */
const beachRow = () => {
  if (row) return row;
  row = [{ kind: 'start', x: -20, i: 0 }];
  const end = swimLong() * FAR;
  let x = 90,
    i = 0;
  while (x < end - 190) {
    const kinds = STANDS[SWIM.way[swimWay(x / FAR)][1]],
      kind = kinds[i % kinds.length],
      wide = ART[kind][0] * 0.9;
    row.push({ kind, x: x + wide / 2, i });
    x += wide + (kind === 'hut' || kind === 'cottage' ? 2 : 16 + rnd(i) * 26);
    i++;
  }
  return row;
};
/* the sky, the town behind, the beach and everybody on it. X: where the swimmer is on the screen. base: the edge of the water. */
export const drawBeachSide = (c, w, X, d, t, base) => {
  const g = c.createLinearGradient(0, 0, 0, base - 30);
  g.addColorStop(0, '#2a9be0');
  g.addColorStop(0.65, '#9fdcf5');
  g.addColorStop(1, '#fdf1d2');
  c.fillStyle = g;
  c.fillRect(0, 0, w, base);
  /* a low winter sun, which is out all day */
  const sx = w * 0.78,
    sy = 62;
  c.save();
  c.translate(sx, sy);
  c.rotate(t * 0.12);
  for (let i = 0; i < 12; i++) {
    c.rotate(TAU / 12);
    poly(
      c,
      [
        [-5, 36],
        [5, 36],
        [0, 58 + 5 * Math.sin(t * 3 + i)],
      ],
      'rgba(255,240,150,.55)',
    );
  }
  c.restore();
  disc(c, sx, sy, 33, 'rgba(255,246,190,.5)');
  disc(c, sx, sy, 25, '#fff2a0');
  along(w, d * 0.03 + t * 26, 250, 100, (x, i) => cloud(c, x, 74 + rnd(i) * 34, 0.6 + rnd(i + 9) * 0.5));
  /* the fields and the roofs of the town */
  c.beginPath();
  c.moveTo(0, base);
  for (let x = 0; x <= w + 20; x += 20) {
    const k = (x + d * 0.16) / 150;
    c.lineTo(x, base - 58 - 13 * Math.sin(k) - 7 * Math.sin(k * 2.3));
  }
  c.lineTo(w + 20, base);
  c.closePath();
  c.fillStyle = '#7fb873';
  c.fill();
  along(w, d * 0.28, 44, 40, (x, i) => {
    if (rnd(i + 5) < 0.35) return disc(c, x, base - 40, 15, '#4f9460', 13);
    const h = 14 + rnd(i) * 14;
    box(c, x - 15, base - 34 - h, 30, h + 20, ['#e9dcc4', '#d9a98a', '#f4efe2', '#c98a6a'][Math.floor(rnd(i + 2) * 4)]);
    poly(
      c,
      [
        [x - 18, base - 33 - h],
        [x, base - 46 - h],
        [x + 18, base - 33 - h],
      ],
      '#8d5a48',
    );
  });
  /* the shingle, with pebbles on it */
  box(c, 0, base - 26, w, 34, '#e2c48e');
  box(c, 0, base - 26, w, 4, '#c9a56c');
  along(w, d * FAR, 13, 10, (x, i) =>
    disc(c, x, base - 18 + rnd(i) * 22, 2.4, ['#b98f5c', '#f4e3bf', '#a9835a', '#d3b07a'][i & 3], 1.5),
  );
  const at = x => X + 26 + x - d * FAR;
  for (const q of beachRow()) {
    const x = at(q.x);
    if (x < -90 || x > w + 90) continue;
    const [wide, high, draw] = ART[q.kind],
      many = { hut: 7, caravan: 7, chalet: 3, deck: 4, windbreak: 2, boatUp: 3, cottage: 10, donkey: 2 }[q.kind] || 1;
    stamp(c, q.kind + (q.i % many), wide, high, b => draw(b, q.i % many), x, base - 14 - (q.i % 2) * 3);
    if (q.kind === 'start') drawBunting(c, x - 58, x + 58, base - 74, 5, t);
  }
  /* the pub at the end */
  const px = at(swimLong() * FAR + 40);
  if (px < w + 190) {
    drawNeptune(c, px, base - 12, 0.92, t);
    [-150, 170].forEach(k => drawBench(c, px + k, base - 4, 0.62));
  }
  /* people in bright coats, waving. There are more of them near both ends. */
  along(w, d * FAR, 62, 30, (x, i) => {
    const m = (i * 62) / FAR / SWIM.metre;
    if (rnd(i + 31) > (m < 160 || m > 2700 ? 0.9 : 0.42)) return;
    c.save();
    c.translate(x + rnd(i) * 30, base - 1);
    c.scale(0.52, 0.52);
    people(c, 0, 0, i, t);
    disc(c, 0, -56, 7.4, ['#e2321f', '#12924a', '#2f6fd8', '#ffd23d'][i & 3], 4.6);
    disc(c, 0, -62, 3, '#fff');
    c.restore();
  });
  along(w, d * 0.3 - t * 34, 340, 40, (x, i) =>
    drawGull(c, x, 42 + rnd(i) * 60 + 6 * Math.sin(t * 1.4 + i), 0.55 + rnd(i + 3) * 0.3, t, i),
  );
  /* groynes: old wooden walls that run down into the water */
  along(w, d * FAR, 420, 60, x => {
    for (let k = 0; k < 7; k++) box(c, x + k * 6, base - 20 + k * 5, 4.4, 20 - k, k % 2 ? '#6e5138' : '#80603f', 1);
  });
};

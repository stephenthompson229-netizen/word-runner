/* THE LONG RUN ROUTES: scenery and landmarks for the long run training session. The drawing helpers (box, disc, poly, limb, along, tree, cloud, people) are in art.js.
   Each landmark is [name, what the coach says as it comes into view, art]. The art is drawn around x, standing on the ground at y = 296, or on the far bank of the river at y = 250. t is the time in seconds. */
import { TAU, along, box, cloud, disc, limb, people, poly, rnd, tree } from './art.js';

const MARKS = {
  bandstand: (c, x) => {
    for (const k of [-46, -16, 16, 46]) box(c, x + k - 3, 222, 6, 66, '#f4efe2');
    box(c, x - 60, 284, 120, 14, '#8d8478', 2);
    poly(
      c,
      [
        [x - 66, 224],
        [x + 66, 224],
        [x + 14, 186],
        [x - 14, 186],
      ],
      '#2f6b5a',
    );
    disc(c, x, 184, 8, '#3f8572');
    limb(c, [x, 178], [x, 164], 2.5, '#d9b23a');
    box(c, x - 58, 262, 116, 3, '#2f6b5a');
    for (let k = -5; k < 6; k++) limb(c, [x + k * 10, 262], [x + k * 10, 284], 1.4, '#2f6b5a');
  },
  /* a lake with pedal boats and swans */
  lake: (c, x, t) => {
    disc(c, x, 284, 230, '#4f93ad', 21);
    disc(c, x, 282, 224, '#6fb2c8', 17);
    for (let k = 0; k < 9; k++)
      box(c, x - 180 + k * 42 + Math.sin(t + k) * 5, 272 + ((k * 7) % 22), 26, 1.6, '#bfe2ec');
    [
      [-110, '#e2432f'],
      [18, '#f2b705'],
      [128, '#2f7fd0'],
    ].forEach(([d, f], i) => {
      const X = x + d + Math.sin(t * 0.5 + i * 2) * 14,
        y = 279 + (i % 2) * 6;
      poly(
        c,
        [
          [X - 22, y - 6],
          [X + 22, y - 6],
          [X + 16, y + 3],
          [X - 16, y + 3],
        ],
        f,
      );
      box(c, X - 8, y - 18, 7, 13, '#fff', 3);
      box(c, X + 3, y - 18, 7, 13, '#ffd9b0', 3);
    });
    [-50, 78, -168].forEach((d, i) => {
      const X = x + d + Math.sin(t * 0.4 + i) * 9;
      disc(c, X, 290, 9, '#fff', 4.5);
      limb(c, [X + 7, 288], [X + 9, 277], 3, '#fff');
      disc(c, X + 11, 276, 3, '#fff');
      disc(c, X + 14.5, 276.6, 1.8, '#f08a24', 1);
    });
  },
  bigben: (c, x) => {
    box(c, x - 170, 206, 190, 48, '#cdb077');
    for (let k = 0; k < 13; k++) {
      box(c, x - 166 + k * 14.4, 214, 7, 14, '#8d7443');
      box(c, x - 166 + k * 14.4, 233, 7, 14, '#8d7443');
      poly(
        c,
        [
          [x - 167 + k * 14.4, 206],
          [x - 163 + k * 14.4, 194],
          [x - 159 + k * 14.4, 206],
        ],
        '#cdb077',
      );
    }
    box(c, x - 176, 158, 30, 96, '#c4a66c');
    [-175, -150].forEach(k => limb(c, [x + k, 160], [x + k, 146], 4, '#c4a66c'));
    box(c, x + 24, 108, 28, 146, '#d6ba80');
    for (let k = 0; k < 6; k++) box(c, x + 31, 146 + k * 17, 14, 10, '#a98d55');
    box(c, x + 20, 104, 36, 30, '#c4a66c');
    disc(c, x + 38, 119, 11.5, '#fffdf0');
    limb(c, [x + 38, 119], [x + 38, 111], 1.8, '#24102f');
    limb(c, [x + 38, 119], [x + 44, 121], 1.8, '#24102f');
    poly(
      c,
      [
        [x + 20, 104],
        [x + 56, 104],
        [x + 44, 82],
        [x + 32, 82],
      ],
      '#4d5a5e',
    );
    poly(
      c,
      [
        [x + 33, 82],
        [x + 43, 82],
        [x + 38, 56],
      ],
      '#d9b23a',
    );
  },
  eye: (c, x, t) => {
    const y = 164,
      R = 94;
    limb(c, [x, y], [x - 46, 298], 7, '#e9eef2');
    limb(c, [x, y], [x + 46, 298], 7, '#e9eef2');
    c.lineWidth = 4;
    c.strokeStyle = '#f7fafc';
    c.beginPath();
    c.arc(x, y, R, 0, TAU);
    c.stroke();
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(x, y, R - 8, 0, TAU);
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU + t * 0.03;
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R);
    }
    c.stroke();
    for (let k = 0; k < 20; k++) {
      const a = (k / 20) * TAU + t * 0.03;
      disc(c, x + Math.cos(a) * (R + 5), y + Math.sin(a) * (R + 5), 6.5, '#2f6fa6', 5);
      disc(c, x + Math.cos(a) * (R + 5), y + Math.sin(a) * (R + 5) - 1, 4.4, '#cdeaf7', 2.6);
    }
    disc(c, x, y, 8, '#c9d4dc');
  },
  stpauls: (c, x) => {
    box(c, x - 92, 204, 184, 50, '#ddd6c6');
    for (let k = 0; k < 11; k++) box(c, x - 86 + k * 16.4, 212, 7, 36, '#b9b09c');
    [-84, 84].forEach(k => {
      box(c, x + k - 13, 164, 26, 90, '#e6dfcf');
      box(c, x + k - 5, 178, 10, 18, '#a89f8b');
      poly(
        c,
        [
          [x + k - 12, 164],
          [x + k + 12, 164],
          [x + k, 138],
        ],
        '#8fa3ad',
      );
    });
    box(c, x - 40, 164, 80, 42, '#e6dfcf');
    for (let k = 0; k < 8; k++) box(c, x - 36 + k * 9.6, 170, 4, 30, '#b9b09c');
    c.beginPath();
    c.moveTo(x - 38, 165);
    c.bezierCurveTo(x - 38, 104, x + 38, 104, x + 38, 165);
    c.closePath();
    c.fillStyle = '#8fa3ad';
    c.fill();
    [-20, 0, 20].forEach(k => {
      c.beginPath();
      c.moveTo(x + k, 164);
      c.quadraticCurveTo(x + k, 134, x + k * 0.3, 121);
      c.strokeStyle = '#74899440';
      c.lineWidth = 2;
      c.stroke();
    });
    box(c, x - 7, 104, 14, 17, '#e6dfcf');
    disc(c, x, 101, 6, '#d9b23a');
    limb(c, [x, 98], [x, 84], 2.4, '#d9b23a');
    limb(c, [x - 5, 90], [x + 5, 90], 2.4, '#d9b23a');
  },
  tower: (c, x) => {
    box(c, x - 150, 226, 300, 28, '#b7aa90');
    for (let k = 0; k < 19; k++) box(c, x - 150 + k * 16, 219, 9, 8, '#b7aa90');
    box(c, x - 58, 162, 116, 72, '#e3d8bf');
    for (let k = 0; k < 11; k++) box(c, x - 56 + k * 10.8, 156, 6, 7, '#e3d8bf');
    for (let k = 0; k < 4; k++) [176, 202].forEach(y => box(c, x - 38 + k * 23, y, 7, 14, '#7d725b', 3));
    [-58, 58].forEach(k => {
      box(c, x + k - 10, 142, 20, 92, '#d4c8ac');
      disc(c, x + k, 142, 11, '#5f7680', 13);
      limb(c, [x + k, 130], [x + k, 118], 2, '#d9b23a');
    });
    limb(c, [x, 158], [x, 128], 2, '#6b5b4a');
    poly(
      c,
      [
        [x, 128],
        [x + 26, 131],
        [x + 24, 144],
        [x, 142],
      ],
      '#c8202f',
    );
    box(c, x, 134, 25, 3, '#fff');
    box(c, x + 10, 128, 3, 15, '#fff');
  },
  towerbridge: (c, x) => {
    box(c, x - 330, 238, 660, 9, '#3f86b8');
    box(c, x - 330, 247, 660, 4, '#fff');
    [-1, 1].forEach(s => {
      c.beginPath();
      c.moveTo(x + s * 92, 152);
      c.quadraticCurveTo(x + s * 170, 236, x + s * 320, 226);
      c.lineWidth = 6;
      c.strokeStyle = '#5fa8d6';
      c.stroke();
      for (let k = 0; k < 8; k++) {
        const p = (k + 1) / 9,
          X = 92 + 228 * p,
          Y = (1 - p) ** 2 * 152 + 2 * p * (1 - p) * 236 + p * p * 226;
        limb(c, [x + s * X, Y], [x + s * X, 238], 1.8, '#d8ecf7');
      }
    });
    box(c, x - 74, 158, 148, 7, '#5fa8d6');
    box(c, x - 74, 172, 148, 5, '#fff');
    for (let k = 0; k < 9; k++) limb(c, [x - 66 + k * 16.5, 165], [x - 58 + k * 16.5, 173], 1.6, '#3f86b8');
    [-76, 76].forEach(k => {
      box(c, x + k - 24, 246, 48, 34, '#a89a80');
      box(c, x + k - 19, 132, 38, 116, '#d9cbab');
      for (let q = 0; q < 4; q++) [-8, 5].forEach(z => box(c, x + k + z, 146 + q * 23, 5, 12, '#7f8d92', 2));
      poly(
        c,
        [
          [x + k - 16, 132],
          [x + k + 16, 132],
          [x + k, 88],
        ],
        '#5c7480',
      );
      [-18, 18].forEach(z => {
        box(c, x + k + z - 4, 120, 8, 24, '#d9cbab');
        poly(
          c,
          [
            [x + k + z - 5, 120],
            [x + k + z + 5, 120],
            [x + k + z, 102],
          ],
          '#5c7480',
        );
      });
      limb(c, [x + k, 90], [x + k, 80], 2, '#d9b23a');
    });
  },
  canary: (c, x, t) => {
    [
      [-150, 74, 44, '#8fa9bb'],
      [-100, 118, 42, '#a9c0ce'],
      [-52, 146, 46, '#7f9db2'],
      [54, 138, 44, '#9db6c6'],
      [104, 100, 46, '#86a2b5'],
      [156, 64, 40, '#b1c5d1'],
    ].forEach(([d, h, w, f]) => {
      box(c, x + d - w / 2, 252 - h, w, h, f);
      for (let y = 8; y < h - 8; y += 11) box(c, x + d - w / 2 + 5, 252 - h + y, w - 10, 4, '#e0ecf2');
    });
    box(c, x - 26, 88, 52, 164, '#c3ccd1');
    for (let y = 0; y < 14; y++) for (let k = 0; k < 4; k++) box(c, x - 21 + k * 11.4, 96 + y * 11, 7, 6, '#8b9ca7');
    poly(
      c,
      [
        [x - 26, 88],
        [x + 26, 88],
        [x, 62],
      ],
      '#dfe6ea',
    );
    if (t % 1.6 < 0.8) disc(c, x, 60, 3, '#ff4a3a');
  },
  cutty: (c, x) => {
    [-66, 0, 62].forEach((k, i) => {
      const top = [98, 78, 104][i];
      limb(c, [x + k, 262], [x + k, top], 5, '#8a5a34');
      [0, 1, 2, 3].forEach(q => {
        const y = top + 18 + q * 30,
          w = 20 + q * 8;
        limb(c, [x + k - w, y], [x + k + w, y], 3.2, '#e8d9b4');
        limb(c, [x + k, top], [x + k - w, y], 0.9, '#55463a');
        limb(c, [x + k, top], [x + k + w, y], 0.9, '#55463a');
      });
    });
    limb(c, [x + 62, 106], [x + 168, 238], 1.2, '#55463a');
    limb(c, [x + 118, 252], [x + 170, 236], 4, '#8a5a34');
    c.beginPath();
    c.moveTo(x - 130, 246);
    c.quadraticCurveTo(x, 262, x + 134, 244);
    c.quadraticCurveTo(x + 118, 284, x + 92, 296);
    c.lineTo(x - 100, 296);
    c.quadraticCurveTo(x - 126, 280, x - 130, 246);
    c.closePath();
    c.fillStyle = '#1d1a22';
    c.fill();
    c.beginPath();
    c.moveTo(x - 123, 268);
    c.quadraticCurveTo(x, 280, x + 118, 268);
    c.lineTo(x + 92, 296);
    c.lineTo(x - 100, 296);
    c.closePath();
    c.fillStyle = '#c98a4b';
    c.fill();
    c.beginPath();
    c.moveTo(x - 128, 252);
    c.quadraticCurveTo(x, 268, x + 131, 250);
    c.lineWidth = 2.4;
    c.strokeStyle = '#e8c04a';
    c.stroke();
    c.globalAlpha = 0.7;
    disc(c, x, 299, 168, '#bfe3ec', 15);
    c.globalAlpha = 1;
  },
  o2: (c, x) => {
    for (let k = 0; k < 6; k++)
      limb(c, [x - 130 + k * 52, 280], [x - 130 + k * 52 + (k - 2.5) * 8, 134 + Math.abs(k - 2.5) * 8], 5, '#f0b41c');
    c.beginPath();
    c.moveTo(x - 200, 298);
    c.quadraticCurveTo(x, 128, x + 200, 298);
    c.closePath();
    c.fillStyle = '#f7f7f2';
    c.fill();
    [-100, -35, 35, 100].forEach(k => {
      c.beginPath();
      c.moveTo(x + k * 1.7, 298);
      c.quadraticCurveTo(x + k, 230, x + k * 0.15, 214);
      c.lineWidth = 1.6;
      c.strokeStyle = '#d3d9dd';
      c.stroke();
    });
  },
  naval: (c, x) => {
    [-1, 1].forEach(s => {
      const X = x + s * 92;
      box(c, X - 66, 236, 132, 62, '#eae4d6');
      for (let k = 0; k < 9; k++) box(c, X - 60 + k * 14.4, 246, 5, 48, '#bdb49f');
      box(c, X - 70, 230, 140, 8, '#d9d1bf');
      box(c, X - 22, 184, 44, 48, '#eae4d6');
      for (let k = 0; k < 5; k++) box(c, X - 18 + k * 8.6, 190, 3.6, 36, '#bdb49f');
      c.beginPath();
      c.moveTo(X - 23, 185);
      c.bezierCurveTo(X - 23, 138, X + 23, 138, X + 23, 185);
      c.closePath();
      c.fillStyle = '#7f939c';
      c.fill();
      box(c, X - 5, 138, 10, 14, '#eae4d6');
      limb(c, [X, 138], [X, 122], 2.4, '#d9b23a');
    });
  },
  queens: (c, x) => {
    box(c, x - 78, 218, 156, 80, '#f6f3ea');
    box(c, x - 84, 212, 168, 8, '#dcd6c6');
    for (let k = 0; k < 7; k++) {
      box(c, x - 67 + k * 20.6, 230, 10, 20, '#8b9aa5');
      box(c, x - 67 + k * 20.6, 264, 10, 20, '#8b9aa5');
    }
    [-1, 1].forEach(s => {
      for (let k = 0; k < 9; k++) box(c, x + s * (90 + k * 14) - 3, 262, 6, 36, '#ece6d8');
      box(c, x + (s < 0 ? -212 : 84), 255, 128, 8, '#dcd6c6');
    });
  },
  observatory: (c, x) => {
    disc(c, x, 300, 250, '#5a9a48', 66);
    box(c, x - 66, 184, 74, 56, '#b4593f');
    for (let k = 0; k < 3; k++) box(c, x - 58 + k * 23, 196, 12, 22, '#f3ede0', 2);
    [-66, 0].forEach(k => {
      box(c, x + k - 3, 160, 18, 80, '#b4593f');
      c.beginPath();
      c.moveTo(x + k - 5, 161);
      c.quadraticCurveTo(x + k + 6, 134, x + k + 17, 161);
      c.closePath();
      c.fillStyle = '#596a72';
      c.fill();
    });
    limb(c, [x - 57, 146], [x - 57, 104], 3, '#d8dde0');
    disc(c, x - 57, 122, 9, '#e2232f');
    box(c, x + 50, 196, 58, 46, '#a94f38');
    disc(c, x + 79, 180, 34, '#dfe6e8', 38);
    box(c, x + 45, 188, 68, 12, '#c8d2d6', 3);
    c.beginPath();
    c.moveTo(x + 79, 143);
    c.quadraticCurveTo(x + 92, 162, x + 90, 188);
    c.lineWidth = 3;
    c.strokeStyle = '#a9b6bc';
    c.stroke();
  },
  wolfe: (c, x, t) => {
    c.save();
    c.translate(x + 118, 78);
    c.scale(0.7, 0.7);
    c.globalAlpha = 0.75;
    MARKS.canary(c, 0, t);
    c.restore();
    disc(c, x + 40, 306, 270, '#66a852', 54);
    box(c, x - 58, 188, 40, 76, '#d8d0bf');
    box(c, x - 64, 258, 52, 10, '#c3baa6');
    box(c, x - 62, 182, 48, 8, '#c3baa6');
    limb(c, [x - 42, 180], [x - 42, 160], 8, '#46564f');
    limb(c, [x - 34, 180], [x - 35, 160], 8, '#46564f');
    limb(c, [x - 38, 162], [x - 38, 138], 17, '#46564f');
    disc(c, x - 37, 124, 7, '#46564f');
    poly(
      c,
      [
        [x - 50, 121],
        [x - 24, 121],
        [x - 37, 111],
      ],
      '#46564f',
    );
  },
  deer: (c, x, t) => {
    [
      [-120, 1.1, 1],
      [-30, 0.85, 0],
      [56, 1, 0],
      [134, 1.15, 1],
    ].forEach(([d, s, horns], i) => {
      const nod = Math.max(0, Math.sin(t * 0.8 + i * 2)) * 8;
      c.save();
      c.translate(x + d, 298);
      c.scale(i % 2 ? -s : s, s);
      [-14, -8, 8, 14].forEach(k => limb(c, [k, -20], [k, 0], 3, '#8a5630'));
      disc(c, 0, -26, 20, '#b0713f', 10);
      for (let k = 0; k < 6; k++) disc(c, -12 + k * 5, -30 + (k % 2) * 6, 1.4, '#f4e2c8');
      limb(c, [15, -30], [25, -44 + nod], 7, '#b0713f');
      disc(c, 30, -47 + nod, 7, '#b0713f', 5);
      limb(c, [24, -51 + nod], [20, -56 + nod], 3, '#8a5630');
      if (horns)
        [-3, 3].forEach(k => {
          limb(c, [26 + k * 0.4, -52 + nod], [22 + k * 2, -68 + nod], 2, '#6b4a2c');
          limb(c, [24 + k, -60 + nod], [30 + k * 2, -68 + nod], 2, '#6b4a2c');
        });
      disc(c, -20, -29, 3, '#fff');
      c.restore();
    });
  },
  albertbridge: (c, x) => {
    disc(c, x, 288, 360, '#5b9cb4', 15);
    box(c, x - 340, 254, 680, 8, '#f4d9d3');
    box(c, x - 340, 262, 680, 4, '#86b9a4');
    [-104, 104].forEach(k => {
      [-9, 9].forEach(z => {
        box(c, x + k + z - 4, 150, 8, 136, '#f6e3dc');
        poly(
          c,
          [
            [x + k + z - 5, 150],
            [x + k + z + 5, 150],
            [x + k + z, 130],
          ],
          '#86b9a4',
        );
      });
      box(c, x + k - 13, 176, 26, 5, '#e9b9ae');
      for (let q = 1; q < 6; q++) [-1, 1].forEach(s => limb(c, [x + k, 152], [x + k + s * q * 20, 254], 1.6, '#fff'));
    });
    for (let k = 0; k < 34; k++) disc(c, x - 330 + k * 20, 250, 1.8, '#fff0a8');
  },
  pagoda: (c, x) => {
    box(c, x - 70, 278, 140, 20, '#d8d2c4');
    box(c, x - 50, 264, 100, 16, '#e8e3d7');
    [
      [232, 74, 34],
      [196, 60, 28],
      [162, 48, 24],
    ].forEach(([y, w, h]) => {
      box(c, x - w / 2 + 8, y, w - 16, h, '#f7f3e8');
      poly(
        c,
        [
          [x - w / 2 - 14, y + 4],
          [x + w / 2 + 14, y + 4],
          [x + w / 2 - 6, y - 9],
          [x - w / 2 + 6, y - 9],
        ],
        '#8a5b3c',
      );
    });
    box(c, x - 9, 240, 18, 24, '#a9792f', 8);
    disc(c, x, 248, 5, '#f0c73a', 7);
    limb(c, [x, 153], [x, 112], 4, '#d9a62f');
    [148, 141, 134, 127].forEach((y, i) => box(c, x - 8 + i, y, 16 - i * 2, 3, '#d9a62f'));
  },
  fountains: (c, x, t) => {
    disc(c, x, 290, 190, '#5b9cb4', 13);
    c.strokeStyle = '#eafaffcc';
    c.lineWidth = 3;
    for (let k = -4; k < 5; k++) {
      const h = 62 + 26 * Math.sin(t * 1.7 + k),
        X = x + k * 36;
      c.beginPath();
      c.moveTo(X, 288);
      c.quadraticCurveTo(X - 2, 288 - h * 1.5, X - 12, 286);
      c.moveTo(X, 288);
      c.quadraticCurveTo(X + 2, 288 - h * 1.5, X + 12, 286);
      c.stroke();
      disc(c, X, 288, 11, '#eafaff', 3);
    }
  },
  zoo: (c, x, t) => {
    box(c, x - 104, 226, 8, 72, '#7a5230');
    box(c, x + 96, 226, 8, 72, '#7a5230');
    box(c, x - 112, 196, 224, 36, '#f0a92a', 6);
    c.fillStyle = '#24102f';
    c.font = '800 24px "Barlow Condensed","Arial Narrow",sans-serif';
    c.textAlign = 'center';
    c.fillText('CHILDREN’S ZOO', x, 222);
    [-58, -16, 28, 66].forEach((k, i) => {
      const y = 296 - Math.max(0, Math.sin(t * 1.4 + i * 1.8)) * 7;
      disc(c, x + k, y - 12, 7, '#c99a62', 15);
      disc(c, x + k, y - 32, 6.5, '#d6aa74');
      disc(c, x + k + 2.6, y - 33, 2, '#4a321f');
      disc(c, x + k + 7, y - 31, 1.6, '#24102f');
    });
  },
  power: (c, x, t) => {
    box(c, x - 104, 186, 208, 112, '#a5603f');
    for (let k = 0; k < 11; k++) box(c, x - 88 + k * 16.6, 204, 8, 74, '#7d4229');
    [-96, 96].forEach(k => {
      box(c, x + k - 24, 168, 48, 130, '#b56b47');
      for (let q = 0; q < 3; q++) box(c, x + k - 14 + q * 11, 180, 5, 100, '#8f4e32');
      [-11, 11].forEach(z => {
        poly(
          c,
          [
            [x + k + z - 8, 168],
            [x + k + z + 8, 168],
            [x + k + z + 6, 78],
            [x + k + z - 6, 78],
          ],
          '#f3efe4',
        );
        box(c, x + k + z - 7, 76, 14, 5, '#d9d2c2');
      });
    });
  },
  marblearch: (c, x) => {
    box(c, x - 92, 182, 184, 116, '#f1ede3');
    box(c, x - 98, 174, 196, 12, '#ded8c9');
    box(c, x - 60, 160, 120, 16, '#f1ede3');
    [
      [-58, 30, 226],
      [0, 40, 206],
      [58, 30, 226],
    ].forEach(([d, w, y]) => {
      c.beginPath();
      c.moveTo(x + d - w / 2, 298);
      c.lineTo(x + d - w / 2, y + 16);
      c.arc(x + d, y + 16, w / 2, Math.PI, 0);
      c.lineTo(x + d + w / 2, 298);
      c.closePath();
      c.fillStyle = '#7fb27a';
      c.fill();
    });
    [-84, -33, 33, 84].forEach(k => box(c, x + k - 4, 196, 8, 102, '#fffdf6'));
  },
  serpbridge: (c, x) => {
    disc(c, x, 288, 280, '#5b9cb4', 15);
    poly(
      c,
      [
        [x - 210, 246],
        [x + 210, 246],
        [x + 210, 288],
        [x - 210, 288],
      ],
      '#d9ccb0',
    );
    [-150, -75, 0, 75, 150].forEach(d => {
      c.beginPath();
      c.ellipse(x + d, 290, 29, 32, 0, Math.PI, 0);
      c.closePath();
      c.fillStyle = '#3f7f96';
      c.fill();
    });
    box(c, x - 218, 238, 436, 9, '#c5b797');
    for (let k = 0; k < 30; k++) box(c, x - 212 + k * 14.4, 226, 5, 12, '#d9ccb0');
    box(c, x - 218, 222, 436, 5, '#c5b797');
  },
  diana: (c, x, t) => {
    c.lineWidth = 17;
    c.strokeStyle = '#cfcabd';
    c.beginPath();
    c.ellipse(x, 276, 150, 17, 0, 0, TAU);
    c.stroke();
    c.lineWidth = 9;
    c.strokeStyle = '#8fd0e6';
    c.stroke();
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU + t * 0.8;
      disc(c, x + Math.cos(a) * 150, 276 + Math.sin(a) * 17, 4, '#f2fcff', 2);
    }
    people(c, x - 70, 276, 3, t * 0.3);
    people(c, x + 52, 278, 7, t * 0.3);
  },
  memorial: (c, x) => {
    [
      [96, 288],
      [76, 278],
      [58, 268],
    ].forEach(([w, y]) => box(c, x - w, y, w * 2, 11, '#d9d3c5'));
    [-34, 34].forEach(k => box(c, x + k - 5, 176, 10, 94, '#a8876a'));
    disc(c, x, 236, 13, '#e6b52e', 22);
    disc(c, x, 206, 8, '#e6b52e');
    box(c, x - 18, 252, 36, 17, '#efe9da');
    poly(
      c,
      [
        [x - 46, 180],
        [x + 46, 180],
        [x, 126],
      ],
      '#d8b04a',
    );
    poly(
      c,
      [
        [x - 32, 176],
        [x + 32, 176],
        [x, 140],
      ],
      '#3f6fa8',
    );
    poly(
      c,
      [
        [x - 15, 146],
        [x + 15, 146],
        [x, 72],
      ],
      '#8d97a0',
    );
    limb(c, [x, 78], [x, 58], 3, '#e6b52e');
    limb(c, [x - 6, 66], [x + 6, 66], 3, '#e6b52e');
  },
  alberthall: (c, x) => {
    box(c, x - 140, 210, 280, 88, '#b9583a', 8);
    for (let k = 0; k < 14; k++) {
      box(c, x - 131 + k * 19.4, 254, 10, 30, '#f0dcb8', 5);
      box(c, x - 131 + k * 19.4, 226, 10, 16, '#7b3420', 5);
    }
    box(c, x - 146, 206, 292, 7, '#e8cfa4');
    box(c, x - 118, 186, 236, 21, '#c9694a', 5);
    box(c, x - 116, 192, 232, 7, '#f0dcb8');
    disc(c, x, 187, 102, '#93a9b4', 36);
    box(c, x - 104, 186, 208, 6, '#d9b98c');
    box(c, x - 18, 146, 36, 8, '#b7c7cf', 3);
  },
  horses: (c, x, t) => {
    box(c, x - 210, 284, 420, 14, '#c79c62');
    [-110, 0, 110].forEach((d, i) => {
      const X = x + d + Math.sin(t * 0.7 + i) * 8,
        y = 294 + Math.sin(t * 7 + i) * 1.5,
        f = ['#5b3a24', '#e9e4da', '#8a5630'][i];
      [-20, -13, 12, 20].forEach((k, j) =>
        limb(c, [X + k, y - 28], [X + k + Math.sin(t * 7 + j * 1.7 + i) * 5, y], 4.5, f),
      );
      disc(c, X, y - 36, 27, f, 12);
      limb(c, [X + 21, y - 40], [X + 34, y - 60], 11, f);
      limb(c, [X + 34, y - 61], [X + 46, y - 54], 8, f);
      limb(c, [X - 25, y - 38], [X - 33, y - 20], 4, '#2a1c18');
      limb(c, [X - 1, y - 46], [X + 5, y - 28], 6, '#f4f1e8');
      limb(c, [X - 1, y - 48], [X, y - 68], 12, ['#c81e2c', '#24406b', '#1f6b4a'][i]);
      disc(c, X + 1, y - 80, 6, '#e8b48c');
      c.beginPath();
      c.arc(X + 1, y - 81, 7.4, Math.PI, 0);
      c.closePath();
      c.fillStyle = '#17131f';
      c.fill();
    });
  },
  wellington: (c, x) => {
    box(c, x - 74, 188, 148, 110, '#e9e2d1');
    box(c, x - 80, 180, 160, 11, '#d5ccb7');
    box(c, x - 56, 164, 112, 17, '#e9e2d1');
    c.beginPath();
    c.moveTo(x - 23, 298);
    c.lineTo(x - 23, 232);
    c.arc(x, 232, 23, Math.PI, 0);
    c.lineTo(x + 23, 298);
    c.closePath();
    c.fillStyle = '#7fb27a';
    c.fill();
    [-64, -40, 40, 64].forEach(k => box(c, x + k - 5, 200, 10, 98, '#fbf7ec'));
    [-26, -10, 8, 24].forEach(k => {
      limb(c, [x + k, 162], [x + k + 3, 146], 6, '#33433d');
      limb(c, [x + k + 3, 147], [x + k + 12, 138], 5, '#33433d');
    });
    limb(c, [x - 34, 160], [x - 32, 122], 6, '#33433d');
    poly(
      c,
      [
        [x - 32, 146],
        [x - 66, 112],
        [x - 34, 126],
      ],
      '#33433d',
    );
    poly(
      c,
      [
        [x - 32, 146],
        [x - 6, 108],
        [x - 28, 126],
      ],
      '#33433d',
    );
    disc(c, x - 32, 116, 5, '#33433d');
  },
  /* Oxleas Wood and Shooters Hill */
  cafe: (c, x, t) => {
    disc(c, x, 304, 330, '#86c465', 44);
    box(c, x - 104, 218, 208, 56, '#f4efe2');
    poly(
      c,
      [
        [x - 118, 220],
        [x + 118, 220],
        [x + 92, 196],
        [x - 92, 196],
      ],
      '#8a4b36',
    );
    for (let k = 0; k < 6; k++) box(c, x - 92 + k * 32, 230, 22, 26, '#8fb9cc', 2);
    box(c, x - 112, 270, 224, 6, '#cfc6b2');
    [-88, -22, 44].forEach((k, i) => {
      box(c, x + k, 284, 34, 4, '#7a5230');
      limb(c, [x + k + 17, 286], [x + k + 17, 300], 4, '#7a5230');
      limb(c, [x + k + 17, 284], [x + k + 17, 250], 2.5, '#5b4636');
      poly(
        c,
        [
          [x + k - 8, 256],
          [x + k + 42, 256],
          [x + k + 17, 240],
        ],
        ['#e2432f', '#f2b705', '#2f7fd0'][i],
      );
    });
    people(c, x + 92, 298, 5, t * 0.4);
    people(c, x - 112, 298, 2, t * 0.4);
  },
  roses: (c, x) => {
    [-120, 0, 120].forEach((d, i) => {
      box(c, x + d - 50, 284, 100, 14, '#6d4c33', 5);
      for (let k = 0; k < 9; k++) {
        const X = x + d - 42 + k * 10.5,
          y = 274 - ((k * 5 + i * 3) % 13);
        limb(c, [X, y], [X, 288], 2, '#3d7a3a');
        disc(c, X, 282, 6, '#4b9147', 5);
        disc(
          c,
          X,
          y,
          5.4,
          [
            ['#e5395a', '#ff8fb0'],
            ['#ffd23d', '#fff0a8'],
            ['#ffffff', '#ffd7e2'],
          ][i][k % 2],
        );
        disc(c, X, y, 2, '#00000022');
      }
    });
    [-60, 60].forEach(k => {
      limb(c, [x + k - 20, 298], [x + k - 20, 226], 5, '#8a6a48');
      limb(c, [x + k + 20, 298], [x + k + 20, 226], 5, '#8a6a48');
      box(c, x + k - 28, 220, 56, 7, '#8a6a48', 2);
      for (let q = 0; q < 6; q++) disc(c, x + k - 24 + q * 9.6, 218 - (q % 2) * 5, 5, q % 2 ? '#ff8fb0' : '#4b9147');
    });
  },
  severndroog: (c, x) => {
    disc(c, x, 306, 210, '#5a9a48', 40);
    box(c, x - 46, 128, 92, 146, '#b98a5e');
    for (let y = 0; y < 9; y++) box(c, x - 46, 140 + y * 15, 92, 1.4, '#9c6f47');
    [-50, 50].forEach(k => {
      box(c, x + k - 15, 104, 30, 170, '#c99b6d');
      box(c, x + k - 18, 100, 36, 7, '#e3cfae');
      [-15, -3.5, 8].forEach(q => box(c, x + k + q, 91, 8, 10, '#e3cfae'));
      [122, 168, 214].forEach(y => box(c, x + k - 4, y, 8, 19, '#4a3f4e', 4));
    });
    box(c, x - 34, 122, 68, 7, '#e3cfae');
    [-32, -16, 0, 16].forEach(q => box(c, x + q + 3, 113, 9, 10, '#e3cfae'));
    [
      [150, 30],
      [200, 30],
    ].forEach(([y, h]) => {
      box(c, x - 13, y - 3, 26, h + 6, '#e3cfae', 12);
      box(c, x - 9, y, 18, h, '#4a3f4e', 9);
    });
    box(c, x - 14, 238, 28, 36, '#e3cfae', 13);
    box(c, x - 10, 243, 20, 31, '#5b3a24', 9);
    limb(c, [x, 113], [x, 74], 2.5, '#6b5b52');
    poly(
      c,
      [
        [x, 75],
        [x + 26, 81],
        [x, 88],
      ],
      '#8fc6f2',
    );
  },
  watertower: (c, x) => {
    disc(c, x, 306, 230, '#69a854', 34);
    poly(
      c,
      [
        [x - 34, 280],
        [x + 34, 280],
        [x + 28, 132],
        [x - 28, 132],
      ],
      '#a8573c',
    );
    poly(
      c,
      [
        [x + 8, 280],
        [x + 34, 280],
        [x + 28, 132],
        [x + 8, 132],
      ],
      '#8d4630',
    );
    [150, 184, 218].forEach(y => [-17, 0, 16].forEach(k => box(c, x + k - 3, y, 6, 18, '#f0dcb8', 3)));
    box(c, x - 40, 108, 80, 28, '#b96546');
    box(c, x - 43, 104, 86, 6, '#ead6b2');
    box(c, x - 43, 133, 86, 5, '#ead6b2');
    for (let k = 0; k < 6; k++) box(c, x - 34 + k * 12.4, 114, 6, 14, '#5b2d20', 3);
    poly(
      c,
      [
        [x - 42, 105],
        [x + 42, 105],
        [x, 48],
      ],
      '#596a72',
    );
    limb(c, [x, 52], [x, 36], 2.5, '#3f4c53');
    box(c, x - 9, 252, 18, 28, '#4a2a1c', 8);
    [-120, 104].forEach(k => {
      box(c, x + k - 34, 248, 68, 44, '#d8b48c');
      poly(
        c,
        [
          [x + k - 42, 249],
          [x + k + 42, 249],
          [x + k, 222],
        ],
        '#8a4b36',
      );
      [-20, 8].forEach(q => box(c, x + k + q, 258, 13, 14, '#8fb9cc', 2));
    });
  },
  cityview: (c, x, t) => {
    c.save();
    c.translate(x + 40, 92);
    c.scale(0.72, 0.72);
    c.globalAlpha = 0.7;
    MARKS.canary(c, 0, t);
    c.restore();
    c.save();
    c.translate(x - 150, 128);
    c.scale(0.56, 0.56);
    c.globalAlpha = 0.7;
    MARKS.stpauls(c, 0, t);
    c.restore();
    disc(c, x, 310, 340, '#78b85c', 44);
    box(c, x - 40, 276, 80, 6, '#7a5230');
    box(c, x - 40, 262, 80, 6, '#7a5230');
    [-32, 32].forEach(k => limb(c, [x + k, 262], [x + k, 298], 5, '#5b4636'));
    people(c, x + 74, 298, 1, t);
    people(c, x + 98, 298, 6, t + 1);
    people(c, x - 78, 298, 3, t + 2);
  },
  /* the altitude camp in Kenya */
  itenarch: (c, x) => {
    [-128, 128].forEach(k => {
      box(c, x + k - 13, 150, 26, 148, '#c8202f');
      box(c, x + k - 13, 196, 26, 34, '#17131f');
      box(c, x + k - 13, 230, 26, 68, '#0b7a3e');
      box(c, x + k - 13, 192, 26, 5, '#fff');
      box(c, x + k - 13, 228, 26, 5, '#fff');
    });
    box(c, x - 158, 112, 316, 62, '#fff6e2', 6);
    box(c, x - 158, 112, 316, 7, '#0b7a3e');
    box(c, x - 158, 167, 316, 7, '#c8202f');
    c.fillStyle = '#24102f';
    c.textAlign = 'center';
    c.font = '800 22px "Barlow Condensed","Arial Narrow",sans-serif';
    c.fillText('WELCOME TO ITEN', x, 140);
    c.font = '800 21px "Barlow Condensed","Arial Narrow",sans-serif';
    c.fillStyle = '#c8202f';
    c.fillText('HOME OF CHAMPIONS', x, 162);
  },
  tea: (c, x, t) => {
    disc(c, x, 312, 300, '#4f9f3e', 66);
    for (let q = 0; q < 6; q++)
      for (let k = -12; k < 13; k++) {
        const X = x + k * 21 + (q % 2) * 10,
          y = 262 + q * 7 + k * k * 0.09;
        if (y < 300) disc(c, X, y, 11, q % 2 ? '#6cc04a' : '#5bb043', 4.5);
      }
    [
      [-96, 2],
      [12, 4],
      [110, 1],
    ].forEach(([d, i]) => {
      people(c, x + d, 292, i * 4 + 1, t * 0.25);
      disc(c, x + d - 11, 262, 7, '#c99a4e', 9);
    });
  },
  farm: (c, x, t) => {
    [-120, -44].forEach((k, i) => {
      box(c, x + k - 26, 248, 52, 48, i ? '#c98a5a' : '#b9754a', 3);
      box(c, x + k - 7, 264, 14, 32, '#4a2a1c');
      poly(
        c,
        [
          [x + k - 42, 252],
          [x + k + 42, 252],
          [x + k, 206],
        ],
        '#c9a55a',
      );
      poly(
        c,
        [
          [x + k, 206],
          [x + k + 42, 252],
          [x + k + 10, 252],
        ],
        '#a9853f',
      );
    });
    for (let k = 0; k < 9; k++) {
      const X = x + 20 + k * 11;
      limb(c, [X, 298], [X, 250 + (k % 3) * 5], 3, '#5e9a34');
      limb(c, [X, 272], [X + 9, 262], 2.5, '#7fbf45');
      limb(c, [X, 280], [X - 8, 270], 2.5, '#7fbf45');
      disc(c, X, 249 + (k % 3) * 5, 2.4, '#ffd23d', 5);
    }
    [
      [142, '#fff', '#2a1c18'],
      [192, '#a9582f', '#7f3d1e'],
    ].forEach(([d, f, p], i) => {
      const nod = Math.max(0, Math.sin(t * 0.8 + i * 2)) * 7,
        X = x + d;
      [-16, -10, 10, 16].forEach(k => limb(c, [X + k, 280], [X + k, 299], 4, f));
      disc(c, X, 272, 23, f, 11);
      disc(c, X - 6, 269, 8, p, 5);
      disc(c, X + 9, 275, 5, p, 4);
      limb(c, [X + 19, 268], [X + 29, 262 + nod], 8, f);
      disc(c, X + 33, 263 + nod, 7, f, 5);
      limb(c, [X + 29, 258 + nod], [X + 27, 251 + nod], 2, '#e8dcc2');
      limb(c, [X + 34, 258 + nod], [X + 37, 251 + nod], 2, '#e8dcc2');
    });
  },
  rift: (c, x) => {
    [
      ['#b9c6de', 172, 360],
      ['#9fb3c9', 196, 330],
      ['#8fae96', 220, 300],
    ].forEach(([f, y, w], q) => {
      const p = [[x - w, 300]];
      for (let k = 0; k <= 12; k++)
        p.push([
          x - w * 0.86 + k * w * 0.143,
          Math.min(298, y + (k % 3) * 9 - (k % 2) * 7 + Math.max(0, Math.abs(k - 6) - 2) * 26),
        ]);
      p.push([x + w, 300]);
      poly(c, p, f);
    });
    disc(c, x + 40, 268, 92, '#d5ecf5', 7);
    poly(
      c,
      [
        [x - 330, 300],
        [x - 300, 216],
        [x - 236, 212],
        [x - 214, 246],
        [x - 170, 254],
        [x - 150, 300],
      ],
      '#a4582f',
    );
    poly(
      c,
      [
        [x - 300, 216],
        [x - 236, 212],
        [x - 230, 221],
        [x - 302, 225],
      ],
      '#6fae4d',
    );
    poly(
      c,
      [
        [x + 170, 300],
        [x + 190, 248],
        [x + 240, 240],
        [x + 262, 206],
        [x + 318, 212],
        [x + 340, 300],
      ],
      '#b5653a',
    );
    poly(
      c,
      [
        [x + 262, 206],
        [x + 318, 212],
        [x + 321, 222],
        [x + 257, 215],
      ],
      '#6fae4d',
    );
    box(c, x - 78, 250, 156, 24, '#7a4a2a', 4);
    c.fillStyle = '#fff6e2';
    c.textAlign = 'center';
    c.font = '800 17px "Barlow Condensed","Arial Narrow",sans-serif';
    c.fillText('GREAT RIFT VALLEY', x, 268);
    [-60, 60].forEach(k => limb(c, [x + k, 274], [x + k, 299], 5, '#5b3a24'));
  },
  giraffes: (c, x, t) => {
    acacia(c, x - 6, 298, 1.35);
    [
      [-116, 1, 1],
      [104, 0.9, -1],
      [168, 0.62, -1],
    ].forEach(([d, s, way], i) => {
      const sway = Math.sin(t * 0.9 + i * 2) * 3;
      c.save();
      c.translate(x + d, 299);
      c.scale(s * way, s);
      [-19, -12, 13, 20].forEach(k => limb(c, [k, -52], [k, 0], 5, '#e2b765'));
      disc(c, 0, -60, 27, '#ecc478', 14);
      poly(
        c,
        [
          [10, -66],
          [26, -56],
          [47 + sway, -134],
          [38 + sway, -138],
        ],
        '#ecc478',
      );
      disc(c, 50 + sway, -140, 12, '#ecc478', 6);
      [40, 45].forEach(k => {
        limb(c, [k + sway, -144], [k + sway, -154], 2, '#8a5630');
        disc(c, k + sway, -155, 2, '#5b3a24');
      });
      disc(c, 49 + sway, -142, 1.6, '#24102f');
      [
        [-16, -64],
        [-6, -56],
        [4, -66],
        [13, -58],
        [-8, -68],
        [24, -80],
        [29, -95],
        [34, -110],
        [38, -124],
      ].forEach(([a, b]) => disc(c, a + (b < -75 ? sway * 0.6 : 0), b, 4.4, '#a9662c', 3.8));
      limb(c, [-25, -62], [-31, -38], 2.4, '#a9662c');
      c.restore();
    });
  },
  elephants: (c, x, t) => {
    disc(c, x + 10, 298, 230, '#6fb0c4', 9);
    acacia(c, x + 172, 298, 1.1);
    [
      [-104, 1.15],
      [6, 1],
      [86, 0.55],
    ].forEach(([d, s], i) => {
      const w = Math.sin(t * 1.3 + i * 1.7) * 5,
        f = i % 2 ? '#8b8a96' : '#7d7c89';
      c.save();
      c.translate(x + d, 297);
      c.scale(s, s);
      [-26, -13, 12, 25].forEach(k => limb(c, [k, -32], [k, -4], 12, f));
      disc(c, 0, -46, 39, f, 25);
      disc(c, 36, -58, 19, f, 18);
      disc(c, 24, -57, 13 + w * 0.4, '#6b6a77', 17);
      c.beginPath();
      c.moveTo(50, -56);
      c.quadraticCurveTo(64, -34, 56 + w, -8);
      c.lineWidth = 8;
      c.strokeStyle = f;
      c.stroke();
      limb(c, [47, -46], [60, -39], 4, '#fff6e2');
      disc(c, 42, -63, 2, '#24102f');
      limb(c, [-38, -54], [-44, -32], 3, '#6b6a77');
      c.restore();
    });
  },
  school: (c, x, t) => {
    box(c, x - 110, 226, 220, 66, '#f0d9a8');
    poly(
      c,
      [
        [x - 126, 228],
        [x + 126, 228],
        [x + 104, 200],
        [x - 104, 200],
      ],
      '#4f7f93',
    );
    box(c, x - 110, 264, 220, 28, '#2f7fb0');
    for (let k = 0; k < 4; k++) box(c, x - 94 + k * 54, 238, 26, 20, '#6b8ea0', 2);
    box(c, x - 13, 240, 26, 52, '#7a4a2a');
    limb(c, [x + 148, 298], [x + 148, 170], 3, '#6b5b4a');
    [
      ['#17131f', 172],
      ['#fff', 181],
      ['#c8202f', 183],
      ['#fff', 192],
      ['#0b7a3e', 194],
    ].forEach(([f, y], i) => box(c, x + 150, y + Math.sin(t * 4) * 1.5, 44, i % 2 ? 2 : 9, f));
    for (let k = 0; k < 9; k++) {
      const X = x - 118 + k * 28,
        y = 299 - Math.abs(Math.sin(t * 5 + k)) * 6;
      c.save();
      c.translate(X, y);
      c.scale(0.72, 0.72);
      limb(c, [0, -4], [0, -20], 8, '#3a3346');
      limb(c, [0, -24], [0, -36], 13, k % 2 ? '#2f7fd0' : '#c8202f');
      limb(c, [4, -38], [12, -56], 4, '#6d4630');
      limb(c, [-4, -38], [-12, -56], 4, '#6d4630');
      disc(c, 0, -50, 7, k % 3 ? '#5c3a28' : '#7a4c32');
      c.restore();
    }
  },
};
/* a flat-topped acacia tree */
export const acacia = (c, x, y, s) => {
  limb(c, [x, y], [x + 2 * s, y - 44 * s], 7 * s, '#6b4a2c');
  [
    [-34, -70],
    [-10, -76],
    [18, -76],
    [40, -68],
  ].forEach(([a, b]) => limb(c, [x + 2 * s, y - 42 * s], [x + a * s, y + b * s], 3.4 * s, '#6b4a2c'));
  [
    [-26, -74, 34, 8],
    [24, -76, 40, 9],
    [0, -84, 40, 9],
  ].forEach(([a, b, r, q], i) => disc(c, x + a * s, y + b * s, r * s, i === 2 ? '#7ba63f' : '#5f8a34', q * s));
};
export const KENYA = {
  id: 'kenya',
  name: 'Iten, Kenya',
  kenya: true,
  sky: ['#3f9fe0', '#fdebc4'],
  path: '#c2663a',
  verge: '#c9a24e',
  marks: [
    ['Iten', 'Under the arch at Iten, the Home of Champions.', 'itenarch'],
    ['Tea fields', 'Bright green tea fields, high in the hills.', 'tea'],
    ['Farms', 'Past the farms on the red dirt road.', 'farm'],
    ['Great Rift Valley', 'Wow! The Great Rift Valley is spread out below.', 'rift'],
    ['Giraffes', 'Giraffes under the acacia trees!', 'giraffes'],
    ['Elephants', 'Elephants at the waterhole. Give them plenty of room.', 'elephants'],
    ['School', 'The whole school has come out to cheer you home!', 'school'],
  ],
};
/* the hills for the threshold session, near the club's home in Eltham */
export const HILLS = {
  id: 'oxleas',
  name: 'Oxleas Wood',
  wood: true,
  sky: ['#69b4e6', '#f7efdc'],
  path: '#b39a7c',
  verge: '#5c9a49',
  marks: [
    ['Oxleas Meadows', 'Off across Oxleas Meadows, past the café.', 'cafe'],
    ['Rose garden', 'Through the rose garden. Breathe deep and steady.', 'roses'],
    ['Severndroog Castle', 'There is Severndroog Castle, hidden in the woods.', 'severndroog'],
    ['Shooters Hill water tower', 'The old water tower on top of Shooters Hill.', 'watertower'],
    ['View of London', 'All of London is spread out below you!', 'cityview'],
  ],
};
/* the routes, in the order they come round. river: the Thames is in view all the way. */
export const ROUTES = [
  {
    id: 'thames',
    name: 'Thames Path',
    river: true,
    sky: ['#5aaee6', '#e4f3fa'],
    path: '#b9b2a6',
    verge: '#8f897e',
    marks: [
      ['Big Ben', 'Big Ben and the Houses of Parliament are across the river.', 'bigben'],
      ['London Eye', 'Right under the London Eye. What a view!', 'eye'],
      ['St Paul’s Cathedral', 'There is the dome of St Paul’s Cathedral.', 'stpauls'],
      ['Tower of London', 'The Tower of London, nearly a thousand years old.', 'tower'],
      ['Tower Bridge', 'Tower Bridge! Relax your shoulders and enjoy it.', 'towerbridge'],
      ['Canary Wharf', 'The towers of Canary Wharf are shining.', 'canary'],
      ['Cutty Sark', 'Passing the Cutty Sark in Greenwich.', 'cutty'],
      ['The O2', 'The O2 is ahead. Nearly home!', 'o2'],
    ],
  },
  {
    id: 'greenwich',
    name: 'Greenwich Park',
    sky: ['#6bb8ea', '#eef7f4'],
    path: '#b7ab98',
    verge: '#5f9f4b',
    marks: [
      ['Old Royal Naval College', 'The twin domes of the Old Royal Naval College.', 'naval'],
      ['Queen’s House', 'The bright white Queen’s House.', 'queens'],
      ['Boating lake', 'Pedal boats out on the boating lake.', 'lake'],
      ['Royal Observatory', 'Up the hill to the Royal Observatory, home of the Prime Meridian.', 'observatory'],
      ['General Wolfe statue', 'General Wolfe has the best view in London.', 'wolfe'],
      ['Bandstand', 'Smooth and easy past the bandstand.', 'bandstand'],
      ['Deer', 'Shh! The deer are watching you go by.', 'deer'],
    ],
  },
  {
    id: 'battersea',
    name: 'Battersea Park',
    sky: ['#79bde8', '#fbeedd'],
    path: '#bcae9c',
    verge: '#68a653',
    marks: [
      ['Albert Bridge', 'Pretty pink Albert Bridge, covered in lights.', 'albertbridge'],
      ['Peace Pagoda', 'The Peace Pagoda. Breathe in, breathe out.', 'pagoda'],
      ['Fountains', 'Feel the spray from the fountains!', 'fountains'],
      ['Bandstand', 'Round the bandstand, nice and relaxed.', 'bandstand'],
      ['Boating lake', 'The boating lake is busy today.', 'lake'],
      ['Children’s Zoo', 'The meerkats have come out to cheer.', 'zoo'],
      ['Battersea Power Station', 'The four chimneys of Battersea Power Station. Almost there!', 'power'],
    ],
  },
  {
    id: 'hyde',
    name: 'Hyde Park',
    sky: ['#62b1ea', '#eaf6fb'],
    path: '#b5aa9a',
    verge: '#62a550',
    marks: [
      ['Marble Arch', 'Starting out past Marble Arch.', 'marblearch'],
      ['The Serpentine', 'Boats and swans on the Serpentine.', 'lake'],
      ['Serpentine Bridge', 'Along by the Serpentine Bridge.', 'serpbridge'],
      ['Diana Memorial Fountain', 'The Diana Memorial Fountain. That water looks lovely.', 'diana'],
      ['Albert Memorial', 'The golden Albert Memorial.', 'memorial'],
      ['Royal Albert Hall', 'The Royal Albert Hall. Take a bow!', 'alberthall'],
      ['Rotten Row', 'Horses trotting along Rotten Row.', 'horses'],
      ['Wellington Arch', 'Wellington Arch is the finish. Well run!', 'wellington'],
    ],
  },
];
/* p: how much of the run is done, from 0 to 1. The landmarks are spread evenly, and each reaches the middle of the picture in turn. */
export const markAt = (R, p) => p * R.marks.length - 0.5;
export const drawRoute = (c, w, R, off, t, p) => {
  const g = c.createLinearGradient(0, 0, 0, 270);
  g.addColorStop(0, R.sky[0]);
  g.addColorStop(1, R.sky[1]);
  c.fillStyle = g;
  c.fillRect(0, 0, w, 420);
  disc(c, w * 0.16, 128, 23, '#fff6c9');
  along(w, off * 0.02 + t * 5, 270, 90, (x, i) => cloud(c, x, 50 + rnd(i) * 62, 0.8 + rnd(i + 9) * 0.6));
  if (R.river) {
    along(w, off * 0.06, 64, 60, (x, i) => {
      const h = 18 + rnd(i) * 44;
      box(c, x, 252 - h, 56, h, ['#b9cbd8', '#c8d5de', '#adc2d1'][i % 3 < 0 ? 0 : i % 3]);
      for (let y = 6; y < h - 6; y += 10) box(c, x + 6, 252 - h + y, 44, 3, '#dfe9ef');
    });
    along(w, off * 0.1, 46, 30, (x, i) => disc(c, x, 250, 24 + rnd(i) * 8, '#5f9a66', 10));
    box(c, 0, 250, w, 4, '#8b8375');
    box(c, 0, 254, w, 48, '#5f96ae');
    along(w, off * 0.3 + t * 9, 74, 40, (x, i) => box(c, x, 260 + rnd(i) * 32, 36, 2, '#a9d0de'));
  } else if (R.kenya) {
    along(w, off * 0.03, 210, 190, (x, i) =>
      poly(
        c,
        [
          [x - 190, 262],
          [x - 60, 196 + rnd(i) * 26],
          [x + 40, 190 + rnd(i + 5) * 22],
          [x + 190, 262],
        ],
        i % 2 ? '#a9bdd6' : '#b9c8dc',
      ),
    );
    along(w, off * 0.07, 150, 150, (x, i) => disc(c, x, 268, 130, i % 2 ? '#8fb070' : '#9dba74', 26 + rnd(i) * 14));
    box(c, 0, 262, w, 60, '#a9b85c');
    along(w, off * 0.16, 170, 80, (x, i) => acacia(c, x + rnd(i) * 60, 282, 0.55 + rnd(i + 3) * 0.3));
    box(c, 0, 282, w, 24, '#bfae55');
  } else {
    along(w, off * 0.06, 54, 50, (x, i) => tree(c, x, 262, 0.7 + rnd(i) * 0.3, '#7fb48a', '#6aa379'));
    box(c, 0, 254, w, 60, '#7fbd63');
    along(w, off * 0.14, R.wood ? 58 : 96, 60, (x, i) =>
      tree(
        c,
        x,
        276,
        0.85 + rnd(i + 3) * 0.45,
        ['#4f9a4c', '#6aa845', '#c98f35'][Math.floor(rnd(i + 8) * 2.4)],
        ['#3a7f3f', '#528f39', '#a9702a'][Math.floor(rnd(i + 8) * 2.4)],
      ),
    );
    box(c, 0, 276, w, 30, '#6fb256');
  }
  /* boats go behind the landmarks on this side of the river and in front of those on the far bank */
  const near = ['eye', 'cutty', 'o2'],
    gap = Math.max(520, w * 0.8),
    at = markAt(R, p),
    put = side =>
      R.marks.forEach(([, , k], i) => {
        const x = w * 0.58 + (i - at) * gap;
        if (R.river && near.includes(k) !== side) return;
        if (x > -380 && x < w + 380) MARKS[k](c, x, t);
      });
  put(false);
  if (R.river) {
    along(w, off * 0.22 - t * 12, 900, 90, (x, i) => {
      if (i % 2) {
        poly(
          c,
          [
            [x, 280],
            [x + 92, 280],
            [x + 84, 295],
            [x + 8, 295],
          ],
          '#23314a',
        );
        box(c, x + 14, 266, 62, 14, '#fff', 3);
        for (let k = 0; k < 5; k++) box(c, x + 19 + k * 11, 270, 7, 5, '#7fb4d6');
      } else {
        poly(
          c,
          [
            [x, 286],
            [x + 54, 286],
            [x + 46, 296],
            [x + 6, 296],
          ],
          '#b5452f',
        );
        limb(c, [x + 26, 286], [x + 26, 244], 2.5, '#6b4630');
        poly(
          c,
          [
            [x + 28, 246],
            [x + 50, 280],
            [x + 28, 280],
          ],
          '#fff6e2',
        );
      }
    });
    put(true);
  }
  box(c, 0, 300, w, 120, R.verge);
  box(c, 0, 322, w, 84, R.path);
  along(w, off, 88, 70, (x, i) =>
    R.river ? limb(c, [x, 322], [x - 22, 406], 1.6, '#00000014') : disc(c, x, 330 + rnd(i) * 70, 14, '#00000010', 2),
  );
  box(c, 0, 320, w, 3, '#ffffff55');
  box(c, 0, 405, w, 3, '#00000018');
  if (R.river) {
    along(w, off * 0.8, 44, 10, x => limb(c, [x, 294], [x, 316], 3, '#3d4a57'));
    box(c, 0, 293, w, 4, '#3d4a57');
  } else if (R.kenya)
    return along(w, off * 0.8, 120, 40, (x, i) => {
      if (i % 3) for (let k = -3; k < 4; k++) limb(c, [x, 318], [x + k * 5, 304 - rnd(i + k + 9) * 9], 2, '#a88a35');
      else {
        disc(c, x, 316, 13, '#8f5a3a', 7);
        disc(c, x + 9, 318, 8, '#a56b46', 5);
      }
    });
  else
    along(w, off * 0.8, 34, 10, (x, i) => {
      const f = ['#fff', '#ffd23d', '#ff8fb0'][Math.floor(rnd(i) * 3)];
      disc(c, x, 308 + rnd(i + 4) * 7, 2.4, f);
    });
  along(w, off * 0.8, 470, 60, (x, i) => {
    if (i % 2) {
      limb(c, [x, 318], [x, 196], 5, '#27323d');
      disc(c, x, 188, 10, '#fff7cf', 12);
      limb(c, [x - 7, 176], [x + 7, 176], 4, '#27323d');
    } else {
      box(c, x - 34, 296, 68, 5, '#7a5230');
      box(c, x - 34, 284, 68, 5, '#7a5230');
      [-28, 28].forEach(k => limb(c, [x + k, 284], [x + k, 316], 4, '#27323d'));
    }
  });
};
/* the drink sign: a big round road sign with a bottle or a gel on it. k runs from 1 down to 0 as the time to drink runs out. */
export const drawBottle = (c, x, y, s, gel) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  if (gel) {
    poly(
      c,
      [
        [-5, -9],
        [5, -9],
        [6, 10],
        [-6, 10],
      ],
      '#ff4f8b',
    );
    box(c, -2.4, -13, 4.8, 5, '#ffd23d');
    box(c, -5.4, 0, 10.8, 4, '#fff');
  } else {
    box(c, -5.5, -7, 11, 18, '#39a8f0', 3);
    box(c, -2.6, -13, 5.2, 6, '#fff', 1.5);
    box(c, -5.5, 0, 11, 4, '#fff');
  }
  c.restore();
};
export const drawDrinkSign = (c, x, y, k, gel, t) => {
  const s = 1 + 0.05 * Math.sin(t * 9);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  disc(c, 0, 0, 45, '#fff');
  disc(c, 0, 0, 40, '#1259b8');
  c.beginPath();
  c.arc(0, 0, 45, -TAU / 4, -TAU / 4 + TAU * k);
  c.lineWidth = 7;
  c.strokeStyle = '#eaff3d';
  c.stroke();
  drawBottle(c, 0, -9, 1.35, gel);
  c.fillStyle = '#fff';
  c.font = '800 21px "Barlow Condensed","Arial Narrow",sans-serif';
  c.textAlign = 'center';
  c.fillText('DRINK', 0, 30);
  c.restore();
};
/* a yellow warning sign for the next hill. up is false for a downhill. */
export const drawHillSign = (c, x, y, up, t) => {
  const s = 1 + 0.05 * Math.sin(t * 9);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  poly(
    c,
    [
      [0, -50],
      [50, 38],
      [-50, 38],
    ],
    '#d3202f',
  );
  poly(
    c,
    [
      [0, -34],
      [37, 30],
      [-37, 30],
    ],
    '#fff',
  );
  poly(
    c,
    up
      ? [
          [-26, 25],
          [26, 25],
          [26, -2],
        ]
      : [
          [-26, 25],
          [26, 25],
          [-26, -2],
        ],
    '#24102f',
  );
  box(c, -50, 43, 100, 24, '#24102f', 6);
  c.fillStyle = '#fff';
  c.textAlign = 'center';
  c.font = '800 20px "Barlow Condensed","Arial Narrow",sans-serif';
  c.fillText(up ? 'UPHILL' : 'DOWNHILL', 0, 62);
  c.restore();
};
/* the sign for the leaders speeding up */
export const drawSurgeSign = (c, x, y, t) => {
  const s = 1 + 0.05 * Math.sin(t * 9);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  disc(c, 0, -4, 44, '#24102f');
  disc(c, 0, -4, 38, '#ff7a1a');
  [-22, -4, 14].forEach(k =>
    poly(
      c,
      [
        [k - 5, -24],
        [k + 4, -24],
        [k + 16, -4],
        [k + 4, 16],
        [k - 5, 16],
        [k + 7, -4],
      ],
      '#fff',
    ),
  );
  box(c, -50, 43, 100, 24, '#24102f', 6);
  c.fillStyle = '#fff';
  c.textAlign = 'center';
  c.font = '800 20px "Barlow Condensed","Arial Narrow",sans-serif';
  c.fillText('SPEED UP', 0, 62);
  c.restore();
};

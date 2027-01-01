/* ARTWORK: everything is drawn on canvas. drawRunner draws the athlete, drawScene draws a course, drawFinale draws the award night. */
import { drawBottle } from './routes.js';
import { flagShield, flagStripes } from '../challenges/camp/party.js';
import { drawEars, drawPack, drawStraps, drawWrist, shoePattern, trimPattern, vestPattern } from '../shows/streak.js';

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const rnd = i => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const TAU = Math.PI * 2;

/* how much detail the device can draw smoothly: 2 is everything, 1 leaves out the finest lines, 0 also uses plain colours and a smaller picture. It starts at 2 and only drops when frames keep arriving late. */
let DETAIL = 2;
const pace = { cv: null, last: 0, n: 0, late: 0 };
const watchPace = cv => {
  const now = performance.now(),
    gap = now - pace.last;
  if (pace.cv !== cv || gap > 250) {
    pace.cv = cv;
    pace.n = pace.late = 0;
  } else if (gap > 4) {
    pace.n++;
    if (gap > 26) pace.late++;
    if (pace.n >= 30) {
      if (DETAIL && pace.late > 15) DETAIL--;
      pace.n = pace.late = 0;
    }
  }
  if (gap > 4) pace.last = now;
};
/* size a canvas for the screen; drawing units are 420 tall */
export const fit = (cv, tall = 420) => {
  watchPace(cv);
  const r = cv.getBoundingClientRect(),
    d = Math.min(
      [1.5, 2, 3][DETAIL],
      Math.max(1.5, devicePixelRatio || 1),
      Math.max(1, Math.sqrt([1e6, 1.8e6, 2.6e6][DETAIL] / Math.max(1, r.width * r.height))),
    ),
    w = Math.round(r.width * d),
    h = Math.round(r.height * d);
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  const c = cv.getContext('2d'),
    k = h / tall || 1;
  c.setTransform(k, 0, 0, k, 0, 0);
  c.lineCap = c.lineJoin = 'round';
  return { c, w: w / k, h: tall };
};
export const poly = (c, pts, f) => {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.closePath();
  c.fillStyle = f;
  c.fill();
};
export const box = (c, x, y, w, h, f, r = 0) => {
  c.beginPath();
  if (r) c.roundRect(x, y, w, h, r);
  else c.rect(x, y, w, h);
  c.fillStyle = f;
  c.fill();
};
export const disc = (c, x, y, r, f, ry = r) => {
  c.beginPath();
  c.ellipse(x, y, r, ry, 0, 0, TAU);
  c.fillStyle = f;
  c.fill();
};
export const limb = (c, a, b, w, f) => {
  c.beginPath();
  c.moveTo(a[0], a[1]);
  c.lineTo(b[0], b[1]);
  c.lineWidth = w;
  c.strokeStyle = f;
  c.stroke();
};
export const star = (c, x, y, r, f) =>
  poly(
    c,
    Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * TAU - TAU / 4,
        q = i & 1 ? r * 0.45 : r;
      return [x + Math.cos(a) * q, y + Math.sin(a) * q];
    }),
    f,
  );
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/* look: { vest, shorts, tier, shoe, fit 0..1, skin, hair, cup } ; pose 'run' or 'win' ; s = 1 is about 110 units tall */
/* older runners' hair turns mostly silver, keeping a hint of the chosen colour */
const silver = h =>
  'rgb(' +
  [1, 3, 5].map((i, k) => Math.round(parseInt(h.slice(i, i + 2), 16) * 0.3 + [200, 200, 208][k] * 0.7)).join() +
  ')';
/* one shoe, ankle at 0,0 and toe to the right. Each step up has a taller, more sculpted sole. */
const SOLE = [2.5, 3.6, 4.7, 5.8, 6, 7.4];
export const drawShoe = (c, tier, col, design) => {
  const g = design || DESIGNS[0],
    th = SOLE[tier],
    id = tier ? g.id : 'plain',
    d = g.d;
  const upper = () => {
    c.beginPath();
    c.moveTo(-6, 1);
    c.quadraticCurveTo(-7, -6, -1, -5);
    c.quadraticCurveTo(5, -4, 11, 0);
    c.quadraticCurveTo(14, 2, 12, 4);
    c.lineTo(-6, 4);
    c.closePath();
  };
  c.save();
  upper();
  c.fillStyle = col;
  c.fill();
  c.clip();
  if (id === 'fade') {
    const q = c.createLinearGradient(-5, 0, 11, 0);
    q.addColorStop(0, col);
    q.addColorStop(0.35, col);
    q.addColorStop(1, d);
    c.fillStyle = q;
    c.fillRect(-9, -8, 26, 14);
  }
  if (id === 'skin') {
    box(c, -9, -8, 26, 14, 'rgba(255,255,255,.5)');
    for (let k = -10; k < 18; k += 2.2) {
      limb(c, [k, -7], [k + 6, 5], 0.45, col);
      limb(c, [k + 6, -7], [k, 5], 0.45, col);
    }
  }
  if (id === 'retro') {
    poly(
      c,
      [
        [-8, -7],
        [-2.5, -7],
        [-0.5, 5],
        [-8, 5],
      ],
      d,
    );
    poly(
      c,
      [
        [7, -3],
        [16, 0],
        [16, 5],
        [6, 5],
      ],
      d,
    );
    limb(c, [-1, 3.2], [7, 0.6], 1.3, d);
    limb(c, [0, 0.6], [6, -1.6], 1.3, d);
  }
  if (id === 'bolt')
    poly(
      c,
      [
        [-4, 3.6],
        [1.4, -1.2],
        [2.2, 0.8],
        [9.5, -0.6],
        [3.4, 3.4],
        [2.6, 1.7],
      ],
      d,
    );
  if (id === 'zebra')
    for (let k = -6; k < 14; k += 3.4)
      poly(
        c,
        [
          [k, -7],
          [k + 1.7, -7],
          [k + 0.4, -1],
          [k + 2.4, 5],
          [k + 0.9, 5],
          [k - 1, -1],
        ],
        d,
      );
  if (id === 'check')
    for (let x = 0; x < 12; x++) for (let y = 0; y < 6; y++) if ((x + y) % 2) box(c, -8 + x * 2, -7 + y * 2, 2, 2, d);
  if (id === 'splash')
    [
      [-4, -2, 2.2],
      [0, 1.4, 1.5],
      [3, -2, 1.7],
      [6.5, 1, 2.1],
      [10, 2.4, 1.3],
      [-1.6, -4, 1],
      [4, 3, 1],
    ].forEach(([x, y, r], k) => disc(c, x, y, r, k % 3 === 1 ? '#ffd23d' : d));
  shoePattern(c, id);
  if (tier && ['plain', 'fade', 'skin'].includes(id)) limb(c, [-2, 2], [5, -1.4], 1.6, tier > 2 ? '#16121c' : '#fff');
  c.restore();
  if (col === '#ffffff' || !tier || id === 'skin') {
    upper();
    c.strokeStyle = '#6c6474';
    c.lineWidth = 0.7;
    c.stroke();
  }
  if (tier)
    [
      [0.4, -4.5],
      [2.6, -3.9],
      [4.8, -3],
    ].forEach(([x, y]) => limb(c, [x, y], [x + 1.3, y + 1.7], 0.8, '#fff'));
  /* light on top of the shoe, shade underneath, laces and a heel tab */
  if (DETAIL) {
    c.save();
    upper();
    c.clip();
    {
      const q = c.createLinearGradient(0, -5, 0, 4);
      q.addColorStop(0, 'rgba(255,255,255,.32)');
      q.addColorStop(0.5, 'rgba(255,255,255,0)');
      q.addColorStop(1, 'rgba(20,8,28,.3)');
      c.fillStyle = q;
      c.fillRect(-9, -8, 26, 14);
    }
    curve(c, [-5.6, -2.6], [-3, -0.6], [-1.4, -4.6], 0.5, 'rgba(20,8,28,.35)');
    curve(c, [8, -1.6], [7.4, 1.4], [9.4, 3.6], 0.4, 'rgba(20,8,28,.28)');
    c.restore();
  }
  curve(c, [-6.1, -0.6], [-6.5, -3.2], [-4.6, -4.4], 0.9, tier ? 'rgba(22,18,28,.75)' : '#7d7585');
  /* sole */
  const back = [-7, -9, -10, -11, -10.5, -13.5][tier];
  c.beginPath();
  c.moveTo(tier ? back + 1 : -8, 3);
  c.lineTo(12, 3);
  c.quadraticCurveTo(16, 2.4, 12.4, 3 + th * 0.8);
  if (tier === 4) {
    c.quadraticCurveTo(9, 3 + th * 1.15, 6, 3 + th);
    c.quadraticCurveTo(1.5, 3 + th * 0.35, -3, 3 + th);
    c.lineTo(-8, 3 + th);
  } else if (tier === 5) {
    c.quadraticCurveTo(9, 3 + th * 1.15, 4.5, 3 + th);
    c.lineTo(2.6, 3 + th * 0.6);
    c.lineTo(-0.4, 3 + th);
    c.lineTo(-8, 3 + th);
    c.quadraticCurveTo(-9, 3 + th * 0.5, back, 3 + th * 0.35);
  } else c.lineTo(-7, 3 + th);
  c.closePath();
  {
    const m = tier ? g.sole : '#d8d8d8',
      q = c.createLinearGradient(0, 3, 0, 3 + th);
    q.addColorStop(0, m);
    q.addColorStop(0.6, m);
    q.addColorStop(1, /^#[0-9a-f]{6}$/i.test(m) ? tint(m, 0.72) : m);
    c.fillStyle = q;
  }
  c.fill();
  if (tier) {
    c.strokeStyle = 'rgba(22,18,28,.35)';
    c.lineWidth = 0.4;
    c.stroke();
  }
  if (tier) {
    c.beginPath();
    c.moveTo(-7, 4.4 + th / 3);
    c.quadraticCurveTo(4, 3 + th * 0.75, 12, 4);
    c.strokeStyle = '#16121c';
    c.lineWidth = 1.2;
    c.stroke();
  }
  if (tier === 5) limb(c, [-9.5, 4.4], [-3, 4.2], 1.1, col === '#ffffff' ? '#ff3d7f' : col);
};
/* the same drawing as a picture for the shop */
const shoePics = {};
export const shoePic = (tier, col, design) => {
  const key = [tier, col, design && design.id].join();
  if (!shoePics[key]) {
    const v = document.createElement('canvas');
    v.width = 280;
    v.height = 180;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    c.translate(132, 78);
    c.scale(9, 9);
    drawShoe(c, tier, col, design);
    shoePics[key] = v.toDataURL();
  }
  return `<img src="${shoePics[key]}" alt="">`;
};

/* sunglasses and hats, drawn in head units: the face is centred on 0,0 and looks right */
const mixTint = (h, k) =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.max(
        0,
        Math.min(
          255,
          Math.round(
            k < 1 ? parseInt(h.slice(i, i + 2), 16) * k : 255 - (255 - parseInt(h.slice(i, i + 2), 16)) * (2 - k),
          ),
        ),
      )
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
export const tints = new Map(),
  tint = (h, k) => {
    const key = h + k;
    let v = tints.get(key);
    if (!v) tints.set(key, (v = mixTint(h, k)));
    return v;
  };
/* the sunglasses won with the four fastest awards */
/* the art for the four stretch awards is filled in by legends.js */
export const PRIZE_VESTS = {},
  PRIZE_CAPES = {},
  PRIZE_TRIMS = {},
  PRIZE_HATS = {};
export const PRIZE_GLASSES = {
  kenya: c => {
    limb(c, [-5, -1.8], [3, -2], 2, '#0b7a3b');
    disc(c, 7, -1, 6.6, '#fff');
    disc(c, 7, -1, 5.8, '#c8202f');
    disc(c, 7, -1, 4.2, '#17131f');
    limb(c, [5, -2.6], [7.4, -3.6], 1.1, '#fff');
    star(c, 11.6, -5.6, 2.2, '#ffd23d');
  },
  shutter: c => {
    limb(c, [-5, -1.8], [3, -2], 2, '#eaff3d');
    poly(
      c,
      [
        [1, -5],
        [13.4, -4.4],
        [12.6, 2.4],
        [2, 2.6],
      ],
      '#ff2bd6',
    );
    [-3, -0.9, 1.1].forEach(y => limb(c, [2.4, y], [12.4, y + 0.2], 0.8, '#1d1440'));
    c.strokeStyle = '#eaff3d';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(1, -5);
    c.lineTo(13.4, -4.4);
    c.lineTo(12.6, 2.4);
    c.lineTo(2, 2.6);
    c.closePath();
    c.stroke();
  },
  goggles: c => {
    limb(c, [-11, -2.4], [4, -1.8], 3, '#7a2fe0');
    disc(c, 7.4, -0.8, 6, '#e9edf7');
    const g = c.createLinearGradient(3, -5, 11, 4);
    g.addColorStop(0, '#4fe3ff');
    g.addColorStop(0.5, '#a35bff');
    g.addColorStop(1, '#ff8a3d');
    disc(c, 7.4, -0.8, 4.7, g);
    star(c, 9, -2.4, 1.6, '#fff');
    disc(c, 5.4, 1, 0.7, '#fff');
  },
  flame: c => {
    limb(c, [-5, -1.6], [3, -1.8], 1.8, '#94081f');
    poly(
      c,
      [
        [1.6, 2.6],
        [0.4, -2.6],
        [2.6, -8.6],
        [4.8, -4.4],
        [7, -10.4],
        [9.2, -4.8],
        [12, -8.2],
        [13.4, -2],
        [12, 2.6],
        [7, 4],
      ],
      '#ff5a1f',
    );
    poly(
      c,
      [
        [3.2, 1.8],
        [2.8, -1.6],
        [4.4, -4],
        [6, -1.8],
        [7.4, -5.4],
        [9, -1.8],
        [11, -3.6],
        [11.2, 1.6],
        [7, 2.8],
      ],
      '#ffd23d',
    );
    limb(c, [4, 0.6], [10.6, 0.6], 2.2, '#3a0a10');
  },
  diamond: c => {
    limb(c, [-5, -1.8], [3, -2], 2, '#ffcf33');
    poly(
      c,
      [
        [7, -7.4],
        [14, -1.4],
        [7, 5.4],
        [0, -1.4],
      ],
      '#ffcf33',
    );
    poly(
      c,
      [
        [7, -5.6],
        [12, -1.4],
        [7, 3.6],
        [2, -1.4],
      ],
      '#8df3ff',
    );
    poly(
      c,
      [
        [7, -5.6],
        [9, -1.4],
        [7, 3.6],
        [5, -1.4],
      ],
      '#d8fbff',
    );
    star(c, 11.6, -5, 2, '#fff');
  },
};
const drawGlasses = (c, style, col) => {
  if (PRIZE_GLASSES[style]) return PRIZE_GLASSES[style](c);
  const frame = style === 'aviator' ? '#c9962b' : col === '#17131f' ? '#5d5668' : '#17131f';
  limb(c, [-4, -1.8], [4, -2], 1.5, frame);
  c.beginPath();
  if (style === 'round') c.arc(7.2, -0.6, 3.9, 0, TAU);
  else if (style === 'sport') {
    c.moveTo(0.6, -3.8);
    c.quadraticCurveTo(7, -5.4, 12.6, -3.4);
    c.quadraticCurveTo(12.6, 1, 9.4, 1.6);
    c.quadraticCurveTo(4, 1.6, 0.6, -3.8);
  } else if (style === 'aviator') {
    c.moveTo(2.8, -3.8);
    c.lineTo(11.4, -3.8);
    c.quadraticCurveTo(12, 1.8, 8.6, 3);
    c.quadraticCurveTo(3.4, 3.2, 2.8, -3.8);
  } else if (style === 'heart') {
    c.moveTo(7, 4.4);
    c.bezierCurveTo(-0.6, -0.4, 2, -6.6, 7, -3);
    c.bezierCurveTo(12, -6.6, 14.6, -0.4, 7, 4.4);
  } else if (style === 'star')
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU - TAU / 4,
        q = i & 1 ? 2.9 : 6;
      c.lineTo(7 + Math.cos(a) * q, -0.6 + Math.sin(a) * q);
    }
  else {
    c.moveTo(2.4, -4.4);
    c.lineTo(11.8, -3.8);
    c.lineTo(11, 1.6);
    c.quadraticCurveTo(7, 3, 3.8, 1.8);
  }
  c.closePath();
  c.fillStyle = col;
  c.fill();
  c.strokeStyle = frame;
  c.lineWidth = 1.1;
  c.stroke();
  limb(c, [5.2, -1.6], [7, -2.4], 0.9, col === '#ffffff' ? '#b9c4d6' : 'rgba(255,255,255,.75)');
};
const drawHat = (c, style, col) => {
  const d = tint(col, 0.74),
    dome = (top, low) => {
      c.beginPath();
      c.moveTo(-13, low);
      c.bezierCurveTo(-15, top + 2, -8, top, -1, top);
      c.bezierCurveTo(8, top, 12, top + 5, 11.6, low - 1.6);
      c.quadraticCurveTo(0, low - 5, -13, low);
      c.closePath();
      c.fillStyle = col;
      c.fill();
    };
  const peak = (a, b, e) => {
    c.beginPath();
    c.moveTo(...a);
    c.quadraticCurveTo(...b, ...e);
    c.lineWidth = 3;
    c.strokeStyle = d;
    c.stroke();
  };
  if (PRIZE_HATS[style]) return PRIZE_HATS[style](c, dome, peak);
  /* the hats won with the awards from 17 to 14 minutes */
  if (style === 'storm') {
    dome(-19, -3);
    peak([9, -6], [16, -7.4], [21, -4]);
    limb(c, [10, -6.6], [20, -4.6], 1.6, '#ff2bd6');
    poly(
      c,
      [
        [-9, -14],
        [3, -35],
        [2.4, -24],
        [11, -26],
        [-2, -7],
        [0, -16],
      ],
      '#eaff3d',
    );
    c.strokeStyle = '#ff2bd6';
    c.lineWidth = 1;
    c.lineJoin = 'miter';
    c.beginPath();
    [
      [-9, -14],
      [3, -35],
      [2.4, -24],
      [11, -26],
      [-2, -7],
      [0, -16],
    ].forEach(q => c.lineTo(...q));
    c.closePath();
    c.stroke();
    c.lineJoin = 'round';
  }
  if (style === 'planet') {
    const ring = (a, b) => {
      c.beginPath();
      c.ellipse(-1, -11, 24, 5.4, -0.16, a, b);
      c.lineWidth = 3.4;
      c.strokeStyle = '#ffe27a';
      c.stroke();
      c.lineWidth = 1;
      c.strokeStyle = '#b06bff';
      c.stroke();
    };
    ring(Math.PI, TAU);
    dome(-24, -3);
    c.save();
    c.clip();
    [
      [-19, '#ffb37a'],
      [-14, '#d9602a'],
      [-8, '#ffb37a'],
    ].forEach(([y, k]) => limb(c, [-16, y + 1], [14, y - 1.6], 2, k));
    c.restore();
    ring(0, Math.PI);
    star(c, 10, -25, 3, '#fff');
    star(c, -15, -23, 2.2, '#ffe27a');
  }
  if (style === 'dragon') {
    [
      [-13, -3, -23, -4],
      [-13, -9, -22, -14],
      [-10, -15, -17, -23],
      [-5, -19, -9, -29],
    ].forEach(([a, b, x, y]) =>
      poly(
        c,
        [
          [a - 1, b + 4],
          [x, y],
          [a + 4, b - 3],
        ],
        '#ffc928',
      ),
    );
    dome(-21, -2);
    poly(
      c,
      [
        [1, -19],
        [0, -31],
        [6, -18],
      ],
      '#fff3d0',
    );
    poly(
      c,
      [
        [6, -17],
        [9, -28],
        [10.6, -14],
      ],
      '#fff3d0',
    );
    poly(
      c,
      [
        [7, -13],
        [20, -11],
        [22, -5.4],
        [9, -5],
      ],
      col,
    );
    limb(c, [9, -5.4], [21, -5.4], 1.4, d);
    [11, 14.4, 17.8].forEach(x =>
      poly(
        c,
        [
          [x, -5],
          [x + 2.6, -5],
          [x + 1.3, -1.6],
        ],
        '#fff',
      ),
    );
    disc(c, 19.4, -9.6, 0.9, d);
    disc(c, 5.4, -13, 3, '#ffe27a');
    disc(c, 6.2, -13, 0.9, '#24102f', 2.4);
  }
  if (style === 'crown') {
    poly(
      c,
      [
        [-12.4, -6],
        [-16, -24],
        [-7.6, -15],
        [-2, -29],
        [4, -15.6],
        [12.6, -24.6],
        [11, -8],
      ],
      col,
    );
    poly(
      c,
      [
        [-12.4, -6],
        [-13.6, -12],
        [11.8, -13.6],
        [11, -8],
      ],
      tint(col, 0.84),
    );
    [
      [-16, -24.6, '#ff4fa0'],
      [-2, -30, '#8df3ff'],
      [12.8, -25.4, '#12a150'],
    ].forEach(([x, y, k]) => disc(c, x, y, 2.3, k));
    disc(c, -7, -9.4, 1.8, '#8df3ff');
    disc(c, 0.4, -10, 2.3, '#e2232f');
    disc(c, 7.4, -10.4, 1.8, '#7a1fd0');
    limb(c, [-12, -5], [10.8, -7], 3, '#fff');
    [-8, -2, 4, 9].forEach(x => disc(c, x, -5.4 - (x + 12) * 0.09, 0.7, '#24102f'));
  }
  if (style === 'kenya') {
    dome(-20, -3);
    c.save();
    c.clip();
    [
      [-24, 9, '#17131f'],
      [-15, 1.4, '#fff'],
      [-13.6, 5, '#c8202f'],
      [-8.6, 1.4, '#fff'],
    ].forEach(([y, k, f]) => box(c, -18, y, 36, k, f));
    c.restore();
    peak([9, -6], [16, -7.4], [21, -4]);
    limb(c, [10, -6.6], [20, -4.6], 1.3, '#c8202f');
    disc(c, -1, -20, 1.7, '#ffd23d');
    flagShield(c, 3.4, -11.4, 4.4);
  }
  if (style === 'cap') {
    dome(-19, -3);
    peak([9, -6], [16, -7.4], [21, -4]);
    disc(c, -1, -19, 1.5, d);
    limb(c, [-1, -18], [3, -8], 0.8, d);
  }
  if (style === 'back') {
    dome(-19, -3);
    peak([-12, -4], [-18, -4], [-22, 0]);
    disc(c, -1, -19, 1.5, d);
    c.beginPath();
    c.arc(7, -7, 3, Math.PI, TAU);
    c.lineWidth = 1;
    c.strokeStyle = d;
    c.stroke();
  }
  if (style === 'visor') {
    c.beginPath();
    c.moveTo(-12, -3.4);
    c.quadraticCurveTo(0, -9.8, 11, -6.4);
    c.lineWidth = 4.4;
    c.strokeStyle = col;
    c.stroke();
    peak([9.6, -6], [16, -7.4], [21, -4]);
  }
  if (style === 'bucket') {
    poly(
      c,
      [
        [-11.4, -6],
        [-9, -18.6],
        [7.6, -19],
        [10.4, -7.6],
      ],
      col,
    );
    poly(
      c,
      [
        [-11.6, -8],
        [10.6, -9.4],
        [16.6, -3],
        [0, -4.6],
        [-17, -0.6],
      ],
      d,
    );
    limb(c, [-10.6, -9.2], [9.6, -10.4], 0.8, tint(col, 1.4));
  }
  if (style === 'beanie' || style === 'bobble') {
    dome(-20, -4);
    c.beginPath();
    c.moveTo(-12, -4.4);
    c.quadraticCurveTo(0, -10, 10.6, -7);
    c.lineWidth = 5.6;
    c.strokeStyle = d;
    c.stroke();
    for (let k = 0; k < 6; k++) {
      const x = -10 + k * 3.8,
        y = -7.6 + Math.abs(k - 3.4) * 0.7;
      limb(c, [x, y - 1.8], [x, y + 1.6], 0.7, col);
    }
    if (style === 'bobble')
      [
        [-2, -23, 4.6],
        [-4.4, -21.4, 2.6],
        [0.8, -21.6, 2.6],
      ].forEach(([a, b, r]) => disc(c, a, b, r, col === '#ffffff' ? '#c9d3e2' : '#fff'));
  }
  if (style === 'sun') {
    dome(-19, -5);
    limb(c, [-11.6, -8], [10.6, -9.6], 2.8, d);
    c.save();
    c.translate(0, -5.4);
    c.rotate(-0.05);
    disc(c, 0, 0, 22, col, 3.4);
    disc(c, 0, 1.4, 20, d, 1.4);
    c.restore();
  }
  if (style === 'cowboy') {
    c.beginPath();
    c.moveTo(-10, -7);
    c.quadraticCurveTo(-11, -20, -6, -21);
    c.quadraticCurveTo(-1, -17, 5, -21.6);
    c.quadraticCurveTo(10, -20, 9.4, -8);
    c.closePath();
    c.fillStyle = col;
    c.fill();
    limb(c, [-9.4, -8.6], [9, -9.4], 2.6, d);
    c.beginPath();
    c.moveTo(-22, -11);
    c.quadraticCurveTo(-14, -3.4, 0, -5);
    c.quadraticCurveTo(14, -4, 21, -11);
    c.quadraticCurveTo(14, -7.6, 0, -8);
    c.quadraticCurveTo(-14, -7, -22, -11);
    c.closePath();
    c.fillStyle = col;
    c.fill();
    c.lineWidth = 0.8;
    c.strokeStyle = d;
    c.stroke();
  }
};
/* a plain head wearing the item, for the shop */
const wearPics = {};
export const wearPic = (kind, style, col, skin) => {
  const key = [kind, style, col, skin].join();
  if (!wearPics[key]) {
    const v = document.createElement('canvas');
    v.width = 280;
    v.height = 200;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    const high = ['storm', 'planet', 'dragon', 'crown', 'shark', 'phoenix', 'cosmos', 'cheetah', 'samurai'].includes(
        style,
      ),
      z = high ? 3.8 : kind === 'hat' ? 4.7 : 7.8;
    c.translate(kind === 'hat' ? 140 : 118, high ? 150 : kind === 'hat' ? 139 : 99);
    c.scale(z, z);
    disc(c, 0, 0, 11, skin, 12);
    disc(c, 11, 1.8, 2.1, skin);
    disc(c, -3, 1.5, 2.6, tint(skin, 0.82), 3);
    if (kind === 'hat') {
      disc(c, 6.6, -0.8, 1.4, '#24102f', 1.9);
      drawHat(c, style, col);
    } else drawGlasses(c, style, col);
    wearPics[key] = v.toDataURL();
  }
  return `<img src="${wearPics[key]}" alt="">`;
};
/* one piece of a prize outfit, or all of it, worn by a runner with the player's skin tone */
export const prizePic = (a, part, skin) => {
  if (part === 'hat' || part === 'glass') return wearPic(part, a.kit[part].style, a.kit[part].c, skin);
  const key = [a.n, part, skin].join();
  if (!wearPics[key]) {
    const v = document.createElement('canvas');
    v.width = 280;
    v.height = part === 'all' ? 420 : 200;
    const c = v.getContext('2d'),
      all = part === 'all',
      [s, up] = { all: [2.6, 0], vest: [3.7, 76], short: [4.6, 48], sock: [4.4, 21] }[part];
    c.lineCap = c.lineJoin = 'round';
    drawRunner(
      c,
      140,
      all ? 408 : 100 + up * s,
      s,
      all ? 0.75 : 0,
      {
        skin,
        skinD: tint(skin, 0.8),
        tier: 5,
        shoe: a.vest.c,
        fit: 0.7,
        vest: a.vest,
        shorts: a.kit.short,
        socks: a.kit.sock,
        ...(all
          ? { hat: { style: a.kit.hat.style, c: a.kit.hat.c }, glasses: { style: a.kit.glass.style, c: a.kit.glass.c } }
          : {}),
      },
      all ? 'run' : 'win',
    );
    wearPics[key] = v.toDataURL();
  }
  return `<img src="${wearPics[key]}" alt="">`;
};
/* Word Runner's logo: the letters WR leaning forward, with a speed line under them */
const drawWR = (c, x, y, s) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.transform(1, 0, -0.22, 1, 0, 0);
  c.lineCap = c.lineJoin = 'miter';
  c.beginPath();
  [
    [-9, -4.6],
    [-7, 4],
    [-4.8, -2],
    [-2.6, 4],
    [-0.6, -4.6],
  ].forEach(p => c.lineTo(...p));
  c.moveTo(1.8, 4.2);
  c.lineTo(1.8, -3.8);
  c.lineTo(5, -3.8);
  c.quadraticCurveTo(7.6, -1.6, 5, 0.4);
  c.lineTo(2, 0.4);
  c.moveTo(4.2, 0.4);
  c.lineTo(7.2, 4.2);
  c.lineWidth = 1.9;
  c.strokeStyle = '#fff';
  c.stroke();
  c.restore();
  limb(c, [x - 10 * s, y + 7 * s], [x + 6 * s, y + 7 * s], 1.7 * s, '#ffd23d');
};
/* the pattern on prize shorts and socks, between two shares of the way from a to b. w is half the width. */
const trim = (c, a, b, from, to, w, q) => {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
    ux = (b[0] - a[0]) / n,
    uy = (b[1] - a[1]) / n,
    at = (k, o) => {
      const z = (from + (to - from) * k) * n;
      return [a[0] + ux * z + uy * o, a[1] + uy * z - ux * o];
    };
  const line = (pts, col, wide) => {
    c.beginPath();
    pts.forEach(p => c.lineTo(...at(...p)));
    c.strokeStyle = col;
    c.lineWidth = wide;
    c.stroke();
  };
  if (q.style === 'storm') {
    line(
      [
        [0, w * 0.1],
        [0.25, w * 0.8],
        [0.45, -w * 0.5],
        [0.7, w * 0.8],
        [0.95, -w * 0.3],
      ],
      q.d,
      2.2,
    );
    line(
      [
        [0.98, -w],
        [0.98, w],
      ],
      q.e,
      2,
    );
  }
  if (q.style === 'galaxy') {
    [
      [0.1, 0.45, 2.1],
      [0.38, -0.45, 1.5],
      [0.62, 0.4, 2.3],
      [0.9, -0.3, 1.6],
    ].forEach(([k, o, r], i) => star(c, ...at(k, o * w), r, i % 2 ? q.e : q.d));
    line(
      [
        [0.98, -w],
        [0.98, w],
      ],
      q.e,
      1.6,
    );
  }
  if (q.style === 'dragon') {
    for (let i = 0; i < 4; i++)
      line(
        [
          [0.08 + i * 0.24, -w],
          [0.2 + i * 0.24, -w * 0.5],
          [0.08 + i * 0.24, 0],
          [0.2 + i * 0.24, w * 0.5],
          [0.08 + i * 0.24, w],
        ],
        q.d,
        1.3,
      );
    line(
      [
        [1, -w],
        [1, w],
      ],
      q.e,
      2.2,
    );
  }
  if (q.style === 'fire') {
    line(
      [
        [0, -w],
        [0, w],
      ],
      q.d,
      2.4,
    );
    [
      [-0.7, 0.52],
      [0, 0.3],
      [0.7, 0.52],
    ].forEach(([o, k]) => {
      poly(c, [at(1, (o - 0.42) * w), at(k, o * w), at(1, (o + 0.42) * w)], q.d);
      poly(c, [at(1, (o - 0.2) * w), at(k + 0.25, o * w), at(1, (o + 0.2) * w)], q.e);
    });
  }
  trimPattern(c, q, at, w, line);
  if (PRIZE_TRIMS[q.style]) PRIZE_TRIMS[q.style](c, q, at, w, line);
  if (q.style === 'laser') {
    line(
      [
        [0.05, w * 0.7],
        [0.95, -w * 0.5],
      ],
      q.d,
      3,
    );
    line(
      [
        [0.3, w * 0.8],
        [1, -w * 0.1],
      ],
      '#fff',
      1.3,
    );
    line(
      [
        [0.96, -w],
        [0.96, w],
      ],
      q.e,
      2,
    );
  }
  if (q.style === 'mile')
    [
      [0.3, q.d],
      [0.6, q.e],
      [0.9, q.d],
    ].forEach(([k, f]) =>
      line(
        [
          [k, -w],
          [k, w],
        ],
        f,
        2.2,
      ),
    );
  if (q.style === 'kenya') {
    [
      [0.5, '#fff', 1.4],
      [0.64, q.d, 3],
      [0.78, '#fff', 1.4],
      [0.92, q.e, 3],
    ].forEach(([k, f, z]) =>
      line(
        [
          [k, -w],
          [k, w],
        ],
        f,
        z,
      ),
    );
  }
  if (q.style === 'legend') {
    line(
      [
        [0, w * 0.1],
        [1, w * 0.1],
      ],
      q.d,
      2.6,
    );
    line(
      [
        [0.96, -w],
        [0.96, w],
      ],
      q.e,
      2.2,
    );
    star(c, ...at(0.42, w * 0.1), 3, q.e);
  }
};
/* tall hair is tucked away under a hat, but not under a visor */
const TUCK = { afro: 'curly', highpony: 'pony', space: 'bun', halfup: 'long', mohawk: 'buzz' };

/* a rounded piece of the body from a to b. P: [how far along, width in front, width behind]. It is lit from the front and shaded behind. */
const flesh = (c, a, b, P, lit, base, deep, k = 1) => {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
    ux = (b[0] - a[0]) / n,
    uy = (b[1] - a[1]) / n,
    at = (t, o) => [a[0] + ux * t * n + uy * o * k, a[1] + uy * t * n - ux * o * k];
  const pts = [...P.map(q => at(q[0], q[1])), ...[...P].reverse().map(q => at(q[0], -q[2]))],
    half = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
    m = P[P.length >> 1];
  c.beginPath();
  c.moveTo(...half(pts[pts.length - 1], pts[0]));
  pts.forEach((p, i) => c.quadraticCurveTo(...p, ...half(p, pts[(i + 1) % pts.length])));
  c.closePath();
  if (!DETAIL) {
    c.fillStyle = base;
    c.fill();
    return at;
  }
  const f = at(0.5, m[1] + 0.6),
    z = at(0.5, -m[2] - 0.6),
    g = c.createLinearGradient(...(f[0] >= z[0] ? f : z), ...(f[0] >= z[0] ? z : f));
  g.addColorStop(0, lit);
  g.addColorStop(0.38, base);
  g.addColorStop(1, deep);
  c.fillStyle = g;
  c.fill();
  return at;
};
export const curve = (c, a, q, b, w, f) => {
  c.beginPath();
  c.moveTo(...a);
  c.quadraticCurveTo(...q, ...b);
  c.lineWidth = w;
  c.strokeStyle = f;
  c.stroke();
};
/* look.rag puts the runner in any position, for the beach run: near and far are [thigh, shin] angles, arm is both arms, and lean is the whole body. Then x and ground are where the hips are. With own, the runner keeps the size that they have when they run, ground is the ground, and hip is how high the hips are: 1 is standing. */
export const drawRunner = (c, x, ground, s, ph, look, pose = 'run') => {
  const fine = DETAIL === 2 || s > 2,
    rag = look.rag,
    s0 = s;
  /* grown women have their own outline: hips and bust are chosen on the design screen. Children and teenagers never have it. */
  const age = look.age || 'adult',
    girl = look.g === 'f',
    woman = girl && isWoman({ g: 'f', age }),
    shape = look.shape === 'curvy' && !woman ? 'mid' : look.shape || 'mid',
    f = look.fit || 0,
    style = (look.hat && look.hat.style !== 'visor' && TUCK[look.style]) || look.style || 'short',
    tall = ({ short: 0.87, tall: 1.13 }[look.h] || 1) * ({ child: 0.86, teen: 1.03 }[age] || 1),
    bulk =
      ((woman ? { slim: -2.4, strong: 2.4, curvy: 0.9, round: 3.2 } : { slim: -2.2, strong: 2.8, round: 3.6 })[shape] ||
        0) -
      (girl ? 0.8 : 0) -
      ({ child: 0.4, teen: 1 }[age] || 0),
    win = pose === 'win',
    rest = pose === 'rest',
    A = win ? 0.08 : rest ? 0.3 : 0.52 + 0.28 * f,
    skin = look.skin || '#e8b48c',
    dark = look.skinD || '#c98f68',
    hair = age === 'older' ? silver(look.hair || '#5a3420') : look.hair || '#5a3420';
  s *= ({ short: 0.95, tall: 1.04 }[look.h] || 1) * ({ child: 0.8, teen: 0.93 }[age] || 1);
  const hip = woman
      ? ({ slim: 0.8, wide: 5 }[look.hips] ?? 2.7) + ({ curvy: 4.6, slim: -0.7, round: 0.6 }[shape] || 0)
      : 0,
    bust = woman ? ({ small: 1.1, large: 5.2 }[look.bust] ?? 3.1) + (shape === 'curvy' ? 1.3 : 0) : 0;
  const T = 28 * tall,
    L = 27 * tall,
    tw = 11.5 - 2 * f + bulk;
  if (rag && !rag.own) s = (s0 * 61) / (T + L + 6);
  const leg = (p, side) => {
    const G = rag && rag[side],
      th = G ? G[0] : win || rest ? A * Math.sin(p) : 0.14 + A * Math.sin(p),
      k = G
        ? G[0] - G[1]
        : win
          ? 0.05
          : rest
            ? 0.05 + 0.4 * Math.max(0, Math.cos(p + 0.55)) * Math.abs(Math.sin(p))
            : 0.22 + (1.15 + 0.55 * f) * Math.max(0, Math.cos(p + 0.55)),
      a = th - k;
    const kn = [T * Math.sin(th), T * Math.cos(th)],
      an = [kn[0] + L * Math.sin(a), kn[1] + L * Math.cos(a)],
      toe = [an[0] + 11 * Math.cos(a), an[1] - 11 * Math.sin(a)];
    return { kn, an, a, low: Math.max(an[1], toe[1]) + Math.max(5, SOLE[look.tier || 0] + 1.5) };
  };
  const near = leg(ph, 'near'),
    far = leg(ph + Math.PI, 'far'),
    air = win || rest || rag ? 0 : (2 + 5 * f) * Math.abs(Math.cos(ph)),
    lean = rag ? 0 : (win ? 0 : rest ? 0.04 : 0.1 + 0.08 * f) + (age === 'older' ? 0.07 : 0);
  c.save();
  c.translate(x, ground);
  c.scale(s, s);
  if (!rag) {
    const g = c.createRadialGradient(0, 0, 2, 0, 0, 30 - air);
    g.addColorStop(0, 'rgba(20,8,28,.42)');
    g.addColorStop(0.6, 'rgba(20,8,28,.2)');
    g.addColorStop(1, 'rgba(20,8,28,0)');
    c.save();
    c.translate(2, 1);
    c.scale(1, 0.15);
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, 30 - air, 0, TAU);
    c.fill();
    c.restore();
  }
  const lit = tint(skin, 1.22),
    deep = tint(dark, 0.8),
    INK = 'rgba(40,12,16,.2)',
    glow = (x, y, q, f) => {
      if (!fine) return;
      const g = c.createRadialGradient(x, y, 0, x, y, q);
      g.addColorStop(0, f);
      g.addColorStop(1, f.replace(/[\d.]+\)$/, '0)'));
      c.fillStyle = g;
      c.fillRect(x - q, y - q, q * 2, q * 2);
    };
  if (rag) {
    if (rag.own) c.translate(0, -(T + L + 6) * rag.hip);
    c.rotate(rag.lean);
  } else c.translate(0, -Math.max(near.low, far.low) - air);
  const cloth = look.shorts ? look.shorts.c : '#3a3a44',
    dim =
      '#' +
      [1, 3, 5]
        .map(i =>
          Math.round(parseInt(cloth.slice(i, i + 2), 16) * 0.72)
            .toString(16)
            .padStart(2, '0'),
        )
        .join(''),
    shoeC = look.tier ? look.shoe : '#9a9a9a';
  const drawLeg = (g, back) => {
    const sk = back ? dark : skin,
      sc = back && hip ? dim : cloth;
    if (hip) limb(c, [-hip * 0.3, 0], mix([0, 0], g.kn, 0.55), tw + hip * 0.9, sk);
    if (shape === 'curvy')
      [
        [0.5, 1.15],
        [0.66, 0.85],
        [0.82, 0.5],
      ].forEach(([k, n]) => limb(c, [-hip * 0.3, 0], mix([0, 0], g.kn, k), tw + hip * n, sk));
    /* thigh, knee and calf, each with its own shape */
    const k = tw / 10.4,
      tone = back ? [skin, dark, deep] : [lit, skin, dark];
    disc(c, ...g.kn, 4.1 * k, sk);
    const hi = flesh(
        c,
        [0, 0],
        g.kn,
        [
          [-0.12, 5.4, 5.8],
          [0.15, 6.6, 7],
          [0.45, 6.4, 6.2],
          [0.78, 4.8, 4.2],
          [1.05, 4, 3.4],
        ],
        ...tone,
        k,
      ),
      lo = flesh(
        c,
        g.kn,
        g.an,
        [
          [-0.1, 3.8, 3.2],
          [0.12, 4.1, 4.9],
          [0.32, 3.7, 6.2 + f * 0.6],
          [0.55, 3, 4.6],
          [0.8, 2.3, 2.5],
          [1.06, 2.2, 2.3],
        ],
        ...tone,
        k,
      );
    if (!back && fine) {
      curve(c, hi(0.5, 1.6), hi(0.75, 1), hi(0.92, 2.4), 0.7, INK);
      curve(c, lo(-0.02, 3.2), lo(0.1, 1.6), lo(0.1, 3.4), 0.8, INK);
      curve(c, lo(0.14, -1.4), lo(0.38, -1.2), lo(0.6, -2.6), 0.7, INK);
      curve(c, lo(0.1, 2.6), lo(0.4, 2.2), lo(0.7, 1.3), 0.9, 'rgba(255,255,255,.16)');
    }
    const cotton = (from, col, P) => {
      const q = back ? tint(col, 0.72) : col;
      flesh(c, mix(g.kn, g.an, from), g.an, P, tint(q, 1.2), q, tint(q, 0.74), k);
    };
    if (look.socks) {
      /* most socks begin a third of the way down. from: 0 is the knee. */
      const { from = 0.34 } = look.socks;
      cotton(from, look.socks.c, [
        [-0.04, 4.1, 6.4],
        [0.3, 3.4, 5.1],
        [0.7, 2.8, 3.1],
        [1.1, 2.7, 2.8],
      ]);
      if (!back) trim(c, g.kn, g.an, from, 0.9, tw / 2 - 1.2, look.socks);
    } else {
      cotton(0.78, '#f4f4f8', [
        [-0.06, 3, 3.2],
        [0.5, 2.9, 3],
        [1.2, 2.8, 2.9],
      ]);
      if (!back && fine)
        [0.82, 0.86].forEach(z => curve(c, lo(z, 2.6), lo(z + 0.02, 0), lo(z, -2.8), 0.4, 'rgba(60,60,80,.35)'));
    }
    /* shorts that hang loose, with a hem and a few folds */
    const end = look.shorts ? 0.5 : 0.84,
      z = ((look.shorts ? tw + 4.4 : tw + 6.4) + hip * 0.6) / 2,
      leg2 = mix([0, 0], g.kn, end),
      sh2 = flesh(
        c,
        [0, 0],
        leg2,
        [
          [-0.36, z * 0.72, z * 0.8],
          [-0.1, z, z * 1.04],
          [0.4, z * 1.02, z * 1.06],
          [0.9, z * 1.1, z * 1.12],
          [1.02, z * 1.06, z * 1.08],
        ],
        tint(sc, back ? 1.04 : 1.2),
        sc,
        tint(sc, 0.62),
      );
    if (!back && fine) {
      curve(c, sh2(0.94, z * 0.98), sh2(1, 0), sh2(0.94, -z), 0.7, 'rgba(255,255,255,.28)');
      [
        [0.1, 0.7, 0.7, 0.3],
        [0.2, -0.2, 0.85, -0.5],
        [0.35, 0.3, 0.9, 0.1],
      ].forEach(([p, o, q, u]) =>
        curve(c, sh2(p, z * o), sh2((p + q) / 2, (z * (o + u)) / 2 - 1), sh2(q, z * u), 0.6, 'rgba(10,4,16,.22)'),
      );
    }
    if (look.shorts && look.shorts.long) {
      const q = back ? tint(cloth, 0.7) : cloth,
        j = 1.12 * k,
        tn = [tint(q, 1.22), q, tint(q, 0.68)];
      disc(c, ...g.kn, 5.6 * k, q);
      const th = flesh(
          c,
          [0, 0],
          g.kn,
          [
            [-0.1, 6.4, 6.8],
            [0.2, 7.4, 7.6],
            [0.6, 6.6, 6.4],
            [1.06, 5.2, 4.8],
          ],
          ...tn,
          j,
        ),
        ca = flesh(
          c,
          g.kn,
          g.an,
          [
            [-0.12, 5.2, 4.6],
            [0.2, 5, 5.8],
            [0.55, 4.4, 5.6],
            [0.88, 3.8, 4.2],
            [1, 3.4, 3.8],
          ],
          ...tn,
          j,
        );
      if (!back)
        [
          [1.2, look.shorts.d, 2.6],
          [-1.6, look.shorts.e, 1.3],
        ].forEach(([o, f, z]) => {
          curve(c, th(0.02, o), th(0.5, o), th(1, o), z, f);
          curve(c, ca(0, o), ca(0.5, o), ca(0.96, o), z, f);
        });
    }
    if (hip) {
      const a = [-hip * 0.5, 1],
        b = mix([0, 0], g.kn, shape === 'curvy' ? 0.3 : 0.22),
        wide = tw + 5 + hip * (shape === 'curvy' ? 1.1 : 1.3),
        q = c.createLinearGradient(wide / 2, 0, -wide / 2 - hip * 0.5, 0);
      q.addColorStop(0, tint(sc, back ? 1.04 : 1.2));
      q.addColorStop(0.4, sc);
      q.addColorStop(1, tint(sc, 0.62));
      limb(c, a, b, wide, q);
    }
    if (back && !hip) {
      c.globalAlpha *= 0.3;
      flesh(
        c,
        [0, 0],
        leg2,
        [
          [-0.36, z * 0.72, z * 0.8],
          [-0.1, z, z * 1.04],
          [0.4, z * 1.02, z * 1.06],
          [0.9, z * 1.1, z * 1.12],
          [1.02, z * 1.06, z * 1.08],
        ],
        '#000000',
        '#000000',
        '#000000',
      );
      c.globalAlpha /= 0.3;
    } else if (look.shorts && look.shorts.style === 'side')
      limb(c, [-0.5, 2], mix([0, 0], g.kn, 0.5), 3, look.shorts.d);
    else if (look.shorts && look.shorts.e) trim(c, [0, 0], g.kn, 0.06, 0.5, tw / 2 + 1.4, look.shorts);
    c.save();
    c.translate(...g.an);
    c.rotate(-g.a);
    drawShoe(c, look.tier || 0, shoeC, look.design);
    if (look.socks && look.socks.style === 'legend')
      [
        [-17, -14, 3.6],
        [-16, -8.6, 3.2],
        [-13, -4, 2.6],
      ].forEach(([a, b, q]) => {
        limb(c, [-3, -3], [a, b], q + 1.2, '#b58a1c');
        limb(c, [-3, -3], [a, b], q, back ? '#d9d3e6' : '#fff');
      });
    c.restore();
  };
  const sh = [35 * Math.sin(lean), -35 * Math.cos(lean)];
  const drawArm = (p, back) => {
    const holds = look.flag && !back,
      sips = look.sip && !back,
      u = rag
        ? rag.arm[back ? 1 : 0]
        : sips
          ? 1.36
          : holds
            ? 1.1 + 0.05 * Math.sin(p * 2)
            : win
              ? back
                ? 2.5
                : 2.75
              : rest
                ? -0.35 * Math.sin(p) - 0.05
                : -(0.35 + 0.55 * A) * Math.sin(p) * 1.35 - 0.15,
      e = rag ? u + rag.elbow : sips ? 3.37 : holds ? 2.6 : u + (win ? 0.25 : rest ? 0.35 : 1.55),
      sk = back ? dark : skin;
    const el = [sh[0] + 17 * Math.sin(u), sh[1] + 3 + 17 * Math.cos(u)],
      hd = [el[0] + 16 * Math.sin(e), el[1] + 16 * Math.cos(e)];
    const top = [sh[0], sh[1] + 3],
      k = (7 + bulk * 0.7) / 7,
      tone = back ? [skin, dark, deep] : [lit, skin, dark];
    disc(c, ...el, 2.9 * k, sk);
    const up = flesh(
        c,
        top,
        el,
        [
          [-0.2, 3.4, 3.4],
          [0.08, 4.5, 4.4],
          [0.4, 3.9, 4],
          [0.75, 3.1, 3],
          [1.06, 2.7, 2.7],
        ],
        ...tone,
        k,
      ),
      fo = flesh(
        c,
        el,
        hd,
        [
          [-0.12, 2.6, 2.6],
          [0.2, 3.3, 3.1],
          [0.55, 2.7, 2.5],
          [0.95, 1.9, 1.9],
        ],
        ...tone,
        k,
      );
    if (!back && fine) {
      curve(c, up(0.18, -1.6), up(0.42, -0.2), up(0.7, -1.4), 0.6, INK);
      curve(c, fo(0.08, 0.4), fo(0.35, 1), fo(0.6, 0.2), 0.6, INK);
    }
    /* a loose fist: the back of the hand, four fingers and a thumb */
    {
      const q = Math.atan2(hd[1] - el[1], hd[0] - el[0]);
      c.save();
      c.translate(...hd);
      c.rotate(q);
      const g = c.createLinearGradient(0, -4, 0, 4);
      g.addColorStop(0, tone[0]);
      g.addColorStop(0.5, tone[1]);
      g.addColorStop(1, tone[2]);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(-3, -1.9);
      c.quadraticCurveTo(1, -4, 4, -2.6);
      c.quadraticCurveTo(5.6, -0.4, 4.4, 2.2);
      c.quadraticCurveTo(2, 4, -1, 2.8);
      c.lineTo(-3, 1.9);
      c.closePath();
      c.fill();
      if (!back && fine) {
        [
          [-1.5, 4.7],
          [-0.1, 5],
          [1.3, 4.6],
        ].forEach(([y, z]) => limb(c, [z - 2.6, y], [z, y], 0.45, INK));
        curve(c, [-1.4, -2.2], [1.6, -3.2], [2.7, -0.6], 1.7, tone[1]);
        curve(c, [-1, -1.2], [1.4, -1.8], [2, 0.1], 0.4, INK);
      }
      c.restore();
    }
    if (look.vest && look.vest.long) {
      const q = back ? tint(look.vest.c, 0.7) : look.vest.c,
        tn = [tint(q, 1.24), q, tint(q, 0.7)];
      disc(c, ...el, 4 * k, q);
      const u2 = flesh(
          c,
          top,
          el,
          [
            [-0.36, 4, 4],
            [0, 5.4, 5.3],
            [0.5, 4.8, 4.8],
            [1.08, 3.9, 3.9],
          ],
          ...tn,
          k,
        ),
        f2 = flesh(
          c,
          el,
          hd,
          [
            [-0.14, 3.9, 3.9],
            [0.4, 3.8, 3.8],
            [0.86, 3, 3],
            [0.97, 2.7, 2.7],
          ],
          ...tn,
          k,
        );
      if (!back) {
        const edge = look.vest.sleeve || look.vest.d;
        curve(c, u2(-0.1, 0), u2(0.5, 0), u2(1, 0), 2.2, edge);
        curve(c, f2(0, 0), f2(0.5, 0), f2(0.9, 0), 2.2, edge);
      }
    }
    if (look.wrist) drawWrist(c, el, hd, look.wrist, back);
    if (!look.vest) {
      const q = back ? '#7f8590' : '#a7adb8',
        at = flesh(
          c,
          top,
          mix(top, el, 0.62),
          [
            [-0.36, 4, 4],
            [0, 5.3, 5.2],
            [0.6, 5.2, 5.2],
            [1, 5.5, 5.5],
          ],
          tint(q, 1.25),
          q,
          tint(q, 0.74),
          k,
        );
      if (!back) curve(c, at(0.9, 4.9), at(0.98, 0), at(0.9, -4.9), 0.6, 'rgba(255,255,255,.4)');
    }
    return hd;
  };
  /* the golden vest has a cape that flies out behind */
  if (look.vest && look.vest.style === 'legend') {
    const w = Math.sin(ph * 2) * 4,
      n = win || rest ? 0.45 : 1,
      a = sh[0] - 3,
      b = sh[1] + 1;
    [
      [0, look.vest.d],
      [4.5, '#9d4bf0'],
    ].forEach(([q, k]) => {
      c.beginPath();
      c.moveTo(a + 5, b);
      c.bezierCurveTo(a - 14 * n, b + 2, a - 26 * n, b + 14 + w, a - 46 * n + q, b + 24 + w + (1 - n) * 26 - q);
      c.lineTo(a - 34 * n + q, b + 44 - w + (1 - n) * 14 - q * 1.6);
      c.bezierCurveTo(a - 22 * n, b + 34, a - 10, b + 32, a + 2, b + 26);
      c.closePath();
      c.fillStyle = k;
      c.fill();
    });
  }
  if (look.vest && PRIZE_CAPES[look.vest.style])
    PRIZE_CAPES[look.vest.style](c, sh[0] - 3, sh[1], win || rest ? 0.45 : 1, ph);
  /* the Kenya vest has the flag for a cape */
  if (look.vest && look.vest.style === 'kenya') {
    const n = win || rest ? 0.45 : 1,
      a = sh[0] - 2,
      b = sh[1] + 1,
      at = (u, v) => {
        const x = a - 46 * n * u,
          sag = (1 - n) * 26 * u;
        return [x, b + 22 * u * u + sag + v * (24 - 3 * u) + Math.sin(ph * 2 - u * 4) * 3.4 * u];
      };
    [
      [0, 0.3, '#17131f'],
      [0.3, 0.36, '#fff'],
      [0.36, 0.64, '#c8202f'],
      [0.64, 0.7, '#fff'],
      [0.7, 1, '#0b7a3b'],
    ].forEach(([p, q, f]) =>
      poly(c, [...[0, 0.25, 0.5, 0.75, 1].map(u => at(u, p - 0.01)), ...[1, 0.75, 0.5, 0.25, 0].map(u => at(u, q))], f),
    );
  }
  const backHand = drawArm(ph + Math.PI, true);
  drawLeg(far, true);
  if (look.pack) {
    c.save();
    c.rotate(lean);
    drawPack(c, look.pack, ph);
    c.restore();
  }
  /* torso */
  c.save();
  c.rotate(lean);
  c.scale(
    (woman ? { slim: 0.84, strong: 1.18, curvy: 1.06, round: 1.28 } : { slim: 0.8, strong: 1.28, round: 1.3 })[shape] ||
      1,
    1,
  );
  const belly = 9.5 - 1.6 * f + (shape === 'round' ? 6 : 0),
    wide = shape === 'strong' ? 1.6 : 0,
    waist = girl ? 3 : 0;
  c.beginPath();
  if (woman) {
    const w = shape === 'round' ? 3.4 : shape === 'curvy' ? -2.7 : 0,
      q = hip * 0.7;
    c.moveTo(-8.5 - q, 4);
    c.bezierCurveTo(-8.5 - q, -4, -5 - w * 0.5, -9, -5.2 - w * 0.5, -16);
    c.bezierCurveTo(-5.4, -22, -7.6, -27, -6.6, -34);
    c.quadraticCurveTo(0, -40, 5, -35);
    c.bezierCurveTo(6.4, -32, 6.8 + bust, -30, 6.8 + bust, -25.5);
    c.bezierCurveTo(6.8 + bust, -21, 6 + w * 0.5, -19.5, 5.4 + w, -14.5);
    if (shape === 'curvy') {
      c.quadraticCurveTo(2.8, -10, 4.5, -5);
      c.lineTo(0, 0);
    } else c.bezierCurveTo(5.2 + w, -9, 8 + q * 0.5, -5, 8 + q * 0.5, 4);
  } else {
    c.moveTo(-8 - waist * 0.3, 3);
    c.quadraticCurveTo(-9.5 + waist, -18, -7.5 - wide, -34);
    c.quadraticCurveTo(0, -41, 7 + wide, -35);
    c.quadraticCurveTo(belly + 1.5 - waist, -18, belly - 1, 3);
  }
  c.closePath();
  const v = look.vest;
  c.fillStyle = v ? v.c : '#a7adb8';
  c.fill();
  c.save();
  c.clip();
  if (v) {
    if (v.style === 'hoops') [-29, -17, -5].forEach(y => box(c, -18, y, 40, 6, v.d));
    if (v.style === 'sash')
      poly(
        c,
        [
          [-12, -36],
          [-3, -40],
          [13, -6],
          [13, 5],
          [7, 5],
        ],
        v.d,
      );
    if (v.style === 'halves')
      poly(
        c,
        [
          [-18, -13],
          [20, -24],
          [20, 6],
          [-18, 6],
        ],
        v.d,
      );
    if (v.style === 'side') box(c, -3, -42, 5, 50, v.d);
    if (v.style === 'chevron')
      poly(
        c,
        [
          [-13, -27],
          [0, -17],
          [13, -27],
          [13, -19],
          [0, -9],
          [-13, -19],
        ],
        v.d,
      );
    if (v.style === 'band') {
      box(c, -18, -25, 40, 9, v.d);
      box(c, -18, -13, 40, 3, v.d);
    }
    if (v.style === 'bolt')
      poly(
        c,
        [
          [4, -37],
          [-9, -17],
          [-1, -17],
          [-6, 2],
          [12, -23],
          [3, -23],
          [11, -37],
        ],
        v.d,
      );
    if (v.style === 'stars')
      [
        [-5, -27, 4],
        [7, -26, 3.4],
        [-6, -7, 3.6],
        [8, -8, 4],
        [1, 0, 3],
      ].forEach(([a, b, q]) => star(c, a, b, q, v.d));
    if (v.style === 'flames') {
      poly(
        c,
        [
          [-18, 6],
          [-14, -15],
          [-9, -7],
          [-5, -24],
          [0, -9],
          [5, -21],
          [9, -7],
          [14, -16],
          [20, 6],
        ],
        v.d,
      );
      poly(
        c,
        [
          [-12, 6],
          [-9, -3],
          [-5, -12],
          [-1, -2],
          [5, -11],
          [9, 6],
        ],
        '#ffd23d',
      );
    }
    if (v.style === 'storm')
      [
        [-29, v.d],
        [-19, v.e],
        [-9, v.d],
        [1, v.e],
      ].forEach(([y, k]) => {
        c.beginPath();
        for (let i = 0; i < 9; i++) c.lineTo(-18 + i * 5, y + (i & 1 ? -5 : 3));
        c.strokeStyle = k;
        c.lineWidth = 3;
        c.stroke();
      });
    if (v.style === 'galaxy') {
      const g = c.createLinearGradient(-10, -38, 8, 4);
      g.addColorStop(0, '#160a4a');
      g.addColorStop(0.55, '#6a22c9');
      g.addColorStop(1, '#e0409f');
      c.fillStyle = g;
      c.fillRect(-20, -44, 44, 52);
      [
        [-5, -26, 1.8],
        [8, -28, 1.4],
        [-6, -6, 2.4],
        [7, -3, 1.8],
        [-1, 0, 1.2],
      ].forEach(([a, b, q]) => star(c, a, b, q, v.d));
      disc(c, 1.6, -16, 5.4, v.e);
      c.beginPath();
      c.ellipse(1.6, -16, 9.4, 2.6, -0.35, 0, TAU);
      c.strokeStyle = '#ffe27a';
      c.lineWidth = 1.5;
      c.stroke();
    }
    if (v.style === 'dragon') {
      for (let y = 0; y < 9; y++)
        for (let i = 0; i < 6; i++) {
          c.beginPath();
          c.arc(-16 + i * 7 + (y & 1) * 3.5, -38 + y * 5, 3.5, 0, Math.PI);
          c.strokeStyle = v.d;
          c.lineWidth = 1;
          c.stroke();
        }
      poly(
        c,
        [
          [4, -36],
          [20, -36],
          [20, 6],
          [1, 6],
          [3.4, -14],
        ],
        v.e,
      );
      [-30, -24, -18, -12, -6, 0].forEach(y => limb(c, [2, y], [18, y - 1], 1.1, '#c98a08'));
    }
    vestPattern(c, v);
    /* the pro race kit: a fade from dark to bright green, speed lines, and Word Runner's own logo on the chest */
    if (PRIZE_VESTS[v.style]) PRIZE_VESTS[v.style](c, v, ph);
    if (v.style === 'laser') {
      const g = c.createLinearGradient(0, -40, 0, 6);
      g.addColorStop(0, v.c);
      g.addColorStop(0.5, '#0f5a3c');
      g.addColorStop(1, v.d);
      c.fillStyle = g;
      c.fillRect(-20, -46, 46, 54);
      [
        [-9, 2.6],
        [-4.5, 1.8],
        [-1, 1],
      ].forEach(([y, z]) => limb(c, [-18, y + 5], [22, y - 4], z, '#ffffffd0'));
      drawWR(c, 0.6, -21.5, 0.86);
    }
    if (v.style === 'mile') {
      [
        [-28, v.d],
        [-22.5, v.e],
        [-17, v.d],
        [-11.5, v.e],
        [-6, v.d],
      ].forEach(([y, k]) => limb(c, [-18, y + 5], [22, y - 5], 2.6, k));
      star(c, 1, -1, 4, '#ffd23d');
    }
    if (v.style === 'kenya') {
      flagStripes(c, -20, -40, 44, 46);
      flagShield(c, 1, -17, 9);
    }
    if (v.style === 'legend') {
      const g = c.createLinearGradient(-9, -38, 9, 4);
      g.addColorStop(0, '#fff3b0');
      g.addColorStop(0.5, v.c);
      g.addColorStop(1, '#e09a0c');
      c.fillStyle = g;
      c.fillRect(-20, -44, 44, 52);
      box(c, -18, -3, 40, 4, v.d);
      star(c, 1, -17, 7.4, v.d);
      star(c, 1, -17, 4.4, v.e);
    }
    if (v.style === 'rainbow') RAINBOW.forEach((k, i) => box(c, -18, -27 + i * 4, 40, 4, k));
  }
  /* the Cambridge Harriers vest: a big faint badge across the body, black edging and the round club badge on the chest */
  const club = v && v.style === 'club';
  if (club) {
    c.strokeStyle = '#6fb0e6';
    c.lineWidth = 2;
    [6, 11, 15].forEach(q => {
      c.beginPath();
      c.arc(-1, -9, q, 0, TAU);
      c.stroke();
    });
  }
  /* the cloth: shade down the back, light on the chest, and folds that move with the stride */
  {
    const g = c.createLinearGradient(-10, 0, 11, 0);
    g.addColorStop(0, 'rgba(20,8,28,.42)');
    g.addColorStop(0.36, 'rgba(20,8,28,.1)');
    g.addColorStop(0.6, 'rgba(255,255,255,.04)');
    g.addColorStop(0.84, 'rgba(255,255,255,.24)');
    g.addColorStop(1, 'rgba(20,8,28,.1)');
    c.fillStyle = g;
    c.fillRect(-22, -46, 52, 56);
    const q = Math.sin(ph * 2) * 0.8;
    if (fine)
      [
        [-7, -13, -1, -9 + q, 5, -11],
        [-8, -7, 0, -2 + q, 7, -6],
        [-5, -20, 0, -17 - q, 3, -19],
        [-7, -1, -1, 2, 6, -1.5],
      ].forEach(([a, b, d, e, f, h]) => {
        curve(c, [a, b], [d, e], [f, h], 0.7, 'rgba(20,8,28,.15)');
        curve(c, [a, b + 0.9], [d, e + 0.9], [f, h + 0.9], 0.5, 'rgba(255,255,255,.12)');
      });
    if (!club && fine) curve(c, [-7, -28], [-1, -24.5], [5, -29], 0.7, 'rgba(20,8,28,.14)');
  }
  if (club) {
    disc(c, -0.5, -33, 6, v.d, 7);
    c.beginPath();
    c.moveTo(1, -39);
    c.quadraticCurveTo(5, -33, 11, -33.5);
    c.lineWidth = 2;
    c.strokeStyle = v.d;
    c.stroke();
  }
  c.restore();
  if (club) {
    const x = 5.6 + bust * 0.35,
      y = -24.5;
    disc(c, x, y, 3.7, v.d);
    disc(c, x, y, 2.9, v.c);
    c.strokeStyle = v.d;
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(x - 1.1, y - 1.7);
    c.lineTo(x - 1.1, y + 1.7);
    c.moveTo(x + 1.1, y - 1.7);
    c.lineTo(x + 1.1, y + 1.7);
    c.moveTo(x - 1.1, y);
    c.lineTo(x + 1.1, y);
    c.stroke();
  }
  if (v) {
    disc(c, -0.5, -32.6, 5.3, 'rgba(20,8,28,.28)', 6.2);
    disc(c, -0.5, -33, 4.6, skin, 5.5);
  }
  if (look.pack) drawStraps(c, look.pack);
  c.restore();
  drawLeg(near, false);
  if (look.medal) {
    c.save();
    c.rotate(lean);
    c.translate(bust * 0.6, -35);
    c.rotate(win ? 0 : Math.sin(ph * 2) * 0.14);
    limb(c, [-5, 0], [1, 18], 2.4, look.medal.vest.d);
    limb(c, [6, 0], [1, 18], 2.4, look.medal.vest.d);
    drawMedal(c, 1, 22, 6, look.medal, 1, false);
    c.restore();
  }
  /* head */
  c.save();
  c.translate(sh[0] * 1.25, sh[1] - 15);
  c.rotate(lean * 0.5);
  const big = { child: 1.18, teen: 1 }[age] || 0.92;
  c.translate(0, 12 * (1 - big));
  c.scale(big, big);
  const flop = win ? 0 : Math.sin(ph * 2) * 1.6,
    top = !['buzz', 'bald', 'afro', 'mohawk', 'fade'].includes(style);
  /* hair that hangs behind the head */
  c.fillStyle = hair;
  if (style === 'afro') disc(c, -4, -6, 17, hair, 16);
  if (style === 'bun') disc(c, -13, -10, 6, hair);
  if (style === 'long') {
    c.beginPath();
    c.moveTo(2, -13);
    c.quadraticCurveTo(-17, -14, -15, 4);
    c.quadraticCurveTo(-15, 16, -20 - flop, 25 + flop);
    c.quadraticCurveTo(-8, 27, -3, 12);
    c.closePath();
    c.fill();
  }
  if (style === 'pony') {
    c.beginPath();
    c.moveTo(-9, -10);
    c.quadraticCurveTo(-24, -13 - flop * 2, -27, 4 - flop * 3);
    c.quadraticCurveTo(-28, 11 - flop * 3, -24, 15 - flop * 3);
    c.quadraticCurveTo(-18, 2 - flop, -10, -2);
    c.closePath();
    c.fill();
  }
  if (style === 'plait')
    for (let k = 0; k < 6; k++) disc(c, -12 - k * 1.9 - flop * k * 0.25, 3 + k * 5.2, 4.4 - k * 0.35, hair, 3.7);
  const lock = (pts, w) => {
      c.beginPath();
      c.moveTo(...pts[0]);
      c.quadraticCurveTo(...pts[1], ...pts[2]);
      c.lineWidth = w;
      c.strokeStyle = hair;
      c.stroke();
    },
    tie = v ? v.c : '#e4576b';
  if (style === 'bob') {
    c.beginPath();
    c.moveTo(3, -13);
    c.bezierCurveTo(-17, -17, -18, 2, -15 - flop * 0.4, 11);
    c.quadraticCurveTo(-10, 15, -2, 11);
    c.closePath();
    c.fill();
  }
  if (style === 'wavy')
    for (let k = look.hat ? 1 : 0; k < 8; k++)
      disc(c, -10.5 - k * 1.3 - flop * k * 0.22 + (k & 1 ? 1.8 : -1.8), -5 + k * 4.6, 7.6 - k * 0.35, hair);
  if (style === 'halfup' || style === 'fringe') {
    c.beginPath();
    c.moveTo(2, -13);
    c.bezierCurveTo(-18, -16, -14, 6, -17 - flop, 26 + flop);
    c.quadraticCurveTo(-10, 30, -6, 24);
    c.quadraticCurveTo(-7, 14, -2, 10);
    c.closePath();
    c.fill();
  }
  if (style === 'halfup') disc(c, -9, -14, 5.6, hair);
  if (style === 'highpony') {
    c.beginPath();
    c.moveTo(-3, -13);
    c.bezierCurveTo(-10, -26 - flop, -28, -22 - flop * 2, -27, -4 - flop * 2);
    c.bezierCurveTo(-27, 6 - flop * 2, -31, 12 - flop * 3, -27, 18 - flop * 3);
    c.bezierCurveTo(-19, 10 - flop * 2, -18, -6, -9, -8);
    c.closePath();
    c.fill();
  }
  if (style === 'plaits') {
    for (let k = 0; k < 6; k++) disc(c, -13 - k * 2.6 - flop * k * 0.3, 4 + k * 4.6, 4 - k * 0.3, hair, 3.5);
    disc(c, -28 - flop * 1.7, 30, 2, tie);
  }
  if (style === 'braids')
    for (let k = 0; k < 6; k++) {
      const x = -16 + k * 2.7,
        e = [x - 9 + k * 0.9 - flop * 1.2, 21 + k * 1.6 + flop];
      lock([[x * 0.75, -6], [x - 3, 8], e], 2);
      disc(c, e[0], e[1], 1.6, k & 1 ? '#ffd23d' : tie);
    }
  if (style === 'space')
    [
      [-10, -13],
      [1, -17],
    ].forEach(([a, b]) => disc(c, a, b, 5.8, hair));
  const bunch = (x, y, ex, ey) => {
    c.beginPath();
    c.moveTo(x + 2, y - 2);
    c.bezierCurveTo(x - 8, y - 5, ex - 6, ey - 10, ex, ey);
    c.bezierCurveTo(ex + 5, ey - 5, x + 3, y + 8, x + 2, y - 2);
    c.closePath();
    c.fillStyle = hair;
    c.fill();
    disc(c, x, y, 2.4, tie);
  };
  if (style === 'pigtails') bunch(-10, -8, -24 - flop, 9 + flop * 2);
  /* the crest runs from the forehead over to the back of the neck */
  if (style === 'mohawk') {
    const pts = [];
    for (let k = 0; k <= 16; k++) {
      const a = -0.85 - (k / 16) * 2.55,
        q = k & 1 ? 23 - Math.abs(k - 7) * 0.55 : 16;
      pts.push([Math.cos(a) * q - (k & 1 ? 1.5 + flop * 0.5 : 0), Math.sin(a) * q]);
    }
    poly(c, [...pts, [-8, 5], [0, 0], [6, -7]], hair);
  }
  /* the neck, then a face with a brow, nose, lips, chin and jaw */
  const soft = age === 'child',
    slim = girl || soft,
    nx = soft ? 12 : girl ? 12.5 : 13.3,
    chin = soft ? 10.6 : girl ? 11.2 : 12;
  {
    const w = woman ? 3.4 : girl ? 3.7 : 4.3,
      g = c.createLinearGradient(-5, 0, 5, 0);
    g.addColorStop(0, deep);
    g.addColorStop(0.55, dark);
    g.addColorStop(1, skin);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-w - 1.4, 2);
    c.quadraticCurveTo(-w - 0.4, 9, -w - 1, 13.4);
    c.quadraticCurveTo(0, 18, w + 0.4, 14);
    c.quadraticCurveTo(w - 1, 11, w + 0.8, 7);
    c.closePath();
    c.fill();
    curve(c, [-1.6, 9.4], [0.8, 11.6], [1.8, 15], 0.7, INK);
  }
  const face = () => {
    c.beginPath();
    if (soft) {
      c.moveTo(0, -12.2);
      c.bezierCurveTo(6.4, -12.4, 10.2, -8.6, 10.4, -3.4);
      c.quadraticCurveTo(10.3, -1.4, 10.4, 0.2);
      c.quadraticCurveTo(12.4, 1.2, 11.8, 2.3);
      c.quadraticCurveTo(11.2, 3, 10.6, 3.2);
      c.quadraticCurveTo(11.3, 4.2, 10.6, 5);
      c.quadraticCurveTo(10.9, 6.4, 9.9, 7);
      c.bezierCurveTo(9.6, 10, 5.6, 11.6, 2, 11);
      c.bezierCurveTo(-4, 11.2, -11.2, 7, -11.2, -1.4);
      c.bezierCurveTo(-11, -8.6, -6, -12.2, 0, -12.2);
      c.closePath();
      return;
    }
    c.moveTo(0, -12.2);
    c.bezierCurveTo(5.4, -12.3, 9.2, -9.4, 10, -5.4);
    c.quadraticCurveTo(10.7, -3.9, 9.9, -2.3);
    c.quadraticCurveTo(10.9, -0.4, nx, 1.7);
    c.quadraticCurveTo(nx + 0.1, 3, 11, 3.2);
    c.quadraticCurveTo(11.9, 4.1, 11.3, 5);
    c.quadraticCurveTo(10.8, 5.3, 11.2, 5.7);
    c.quadraticCurveTo(11.5, 6.8, 10.2, 7.3);
    c.quadraticCurveTo(10.9, 9, 9.5, chin - 1.2);
    c.quadraticCurveTo(7.4, chin + 0.5, 4.6, chin - 0.5);
    c.quadraticCurveTo(-1, 10.9, -4.6, 8.4);
    c.bezierCurveTo(-9.4, 8.4, -11.6, 4, -11.3, -2);
    c.bezierCurveTo(-11, -8.6, -6, -12.2, 0, -12.2);
    c.closePath();
  };
  {
    const g = c.createRadialGradient(6, -4, 1, 3, -1, 16);
    g.addColorStop(0, lit);
    g.addColorStop(0.42, skin);
    g.addColorStop(1, dark);
    face();
    c.fillStyle = g;
    c.fill();
    c.save();
    c.clip();
    glow(0, 12, 9, 'rgba(50,14,14,.3)');
    glow(6.6, 2.2, 4.4, 'rgba(255,255,255,.17)');
    glow(3, -8, 7, 'rgba(255,255,255,.1)');
    if (!soft) curve(c, [9.9, -1.6], [10.1, 1], [10.9, 2.9], 0.7, 'rgba(60,20,20,.2)');
    curve(c, [10.3, 2.5], [11.1, 2.1], [11.6, 2.9], 0.7, 'rgba(50,14,14,.5)');
    c.restore();
  }
  if (look.track) {
    const m = c.getTransform();
    look.track.mouth = [m.a * 11 + m.c * 5 + m.e, m.b * 11 + m.d * 5 + m.f];
  }
  if (look.mood === 'sick') {
    c.globalAlpha = 0.5;
    disc(c, 0, 0, girl ? 10.6 : 11, '#6fb23a', 12);
    c.globalAlpha = 1;
  }
  if (look.mood === 'weary') {
    c.globalAlpha = 0.35;
    disc(c, 3.6, 3.4, 4, '#e8402c', 3);
    c.globalAlpha = 1;
  }
  if (style === 'buzz' || style === 'mohawk') {
    c.save();
    c.globalAlpha = style === 'mohawk' ? 0.3 : 0.75;
    c.beginPath();
    c.ellipse(0, 0, 11.4, 12.4, 0, Math.PI * 0.86, Math.PI * 1.83);
    c.quadraticCurveTo(-1, -7, -5, -1);
    c.closePath();
    c.fillStyle = hair;
    c.fill();
    c.restore();
  }
  if (style === 'afro') {
    c.beginPath();
    c.moveTo(9, -6);
    c.quadraticCurveTo(9, -16, -2, -16);
    c.quadraticCurveTo(-15, -14, -12, 4);
    c.quadraticCurveTo(-6, 4, -5, -2);
    c.quadraticCurveTo(0, -7, 9, -6);
    c.fillStyle = hair;
    c.fill();
  }
  if (top) {
    c.beginPath();
    c.moveTo(9, -5);
    c.quadraticCurveTo(11, -14, 1, -14 - flop * 0.4);
    c.quadraticCurveTo(-13, -14, -12, 0);
    c.quadraticCurveTo(-12, 6, -8, 8);
    c.quadraticCurveTo(-6, 2, -4, -2);
    c.quadraticCurveTo(0, -7, 9, -5);
    c.fillStyle = hair;
    c.fill();
  }
  if (style === 'curly')
    [
      [7, -11],
      [1, -14],
      [-5, -14],
      [-10, -10],
      [-13, -4],
      [-12, 2],
    ].forEach(([a, b], i) => {
      if (i > 3 || !look.hat || look.hat.style === 'visor') disc(c, a, b - flop * 0.3 * (i < 3), 4.8, hair);
    });
  if (style === 'short') {
    c.beginPath();
    c.moveTo(3, -13);
    c.quadraticCurveTo(-4, -20 - flop, -11, -14 - flop);
    c.quadraticCurveTo(-7, -13, -5, -10);
    c.fill();
  }
  if (style === 'bob') {
    c.beginPath();
    c.moveTo(8, -7);
    c.quadraticCurveTo(-1, -9, -4.5, -1);
    c.quadraticCurveTo(-3, 7, -4, 11.5);
    c.quadraticCurveTo(-12, 14, -14, 8);
    c.lineTo(-11, -7);
    c.closePath();
    c.fillStyle = hair;
    c.fill();
  }
  if (style === 'fringe' || style === 'bob') {
    c.beginPath();
    c.moveTo(10.6, -3.6);
    c.quadraticCurveTo(12, -14.6, 1, -14.6);
    c.lineTo(-8, -8);
    c.quadraticCurveTo(2, -4.4, 10.6, -3.6);
    c.fillStyle = hair;
    c.fill();
  }
  if (style === 'mohawk') {
    c.beginPath();
    c.moveTo(8, -8.6);
    c.quadraticCurveTo(-1, -14, -8, -9);
    c.quadraticCurveTo(-12, -5, -11.6, 3);
    c.quadraticCurveTo(-16, -6, -10, -12);
    c.quadraticCurveTo(0, -18, 8, -8.6);
    c.fillStyle = hair;
    c.fill();
  }
  if (style === 'pigtails') bunch(-6, -3, -13 - flop * 0.8, 18 + flop);
  /* full on top, with the sides getting shorter and shorter towards the ear and neck */
  if (style === 'fade' || style === 'quiff') {
    const see = q =>
        hair[0] === '#'
          ? hair +
            Math.round(q * 255)
              .toString(16)
              .padStart(2, '0')
          : hair.replace('rgb', 'rgba').replace(')', `,${q})`),
      g = c.createLinearGradient(0, -7, 0, 8);
    [
      [0, 1],
      [0.3, 0.85],
      [0.65, 0.4],
      [1, 0],
    ].forEach(([k, q]) => g.addColorStop(k, see(q)));
    c.beginPath();
    c.moveTo(9.4, -6);
    c.quadraticCurveTo(10, -13, 1, -13.4);
    c.quadraticCurveTo(-12.4, -13, -11.4, 0);
    c.quadraticCurveTo(-11, 6, -8, 8.6);
    c.lineTo(-4.6, 6);
    c.quadraticCurveTo(-1, 3, 0.4, 0);
    c.quadraticCurveTo(0.4, -4.6, 3, -5.6);
    c.closePath();
    c.fillStyle = g;
    c.fill();
    /* swept up and back at the front */
    if (style === 'quiff') {
      c.beginPath();
      c.moveTo(9.8, -6.4);
      c.quadraticCurveTo(14.6, -14, 8.6, -19.4 - flop * 0.3);
      c.quadraticCurveTo(1, -21.4 - flop * 0.3, -6, -17.4);
      c.quadraticCurveTo(-12.6, -13.4, -11.8, -4);
      c.lineTo(-6, -7);
      c.quadraticCurveTo(3, -9.4, 9.8, -6.4);
      c.closePath();
      c.fillStyle = hair;
      c.fill();
      for (let i = 0; i < 6; i++)
        curve(
          c,
          [8.6 - i * 2.6, -8],
          [10.4 - i * 3, -15],
          [5 - i * 2.7, -18.4 + i * 0.8],
          0.7,
          i % 2 ? 'rgba(255,255,255,.22)' : 'rgba(70,20,0,.25)',
        );
    } else
      [
        [8, -10],
        [4.4, -13],
        [0, -14.6],
        [-4.6, -13.8],
        [-8.4, -11],
        [2, -10.4],
        [-3, -10.6],
      ].forEach(([a, b], i) => disc(c, a, b - flop * 0.25 * (i < 3), 3.7, hair));
  }
  if (style === 'pixie') {
    c.beginPath();
    c.moveTo(10.8, -4);
    c.quadraticCurveTo(12, -17, 0, -16.4);
    c.quadraticCurveTo(-13, -16, -13, -1);
    c.quadraticCurveTo(-12.6, 7, -8, 10);
    c.lineTo(-6.6, 1);
    c.lineTo(-3.6, 4.4);
    c.quadraticCurveTo(-3.4, -4, 3, -6);
    c.quadraticCurveTo(7, -6.6, 10.8, -4);
    c.fillStyle = hair;
    c.fill();
  }
  if (style === 'wavy' || style === 'halfup')
    lock(
      [
        [-6, -6],
        [-9.6, 1],
        [-6.4, 9],
      ],
      4,
    );
  if (style === 'plaits') {
    for (let k = 0; k < 5; k++) disc(c, -7 - k * 0.9 - flop * k * 0.2, 7 + k * 4.4, 3.9 - k * 0.25, hair, 3.4);
    disc(c, -11.4 - flop, 28, 2, tie);
  }
  if (style === 'highpony') disc(c, -6.6, -12.4, 2.6, tie);
  if (style === 'pony' || style === 'bun') disc(c, -9.5, -8.5, 2.3, v ? v.c : '#e4576b');
  /* strands and curls, light and dark by turns */
  if (fine) {
    const LT = 'rgba(255,255,255,.13)',
      DK = 'rgba(10,4,8,.2)',
      open = !look.hat || look.hat.style === 'visor',
      lerp = (a, b, q) => a + (b - a) * q;
    if (open && ['curly', 'afro', 'fade'].includes(style)) {
      const R = style === 'afro' ? [12.4, 18] : style === 'fade' ? [10.6, 14.6] : [11, 15.5];
      for (let i = 0; i < 44; i++) {
        const a =
            Math.PI * ({ afro: 0.92, fade: 1.24 }[style] || 1.08) +
            ((i * 0.618) % 1) * Math.PI * ({ afro: 0.92, fade: 0.54 }[style] || 0.74),
          q = lerp(...R, rnd(i + 31));
        c.beginPath();
        c.arc(
          Math.cos(a) * q * 0.94 - (style === 'afro' ? 2.4 : 0),
          Math.sin(a) * q - (style === 'afro' ? 1 : -1),
          style === 'afro' ? 1 : 0.85,
          i,
          i + 3.4,
        );
        c.lineWidth = 0.4;
        c.strokeStyle = i % 2 ? LT : DK;
        c.stroke();
      }
    } else if (open && top)
      for (let i = 0; i < 13; i++) {
        const q = (i + 0.5) / 13;
        curve(
          c,
          [lerp(8.6, 7.4, q), lerp(-7.6, -5.6, q)],
          [lerp(-1, -1.5, q), lerp(-23.6, -8.5, q) - flop * 0.3],
          [lerp(-11.2, -5.6, q), lerp(2, 3.4, q)],
          i % 3 === 1 ? 0.9 : 0.4,
          i % 3 === 1 ? LT : DK,
        );
      }
    const tail = {
      pony: [[-11, -9], [-24, -12 - flop * 2], [-25, 12 - flop * 3], 3],
      highpony: [[-7, -15], [-27, -18 - flop * 2], [-27, 13 - flop * 3], 3.4],
      long: [[-10, -4], [-13.5, 8], [-16 - flop, 23 + flop], 3],
      halfup: [[-10, -4], [-13, 10], [-13 - flop, 24 + flop], 3],
      fringe: [[-10, -4], [-13, 10], [-13 - flop, 24 + flop], 3],
      bob: [[-10, -5], [-14, 3], [-11.5 - flop * 0.4, 10], 2.2],
    }[style];
    if (tail)
      for (let i = -2; i < 3; i++) {
        const [a, q, b, w] = tail,
          o = (i / 2) * w;
        curve(
          c,
          [a[0] + o * 0.4, a[1]],
          [q[0] + o, q[1] + (style.includes('pony') ? Math.abs(o) : 0)],
          [b[0] + o * 0.7, b[1] - Math.abs(o)],
          0.5,
          i & 1 ? LT : DK,
        );
      }
  }
  if (f > 0.45 && !look.hat && !look.bare) {
    c.beginPath();
    c.moveTo(-11.5, -4);
    c.quadraticCurveTo(0, -9.5, 10, -6);
    c.lineWidth = 3;
    c.strokeStyle = v ? v.d : '#fff';
    c.stroke();
  }
  if (age === 'older') {
    c.strokeStyle = dark;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(2.8, -2);
    c.lineTo(0.6, -3.2);
    c.moveTo(2.8, -0.4);
    c.lineTo(0.4, -0.4);
    c.moveTo(3.4, -5.4);
    c.quadraticCurveTo(6, -6.4, 8.6, -5.2);
    c.moveTo(2.4, 3.4);
    c.quadraticCurveTo(1.4, 5.4, 2, 7.4);
    c.stroke();
  }
  if (age === 'child') glow(5, 4.2, 3.8, 'rgba(232,96,76,.45)');
  const beard = look.beard || 'none',
    furry = beard === 'short' || beard === 'long';
  if (furry || beard === 'stubble') {
    c.save();
    if (!furry) {
      c.globalAlpha = 0.32;
      c.beginPath();
      c.ellipse(0, 0, 11, 12, 0, 0, TAU);
      c.clip();
    }
    c.beginPath();
    c.moveTo(-4.5, 1);
    c.quadraticCurveTo(-1, 4, 3, 3.4);
    c.quadraticCurveTo(7, 1.6, 10.6, 4);
    c.quadraticCurveTo(12, 9, beard === 'long' ? 9 : 7, beard === 'long' ? 20 : 13);
    c.quadraticCurveTo(beard === 'long' ? 4 : 1, beard === 'long' ? 22 : 15, -4, 10.5);
    c.quadraticCurveTo(-7, 7, -4.5, 1);
    c.closePath();
    c.fillStyle = hair;
    c.fill();
    c.restore();
  }
  if (beard === 'tache') {
    c.beginPath();
    c.moveTo(3, 6);
    c.quadraticCurveTo(5, 2.4, 11, 4);
    c.lineWidth = 2.6;
    c.strokeStyle = hair;
    c.stroke();
  }
  /* the ear, the eye and the eyebrow */
  {
    c.save();
    c.translate(-3, 1.4);
    c.rotate(-0.12);
    disc(c, 0, 0, 2.7, dark, 3.7);
    disc(c, 0.3, -0.1, 2.1, skin, 3);
    curve(c, [0.9, -1.9], [-1.6, -1.6], [-0.5, 1.5], 0.7, INK);
    disc(c, 0.3, 0.3, 0.7, 'rgba(50,14,14,.35)', 1);
    c.restore();
  }
  {
    const ink = '#1a0e14',
      wide2 = soft ? 1.38 : age === 'teen' ? 1.14 : 1.06;
    c.save();
    c.translate(soft ? 6.5 : 6.9, soft ? -0.1 : -0.9);
    c.scale(wide2, wide2 * (look.mood ? 0.7 : 1));
    c.beginPath();
    c.moveTo(-2.2, 0.2);
    c.quadraticCurveTo(-0.4, -1.9, 2, -0.3);
    c.quadraticCurveTo(0.4, 1.3, -2.2, 0.2);
    c.fillStyle = '#fff';
    c.fill();
    c.save();
    c.clip();
    disc(c, 0.55, -0.25, 1.15, '#4b2d1b');
    disc(c, 0.65, -0.25, 0.6, '#120a0c');
    disc(c, 0.95, -0.65, 0.32, '#fff');
    c.restore();
    curve(c, [-2.4, 0.25], [-0.4, -2.1], [2.1, -0.35], 0.65, ink);
    curve(c, [-1.6, 0.75], [0.2, 1.3], [1.6, 0.3], 0.3, INK);
    curve(c, [-1.9, -1.4], [0, -2.9], [2, -1.6], 0.35, INK);
    c.restore();
    if (!look.glasses || !['goggles', 'diamond', 'flame'].includes(look.glasses.style))
      curve(
        c,
        soft ? [4.2, -4.2] : [3.7, -4.1],
        [6.4, slim ? -6 : -5.7],
        soft ? [8.8, -4.6] : [9.4, -4.5],
        soft ? 0.7 : slim ? 0.8 : 1.25,
        age === 'older' || style !== 'bald' ? hair : '#3a2a24',
      );
  }
  if (look.g === 'f') {
    if (!look.mood)
      [
        [8.2, -1.7, 9.3, -2.7],
        [7.4, -2.1, 8.1, -3.2],
      ].forEach(q => limb(c, [q[0], q[1]], [q[2], q[3]], 0.5, '#1a0e14'));
    if (woman) {
      c.beginPath();
      c.moveTo(4.7, -2.7);
      c.quadraticCurveTo(6.6, -4.2, 8.7, -2.9);
      c.lineWidth = 0.7;
      c.strokeStyle = 'rgba(120,40,60,.35)';
      c.stroke();
    }
  }
  if (look.glasses) drawGlasses(c, look.glasses.style, look.glasses.c);
  if (look.hat) drawHat(c, look.hat.style, look.hat.c);
  if (look.ear) drawEars(c, look.ear, !!look.hat && look.hat.style !== 'visor');
  if (look.shades) {
    limb(c, [-4, -2.2], [4, -1.6], 1.8, '#17131f');
    c.beginPath();
    c.moveTo(2, -4.4);
    c.lineTo(11.4, -3.6);
    c.quadraticCurveTo(12, 1.6, 7.6, 1.8);
    c.quadraticCurveTo(3, 1.8, 2, -4.4);
    c.fillStyle = '#17131f';
    c.fill();
    limb(c, [4.6, -2.6], [7.4, -2.4], 1.2, '#5fe0ff');
  }
  if (girl && !furry && age !== 'child') glow(5, 3.4, 3.4, 'rgba(232,96,76,.4)');
  if (woman) disc(c, -2.8, 5, 1.1, '#ffd23d');
  if (look.mood) {
    if (look.mood === 'sick') disc(c, 8.8, 6, 2.1, '#5a1c22', 2.6);
    else disc(c, 9, 6.1, 1.6, '#5a1c22', 1.3);
  } else {
    const lip = furry ? '#d99383' : woman ? '#b8324a' : tint(dark, 0.74);
    if (win) {
      c.beginPath();
      c.moveTo(11, 5);
      c.quadraticCurveTo(8.4, 5.7, 5.6, 4.6);
      c.quadraticCurveTo(7, 8.8, 10.7, 7);
      c.closePath();
      c.fillStyle = '#6b1f26';
      c.fill();
      c.save();
      c.clip();
      limb(c, [5, 4.9], [11.4, 5.5], 1.5, '#fff');
      c.restore();
      c.lineWidth = 0.7;
      c.strokeStyle = lip;
      c.stroke();
    } else {
      if (!furry) {
        c.beginPath();
        c.moveTo(11.3, 4.7);
        c.quadraticCurveTo(9.4, 4.9, 6.8, 5.3);
        c.quadraticCurveTo(8.8, 7.8, 11.1, 6.7);
        c.closePath();
        c.globalAlpha *= woman ? 0.85 : 0.4;
        c.fillStyle = woman ? '#c0394f' : soft ? '#d9746c' : '#a8483f';
        c.fill();
        c.globalAlpha /= woman ? 0.85 : 0.4;
      }
      curve(c, [11.2, 5.5], [8.8, 6.7], [6.1, 4.9], 0.5, furry ? lip : 'rgba(60,14,18,.8)');
    }
    if (!soft && age !== 'teen') curve(c, [6, 4], [5.1, 5.2], [5.7, 6.3], 0.45, 'rgba(60,20,20,.2)');
  }
  c.restore();
  /* the pacer's flag: the pole goes behind the hand, and the cloth ripples back over his head */
  if (look.flag) {
    const px = sh[0] + 17 * Math.sin(1.1) + 16 * Math.sin(2.6),
      py = sh[1] - 3,
      W = 74,
      H = 25,
      top = py - 82,
      wave = k => Math.sin(ph * 1.3 - k * 4) * 2.6 * k;
    limb(c, [px, py + 16], [px, top - 3], 2.6, '#f4f1f7');
    disc(c, px, top - 5, 2.8, '#ffd23d');
    c.beginPath();
    c.moveTo(px, top);
    for (let k = 1; k <= 10; k++) c.lineTo(px - (W * k) / 10, top + wave(k / 10));
    c.lineTo(px - W + 7, top + H / 2 + wave(1));
    for (let k = 10; k >= 0; k--) c.lineTo(px - (W * k) / 10, top + H + wave(k / 10));
    c.closePath();
    c.fillStyle = '#eaff3d';
    c.fill();
    c.lineWidth = 1.4;
    c.strokeStyle = '#24102f';
    c.stroke();
    c.save();
    c.translate(px - W / 2 + 3, top + H / 2 + wave(0.5) + 1);
    c.rotate(-wave(1) / W);
    c.fillStyle = '#24102f';
    c.font = '800 20px "Barlow Condensed","Arial Narrow",sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(look.flag, 0, 0, W - 14);
    c.restore();
  }
  const hand = drawArm(ph, false);
  if (look.sip) {
    c.save();
    c.translate(hand[0] + 1, hand[1] - 3);
    c.rotate(-1.15);
    drawBottle(c, 0, 0, 0.8, look.sip === 'gel');
    c.restore();
  }
  if (look.cup) {
    const cx = (hand[0] + backHand[0]) / 2,
      cy = Math.min(hand[1], backHand[1]) - 4;
    c.save();
    c.translate(cx, cy);
    c.strokeStyle = '#d99a00';
    c.lineWidth = 2.6;
    c.beginPath();
    c.arc(-11, -17, 5.5, 0, TAU);
    c.moveTo(16.5, -17);
    c.arc(11, -17, 5.5, 0, TAU);
    c.stroke();
    c.beginPath();
    c.moveTo(-11, -27);
    c.lineTo(11, -27);
    c.quadraticCurveTo(10, -8, 2, -6);
    c.lineTo(2, -1);
    c.lineTo(-2, -1);
    c.lineTo(-2, -6);
    c.quadraticCurveTo(-10, -8, -11, -27);
    c.fillStyle = '#ffd23d';
    c.fill();
    box(c, 3, -26, 3, 14, '#fff6c8', 1);
    box(c, -8, -2, 16, 5, '#d99a00', 1);
    c.restore();
  }
  c.restore();
};

/* sweat flying off a tired runner. x and y are the mouth. */
export const drawSweat = (c, x, y, t) => {
  for (let i = 0; i < 7; i++) {
    const k = (t * 1.5 + rnd(i)) % 1;
    c.globalAlpha = 1 - k;
    disc(
      c,
      x - 18 - k * 46 - rnd(i + 4) * 12,
      y - 18 - Math.sin(k * 3) * 16 + k * 22 + rnd(i + 9) * 14,
      2.4,
      '#8fe0ff',
      3.4,
    );
  }
  c.globalAlpha = 1;
};
/* a cartoon fountain of sick, t seconds after it starts. It lands in a puddle that is left behind as the runner moves on by "gone". */
const SICK = ['#a8c83c', '#c7d94f', '#e0a43a', '#86a82c', '#f0c95a'];
export const drawSick = (c, x, y, ground, t, gone) => {
  let down = 0;
  for (let i = 0; i < 110; i++) {
    const a = t - i * 0.013;
    if (a < 0) break;
    const vx = 235 + rnd(i) * 130,
      vy = -95 - rnd(i + 50) * 75,
      land = (-vy + Math.sqrt(vy * vy + 2 * 620 * Math.max(1, ground - y))) / 620,
      col = SICK[i % 5];
    if (a < land) disc(c, x + vx * a, y + vy * a + 310 * a * a, 3 + rnd(i + 7) * 4.5, col);
    else down++;
  }
  if (down) {
    const px = x + 205 - gone,
      big = Math.min(1, down / 80);
    disc(c, px, ground + 2, 62 * big, SICK[3], 9 * big);
    disc(c, px - 6, ground, 50 * big, SICK[0], 6.5 * big);
    for (let i = 0; i < down / 5; i++)
      disc(c, px + (rnd(i + 20) - 0.5) * 120 * big, ground + (rnd(i + 60) - 0.5) * 12, 2 + rnd(i) * 3, SICK[i % 5], 2);
  }
};

/* ---------- scenery ---------- */
export const tree = (c, x, y, s, g = '#3f8a45', d = '#2d6b3a') => {
  box(c, x - 4 * s, y - 34 * s, 8 * s, 36 * s, '#6b4630');
  disc(c, x, y - 58 * s, 28 * s, d, 32 * s);
  disc(c, x - 15 * s, y - 46 * s, 19 * s, d);
  disc(c, x + 5 * s, y - 66 * s, 21 * s, g);
  disc(c, x + 14 * s, y - 50 * s, 17 * s, g);
};
export const cloud = (c, x, y, s) => {
  c.globalAlpha = 0.85;
  disc(c, x, y, 34 * s, '#fff', 11 * s);
  disc(c, x - 12 * s, y - 9 * s, 16 * s, '#fff', 12 * s);
  disc(c, x + 9 * s, y - 12 * s, 19 * s, '#fff', 15 * s);
  c.globalAlpha = 1;
};
const hills = (c, w, y, o, amp, len, f) => {
  c.beginPath();
  c.moveTo(0, 420);
  for (let x = 0; x <= w + 12; x += 12)
    c.lineTo(x, y - amp * (Math.sin((x + o) / len) + 0.5 * Math.sin(((x + o) / len) * 2.3 + 1)));
  c.lineTo(w + 12, 420);
  c.closePath();
  c.fillStyle = f;
  c.fill();
};
/* repeat a thing along a layer that moves at its own speed */
export const along = (w, off, gap, pad, f) => {
  for (let i = Math.floor((off - pad) / gap); i * gap - off < w + pad; i++) f(i * gap - off, i);
};
export const people = (c, x, y, i, t) => {
  const q = ['#e0383e', '#1f7ac4', '#f0b11d', '#7a3fb0', '#159a7c'][Math.floor(rnd(i) * 5)],
    up = Math.sin(t * 7 + i) * 3;
  limb(c, [x, y - 4], [x, y - 20], 8, '#3a3346');
  limb(c, [x, y - 24], [x, y - 36], 13, q);
  limb(c, [x + 4, y - 38], [x + 11, y - 54 + up], 4, q);
  disc(c, x, y - 50, 7, ['#e8b48c', '#8a5a3c', '#c98f68', '#5c3a28'][i & 3]);
};

const PATHS = {
  peninsula: ['#9aa0a8', '#7c8a5a'],
  whitstable: ['#c9bfae', '#d8c48f'],
  sutcliffe: ['#b9a88a', '#5f9e4a'],
  canterbury: ['#b3a58c', '#6aa552'],
  charlton: ['#79b356', '#5f9a45'],
  hilly: ['#a99f94', '#5b9748'],
  dulwich: ['#8f959c', '#62a24e'],
  peckham: ['#9b9a98', '#74ab55'],
  thamespath: ['#b5aa9b', '#8a9a5c'],
  bexley: ['#a8a196', '#5f9e4e'],
};
const SKIES = {
  peninsula: ['#5fb0e6', '#d8effa'],
  whitstable: ['#57b9e8', '#fdeccb'],
  sutcliffe: ['#7cc4ea', '#eaf6f2'],
  canterbury: ['#86bfe6', '#fbe6cf'],
  charlton: ['#74bde8', '#e6f4f7'],
  hilly: ['#8db7dd', '#f5dfd2'],
  dulwich: ['#6fc0ea', '#eef7ee'],
  peckham: ['#7fb4e2', '#fbe9d8'],
  thamespath: ['#6aa9d8', '#f3ead9'],
  bexley: ['#79bfe8', '#eaf4ee'],
};

/* weather in front of the runners: rain or blowing leaves. The sky is changed in drawScene. */
export const drawWeather = (c, w, sky, t) => {
  if (sky === 'rainy') {
    c.fillStyle = 'rgba(38,52,84,.2)';
    c.fillRect(0, 0, w, 420);
    c.strokeStyle = 'rgba(226,240,255,.6)';
    c.lineWidth = 1.6;
    c.beginPath();
    for (let i = 0; i < w / 7; i++) {
      const y = ((rnd(i) * 460 + t * (620 + rnd(i + 3) * 260)) % 460) - 30,
        x = (rnd(i + 7) * (w + 120) - y * 0.22 + w + 120) % (w + 120);
      c.moveTo(x, y);
      c.lineTo(x - 5, y + 20);
    }
    c.stroke();
    c.lineWidth = 1.2;
    for (let i = 0; i < w / 45; i++) {
      const q = (t * 1.8 + rnd(i)) % 1,
        x = rnd(i + Math.floor(t * 1.8 + rnd(i)) * 13) * w;
      c.globalAlpha = 1 - q;
      c.beginPath();
      c.ellipse(x, 340 + rnd(i + 5) * 60, 3 + q * 9, 1 + q * 2.6, 0, 0, TAU);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  if (sky === 'windy') {
    c.strokeStyle = 'rgba(255,255,255,.7)';
    c.lineWidth = 2.4;
    for (let i = 0; i < 7; i++) {
      const x = w + 160 - ((t * (330 + rnd(i) * 200) + rnd(i + 4) * (w + 400)) % (w + 400)),
        y = 70 + i * 44 + Math.sin(t * 2 + i) * 6;
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(x + 40, y - 9, x + 80, y + 9, x + 130, y);
      if (i % 2) c.arc(x + 130, y - 8, 8, Math.PI / 2, -Math.PI, true);
      c.stroke();
    }
    for (let i = 0; i < 16; i++) {
      const x = w + 40 - ((t * (260 + rnd(i) * 220) + rnd(i + 11) * (w + 80)) % (w + 80)),
        y = 130 + rnd(i + 2) * 250 + Math.sin(t * 5 + i) * 16;
      c.save();
      c.translate(x, y);
      c.rotate(t * 6 + i);
      disc(c, 0, 0, 6, ['#d9822b', '#b5481d', '#8fae45', '#e3b23c'][i & 3], 2.8);
      c.restore();
    }
  }
};

export const drawScene = (c, w, id, off, t, sky = 'sunny') => {
  const g = c.createLinearGradient(0, 0, 0, 290);
  g.addColorStop(0, SKIES[id][0]);
  g.addColorStop(1, SKIES[id][1]);
  c.fillStyle = g;
  c.fillRect(0, 0, w, 420);
  if (sky !== 'rainy') disc(c, w * 0.8, 70, 26, '#fff6c9');
  along(w, off * 0.04 + t * (sky === 'windy' ? 60 : 4), sky === 'sunny' ? 260 : 170, 90, (x, i) =>
    cloud(c, x, 46 + rnd(i) * 50, (sky === 'rainy' ? 1.3 : 0.8) + rnd(i + 9) * 0.6),
  );
  if (sky === 'rainy') {
    c.fillStyle = 'rgba(62,74,100,.58)';
    c.fillRect(0, 0, w, 300);
  }
  if (id === 'peninsula') {
    along(w, off * 0.1, 74, 60, (x, i) => {
      const h = 50 + rnd(i) * 90;
      box(c, x, 262 - h, 46, h, '#a9c3d6');
      box(c, x + 32, 262 - h, 14, h, '#93b0c6');
      for (let y = 0; y < h - 14; y += 13) box(c, x + 6, 268 - h + y, 22, 4, '#c9dce8');
    });
    along(w, off * 0.22, 900, 240, x => {
      x += 260;
      for (let k = 0; k < 6; k++) {
        const px = x - 130 + k * 52;
        limb(c, [px, 246], [px + (k - 2.5) * 7, 128 + Math.abs(k - 2.5) * 6], 4, '#e8b21c');
      }
      c.beginPath();
      c.moveTo(x - 185, 264);
      c.quadraticCurveTo(x, 130, x + 185, 264);
      c.closePath();
      c.fillStyle = '#f7f7f2';
      c.fill();
      c.beginPath();
      c.moveTo(x + 30, 199);
      c.quadraticCurveTo(x + 120, 214, x + 185, 264);
      c.lineTo(x + 60, 264);
      c.closePath();
      c.fillStyle = '#dcdfe2';
      c.fill();
    });
    c.strokeStyle = '#5d6b7c';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(0, 112);
    c.lineTo(w, 96);
    c.stroke();
    along(w, off * 0.22 + t * 14, 210, 40, (x, i) => {
      const y = 112 - (16 * x) / w;
      limb(c, [x, y], [x, y + 9], 1.5, '#5d6b7c');
      box(c, x - 11, y + 9, 22, 17, '#d3202f', 5);
      box(c, x - 8, y + 12, 16, 7, '#d6ecf5', 2);
    });
    box(c, 0, 262, w, 44, '#6fa3b8');
    along(w, off * 0.4 + t * 8, 70, 30, (x, i) => box(c, x, 272 + rnd(i) * 26, 34, 2, '#a9cfdc'));
    along(w, off * 0.4 - t * 10, 760, 90, x => {
      poly(
        c,
        [
          [x, 276],
          [x + 86, 276],
          [x + 78, 292],
          [x + 8, 292],
        ],
        '#23314a',
      );
      box(c, x + 18, 262, 46, 14, '#fff');
    });
    along(w, off * 0.8, 46, 10, x => limb(c, [x, 292], [x, 312], 3, '#4a5560'));
    box(c, 0, 292, w, 4, '#4a5560');
  } else if (id === 'whitstable') {
    box(c, 0, 214, w, 90, '#3f97b4');
    box(c, 0, 214, w, 10, '#74b9cc');
    along(w, off * 0.12, 120, 20, (x, i) => {
      limb(c, [x, 214], [x, 200], 1.4, '#fff');
      disc(c, x, 200, 1.6, '#fff');
      if (i % 3 === 0)
        poly(
          c,
          [
            [x + 50, 226],
            [x + 50, 186],
            [x + 74, 222],
          ],
          '#fff',
        );
    });
    along(w, off * 0.4 + t * 12, 90, 40, (x, i) => box(c, x, 232 + rnd(i) * 46, 40, 2.5, '#bfe4ec'));
    poly(
      c,
      [
        [0, 284],
        [w, 276],
        [w, 320],
        [0, 320],
      ],
      '#d9b878',
    );
    along(w, off * 0.6, 230, 40, x => {
      for (let k = 0; k < 6; k++) box(c, x + k * 9, 262 + k * 6, 5, 34, '#6e5138');
    });
    along(w, off * 0.8, 118, 90, (x, i) => {
      if (rnd(i + 3) < 0.25) return;
      const q = ['#e4576b', '#2f8fc9', '#f1bd3a', '#35a07f', '#8a62c4'][((i % 5) + 5) % 5];
      box(c, x, 252, 74, 58, q);
      for (let k = 8; k < 74; k += 12) box(c, x + k, 252, 2, 58, 'rgba(255,255,255,.35)');
      poly(
        c,
        [
          [x - 6, 254],
          [x + 37, 222],
          [x + 80, 254],
        ],
        '#fff',
      );
      poly(
        c,
        [
          [x + 6, 252],
          [x + 37, 229],
          [x + 68, 252],
        ],
        q,
      );
      box(c, x + 24, 268, 26, 42, '#fff');
    });
    along(w, off * 0.15 - t * 22, 330, 20, (x, i) => {
      const y = 90 + rnd(i) * 60,
        k = Math.sin(t * 6 + i) * 6;
      c.beginPath();
      c.moveTo(x - 12, y - k);
      c.quadraticCurveTo(x - 5, y - 6, x, y);
      c.quadraticCurveTo(x + 5, y - 6, x + 12, y - k);
      c.lineWidth = 2.6;
      c.strokeStyle = '#fff';
      c.stroke();
    });
  } else if (id === 'canterbury') {
    hills(c, w, 250, off * 0.1, 12, 170, '#a9cba0');
    along(w, off * 0.16, 1000, 220, x => {
      x += 330;
      const s = '#d8c6a0',
        d = '#bda87f';
      box(c, x - 130, 206, 260, 52, s);
      poly(
        c,
        [
          [x - 134, 206],
          [x + 134, 206],
          [x + 118, 188],
          [x - 118, 188],
        ],
        '#8d8f96',
      );
      for (let k = -116; k < 120; k += 22) {
        box(c, x + k, 218, 9, 32, d, 4);
      }
      [
        [-122, 128, 30],
        [-84, 128, 30],
        [-14, 86, 38],
      ].forEach(([a, y, b]) => {
        box(c, x + a, y, b, 256 - y, s);
        box(c, x + a + b * 0.68, y, b * 0.32, 256 - y, d);
        [0, b - 5].forEach(k =>
          poly(
            c,
            [
              [x + a + k, y],
              [x + a + k + 2.5, y - 20],
              [x + a + k + 5, y],
            ],
            d,
          ),
        );
        box(c, x + a + b / 2 - 4, y + 14, 8, 34, '#8b7750', 4);
      });
    });
    along(w, off * 0.3, 96, 60, (x, i) => {
      box(c, x, 236, 54, 30, ['#f3e7d2', '#c9674a', '#e6d3b0'][i & 1]);
      poly(
        c,
        [
          [x - 4, 238],
          [x + 27, 214],
          [x + 58, 238],
        ],
        '#8e4a38',
      );
    });
    hills(c, w, 272, off * 0.45, 5, 120, '#7fb765');
    box(c, 0, 284, w, 20, '#6fb0c0');
    along(w, off * 0.6 + t * 9, 80, 30, (x, i) => box(c, x, 288 + rnd(i) * 10, 30, 2, '#b9dde4'));
    along(w, off * 0.8, 250, 60, (x, i) => tree(c, x + rnd(i) * 60, 312, 0.95 + rnd(i) * 0.3, '#7aa84e', '#5b8a3e'));
  } else if (id === 'sutcliffe') {
    along(w, off * 0.1, 88, 60, (x, i) => {
      const h = 26 + rnd(i) * 22;
      box(c, x, 246 - h, 64, h, '#c7b8b0');
      poly(
        c,
        [
          [x - 4, 247 - h],
          [x + 32, 226 - h],
          [x + 68, 247 - h],
        ],
        '#a5786a',
      );
    });
    along(w, off * 0.2, 70, 60, (x, i) => tree(c, x, 262, 0.7 + rnd(i) * 0.3, '#6fae78', '#578f66'));
    hills(c, w, 262, off * 0.3, 4, 140, '#86bf6a');
    along(w, off * 0.5, 620, 220, x => {
      disc(c, x + 160, 288, 170, '#5fa9bd', 13);
      disc(c, x + 120, 285, 90, '#8fcbd6', 5);
      for (let k = 0; k < 9; k++) {
        const q = x + 6 + k * 10;
        limb(c, [q, 300], [q + 2, 270 - rnd(k) * 12], 2, '#4c7a3a');
        disc(c, q + 2, 268 - rnd(k) * 12, 2.4, '#7a4d2a', 6);
      }
      disc(c, x + 200, 284, 10, '#fff', 6);
      limb(c, [x + 208, 282], [x + 211, 270], 3, '#fff');
      disc(c, x + 212, 269, 3, '#fff');
    });
    along(w, off * 0.8, 330, 60, (x, i) => tree(c, x + rnd(i) * 120, 314, 1.1 + rnd(i) * 0.3));
  } else if (id === 'charlton') {
    along(w, off * 0.12, 64, 60, (x, i) => tree(c, x, 256, 0.8 + rnd(i) * 0.35, '#7db488', '#649a74'));
    along(w, off * 0.22, 1000, 220, x => {
      x += 300;
      box(c, x - 120, 170, 240, 92, '#a94f3c');
      box(c, x + 60, 170, 60, 92, '#933f30');
      [-120, 84].forEach(k => {
        box(c, x + k, 140, 36, 122, '#a94f3c');
        poly(
          c,
          [
            [x + k - 3, 140],
            [x + k + 18, 116],
            [x + k + 39, 140],
          ],
          '#5a6470',
        );
      });
      box(c, x - 18, 150, 36, 112, '#e6d9bf');
      box(c, x - 120, 166, 240, 5, '#e6d9bf');
      for (let r = 0; r < 3; r++)
        for (let k = -104; k < 110; k += 26) if (Math.abs(k + 6) > 24) box(c, x + k, 180 + r * 27, 12, 17, '#f4ecd8');
      box(c, x - 8, 232, 16, 30, '#4b2c22', 6);
    });
    hills(c, w, 266, off * 0.35, 4, 160, '#8fc66e');
    along(w, off * 0.6, 540, 60, x => {
      c.strokeStyle = '#fff';
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(x, 296);
      c.lineTo(x, 252);
      c.lineTo(x + 84, 252);
      c.lineTo(x + 84, 296);
      c.stroke();
    });
    along(w, off * 0.8, 360, 70, (x, i) => tree(c, x + rnd(i) * 90, 314, 1.25 + rnd(i) * 0.3, '#4c9a4c', '#357a40'));
  } else if (id === 'dulwich') {
    along(w, off * 0.12, 66, 60, (x, i) => tree(c, x, 258, 0.85 + rnd(i) * 0.35, '#74b184', '#5b9670'));
    hills(c, w, 262, off * 0.3, 4, 150, '#8cc873');
    along(w, off * 0.5, 700, 240, x => {
      disc(c, x + 170, 288, 190, '#63aec4', 13);
      disc(c, x + 130, 285, 100, '#94d0dc', 5);
      [
        [70, '#e4576b'],
        [230, '#f1bd3a'],
      ].forEach(([k, q]) => {
        const b = x + k + Math.sin(t + k) * 5;
        c.beginPath();
        c.moveTo(b - 26, 278);
        c.lineTo(b + 26, 278);
        c.quadraticCurveTo(b + 20, 292, b, 292);
        c.quadraticCurveTo(b - 20, 292, b - 26, 278);
        c.fillStyle = q;
        c.fill();
        limb(c, [b - 4, 277], [b - 4, 268], 7, '#3a3346');
        disc(c, b - 4, 261, 5, '#c98f68');
        limb(c, [b, 274], [b + 18, 290], 2, '#6b4630');
      });
    });
    along(w, off * 0.5, 700, 240, x => {
      x += 440;
      box(c, x, 246, 120, 48, '#f3e4c8');
      poly(
        c,
        [
          [x - 10, 248],
          [x + 60, 218],
          [x + 130, 248],
        ],
        '#4f7a5c',
      );
      for (let k = 10; k < 110; k += 26) box(c, x + k, 258, 16, 20, '#7fa9b8', 2);
    });
    along(w, off * 0.8, 280, 60, (x, i) => {
      tree(c, x + rnd(i) * 70, 312, 1.1 + rnd(i) * 0.3, '#4f9f55', '#387f45');
      limb(c, [x + 170, 314], [x + 170, 236], 4, '#2b3a3a');
      disc(c, x + 170, 230, 7, '#fff3b0');
    });
  } else if (id === 'peckham') {
    along(w, off * 0.07, 52, 60, (x, i) => {
      const h = 24 + rnd(i) * 60;
      box(c, x, 240 - h, 32, h, '#b9c3d2');
      if (i % 9 === 0)
        poly(
          c,
          [
            [x + 6, 240],
            [x + 22, 92],
            [x + 38, 240],
          ],
          '#a5b2c4',
        );
    });
    along(w, off * 0.16, 58, 60, (x, i) => {
      box(c, x, 214, 56, 46, ['#b0644c', '#c98a5f', '#a65a4a'][((i % 3) + 3) % 3]);
      poly(
        c,
        [
          [x, 215],
          [x + 28, 196],
          [x + 56, 215],
        ],
        '#6f5a5a',
      );
      [8, 32].forEach(k => box(c, x + k, 224, 14, 16, '#f2e8d8'));
    });
    hills(c, w, 262, off * 0.35, 6, 170, '#9ccb78');
    along(w, off * 0.55, 620, 120, x => {
      box(c, x, 284, 150, 14, '#7a5a3c', 4);
      for (let k = 0; k < 14; k++) {
        disc(c, x + 8 + k * 10.5, 280 - rnd(k) * 8, 7, '#4f9048');
        disc(c, x + 8 + k * 10.5, 274 - rnd(k) * 8, 4.5, ['#e4576b', '#f1bd3a', '#fff', '#b46bd0'][k & 3]);
      }
      limb(c, [x + 250, 296], [x + 250, 274], 4, '#4b3a2e');
      limb(c, [x + 300, 296], [x + 300, 274], 4, '#4b3a2e');
      box(c, x + 242, 272, 66, 6, '#8a5f3c', 2);
      box(c, x + 242, 258, 66, 6, '#8a5f3c', 2);
    });
    along(w, off * 0.8, 240, 60, (x, i) =>
      tree(c, x + rnd(i) * 90, 312, 1 + rnd(i) * 0.45, i & 1 ? '#8fae45' : '#4f9a50', i & 1 ? '#6f8f35' : '#3b7a42'),
    );
  } else if (id === 'thamespath') {
    along(w, off * 0.08, 80, 60, (x, i) => {
      const h = 30 + rnd(i) * 70;
      box(c, x, 248 - h, 50, h, '#b3c4d1');
      box(c, x + 36, 248 - h, 14, h, '#9fb3c3');
    });
    box(c, 0, 246, w, 56, '#7f9ea6');
    along(w, off * 0.35 + t * 9, 66, 30, (x, i) => box(c, x, 256 + rnd(i) * 38, 34, 2, '#b6cdd1'));
    along(w, off * 0.35 - t * 9, 820, 130, x => {
      poly(
        c,
        [
          [x, 262],
          [x + 124, 262],
          [x + 112, 282],
          [x + 10, 282],
        ],
        '#b4432f',
      );
      box(c, x + 14, 244, 26, 18, '#fff');
      [
        [50, '#1f7ac4'],
        [70, '#f0b11d'],
        [90, '#159a7c'],
      ].forEach(([k, q]) => box(c, x + k, 250, 18, 12, q));
    });
    along(w, off * 0.5, 1100, 330, x => {
      x += 420;
      c.beginPath();
      c.moveTo(x - 60, 312);
      c.quadraticCurveTo(x + 120, 160, x + 300, 312);
      c.closePath();
      c.fillStyle = '#7fae5c';
      c.fill();
      c.beginPath();
      c.moveTo(x + 40, 306);
      c.quadraticCurveTo(x + 150, 270, x + 90, 256);
      c.quadraticCurveTo(x + 70, 244, x + 122, 238);
      c.lineWidth = 5;
      c.strokeStyle = '#d8c9a8';
      c.stroke();
    });
    along(w, off * 0.5, 1100, 330, x => {
      x -= 60;
      box(c, x, 196, 210, 116, '#b07a4a');
      box(c, x, 190, 210, 8, '#e3cfa4');
      for (let r = 0; r < 3; r++)
        for (let k = 12; k < 200; k += 32) {
          box(c, x + k, 206 + r * 34, 18, 22, '#5b7683', 7);
          box(c, x + k + 8, 206 + r * 34, 2, 22, '#e3cfa4');
        }
    });
    along(w, off * 0.8, 60, 10, x => limb(c, [x, 290], [x, 314], 3.5, '#39424d'));
    box(c, 0, 290, w, 3, '#39424d');
    box(c, 0, 300, w, 2, '#39424d');
  } else if (id === 'bexley') {
    along(w, off * 0.1, 68, 60, (x, i) => tree(c, x, 250, 0.8 + rnd(i) * 0.3, '#7cb58a', '#639b76'));
    hills(c, w, 246, off * 0.22, 14, 190, '#97c983');
    along(w, off * 0.22, 900, 200, x => {
      x += 300;
      box(c, x - 80, 158, 160, 76, '#f1e6cf');
      box(c, x + 40, 158, 40, 76, '#ddcfb2');
      poly(
        c,
        [
          [x - 88, 160],
          [x, 128],
          [x + 88, 160],
        ],
        '#7c8590',
      );
      box(c, x - 26, 118, 10, 24, '#d5c5a5');
      box(c, x + 16, 118, 10, 24, '#d5c5a5');
      [168, 200].forEach(y => {
        for (let k = -68; k < 70; k += 27) box(c, x + k, y, 13, y < 180 ? 18 : 24, '#6d8794', 1);
      });
      box(c, x - 14, 204, 26, 30, '#6b4630', 3);
      poly(
        c,
        [
          [x - 34, 238],
          [x + 34, 238],
          [x + 22, 230],
          [x - 22, 230],
        ],
        '#e3d6ba',
      );
    });
    box(c, 0, 262, w, 40, '#5fa6c0');
    along(w, off * 0.45 + t * 7, 74, 40, (x, i) => box(c, x, 268 + rnd(i) * 28, 36, 2, '#a7d3de'));
    along(w, off * 0.45 - t * 6, 420, 50, (x, i) => {
      poly(
        c,
        [
          [x, 276],
          [x, 226],
          [x + 26, 270],
        ],
        i & 1 ? '#fff' : '#ffd23d',
      );
      poly(
        c,
        [
          [x - 4, 270],
          [x - 4, 236],
          [x - 20, 268],
        ],
        '#e4576b',
      );
      poly(
        c,
        [
          [x - 24, 276],
          [x + 30, 276],
          [x + 22, 286],
          [x - 16, 286],
        ],
        '#23314a',
      );
    });
    along(w, off * 0.8, 320, 60, (x, i) => tree(c, x + rnd(i) * 100, 312, 1.15 + rnd(i) * 0.35, '#5aa252', '#417f42'));
  } else {
    along(w, off * 0.07, 56, 60, (x, i) => {
      const h = 20 + rnd(i) * 66;
      box(c, x, 236 - h, 34, h, '#b4bccb');
    });
    hills(c, w, 226, off * 0.2, 26, 150, '#93bf82');
    along(w, off * 0.26, 1000, 200, x => {
      x += 280;
      box(c, x - 90, 158, 180, 58, '#b4553f');
      [-90, -20, 50].forEach(k => {
        poly(
          c,
          [
            [x + k - 3, 160],
            [x + k + 20, 130],
            [x + k + 43, 160],
          ],
          '#7d3a2d',
        );
        box(c, x + k + 12, 170, 16, 30, '#f2e6cf', 3);
      });
    });
    hills(c, w, 264, off * 0.4, 16, 120, '#74ad5e');
    along(w, off * 0.6, 700, 120, x => {
      for (let k = 0; k < 7; k++) {
        const q = x + k * 26,
          h = 24 + rnd(k) * 20;
        c.beginPath();
        c.roundRect(q, 288 - h, 13, h, 5);
        c.fillStyle = '#9a949c';
        c.fill();
        box(c, q + 8, 290 - h, 5, h - 3, '#7c7680', 3);
      }
    });
    along(w, off * 0.8, 300, 60, (x, i) => tree(c, x + rnd(i) * 80, 312, 1 + rnd(i) * 0.4, '#c9862f', '#a8651f'));
  }
  const [path, edge] = PATHS[id];
  box(c, 0, 306, w, 114, edge);
  box(c, 0, 324, w, 66, path);
  box(c, 0, 324, w, 4, 'rgba(255,255,255,.35)');
  box(c, 0, 386, w, 4, 'rgba(20,8,28,.18)');
  along(w, off, 58, 20, (x, i) => {
    box(c, x, 338 + rnd(i) * 40, 10 + rnd(i) * 10, 2, 'rgba(20,8,28,.13)');
    const y = 398 + rnd(i + 4) * 18;
    [-4, 0, 4].forEach(k => limb(c, [x, y], [x + k, y - 9], 2, 'rgba(20,60,20,.35)'));
  });
};
/* hilly courses tilt the whole path a little */
/* the athletics track, seen from beside the home straight. off: how far along, in drawing units. bend: 0 on the straights, up to 1 in the middle of a bend. lines: where the start and finish lines are, on the same scale as off. */
export const LANES = [320, 338, 357, 379, 404];
export const sag = (x, X, bend) => -bend * 30 * (1 - Math.exp(-(((x - X) / 420) ** 2)));
export const drawTrack = (c, w, off, t, night, bend, X, lines, board = 'CAMBRIDGE HARRIERS') => {
  const g = c.createLinearGradient(0, 0, 0, 250);
  (night ? ['#060a22', '#1c2a58'] : ['#4fa9e6', '#dff2fb']).forEach((q, i) => g.addColorStop(i, q));
  c.fillStyle = g;
  c.fillRect(0, 0, w, 420);
  if (night) {
    for (let i = 0; i < 60; i++) {
      c.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 1.3 + i));
      disc(c, rnd(i) * w, rnd(i + 50) * 150, 0.8 + rnd(i + 9), '#fff');
    }
    c.globalAlpha = 1;
    disc(c, w * 0.3, 118, 17, '#f4f0d8');
    disc(c, w * 0.3 + 8, 113, 15, '#0d1536');
  } else {
    const z = c.createRadialGradient(w * 0.3, 112, 6, w * 0.3, 112, 80);
    z.addColorStop(0, '#fff8d2');
    z.addColorStop(0.3, '#fff2b0cc');
    z.addColorStop(1, '#fff2b000');
    c.fillStyle = z;
    c.fillRect(0, 0, w, 250);
    along(w, off * 0.02 + t * 4, 250, 90, (x, i) => cloud(c, x, 60 + rnd(i) * 70, 0.8 + rnd(i + 9) * 0.5));
  }
  /* flats, then trees, behind the far side of the track */
  along(w, off * 0.05, 150, 70, (x, i) => {
    const h = 34 + rnd(i) * 50;
    box(c, x, 240 - h, 58, h, night ? '#121a3c' : '#b9c9d3');
    for (let y = 0; y < h - 12; y += 12)
      for (let k = 0; k < 4; k++)
        if (!night || rnd(i * 31 + y + k) > 0.55)
          box(c, x + 7 + k * 12, 246 - h + y, 6, 6, night ? '#ffd98a' : '#e4eef3');
  });
  along(w, off * 0.1, 58, 40, (x, i) =>
    tree(c, x, 250, 0.75 + rnd(i) * 0.35, night ? '#15361f' : '#4b9650', night ? '#0d2717' : '#357a40'),
  );
  /* floodlights: always there, but only lit at night */
  along(w, off * 0.16, 330, 130, x => {
    limb(c, [x, 250], [x, 78], 5, night ? '#47527a' : '#8794a0');
    box(c, x - 26, 62, 52, 20, night ? '#5b678f' : '#76838f', 3);
    for (let k = 0; k < 8; k++)
      disc(c, x - 19 + (k % 4) * 12.6, 67 + (k > 3 ? 10 : 0), 4, night ? '#fffbe2' : '#d9e4ea');
    if (night) {
      const z = c.createRadialGradient(x, 72, 4, x, 72, 120);
      z.addColorStop(0, '#fffbe2cc');
      z.addColorStop(0.25, '#fff4c044');
      z.addColorStop(1, '#fff4c000');
      c.fillStyle = z;
      c.fillRect(x - 120, 0, 240, 200);
      poly(
        c,
        [
          [x - 22, 82],
          [x + 22, 82],
          [x + 150, 300],
          [x - 150, 300],
        ],
        '#fff6cf12',
      );
    }
  });
  box(c, 0, 246, w, 80, night ? '#2c6a3c' : '#62ad4f');
  along(w, off * 0.3, 120, 60, (x, i) => {
    if (i % 2) box(c, x, 262, 120, 58, night ? '#2f7341' : '#6bb857');
  });
  box(c, 0, 250, w, 9, night ? '#8d2f1e' : '#c9553a');
  box(c, 0, 249, w, 1.4, '#ffffff99');
  box(c, 0, 258, w, 1.4, '#ffffff99');
  along(w, off * 0.2, 520, 130, (x, i) => {
    const q = night ? '#2f6fa6' : '#3b8ad8';
    if (i % 2) {
      box(c, x, 224, 176, 24, q, 3);
      c.fillStyle = '#fff';
      c.font = '800 18px "Barlow Condensed","Arial Narrow",sans-serif';
      c.textAlign = 'center';
      c.fillText(board, x + 88, 242);
    } else {
      box(c, x, 212, 120, 36, night ? '#3d3a52' : '#d8c7b2');
      poly(
        c,
        [
          [x - 8, 212],
          [x + 128, 212],
          [x + 108, 196],
          [x + 12, 196],
        ],
        night ? '#27243a' : '#8d4b38',
      );
      for (let k = 0; k < 4; k++) box(c, x + 10 + k * 28, 222, 18, 14, night ? '#ffd98a' : '#8fb8cf');
    }
  });
  along(w, off * 0.5, 700, 90, (x, i) => {
    if (i % 2) {
      c.strokeStyle = '#ffffffcc';
      c.lineWidth = 3;
      c.strokeRect(x, 266, 74, 30);
    } else {
      box(c, x, 284, 84, 18, '#2458b5', 4);
      box(c, x, 281, 84, 7, '#4c86e6', 3);
      limb(c, [x - 8, 302], [x - 8, 256], 3, '#eee');
      limb(c, [x + 92, 302], [x + 92, 256], 3, '#eee');
      limb(c, [x - 8, 266], [x + 92, 266], 2, '#ffd23d');
    }
  });
  /* the track, bending gently away from the runner on the bends */
  const edge = y => {
    c.beginPath();
    for (let x = 0; x <= w + 16; x += 16) c.lineTo(x, y + sag(x, X, bend));
  };
  edge(LANES[0]);
  c.lineTo(w + 16, 420);
  c.lineTo(0, 420);
  c.closePath();
  c.fillStyle = night ? '#a5381f' : '#cf4d2c';
  c.fill();
  along(w, off, 90, 60, (x, i) => {
    const y = 326 + rnd(i) * 86;
    box(c, x, y + sag(x, X, bend), 34 + rnd(i + 5) * 20, 1.6, '#00000014');
  });
  LANES.forEach((y, i) => {
    edge(y);
    c.strokeStyle = i ? '#ffffffd0' : '#fff';
    c.lineWidth = 1.6 + i * 0.5;
    c.stroke();
  });
  lines.forEach(q => {
    const x = X + q - off;
    if (x > -40 && x < w + 40) {
      const u = sag(x, X, bend);
      poly(
        c,
        [
          [x, 320 + u],
          [x + 5, 320 + u],
          [x - 12, 420 + u],
          [x - 20, 420 + u],
        ],
        '#fff',
      );
      c.fillStyle = '#fff';
      c.font = '800 15px "Barlow Condensed","Arial Narrow",sans-serif';
      c.textAlign = 'center';
      LANES.slice(1).forEach((y, i) => c.fillText(i + 1, x + 15 - i * 4, y - 4 + u));
    }
  });
  if (night)
    along(w, off * 0.16, 330, 210, x => {
      const z = c.createRadialGradient(x, 0, 10, x, 0, 200);
      z.addColorStop(0, '#fff6cf40');
      z.addColorStop(1, '#fff6cf00');
      c.save();
      c.translate(0, 368);
      c.scale(1, 0.28);
      c.fillStyle = z;
      c.fillRect(x - 200, -200, 400, 400);
      c.restore();
    });
};
/* the little map of the track: the home straight is at the bottom and everybody runs anticlockwise from the line at its right-hand end */
const mapAt = (m, x, y, L, R) => {
  const q = (((m % 400) + 400) % 400) / 100,
    k = q % 1,
    a = Math.PI * k;
  return q < 1
    ? [x + L + Math.sin(a) * R, y + Math.cos(a) * R]
    : q < 2
      ? [x + L - 2 * L * k, y - R]
      : q < 3
        ? [x - L - Math.sin(a) * R, y - Math.cos(a) * R]
        : [x - L + 2 * L * k, y + R];
};
export const drawMap = (c, x, y, L, R, mine, group, words) => {
  const ring = () => {
    c.beginPath();
    c.roundRect(x - L - R, y - R, 2 * (L + R), 2 * R, R);
  };
  c.beginPath();
  c.roundRect(x - L - R - 11, y - R - 11, 2 * (L + R) + 22, 2 * R + 22, R + 11);
  c.fillStyle = '#150a1be0';
  c.fill();
  ring();
  c.strokeStyle = '#cf4d2c';
  c.lineWidth = 9;
  c.stroke();
  limb(c, [x + L, y + R - 6], [x + L, y + R + 6], 2.5, '#fff');
  const dot = (m, r, f) => {
    const [a, b] = mapAt(m, x, y, L, R);
    disc(c, a, b, r + 2, '#150a1b');
    disc(c, a, b, r, f);
  };
  dot(group, 5, CLUB.vest.c);
  dot(mine, 5, '#eaff3d');
  c.fillStyle = '#eaff3d';
  c.textAlign = 'center';
  c.font = '800 36px "Barlow Condensed","Arial Narrow",sans-serif';
  c.fillText(words[0], x, y + 9);
  c.fillStyle = '#fff';
  c.font = '700 14px "Atkinson Hyperlegible",sans-serif';
  c.fillText(words[1], x, y + 25);
};

export const drawKm = (c, x, k) => {
  box(c, x - 2, 280, 4, 46, '#fff');
  box(c, x - 24, 256, 48, 30, '#2b1238', 5);
  c.fillStyle = '#eaff3d';
  c.font = '800 21px "Barlow Condensed",sans-serif';
  c.textAlign = 'center';
  c.fillText(k + ' km', x, 278);
};
export const drawFinish = (c, x) => {
  box(c, x - 58, 196, 8, 134, '#2b1238');
  box(c, x + 50, 196, 8, 134, '#2b1238');
  box(c, x - 70, 178, 140, 38, '#eaff3d', 5);
  c.fillStyle = '#24102f';
  c.font = '800 31px "Barlow Condensed",sans-serif';
  c.textAlign = 'center';
  c.fillText('FINISH', x, 208);
  for (let r = 0; r < 11; r++)
    for (let k = 0; k < 2; k++) box(c, x - 6 + k * 6, 324 + r * 6, 6, 6, (r + k) & 1 ? '#fff' : '#24102f');
};

/* ---------- award night ---------- */
/* a medal; turn is how far it has spun, from -1 to 1 */
const drawMedal = (c, x, y, r, a, turn = 1, big = true) => {
  const [, light, dark] = a.medal,
    k = Math.max(0.08, Math.abs(turn));
  c.save();
  c.translate(x, y);
  c.scale(k, 1);
  disc(c, 0, 0, r, dark);
  disc(c, 0, 0, r * 0.84, light);
  if (big) {
    c.strokeStyle = dark;
    c.lineWidth = r * 0.05;
    c.beginPath();
    c.arc(0, 0, r * 0.7, 0, TAU);
    c.stroke();
  }
  c.fillStyle = '#24102f';
  c.font = `800 ${r * (big ? 0.95 : 1.25) * (a.n % 1 ? 0.6 : 1)}px "Barlow Condensed","Arial Narrow",sans-serif`;
  c.textAlign = 'center';
  c.fillText(
    a.label || (typeof a.n === 'number' ? shortTime(a.n) : a.n),
    0,
    r * (big ? 0.33 : 0.43) * (a.n % 1 ? 0.64 : 1),
  );
  c.restore();
};
/* text turned into dots, for the light-bulb sign and the number fireworks */
const dotCache = {};
const dots = (text, step) => {
  const key = text + step + document.fonts.check('800 20px "Barlow Condensed"');
  if (dotCache[key]) return dotCache[key];
  const o = document.createElement('canvas');
  o.width = 700;
  o.height = 110;
  const x = o.getContext('2d', { willReadFrequently: true });
  let fs = 100;
  const ft = () => (x.font = `800 ${fs}px "Barlow Condensed","Arial Narrow",sans-serif`);
  ft();
  while (x.measureText(text).width > 680) {
    fs -= 4;
    ft();
  }
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, 350, 57);
  const d = x.getImageData(0, 0, 700, 110).data,
    p = [];
  for (let yy = 3; yy < 110; yy += step)
    for (let xx = 3; xx < 700; xx += step) if (d[(yy * 700 + xx) * 4 + 3] > 120) p.push([xx, yy]);
  return (dotCache[key] = { p, tw: x.measureText(text).width });
};
const COL = ['#eaff3d', '#ff5c8a', '#5fe0ff', '#ffb52e', '#b98cff'];
/* one firework, k from 0 to 1 after it bursts. Kinds: 0 ring, 1 streaks, 2 golden willow, 3 star, 4 the number of minutes */
export const burst = (c, x, y, k, R, kind, col, col2, n, num) => {
  const e = 1 - Math.pow(1 - k, 3),
    fall = 34 * k * k;
  c.globalAlpha = Math.min(1, (1 - k) * 1.5);
  if (kind === 4)
    dots(num, 10).p.forEach(([a, b]) =>
      disc(c, x + ((a - 350) * e * R) / 48, y + ((b - 55) * e * R) / 48 + fall * 0.5, 3.2 * (1 - k * 0.4), col),
    );
  else
    for (let q = 0; q < n; q++) {
      const z = (q / n) * TAU;
      if (kind === 1) {
        const m = R * (0.55 + 0.5 * rnd(q)) * e;
        limb(
          c,
          [x + Math.cos(z) * m * 0.72, y + Math.sin(z) * m * 0.72 + fall * 0.7],
          [x + Math.cos(z) * m, y + Math.sin(z) * m + fall],
          2.4 * (1 - k * 0.6),
          q % 3 ? col : col2,
        );
      } else if (kind === 2) {
        const m = R * 1.1 * (0.5 + 0.5 * rnd(q + 9)) * e,
          drop = v => R * 0.95 * v * v;
        for (let j = 0; j < 4; j++) {
          const v = Math.max(0, k - j * 0.05);
          disc(
            c,
            x + Math.cos(z) * m * (1 - j * 0.07),
            y + Math.sin(z) * m * 0.7 * (1 - j * 0.07) + drop(v),
            2.4 - j * 0.45,
            j ? '#ffb52e' : '#fff3b0',
          );
        }
      } else {
        const s = kind === 3 ? (q % 6 < 3 ? 1 - (q % 6) * 0.19 : 0.43 + ((q % 6) - 3) * 0.19) * 1.2 : q & 1 ? 1 : 0.66,
          m = R * s * e;
        disc(c, x + Math.sin(z) * m, y - Math.cos(z) * m + fall, 2.8 * (1 - k * 0.5), kind === 0 && q & 1 ? col2 : col);
      }
    }
  c.globalAlpha = 1;
};
const popped = {};
/* what fills the sky for the four fastest awards */
export const SHOWS = {
  17: (c, w, h, fl, t) => {
    for (let j = 0; j < 3; j++) {
      const u = t / 1.7 + j / 3,
        n = Math.floor(u),
        k = u % 1;
      if (k > 0.4) continue;
      let x = w * (0.1 + 0.8 * rnd(n * 5 + j * 11)),
        y = 0;
      const pts = [[x, y]];
      while (y < fl - 30) {
        y += 34 + rnd(n + y) * 26;
        x += (rnd(n * 3 + y + j) - 0.5) * 76;
        pts.push([x, y]);
      }
      c.globalAlpha = 1 - k / 0.4;
      [
        [9, '#ff2bd655'],
        [3.4, '#eaff3d'],
      ].forEach(([q, col]) => {
        c.beginPath();
        pts.forEach(p => c.lineTo(...p));
        c.strokeStyle = col;
        c.lineWidth = q;
        c.stroke();
      });
      c.globalAlpha = 1;
    }
  },
  16: (c, w, h, fl, t) => {
    [
      [0.12, 0.16, 26, '#ff8a3d', 1],
      [0.9, 0.2, 18, '#4fe3ff', 0],
      [0.82, 0.55, 34, '#c86bff', 1],
    ].forEach(([x, y, q, k, ring], i) => {
      const a = w * x,
        b = h * y + Math.sin(t * 0.6 + i * 2) * 8;
      disc(c, a, b, q, k);
      disc(c, a - q * 0.3, b - q * 0.3, q * 0.35, '#ffffff40');
      if (ring) {
        c.beginPath();
        c.ellipse(a, b, q * 1.7, q * 0.42, -0.35, 0, TAU);
        c.strokeStyle = '#ffe27a';
        c.lineWidth = 4;
        c.stroke();
      }
    });
    for (let j = 0; j < 5; j++) {
      const u = t / 2.2 + j * 0.37,
        n = Math.floor(u),
        k = u % 1,
        x = w * (1.1 * rnd(n * 7 + j) + 0.1) - k * 260,
        y = h * 0.5 * rnd(n + j * 9) + k * 130;
      c.globalAlpha = Math.sin(k * Math.PI);
      limb(c, [x, y], [x + 60, y - 30], 2.4, '#ffffff90');
      star(c, x, y, 7, '#ffe27a');
      c.globalAlpha = 1;
    }
  },
  15: (c, w, h, fl, t) => {
    const span = w + 460,
      x = ((t * 95) % span) - 180,
      y0 = h * 0.52,
      wave = q => y0 + Math.sin(t * 2.2 - q * 0.55) * 26;
    for (let q = 13; q > 0; q--) {
      const a = x - q * 17,
        b = wave(q),
        z = 17 - q * 0.95;
      poly(
        c,
        [
          [a - 7, b - z + 3],
          [a, b - z - 11],
          [a + 7, b - z + 3],
        ],
        '#ffc928',
      );
      disc(c, a, b, z, q & 1 ? '#0f8f4f' : '#12a35b');
      disc(c, a, b + z * 0.45, z * 0.6, '#ffe27a', z * 0.4);
    }
    const f = Math.sin(t * 9) * 16,
      m = wave(5);
    poly(
      c,
      [
        [x - 70, m - 8],
        [x - 130, m - 74 - f],
        [x - 98, m - 52 - f * 0.5],
        [x - 82, m - 84 - f],
        [x - 50, m - 10],
      ],
      '#e0301e',
    );
    const b = wave(0);
    for (let i = 0; i < 16; i++) {
      const v = (t * 1.6 + i / 16) % 1;
      c.globalAlpha = (1 - v) * 0.9;
      disc(c, x + 40 + v * 130, b + 6 + Math.sin(i * 3 + t * 6) * 30 * v, 6 + v * 20, i % 3 ? '#ff6a00' : '#ffd23d');
    }
    c.globalAlpha = 1;
    disc(c, x, b, 22, '#12a35b');
    disc(c, x + 22, b + 4, 18, '#12a35b', 11);
    poly(
      c,
      [
        [x - 10, b - 18],
        [x - 24, b - 44],
        [x + 2, b - 21],
      ],
      '#fff3d0',
    );
    disc(c, x + 6, b - 8, 6, '#ffe27a');
    disc(c, x + 8, b - 8, 2, '#24102f', 5);
    disc(c, x + 34, b, 2.4, '#0b6b3c');
  },
  14: (c, w, h, fl, t) => {
    for (let i = 0; i < 18; i++) {
      const z = (i / 18) * TAU + t * 0.22;
      c.globalAlpha = 0.16;
      poly(
        c,
        [
          [w / 2, fl - 90],
          [w / 2 + Math.cos(z) * h * 1.2, fl - 90 + Math.sin(z) * h * 1.2],
          [w / 2 + Math.cos(z + 0.17) * h * 1.2, fl - 90 + Math.sin(z + 0.17) * h * 1.2],
        ],
        '#ffe27a',
      );
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 44; i++) {
      const y = (rnd(i) * fl + t * (44 + rnd(i + 3) * 70)) % fl,
        z = 4 + rnd(i + 8) * 6;
      c.save();
      c.translate(rnd(i + 20) * w + Math.sin(t + i) * 16, y);
      c.rotate(t * 1.4 + i);
      star(c, 0, 0, z, i % 4 ? '#ffcf33' : i % 8 ? '#ffffff' : '#b06bff');
      c.restore();
    }
  },
};
/* full 1 to 13: up to 5 every level adds more fireworks, bigger ones and more on the stage, and the last eight add a show of their own. bang is called as each one bursts. */
export const drawFinale = (cv, t, name, look, a, full, time, bang) => {
  const lv = Math.min(5, full),
    extra = full - lv;
  const r = cv.getBoundingClientRect(),
    { c, w, h } = fit(cv, 640 * Math.max(1, r.height / Math.max(320, r.width) / 1.25));
  const foot = cv.nextElementSibling ? cv.nextElementSibling.offsetHeight : 0,
    fl = h - Math.max(128, ((foot + 56) * h) / Math.max(1, r.height));
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, a.sky[0]);
  g.addColorStop(1, a.sky[1]);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 30 + lv * 12; i++)
    disc(
      c,
      rnd(i) * w,
      rnd(i + 99) * h * 0.6,
      1 + rnd(i + 7),
      `rgba(255,255,255,${0.35 + 0.35 * Math.sin(t * 2 + i)})`,
    );
  /* the first two are held in the park, the rest in a stadium */
  if (lv < 3) {
    for (let i = -1; i < w / 90 + 1; i++) {
      disc(c, i * 90 + rnd(i + 5) * 40, fl - 20, 46 + rnd(i + 2) * 34, '#12203a');
    }
    box(c, 0, fl - 6, w, h, lv === 1 ? '#1d4a34' : '#173f4a');
  } else {
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      c.ellipse(w / 2, fl + 40, w * (0.95 - k * 0.1), 190 - k * 48, 0, Math.PI, TAU);
      c.fillStyle = ['#ffffff10', '#ffffff14', '#ffffff1a'][k];
      c.fill();
    }
    for (let i = 0; i < 40 * (lv - 2); i++) {
      const z = Math.PI * (1 + rnd(i + 40)),
        q = 0.72 + 0.2 * rnd(i + 80);
      disc(
        c,
        w / 2 + Math.cos(z) * w * q,
        fl + 40 + Math.sin(z) * 185 * q,
        1.6,
        `rgba(255,255,220,${0.45 + 0.4 * Math.sin(t * 2.4 + i * 2)})`,
      );
    }
  }
  /* coloured beams that sweep slowly */
  if (lv > 3)
    for (let i = 0; i < (lv > 4 ? 8 : 5); i++) {
      const n = lv > 4 ? 8 : 5,
        x = (w * (i + 0.5)) / n,
        z = Math.sin(t * 0.7 + i * 1.3) * 0.5;
      c.globalAlpha = 0.13;
      poly(
        c,
        [
          [x, fl],
          [x + Math.sin(z) * h * 1.2 - 26, fl - Math.cos(z) * h * 1.2],
          [x + Math.sin(z) * h * 1.2 + 26, fl - Math.cos(z) * h * 1.2],
        ],
        COL[i % 5],
      );
      c.globalAlpha = 1;
    }
  /* fireworks */
  const [N, P, R, dotsN] = [
      [3, 2.6, 58, 16],
      [5, 2.3, 76, 20],
      [8, 2.1, 94, 26],
      [11, 1.95, 114, 30],
      [15 + extra, 1.8, 136 + extra * 6, 34],
    ][lv - 1],
    seen = (popped[lv] = t < 0.1 ? {} : popped[lv] || {});
  /* a third of them burst in front of the sign, so it never hides the show */
  const rockets = front => {
    for (let j = 0; j < N; j++) {
      if ((j % 3 === 1) !== front) continue;
      const u = t / P + j * 0.618,
        n = Math.floor(u),
        k0 = u % 1,
        x = w * (0.06 + 0.88 * rnd(n * 7 + j)),
        y = h * (0.07 + 0.4 * rnd(n * 3 + j + 50)),
        col = COL[(n + j) % 5];
      const kind = ((n + j * 2) % (lv + (lv > 1 ? 1 : 0))) % 5,
        size = (kind === 4 ? 1.15 : 1) * R * (0.75 + 0.5 * rnd(n + j * 5));
      if (k0 < 0.22) {
        const k = k0 / 0.22,
          yy = fl + (y - fl) * k;
        for (let q = 0; q < 4; q++)
          disc(c, x + Math.sin(q + t * 20) * 1.5, yy + q * 8, 2.6 - q * 0.5, q ? '#ffb52e' : '#fff');
      } else {
        if (seen[j] !== n) {
          if (seen[j] !== undefined && bang) bang();
          seen[j] = n;
        }
        burst(c, x, y, (k0 - 0.22) / 0.78, size, kind, col, COL[(n + j + 2) % 5], dotsN, a.label || shortTime(a.n));
      }
    }
  };
  if (SHOWS[a.n]) SHOWS[a.n](c, w, h, fl, t);
  rockets(false);
  /* the sign: a painted banner at first, then the name in light bulbs */
  const bulbs = dots(name, 6),
    sw = Math.min(w - 40, 560 + lv * 20),
    k = Math.min(1.25, (sw - 50) / Math.max(200, bulbs.tw)),
    sx = w / 2,
    sy = h * 0.28,
    sh = 122 * k + 26;
  c.textAlign = 'center';
  const line = (s, y, z, col = '#fff', x = w / 2, max = w - 30) => {
    c.font = `800 ${z}px "Barlow Condensed","Arial Narrow",sans-serif`;
    const m = c.measureText(s).width;
    if (m > max) c.font = `800 ${(z * max) / m}px "Barlow Condensed","Arial Narrow",sans-serif`;
    c.fillStyle = col;
    c.fillText(s, x, y);
  };
  if (lv < 3) {
    box(c, sx - sw / 2, sy - sh / 2, sw, sh, a.vest.c, 10);
    c.strokeStyle = '#fff';
    c.lineWidth = 4;
    c.beginPath();
    c.roundRect(sx - sw / 2 + 7, sy - sh / 2 + 7, sw - 14, sh - 14, 6);
    c.stroke();
    line(name, sy + 34 * k, 100 * k, '#fff', w / 2, sw - 50);
    if (lv > 1)
      for (let i = 0; i * 26 < sw; i++)
        poly(
          c,
          [
            [sx - sw / 2 + i * 26, sy + sh / 2],
            [sx - sw / 2 + Math.min(sw, i * 26 + 26), sy + sh / 2],
            [sx - sw / 2 + Math.min(sw, i * 26 + 13), sy + sh / 2 + 20 + Math.sin(t * 3 + i) * 2],
          ],
          COL[i % 5],
        );
  } else {
    box(c, sx - sw / 2, sy - sh / 2, sw, sh, '#1c0c28', 16);
    c.strokeStyle = a.medal[1];
    c.lineWidth = 5;
    c.beginPath();
    c.roundRect(sx - sw / 2, sy - sh / 2, sw, sh, 16);
    c.stroke();
    for (let i = 0, n = Math.round((sw + sh) / 13); i < n; i++) {
      const e = (i / n) * 2 * (sw + sh);
      let x, y;
      if (e < sw) [x, y] = [e, 0];
      else if (e < sw + sh) [x, y] = [sw, e - sw];
      else if (e < 2 * sw + sh) [x, y] = [2 * sw + sh - e, sh];
      else [x, y] = [0, 2 * (sw + sh) - e];
      disc(
        c,
        sx - sw / 2 + x,
        sy - sh / 2 + y,
        4.5,
        (i + Math.floor(t * 5)) % 3 ? '#8a5a20' : lv > 4 ? COL[i % 5] : '#fff3b0',
      );
    }
    bulbs.p.forEach(([x, y], i) => {
      const on = t * 260 > x,
        z = on ? 0.82 + 0.18 * Math.sin(t * 6 + i * 1.7) : 0.12;
      disc(c, sx + (x - 350) * k, sy + (y - 55) * k, 2.5 * k, `rgba(255,${on ? 236 : 190},${on ? 130 : 120},${z})`);
    });
  }
  line(
    a.master ? 'Master level complete!' : full === 5 ? 'Cambridge Harriers' : `${minutes(a.n)} broken!`,
    sy - sh / 2 - 50,
    34,
    '#eaff3d',
  );
  line(a.name, sy - sh / 2 - 15, 34);
  rockets(true);
  /* spotlights, stage and crowd */
  if (lv > 1)
    [-1, 1].forEach(d => {
      const z = Math.sin(t * 0.8 + d) * 40;
      poly(
        c,
        [
          [w / 2 + d * 300, 0],
          [w / 2 - 90 + z, fl],
          [w / 2 + 90 + z, fl],
        ],
        'rgba(255,246,200,.09)',
      );
    });
  const wide = 170 + lv * 14;
  if (lv > 1) {
    disc(c, w / 2, fl + 6, wide, '#0005', 22);
    disc(
      c,
      w / 2,
      fl,
      wide,
      a.vest.style === 'rainbow' ? '#a83c8d' : a.vest.style === 'flames' ? '#5a2a20' : a.vest.c,
      20,
    );
  }
  /* sparkling fountains, then jets of flame */
  const side = q => w / 2 + (q & 1 ? 1 : -1) * Math.min(w / 2 - 14, wide - 10 + Math.floor(q / 2) * 90);
  for (let q = 0; q < [0, 2, 2, 4, 6][lv - 1]; q++)
    for (let i = 0; i < 22; i++) {
      const v = (t * 0.9 + rnd(i + q * 30)) % 1,
        x = side(q) + (rnd(i + 60 + q) - 0.5) * 110 * v,
        y = fl - (70 + lv * 30) * 4 * v * (1 - v) * (0.6 + 0.4 * rnd(i + 11));
      c.globalAlpha = 1 - v;
      disc(c, x, y, 2.2, i % 3 ? '#fff3b0' : a.medal[1]);
    }
  c.globalAlpha = 1;
  if (lv > 3)
    for (let q = 0; q < 2; q++) {
      const up = Math.max(0, Math.sin(t * 1.5 + q * Math.PI)) * (lv > 4 ? 120 : 90),
        x = w / 2 + (q ? 1 : -1) * (wide - 40);
      if (up > 6) {
        c.globalAlpha = 0.85;
        [
          ['#ff6a00', 1, 15],
          ['#ffd23d', 0.68, 9],
        ].forEach(([f, z, b]) => {
          c.beginPath();
          c.moveTo(x - b, fl);
          c.quadraticCurveTo(x - b * 1.3, fl - up * z * 0.5, x + Math.sin(t * 9) * 4, fl - up * z);
          c.quadraticCurveTo(x + b * 1.3, fl - up * z * 0.5, x + b, fl);
          c.closePath();
          c.fillStyle = f;
          c.fill();
        });
        c.globalAlpha = 1;
      }
    }
  const rise = 14 + lv * 4;
  box(c, w / 2 - 62, fl - rise, 124, rise + 2, '#eaff3d', 4);
  line('1', fl - rise / 2 + 9, 26, '#24102f');
  /* the medal and the time, one each side of the runner */
  const gap = Math.min(150, w / 2 - 62),
    drop = Math.max(0, 1 - t / 0.9),
    my = fl - 96 - drop * drop * h,
    mr = 34 + lv * 3;
  if (lv > 2)
    for (let i = 0; i < 12; i++) {
      const z = (i / 12) * TAU + t * 0.4;
      c.globalAlpha = 0.3;
      poly(
        c,
        [
          [w / 2 - gap, my],
          [w / 2 - gap + Math.cos(z) * mr * 1.7, my + Math.sin(z) * mr * 1.7],
          [w / 2 - gap + Math.cos(z + 0.24) * mr * 1.7, my + Math.sin(z + 0.24) * mr * 1.7],
        ],
        a.medal[1],
      );
      c.globalAlpha = 1;
    }
  drawMedal(c, w / 2 - gap, my, mr, a, calm ? 1 : Math.cos(t * 1.6));
  if (time) {
    line(time, fl - 88, 50, '#eaff3d', w / 2 + gap, 120);
    if (!a.master) line('for 5k', fl - 62, 24, '#fff', w / 2 + gap, 120);
  }
  drawRunner(c, w / 2, fl - rise, 1.22 * Math.min(1.35, h / 640), t * 3, { ...look, cup: lv > 4, fit: 1 }, 'win');
  for (let i = 0; i < w / 26 + 1; i++) {
    const y = fl + 74 + rnd(i) * 18 + Math.sin(t * (2 + lv * 0.6) + i * 2) * (2 + lv * 0.7);
    disc(c, i * 26, y, 13, '#170a20');
    box(c, i * 26 - 17, y + 10, 34, h, '#170a20', 12);
    if (rnd(i + 5) > 0.8 - lv * 0.08) limb(c, [i * 26 + 10, y + 16], [i * 26 + 18, y - 22], 7, '#170a20');
  }
  for (let i = 0; i < [0, 25, 50, 80, 130][lv - 1]; i++) {
    const y = (rnd(i) * h + t * (50 + rnd(i + 3) * 60)) % h;
    c.save();
    c.translate(rnd(i + 20) * w + Math.sin(t + i) * 14, y);
    c.rotate(t * 3 + i);
    box(c, -4, -2, 8, 4, COL[i % 5]);
    c.restore();
  }
};

/* ---------- the VO2 max session ---------- */
/* what the group is doing now, and what comes next */
const PACE_SIGN = {
  steady: ['STEADY', '#1fa95f', '#fff'],
  float: ['EASE OFF', '#2f7fd0', '#fff'],
  surge: ['SURGE!', '#e5333f', '#fff'],
  kick: ['KICK!', '#ffd23d', '#24102f'],
};
export const drawPaceSign = (c, p) => {
  const [word, bg, ink] = PACE_SIGN[p.kind],
    font = n => `800 ${n}px "Barlow Condensed","Arial Narrow",sans-serif`;
  c.save();
  c.textAlign = 'left';
  box(c, 12, 12, 150, 44, '#24102f', 10);
  box(c, 15, 15, 144, 38, bg, 8);
  c.fillStyle = '#ffffff55';
  box(c, 15, 47, 144 * Math.max(0, 1 - p.share), 6, ink === '#fff' ? '#ffffffaa' : '#24102f88', 3);
  c.fillStyle = ink;
  c.font = font(29);
  c.fillText(word, 26, 42, 124);
  if (p.next && p.wait < 2.2) {
    const [w2, b2, i2] = PACE_SIGN[p.next],
      pop = 1 - Math.max(0, p.wait - 1.9) / 0.3;
    c.globalAlpha = pop;
    box(c, 12, 62, 150, 30, '#24102f', 8);
    box(c, 15, 65, 144, 24, b2, 6);
    c.fillStyle = i2;
    c.font = font(19);
    c.fillText(`Next: ${w2.toLowerCase().replace('!', '')}`, 24, 83, 112);
    c.textAlign = 'right';
    c.fillText(String(Math.ceil(p.wait)), 152, 83);
  }
  c.restore();
};
/* light streaming off the runner in flow. k: how long it has lasted, from 0 to 1 */
export const drawFlow = (c, X, t, k) => {
  c.save();
  for (let i = 0; i < 7 + k * 9; i++) {
    const u = (t * 1.7 + rnd(i)) % 1,
      y = 215 + rnd(i + 20) * 140,
      x = X - 14 - u * (70 + 70 * k);
    c.globalAlpha = (1 - u) * (0.55 + 0.4 * k);
    limb(c, [x, y], [x - 16 - 18 * k, y], 2.5 + k * 1.5, i % 3 ? '#eaff3d' : '#5fe0ff');
  }
  c.restore();
};
/* the breathing ring. It grows to fill the circle exactly when it is time to tap */
export const drawBreath = (c, w, list, t, since, ok) => {
  if (!list.length) return;
  const x = Math.max(66, Math.min(w * 0.3, w - 330)),
    y = 78,
    R = 46,
    n = list.findIndex(b => t < b.t + 0.22),
    b = list[n];
  c.save();
  c.globalAlpha = 0.82;
  disc(c, x, y, R + 13, '#24102f');
  c.globalAlpha = 1;
  c.lineWidth = 5;
  c.strokeStyle = '#fff';
  c.beginPath();
  c.arc(x, y, R, 0, TAU);
  c.stroke();
  if (b) {
    const from = n ? list[n - 1].t : 0,
      u = Math.min(1, Math.max(0, (t - from) / (b.t - from))),
      near = Math.abs(t - b.t) <= TRACK.breath.near;
    c.globalAlpha = 0.9;
    disc(c, x, y, Math.max(3, (R - 2) * u), near ? '#2bff88' : '#5cc0ff');
    c.globalAlpha = 1;
    c.fillStyle = '#24102f';
    c.font = '800 24px "Barlow Condensed","Arial Narrow",sans-serif';
    c.textAlign = 'center';
    if (u > 0.55) c.fillText(near ? 'TAP' : 'in...', x, y + 8);
  }
  if (since < 0.45) {
    c.globalAlpha = 1 - since / 0.45;
    c.lineWidth = 6;
    c.strokeStyle = ok ? '#2bff88' : '#ff8d8d';
    c.beginPath();
    c.arc(x, y, R + since * 70, 0, TAU);
    c.stroke();
    c.globalAlpha = 1;
  }
  list.forEach(
    (q, i) =>
      disc(c, x + (i - (list.length - 1) / 2) * 20, y + R + 26, 7, '#24102f') ||
      disc(
        c,
        x + (i - (list.length - 1) / 2) * 20,
        y + R + 26,
        5,
        q.ok === null ? '#ffffff66' : q.ok ? '#2bff88' : '#ff8d8d',
      ),
  );
  c.restore();
};

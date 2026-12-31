/* THE NEW YEAR'S SWIM: the sea and everything in it, the medal and the outfit. The beach behind it is in beach.js, and the party is in party.js. */
import {
  PRIZE_GLASSES,
  PRIZE_HATS,
  PRIZE_TRIMS,
  PRIZE_VESTS,
  TAU,
  along,
  box,
  disc,
  drawRunner,
  limb,
  poly,
  rnd,
  star,
  tint,
} from '../../drawing/art.js';
import { CROSS_LOOKS } from '../cross/race.js';
import { OLY_TEXT } from '../olympic/race.js';
import { drawBeachSide, drawNeptune } from './beach.js';
import { makeSwim, swimLong } from './race.js';

const BASE = 206, // where the water meets the beach
  ROWS = [246, 290, 337, 388];
export const swimX = w => Math.max(84, Math.min(230, w * 0.23)),
  /* the height of the water in a lane, which may be part of the way to the next one */
  swimRow = r => {
    const i = Math.max(0, Math.min(2, Math.floor(r)));
    return ROWS[i] + (ROWS[i + 1] - ROWS[i]) * (r - i);
  };
const sizeOf = r => 0.84 + r * 0.09;

/* ---------- the things in the water. 0,0 is on the water, in the middle of each. ---------- */
/* somebody on a board, in a wetsuit, leaning back against the wind */
const rider = (c, f, skin, lean, hands) => {
  c.save();
  c.rotate(lean);
  limb(c, [-4, 0], [-1, -13], 5, '#1d2230');
  limb(c, [7, 0], [1, -13], 5, '#1d2230');
  limb(c, [0, -13], [0, -27], 9, f);
  limb(c, [0, -25], hands, 4, f);
  disc(c, ...hands, 2.4, skin);
  disc(c, 0, -35, 5.6, skin);
  disc(c, 1, -37.4, 5.8, '#e2321f', 4);
  c.restore();
};
const SKINS = ['#f0c4a4', '#8a5a3c', '#c98f68', '#5c3a28'];
const wake = (c, x, k, t) => {
  for (let i = 0; i < 5; i++)
    disc(c, x + i * 9 * k, 1 + Math.sin(t * 9 + i) * 1.4, 7 - i, `rgba(255,255,255,${0.75 - i * 0.13})`, 2.6);
};
export const SEA_ART = {
  /* oyster nets: orange floats round a net full of shells, with a flag at each end */
  net: (c, t, i, len = 96) => {
    const L = len / 2 + 8;
    disc(c, 0, 2, L, 'rgba(24,44,60,.5)', 13);
    c.save();
    c.beginPath();
    c.ellipse(0, 2, L, 13, 0, 0, TAU);
    c.clip();
    c.beginPath();
    for (let k = -L - 30; k < L + 30; k += 9) {
      c.moveTo(k, -14);
      c.lineTo(k + 26, 18);
      c.moveTo(k + 26, -14);
      c.lineTo(k, 18);
    }
    c.lineWidth = 1.3;
    c.strokeStyle = 'rgba(214,255,190,.8)';
    c.stroke();
    for (let k = 0; k < len / 11; k++)
      disc(c, -L + 14 + k * 11, 1 + rnd(k + i) * 9 - 4, 4.6, k % 2 ? '#d8d2cc' : '#a7a2a6', 3);
    c.restore();
    const n = Math.round(len / 8);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU,
        y = 2 + Math.sin(a) * 13 + Math.sin(t * 4 + k) * 1.1;
      disc(c, Math.cos(a) * L, y, 4.4, '#ff7a1a', 4);
      disc(c, Math.cos(a) * L - 1.2, y - 1.4, 1.3, '#ffd7a8');
    }
    [-L, L].forEach(x => {
      limb(c, [x, 2], [x, -30], 2.2, '#3a2a1c');
      poly(
        c,
        [
          [x, -31],
          [x + 13 + Math.sin(t * 9) * 2, -26],
          [x, -20],
        ],
        '#e2321f',
      );
    });
  },
  /* a little sailing boat, coming the other way */
  boat: (c, t, i) => {
    c.save();
    c.rotate(Math.sin(t * 2 + i) * 0.05 - 0.06);
    /* the sails are low, and can be seen through a little, so that they do not hide the next lane */
    c.save();
    c.scale(1, 0.74);
    c.globalAlpha = 0.9;
    limb(c, [2, -10], [2, -92], 3, '#7b5a3a');
    c.beginPath();
    c.moveTo(6, -90);
    c.quadraticCurveTo(44, -50, 40, -18);
    c.lineTo(6, -18);
    c.closePath();
    c.fillStyle = ['#d3202f', '#fff', '#ffb52e', '#17618f'][i % 4];
    c.fill();
    [-66, -44].forEach(y => limb(c, [6, y], [22 + (y + 66) * 0.7, y + 4], 1.2, 'rgba(20,10,40,.25)'));
    c.beginPath();
    c.moveTo(-1, -84);
    c.quadraticCurveTo(-28, -46, -40, -16);
    c.lineTo(-1, -20);
    c.closePath();
    c.fillStyle = '#fdf7e6';
    c.fill();
    OLY_TEXT(c, String((i % 8) + 2), 22, -34, 19, i % 4 === 1 ? '#17386b' : '#fff');
    c.restore();
    [10, 26].forEach((x, k) => {
      limb(c, [x, -10], [x, -20], 8, ['#ffd23d', '#ff7a1a'][k]);
      disc(c, x, -27, 4.6, SKINS[(i + k) % 4]);
      disc(c, x, -29.4, 4.8, '#17386b', 3);
    });
    c.beginPath();
    c.moveTo(-46, -14);
    c.lineTo(42, -12);
    c.quadraticCurveTo(40, 6, 26, 7);
    c.lineTo(-28, 7);
    c.quadraticCurveTo(-42, 2, -46, -14);
    c.fillStyle = ['#fff', '#17386b', '#1f5b3c'][i % 3];
    c.fill();
    limb(c, [-45, -12], [42, -10], 3, '#a9713f');
    c.restore();
    disc(c, -36, 6, 15, 'rgba(255,255,255,.8)', 3.4);
    disc(c, 2, 8, 40, 'rgba(255,255,255,.5)', 3);
  },
  surf: (c, t, i) => {
    wake(c, 24, 1, t);
    c.save();
    c.translate(0, Math.sin(t * 6 + i) * 1.6);
    poly(
      c,
      [
        [-34, -4],
        [-26, 2],
        [28, 2],
        [30, -3],
      ],
      '#ffd23d',
    );
    c.save();
    c.rotate(0.16);
    const q = ['#ff4f9a', '#23b5d8', '#8a5fd0', '#2fbf71'][i % 4];
    c.beginPath();
    c.moveTo(-6, -2);
    c.quadraticCurveTo(-24, -46, -2, -86);
    c.quadraticCurveTo(28, -56, 26, -22);
    c.closePath();
    c.globalAlpha = 0.9;
    c.fillStyle = q;
    c.fill();
    c.globalAlpha = 1;
    [
      [-16, -62, 14, -64],
      [-18, -44, 22, -46],
      [-15, -26, 25, -30],
    ].forEach(([a, b, d, e]) => limb(c, [a, b], [d, e], 1.6, 'rgba(255,255,255,.75)'));
    limb(c, [-6, -2], [-2, -86], 2.4, '#1d2230');
    limb(c, [-10, -28], [26, -26], 2.6, '#1d2230');
    c.restore();
    c.translate(16, -3);
    rider(c, '#17386b', SKINS[i % 4], 0.42, [-15, -21]);
    c.restore();
  },
  /* a wing foiler: the board flies above the water on a thin leg, and the wing is held in both hands */
  foil: (c, t, i) => {
    const y = -15 + Math.sin(t * 5 + i) * 2;
    wake(c, -26, -1, t);
    limb(c, [-2, y], [-4, 4], 3, '#5b6478');
    limb(c, [-14, 4], [8, 4], 2.6, '#5b6478');
    c.save();
    c.translate(0, y);
    c.beginPath();
    c.ellipse(0, -1, 25, 4.4, -0.05, 0, TAU);
    c.fillStyle = '#fff';
    c.fill();
    limb(c, [-20, 0], [20, -1], 2, '#ff7a1a');
    rider(c, '#e2321f', SKINS[(i + 1) % 4], -0.16, [15, -29]);
    c.beginPath();
    c.moveTo(-24, -40);
    c.quadraticCurveTo(12, -76, 44, -32);
    c.quadraticCurveTo(12, -48, -24, -40);
    c.fillStyle = '#eaff3d';
    c.fill();
    c.lineWidth = 5;
    c.strokeStyle = '#17386b';
    c.beginPath();
    c.moveTo(-24, -40);
    c.quadraticCurveTo(12, -76, 44, -32);
    c.stroke();
    c.restore();
  },
  kite: (c, t, i) => {
    wake(c, 20, 1, t);
    const sway = Math.sin(t * 2.4 + i) * 8,
      kx = -54 + sway,
      ky = -104 + Math.cos(t * 2 + i) * 4,
      q = ['#ff7a1a', '#ff4f9a', '#eaff3d'][i % 3];
    poly(
      c,
      [
        [-24, -5],
        [-18, 1],
        [20, 1],
        [24, -4],
      ],
      '#ff4f9a',
    );
    c.save();
    c.translate(4, -3);
    rider(c, '#2fbf71', SKINS[(i + 2) % 4], 0.4, [-14, -23]);
    c.restore();
    const hand = [-1, -30];
    c.lineCap = 'round';
    [-26, -9, 9, 26].forEach(k =>
      limb(c, hand, [kx + k * 0.8, ky + 9 - Math.abs(k) * -0.12], 0.9, 'rgba(255,255,255,.85)'),
    );
    c.save();
    c.translate(kx, ky);
    c.rotate(-0.42 + sway * 0.012);
    c.beginPath();
    c.moveTo(-34, 14);
    c.quadraticCurveTo(0, -30, 34, 14);
    c.quadraticCurveTo(0, -6, -34, 14);
    c.fillStyle = q;
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = '#fff';
    c.stroke();
    c.restore();
  },
  pearl: (c, t, i) => {
    const y = -7 + Math.sin(t * 4 + i) * 2.4;
    c.save();
    c.translate(0, y);
    const g = c.createRadialGradient(0, -3, 2, 0, -3, 25);
    g.addColorStop(0, 'rgba(255,255,220,.95)');
    g.addColorStop(1, 'rgba(255,255,200,0)');
    c.fillStyle = g;
    c.fillRect(-26, -30, 52, 52);
    drawOyster(c, 0, 0, 1);
    for (let k = 0; k < 3; k++) {
      const a = t * 2 + (k * TAU) / 3;
      star(c, Math.cos(a) * 18, -4 + Math.sin(a) * 12, 3, '#fff');
    }
    c.restore();
  },
};
/* an open oyster shell with a pearl in it, about 32 across */
const drawOyster = (c, x, y, s, grey) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const shell = (f, d, up) => {
    c.beginPath();
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI * (i / 14),
        r = 15 + (i % 2 ? 1.8 : 0);
      c.lineTo(Math.cos(a) * r, up ? -2 - Math.sin(a) * r * 0.95 : 1 + Math.sin(a) * r * 0.55);
    }
    c.closePath();
    c.fillStyle = f;
    c.fill();
    for (let i = 2; i < 13; i += 2) {
      const a = Math.PI * (i / 14);
      limb(c, [0, up ? -2 : 2], [Math.cos(a) * 13.4, up ? -2 - Math.sin(a) * 12.6 : 1 + Math.sin(a) * 7], 0.9, d);
    }
  };
  shell(grey ? '#c9c2cf' : '#8fd6d2', grey ? '#aaa2b2' : '#5fb0b4', true);
  disc(c, 0, -4, 11, grey ? '#e4dfe8' : '#ffe6f2', 7);
  shell(grey ? '#aaa2b2' : '#5b8fa8', grey ? '#8f8799' : '#3d6b86', false);
  disc(c, 0, -5, 5.6, grey ? '#f2eff4' : '#fffdf4');
  disc(c, -1.8, -6.8, 1.7, '#fff');
  if (!grey) disc(c, 1.4, -3.4, 2.4, 'rgba(255,170,205,.45)');
  c.restore();
};

/* ---------- the swimmer ---------- */
/* the runner lies flat on the water and swims front crawl. p: how far through the stroke. */
const swimmer = (c, x, y, s, look, p, t, under) => {
  const kick = Math.sin(p * 3) * 0.2,
    skin = look.skin || '#e8b48c'; // the same as drawRunner uses for somebody who has not chosen

  const rag = {
    lean: Math.PI / 2 - 0.1 + Math.sin(p) * 0.03,
    near: [kick, kick - 0.16],
    far: [-kick, -kick - 0.16],
    arm: [-p, -p + Math.PI],
    elbow: 0.3 + 0.35 * Math.max(0, Math.sin(p)),
  };
  c.save();
  if (under) {
    c.globalAlpha = 0.42;
    y += 13;
  }
  /* nobody swims in their running shoes */
  drawRunner(c, x - 20 * s, y - 3 * s, s, 0, {
    ...look,
    tier: 1,
    shoe: skin,
    design: null,
    socks: { c: skin, d: skin, e: skin, style: 'plain' },
    rag,
  });
  c.restore();
  if (under) {
    for (let i = 0; i < 7; i++) {
      const k = (t * 1.6 + i / 7) % 1;
      disc(c, x + 34 - rnd(i) * 66, y + 4 - k * 24, 1.6 + rnd(i + 4) * 2.6, `rgba(255,255,255,${0.85 * (1 - k)})`);
    }
    c.beginPath();
    c.ellipse(x + 8, y - 12, 34 + Math.sin(t * 8) * 4, 6, 0, 0, TAU);
    c.lineWidth = 2;
    c.strokeStyle = 'rgba(255,255,255,.7)';
    c.stroke();
    return;
  }
  /* the water covers the lower half */
  c.beginPath();
  c.moveTo(x - 66 * s, y + 3);
  for (let i = 0; i <= 12; i++) c.lineTo(x + (-66 + i * 10.6) * s, y + 3 + Math.sin(t * 7 + i * 1.1) * 1.8);
  c.quadraticCurveTo(x + 54 * s, y + 26 * s, x, y + 27 * s);
  c.quadraticCurveTo(x - 60 * s, y + 26 * s, x - 66 * s, y + 3);
  c.closePath();
  c.fillStyle = 'rgba(38,140,180,.62)';
  c.fill();
  /* splashes at the feet and at the hand */
  for (let i = 0; i < 9; i++) {
    const k = (t * 2.6 + rnd(i)) % 1;
    disc(
      c,
      x - (62 + rnd(i + 3) * 20 + k * 14) * s,
      y + 2 - Math.sin(k * Math.PI) * (9 + rnd(i) * 12),
      3.4 * (1 - k) + 0.8,
      '#fff',
    );
  }
  const h = Math.max(0, Math.cos(p * 2 - 0.6));
  if (h > 0.5)
    for (let i = 0; i < 5; i++) disc(c, x + (52 + i * 4) * s, y - 2 - rnd(i) * 12 * h, 2.2, 'rgba(255,255,255,.9)');
  disc(c, x + 4, y + 5, 52 * s, 'rgba(255,255,255,.35)', 3);
};

/* ---------- the whole picture ---------- */
const drawCurrent = (c, w, X, e, t) => {
  const from = Math.floor((e.me.d - X - 40) / SWIM.stretch),
    to = Math.floor((e.me.d + w - X) / SWIM.stretch);
  for (let n = Math.max(0, from); n <= to; n++) {
    const q = e.flows[n];
    if (!q) continue;
    q.forEach((k, lane) => {
      if (!k) return;
      const a = X + n * SWIM.stretch - e.me.d + 6,
        wide = SWIM.stretch - 12,
        y = ROWS[lane] + 4,
        tall = 34 + lane * 3;
      box(c, a, y - tall / 2, wide, tall, k > 0 ? 'rgba(170,255,225,.34)' : 'rgba(8,36,84,.36)', tall / 2);
      /* arrows show which way it goes, so the colours are not needed to read it */
      const move = (t * (k > 0 ? 90 : -46)) % 52;
      c.save();
      c.beginPath();
      c.rect(a + 8, y - tall, wide - 16, tall * 2);
      c.clip();
      c.lineWidth = 4.4;
      c.strokeStyle = k > 0 ? 'rgba(240,255,120,.95)' : 'rgba(255,150,130,.85)';
      c.beginPath();
      for (let x = a - 52 + move; x < a + wide + 52; x += 52) {
        if (x < -30 || x > w + 30) continue;
        c.moveTo(x, y - 8);
        c.lineTo(x + 9 * k, y);
        c.lineTo(x, y + 8);
      }
      c.stroke();
      c.restore();
    });
  }
};
const drawWater = (c, w, d, t) => {
  const g = c.createLinearGradient(0, BASE, 0, 420);
  g.addColorStop(0, '#7fdcd8');
  g.addColorStop(0.22, '#37b3cf');
  g.addColorStop(0.62, '#1b87b8');
  g.addColorStop(1, '#14639a');
  c.fillStyle = g;
  c.fillRect(0, BASE, w, 420 - BASE);
  /* small waves run up the beach */
  c.beginPath();
  c.moveTo(0, BASE - 6);
  for (let x = 0; x <= w + 12; x += 12)
    c.lineTo(x, BASE + 1 + Math.sin((x + d) / 22 + t * 2) * 2.4 + Math.sin(t * 1.6) * 2);
  for (let x = w + 12; x >= 0; x -= 12) c.lineTo(x, BASE + 9 + Math.sin((x + d) / 26 + t * 1.5) * 2.4);
  c.closePath();
  c.fillStyle = 'rgba(255,255,255,.85)';
  c.fill();
  /* white tops on the waves, blown by the wind, and the sun glittering on the water */
  for (let i = 0; i < 6; i++)
    along(w, d * (0.86 + i * 0.03) + t * (12 + i * 4), 128 + i * 17, 60, (x, n) => {
      const y = BASE + 22 + i * 32 + rnd(n + i * 40) * 14,
        z = 9 + i * 2.4;
      c.beginPath();
      c.moveTo(x - z * 2, y);
      c.quadraticCurveTo(x - z, y - 5 - Math.sin(t * 3 + n) * 2, x, y);
      c.quadraticCurveTo(x + z, y - 5 + Math.sin(t * 3 + n) * 2, x + z * 2, y);
      c.lineWidth = 2.4;
      c.strokeStyle = 'rgba(255,255,255,.6)';
      c.stroke();
    });
  along(w, d * 0.94, 38, 10, (x, n) => {
    const k = Math.sin(t * 5 + n * 2.7);
    if (k > 0.35) star(c, x, BASE + 14 + rnd(n) * 196, 3.4 * k, 'rgba(255,255,235,.9)');
  });
};
/* the wind: long white lines, in the way that it blows the swimmer */
const drawGust = (c, w, g, t) => {
  const on = g.t > -0.35;
  c.lineWidth = 3;
  c.strokeStyle = `rgba(255,255,255,${on ? 0.8 : 0.35})`;
  c.beginPath();
  for (let i = 0; i < 16; i++) {
    const k = (t * (on ? 1.9 : 0.7) + rnd(i)) % 1,
      y = g.way > 0 ? BASE - 20 + k * 260 : 440 - k * 260,
      x = ((i + rnd(i + 5)) / 16) * w;
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 9, y + g.way * 20, x + 2, y + g.way * 42);
  }
  c.stroke();
};
const drawSign = (c, x, y, words, f, ink, t) => {
  c.save();
  c.translate(x, y);
  const s = 1 + 0.06 * Math.sin(t * 15);
  c.scale(s, s);
  c.font = '800 21px "Barlow Condensed","Arial Narrow",sans-serif';
  const k = c.measureText(words).width / 2 + 13;
  box(c, -k - 2.5, -16.5, k * 2 + 5, 33, '#fff', 12);
  box(c, -k, -14, k * 2, 28, f, 10);
  OLY_TEXT(c, words, 0, 7.4, 21, ink);
  c.restore();
};
/* e: the race. q: { look, legs, tm, pose, still }. still: nothing is drawn over the sea. */
export const drawSwim = (c, w, X, e, q) => {
  const t = q.tm,
    d = e.me.d;
  drawBeachSide(c, w, X, d, t, BASE);
  drawWater(c, w, d, t);
  drawCurrent(c, w, X, e, t);
  /* the finish: a line of floats, and a rope to the beach */
  const fx = X + swimLong() - d;
  if (fx < w + 60)
    for (let i = 0; i < 15; i++) {
      const y = BASE + 6 + i * 14.6;
      disc(c, fx + Math.sin(t * 3 + i) * 2, y, 6.4, i % 2 ? '#fff' : '#e2321f', 5.4);
    }
  const y = swimRow(e.me.row),
    s = sizeOf(e.me.row) * 0.82,
    all = [...e.near].filter(n => X + n.x + n.len - d > -90 && X + n.x - d < w + 90).sort((a, b) => a.row - b.row);
  let done = false;
  const me = () => {
    done = true;
    const shake = e.stuck > 0 ? Math.sin(t * 34) * 3 : 0;
    if (e.fast > 0)
      for (let i = 0; i < 8; i++)
        star(
          c,
          X - 50 - i * 11 + Math.sin(t * 9 + i) * 4,
          y - 6 + Math.cos(t * 7 + i) * 8,
          5 - i * 0.45,
          i % 2 ? '#ffe27a' : '#fff',
        );
    swimmer(c, X + shake, y + Math.sin(t * 3.2) * 2, s, q.look, q.legs, t, e.under > 0);
  };
  for (const n of all) {
    if (!done && n.row > e.me.row + 0.02) me();
    if (n.kind === 'pearl' && n.hit) continue;
    c.save();
    c.translate(X + n.x + n.len / 2 - d, swimRow(n.row));
    const z = sizeOf(n.row);
    c.scale(z, z);
    if (n.hit) c.rotate(Math.sin((e.t - n.hit) * 14) * 0.12 * Math.max(0, 1 - (e.t - n.hit)));
    SEA_ART[n.kind](c, t, n.id, n.len / z);
    c.restore();
  }
  if (!done) me();
  if (q.still) return;
  if (e.gust) {
    drawGust(c, w, e.gust, t);
    if (e.gust.t < 0) drawSign(c, X + 14, y - 46, e.gust.way > 0 ? 'WIND ▼' : 'WIND ▲', '#17386b', '#eaff3d', t);
  }
  /* a wing foiler that is still behind the picture */
  if (e.foil && !e.foil.hit && e.foil.x < d - 30)
    drawSign(c, 44, swimRow(e.foil.row) - 14, 'BEHIND!', '#d3202f', '#fff', t);
  /* something fast is about to come into the picture */
  for (const n of e.near) {
    const x = X + n.x - d;
    if (n.v < 0 && n.kind !== 'boat' && x > w - 8 && x < w + 260) {
      const ry = swimRow(n.lane) - 10;
      poly(
        c,
        [
          [w - 30, ry],
          [w - 9, ry - 13],
          [w - 9, ry + 13],
        ],
        Math.sin(t * 15) > 0 ? '#d3202f' : '#fff',
      );
    }
  }
};
/* the way along the coast, with the swimmer on it and a clock that gets to the pub just as it shuts */
/* the words of the song, in a yellow strip. y is the top of it. */
export const drawSung = (c, w, y, words, size) => {
  if (!words) return;
  c.font = `800 ${size}px "Barlow Condensed","Arial Narrow",sans-serif`;
  const wide = Math.min(w - 20, c.measureText(words).width + size * 1.4),
    tall = size * 1.36;
  box(c, (w - wide) / 2, y, wide, tall, '#eaff3d', tall / 2);
  OLY_TEXT(c, words, w / 2, y + size, size, '#0b2440', wide - size * 0.8);
};
/* a musical note that floats up from a swimmer who moves in time with the song. k: 0 when it starts, and 1 when it is gone. */
export const drawNote = (c, w, e, k) => {
  const x = swimX(w) + 6 + k * 16,
    y = swimRow(e.me.row) - 40 - k * 34;
  c.save();
  c.globalAlpha = Math.min(1, (1 - k) * 2);
  for (const [fat, q] of [
    [5, '#24102f'],
    [0, '#eaff3d'],
  ]) {
    disc(c, x, y, 5.5 + fat / 2, q, 4.4 + fat / 2);
    limb(c, [x + 4.6, y], [x + 4.6, y - 19], 2.6 + fat, q);
    limb(c, [x + 4.6, y - 19], [x + 13, y - 13], 4 + fat, q);
  }
  c.restore();
};
export const drawSwimMap = (c, x, y, w, e, t) => {
  const long = swimLong(),
    at = d => x + 20 + (Math.min(d, long) / long) * (w - 52);
  box(c, x, y, w, 40, '#0b2440d8', 14);
  limb(c, [at(0), y + 23], [at(long), y + 23], 6, '#3fa9c9');
  limb(c, [at(0), y + 23], [at(e.me.d), y + 23], 6, '#eaff3d');
  drawNeptune(c, at(long) + 6, y + 33, 0.17, 0, false);
  const k = at((e.t / SWIM.shut) * long);
  limb(c, [k, y + 13], [k, y + 24], 1.6, '#fff');
  disc(c, k, y + 11, 6.6, '#fff');
  limb(c, [k, y + 11], [k, y + 7], 1.4, '#24102f');
  limb(c, [k, y + 11], [k + 3, y + 11], 1.4, '#24102f');
  disc(c, at(e.me.d), y + 23, 8 + Math.sin(t * 6), '#24102f');
  disc(c, at(e.me.d), y + 23, 6.2, '#eaff3d');
};

/* ---------- the medal, the picture and the outfit ---------- */
export const drawSwimMedal = (c, x, y, r, turn, won) => {
  c.save();
  c.translate(x, y);
  c.scale(turn, 1);
  disc(c, 0, 0, r, won ? '#8f5f00' : '#8f8599');
  disc(c, 0, 0, r * 0.95, won ? '#ffcf4a' : '#cfc6d6');
  disc(c, 0, 0, r * 0.84, won ? '#17618f' : '#aaa0b4');
  c.save();
  c.beginPath();
  c.arc(0, 0, r * 0.84, 0, TAU);
  c.clip();
  [0.1, 0.34, 0.58].forEach((k, i) => {
    c.beginPath();
    c.moveTo(-r, r);
    for (let n = 0; n <= 10; n++) c.lineTo(-r + (n / 5) * r, r * k + Math.sin(n * 1.7 + i) * r * 0.05);
    c.lineTo(r, r);
    c.closePath();
    c.fillStyle = won ? ['#1f86b8', '#23a0cc', '#17386b'][i] : ['#b8afc1', '#c3bbcb', '#8f8599'][i];
    c.fill();
  });
  c.restore();
  drawOyster(c, 0, r * 0.04, r / 27, !won);
  OLY_TEXT(c, 'THE NEPTUNE', 0, r * 0.66, r * 0.19, won ? '#ffe9a8' : '#f0ecf3', r * 0.92);
  c.restore();
};
const swimBadges = {};
export const swimBadge = won => {
  won = !!won;
  if (!swimBadges[won]) {
    const v = document.createElement('canvas');
    v.width = v.height = 240;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    drawSwimMedal(c, 120, 120, 112, 1, won);
    const u = v.toDataURL();
    if (!document.fonts.check('800 20px "Barlow Condensed"')) return `<img src="${u}" alt="">`;
    swimBadges[won] = u;
  }
  return `<img src="${swimBadges[won]}" alt="">`;
};
const hero = () => ({
  ...CROSS_LOOKS[2].look,
  vest: SWIM_PRIZE.vest,
  shorts: SWIM_PRIZE.kit.short,
  socks: SWIM_PRIZE.kit.sock,
  hat: { style: 'swim', c: '#ffd23d' },
  glasses: { style: 'swim', c: '#23b5d8' },
});
let swimArt = '';
export const swimPic = () => {
  if (swimArt) return `<img src="${swimArt}" alt="">`;
  const v = document.createElement('canvas');
  v.width = 840;
  v.height = 420;
  const c = v.getContext('2d');
  c.lineCap = c.lineJoin = 'round';
  const e = makeSwim(() => 0.5),
    d = (e.me.d = swimLong() - 330);
  e.me.row = 2;
  e.flows.forEach(q => q.fill(0));
  e.flows[Math.floor(d / SWIM.stretch)][2] = 1;
  e.near = [
    { kind: 'boat', row: 0, x: d - 150, len: 84, id: 0 },
    { kind: 'kite', row: 1, x: d + 214, len: 30, id: 2 },
    { kind: 'surf', row: 2, x: d + 320, len: 30, id: 0 },
    { kind: 'pearl', row: 2, x: d + 128, len: 0, id: 1 },
    { kind: 'net', row: 3, x: d + 150, len: 96, id: 1 },
    { kind: 'foil', row: 3, x: d - 170, len: 34, id: 3 },
  ];
  drawSwim(c, 840, 240, e, { look: hero(), legs: 2.2, tm: 2.2, still: true });
  const u = v.toDataURL('image/jpeg', 0.86);
  if (document.fonts.check('800 20px "Barlow Condensed"')) swimArt = u;
  return `<img src="${u}" alt="">`;
};
Object.assign(PRIZE_VESTS, {
  /* stripes all the way round, and buttons, as people wore a hundred years ago */
  swim: (c, v) => {
    for (let i = 0; i < 10; i++) box(c, -22, -44 + i * 7, 48, 3.4, i % 2 ? v.e : v.d);
    limb(c, [5, -38], [7, 2], 2.6, v.c);
    [-30, -20, -10].forEach(y => disc(c, 6, y, 1.5, v.e));
  },
});
Object.assign(PRIZE_TRIMS, {
  swim: (c, q, at, w, line) => {
    [0.12, 0.42, 0.72, 1].forEach((k, i) =>
      line(
        [
          [k, -w],
          [k, w],
        ],
        i % 2 ? q.e : q.d,
        2.2,
      ),
    );
  },
});
Object.assign(PRIZE_HATS, {
  /* a rubber cap with a stripe, and a flower on the side */
  swim: (c, dome) => {
    dome(-19, -2);
    c.save();
    c.clip();
    limb(c, [-15, -10], [13, -13], 4, '#17386b');
    limb(c, [-15, -6.4], [13, -9.6], 1.4, '#fff');
    disc(c, -5, -17, 5, 'rgba(255,255,255,.4)', 2.4);
    c.restore();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      disc(c, -8 + Math.cos(a) * 2.8, -7 + Math.sin(a) * 2.8, 2.2, '#fff');
    }
    disc(c, -8, -7, 1.8, '#e2321f');
  },
});
Object.assign(PRIZE_GLASSES, {
  swim: c => {
    limb(c, [-11, -2.4], [4, -1.8], 2, '#17386b');
    disc(c, 7.4, -0.8, 5, '#17386b', 4.4);
    disc(c, 7.4, -0.8, 3.7, '#23b5d8', 3.1);
    limb(c, [5.4, -2], [7.6, -2.8], 1.2, tint('#23b5d8', 1.6));
  },
});

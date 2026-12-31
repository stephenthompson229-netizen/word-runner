/* THE PERFECT ROUND: the celebration for getting all ten questions right first time. finale.js opens it. The symbols in the air match the questions that were answered. */
import { TAU, box, burst, calm, curve, disc, drawRunner, fit, limb, poly, rnd, star, tint } from '../drawing/art.js';

const PERFECT_FLY = {
  en: ['A', 'b', '!', '?', '“', 'Z', ';', 'Q'],
  y6m: ['7', '+', '½', '×', '%', '3', '÷', '='],
  y9m: ['x²', 'π', '√', '=', 'y', '<', '+', '%'],
  acc: ['❄', '“', '★', '”', '❄', '!', '★', '?'],
  gk: ['?', '♪', '★', '£', '!', '♫', '?', '@'],
};
/* the ten stars light up one after another, and then the score lands */
export const PERFECT_STAR = i => 0.5 + i * 0.22,
  PERFECT_LAND = 2.95;
const drawCapHat = (c, x, y, s, turn) => {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(s, s);
  box(c, -11, -2, 22, 11, '#24305e', 4);
  poly(
    c,
    [
      [-22, -3],
      [0, -13],
      [22, -3],
      [0, 7],
    ],
    '#33428a',
  );
  poly(
    c,
    [
      [-22, -3],
      [0, 7],
      [22, -3],
      [22, -0.6],
      [0, 9.6],
      [-22, -0.6],
    ],
    '#1b2550',
  );
  curve(c, [0, -3], [13, -1], [16, 9], 1.6, '#ffd23d');
  disc(c, 16, 11, 2.6, '#ffd23d', 4);
  c.restore();
};
const drawOwl = (c, x, y, s, t, up) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const f = Math.sin(t * 9) * up;
  [-1, 1].forEach(d => {
    c.save();
    c.translate(d * 17, -4);
    c.rotate(d * (up ? -0.9 + f * 0.8 : 0.12));
    for (let i = 0; i < 4; i++)
      disc(c, d * (8 + i * 6), 8 - i * 1.6, 11 - i * 1.4, i % 2 ? '#8a5a34' : '#a06c40', 15 - i * 2.4);
    c.restore();
  });
  disc(c, 0, 4, 23, '#9a663c', 29);
  disc(c, 0, 10, 15, '#f0d3a2', 20);
  for (let r = 0; r < 4; r++)
    for (let i = -2 + (r % 2) * 0.5; i < 2.4; i++)
      curve(c, [i * 6 - 3, r * 7], [i * 6, r * 7 + 5], [i * 6 + 3, r * 7], 1.2, '#c08a52');
  poly(
    c,
    [
      [-20, -26],
      [-23, -44],
      [-8, -33],
    ],
    '#8a5a34',
  );
  poly(
    c,
    [
      [20, -26],
      [23, -44],
      [8, -33],
    ],
    '#8a5a34',
  );
  disc(c, 0, -18, 23, '#a06c40', 18);
  const wink = t % 3.4 > 3.2;
  [-1, 1].forEach(d => {
    disc(c, d * 9.6, -18, 11, '#ffd23d');
    disc(c, d * 9.6, -18, 8.8, '#fff');
    if (wink) limb(c, [d * 9.6 - 5, -18], [d * 9.6 + 5, -18], 2, '#24102f');
    else {
      disc(c, d * 9.6 + Math.sin(t) * 2, -17.4, 4.6, '#24102f');
      disc(c, d * 9.6 + Math.sin(t) * 2 + 1.6, -19.4, 1.5, '#fff');
    }
  });
  limb(c, [-1.6, -18], [1.6, -18], 2.4, '#ffd23d');
  poly(
    c,
    [
      [-4, -12],
      [4, -12],
      [0, -4],
    ],
    '#ff9d2e',
  );
  [-7, 7].forEach(k => {
    for (let i = -1; i < 2; i++) limb(c, [k, 31], [k + i * 4, 36], 2.6, '#ff9d2e');
  });
  drawCapHat(c, 0, -37, 0.95, Math.sin(t * 2) * 0.06);
  c.restore();
};
export const drawPerfect = (cv, t, name, look, kind, count, size = 10) => {
  const q = cv.getBoundingClientRect(),
    { c, w, h } = fit(cv, 640 * Math.max(1, q.height / Math.max(320, q.width) / 1.25)),
    foot = cv.nextElementSibling ? cv.nextElementSibling.offsetHeight : 0,
    fl = h - Math.max(110, ((foot + 34) * h) / Math.max(1, q.height)),
    mid = w / 2,
    CO = ['#eaff3d', '#ff4fa0', '#5fe0ff', '#ffd23d', '#a37bff'],
    FLY = PERFECT_FLY[kind] || PERFECT_FLY.en,
    FONT = '"Barlow Condensed","Arial Narrow",sans-serif',
    hit = t - PERFECT_LAND;
  const text = (s, x, y, z, f, max = w - 30, edge) => {
    c.textAlign = 'center';
    c.font = `800 ${z}px ${FONT}`;
    const m = c.measureText(s).width;
    if (m > max) c.font = `800 ${(z * max) / m}px ${FONT}`;
    if (edge) {
      c.lineJoin = 'round';
      c.lineWidth = z * 0.13;
      c.strokeStyle = edge;
      c.strokeText(s, x, y);
    }
    c.fillStyle = f;
    c.fillText(s, x, y);
  };
  /* a deep blue stage with turning rays */
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#0d1450');
  g.addColorStop(0.6, '#3a22a0');
  g.addColorStop(1, '#8a2fb0');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const big = Math.min(176, w * 0.33, h * 0.235),
    cy = Math.max(h * 0.085 + 40, 92) + big * 0.62;
  c.save();
  if (hit > 0 && hit < 0.35 && !calm)
    c.translate(Math.sin(t * 90) * 9 * (1 - hit / 0.35), Math.cos(t * 80) * 6 * (1 - hit / 0.35));
  for (let i = 0; i < 18; i++) {
    const z = (i / 18) * TAU + t * 0.16;
    c.globalAlpha = hit > 0 ? 0.13 : 0.05;
    poly(
      c,
      [
        [mid, cy],
        [mid + Math.cos(z) * h * 1.4, cy + Math.sin(z) * h * 1.4],
        [mid + Math.cos(z + 0.17) * h * 1.4, cy + Math.sin(z + 0.17) * h * 1.4],
      ],
      '#fff3b0',
    );
  }
  c.globalAlpha = 1;
  /* letters, sums or snowflakes float up all the time */
  for (let i = 0; i < 26; i++) {
    const k = (t * (0.05 + rnd(i + 6) * 0.06) + rnd(i)) % 1,
      x = rnd(i + 20) * w + Math.sin(t + i) * 14;
    c.save();
    c.translate(x, h * 1.04 - k * h * 1.1);
    c.rotate(Math.sin(t * 0.8 + i) * 0.4);
    c.globalAlpha = 0.34 * Math.sin(k * Math.PI);
    text(FLY[i % FLY.length], 0, 0, 30 + rnd(i + 3) * 34, CO[i % 5], 200);
    c.restore();
  }
  c.globalAlpha = 1;
  if (hit > 0)
    for (let j = 0; j < 9; j++) {
      const u = hit / 1.9 + j * 0.41,
        m = Math.floor(u),
        k = u % 1;
      if (k > 0.1 && u > 0.41 * j)
        burst(
          c,
          w * (0.05 + 0.9 * rnd(m * 7 + j)),
          h * (0.05 + 0.42 * rnd(m * 3 + j + 50)),
          (k - 0.1) / 0.9,
          70 + 44 * rnd(m + j),
          (m + j) % 5,
          CO[(m + j) % 5],
          CO[(m + j + 2) % 5],
          24,
          '10',
        );
    }
  /* ten stars in an arch, one for each question */
  const R = Math.min(w / 2 - 26, 300),
    sag = Math.min(62, R * 0.26);
  for (let i = 0; i < 10; i++) {
    const p = (i - 4.5) / 4.5,
      x = mid + p * R,
      y = h * 0.075 + sag * p * p,
      on = t - PERFECT_STAR(i),
      z = Math.min(22, R / 11) * (on > 0 ? 1 + 0.9 * Math.max(0, 1 - on * 4) + 0.08 * Math.sin(t * 6 + i) : 0.8);
    star(c, x, y, z * 1.25, on > 0 ? '#24102f' : '#0a0f3a');
    star(c, x, y, z, on > 0 ? '#ffd23d' : '#3a3f86');
    if (on > 0) {
      star(c, x - z * 0.1, y - z * 0.1, z * 0.5, '#fff6c9');
      if (on < 0.4)
        for (let s = 0; s < 8; s++) {
          const a = (s / 8) * TAU;
          disc(c, x + Math.cos(a) * on * 90, y + Math.sin(a) * on * 90, 3 * (1 - on / 0.4), '#fff6c9');
        }
    }
  }
  /* the score drops in like a stamp */
  if (hit > -0.25) {
    const k = Math.min(1, (hit + 0.25) / 0.25),
      z = (1 + 3.4 * (1 - k)) * (hit > 0 ? 1 + 0.035 * Math.sin(t * 5) : 1);
    c.save();
    c.globalAlpha = k;
    c.translate(mid, cy);
    c.rotate(-0.06);
    c.scale(z, z);
    if (hit > 0 && hit < 0.5) {
      c.globalAlpha = 1 - hit * 2;
      c.beginPath();
      c.arc(0, -big * 0.3, big * (0.7 + hit * 2.4), 0, TAU);
      c.lineWidth = 12;
      c.strokeStyle = '#fff';
      c.stroke();
      c.globalAlpha = 1;
    }
    text(`${size}/${size}`, 0, 0, big, '#eaff3d', w - 40, '#24102f');
    c.restore();
  } else
    text(
      `${Math.max(0, Math.min(size, Math.floor((((t - 0.5) / 0.22 + 1) * size) / 10)))}`,
      mid,
      cy,
      big,
      '#ffffffd0',
      w - 40,
      '#24102f',
    );
  if (hit > 0.3) text(`Perfect round, ${name}!`, mid, cy + 48, 40, '#fff', w - 30, '#24102f');
  /* the runner takes a bow on a stack of books */
  const s = Math.min(1.55, Math.max(1.05, (fl - cy - 190) / 130)),
    books = [
      ['#d3202f', 150],
      ['#1f7ac4', 132],
      ['#0f9d58', 114],
    ];
  disc(c, mid, fl + 32, 120, '#00000050', 13);
  books.forEach(([f, wide], i) => {
    const y = fl + 16 - i * 15,
      x = mid - wide / 2 + (i % 2 ? 6 : -4);
    box(c, x, y, wide, 14, f, 3);
    box(c, x + 5, y + 3, wide - 5, 8, '#fff8e6', 2);
    box(c, x, y, 13, 14, tint(f, 0.75), 3);
  });
  const up = hit > 0 ? Math.abs(Math.sin(t * 4.2)) * 16 : 0;
  drawRunner(c, mid, fl - 15 - up, s, t * 5, { ...look, fit: 1 }, hit > 0 ? 'win' : 'rest');
  /* the owl flies in once the score has landed */
  {
    const k = Math.max(0, Math.min(1, (hit - 0.2) / 1.3)),
      e = 1 - (1 - k) ** 3,
      side = Math.min(w * 0.32, 250),
      x = mid + side + (1 - e) * w * 0.7,
      y = fl - 26 - (1 - e) * h * 0.5 - (k === 1 ? Math.abs(Math.sin(t * 4.2 + 1)) * 6 : 0);
    if (k > 0) {
      drawOwl(c, x, y, Math.min(1.25, w / 400), t, k < 1 ? 1 : 0);
      if (hit > 2) {
        const line = [
          'Top marks!',
          size === 10 ? 'Ten out of ten!' : `${size} out of ${size}!`,
          'Brilliant brain!',
          'Too wise!',
        ][Math.floor(hit / 3) % 4];
        c.font = `800 21px ${FONT}`;
        const bw = c.measureText(line).width + 24,
          bx = Math.min(w - bw / 2 - 8, x),
          by = y - 84 * Math.min(1.25, w / 400);
        box(c, bx - bw / 2, by - 22, bw, 32, '#fff', 12);
        poly(
          c,
          [
            [bx - 7, by + 9],
            [bx + 7, by + 9],
            [Math.min(bx + 2, x), by + 20],
          ],
          '#fff',
        );
        text(line, bx, by + 1, 21, '#24102f', bw);
      }
    }
  }
  /* how many perfect rounds so far */
  if (hit > 1 && count) {
    const x = mid - Math.min(w * 0.32, 250),
      y = fl - 34 - (1 - Math.min(1, (hit - 1) * 3)) * 60,
      z = 35 + 1.5 * Math.sin(t * 3);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + t * 0.3;
      disc(c, x + Math.cos(a) * z, y + Math.sin(a) * z, 6, '#e0a91c');
    }
    disc(c, x, y, z, '#ffd23d');
    disc(c, x, y, z * 0.8, '#fff3b0');
    text(String(count), x, y + 12, 40, '#24102f', z * 1.5);
    text(count === 1 ? 'perfect round' : 'perfect rounds', x, y + z + 24, 19, '#fff', 130, '#24102f');
  }
  /* caps thrown in the air, over and over, and confetti */
  if (hit > 0)
    for (let i = 0; i < 12; i++) {
      const u = hit / 2.6 + rnd(i) * 0.5,
        k = u % 1,
        x = mid + (rnd(i + 9) - 0.5) * w * 0.95 + (rnd(i + 14) - 0.5) * 80 * k,
        y = fl + 60 - Math.sin(k * Math.PI) * h * (0.45 + rnd(i + 30) * 0.32);
      drawCapHat(c, x, y, 0.8 + rnd(i + 4) * 0.5, k * (rnd(i + 2) - 0.5) * 14);
    }
  c.restore();
  if (hit > 0)
    for (let i = 0; i < 90; i++) {
      const y = (rnd(i) * h + t * (50 + rnd(i + 3) * 60)) % h;
      c.save();
      c.translate(rnd(i + 20) * w + Math.sin(t + i) * 14, y);
      c.rotate(t * 3 + i);
      box(c, -4, -2, 8, 4, CO[i % 5]);
      c.restore();
    }
};

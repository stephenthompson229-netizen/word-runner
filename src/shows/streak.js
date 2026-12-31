/* TRAINING STREAKS: the art for the kit won by playing every day, and the daily celebration. The list of rewards is in settings.js and the rules are in awards.js. */
import { TAU, box, burst, disc, drawRunner, drawShoe, fit, limb, mix, poly, rnd, star, tint } from '../drawing/art.js';

/* the pattern on a streak vest. It is already clipped to the shape of the vest. */
export const vestPattern = (c, v) => {
  if (v.style === 'tiger')
    for (let i = 0; i < 6; i++) {
      const y = -40 + i * 7.6;
      poly(
        c,
        [
          [-16, y],
          [-1, y + 4.4],
          [-16, y + 4],
        ],
        v.d,
      );
      poly(
        c,
        [
          [16, y + 3],
          [2, y + 8],
          [16, y + 7],
        ],
        v.d,
      );
    }
  if (v.style === 'camo')
    for (let i = 0; i < 26; i++)
      disc(c, -14 + rnd(i) * 30, -40 + rnd(i + 30) * 44, 3 + rnd(i + 60) * 3.4, i % 2 ? v.d : v.e, 2 + rnd(i + 90) * 2);
  if (v.style === 'tiedye')
    for (let i = 11; i >= 0; i--) {
      c.beginPath();
      for (let k = 0; k <= 24; k++) {
        const a = (k / 24) * TAU,
          q = 2.4 + i * 2.9 + Math.sin(a * 6 + i) * 1.1;
        c.lineTo(1 + Math.cos(a) * q, -17 + Math.sin(a) * q);
      }
      c.closePath();
      c.fillStyle = RAINBOW[i % 6];
      c.fill();
    }
  if (v.style === 'aurora') {
    const g = c.createLinearGradient(0, -40, 0, 5);
    g.addColorStop(0, '#0a1040');
    g.addColorStop(1, '#2a1260');
    c.fillStyle = g;
    c.fillRect(-20, -44, 44, 52);
    [
      [-31, '#2bffb0'],
      [-25, '#4fd6ff'],
      [-6, '#c05bff'],
      [0, '#2bffb0'],
    ].forEach(([y, k]) => {
      c.beginPath();
      for (let i = 0; i < 12; i++) c.lineTo(-18 + i * 3.6, y + Math.sin(i * 0.9 + y) * 2.4);
      c.strokeStyle = k;
      c.lineWidth = 3;
      c.stroke();
    });
    c.fillStyle = '#ffe27a';
    c.font = '800 13px "Barlow Condensed","Arial Narrow",sans-serif';
    c.textAlign = 'center';
    c.fillText('100', 1.4, -11);
  }
};
/* the same patterns down a sock or a leg of the shorts. at(share of the way down, distance from the middle) gives a point, and w is half the width. */
export const trimPattern = (c, q, at, w, line) => {
  if (q.style === 'tiger')
    for (let i = 0; i < 4; i++) {
      const k = i * 0.25,
        s = i % 2 ? 1 : -1;
      poly(c, [at(k, s * w), at(k + 0.16, -s * w * 0.4), at(k + 0.15, s * w)], q.d);
    }
  if (q.style === 'camo')
    for (let i = 0; i < 9; i++)
      disc(c, ...at(rnd(i), (rnd(i + 20) * 2 - 1) * w * 0.7), 1.7 + rnd(i + 40) * 1.2, i % 2 ? q.d : q.e);
  if (q.style === 'dots')
    for (let i = 0; i < 8; i++)
      disc(c, ...at(0.04 + i * 0.13, (i % 2 ? 0.5 : -0.5) * w), 1.35, i % 3 === 1 ? q.e : q.d);
  if (q.style === 'tiedye')
    RAINBOW.forEach((k, i) =>
      line(
        [
          [i / 6 + 0.1, -w],
          [i / 6 + 0.02, 0],
          [i / 6 + 0.1, w],
        ],
        k,
        2.6,
      ),
    );
};
export const shoePattern = (c, id) => {
  if (id === 'tiger')
    for (let k = -6; k < 14; k += 4)
      poly(
        c,
        [
          [k, -7],
          [k + 2, -7],
          [k - 0.4, 2.4],
        ],
        '#17131f',
      );
  if (id === 'tiedye') RAINBOW.forEach((k, i) => box(c, -8 + i * 3.8, -8, 3.9, 14, k));
};
/* wristwear, from the elbow to the hand */
export const drawWrist = (c, el, hd, q, back) => {
  if (q.style === 'bands') {
    limb(c, mix(el, hd, 0.62), mix(el, hd, 0.8), 7.6, back ? tint(q.c, 0.8) : q.c);
    limb(c, mix(el, hd, 0.71), mix(el, hd, 0.711), 7.8, q.d);
  } else if (!back) {
    const p = mix(el, hd, 0.74);
    limb(c, mix(el, hd, 0.66), mix(el, hd, 0.8), 7.2, q.c);
    disc(c, ...p, 4.4, q.d);
    disc(c, ...p, 3.3, '#17131f');
    limb(c, p, [p[0] + 1.6, p[1] - 1.4], 0.9, '#2bff88');
    limb(c, p, [p[0], p[1] - 2.1], 0.9, '#fff');
  }
};
/* headphones, over the hair or a hat */
export const drawEars = (c, q, hat) => {
  const top = hat ? -22 : -16.5;
  c.beginPath();
  c.moveTo(-3, 1);
  c.quadraticCurveTo(-6, top + 3, -1.6, top);
  c.lineWidth = 3;
  c.strokeStyle = q.c;
  c.stroke();
  disc(c, -3, 1.6, 5, q.c, 5.8);
  disc(c, -3, 1.6, 3.2, q.d, 3.9);
  star(c, -3, 1.6, 2, q.c);
};
/* a backpack, drawn before the body so that it sits behind. ph moves the rocket's flames. */
export const drawPack = (c, q, ph) => {
  if (q.style === 'rocket') {
    for (const [k, z] of [
      ['#ff6a00', 1],
      ['#ffd23d', 0.6],
    ])
      poly(
        c,
        [
          [-19, -8],
          [-15 - 2 * Math.sin(ph * 3), -8 + (17 + 5 * Math.sin(ph * 5)) * z],
          [-11, -8],
        ],
        k,
      );
    poly(
      c,
      [
        [-20.6, -30],
        [-15, -42],
        [-9.4, -30],
      ],
      q.d,
    );
    box(c, -20.6, -30.4, 11.2, 21, q.c, 2);
    poly(
      c,
      [
        [-20.6, -18],
        [-26, -8],
        [-20.6, -10],
      ],
      q.d,
    );
    disc(c, -15, -23, 3, '#8df3ff');
    box(c, -19, -10, 8, 3, '#5d5668', 1);
  } else {
    box(c, -18.6, -35, 13, 25, q.c, 5);
    box(c, -19.6, -23, 10, 11, q.d, 3);
    limb(c, [-15, -31], [-9, -31], 1.4, q.d);
    limb(c, [-14.5, -36], [-13, -40], 2, '#5fc8ff');
  }
};
/* its straps, drawn over the vest */
export const drawStraps = (c, q) => {
  c.beginPath();
  c.moveTo(-4.4, -36);
  c.quadraticCurveTo(3.4, -28, -6, -13);
  c.lineWidth = 2.6;
  c.strokeStyle = q.style === 'rocket' ? '#5d5668' : q.d;
  c.stroke();
};

/* a flame with a face-on glow. s is about half its height, and its bottom is at y. */
const drawFlame = (c, x, y, s, t) => {
  const lick = (z, k, w) => {
    const a = Math.sin(t * 5 + w) * s * 0.07;
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x - s * 1.1 * z, y, x - s * 0.95 * z, y - s * 0.9 * z, x - s * 0.42 * z, y - s * 1.25 * z);
    c.quadraticCurveTo(x - s * 0.4 * z, y - s * 0.95 * z, x - s * 0.14 * z, y - s * 0.95 * z);
    c.quadraticCurveTo(x - s * 0.24 * z + a, y - s * 1.7 * z, x + s * 0.22 * z + a, y - s * 2.1 * z);
    c.bezierCurveTo(
      x + s * 0.2 * z,
      y - s * 1.5 * z,
      x + s * 0.95 * z,
      y - s * 1.2 * z,
      x + s * 0.82 * z,
      y - s * 0.55 * z,
    );
    c.quadraticCurveTo(x + s * 0.7 * z, y, x, y);
    c.fillStyle = k;
    c.fill();
  };
  lick(1, '#ff5a1f', 0);
  lick(0.78, '#ff9a1f', 1);
  lick(0.55, '#ffd23d', 2);
};
/* the item on its own, for the shop, profile and celebration */
const streakPics = {};
export const streakPic = (q, skin) => {
  const key = q.id + skin;
  if (!streakPics[key]) {
    const v = document.createElement('canvas');
    v.width = 280;
    v.height = 200;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    if (q.slot === 'colour')
      q.colours.forEach(([k], i) => {
        const x = 140 + (i - (q.colours.length - 1) / 2) * 84;
        disc(c, x, 104, 40, k);
        disc(c, x + 26, 146, 13, k);
        disc(c, x - 12, 88, 10, '#ffffff70');
        c.lineWidth = 3;
        c.strokeStyle = '#24102f40';
        c.beginPath();
        c.arc(x, 104, 40, 0, TAU);
        c.stroke();
      });
    else if (q.slot === 'design') {
      c.translate(132, 86);
      c.scale(9, 9);
      drawShoe(c, 5, '#ff7a1a', q);
    } else {
      const [s, up, dx] = {
        vest: [3.7, 76, 0],
        short: [4.6, 48, 0],
        sock: [4.4, 21, 0],
        wrist: [6.4, 85, -24],
        ear: [4.8, 108, 0],
        pack: [3.7, 80, 8],
      }[q.slot];
      drawRunner(
        c,
        140 + dx * s,
        100 + up * s,
        s,
        q.slot === 'wrist' ? 4.7 : 0,
        wearing(
          { skin, skinD: tint(skin, 0.8), tier: 5, shoe: '#ffffff', fit: 0.3, vest: VESTS[5], shorts: SHORTS[0] },
          q,
        ),
        q.slot === 'wrist' ? 'run' : ['vest', 'short'].includes(q.slot) ? 'win' : 'rest',
      );
    }
    streakPics[key] = v.toDataURL();
  }
  return `<img src="${streakPics[key]}" alt="">`;
};
/* a look with the item added. Shoe patterns only show on carbon shoes. */
const wearing = (lk, q) =>
  q.slot === 'colour'
    ? lk
    : {
        ...lk,
        [{ short: 'shorts', sock: 'socks' }[q.slot] || q.slot]: q,
        ...(q.slot === 'design' ? { tier: Math.max(1, lk.tier || 0) } : {}),
      };

/* the celebration. n: days in a row. gift: the item won today, if any. points: bonus points, if any. week: seven [letter, played] pairs ending with today. */
export const drawStreak = (cv, t, name, look, n, gift, points, week) => {
  const q = cv.getBoundingClientRect(),
    { c, w, h } = fit(cv, 640 * Math.max(1, q.height / Math.max(320, q.width) / 1.25)),
    foot = cv.nextElementSibling ? cv.nextElementSibling.offsetHeight : 0,
    fl = h - Math.max(110, ((foot + 34) * h) / Math.max(1, q.height)),
    mid = w / 2,
    CO = ['#eaff3d', '#ff5a1f', '#5fe0ff', '#ff4fa0', '#ffffff'];
  const text = (s, x, y, z, f, max = w - 30, edge) => {
    c.textAlign = 'center';
    c.font = `800 ${z}px "Barlow Condensed","Arial Narrow",sans-serif`;
    const m = c.measureText(s).width;
    if (m > max) c.font = `800 ${(z * max) / m}px "Barlow Condensed","Arial Narrow",sans-serif`;
    if (edge) {
      c.lineJoin = 'round';
      c.lineWidth = z * 0.14;
      c.strokeStyle = edge;
      c.strokeText(s, x, y);
    }
    c.fillStyle = f;
    c.fillText(s, x, y);
  };
  /* sunrise over the track */
  const g = c.createLinearGradient(0, 0, 0, fl);
  [
    [0, '#1b1550'],
    [0.45, '#8a2f7a'],
    [0.8, '#ff7a4a'],
    [1, '#ffcf6b'],
  ].forEach(([a, k]) => g.addColorStop(a, k));
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const hy = fl - 34;
  for (let i = 0; i < 16; i++) {
    const z = (i / 16) * TAU + t * 0.12;
    c.globalAlpha = 0.1;
    poly(
      c,
      [
        [mid, hy],
        [mid + Math.cos(z) * h * 1.3, hy + Math.sin(z) * h * 1.3],
        [mid + Math.cos(z + 0.2) * h * 1.3, hy + Math.sin(z + 0.2) * h * 1.3],
      ],
      '#ffe27a',
    );
  }
  c.globalAlpha = 1;
  disc(c, mid, hy, 112, '#ffe9a8');
  for (let i = -1; i < w / 70 + 1; i++)
    disc(c, i * 70 + rnd(i + 5) * 30, hy + 6, 40 + rnd(i + 2) * 22, '#4a2352', 24 + rnd(i + 8) * 14);
  box(c, 0, hy, w, h, '#b23c22');
  for (let i = -6; i < 7; i++) limb(c, [mid + i * 46, hy], [mid + i * 190, h], 3, '#ffffff55');
  /* fireworks from the third day, and more of them as the streak grows */
  const N = n < 3 ? 0 : Math.min(9, 2 + Math.floor(n / 4));
  for (let j = 0; j < N; j++) {
    const u = t / 2.3 + j * 0.618,
      m = Math.floor(u),
      k = u % 1;
    if (k > 0.1)
      burst(
        c,
        w * (0.06 + 0.88 * rnd(m * 7 + j)),
        h * (0.05 + 0.4 * rnd(m * 3 + j + 50)),
        (k - 0.1) / 0.9,
        60 + 36 * rnd(m + j),
        (m + j) % 4,
        CO[(m + j) % 5],
        CO[(m + j + 2) % 5],
        22,
        '',
      );
  }
  /* the flame and the number of days */
  const pop = 1 + 0.5 * Math.max(0, 1 - t * 2.4),
    fs = Math.min(92, h * 0.115),
    fy = h * 0.055 + fs * 2.1;
  drawFlame(c, mid, fy, fs * pop, t);
  text(String(n), mid, fy - fs * 0.2, fs * 0.98 * pop, '#fff', fs * 1.5, '#7a1c08');
  text(n === 1 ? 'Day 1! Your streak has started' : `${n} days in a row!`, mid, fy + 46, 46, '#fff', w - 30, '#24102f');
  /* the last seven days */
  const gap = Math.min(54, (w - 40) / 7),
    wy = fy + 86;
  week.forEach(([d, on], i) => {
    const x = mid + (i - 3) * gap,
      now = i === 6,
      z = now ? 18 * (1 + 0.35 * Math.max(0, 1 - Math.abs(t - 0.9) * 3)) : 17;
    disc(c, x, wy, z + 2.5, '#24102f');
    disc(c, x, wy, z, on && (!now || t > 0.7) ? '#eaff3d' : '#6b4a70');
    if (on && (!now || t > 0.7)) {
      limb(c, [x - 6, wy], [x - 1.6, wy + 5], 3.6, '#24102f');
      limb(c, [x - 1.6, wy + 5], [x + 7, wy - 6], 3.6, '#24102f');
    }
    text(d, x, wy + 38, 18, '#fff', 50, '#24102f');
  });
  /* the runner jumps for joy, wearing the prize */
  const s = Math.min(1.75, Math.max(1.05, (fl - wy - 74) / 128)),
    up = Math.abs(Math.sin(t * 4.4)) * 13;
  disc(c, mid, fl + 12, 40 * s, '#eaff3d', 11 * s);
  disc(c, mid, fl + 7, 40 * s, '#fff', 10 * s);
  drawRunner(
    c,
    mid,
    fl + 6 - up,
    s,
    t * 5,
    { ...(gift ? wearing(look, gift) : look), fit: 1 },
    gift && (gift.slot === 'wrist' || gift.slot === 'pack') && t % 5 > 2.5 ? 'run' : 'win',
  );
  if (gift && gift.slot === 'colour')
    gift.colours.forEach(([k], i) => {
      const x = mid + (i % 2 ? 1 : -1) * (74 + 10 * Math.sin(t * 2 + i)) * s * 0.8,
        y = fl - 34 * s - Math.floor(i / 2) * 50 - Math.sin(t * 3 + i) * 6;
      disc(c, x, y, 21, '#fff');
      disc(c, x, y, 18, k);
    });
  if (points) {
    const x = mid + 78 * s * 0.9,
      y = fl - 40 * s - Math.sin(t * 3) * 5;
    disc(c, x, y, 31, '#a86a00');
    disc(c, x, y, 27, '#ffd23d');
    text('+' + points, x, y + 10, 30, '#24102f', 48);
  }
  for (let i = 0; i < Math.min(120, 24 + n * 8); i++) {
    const y = (rnd(i) * h + t * (50 + rnd(i + 3) * 60)) % h;
    c.save();
    c.translate(rnd(i + 20) * w + Math.sin(t + i) * 14, y);
    c.rotate(t * 3 + i);
    box(c, -4, -2, 8, 4, CO[i % 5]);
    c.restore();
  }
};

/* THE FOUR STRETCH AWARDS, for breaking 13:30, 13:00, 12:30 and 12:00: the art for their outfits and the show at each award night. Their times, names and colours are in settings.js (AWARDS). */
import {
  PRIZE_CAPES,
  PRIZE_GLASSES,
  PRIZE_HATS,
  PRIZE_TRIMS,
  PRIZE_VESTS,
  SHOWS,
  TAU,
  curve,
  disc,
  limb,
  poly,
  rnd,
  star,
} from '../drawing/art.js';

const spots = (c, n, seed, x, y, w, h, z, dark, mid) => {
  for (let i = 0; i < n; i++) {
    const a = x + rnd(i + seed) * w,
      b = y + ((i + rnd(i + seed + 40) * 0.7) / n) * h;
    disc(c, a, b, z, dark, z * 0.8);
    disc(c, a + z * 0.15, b, z * 0.45, mid, z * 0.35);
  }
};
/* ---------- vests ---------- */
/* bright slanting stripes, for Jake Barraclough */
Object.assign(PRIZE_VESTS, {
  slant: (c, v) => {
    c.fillStyle = v.c;
    c.fillRect(-20, -46, 46, 54);
    for (let i = 0; i < 5; i++) {
      const y = -46 + i * 11;
      poly(
        c,
        [
          [-20, y + 16],
          [26, y - 8],
          [26, y - 3],
          [-20, y + 21],
        ],
        i % 2 ? v.e : v.d,
      );
    }
  },
});
Object.assign(PRIZE_VESTS, {
  cheetah: (c, v) => {
    const g = c.createLinearGradient(-10, 0, 12, 0);
    g.addColorStop(0, '#d98a1c');
    g.addColorStop(0.6, v.c);
    g.addColorStop(1, '#ffe3a0');
    c.fillStyle = g;
    c.fillRect(-20, -46, 46, 54);
    spots(c, 26, 3, -13, -40, 26, 44, 1.9, v.d, '#b56a14');
    [
      [-6, -41],
      [6, -41],
    ].forEach(([x, y]) => curve(c, [x, y], [x * 0.6, -30], [0, -26], 1.4, v.d));
  },
  shark: (c, v, ph) => {
    const g = c.createLinearGradient(0, -42, 0, 4);
    g.addColorStop(0, '#0a3f66');
    g.addColorStop(0.6, v.c);
    g.addColorStop(1, '#8fe6ff');
    c.fillStyle = g;
    c.fillRect(-20, -46, 46, 54);
    [
      [-30, 0],
      [-26, 0.5],
      [-22, 1],
    ].forEach(([y]) => curve(c, [-5, y], [-2, y + 1.6], [-4.4, y + 3.6], 1, '#04243c'));
    poly(
      c,
      [
        [-20, -13],
        ...Array.from({ length: 12 }, (_, i) => [-18 + i * 3.6, -13 + (i % 2 ? 4.4 : 0)]),
        [26, -13],
        [26, -16],
        [-20, -16],
      ],
      '#fff',
    );
    for (let r = 0; r < 2; r++) {
      c.beginPath();
      for (let i = 0; i <= 16; i++) c.lineTo(-18 + i * 2.8, -4 + r * 4 + Math.sin(i * 0.9 + (ph || 0) + r) * 1.2);
      c.lineWidth = 1.2;
      c.strokeStyle = r ? '#ffffff' : v.d;
      c.stroke();
    }
  },
  phoenix: (c, v) => {
    const g = c.createLinearGradient(0, -42, 0, 4);
    g.addColorStop(0, '#7a0f2a');
    g.addColorStop(0.5, v.c);
    g.addColorStop(1, '#ffb52e');
    c.fillStyle = g;
    c.fillRect(-20, -46, 46, 54);
    for (let r = 0; r < 5; r++)
      for (let i = 0; i < 6; i++) {
        const x = -15 + i * 6 + (r % 2) * 3,
          y = -7 - r * 6;
        poly(
          c,
          [
            [x - 2.6, y],
            [x, y - 7],
            [x + 2.6, y],
            [x, y + 2.4],
          ],
          r % 2 ? '#ffd23d90' : '#ff7a1a90',
        );
      }
    poly(
      c,
      [
        [1, -34],
        [4.4, -27],
        [11, -30],
        [6, -22],
        [1, -14],
        [-4, -22],
        [-9, -30],
        [-2.4, -27],
      ],
      '#ffe27a',
    );
    disc(c, 1, -31, 1.8, '#fff');
  },
  cosmos: (c, v, ph) => {
    const g = c.createLinearGradient(-10, -40, 12, 4),
      q = (ph || 0) * 0.15;
    ['#1b0a4a', '#5b1fd0', '#ff4fc4', '#4fe3ff', '#eaffff'].forEach((k, i) => g.addColorStop(i / 4, k));
    c.fillStyle = g;
    c.fillRect(-20, -46, 46, 54);
    for (let i = 0; i < 18; i++)
      disc(
        c,
        -13 + rnd(i) * 27,
        -40 + rnd(i + 30) * 42,
        0.5 + rnd(i + 60) * 0.9,
        `rgba(255,255,255,${0.5 + 0.5 * Math.sin(q * 20 + i)})`,
      );
    c.save();
    c.translate(1.4, -21);
    c.beginPath();
    c.arc(0, 0, 6.4, 0, TAU);
    c.lineWidth = 1.6;
    c.strokeStyle = '#ffd75a';
    c.stroke();
    c.rotate(-0.4);
    c.beginPath();
    c.ellipse(0, 0, 10, 2.6, 0, 0, TAU);
    c.lineWidth = 1.1;
    c.strokeStyle = '#fff';
    c.stroke();
    star(c, 0, 0, 4.6, '#ffd75a');
    c.restore();
  },
});
/* wings and trails that stream out behind. at: the shoulder. n: smaller when standing still. */
Object.assign(PRIZE_CAPES, {
  shark: (c, a, b, n) =>
    poly(
      c,
      [
        [a - 1, b + 6],
        [a - 9, b + 3],
        [a - 19 * (0.7 + 0.3 * n), b - 3],
        [a - 13, b + 12],
        [a - 3, b + 20],
      ],
      '#0f6fa8',
    ),
  phoenix: (c, a, b, n, ph) => {
    const flap = Math.sin(ph * 2) * 5;
    [
      ['#b3122f', 1, 0],
      ['#ff5a1f', 0.82, 3],
      ['#ffc02e', 0.62, 6],
    ].forEach(([f, k, o]) => {
      for (let i = 0; i < 6; i++) {
        const z = -2.75 + i * 0.27 + (1 - n) * -0.5,
          L = (50 - Math.abs(i - 2) * 5) * k,
          x = a + Math.cos(z) * L,
          y = b + 8 + o + Math.sin(z) * L * 0.9 - flap * (i / 6 - 0.3) + (1 - n) * 16;
        c.beginPath();
        c.moveTo(a + 3, b + 4 + o);
        c.quadraticCurveTo((a + x) / 2 - 3, (b + y) / 2 - 7, x, y);
        c.quadraticCurveTo((a + x) / 2 + 3, (b + y) / 2 + 9, a + 3, b + 14 + o);
        c.closePath();
        c.fillStyle = f;
        c.fill();
      }
    });
  },
  cosmos: (c, a, b, n, ph) => {
    [
      ['#4fe3ff', 0],
      ['#a35bff', 5],
      ['#ff4fc4', 10],
      ['#ffd75a', 15],
    ].forEach(([f, o], j) => {
      c.beginPath();
      c.moveTo(a + 2, b + 2 + o);
      for (let i = 1; i <= 8; i++) {
        const k = i / 8;
        c.lineTo(
          a - 58 * n * k - (1 - n) * 8 * k,
          b + 2 + o + (1 - n) * 52 * k + Math.sin(ph * 2 - k * 5 + j * 0.5) * 5 * k,
        );
      }
      c.lineWidth = 4.6;
      c.strokeStyle = f + 'c0';
      c.stroke();
    });
    for (let i = 0; i < 7; i++) {
      const k = (ph * 0.22 + i / 7) % 1;
      star(c, a - 8 - 56 * n * k, b + 6 + rnd(i) * 16 + (1 - n) * 46 * k, 3 * (1 - k * 0.6), '#fff');
    }
  },
});
/* ---------- the pattern on the shorts and socks ---------- */
Object.assign(PRIZE_TRIMS, {
  cheetah: (c, q, at, w, line) => {
    for (let i = 0; i < 9; i++) {
      const p = at(0.06 + i * 0.1, (rnd(i + 5) * 2 - 1) * w * 0.72);
      disc(c, ...p, 1.5, q.d, 1.3);
      disc(c, ...p, 0.65, q.e, 0.55);
    }
    line(
      [
        [0.98, -w],
        [0.98, w],
      ],
      q.d,
      1.6,
    );
  },
  shark: (c, q, at, w) => {
    const n = 6;
    poly(
      c,
      [
        at(1, -w),
        ...Array.from({ length: n * 2 + 1 }, (_, i) => at(i % 2 ? 0.74 : 0.9, -w + (i / (n * 2)) * 2 * w)),
        at(1, w),
      ],
      '#fff',
    );
    poly(c, [at(0.2, w * 0.8), at(0.5, -w * 0.5), at(0.6, w * 0.8)], q.d);
  },
  phoenix: (c, q, at, w) => {
    [
      [-0.66, 0.3],
      [0, 0.06],
      [0.66, 0.3],
    ].forEach(([o, k]) => {
      poly(c, [at(1, (o - 0.42) * w), at(k, o * w), at(1, (o + 0.42) * w)], q.d);
      poly(c, [at(1, (o - 0.2) * w), at(k + 0.3, o * w), at(1, (o + 0.2) * w)], q.e);
    });
  },
  cosmos: (c, q, at, w, line) => {
    line(
      [
        [0.02, w * 0.8],
        [0.5, -w * 0.5],
        [0.98, w * 0.8],
      ],
      q.d,
      1.8,
    );
    line(
      [
        [0.02, -w * 0.8],
        [0.5, w * 0.5],
        [0.98, -w * 0.8],
      ],
      q.e,
      1.4,
    );
    star(c, ...at(0.5, 0), 2.6, '#ffd75a');
    line(
      [
        [0.98, -w],
        [0.98, w],
      ],
      '#fff',
      1.4,
    );
  },
});
/* ---------- hats and sunglasses, in head units ---------- */
Object.assign(PRIZE_HATS, {
  cheetah: (c, dome, peak) => {
    [
      [-9, -17],
      [4, -20],
    ].forEach(([x, y]) => {
      disc(c, x, y, 5, '#f2a93b');
      disc(c, x, y, 2.8, '#17131f');
    });
    dome(-20, -3);
    c.save();
    c.clip();
    spots(c, 11, 8, -12, -19, 23, 16, 1.7, '#17131f', '#b56a14');
    c.restore();
    peak([9, -6], [16, -7.4], [21, -4]);
  },
  shark: (c, dome, peak) => {
    poly(
      c,
      [
        [-8, -16],
        [-11, -36],
        [-1, -29],
        [7, -16],
      ],
      '#0f6fa8',
    );
    poly(
      c,
      [
        [-4, -17],
        [-9, -33],
        [-3, -27],
        [2, -17],
      ],
      '#5cc8ee',
    );
    dome(-20, -3);
    limb(c, [-9, -10], [-4, -13], 1.4, '#8fe6ff');
    poly(
      c,
      [
        [8, -7],
        [22, -5],
        [21, -2.4],
        [19, -4.4],
        [17, -1.8],
        [15, -4.6],
        [13, -2.2],
        [11, -5],
      ],
      '#fff',
    );
    peak([8, -7.4], [15, -9], [22, -5.6]);
    disc(c, 5.6, -13, 1.3, '#04121e');
  },
  phoenix: (c, dome) => {
    [
      [-12, -10, -30, -20, '#b3122f'],
      [-9, -15, -24, -34, '#ff5a1f'],
      [-3, -18, -10, -42, '#ffc02e'],
      [3, -18, 3, -38, '#ff5a1f'],
      [7, -15, 13, -31, '#b3122f'],
    ].forEach(([a, b, x, y, k]) => {
      c.beginPath();
      c.moveTo(a - 3, b + 3);
      c.quadraticCurveTo(a - 5, (b + y) / 2, x, y);
      c.quadraticCurveTo(a + 5, (b + y) / 2, a + 4, b + 3);
      c.closePath();
      c.fillStyle = k;
      c.fill();
      disc(c, x + (a - x) * 0.22, y + (b - y) * 0.22, 1.6, '#fff3b0');
    });
    dome(-18, -4);
    c.save();
    c.clip();
    limb(c, [-14, -6], [13, -9], 2.6, '#ffc02e');
    c.restore();
    poly(
      c,
      [
        [7, -13],
        [11.5, -10],
        [7.5, -6],
      ],
      '#ffe27a',
    );
  },
  cosmos: (c, dome) => {
    dome(-19, -4);
    c.save();
    c.clip();
    const g = c.createLinearGradient(-12, -18, 12, -4);
    ['#4fe3ff', '#a35bff', '#ff4fc4'].forEach((k, i) => g.addColorStop(i / 2, k));
    c.fillStyle = g;
    c.fillRect(-16, -24, 32, 24);
    for (let i = 0; i < 9; i++) disc(c, -11 + rnd(i) * 21, -17 + rnd(i + 9) * 11, 0.7, '#fff');
    c.restore();
    c.beginPath();
    c.ellipse(-1, -27, 14, 3.8, -0.08, 0, TAU);
    c.lineWidth = 5;
    c.strokeStyle = '#ffd75a55';
    c.stroke();
    c.lineWidth = 2.2;
    c.strokeStyle = '#ffe99a';
    c.stroke();
    [
      [-15, -27],
      [13, -28],
      [-1, -31],
    ].forEach(([x, y]) => star(c, x, y, 2.6, '#fff'));
  },
});
Object.assign(PRIZE_GLASSES, {
  cheetah: c => {
    limb(c, [-5, -1.8], [3, -2], 1.8, '#17131f');
    poly(
      c,
      [
        [1.4, -1],
        [5, -4.6],
        [14.4, -7],
        [12, 1.4],
        [6, 2.6],
        [2.4, 1.6],
      ],
      '#17131f',
    );
    poly(
      c,
      [
        [3.4, -0.6],
        [6, -3.2],
        [12, -4.8],
        [10.8, 0.4],
        [6.4, 1.4],
      ],
      '#ffb52e',
    );
    limb(c, [6, -1.8], [8.6, -2.8], 0.9, '#fff6c9');
  },
  shark: c => {
    limb(c, [-11, -2.4], [4, -1.8], 2.8, '#0a3f66');
    disc(c, 7.4, -0.8, 5.8, '#e9f8ff', 4.8);
    const g = c.createLinearGradient(3, -4, 11, 3);
    g.addColorStop(0, '#8fe6ff');
    g.addColorStop(1, '#0f6fa8');
    disc(c, 7.4, -0.8, 4.6, g, 3.7);
    curve(c, [4.4, 0], [7.4, -1.8], [10.4, 0.2], 0.8, '#ffffffc0');
    disc(c, 5.8, -2.4, 0.8, '#fff');
  },
  phoenix: c => {
    limb(c, [-5, -1.8], [3, -2], 1.8, '#b3122f');
    poly(
      c,
      [
        [1.4, 1.8],
        [2.4, -3.8],
        [6, -3],
        [9, -8.6],
        [10.6, -3.6],
        [15, -6.6],
        [12.4, 2],
        [7, 3.4],
      ],
      '#ff5a1f',
    );
    const g = c.createLinearGradient(3, -3, 12, 2);
    g.addColorStop(0, '#ffe27a');
    g.addColorStop(1, '#d3202f');
    disc(c, 7.4, -0.4, 3.8, g, 2.6);
    limb(c, [5.6, -1.4], [7.4, -1.8], 0.8, '#fff');
  },
  cosmos: c => {
    limb(c, [-5, -1.8], [2, -2], 1.8, '#ffd75a');
    star(c, 7.4, -1, 8.2, '#ffd75a');
    const g = c.createLinearGradient(3, -5, 12, 3);
    ['#4fe3ff', '#a35bff', '#ff4fc4'].forEach((k, i) => g.addColorStop(i / 2, k));
    star(c, 7.4, -1, 6.4, g);
    disc(c, 7.4, -1, 2.6, g);
    disc(c, 6.2, -2.4, 0.8, '#fff');
  },
});
/* ---------- the shows ---------- */
Object.assign(SHOWS, {
  /* cheetahs sprint across under the sign */
  13.5: (c, w, h, fl, t) => {
    disc(c, w * 0.5, fl - 60, 170, '#ffb52e40');
    disc(c, w * 0.5, fl - 60, 120, '#ffd23d50');
    for (let j = 0; j < 3; j++) {
      const x = ((t * 330 + j * 270) % (w + 420)) - 210,
        y = fl - 50 - j * 46,
        g = t * 13 + j * 2,
        s = 0.95 - j * 0.12,
        a = Math.sin(g),
        b = Math.cos(g);
      c.save();
      c.translate(x, y - Math.abs(a) * 8);
      c.scale(s, s);
      c.globalAlpha = 0.9;
      [
        [24, a, 1],
        [18, b, 0.8],
        [-26, -a, 1],
        [-20, -b, 0.8],
      ].forEach(([p, z, q]) => {
        limb(c, [p, 2], [p + z * 20, 17], 6, q < 1 ? '#c77d18' : '#e89a2a');
        limb(c, [p + z * 20, 17], [p + z * 32 - 4, 30], 4.4, q < 1 ? '#c77d18' : '#e89a2a');
      });
      c.beginPath();
      c.moveTo(-34, -6);
      c.quadraticCurveTo(-62, -26 + b * 8, -84, -12 + a * 10);
      c.lineWidth = 5;
      c.strokeStyle = '#e89a2a';
      c.stroke();
      disc(c, -82, -12 + a * 10, 4.4, '#17131f');
      disc(c, 0, 0, 38, '#f2a93b', 13);
      disc(c, 0, 6, 30, '#ffe3a0', 6);
      for (let i = 0; i < 16; i++) disc(c, -30 + rnd(i) * 60, -9 + rnd(i + 9) * 12, 2.2, '#17131f');
      limb(c, [30, -5], [44, -14], 13, '#f2a93b');
      disc(c, 49, -17, 10, '#f2a93b', 8.6);
      disc(c, 57, -14, 5, '#ffe3a0', 4);
      disc(c, 61, -15, 1.8, '#17131f');
      disc(c, 44, -25, 3.4, '#c77d18');
      disc(c, 52, -19, 1.7, '#17131f');
      curve(c, [53, -18], [54, -14], [57, -11], 1.2, '#17131f');
      c.restore();
      for (let i = 0; i < 5; i++) {
        const k = (t * 3 + i / 5 + j) % 1;
        c.globalAlpha = (1 - k) * 0.5;
        disc(c, x - 50 - k * 60, y + 28 - k * 14, 5 + k * 9, '#ffe3a0');
      }
      c.globalAlpha = 1;
    }
  },
  /* the sea comes in, with sharks leaping out of it */
  13: (c, w, h, fl, t) => {
    const sea = fl - 34,
      wave = (x, r) => sea + r * 15 + Math.sin(x / 46 + t * (1.6 + r * 0.4) + r * 2) * 8;
    for (let j = 0; j < 3; j++) {
      const u = t / 3 + j / 3,
        n = Math.floor(u),
        k = u % 1,
        x = w * (0.08 + 0.84 * rnd(n * 5 + j)) + (k - 0.5) * 210,
        y = sea + 30 - Math.sin(k * Math.PI) * 210;
      c.save();
      c.translate(x, y);
      c.rotate((k - 0.5) * 2.1);
      poly(
        c,
        [
          [-40, 0],
          [-62, -20],
          [-56, 0],
          [-64, 15],
        ],
        '#0f6fa8',
      );
      disc(c, 0, 0, 46, '#1583c4', 15);
      c.save();
      c.beginPath();
      c.ellipse(0, 0, 46, 15, 0, 0, TAU);
      c.clip();
      disc(c, 6, 12, 46, '#eaf8ff', 10);
      c.restore();
      poly(
        c,
        [
          [-8, -12],
          [-14, -34],
          [12, -13],
        ],
        '#0f6fa8',
      );
      poly(
        c,
        [
          [4, 8],
          [-8, 27],
          [17, 9],
        ],
        '#0c5b8b',
      );
      [16, 20, 24].forEach(q => curve(c, [q, -6], [q - 2, 0], [q, 5], 1.4, '#0a3f66'));
      disc(c, 32, -4, 2.4, '#04121e');
      curve(c, [44, 4], [36, 9], [27, 7], 1.6, '#0a3f66');
      c.restore();
      if (k < 0.16 || k > 0.84)
        for (let i = 0; i < 9; i++) disc(c, x + (rnd(i) - 0.5) * 90, sea - rnd(i + 5) * 44, 3.4, '#eaf8ff');
    }
    [
      ['#0a4f7f', 0],
      ['#1277ad', 1],
      ['#38b4e0', 2],
    ].forEach(([f, r]) => {
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w + 14; x += 14) c.lineTo(x, wave(x, r));
      c.lineTo(w + 14, h);
      c.closePath();
      c.globalAlpha = 0.9;
      c.fillStyle = f;
      c.fill();
      c.globalAlpha = 1;
    });
  },
  /* a phoenix circles over the stadium, dropping embers */
  12.5: (c, w, h, fl, t) => {
    for (let i = 0; i < 46; i++) {
      const k = (t * (0.16 + rnd(i + 7) * 0.2) + rnd(i)) % 1;
      c.globalAlpha = Math.sin(k * Math.PI);
      disc(
        c,
        rnd(i + 20) * w + Math.sin(t * 2 + i) * 12,
        fl - k * fl * 0.95,
        1.6 + rnd(i + 3) * 2.6,
        i % 3 ? '#ff8a2a' : '#ffe27a',
      );
    }
    c.globalAlpha = 1;
    const a = t * 0.75,
      x = w / 2 + Math.cos(a) * w * 0.36,
      y = h * 0.54 + Math.sin(a * 2) * h * 0.05,
      way = Math.sin(a) > 0 ? -1 : 1,
      flap = Math.sin(t * 6),
      glow = c.createRadialGradient(x, y, 10, x, y, 150);
    glow.addColorStop(0, '#ffb52e80');
    glow.addColorStop(1, '#ff5a1f00');
    c.fillStyle = glow;
    c.fillRect(x - 150, y - 150, 300, 300);
    c.save();
    c.translate(x, y);
    c.scale(way, 1);
    [
      ['#b3122f', 1],
      ['#ff5a1f', 0.78],
      ['#ffc02e', 0.54],
    ].forEach(([f, s]) => {
      [-1, 0, 1].forEach(q => {
        c.beginPath();
        c.moveTo(-16, 2);
        c.quadraticCurveTo(
          -60 * s,
          10 + q * 16 + Math.sin(t * 5 + q) * 8,
          -112 * s,
          26 + q * 28 + Math.sin(t * 4 + q) * 14,
        );
        c.quadraticCurveTo(-58 * s, 24 + q * 18, -10, 10);
        c.closePath();
        c.fillStyle = f;
        c.fill();
      });
      [
        [-1, -6],
        [1, 6],
      ].forEach(([d, o]) => {
        for (let i = 0; i < 5; i++) {
          const L = (96 - i * 11) * s,
            z = -Math.PI / 2 + d * -0.25 - i * 0.3 * 1 + flap * 0.55;
          c.beginPath();
          c.moveTo(8 + o, -2);
          c.quadraticCurveTo(Math.cos(z) * L * 0.5 + 12, Math.sin(z) * L * 0.6, Math.cos(z) * L + o, Math.sin(z) * L);
          c.quadraticCurveTo(Math.cos(z) * L * 0.4 - 8, Math.sin(z) * L * 0.4 + 8, -8 + o, 6);
          c.closePath();
          c.fillStyle = f;
          c.fill();
        }
      });
    });
    disc(c, 2, 2, 24, '#ff7a1a', 13);
    disc(c, 6, 5, 16, '#ffd23d', 8);
    limb(c, [18, -4], [30, -18], 11, '#ff7a1a');
    disc(c, 34, -22, 9, '#ff7a1a');
    poly(
      c,
      [
        [41, -25],
        [55, -19],
        [41, -17],
      ],
      '#ffe27a',
    );
    disc(c, 36, -24, 2, '#24102f');
    [
      [-6, -40],
      [2, -44],
      [9, -39],
    ].forEach(([p, q]) => curve(c, [31, -29], [28 + p * 0.4, -36], [30 + p, q], 2.4, '#ffd23d'));
    c.restore();
  },
  /* the northern lights, a great ringed planet, and stars streaming past at the speed of light */
  12: (c, w, h, fl, t) => {
    [
      ['#2bffb0', 0],
      ['#4fe3ff', 1.3],
      ['#a35bff', 2.6],
      ['#ff4fc4', 3.9],
    ].forEach(([f, o], j) => {
      for (let x = 0; x < w; x += 9) {
        const y = h * (0.12 + j * 0.06) + Math.sin(x / 120 + t * 0.7 + o) * 34 + Math.sin(x / 47 + t + o) * 12,
          L = 120 + Math.sin(x / 60 + t * 1.4 + o) * 60,
          g = c.createLinearGradient(0, y, 0, y + L);
        g.addColorStop(0, f + '00');
        g.addColorStop(0.25, f + '58');
        g.addColorStop(1, f + '00');
        c.fillStyle = g;
        c.fillRect(x, y, 10, L);
      }
    });
    for (let i = 0; i < 60; i++) {
      const z = rnd(i) * TAU,
        k = (t * 0.45 + rnd(i + 70)) % 1,
        q = k * k * Math.max(w, h) * 0.8,
        x = w / 2 + Math.cos(z) * q,
        y = h * 0.5 + Math.sin(z) * q;
      c.globalAlpha = k;
      limb(
        c,
        [x, y],
        [x + Math.cos(z) * 34 * k, y + Math.sin(z) * 34 * k],
        1 + 2 * k,
        ['#fff', '#8df3ff', '#ffd6f4'][i % 3],
      );
    }
    c.globalAlpha = 1;
    const x = w * 0.84,
      y = h * 0.56 + Math.sin(t * 0.6) * 8,
      R = Math.min(62, w * 0.11),
      ring = (a, b) => {
        c.beginPath();
        c.ellipse(x, y, R * 1.9, R * 0.46, -0.3, a, b);
        c.lineWidth = 9;
        c.strokeStyle = '#ffe27ac0';
        c.stroke();
        c.lineWidth = 2.4;
        c.strokeStyle = '#fff';
        c.stroke();
      };
    ring(Math.PI, TAU);
    const g = c.createRadialGradient(x - R * 0.4, y - R * 0.4, 4, x, y, R);
    ['#fff2ff', '#ff7ad9', '#5b1fd0'].forEach((k, i) => g.addColorStop(i / 2, k));
    disc(c, x, y, R, g);
    ring(0, Math.PI);
  },
});

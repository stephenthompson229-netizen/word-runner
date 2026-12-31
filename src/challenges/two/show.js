/* THE TWO-HOUR MARATHON AT MONZA: the drawing, the music, the trophy badge, the award ceremony and the party. The session itself is in page.js, and the difficulty is in settings.js (TWO).
   It is based on the attempt of 6 May 2017: six pacers in a triangle behind a car with a clock and green laser lines, in front of three runners, on a 2.4 km lap of the Monza racing circuit. */
import { TAU, along, box, burst, calm, disc, drawRunner, fit, limb, poly, rnd, star, tree } from '../../drawing/art.js';
import { MAJOR, PARKSONGS } from '../../sound/tunes.js';

const twoLook = (q, i) => ({
  vest: q.vest || TWO_PACER,
  shorts: SHORTS[0],
  tier: 5,
  shoe: SHOE_COLOURS[(i * 3 + 1) % 12][0],
  design: DESIGNS[i % 8],
  fit: 1,
  g: 'm',
  style: q.hair || 'short',
  hair: q.hue || '#151015',
  skin: q.skin || '#5c3a28',
  skinD: q.skinD || '#452a1c',
  h: i % 2 ? 'mid' : 'tall',
  shape: 'slim',
  age: 'adult',
  beard: 'none',
  hips: 'slim',
  bust: 'small',
});
const TWO_MEN = TWO_STARS.map(twoLook),
  TWO_CREW = TWO_PACERS.map((q, i) => twoLook(q, i + 3));
PARKSONGS.two = {
  key: 62,
  steps: 192,
  lead: 'synth',
  chordal: 'pluck',
  scale: MAJOR,
  chords: '64156454',
  kick: 'x...x...x...x...',
  snare: '....x.......x...',
  hat: '..x...x...x...xx',
  low: '1.1.1.1.1.1.5.8.',
  comp: 'x..x..x..x..x.x.',
  tune: [
    '6.a.6.c.6.a.6.c.',
    '6.a.6.d.6.a.6.d.',
    '5.a.5.c.5.a.5.e.',
    '5.b.5.d.5.b.5.d.',
    'a.c.a.e.a.c.a.e.',
    '6.a.c.a.d.c.a.6.',
    '7.b.d.b.e.d.b.7.',
    'c.b.a.6.a---....',
  ],
};
PARKSONGS.twoparty = {
  key: 60,
  steps: 244,
  lead: 'piano',
  chordal: 'brass',
  scale: MAJOR,
  chords: '15641545',
  kick: 'x...x...x...x...',
  snare: '....x.......x..x',
  hat: 'x.xxx.xxx.xxx.xx',
  low: '1..1..8.1..1..5.',
  comp: '..x...x.x..x..x.',
  tune: [
    '5.a.c-..c.b.a.5.',
    '7.b.d-..d.c.b.7.',
    'a.c.e-..e.d.c.a.',
    '6.a.c-..c.b.a.6.',
    'e.e.c.a.5.a.c.e.',
    'd.d.b.7.5.7.b.d.',
    'c.d.c.a.6.a.c.d.',
    'b.c.d.b.a---....',
  ],
};

/* the trophy badge: a stopwatch that says 1:59 */
export const drawTwoBadge = (c, x, y, r, turn = 1, won = true) => {
  c.save();
  c.translate(x, y);
  c.scale(Math.max(0.08, Math.abs(turn)), 1);
  c.textAlign = 'center';
  const word = (s, yy, z, f) => {
    c.font = `800 ${z}px "Barlow Condensed","Arial Narrow",sans-serif`;
    c.fillStyle = f;
    c.fillText(s, 0, yy);
  };
  if (!won) {
    disc(c, 0, 0, r * 0.96, '#fff');
    c.setLineDash([r * 0.14, r * 0.14]);
    c.lineWidth = r * 0.07;
    c.strokeStyle = '#8d7599';
    c.beginPath();
    c.arc(0, 0, r * 0.92, 0, TAU);
    c.stroke();
    c.setLineDash([]);
    word('1:59', r * 0.2, r * 0.66, '#5f4d69');
    return c.restore();
  }
  box(c, -r * 0.16, -r * 1.12, r * 0.32, r * 0.3, '#e0a91c', r * 0.06);
  disc(c, 0, 0, r * 0.94, '#ffd75a');
  disc(c, 0, 0, r * 0.8, '#0d1f18');
  for (let i = 0; i < 12; i++) {
    const z = (i / 12) * TAU;
    limb(
      c,
      [Math.cos(z) * r * 0.66, Math.sin(z) * r * 0.66],
      [Math.cos(z) * r * 0.74, Math.sin(z) * r * 0.74],
      r * 0.05,
      '#2bff88',
    );
  }
  poly(
    c,
    [
      [0, -r * 0.6],
      [r * 0.2, -r * 0.3],
      [-r * 0.2, -r * 0.3],
    ],
    '#2bff88',
  );
  word('1:59', r * 0.26, r * 0.66, '#fff');
  word('MONZA', r * 0.54, r * 0.22, '#ffd75a');
  c.restore();
};
const twoBadges = {};
export const twoBadge = won => {
  if (!twoBadges[won]) {
    const v = document.createElement('canvas');
    v.width = v.height = 240;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    drawTwoBadge(c, 120, 126, 104, 1, won);
    const u = v.toDataURL();
    if (!document.fonts.check('800 20px "Barlow Condensed"')) return `<img src="${u}" alt="">`;
    twoBadges[won] = u;
  }
  return `<img src="${twoBadges[won]}" alt="">`;
};

/* the racing circuit just before sunrise, in light rain. day: 0 at the start, up to 1 when the sun is up. */
export const drawMonza = (c, w, off, t, day) => {
  const mix2 = (a, b) =>
      '#' +
      [1, 3, 5]
        .map(i =>
          Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - day) + parseInt(b.slice(i, i + 2), 16) * day)
            .toString(16)
            .padStart(2, '0'),
        )
        .join(''),
    g = c.createLinearGradient(0, 0, 0, 260);
  g.addColorStop(0, mix2('#101a3e', '#6f9fc6'));
  g.addColorStop(0.7, mix2('#4b3f6e', '#f2c79a'));
  g.addColorStop(1, mix2('#b06a5c', '#ffe6b8'));
  c.fillStyle = g;
  c.fillRect(0, 0, w, 420);
  along(w, off * 0.02 + t * 4, 240, 90, (x, i) => {
    c.save();
    c.globalAlpha = 0.5;
    disc(c, x, 60 + rnd(i) * 60, 70, mix2('#3a3f66', '#dfe4ea'), 13);
    c.restore();
  });
  along(w, off * 0.07, 60, 50, (x, i) =>
    tree(c, x, 262, 0.9 + rnd(i) * 0.4, mix2('#1b3a30', '#4f8d52'), mix2('#122a24', '#38703f')),
  );
  box(c, 0, 252, w, 60, mix2('#24473a', '#5fa053'));
  /* the long grandstand, the pit wall and the boards */
  along(w, off * 0.2, 760, 330, (x, i) => {
    if (i % 2) {
      poly(
        c,
        [
          [x - 10, 176],
          [x + 330, 160],
          [x + 330, 170],
          [x - 10, 186],
        ],
        '#c9ced8',
      );
      for (let q = 0; q < 5; q++) {
        box(c, x + q * 9, 198 + q * 13, 320 - q * 9, 13, q % 2 ? '#3a4565' : '#46527a');
        for (let k = 0; k < 24 - q; k++)
          if (rnd(k + q * 31 + i) > 0.35)
            disc(
              c,
              x + q * 9 + 8 + k * 13,
              200 + q * 13 + Math.sin(t * 6 + k) * 1.4,
              4,
              ['#ff5a3c', '#ffd23d', '#ffffff', '#4fd6ff', '#e8b48c'][Math.floor(rnd(k * 7 + q) * 5)],
            );
      }
      [6, 160, 316].forEach(k => box(c, x + k, 168, 4, 96, '#8a93a8'));
    } else {
      box(c, x, 214, 210, 50, '#e8ebf0', 3);
      box(c, x, 214, 210, 9, '#0b7a45');
      box(c, x, 255, 210, 9, '#d3202f');
      c.fillStyle = '#24102f';
      c.textAlign = 'center';
      c.font = '800 30px "Barlow Condensed","Arial Narrow",sans-serif';
      c.fillText('MONZA', x + 105, 250);
    }
  });
  box(c, 0, 276, w, 20, '#aab0bb');
  box(c, 0, 283, w, 3, '#7d8592');
  along(w, off * 0.55, 34, 20, x => box(c, x, 276, 2, 20, '#7d8592'));
  /* red and white kerbs beside wet tarmac */
  box(c, 0, 304, w, 10, '#fff');
  along(w, off, 64, 40, x => box(c, x, 304, 32, 10, '#d3202f'));
  box(c, 0, 314, w, 106, mix2('#2c3040', '#5a5f6b'));
  along(w, off, 150, 100, (x, i) => box(c, x, 324 + rnd(i) * 84, 60 + rnd(i + 3) * 40, 2, '#ffffff16'));
  along(w, off, 260, 90, x => box(c, x, 408, 84, 4, '#ffffffa0'));
};
export const drawRain = (c, w, t, off) => {
  c.globalAlpha = 0.38;
  for (let i = 0; i < 46; i++) {
    const y = (rnd(i) * 420 + t * 520) % 420,
      x = (((rnd(i + 60) * w - off * 0.4 - t * 60) % w) + w) % w;
    limb(c, [x, y], [x - 5, y + 15], 1.3, '#dcebff');
  }
  c.globalAlpha = 1;
};
/* where the six pacers run, as [columns in front of the middle, height on the road]. 0 is the point of the triangle, then the pair, then the back row of three. Bigger numbers on the road are nearer to us. */
const TWO_SLOTS = [
    [1.75, 366],
    [0.85, 348],
    [0.85, 386],
    [-0.05, 340],
    [-0.05, 367],
    [-0.05, 397],
  ],
  TWO_BEHIND = [
    [-1.15, 367],
    [-1.9, 348],
    [-1.9, 390],
  ];
const twoView = w => ({ X: Math.min(w * 0.4, 460), s: Math.min(88, w * 0.118) });
/* the pace car, with the race clock on its roof */
const drawPaceCar = (c, x, y, clock, t) => {
  disc(c, x + 96, y + 3, 104, '#00000055', 8);
  poly(
    c,
    [
      [x + 4, y - 14],
      [x + 8, y - 38],
      [x + 42, y - 44],
      [x + 66, y - 66],
      [x + 132, y - 67],
      [x + 160, y - 42],
      [x + 190, y - 34],
      [x + 194, y - 12],
    ],
    '#e9edf4',
  );
  poly(
    c,
    [
      [x + 50, y - 44],
      [x + 70, y - 62],
      [x + 98, y - 62],
      [x + 98, y - 43],
    ],
    '#2b3a52',
  );
  poly(
    c,
    [
      [x + 103, y - 62],
      [x + 129, y - 62],
      [x + 150, y - 42],
      [x + 103, y - 43],
    ],
    '#2b3a52',
  );
  box(c, x + 4, y - 24, 190, 5, '#c3cad6');
  box(c, x + 3, y - 36, 7, 10, '#ff3d3d', 2);
  [44, 156].forEach(k => {
    disc(c, x + k, y - 9, 16, '#15121c');
    disc(c, x + k, y - 9, 8, '#aab3c2');
    limb(
      c,
      [x + k + Math.cos(t * 16) * 7, y - 9 + Math.sin(t * 16) * 7],
      [x + k - Math.cos(t * 16) * 7, y - 9 - Math.sin(t * 16) * 7],
      2,
      '#5b6474',
    );
  });
  limb(c, [x + 30, y - 46], [x + 30, y - 74], 4, '#39415a');
  limb(c, [x + 96, y - 66], [x + 96, y - 76], 4, '#39415a');
  box(c, x + 2, y - 112, 128, 40, '#0b0a12', 6);
  c.fillStyle = '#ffd23d';
  c.textAlign = 'center';
  c.font = '800 33px "Barlow Condensed","Arial Narrow",sans-serif';
  c.fillText(clock, x + 66, y - 80);
  disc(c, x + 5, y - 50, 4, '#2bff88');
};
/* the whole picture. q: { me, slot, from, move: 0 to 1 while two pacers change places, off: how far out of place, legs, look, men: how many of the three runners are left, gone: a runner dropping back, ok, clock, rest: the player is on a break, spin: Kipchoge's sprint at the end } */
export const drawTriangle = (c, w, tm, q) => {
  const { X, s } = twoView(w),
    at = i => [X + TWO_SLOTS[i][0] * s, TWO_SLOTS[i][1]],
    ease = k => k * k * (3 - 2 * k),
    lead = at(0),
    peel = q.sprint || 0,
    carX = lead[0] + s * 0.8 + 6 + peel * peel * 60;
  /* the green laser lines on the road */
  if (!peel) {
    c.save();
    c.lineCap = 'round';
    const tri = [
      [lead[0] + 34, lead[1]],
      [at(3)[0] - 26, 334],
      [at(5)[0] - 26, 405],
    ];
    [
      [9, '#2bff8830'],
      [2.6, '#2bff88'],
    ].forEach(([wide, f]) => {
      c.beginPath();
      tri.forEach(p => c.lineTo(...p));
      c.closePath();
      c.lineWidth = wide;
      c.strokeStyle = f;
      c.stroke();
    });
    poly(c, [[carX + 5, 352], ...tri.slice(1)], '#2bff880c');
    c.restore();
  }
  drawPaceCar(c, carX, 372, q.clock, tm);
  const list = [],
    put = (y, f) => list.push([y, f]),
    tag = (x, y, n, on) => {
      c.font = '800 15px "Barlow Condensed","Arial Narrow",sans-serif';
      const k = c.measureText(n).width + 14;
      box(c, x - k / 2, y, k, 20, on ? '#eaff3d' : '#150a1be0', 6);
      c.fillStyle = on ? '#24102f' : '#fff';
      c.textAlign = 'center';
      c.fillText(n, x, y + 15);
    };
  /* the player and the pacer they change places with cross over */
  const k = ease(Math.min(1, q.move)),
    a = at(q.from),
    b = at(q.slot),
    spot = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k],
    meX = spot[0] + q.off * 2.3,
    others = [0, 1, 2, 3, 4, 5].filter(i => i !== q.slot);
  if (!q.rest && !peel) {
    disc(c, spot[0], spot[1] + 1, 27, q.ok ? '#2bff8870' : '#ffb52e80', 7);
    c.beginPath();
    c.ellipse(spot[0], spot[1] + 1, 29, 8, 0, 0, TAU);
    c.lineWidth = 3;
    c.strokeStyle = q.ok ? '#2bff88' : '#ffd23d';
    c.stroke();
  }
  others.forEach((i, n) => {
    let [x, y] = at(i);
    if (i === q.from && k < 1) {
      x = b[0] + (a[0] - b[0]) * k;
      y = b[1] + (a[1] - b[1]) * k;
    }
    x -= peel * 46;
    y += peel * (y > 367 ? 10 : -8);
    put(y, () => drawRunner(c, x, y, 1.02, tm * 9.6 * (peel > 2 ? 0.5 : 1) + n * 1.3, TWO_CREW[n], 'run'));
  });
  if (q.rest) put(at(q.slot)[1], () => drawRunner(c, ...at(q.slot), 1.02, tm * 9.6 + 4, TWO_CREW[1], 'run'));
  TWO_BEHIND.forEach(([z, y], i) => {
    if (i >= q.men && !(i === q.men && q.gone < 3)) return;
    const back = i === q.men ? q.gone * 70 : 0,
      x = i ? X + z * s - back - peel * 60 : Math.min(X + z * s + peel * peel * 46, Math.max(X + z * s, w * 0.68));
    if (x < -70 || x > w + 70) return;
    put(y, () => {
      drawRunner(
        c,
        x,
        y,
        1.08,
        tm * 9.7 + i * 1.7,
        back ? { ...TWO_MEN[i], mood: 'weary' } : TWO_MEN[i],
        peel > 2.2 && !i ? 'win' : 'run',
      );
      tag(x, y - 168 - (i ? 6 : 0), TWO_STARS[i].tag);
    });
  });
  if (!q.rest)
    put(spot[1], () => {
      const x = meX - peel * 30;
      drawRunner(c, x, spot[1], 1.08, q.legs, q.look, q.pose || 'run');
      const up = spot[1] - 160 + Math.sin(tm * 5) * 3;
      poly(
        c,
        [
          [x - 9, up - 12],
          [x + 9, up - 12],
          [x, up],
        ],
        '#eaff3d',
      );
      c.lineWidth = 2;
      c.strokeStyle = '#24102f';
      c.stroke();
    });
  list.sort((m, n) => m[0] - n[0]).forEach(m => m[1]());
};
/* the triangle seen from above, so it is easy to see which place is yours */
export const drawTwoMap = (c, x, y, slot, ok, words) => {
  box(c, x - 62, y - 46, 124, 92, '#150a1be0', 12);
  const at = i => [x - 18 + TWO_SLOTS[i][0] * 21, y - 18 + { 0: 0, 1: -7, 2: 7, 3: -15, 4: 0, 5: 15 }[i]];
  box(c, x + 34, y - 25, 20, 14, '#e9edf4', 4);
  c.beginPath();
  [0, 3, 5].forEach(i => c.lineTo(...at(i)));
  c.closePath();
  c.lineWidth = 1.6;
  c.strokeStyle = '#2bff88';
  c.stroke();
  [0, 1, 2, 3, 4, 5].forEach(i => {
    const [a, b] = at(i);
    disc(c, a, b, i === slot ? 5.5 : 3.6, i === slot ? (ok ? '#eaff3d' : '#ff9d3c') : '#fff');
  });
  disc(c, x - 44, y - 18, 4.4, '#ff5a3c');
  c.fillStyle = '#eaff3d';
  c.textAlign = 'center';
  c.font = '800 27px "Barlow Condensed","Arial Narrow",sans-serif';
  c.fillText(words[0], x, y + 25);
  c.fillStyle = '#fff';
  c.font = '700 13px "Atkinson Hyperlegible",sans-serif';
  c.fillText(words[1], x, y + 40);
};
/* round signs. way: 1 for push, -1 for ease off */
export const drawTwoSign = (c, x, y, way, name, t) => {
  const s = 1 + 0.05 * Math.sin(t * 9);
  c.save();
  c.translate(x, y);
  c.scale(s * 0.86, s * 0.86);
  disc(c, 0, -4, 44, '#fff');
  disc(c, 0, -4, 38, way > 0 ? '#e0661a' : '#1f5fa8');
  [-14, 4].forEach(k =>
    poly(
      c,
      [
        [(k - 5) * way, -24],
        [(k + 4) * way, -24],
        [(k + 18) * way, -4],
        [(k + 4) * way, 16],
        [(k - 5) * way, 16],
        [(k + 9) * way, -4],
      ],
      '#fff',
    ),
  );
  c.font = '800 20px "Barlow Condensed","Arial Narrow",sans-serif';
  const wide = c.measureText(name).width + 18;
  box(c, -wide / 2, 43, wide, 24, '#24102f', 6);
  c.fillStyle = '#fff';
  c.textAlign = 'center';
  c.fillText(name, 0, 62);
  c.restore();
};
export const drawSwapSign = (c, x, y, k, t) => {
  const s = (1 + 0.08 * Math.sin(t * 14)) * 0.92;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  disc(c, 0, 0, 45, '#fff');
  disc(c, 0, 0, 40, '#7a2fd0');
  c.beginPath();
  c.arc(0, 0, 45, -TAU / 4, -TAU / 4 + TAU * Math.max(0, k));
  c.lineWidth = 7;
  c.strokeStyle = '#eaff3d';
  c.stroke();
  [
    [-1, -17],
    [1, -2],
  ].forEach(([d, yy]) => {
    limb(c, [-16 * d, yy], [8 * d, yy], 5, '#ffd23d');
    poly(
      c,
      [
        [8 * d, yy - 8],
        [21 * d, yy],
        [8 * d, yy + 8],
      ],
      '#ffd23d',
    );
  });
  c.fillStyle = '#fff';
  c.font = '800 22px "Barlow Condensed","Arial Narrow",sans-serif';
  c.textAlign = 'center';
  c.fillText('SWAP', 0, 29);
  c.restore();
};

/* ---------- the award ceremony, and then the party ----------
   For the first CEREMONY seconds Eliud Kipchoge brings the trophy to the player on the podium. After that everybody dances. */
export const CEREMONY = 11;
const drawCup = (c, x, y, s) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  box(c, -11, 18, 22, 8, '#24102f', 2);
  box(c, -3, 8, 6, 12, '#d99a12');
  [-1, 1].forEach(d => {
    c.beginPath();
    c.ellipse(d * 14, -6, 7, 9, 0, 0, TAU);
    c.lineWidth = 3.4;
    c.strokeStyle = '#ffd23d';
    c.stroke();
  });
  c.beginPath();
  c.moveTo(-15, -20);
  c.lineTo(15, -20);
  c.quadraticCurveTo(14, 8, 0, 10);
  c.quadraticCurveTo(-14, 8, -15, -20);
  c.fillStyle = '#ffd23d';
  c.fill();
  box(c, -17, -23, 34, 5, '#fff0a8', 2);
  c.fillStyle = '#6b4300';
  c.textAlign = 'center';
  c.font = '800 13px "Barlow Condensed","Arial Narrow",sans-serif';
  c.fillText('1:59', 0, -4);
  c.restore();
};
/* the dances after the ceremony, in order, as [dance, beats]. 0 bounce, 1 the triangle, 2 side steps, 3 big jumps, 4 spray the fizz, 5 spins, 6 a wave */
const TWO_DANCES = [
    [4, 16],
    [0, 8],
    [1, 8],
    [5, 8],
    [6, 8],
    [4, 16],
    [2, 8],
    [3, 8],
  ],
  TWO_LAP = TWO_DANCES.reduce((n, q) => n + q[1], 0);
export const twoDance = n => {
  n = Math.max(0, n) % TWO_LAP;
  for (const [part, len] of TWO_DANCES) {
    if (n < len) return { part, at: n };
    n -= len;
  }
};
/* the beat on which bottle number q pops, after three beats of shaking */
export const popAt = q => 3 + q * 0.5;
const drawFizzBottle = (c, x, y, s, tilt, open) => {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(s, s);
  box(c, -8, -12, 16, 36, '#14613a', 4);
  poly(
    c,
    [
      [-8, -10],
      [8, -10],
      [3.6, -24],
      [-3.6, -24],
    ],
    '#14613a',
  );
  box(c, -3.6, -36, 7.2, 14, '#ffd23d', 1.5);
  box(c, -8, 0, 16, 13, '#fff6e2', 1);
  star(c, 0, 6.5, 5, '#ff5a3c');
  box(c, -5.6, -9, 2.4, 30, '#ffffff50', 1);
  if (!open) {
    box(c, -4, -42, 8, 8, '#c99a5e', 2.5);
    disc(c, 0, -42, 5.4, '#d9ae72', 3.4);
  }
  c.restore();
};
/* everybody shakes a bottle, the corks fly one after another, and the fizz goes all over the player */
const drawFizz = (c, t, beat, into, big, who, text) => {
  who.forEach((p, q) => {
    const shake = into < popAt(q),
      age = (into - popAt(q)) * beat,
      end = (15.4 - into) * beat,
      tilt = p.way ? p.way * 0.62 : Math.sin(t * 2.4) * 0.5,
      x = p.x + p.way * 8 + (shake ? Math.sin(t * 40 + q) * 4 : 0),
      y = p.y - 172 * p.s + (shake ? Math.cos(t * 34 + q) * 5 : 0),
      nx = x + Math.sin(tilt) * 38 * big,
      ny = y - Math.cos(tilt) * 38 * big;
    if (!shake) {
      /* the jet: drops thrown out of the neck, falling as they go */
      const power = Math.min(1, age * 5) * Math.max(0, Math.min(1, end * 1.4)),
        vx = Math.sin(tilt) * 330 * big,
        vy = -Math.cos(tilt) * 330 * big;
      for (let i = 0; i < 58; i++) {
        const life = 0.95,
          k = ((t + rnd(i + q * 70) * life) % life) / life,
          z = k * life;
        if (z > age) continue;
        const wide = (rnd(i + q * 31) - 0.5) * 150 * big,
          px = nx + (vx + wide) * z * power,
          py = ny + (vy + (rnd(i + 9) - 0.5) * 90) * z * power + 380 * z * z;
        c.globalAlpha = (1 - k * 0.75) * power;
        disc(c, px, py, (1.6 + 3.6 * rnd(i + 4)) * (1 + k * 0.5), i % 4 ? '#ffffff' : '#ffeeb0');
      }
      c.globalAlpha = 1;
      for (let i = 0; i < 5; i++) disc(c, nx + Math.sin(t * 20 + i * 2) * 5, ny + i * 3, 5.5 * power, '#fffdf0');
      /* the cork */ if (age < 1.7) {
        const cx = nx + Math.sin(tilt) * 300 * age,
          cy = ny - Math.cos(tilt) * 520 * age + 430 * age * age;
        c.save();
        c.translate(cx, cy);
        c.rotate(age * 14);
        box(c, -5, -7, 10, 14, '#c99a5e', 3);
        box(c, -6.5, -8, 13, 5, '#d9ae72', 2);
        c.restore();
      }
      if (age < 0.55) {
        const r = 20 + age * 70;
        c.globalAlpha = 1 - age / 0.55;
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * TAU;
          limb(
            c,
            [nx + Math.cos(a) * r * 0.5, ny + Math.sin(a) * r * 0.5],
            [nx + Math.cos(a) * r, ny + Math.sin(a) * r],
            3,
            '#ffd23d',
          );
        }
        text('POP!', nx, ny - 14 - age * 40, 34, '#eaff3d', 120, '#24102f');
        c.globalAlpha = 1;
      }
    }
    drawFizzBottle(c, x, y, big * 0.95, tilt, !shake);
  });
  /* splashes on the road */
  if (into > 5)
    for (let i = 0; i < 22; i++) {
      const k = (t * 2 + rnd(i)) % 1,
        p = who[4];
      c.globalAlpha = (1 - k) * 0.8;
      c.beginPath();
      c.ellipse(p.x + (rnd(i + 5) - 0.5) * 300, p.y - 26 + rnd(i + 8) * 46, 3 + k * 11, 1 + k * 3, 0, 0, TAU);
      c.lineWidth = 1.6;
      c.strokeStyle = '#fff';
      c.stroke();
    }
  c.globalAlpha = 1;
};
export const drawTwoParty = (cv, t, name, look, beat, won, time) => {
  const q = cv.getBoundingClientRect(),
    { c, w, h } = fit(cv, 640 * Math.max(1, q.height / Math.max(320, q.width) / 1.25)),
    foot = cv.nextElementSibling ? cv.nextElementSibling.offsetHeight : 0,
    fl = h - Math.max(110, ((foot + 40) * h) / Math.max(1, q.height)),
    mid = w / 2,
    b = t / beat,
    hop = z => Math.abs(Math.sin(z * Math.PI)),
    GO = ['#2bff88', '#ffd23d', '#ffffff', '#ff5a3c', '#4fd6ff'],
    back = fl - 120,
    B0 = Math.ceil(CEREMONY / beat),
    show = b < B0,
    big = Math.min(1.3, Math.max(1.05, w / 480));
  const text = (s, x, y, z, f, max, line) => {
    c.textAlign = 'center';
    c.lineJoin = 'round';
    c.font = `800 ${z}px "Barlow Condensed","Arial Narrow",sans-serif`;
    const m = c.measureText(s).width;
    if (m > max) c.font = `800 ${(z * max) / m}px "Barlow Condensed","Arial Narrow",sans-serif`;
    if (line) {
      c.lineWidth = z * 0.16;
      c.strokeStyle = line;
      c.strokeText(s, x, y);
    }
    c.fillStyle = f;
    c.fillText(s, x, y);
  };
  const tag = (x, y, s) => {
    c.font = '800 16px "Barlow Condensed","Arial Narrow",sans-serif';
    const k = c.measureText(s).width + 14;
    box(c, x - k / 2, y, k, 21, '#150a1be0', 6);
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.fillText(s, x, y + 16);
  };
  /* sunrise over the circuit and a full grandstand */
  const g = c.createLinearGradient(0, 0, 0, back);
  [
    [0, '#16205a'],
    [0.5, '#8a4a86'],
    [0.82, '#ff9a5a'],
    [1, '#ffe09a'],
  ].forEach(([a, k]) => g.addColorStop(a, k));
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  disc(c, w * 0.2, back - 70, 60, '#fff0b830');
  disc(c, w * 0.2, back - 70, 36, '#fff3c4');
  if (!show) {
    /* fireworks that dance: a rocket climbs on every beat and bursts on the next one, swapping sides, with a big pair at the start of every bar */
    const n0 = Math.floor(b),
      place = n => {
        const side = n & 1 ? 1 : -1;
        return [mid + side * w * (0.12 + 0.32 * rnd(n)), by0 + (back - 110 - by0) * (0.12 + 0.6 * rnd(n + 40))];
      },
      by0 = h * 0.1 + 140;
    for (let j = 3; j >= 0; j--) {
      const n = n0 - j,
        k = (b - n) / 3.6;
      if (n <= B0 || k >= 1) continue;
      const [x, y] = place(n),
        large = n % 4 === 0;
      burst(c, x, y, k, large ? 120 : 78, n % 4, GO[n % 5], '#ffd23d', large ? 30 : 22, '');
      if (large) burst(c, 2 * mid - x, y, k, 120, (n + 2) % 4, GO[(n + 2) % 5], '#ffffff', 30, '');
      if (k < 0.1) disc(c, x, y, large ? 90 : 56, '#ffffff30');
    }
    {
      const [x, y] = place(n0 + 1),
        k = b % 1,
        yy = back - 60 + (y - back + 60) * k;
      for (let i = 0; i < 7; i++)
        disc(c, x + Math.sin(i * 2 + t * 30) * 1.5, yy + i * 9, 3 - i * 0.35, i ? '#ffd23d90' : '#fff');
    }
    /* fans of golden sparks behind the stand, swaying together in time */
    for (let f = 0; f < 5; f++) {
      const x = (w * (f + 0.5)) / 5,
        a = Math.sin((b * Math.PI) / 2 + f * (Math.floor(b / 8) & 1 ? 1.2 : 0)) * 0.55;
      for (let i = 0; i < 16; i++) {
        const k = (t * 1.5 + rnd(i + f * 20)) % 1,
          r = k * 170,
          z = a + (rnd(i + 60) - 0.5) * 0.22;
        c.globalAlpha = 1 - k;
        disc(
          c,
          x + Math.sin(z) * r,
          back - 78 - Math.cos(z) * r + 40 * k * k,
          3.2 - 1.6 * k,
          i % 3 ? GO[f] : '#fff6c9',
        );
      }
      c.globalAlpha = 1;
    }
  }
  box(c, 0, back - 84, w, 88, '#39436b');
  for (let row = 0; row < 4; row++)
    for (let i = 0; i * 17 < w + 17; i++) {
      const n = row * 97 + i,
        x = i * 17 + (row % 2) * 8,
        y = back - 68 + row * 19 - hop(b * 0.5 + rnd(n)) * 5;
      disc(c, x, y + 8, 7, GO[Math.floor(rnd(n) * 5)] + 'b0', 7);
      disc(c, x, y - 2, 4.4, ['#e8b48c', '#8a5a3c', '#c98f68', '#5c3a28'][n % 4]);
      if (rnd(n + 5) > 0.8 && Math.sin(t * 7 + n * 3) > 0.9) disc(c, x, y - 8, 10, '#fffffff0');
    }
  box(c, 0, back, w, h, '#4a4f5e');
  box(c, 0, back, w, 12, '#fff');
  for (let i = 0; i * 48 < w; i++) box(c, i * 48, back, 24, 12, '#d3202f');
  [
    [0, 1],
    [1, 0],
  ].forEach(([r, o]) => {
    for (let i = 0; i * 26 < w + 26; i++) if (i % 2 === o) box(c, i * 26, back + 24 + r * 13, 26, 13, '#ffffffb0');
  });
  /* the finishing arch with the team's time on it */
  const bw = Math.min(w - 36, 560),
    by = h * 0.1,
    shown = t > 1.2 || !won;
  [-1, 1].forEach(d => box(c, mid + d * (bw / 2 - 8) - 7, by + 60, 14, back - by - 50, '#24102f'));
  box(c, mid - bw / 2 - 4, by - 4, bw + 8, 100, '#ffd23d', 10);
  box(c, mid - bw / 2, by, bw, 92, '#0d1f18', 8);
  text(shown ? time : '2:00:00', mid, by + 71, 78, shown ? '#2bff88' : '#ff8a5a', bw - 40);
  text(
    show ? 'The two-hour barrier is broken!' : `Two-hour breaker, ${name}!`,
    mid,
    by + 126,
    30,
    '#fff',
    w - 30,
    '#24102f',
  );
  const cast = [
      [TWO_STARS[0].tag, TWO_MEN[0]],
      [TWO_STARS[1].tag, TWO_MEN[1]],
      [TWO_STARS[2].tag, TWO_MEN[2]],
      [TWO_PACERS[0].tag, TWO_CREW[0]],
      [TWO_PACERS[1].tag, TWO_CREW[1]],
    ],
    wide = Math.min(w * 0.4, 270);
  if (show) {
    /* dimmed lights with one spotlight. Kipchoge walks in with the cup, hands it over, and the player lifts it. */
    c.fillStyle = '#0a062080';
    c.fillRect(0, by + 140, w, h);
    poly(
      c,
      [
        [mid - 24, by + 100],
        [mid + 24, by + 100],
        [mid + 150, fl + 40],
        [mid - 150, fl + 40],
      ],
      '#fff6cf38',
    );
    disc(c, mid, fl + 32, 150, '#fff6cf40', 22);
    [
      [-1, 1],
      [1, 2],
      [-0.62, 3],
      [0.62, 4],
    ].forEach(([a, i]) => {
      const x = mid + a * wide * 1.02,
        y = back + (i > 2 ? 46 : 66),
        clap = t > 5.6;
      drawRunner(
        c,
        x,
        y - (clap ? hop(b + i * 0.3) * 8 : 0),
        big * 0.84,
        b * Math.PI,
        cast[i][1],
        clap ? 'win' : 'rest',
      );
      tag(x, y - 160 * big * 0.84, cast[i][0]);
    });
    box(c, mid - 74, fl - 12, 148, 46, '#ffd23d', 5);
    box(c, mid - 74, fl - 12, 148, 7, '#fff0a8', 3);
    text('1', mid, fl + 28, 40, '#24102f', 60);
    const walk = Math.min(1, Math.max(0, (t - 1.4) / 2.6)),
      kx = mid - w * 0.6 + (w * 0.6 - 74) * walk,
      gave = Math.min(1, Math.max(0, (t - 4.6) / 0.9));
    drawRunner(
      c,
      mid + 14,
      fl - 10 - (gave === 1 ? hop(b) * 9 : 0),
      big * 1.08,
      0,
      { ...look, fit: 1 },
      gave === 1 ? 'win' : 'rest',
    );
    drawRunner(c, kx, fl + 34, big, t * 6, cast[0][1], walk > 0 && walk < 1 ? 'run' : gave === 1 ? 'win' : 'rest');
    tag(kx, fl + 34 - 160 * big, cast[0][0]);
    const lift = gave === 1 ? hop(b) * 9 : 0,
      a = [kx + 26, fl - 40],
      z = [mid + 18, fl - 10 - 172 * big - lift];
    drawCup(c, a[0] + (z[0] - a[0]) * gave, a[1] + (z[1] - a[1]) * gave - Math.sin(gave * Math.PI) * 20, 1.25);
    if (t > 5.6)
      for (let i = 0; i < 5; i++) {
        const u = (t * 1.7 + i * 0.37) % 1;
        if (u < 0.14)
          disc(c, w * rnd(i + Math.floor(t * 1.7 + i * 0.37)), back - 30 + rnd(i + 8) * 40, 34, '#ffffff66');
      }
  } else {
    /* the pace car has its lights on, and the lasers dance on the road */
    const carX = mid + (w > 700 ? 250 : 40);
    drawPaceCar(c, carX, back + 26, time, 0);
    for (let i = 0; i < 7; i++) {
      const a = Math.sin((b * Math.PI) / 4 + i) * 0.9;
      limb(c, [mid, back + 30], [mid + Math.sin(a + i - 3) * w * 0.6, fl + 40], 2.4, '#2bff8866');
    }
    const { part, at: into } = twoDance(b - B0),
      dance = (x, y, s, i, lk) => {
        let up = 0,
          lean = 0,
          flip = 1,
          pose = 'win',
          ph = b * Math.PI;
        if (part === 0) {
          up = hop(b + (i % 2) * 0.5) * 15;
          lean = Math.sin(b * Math.PI + i) * 0.09;
        } else if (part === 1) {
          pose = 'run';
          ph = b * Math.PI + i;
          up = hop(b) * 5;
        } else if (part === 2) {
          x += Math.sin((b * Math.PI) / 2) * 20;
          lean = Math.sin((b * Math.PI) / 2) * 0.16;
          pose = Math.floor(b / 2) & 1 ? 'win' : 'rest';
          up = hop(b) * 7;
        } else if (part === 3) {
          up = b % 4 < 3 ? hop(b) * 6 : hop((b % 4) - 3) * 50;
          flip = i < 5 && Math.floor(b / 2 + i) & 1 ? -1 : 1;
        } else if (part === 4) {
          /* spray the fizz: everybody faces the middle, and shakes the bottle first */ flip =
            i === 1 || i === 3 ? -1 : 1;
          up = into < 3 ? Math.abs(Math.sin(t * 26 + i)) * 5 : hop(b + i * 0.3) * 9;
          lean = into < 3 ? Math.sin(t * 26 + i) * 0.05 : 0.07 * flip;
        } else if (part === 5) {
          /* spins */ const z = (b / 2 + i * 0.1) * TAU;
          flip = Math.cos(z);
          flip = Math.abs(flip) < 0.2 ? 0.2 * (flip < 0 ? -1 : 1) : flip;
          up = hop(b) * 8;
        } else {
          /* a wave that runs along the line */ const z = Math.max(0, Math.sin((b / 2 - i * 0.16) * Math.PI));
          up = z * 38;
          pose = z > 0.15 ? 'win' : 'rest';
          lean = Math.sin(b * Math.PI) * 0.05;
        }
        disc(c, x, y + 2, 26 * s * (1 - up / 110), '#00000040', 6 * s);
        c.save();
        c.translate(x, y - up);
        c.rotate(lean);
        c.scale(flip, 1);
        drawRunner(c, 0, 0, s, ph, lk, pose);
        c.restore();
        return y - up;
      };
    /* one of the dances is the triangle from the race, with the player at its point */
    const homes = [
        [-0.5, -50],
        [0.5, -50],
        [-1, 4],
        [1, 4],
        [0, -72],
      ],
      tri = [
        [-0.1, -46],
        [-0.1, 14],
        [-0.9, -62],
        [-0.9, 24],
        [-0.9, -18],
      ],
      k = part === 1 ? Math.min(1, into, 8 - into) : 0,
      spot = (h0, t0) => [mid + (h0[0] + (t0[0] - h0[0]) * k) * wide, fl + h0[1] + (t0[1] - h0[1]) * k],
      list = cast.map(([n, lk], i) => {
        const [x, y] = spot(homes[i], tri[i]);
        return [y, () => tag(x, dance(x, y, big * 0.96, i, lk) - 152 * big * 0.96, n)];
      });
    const [mx, my] = spot([0, 22], [0.72, -14]);
    list.push([
      my,
      () => {
        const y = dance(mx, my, big * 1.16, 5, { ...look, fit: 1 });
        if (part !== 1 && part !== 4) drawCup(c, mx + 4, y - 172 * big * 1.08, 1.1);
      },
    ]);
    list.sort((a, z) => a[0] - z[0]).forEach(x => x[1]());
    if (part === 4)
      drawFizz(
        c,
        t,
        beat,
        into,
        big,
        [0, 1, 2, 3, 5].map(i => {
          const [x, y] = i === 5 ? spot([0, 22], [0, 0]) : spot(homes[i], tri[i]);
          return { x, y, s: i === 5 ? big * 1.16 : big * 0.96, way: i === 5 ? 0 : x < mid ? 1 : -1, i };
        }),
        text,
      );
    if (won) drawTwoBadge(c, mid + Math.min(wide * 0.5, 120), fl - 4, 30, calm ? 1 : Math.cos(t * 1.6));
  }
  if (t > 5.4)
    for (let i = 0; i < 100; i++) {
      const y = (rnd(i) * h + t * (50 + rnd(i + 3) * 60)) % h;
      c.save();
      c.translate(rnd(i + 20) * w + Math.sin(t + i) * 14, y);
      c.rotate(t * 3 + i);
      box(c, -4, -2, 8, 4, GO[i % 5]);
      c.restore();
    }
};

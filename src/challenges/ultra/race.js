/* THE ULTRA MARATHON: 100 km from Tokyo to Mount Fuji with Jake Barraclough, who is known online as Ran to Japan. How the run works (makeUltra), the scenery, the medal, the samurai outfit and the party.
   The buttons and the pages are in page.js, and the settings are in settings.js (ULTRA). The route and the party are made up for the game. */
import {
  PRIZE_CAPES,
  PRIZE_GLASSES,
  PRIZE_HATS,
  PRIZE_TRIMS,
  PRIZE_VESTS,
  TAU,
  along,
  box,
  burst,
  calm,
  cloud,
  curve,
  disc,
  drawRunner,
  fit,
  limb,
  poly,
  rnd,
} from '../../drawing/art.js';
import { MAJOR, PARKSONGS } from '../../sound/tunes.js';

PARKSONGS.ultra = {
  key: 62,
  steps: 184,
  lead: 'pluck',
  chordal: 'pluck',
  scale: MAJOR,
  chords: '16416451',
  kick: 'x.....x.x.....x.',
  snare: '....x.......x..x',
  hat: 'x...x.x.x...x.x.',
  low: '1.....5.1...5.8.',
  comp: '..x...x...x...x.',
  tune: [
    '1.2.3.5.6--5.3..',
    '6.5.6.a.5---3...',
    '6.a.b.a.6.5.3.5.',
    '3.2.1.2.3---....',
    '5.6.a.c.b.a.6.5.',
    '6--a--c.b.a.6...',
    '5.6.5.3.2.3.5.2.',
    '1---..5.6.a-....',
  ],
};
PARKSONGS.ultraparty = {
  key: 65,
  steps: 236,
  lead: 'flute',
  chordal: 'pluck',
  scale: MAJOR,
  chords: '16451645',
  kick: 'x..x..x.x..x..x.',
  snare: '....x.......x.xx',
  hat: 'x.x.x.x.x.x.x.x.',
  low: '1..1..5.1..5..8.',
  comp: '..x..x....x..x..',
  tune: [
    '5.6.a.6.5.3.5.6.',
    'a.a.c.a.6---5.6.',
    'a.c.d.c.a.6.a.c.',
    'b-..b.c.b.a.6.5.',
    'c.c.e.c.a.c.a.6.',
    '6.6.a.6.5.3.5...',
    'd.d.c.a.6.a.c.d.',
    'a.a.a.6.a---....',
  ],
};

/* ---------- how the run works ----------
   One pace marker, and four things to look after. energy, water and salt run down from 1 to 0, and loo fills up from 0 to 1. */
export const makeUltra = () => {
  const T = ULTRA,
    [lo, hi] = T.zone,
    cap = x => Math.min(1, Math.max(0, x));
  const e = {
    t: 0,
    km: 0,
    push: T.start,
    x: T.start,
    feel: 0,
    v: 1,
    strain: 0,
    energy: 1,
    water: 1,
    salt: 1,
    loo: 0.1,
    flat: 0,
    stop: 0,
    urgent: false,
    walk: 0,
    ache: 0,
    dish: 0,
    time: 0,
    marks: 0,
    count: { water: 0, food: 0, salt: 0, loo: 0 },
    news: [],
    end: '',
  };
  e.press = way => {
    if (e.end || e.stop > 0) return false;
    e.push = Math.min(100, Math.max(0, e.push + way * T.press));
    return true;
  };
  e.food = () => T.foods[e.dish % T.foods.length];
  /* each of these gives back a word for what happened. Too much of a good thing causes trouble. */
  e.care = what => {
    if (e.end || e.stop > 0) return '';
    if (what === 'water') {
      const over = e.water + T.drink.water > 1.12;
      e.water = cap(e.water + T.drink.water);
      e.salt = cap(e.salt - (over ? 0.12 : 0.03));
      e.loo = cap(e.loo + (over ? 0.2 : T.drink.loo));
      e.count.water++;
      return over ? 'slosh' : 'water';
    }
    if (what === 'food') {
      const f = e.food(),
        over = e.energy > T.full;
      e.energy = cap(e.energy + f.energy);
      e.water = cap(e.water + (f.water || 0));
      e.salt = cap(e.salt + (f.salt || 0));
      e.dish++;
      e.count.food++;
      e.ate = f;
      if (over) {
        e.ache = T.ache;
        return 'ache';
      }
      return 'food';
    }
    if (what === 'salt') {
      const over = e.salt + T.tablet > 1.12;
      e.salt = cap(e.salt + T.tablet);
      if (over) e.water = cap(e.water - 0.2);
      e.count.salt++;
      return over ? 'salty' : 'salt';
    }
    if (e.loo < T.need) return 'noneed';
    e.stop = T.stops[0];
    e.urgent = false;
    e.count.loo++;
    return 'loo';
  };
  e.step = dt => {
    if (e.end) return;
    e.t += dt;
    if (e.stop > 0) {
      e.stop -= dt;
      e.v = 0;
      e.loo = Math.max(0, e.loo - dt * 0.9);
      e.strain = Math.max(0, e.strain - dt * 0.15);
      if (e.stop <= 0) {
        e.stop = 0;
        e.loo = 0;
        e.push = e.x = T.start;
        e.news.push('back');
      }
      return;
    }
    e.push = Math.max(0, e.push - T.tire * dt);
    e.feel = T.hills.reduce(
      (s, m) => s + m[2] * Math.max(0, Math.min(1, (e.km - m[0]) / 1.2, (m[1] + 1.2 - e.km) / 1.2)),
      0,
    );
    e.x += (Math.min(100, Math.max(0, e.push + e.feel)) - e.x) * Math.min(1, dt * 6);
    const hard = e.x > hi,
      easy = e.x < lo,
      sun = e.km > T.sun[0] && e.km < T.sun[1];
    if (e.t > T.easy) {
      e.time += dt;
      if (!hard && !easy) e.marks += dt;
    }
    e.strain = cap(e.strain + dt * (hard ? 0.1 + (e.x - hi) / 85 : easy ? -0.14 : -0.06));
    if (e.strain >= 1 && !e.walk) {
      e.walk = T.walk;
      e.news.push('walk');
    }
    if (e.walk > 0) {
      e.walk = Math.max(0, e.walk - dt);
      if (!e.walk) e.strain = 0.3;
    }
    e.energy = cap(e.energy - (dt / T.last.energy) * (hard ? 1.8 : 1));
    e.water = cap(e.water - (dt / T.last.water) * (hard ? 1.4 : 1) * (sun ? 1.4 : 1));
    e.salt = cap(e.salt - (dt / T.last.salt) * (sun ? 1.3 : 1));
    e.loo = cap(e.loo + dt / T.last.loo);
    e.ache = Math.max(0, e.ache - dt);
    const empty = !e.energy || !e.water || !e.salt;
    e.flat = empty ? cap(e.flat + dt / T.flat) : Math.max(0, e.flat - dt / 3);
    if (e.flat >= 1) {
      e.end = 'flat';
      e.why = !e.energy ? 'energy' : !e.water ? 'water' : 'salt';
      return;
    }
    if (e.loo >= 1) {
      e.stop = T.stops[1];
      e.urgent = true;
      e.count.loo++;
      e.news.push('urgent');
    }
    e.v =
      (hard ? 1.1 : easy ? 0.62 + (0.38 * e.x) / lo : 1) *
      (e.walk ? 0.45 : 1) *
      (e.ache ? 0.75 : 1) *
      (empty ? 0.6 : 1);
    e.km += (dt * e.v * T.km) / T.secs;
    if (e.km >= T.km) {
      e.km = T.km;
      e.end = 'done';
    }
  };
  e.where = () => (e.x < lo ? 'low' : e.x > hi ? 'high' : 'in');
  e.score = () => (e.time ? e.marks / e.time : 1);
  e.clock = () => Math.round(e.t * T.clock);
  /* the thing that most needs doing, or nothing */
  e.wants = () => {
    const low = [
      ['water', e.water],
      ['food', e.energy],
      ['salt', e.salt],
      ['loo', 1 - e.loo],
    ].sort((a, b) => a[1] - b[1])[0];
    return low[1] < T.low ? low[0] : '';
  };
  return e;
};

/* ---------- the way from Tokyo to Mount Fuji ---------- */
export const UL_PX = (190 * ULTRA.secs) / ULTRA.km,
  UL_X = w => Math.min(w * 0.42, 420);
/* where the runners are: [from km, name] */
export const UL_PLACES = [
  [0, 'Tokyo'],
  [16, 'Riverside'],
  [36, 'Rice fields'],
  [55, 'Tea hills'],
  [64, 'Cedar forest'],
  [73, 'Shrine gates'],
  [86, 'Mount Fuji'],
];
/* what is said on the way: [km, words] */
export const UL_MARKS = [
  [1.5, 'Sunrise in Tokyo. The city is just waking up.'],
  [9, 'Through the bright shopping streets, where everybody waves.'],
  [21, 'Out along the river. Mount Fuji is a tiny triangle on the horizon.'],
  [38, 'Rice fields! The sun is high now, so you need more to drink.'],
  [50, 'Halfway! That is further than a marathon already.'],
  [57, 'Up into the tea hills.'],
  [66, 'A cool, quiet cedar forest.'],
  [74, 'Under the red shrine gates. Only a quarter of the way to go.'],
  [87, 'There is the lake, and Mount Fuji is right in front of you!'],
  [95, 'Five kilometres to go. You can hear the drums!'],
];
const ulMix = (a, b, k) =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
const ulBlend = (list, k) => {
  let i = 0;
  while (i < list.length - 2 && k > list[i + 1][0]) i++;
  const [a, x] = list[i],
    [b, y] = list[i + 1];
  return ulMix(x, y, Math.max(0, Math.min(1, (k - a) / (b - a))));
};
/* Mount Fuji, with snow on the top. s is its height. */
const drawFuji = (c, x, y, s, body = '#6b7fb5', snow = '#ffffff') => {
  const edge = d => {
    c.moveTo(x - d * s * 2.1, y);
    c.bezierCurveTo(x - d * s * 0.95, y - s * 0.22, x - d * s * 0.5, y - s * 0.7, x - d * s * 0.2, y - s);
  };
  c.beginPath();
  edge(1);
  c.lineTo(x - s * 0.07, y - s * 0.965);
  c.lineTo(x + s * 0.06, y - s * 0.985);
  c.lineTo(x + s * 0.2, y - s);
  c.bezierCurveTo(x + s * 0.5, y - s * 0.7, x + s * 0.95, y - s * 0.22, x + s * 2.1, y);
  c.closePath();
  c.fillStyle = body;
  c.fill();
  c.save();
  c.clip();
  poly(
    c,
    [
      [x - s, y - s * 1.05],
      [x + s, y - s * 1.05],
      [x + s * 0.52, y - s * 0.6],
      [x + s * 0.4, y - s * 0.7],
      [x + s * 0.3, y - s * 0.52],
      [x + s * 0.18, y - s * 0.68],
      [x + s * 0.05, y - s * 0.5],
      [x - s * 0.08, y - s * 0.68],
      [x - s * 0.2, y - s * 0.53],
      [x - s * 0.32, y - s * 0.7],
      [x - s * 0.52, y - s * 0.6],
    ],
    snow,
  );
  c.restore();
};
const drawTorii = (c, x, y, s, f = '#d8412a') => {
  [-1, 1].forEach(d => {
    limb(c, [x + d * 34 * s, y], [x + d * 30 * s, y - 92 * s], 8 * s, f);
    box(c, x + d * 34 * s - 6 * s, y - 8 * s, 12 * s, 8 * s, '#24102f');
  });
  box(c, x - 40 * s, y - 74 * s, 80 * s, 6 * s, f);
  box(c, x - 4 * s, y - 92 * s, 8 * s, 20 * s, f);
  c.beginPath();
  c.moveTo(x - 54 * s, y - 104 * s);
  c.quadraticCurveTo(x, y - 94 * s, x + 54 * s, y - 104 * s);
  c.lineTo(x + 49 * s, y - 91 * s);
  c.quadraticCurveTo(x, y - 85 * s, x - 49 * s, y - 91 * s);
  c.closePath();
  c.fillStyle = f;
  c.fill();
  c.beginPath();
  c.moveTo(x - 55 * s, y - 106 * s);
  c.quadraticCurveTo(x, y - 96 * s, x + 55 * s, y - 106 * s);
  c.lineWidth = 4 * s;
  c.strokeStyle = '#24102f';
  c.stroke();
};
const drawPagodaJ = (c, x, y, s) => {
  for (let i = 0; i < 5; i++) {
    const yy = y - 30 * i * s,
      k = (46 - i * 5) * s;
    box(c, x - k * 0.6, yy - 26 * s, k * 1.2, 26 * s, '#c8442c');
    box(c, x - k * 0.15, yy - 20 * s, k * 0.3, 20 * s, '#f7ead0');
    c.beginPath();
    c.moveTo(x - k * 1.25, yy - 24 * s);
    c.quadraticCurveTo(x - k * 0.6, yy - 30 * s, x - k * 0.5, yy - 38 * s);
    c.lineTo(x + k * 0.5, yy - 38 * s);
    c.quadraticCurveTo(x + k * 0.6, yy - 30 * s, x + k * 1.25, yy - 24 * s);
    c.closePath();
    c.fillStyle = '#3a3f52';
    c.fill();
  }
  limb(c, [x, y - 156 * s], [x, y - 192 * s], 3 * s, '#d9a62f');
};
const drawBlossom = (c, x, y, s, f = '#f7b6d0', d = '#e88fb4') => {
  limb(c, [x, y], [x + 3 * s, y - 40 * s], 7 * s, '#5b3a34');
  limb(c, [x + 2 * s, y - 28 * s], [x - 16 * s, y - 50 * s], 4 * s, '#5b3a34');
  [
    [0, -62, 24],
    [-20, -52, 17],
    [20, -54, 18],
    [-8, -76, 15],
    [12, -74, 15],
  ].forEach(([a, b, r], i) => disc(c, x + a * s, y + b * s, r * s, i % 2 ? f : d));
};
const drawCedar = (c, x, y, s) => {
  box(c, x - 4 * s, y - 24 * s, 8 * s, 24 * s, '#5b3a2c');
  [0, 1, 2, 3].forEach(i =>
    poly(
      c,
      [
        [x - (30 - i * 6) * s, y - (18 + i * 26) * s],
        [x + (30 - i * 6) * s, y - (18 + i * 26) * s],
        [x, y - (62 + i * 26) * s],
      ],
      i % 2 ? '#2f6b46' : '#27583b',
    ),
  );
};
const drawLantern = (c, x, y, s, f = '#e2412c', lit = 0) => {
  if (lit) disc(c, x, y, 24 * s, `rgba(255,190,90,${0.25 * lit})`);
  disc(c, x, y, 11 * s, lit ? ulMix(f, '#ffb04a', 0.35 * lit) : f, 13 * s);
  box(c, x - 6 * s, y - 15 * s, 12 * s, 4 * s, '#24102f');
  box(c, x - 6 * s, y + 11 * s, 12 * s, 4 * s, '#24102f');
  [-5, 0, 5].forEach(q =>
    curve(c, [x - 10 * s, y + q * s], [x, y + (q + 2) * s], [x + 10 * s, y + q * s], 0.9 * s, '#24102f60'),
  );
};
/* the things to see, each at its own place on the way: [km, art] */
const UL_SIGHTS = [
  [
    2.6,
    (c, x) => {
      const f = '#f0522c';
      [
        [-1, 1],
        [1, 1],
      ].forEach(([d]) => {
        limb(c, [x + d * 44, 300], [x + d * 13, 170], 7, f);
        limb(c, [x + d * 13, 170], [x + d * 4, 90], 5, f);
      });
      [
        [284, 40],
        [256, 33],
        [228, 27],
        [200, 20],
      ].forEach(([y, k], i) => {
        limb(c, [x - k, y], [x + k, y], 4, i % 2 ? f : '#fff');
        limb(c, [x - k, y], [x + k * 0.8, y - 27], 2, '#ffb59a');
        limb(c, [x + k, y], [x - k * 0.8, y - 27], 2, '#ffb59a');
      });
      box(c, x - 19, 164, 38, 13, '#fff', 3);
      box(c, x - 9, 118, 18, 9, '#fff', 2);
      limb(c, [x, 90], [x, 46], 3.4, f);
      disc(c, x, 45, 3, '#fff');
    },
  ],
  [
    30,
    (c, x) => {
      c.lineWidth = 9;
      c.strokeStyle = '#d8412a';
      c.beginPath();
      c.moveTo(x - 130, 296);
      c.quadraticCurveTo(x, 206, x + 130, 296);
      c.stroke();
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(x - 130, 268);
      c.quadraticCurveTo(x, 178, x + 130, 268);
      c.stroke();
      for (let i = -5; i < 6; i++) {
        const k = i / 5.4,
          y = 251 + 45 * k * k;
        limb(c, [x + i * 24, y], [x + i * 24, y - 30], 5, '#d8412a');
        disc(c, x + i * 24, y - 32, 4, '#24102f');
      }
    },
  ],
  [
    45,
    (c, x, t) => {
      [-70, 60].forEach((d, i) => {
        const q = Math.sin(t * 2 + i) * 2;
        limb(c, [x + d, 304], [x + d, 236], 5, '#8a5a34');
        limb(c, [x + d - 30, 256 + q], [x + d + 30, 256 - q], 5, '#8a5a34');
        poly(
          c,
          [
            [x + d - 20, 250],
            [x + d + 20, 250],
            [x + d + 14, 288],
            [x + d - 14, 288],
          ],
          i ? '#3f74c9' : '#d8412a',
        );
        disc(c, x + d, 238, 10, '#f7e0b0');
        poly(
          c,
          [
            [x + d - 22, 234],
            [x + d + 22, 234],
            [x + d, 214],
          ],
          '#d9a62f',
        );
      });
    },
  ],
  [
    50,
    (c, x) => {
      box(c, x - 74, 222, 148, 38, '#24102f', 6);
      c.fillStyle = '#eaff3d';
      c.textAlign = 'center';
      c.font = '800 26px "Barlow Condensed","Arial Narrow",sans-serif';
      c.fillText('HALFWAY: 50 KM', x, 250);
      [-66, 66].forEach(k => limb(c, [x + k, 256], [x + k, 306], 6, '#5d5668'));
    },
  ],
  [90, (c, x) => drawPagodaJ(c, x, 300, 1)],
];
/* the scenery behind the runners. off: how far along, in drawing units. km sets the time of day, from sunrise to sunset. */
export const drawJapan = (c, w, off, t, km) => {
  const k = km / 100,
    X = UL_X(w),
    at = x => (off + x - X) / UL_PX,
    hor = 262,
    g = c.createLinearGradient(0, 0, 0, hor + 10),
    f = '800 17px "Barlow Condensed","Arial Narrow",sans-serif';
  g.addColorStop(
    0,
    ulBlend(
      [
        [0, '#5a5fb0'],
        [0.14, '#4aa3e6'],
        [0.7, '#3f98de'],
        [0.88, '#7a4f9c'],
        [1, '#3a2a72'],
      ],
      k,
    ),
  );
  g.addColorStop(
    1,
    ulBlend(
      [
        [0, '#ffc08a'],
        [0.14, '#d6f0fb'],
        [0.7, '#dff3f7'],
        [0.88, '#ffb070'],
        [1, '#ff8a5c'],
      ],
      k,
    ),
  );
  c.fillStyle = g;
  c.fillRect(0, 0, w, 420);
  {
    const sx = w * (0.2 + 0.6 * k),
      sy = 190 - Math.sin(k * Math.PI) * 135;
    disc(c, sx, sy, 46, '#fff3c040');
    disc(
      c,
      sx,
      sy,
      24,
      ulBlend(
        [
          [0, '#ff8a4a'],
          [0.16, '#fff3b0'],
          [0.75, '#fff3b0'],
          [1, '#ff5a3c'],
        ],
        k,
      ),
    );
  }
  along(w, off * 0.02 + t * 3, 330, 90, (x, i) => cloud(c, x, 50 + rnd(i) * 60, 0.6 + rnd(i + 9) * 0.5));
  /* the mountain gets bigger all the way */ drawFuji(
    c,
    w * 0.72 - k * w * 0.1,
    hor + 6,
    26 + 128 * k ** 1.5,
    ulBlend(
      [
        [0, '#8a86b8'],
        [0.3, '#7d9ccf'],
        [0.8, '#5f7cc0'],
        [1, '#574f98'],
      ],
      k,
    ),
    ulBlend(
      [
        [0, '#ffe6da'],
        [0.3, '#ffffff'],
        [0.85, '#ffffff'],
        [1, '#ffd3c4'],
      ],
      k,
    ),
  );
  c.beginPath();
  c.moveTo(0, 420);
  for (let x = 0; x <= w + 20; x += 20)
    c.lineTo(x, hor - 6 - 13 * Math.sin((x + off * 0.1) / 120) - 9 * Math.sin((x + off * 0.1) / 47));
  c.lineTo(w + 20, 420);
  c.closePath();
  c.fillStyle = ulBlend(
    [
      [0, '#7d8bb0'],
      [0.3, '#7fb08c'],
      [0.8, '#5f9a78'],
      [1, '#4f6a86'],
    ],
    k,
  );
  c.fill();
  /* the land, from city pavement to grass */ box(
    c,
    0,
    hor + 14,
    w,
    170,
    ulBlend(
      [
        [0, '#9aa3b4'],
        [0.16, '#a5b58e'],
        [0.24, '#7fbb68'],
        [0.55, '#79b85c'],
        [0.7, '#4f8f52'],
        [1, '#6d9a5c'],
      ],
      k,
    ),
  );
  /* the river, then the lake */ along(w, off * 0.8, 60, 60, (x, i) => {
    const p = km + ((x - X) / UL_PX) * 1.25;
    if ((p > 17 && p < 35) || p > 86) box(c, x - 1, hor + 14, 62, 24, p > 86 ? '#6a8fd0' : '#66b4d8');
  });
  along(w, off * 0.8 + t * 8, 74, 40, (x, i) => {
    const p = km + ((x - X) / UL_PX) * 1.25;
    if ((p > 18 && p < 34) || p > 87)
      limb(c, [x, hor + 20 + (i & 3) * 4], [x + 26, hor + 20 + (i & 3) * 4], 1.6, '#ffffff90');
  });
  /* what stands beside the way changes with the distance */
  along(w, off * 0.7, 74, 90, (x, i) => {
    const p = km + (x - X) / UL_PX / 0.7,
      r = rnd(i),
      y = 300;
    if (p < 15) {
      const hh = 70 + r * 100,
        ww = 58;
      box(c, x - ww / 2, y - hh, ww, hh, ['#c7cfdd', '#a8b4ca', '#dcd2cb', '#93a1ba'][i & 3]);
      for (let a = 0; a < 3; a++)
        for (let b = 12; b < hh - 34; b += 16)
          box(c, x - 22 + a * 16, y - hh + b, 10, 9, rnd(i * 9 + a * 5 + b) > 0.45 ? '#ffe9a0' : '#6b7a98');
      if (i & 1) {
        box(c, x + ww / 2 - 5, y - hh * 0.8, 14, 48, ['#e2412c', '#2f8dff', '#ff4fa0'][i % 3 < 0 ? 0 : i % 3], 3);
        for (let q = 0; q < 4; q++) box(c, x + ww / 2 - 1, y - hh * 0.8 + 6 + q * 10, 6, 5, '#fff', 1);
      }
      box(c, x - ww / 2, y - 24, ww, 24, '#3a4056');
      drawLantern(c, x - 12, y - 28, 0.5);
      drawLantern(c, x + 12, y - 28, 0.5);
    } else if (p < 35) {
      if (i & 1) drawBlossom(c, x, y + 2, 0.9 + r * 0.35);
      else if (r > 0.3) {
        box(c, x - 26, y - 32, 52, 34, '#f3ead8');
        box(c, x - 6, y - 22, 12, 24, '#8a5a34');
        c.beginPath();
        c.moveTo(x - 38, y - 30);
        c.quadraticCurveTo(x - 22, y - 38, x - 16, y - 54);
        c.lineTo(x + 16, y - 54);
        c.quadraticCurveTo(x + 22, y - 38, x + 38, y - 30);
        c.closePath();
        c.fillStyle = '#46506b';
        c.fill();
      }
    } else if (p < 55) {
      poly(
        c,
        [
          [x - 34, y - 14],
          [x + 30, y - 14],
          [x + 38, y + 4],
          [x - 42, y + 4],
        ],
        i & 1 ? '#8fd0c8' : '#a5d86a',
      );
      for (let q = 0; q < 6; q++)
        [0, 1].forEach(z =>
          limb(c, [x - 30 + q * 11 - z * 3, y - 6 + z * 8], [x - 30 + q * 11 + 1, y - 14 + z * 8], 2, '#3f9a3c'),
        );
    } else if (p < 64) {
      for (let q = 0; q < 3; q++)
        disc(c, x + (q - 1) * 6, y - 26 + q * 13, 44, ['#3f8a45', '#4f9f50', '#63b35c'][q], 11);
    } else if (p < 73) drawCedar(c, x, y + 4, 1 + r * 0.5);
    else if (p < 86) {
      if (i & 1) drawCedar(c, x, y + 2, 0.9 + r * 0.3);
      else {
        box(c, x - 6, y - 34, 12, 34, '#9b9ba8');
        box(c, x - 13, y - 48, 26, 15, '#b3b3c0');
        box(c, x - 6, y - 45, 12, 9, '#ffd98a');
        poly(
          c,
          [
            [x - 18, y - 48],
            [x + 18, y - 48],
            [x, y - 62],
          ],
          '#83838f',
        );
      }
    } else if (i % 3 === 0) drawBlossom(c, x, y + 4, 1 + r * 0.3, '#ff9a4a', '#e2503a');
  });
  UL_SIGHTS.forEach(([p, art]) => {
    const x = X + (p - km) * UL_PX;
    if (x > -260 && x < w + 260) art(c, x, t);
  });
  /* the road */ box(
    c,
    0,
    304,
    w,
    120,
    ulBlend(
      [
        [0, '#8b8f9e'],
        [0.33, '#9a9a9c'],
        [0.4, '#c9a877'],
        [0.72, '#a98a66'],
        [1, '#c2a27a'],
      ],
      k,
    ),
  );
  box(c, 0, 304, w, 5, '#ffffff50');
  along(w, off, 96, 60, (x, i) => {
    const p = at(x);
    if (p < 35) box(c, x, 398, 46, 5, '#ffffffb0');
    else disc(c, x + rnd(i) * 50, 398 + rnd(i + 5) * 14, 7, '#7a5a3c50', 2.6);
  });
  /* the red gates are close, so they pass behind the runners */ along(w, off, 150, 90, (x, i) => {
    const p = at(x);
    if (p > 73.5 && p < 85) drawTorii(c, x, 322, 1.55);
  });
  /* a sign every ten kilometres */ along(w, off, UL_PX * 10, 50, (x0, i) => {
    const x = x0 + X;
    if (i < 1 || i > 9 || i === 5) return;
    limb(c, [x, 318], [x, 262], 5, '#5d5668');
    box(c, x - 26, 240, 52, 28, '#12663f', 5);
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.font = f;
    c.fillText(i * 10 + ' km', x, 260);
  });
  {
    const x = X + (100 - km) * UL_PX;
    if (x < w + 200) {
      [-1, 1].forEach(d => {
        box(c, x + d * 86 - 6, 176, 12, 150, '#24102f');
        drawLantern(c, x + d * 66, 222, 1, '#e2412c', 1);
      });
      box(c, x - 104, 150, 208, 50, '#d8412a', 8);
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.font = '800 28px "Barlow Condensed","Arial Narrow",sans-serif';
      c.fillText('100 KM FINISH', x, 185);
    }
  }
  if ((km > 20 && km < 34) || km > 86)
    for (let i = 0; i < 16; i++) {
      const y = (rnd(i) * 300 + t * (26 + rnd(i + 3) * 30)) % 300,
        x = (((rnd(i + 20) * w - t * 60) % w) + w) % w;
      disc(c, x + Math.sin(t * 2 + i) * 9, y + 40, 3, km > 86 ? '#ff9a4a' : '#ffc9dd', 2);
    }
};
export const drawCabin = (c, x, y, urgent) => {
  box(c, x - 34, y - 128, 68, 128, '#2f7fd0', 5);
  box(c, x - 38, y - 138, 76, 14, '#1d5a9c', 5);
  box(c, x - 25, y - 114, 50, 108, '#5ba6ea', 4);
  box(c, x - 13, y - 104, 26, 9, '#1d5a9c', 2);
  disc(c, x + 17, y - 56, 4, '#fff');
  box(c, x - 18, y - 88, 36, 18, urgent ? '#d3202f' : '#12a150', 3);
  c.fillStyle = '#fff';
  c.textAlign = 'center';
  c.font = '800 15px "Barlow Condensed","Arial Narrow",sans-serif';
  c.fillText('IN USE', x, y - 74);
};
/* what Jake shouts, in a bubble above him */
export const drawShout = (c, x, y, words, age, w) => {
  const k = Math.min(1, age * 6),
    s = k * (1 + 0.04 * Math.sin(age * 16));
  c.save();
  c.font = '800 25px "Barlow Condensed","Arial Narrow",sans-serif';
  const lines = words,
    wide = Math.max(...lines.map(q => c.measureText(q).width)) + 30,
    cx = Math.min(w - wide / 2 - 8, Math.max(wide / 2 + 8, x + 10));
  c.translate(cx, y);
  c.scale(s, s);
  const h = lines.length * 26 + 16;
  poly(
    c,
    [
      [x - cx - 12, h - 4],
      [x - cx + 14, h - 4],
      [x - cx + 2, h + 18],
    ],
    '#eaff3d',
  );
  box(c, -wide / 2, 0, wide, h, '#24102f', 14);
  box(c, -wide / 2 + 4, 4, wide - 8, h - 8, '#eaff3d', 11);
  c.fillStyle = '#24102f';
  c.textAlign = 'center';
  lines.forEach((q, i) => c.fillText(q, 0, 30 + i * 26));
  c.restore();
};
/* the energy line: it beats while there is fuel, and goes flat when something has run out */
export const drawPulse = (c, x, y, w, t, flat) => {
  box(c, x, y, w, 40, '#150a1be0', 10);
  c.save();
  c.beginPath();
  c.rect(x + 6, y, w - 12, 40);
  c.clip();
  c.beginPath();
  for (let i = 0; i <= w - 12; i += 2) {
    const z = (((i / 44 - t * 1.6) % 1) + 1) % 1,
      up = z < 0.1 ? z * 10 : z < 0.2 ? 1 - (z - 0.1) * 18 : z < 0.3 ? -0.8 + (z - 0.2) * 8 : 0;
    c.lineTo(x + 6 + i, y + 21 - up * 13 * (1 - flat));
  }
  c.lineWidth = 2.6;
  c.strokeStyle = flat > 0.5 ? '#ff6b6b' : flat > 0.05 ? '#ffb52e' : '#5dff9b';
  c.stroke();
  c.restore();
};

/* ---------- the medal ---------- */
export const drawUltraBadge = (c, x, y, r, turn = 1, won = true) => {
  c.save();
  c.translate(x, y);
  c.scale(Math.max(0.08, Math.abs(turn)), 1);
  c.textAlign = 'center';
  const word = (s, yy, z, f) => {
    const set = q => (c.font = `800 ${q}px "Barlow Condensed","Arial Narrow",sans-serif`);
    set(z);
    const k = c.measureText(s).width;
    if (k > r * 1.14) set((z * r * 1.14) / k);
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
    drawFuji(c, 0, r * 0.2, r * 0.62, '#cfc4d4', '#eee8f1');
    word('100 km', r * 0.62, r * 0.38, '#5f4d69');
    return c.restore();
  }
  for (let i = 0; i < 20; i++) {
    const z = (i / 20) * TAU;
    disc(c, Math.cos(z) * r * 0.92, Math.sin(z) * r * 0.92, r * 0.13, '#d9a62f');
  }
  disc(c, 0, 0, r * 0.94, '#ffd75a');
  disc(c, 0, 0, r * 0.83, '#8a5a08');
  c.save();
  c.beginPath();
  c.arc(0, 0, r * 0.8, 0, TAU);
  c.clip();
  const g = c.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, '#fff0d8');
  g.addColorStop(0.6, '#ffc79a');
  c.fillStyle = g;
  c.fillRect(-r, -r, 2 * r, 2 * r);
  disc(c, r * 0.02, -r * 0.28, r * 0.34, '#e2321f');
  drawFuji(c, 0, r * 0.28, r * 0.6, '#31508f');
  box(c, -r, r * 0.26, 2 * r, r, '#13214a');
  c.restore();
  word('RAN TO JAPAN', r * 0.47, r * 0.23, '#ffd75a');
  word('100 km', r * 0.7, r * 0.24, '#fff');
  c.restore();
};
const ultraBadges = {};
export const ultraBadge = won => {
  if (!ultraBadges[won]) {
    const v = document.createElement('canvas');
    v.width = v.height = 240;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    drawUltraBadge(c, 120, 120, 112, 1, won);
    const u = v.toDataURL();
    if (!document.fonts.check('800 20px "Barlow Condensed"')) return `<img src="${u}" alt="">`;
    ultraBadges[won] = u;
  }
  return `<img src="${ultraBadges[won]}" alt="">`;
};

/* ---------- the samurai outfit ---------- */
/* a samurai sword in its scabbard, from the tip to the end of the handle */
const drawKatana = (c, tip, end) => {
  const at = k => [tip[0] + (end[0] - tip[0]) * k, tip[1] + (end[1] - tip[1]) * k],
    n = Math.hypot(end[0] - tip[0], end[1] - tip[1]),
    ux = (end[0] - tip[0]) / n,
    uy = (end[1] - tip[1]) / n,
    g = at(0.7),
    mid = at(0.35);
  c.lineCap = 'round';
  const bow = [mid[0] - uy * -3, mid[1] + ux * -3];
  curve(c, tip, bow, g, 5.4, '#0c0712');
  curve(c, tip, bow, g, 3.6, '#b3122f');
  limb(c, at(0.02), at(0.07), 4.6, '#ffcf4a');
  limb(c, at(0.72), at(1), 4.6, '#0c0712');
  for (let i = 0; i < 4; i++) disc(c, ...at(0.77 + i * 0.065), 1.3, '#f7f2e6');
  limb(c, [g[0] - uy * 5.4, g[1] + ux * 5.4], [g[0] + uy * 5.4, g[1] - ux * 5.4], 3, '#ffcf4a');
  disc(c, ...at(1), 2.4, '#ffcf4a');
};
Object.assign(PRIZE_VESTS, {
  samurai: (c, v) => {
    c.fillStyle = v.c;
    c.fillRect(-20, -46, 46, 54);
    for (let r = 0; r < 5; r++) {
      const y = -25 + r * 6.4;
      box(c, -20, y, 46, 5.2, r % 2 ? '#22305e' : '#1a2550');
      for (let i = 0; i < 9; i++) limb(c, [-15 + i * 4.2, y - 0.4], [-15 + i * 4.2, y + 4.6], 1.5, v.d);
      limb(c, [-20, y + 5.6], [26, y + 5.6], 0.9, v.e);
    }
    poly(
      c,
      [
        [-20, -46],
        [26, -46],
        [26, -28],
        [-20, -28],
      ],
      v.c,
    );
    limb(c, [-20, -27.6], [26, -27.6], 1.6, v.e);
    disc(c, 4.6, -31.8, 3.4, v.e);
    disc(c, 4.6, -31.8, 2.3, v.d);
    box(c, -20, -4, 46, 3.4, v.d);
  },
});
Object.assign(PRIZE_CAPES, {
  samurai: (c, a, b, n, ph) => {
    const j = Math.sin(ph * 2) * 1.2;
    drawKatana(c, [a + 12, b + 40 + j], [a - 25, b - 21 + j]);
    drawKatana(c, [a - 33, b + 37 - j], [a - 3, b - 27 - j]);
  },
});
Object.assign(PRIZE_TRIMS, {
  samurai: (c, q, at, w, line) => {
    for (let i = 0; i < 4; i++) {
      const k = 0.06 + i * 0.24;
      line(
        [
          [k + 0.17, -w],
          [k + 0.17, w],
        ],
        q.e,
        0.9,
      );
      [-0.6, 0, 0.6].forEach(o =>
        line(
          [
            [k, o * w],
            [k + 0.13, o * w],
          ],
          q.d,
          1.5,
        ),
      );
    }
    line(
      [
        [1, -w],
        [1, w],
      ],
      q.e,
      1.8,
    );
  },
});
Object.assign(PRIZE_HATS, {
  samurai: (c, dome) => {
    [
      [-12, -5, -25, 7],
      [-12, -2, -22, 12],
    ].forEach(([p, q, x, y], i) =>
      poly(
        c,
        [
          [p + 6, q - 6],
          [p, q - 5],
          [x, y],
          [x + 7, y + 3],
          [p + 7, q + 3],
        ],
        i ? '#22305e' : '#1a2550',
      ),
    );
    limb(c, [-24, 7], [-17, 10], 1.6, '#e2321f');
    dome(-20, -3);
    c.save();
    c.clip();
    [-9, -4, 1, 6].forEach(x => curve(c, [x, -22], [x + 1.4, -13], [x + 1, -2], 0.9, '#ffcf4a'));
    limb(c, [-14, -4.6], [13, -8], 3.6, '#e2321f');
    c.restore();
    disc(c, -1, -20, 2.2, '#ffcf4a');
    poly(
      c,
      [
        [7, -9.6],
        [18, -7.4],
        [18.6, -5],
        [8, -5.6],
      ],
      '#1a2550',
    );
    c.beginPath();
    c.moveTo(9, -10);
    c.quadraticCurveTo(1, -22, 5, -36);
    c.quadraticCurveTo(6.4, -22, 11.4, -17);
    c.quadraticCurveTo(17.6, -22, 21, -35);
    c.quadraticCurveTo(23, -20, 13, -9.6);
    c.closePath();
    c.fillStyle = '#ffcf4a';
    c.fill();
    disc(c, 11, -12, 2.6, '#e2321f');
  },
});
Object.assign(PRIZE_GLASSES, {
  samurai: c => {
    limb(c, [-5, -1.8], [3, -2], 1.8, '#ffcf4a');
    disc(c, 7.2, -0.8, 5.4, '#ffcf4a');
    disc(c, 7.2, -0.8, 4.3, '#e2321f');
    limb(c, [5, -2.2], [7.4, -3.2], 1.1, '#fff');
  },
});

/* ---------- the feast: sushi, noodles, fried chicken and cake. Each stands on y, about 40 across ---------- */
const UL_FEAST = {
    sushi: (c, x, y, s) => {
      box(c, x - 34 * s, y - 5 * s, 68 * s, 5 * s, '#3a2a24', 2 * s);
      [
        [-20, '#ff8a4c', '#ffd0b0'],
        [4, '#e8433a', '#ff9a90'],
      ].forEach(([d, f, l]) => {
        box(c, x + (d - 10) * s, y - 15 * s, 20 * s, 10 * s, '#fffdf5', 5 * s);
        c.beginPath();
        c.ellipse(x + d * s, y - 16 * s, 12.5 * s, 5.4 * s, 0, 0, TAU);
        c.fillStyle = f;
        c.fill();
        [-6, 0, 6].forEach(q =>
          limb(c, [x + (d + q - 1.5) * s, y - 19.4 * s], [x + (d + q + 1.5) * s, y - 13 * s], 1.3 * s, l),
        );
      });
      disc(c, x + 25 * s, y - 13 * s, 8.6 * s, '#1d2a24');
      disc(c, x + 25 * s, y - 13 * s, 6.6 * s, '#fffdf5');
      disc(c, x + 25 * s, y - 13 * s, 2.8 * s, '#5fbf4a');
      disc(c, x + 26.6 * s, y - 14 * s, 1.5 * s, '#ff8a4c');
    },
    noodles: (c, x, y, s, t = 0) => {
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.5 + i / 3) % 1;
        c.globalAlpha *= 1 - k;
        curve(
          c,
          [x + (i - 1) * 9 * s, y - (30 + k * 20) * s],
          [x + ((i - 1) * 9 + 6) * s, y - (36 + k * 20) * s],
          [x + (i - 1) * 9 * s, y - (43 + k * 20) * s],
          2 * s,
          '#ffffffc0',
        );
        c.globalAlpha = 1;
      }
      limb(c, [x + 6 * s, y - 24 * s], [x + 34 * s, y - 44 * s], 2.4 * s, '#8a3a22');
      limb(c, [x + 10 * s, y - 23 * s], [x + 38 * s, y - 40 * s], 2.4 * s, '#8a3a22');
      c.beginPath();
      c.moveTo(x - 27 * s, y - 24 * s);
      c.quadraticCurveTo(x - 23 * s, y - 2 * s, x - 11 * s, y - 2 * s);
      c.lineTo(x + 11 * s, y - 2 * s);
      c.quadraticCurveTo(x + 23 * s, y - 2 * s, x + 27 * s, y - 24 * s);
      c.closePath();
      c.fillStyle = '#c8281c';
      c.fill();
      box(c, x - 11 * s, y - 3 * s, 22 * s, 3 * s, '#8a1a12');
      limb(c, [x - 24 * s, y - 15 * s], [x + 24 * s, y - 15 * s], 2 * s, '#ffcf4a');
      disc(c, x, y - 24 * s, 27 * s, '#fff3dc', 7 * s);
      disc(c, x, y - 24 * s, 24 * s, '#d98a2e', 5.6 * s);
      for (let i = 0; i < 6; i++)
        curve(
          c,
          [x + (-19 + i * 4) * s, y - 23 * s],
          [x + (-14 + i * 4) * s, y - 29 * s],
          [x + (-7 + i * 4) * s, y - 23 * s],
          1.8 * s,
          '#ffe9a0',
        );
      disc(c, x + 13 * s, y - 25 * s, 6 * s, '#fffdf5', 4 * s);
      disc(c, x + 13 * s, y - 25 * s, 3 * s, '#ff9d2e', 2.2 * s);
      box(c, x - 20 * s, y - 36 * s, 9 * s, 12 * s, '#1d2a24', 1);
      disc(c, x + 1 * s, y - 25.5 * s, 2 * s, '#5fbf4a', 1.4 * s);
    },
    chicken: (c, x, y, s) => {
      disc(c, x, y - 3 * s, 32 * s, '#fffdf5', 5 * s);
      disc(c, x, y - 4 * s, 27 * s, '#dfe6ee', 3.6 * s);
      poly(
        c,
        [
          [x - 26 * s, y - 5 * s],
          [x - 32 * s, y - 14 * s],
          [x - 21 * s, y - 14 * s],
          [x - 15 * s, y - 5 * s],
        ],
        '#6fc24f',
      );
      [
        [-13, -10, 9],
        [4, -9, 10],
        [17, -10, 8],
        [-5, -20, 9],
        [10, -20, 9],
        [2, -29, 8],
      ].forEach(([a, b, q], i) => {
        disc(c, x + a * s, y + b * s, q * s, '#a85a16', q * 0.82 * s);
        disc(c, x + (a - 0.8) * s, y + (b - 1) * s, q * 0.86 * s, i % 2 ? '#d98328' : '#cf7620', q * 0.68 * s);
        for (let k = 0; k < 4; k++)
          disc(
            c,
            x + (a + (rnd(i * 5 + k) - 0.5) * q * 1.2) * s,
            y + (b + (rnd(i * 7 + k) - 0.5) * q) * s,
            1.3 * s,
            '#f4b45a',
          );
      });
      poly(
        c,
        [
          [x + 22 * s, y - 5 * s],
          [x + 33 * s, y - 6 * s],
          [x + 29 * s, y - 15 * s],
        ],
        '#ffe14a',
      );
    },
    cake: (c, x, y, s) => {
      disc(c, x, y - 2 * s, 30 * s, '#dfe6ee', 4 * s);
      box(c, x - 22 * s, y - 28 * s, 44 * s, 25 * s, '#fffaf0', 3 * s);
      [-22, -12].forEach(q => box(c, x - 22 * s, y + q * s, 44 * s, 5 * s, '#f3cf86'));
      [-15, -5, 5, 15].forEach(q => disc(c, x + q * s, y - 14.6 * s, 2.6 * s, '#e8434f'));
      disc(c, x, y - 28 * s, 22 * s, '#ffffff', 5 * s);
      [-14, 0, 14].forEach(q => {
        disc(c, x + q * s, y - 31 * s, 6 * s, '#fff', 4 * s);
        poly(
          c,
          [
            [x + (q - 5) * s, y - 36 * s],
            [x + (q + 5) * s, y - 36 * s],
            [x + q * s, y - 28 * s],
          ],
          '#e8323f',
        );
        disc(c, x + q * s, y - 37 * s, 5 * s, '#e8323f', 3.6 * s);
        poly(
          c,
          [
            [x + (q - 4) * s, y - 40 * s],
            [x + (q + 4) * s, y - 40 * s],
            [x + q * s, y - 37 * s],
          ],
          '#3f9a3c',
        );
      });
    },
  },
  UL_MENU = Object.values(UL_FEAST);
/* ---------- the party beside the lake ---------- */
const drawDrum = (c, x, y, s, hit) => {
  [-1, 1].forEach(d => limb(c, [x + d * 26 * s, y], [x + d * 16 * s, y - 34 * s], 6 * s, '#5b3a2c'));
  disc(c, x, y - 46 * s, 34 * s, '#8a2a1c');
  disc(c, x, y - 46 * s, (27 + hit * 2) * s, '#fff3d8');
  for (let i = 0; i < 14; i++) {
    const z = (i / 14) * TAU;
    disc(c, x + Math.cos(z) * 30 * s, y - 46 * s + Math.sin(z) * 30 * s, 2 * s, '#ffcf4a');
  }
  disc(c, x, y - 46 * s, 8 * s, '#e2321f');
};
export const drawUltraParty = (cv, t, name, look, beat, won) => {
  const q = cv.getBoundingClientRect(),
    { c, w, h } = fit(cv, 640 * Math.max(1, q.height / Math.max(320, q.width) / 1.25)),
    foot = cv.nextElementSibling ? cv.nextElementSibling.offsetHeight : 0,
    fl = h - Math.max(110, ((foot + 40) * h) / Math.max(1, q.height)) - 92,
    mid = w / 2,
    b = t / beat,
    hop = z => Math.abs(Math.sin(z * Math.PI)),
    GO = ['#e2321f', '#ffcf4a', '#ffffff', '#5fc8ff', '#ff9ac4'],
    back = fl - 130,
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
  const g = c.createLinearGradient(0, 0, 0, back);
  [
    [0, '#1c1650'],
    [0.45, '#6a3a86'],
    [0.78, '#f0704a'],
    [1, '#ffc06a'],
  ].forEach(([a, k]) => g.addColorStop(a, k));
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++)
    disc(
      c,
      rnd(i) * w,
      rnd(i + 99) * back * 0.5,
      1 + rnd(i + 7),
      `rgba(255,255,255,${0.35 + 0.35 * Math.sin(t * 2 + i)})`,
    );
  const by = h * 0.1,
    tall = Math.min(back - by - 190, w * 0.42, 250);
  disc(c, mid + Math.min(w * 0.27, 200), back - tall * 0.72, 40, '#ff6a3c');
  drawFuji(c, mid, back, tall, '#4a4a98', '#ffe3d8');
  for (let j = 0; j < 4; j++) {
    const u = t / 2.6 + j * 0.27,
      n = Math.floor(u),
      k = u % 1;
    if (k > 0.12)
      burst(
        c,
        w * (0.08 + 0.84 * rnd(n * 7 + j)),
        by + 150 + (back - by - 260) * rnd(n * 3 + j + 50),
        (k - 0.12) / 0.88,
        60 + 30 * rnd(n + j),
        (n + j) % 4,
        GO[(n + j) % 5],
        '#ffcf4a',
        22,
        '',
      );
  }
  /* the lake, with the light of the lanterns on it */ box(c, 0, back - 2, w, 60, '#5a4f9c');
  for (let i = 0; i < 34; i++) {
    const x = rnd(i) * w,
      y = back + 4 + rnd(i + 30) * 46;
    limb(c, [x + Math.sin(t + i) * 7, y], [x + 24 + Math.sin(t + i) * 7, y], 1.8, i % 3 ? '#ffb07a90' : '#ffffff80');
  }
  for (let i = 0; i < 6; i++) {
    const x = (((i * w) / 5 + t * 9) % (w + 60)) - 30,
      y = back + 16 + (i % 3) * 12;
    disc(c, x, y + 6, 14, '#ffb04a40', 4);
    box(c, x - 6, y - 10, 12, 13, '#ffd98a', 2);
  }
  box(c, 0, back + 48, w, h, '#7a5a48');
  box(c, 0, back + 48, w, 6, '#a07a60');
  drawTorii(c, mid, back + 62, Math.min(2.5, w / 200));
  [-1, 1].forEach(d => {
    drawBlossom(c, mid + d * w * 0.46, back + 66, 1.7);
  });
  const bw = Math.min(w - 36, 560);
  box(c, mid - bw / 2 - 4, by - 4, bw + 8, 100, '#ffcf4a', 10);
  box(c, mid - bw / 2, by, bw, 92, '#b3122f', 8);
  text(`Omedeto, ${name}!`, mid, by + 64, 58, '#fff', bw - 40, '#24102f');
  text('That means congratulations in Japanese', mid, by + 120, 23, '#fff', w - 30, '#24102f');
  {
    const n = Math.max(5, Math.round(w / 74)),
      y0 = by + 150;
    c.beginPath();
    c.moveTo(-10, y0 - 12);
    c.quadraticCurveTo(mid, y0 + 42, w + 10, y0 - 12);
    c.lineWidth = 2;
    c.strokeStyle = '#24102f';
    c.stroke();
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n;
      drawLantern(
        c,
        w * k,
        y0 + 4 + 108 * k * (1 - k) + Math.sin(t * 2 + i) * 1.5,
        1.05,
        i & 1 ? '#fff0d0' : '#e2412c',
        (i + Math.floor(b)) % 2 ? 0.5 : 1,
      );
    }
  }
  const part = Math.floor(b / 8) % 4,
    wide = Math.min(w * 0.38, 260),
    dance = (x, y, s, i, lk) => {
      let up = 0,
        lean = 0,
        flip = 1,
        pose = 'win',
        ph = b * Math.PI;
      const f = b + (i % 2) * 0.5;
      if (part === 0) {
        up = hop(f) * 14;
        lean = Math.sin(f * Math.PI) * 0.08;
      } else if (part === 1) {
        pose = 'run';
        ph = b * Math.PI + i;
        up = hop(b) * 5;
        flip = Math.floor(b / 4) & 1 ? -1 : 1;
      } else if (part === 2) {
        x += Math.sin((b * Math.PI) / 2) * 18;
        lean = Math.sin((b * Math.PI) / 2) * 0.15;
        pose = Math.floor(b / 2) & 1 ? 'win' : 'rest';
        up = hop(b) * 7;
      } else {
        up = b % 4 < 3 ? hop(b) * 6 : hop((b % 4) - 3) * 46;
        flip = Math.floor(b / 2 + i) & 1 ? -1 : 1;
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
  /* two drummers keep the beat */ [-1, 1].forEach(d => {
    const x = mid + d * wide * 1.02,
      y = back + 96,
      hit = 1 - ((b + (d > 0 ? 0.5 : 0)) % 1);
    c.save();
    c.translate(x + d * 34, y - 2);
    c.scale(-d, 1);
    drawRunner(c, 0, 0, big * 0.82, b * Math.PI, UL_DRUMMERS[d > 0 ? 1 : 0], hit > 0.5 ? 'win' : 'run');
    c.restore();
    drawDrum(c, x - d * 8, y + 14, big * 0.95, Math.max(0, hit - 0.6) * 6);
  });
  const jy = dance(mid - wide * 0.52, fl - 6, big * 1.08, 0, UL_JAKE);
  tag(mid - wide * 0.52, jy - 174 * big, 'Jake Barraclough');
  dance(mid + wide * 0.22, fl + 20, big * 1.2, 1, { ...look, fit: 1 });
  if (won) {
    const fall = Math.max(0, 1 - t / 0.9);
    drawUltraBadge(
      c,
      w > 760 ? mid + bw / 2 + 80 : mid,
      (w > 760 ? by + 46 : by + 232) - fall * fall * h,
      w > 760 ? 56 : 46,
      calm ? 1 : Math.cos(t * 1.6),
    );
  }
  /* the banquet table, with the food hopping to the music */
  {
    const top = fl + 44,
      n = Math.max(5, Math.round(w / 82));
    box(c, 0, top, w, 9, '#5b2a1c');
    box(c, 0, top + 9, w, 62, '#b3122f');
    for (let i = 0; i * 30 < w + 30; i++) disc(c, i * 30, top + 9, 15, '#ffcf4a', 9);
    box(c, 0, top, w, 6, '#8a4630');
    text('SCRAN TO JAPAN!', mid, top + 59, 40, '#ffffff', w - 40, '#24102f');
    for (let i = 0; i < n; i++) UL_MENU[i % 4](c, (w * (i + 0.5)) / n, top + 2 - hop(b + i * 0.25) * 6, 1, t + i);
  }
  /* every so often it is feast time: giant food bounces across the sky */
  if (part === 3) {
    const into = b % 8,
      k = Math.min(1, into * 2, (8 - into) * 2);
    UL_MENU.forEach((f, i) => {
      const x = w * (w > 760 ? [0.08, 0.22, 0.78, 0.92][i] : (i + 0.5) / 4),
        y = by + 150 + (back - by - 150) * 0.55 - hop(b * 0.5 + i * 0.25) * 40;
      c.save();
      c.translate(x, y);
      c.rotate(Math.sin((b * Math.PI) / 2 + i) * 0.16);
      c.scale(k, k);
      disc(c, 0, -20, 58, '#fff6cf50');
      f(c, 0, 6, Math.min(1.9, w / 230), t);
      c.restore();
    });
  }
  if (b % 16 > 11) drawShout(c, mid - wide * 0.52, jy - 262 * big, ULTRA.shout, ((b % 16) - 11) * beat, w);
  else if (b % 16 > 2 && b % 16 < 7)
    drawShout(c, mid - wide * 0.52, jy - 262 * big, ULTRA.scran, ((b % 16) - 2) * beat, w);
  for (let i = 0; i < 80; i++) {
    const y = (rnd(i) * h + t * (34 + rnd(i + 3) * 40)) % h;
    c.save();
    c.translate(rnd(i + 20) * w + Math.sin(t + i) * 18, y);
    c.rotate(t * 2 + i);
    disc(c, 0, 0, 4.4, i % 3 ? '#ffc9dd' : '#ff9ac4', 2.4);
    c.restore();
  }
};
export const UL_JAKE = { ...PACER_LOOKS.starbarraclough, flag: undefined },
  UL_DRUMMERS = [
    ['#e8b48c', '#c08f6c', '#1d1614', 'm', 'short'],
    ['#d9a47c', '#b07f5a', '#1d1614', 'f', 'bun'],
  ].map(([skin, skinD, hair, g, style], i) => ({
    vest: { id: 'udr' + i, c: '#22305e', d: '#ffffff', style: 'chevron' },
    shorts: { id: 'uds' + i, c: '#17131f', d: '#e2321f', style: 'side' },
    tier: 1,
    shoe: '#ffffff',
    fit: 0.8,
    g,
    age: 'adult',
    h: 'mid',
    shape: 'mid',
    beard: 'none',
    hips: 'slim',
    bust: 'small',
    style,
    hair,
    skin,
    skinD,
  }));

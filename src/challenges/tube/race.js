/* RACE THE TUBE: jump off a train at Mansion House, run 380 metres through the streets, and get back on the same train at Cannon Street before the doors shut. The race itself (makeTube), the stations, the street with the train running underneath, the ticket, the outfit and the party. The buttons and the pages are in page.js, and the settings are in settings.js (TUBE).
   It is based on a film that James Heptonstall and Noel Carroll made in July 2014. The stations here are simplified, the escalators and the people are made up, and nobody in it is connected with the game. */
import {
  PRIZE_HATS,
  PRIZE_TRIMS,
  PRIZE_VESTS,
  TAU,
  along,
  box,
  calm,
  cloud,
  curve,
  disc,
  drawRunner,
  fit,
  limb,
  poly,
  rnd,
  star,
  tint,
} from '../../drawing/art.js';
import { MAJOR, PARKSONGS } from '../../sound/tunes.js';
import { OLY_TEXT } from '../olympic/race.js';
import { CROSS_LOOKS } from '../cross/race.js';

/* ---------- the race ----------
   Tapping either Run button makes the speed. Everything in the way has one right answer: shout at people who can hear, dodge anything that cannot, tap the card at the ticket gates, and jump through the train door. */
export const tuWay = d => {
  let i = 0;
  while (TUBE.way[i + 1] && TUBE.way[i + 1][0] <= d) i++;
  return i;
};
/* how high the ground is at d. The stairs and the escalators are straight slopes. */
const tuHigh = d => {
  const i = tuWay(d),
    [a, , , h] = TUBE.way[i],
    n = TUBE.way[i + 1];
  return n ? h + (n[3] - h) * Math.max(0, Math.min(1, (d - a) / (n[0] - a))) : h;
};
const TU_SHOUT = {
    plat: ['selfie', 'phone'],
    up: ['stander'],
    hall: ['map', 'bags', 'guide'],
    street: ['selfie', 'map', 'guide', 'school', 'phone', 'bags'],
  },
  TU_DODGE = {
    plat: ['case'],
    hall: ['wet', 'phones', 'case'],
    street: ['phones', 'case', 'busker', 'bin', 'phones', 'dog'],
  };
export const makeTube = (dice = Math.random) => {
  const T = TUBE,
    e = {
      d: 330,
      v: 0,
      t: 0,
      cad: 0,
      flow: 0,
      best: 0,
      puff: 0,
      duck: 0,
      trip: 0,
      end: '',
      news: [],
      things: [],
      count: { shout: 0, dodge: 0, bumps: 0, card: 0, taps: 0, wrong: 0 },
    },
    taps = [];
  let deck = [],
    last = '';
  /* shouts and dodges come in a shuffled order, never more than two of a kind in a row */
  const pick = list => {
      let k;
      do k = list[Math.floor(dice() * list.length)];
      while (k === last && list.length > 1);
      return (last = k);
    },
    put = (x, need, kind) => e.things.push({ x, need, kind });
  let row = 0,
    was = '';
  const some = (x, zone) => {
    if (!deck.length) deck = ['shout', 'dodge', 'shout', 'dodge', 'shout', 'dodge'].sort(() => dice() - 0.5);
    let q = deck.pop();
    if (q === was && ++row > 1) {
      q = q === 'shout' ? 'dodge' : 'shout';
      row = 0;
    } else if (q !== was) row = 0;
    was = q;
    put(x, q, pick((q === 'shout' ? TU_SHOUT : TU_DODGE)[zone]));
  };
  put(600, 'shout', 'selfie');
  put(930, 'shout', 'stander');
  put(1130, 'shout', 'stander');
  put(1450, 'card', 'gate');
  some(1760, 'hall');
  for (let x = 2620, i = 0; x < 7250; i++) {
    some(x, 'street');
    x += (i > 8 ? 330 : 380) + dice() * 70;
  }
  some(7980, 'hall');
  put(8230, 'card', 'gate');
  some(9210, 'plat');
  some(9490, 'plat');
  put(T.door, 'jump', 'door');
  e.next = () => e.things.find(q => !q.done);
  e.tap = () => {
    if (e.end || e.t - (taps[taps.length - 1] ?? -9) < 0.035) return false;
    taps.push(e.t);
    if (taps.length > 14) taps.shift();
    e.count.taps++;
    return true;
  };
  const good = q => {
    q.done = 1;
    q.ok = true;
    q.at = e.t;
    e.flow = Math.min(T.flow[1], e.flow + T.flow[0]);
    e.run = (e.run || 0) + 1;
    e.best = Math.max(e.best, e.run);
  };
  /* what: 'shout' or 'dodge'. At a gate or at the train, either button does the right thing. */
  e.act = what => {
    if (e.end || e.trip > 0) return '';
    const n = e.next(),
      far = n ? n.x - e.d : 999;
    if (n && (n.need === 'card' || n.need === 'jump') && far < 360) {
      const [lo, hi] = T[n.need];
      if (far > hi) return 'early';
      if (far < lo) return '';
      good(n);
      if (n.need === 'card') {
        e.count.card++;
        return 'card';
      }
      e.end = 'done';
      e.leap = e.t;
      return 'jump';
    }
    if (what === 'shout') {
      if (e.puff > 0) return '';
      e.puff = T.puff;
      e.cry = e.t;
      if (!n || far > T.shout[1] || far < T.shout[0]) return 'nobody';
      if (n.need !== 'shout') {
        n.deaf = e.t;
        e.count.wrong++;
        return 'deaf';
      }
      good(n);
      e.count.shout++;
      return 'shout';
    }
    if (e.duck > -0.12) return '';
    e.duck = T.duck;
    return 'dodge';
  };
  const step = dt => {
    e.t += dt;
    e.puff = Math.max(0, e.puff - dt);
    e.duck = Math.max(-1, e.duck - dt);
    e.trip = Math.max(0, e.trip - dt);
    while (taps.length && e.t - taps[0] > 0.9) taps.shift();
    const c = (taps.length / Math.min(0.9, Math.max(0.3, e.t))) * 60;
    e.cad += (c - e.cad) * Math.min(1, dt * 7);
    const w = T.way[tuWay(e.d)],
      q = Math.min(1.03, e.cad / T.need);
    let v = (T.slow + (1 - T.slow) * q) * w[4] * (1 + e.flow);
    if (w[1] === 'wrong') v -= T.drag;
    if (e.trip > 0) v = Math.min(v, T.bump[0]) * (w[1] === 'wrong' ? 0 : 1);
    e.v += (v - e.v) * Math.min(1, dt * (e.trip > 0 ? 14 : 5));
    const from = w[0];
    e.d += e.v * T.speed * dt;
    if (w[1] === 'wrong' && e.d < from) e.d = from;
    const n = e.next();
    if (n) {
      const far = n.x - e.d;
      if (n.need === 'dodge' && far < 26 && e.duck > 0) {
        good(n);
        e.count.dodge++;
        e.news.push('dodged');
      } else if (far < (n.need === 'jump' ? -40 : n.need === 'card' ? -8 : 24)) {
        n.done = 1;
        n.ok = false;
        n.at = e.t;
        e.trip = T.bump[1];
        e.flow *= T.keep;
        e.run = 0;
        if (n.need === 'jump') {
          /* slid past the door: turn round and try again */ n.done = 0;
          e.d = n.x - 60;
          e.v = 0;
          e.news.push('past');
        } else {
          e.count.bumps++;
          e.news.push(n.kind === 'gate' ? 'gate' : 'bump');
        }
      }
    }
    for (const [i, name] of [
      [0, 'off'],
      [1, 'in'],
      [2, 'shut'],
    ])
      if (e.t >= T.train[i] && e.t - dt < T.train[i]) e.news.push(name);
    if (e.t >= T.train[2]) e.end = 'gone';
  };
  e.step = dt => {
    while (dt > 1e-6 && !e.end) {
      const k = Math.min(dt, 1 / 60);
      step(k);
      dt -= k;
    }
  };
  e.clock = () => Math.min(T.clock, ((e.leap ?? e.t) / T.train[2]) * T.clock);
  e.spare = () => T.clock - e.clock();
  return e;
};
/* how far along the train is, as the place of its marked door. It starts and stops gently. */
export const tuTrain = t => {
  const [a, b] = TUBE.train,
    k = Math.max(0, Math.min(1, (t - a) / (b - a))),
    q = 0.16,
    s = k < q ? (k * k) / (2 * q) : k > 1 - q ? 1 - q - (1 - k) ** 2 / (2 * q) : k - q / 2;
  return (
    300 + ((TUBE.door - 300) * s) / (1 - q) + (t > TUBE.train[2] + 0.35 ? 150 * (t - TUBE.train[2] - 0.35) ** 2 : 0)
  );
};

/* ---------- the drawing ---------- */
export const TU_FONT = '"Barlow Condensed","Arial Narrow",sans-serif',
  tuX = w => Math.min(w * 0.25, 300),
  TU_STREET = 330;
/* the picture follows the runner up and down. On the street the ground is higher on the screen, so that the tunnel shows underneath. */
const tuFloor = z => 356 - 92 * Math.min(1, z / TU_STREET);
/* people: every look is made from the number i */
const tuFolk = [];
export const tuPerson = i => {
  if (!tuFolk[i]) {
    const s = ['#e8b48c', '#f6d3b8', '#a8714a', '#55362a', '#c98f66'][i % 5],
      g = i % 2 ? 'f' : 'm',
      top = ['#e2412c', '#2f8dff', '#12924a', '#ff8a1f', '#8a5fd0', '#ff6fae', '#f4f0e6', '#23b5a8'][(i * 3) % 8];
    tuFolk[i] = {
      vest: {
        id: 'tuf' + i,
        c: top,
        d: ['#ffffff', '#ffd23d', '#17131f'][i % 3],
        style: ['band', 'chevron', 'side', 'plain'][i % 4],
        long: i % 3 === 0,
      },
      shorts: {
        id: 'tug' + i,
        c: ['#24304f', '#5b4a3c', '#3a3f4c'][i % 3],
        d: '#ffffff',
        style: 'plain',
        long: i % 2 === 0,
      },
      tier: 0,
      shoe: ['#ffffff', '#17131f', '#8a5a34'][i % 3],
      fit: 0.1,
      g,
      age: ['adult', 'adult', 'older', 'teen'][i % 4],
      h: ['mid', 'short', 'tall'][i % 3],
      shape: ['mid', 'strong', 'slim'][(i + 1) % 3],
      beard: g === 'm' && i % 4 === 2 ? 'short' : 'none',
      hips: 'mid',
      bust: 'small',
      style: g === 'f' ? ['long', 'bun', 'pony', 'curly'][i % 4] : ['short', 'fade', 'curly', 'bald'][(i >> 1) % 4],
      hair: ['#1d1614', '#94592b', '#d9a441', '#b5481d', '#6b6470'][(i * 2) % 5],
      skin: s,
      skinD: shadeOf(s),
      ...(i % 5 === 1
        ? { hat: { style: 'bucket', c: '#f1dfb8' } }
        : i % 5 === 3
          ? { hat: { style: 'cap', c: top } }
          : {}),
      ...(i % 4 === 1 ? { glasses: { style: 'round', c: '#17131f' } } : {}),
    };
  }
  return tuFolk[i];
};
const shadeOf = h =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(parseInt(h.slice(i, i + 2), 16) * 0.82)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
const tuKid = i => ({
  ...tuPerson(i),
  age: 'child',
  h: 'short',
  shape: 'slim',
  beard: 'none',
  hat: { style: 'cap', c: '#ffd21f' },
  glasses: null,
  vest: { id: 'tuk', c: '#d8ff2a', d: '#c9ced6', style: 'band' },
});
const drawCase = (c, x, y, s, f, t = 0) => {
  disc(c, x, y + 1, 20 * s, '#00000035', 4 * s);
  limb(c, [x + 8 * s, y - 42 * s], [x + 14 * s, y - 64 * s], 3 * s, '#5d5668');
  limb(c, [x + 10 * s, y - 65 * s], [x + 19 * s, y - 63 * s], 4 * s, '#24102f');
  box(c, x - 17 * s, y - 45 * s, 34 * s, 41 * s, f, 6 * s);
  [-9, 0, 9].forEach(k => limb(c, [x + k * s, y - 40 * s], [x + k * s, y - 10 * s], 2 * s, '#00000028'));
  box(c, x - 13 * s, y - 34 * s, 10 * s, 8 * s, '#ffffffb0', 2);
  [-11, 11].forEach(k => {
    disc(c, x + k * s, y - 2 * s, 4 * s, '#17131f');
    limb(
      c,
      [x + k * s, y - 2 * s],
      [x + k * s + Math.cos(t * 9) * 3 * s, y - 2 * s + Math.sin(t * 9) * 3 * s],
      1,
      '#fff',
    );
  });
};
const drawPhone = (c, x, y, a = 0) => {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  box(c, -5, -9, 10, 18, '#17131f', 2);
  box(c, -3.6, -7, 7.2, 14, '#8df3ff', 1);
  c.restore();
};
/* one group of people, or one thing, standing at (x, y). i chooses the faces. t: time */
export const TU_ART = {
  selfie: (c, x, y, s, t, i) => {
    drawRunner(c, x + 25, y - 3, s * 0.96, 0, tuPerson(i + 7), 'win');
    drawRunner(c, x, y + 3, s, 0, tuPerson(i), 'rest');
    const q = Math.sin(t * 2) * 4;
    limb(c, [x + 6, y - 72 * s], [x - 34, y - 122 * s + q], 4, '#3a3f4c');
    drawPhone(c, x - 36, y - 129 * s + q, -0.5);
    if ((t * 0.7) % 1 < 0.08) star(c, x - 36, y - 129 * s + q, 24, '#ffffffd0');
  },
  map: (c, x, y, s, t, i) => {
    drawRunner(c, x + 3, y, s, 0, tuPerson(i), 'rest');
    const q = Math.sin(t * 3) * 2,
      Y = y - 84 * s;
    [0, 1, 2, 3].forEach(k =>
      poly(
        c,
        [
          [x - 36 + k * 18, Y + (k % 2 ? 4 : 0) + q],
          [x - 18 + k * 18, Y + (k % 2 ? 0 : 4) + q],
          [x - 18 + k * 18, Y + 42 + (k % 2 ? 0 : 4)],
          [x - 36 + k * 18, Y + 42 + (k % 2 ? 4 : 0)],
        ],
        k % 2 ? '#dff0d2' : '#f4fbe9',
      ),
    );
    curve(c, [x - 32, Y + 12], [x - 6, Y + 36], [x + 32, Y + 10], 4, '#7cc3ee');
    limb(c, [x - 26, Y + 34], [x + 4, Y + 10], 2, '#e2412c');
    limb(c, [x + 4, Y + 10], [x + 30, Y + 32], 2, '#ff9d2e');
    disc(c, x + 4, Y + 11, 3.4, '#d3202f');
  },
  bags: (c, x, y, s, t, i) => {
    drawRunner(c, x, y, s, 0, tuPerson(i), 'rest');
    [
      [-21, '#ff6fae'],
      [-9, '#ffd23d'],
      [19, '#23b5a8'],
      [30, '#8a5fd0'],
    ].forEach(([d, f], k) => {
      const q = Math.sin(t * 3 + k) * 2;
      c.beginPath();
      c.arc(x + d + q * 0.4, y - 40, 6, Math.PI, TAU);
      c.lineWidth = 2;
      c.strokeStyle = '#24102f';
      c.stroke();
      poly(
        c,
        [
          [x + d - 11 + q, y - 40],
          [x + d + 11 + q, y - 40],
          [x + d + 9 + q, y - 12],
          [x + d - 9 + q, y - 12],
        ],
        f,
      );
    });
  },
  guide: (c, x, y, s, t, i) => {
    [44, 23].forEach((d, k) => drawRunner(c, x + d, y - 4 + k * 2, s * 0.95, 0, tuPerson(i + 3 + k * 4), 'rest'));
    drawRunner(c, x - 4, y + 3, s, 0, tuPerson(i), 'rest');
    const q = Math.sin(t * 4) * 4,
      X = x - 12 + q,
      Y = y - 172 * s;
    limb(c, [x + 4, y - 80 * s], [X, Y], 3.4, '#5b3d22');
    c.beginPath();
    c.arc(X, Y + 5, 25, Math.PI, TAU);
    c.closePath();
    c.fillStyle = '#e2412c';
    c.fill();
    poly(
      c,
      [
        [X - 8, Y + 5],
        [X + 8, Y + 5],
        [X, Y - 20],
      ],
      '#ffd23d',
    );
    disc(c, X, Y - 21, 3, '#24102f');
  },
  school: (c, x, y, s, t, i) => {
    [40, 20, 0].forEach((d, k) =>
      drawRunner(
        c,
        x + d - 4,
        y + (k - 1) * 3 - Math.abs(Math.sin(t * 5 + k)) * 3,
        s * 0.93,
        0,
        tuKid(i + k * 3),
        k === 1 ? 'win' : 'rest',
      ),
    );
    curve(c, [x - 6, y - 40], [x + 18, y - 32], [x + 42, y - 40], 2.4, '#e2412c');
  },
  phone: (c, x, y, s, t, i) => {
    drawRunner(c, x, y, s, t * 2, tuPerson(i), 'rest');
    limb(c, [x - 2, y - 72 * s], [x - 18, y - 77 * s], 5, tuPerson(i).skin);
    drawPhone(c, x - 21, y - 80 * s, -0.3);
    disc(c, x - 13, y - 92 * s, 13, '#8df3ff30');
  },
  stander: (c, x, y, s, t, i) => {
    drawCase(c, x + 29, y - 11, s * 0.8, ['#2f8dff', '#ff6fae', '#12924a'][i % 3]);
    drawRunner(c, x, y, s, 0, tuPerson(i), 'rest');
  },
  phones: (c, x, y, s, t, i) => {
    const b = Math.abs(Math.sin(t * 6)) * 5;
    c.save();
    c.translate(x, y);
    c.rotate(Math.sin(t * 6) * 0.07);
    const p = { ...tuPerson(i), hat: null, glasses: null, h: 'mid', age: 'adult' };
    drawRunner(c, 0, -b, s, t * 6, p, 'rest');
    const Y = -b - 122 * s;
    c.beginPath();
    c.arc(2, Y, 17, Math.PI * 1.05, Math.PI * 1.95);
    c.lineWidth = 5;
    c.strokeStyle = '#e2412c';
    c.stroke();
    disc(c, -1, Y + 4, 8, '#17131f', 10);
    disc(c, -1, Y + 4, 5, '#ff6a5c', 7);
    c.restore();
    [0, 1, 2].forEach(k => {
      const q = (t * 0.8 + k / 3) % 1;
      c.globalAlpha = 1 - q;
      OLY_TEXT(
        c,
        '\u266a',
        x + 20 + Math.sin(q * 6 + k) * 9 + k * 4,
        y - 128 * s - q * 34,
        24,
        '#ffd23d',
        99,
        '#24102f',
      );
      c.globalAlpha = 1;
    });
  },
  case: (c, x, y, s, t, i) => drawCase(c, x, y, s * 1.35, ['#ff6fae', '#2f8dff', '#ffb52e'][i % 3], t),
  wet: (c, x, y, s) => {
    disc(c, x, y + 2, 46, '#9fd8f0b0', 8);
    disc(c, x - 12, y + 1, 14, '#ffffff90', 2);
    poly(
      c,
      [
        [x - 10, y - 66],
        [x + 10, y - 66],
        [x + 24, y],
        [x + 14, y],
        [x, y - 52],
        [x - 14, y],
        [x - 24, y],
      ],
      '#d9a400',
    );
    poly(
      c,
      [
        [x - 11, y - 66],
        [x + 9, y - 66],
        [x + 17, y],
        [x - 22, y],
      ],
      '#ffd21f',
    );
    OLY_TEXT(c, 'WET', x - 2, y - 38, 17, '#24102f', 26);
    OLY_TEXT(c, 'FLOOR', x - 2, y - 22, 14, '#24102f', 30);
    limb(c, [x - 14, y - 10], [x + 9, y - 10], 3, '#24102f');
  },
  busker: (c, x, y, s, t, i) => {
    box(c, x - 46, y - 8, 42, 9, '#3a2118', 3);
    disc(c, x - 25, y - 8, 17, '#7a1424', 3);
    [0, 1, 2].forEach(k => disc(c, x - 33 + k * 8, y - 10, 2.4, '#ffd23d'));
    const b = Math.abs(Math.sin(t * 5)) * 3;
    drawRunner(c, x + 8, y - b, s, 0, tuPerson(i), 'rest');
    c.save();
    c.translate(x + 2, y - 60 * s - b);
    c.rotate(-0.35 + Math.sin(t * 10) * 0.04);
    disc(c, 8, 4, 16, '#c9782c', 14);
    disc(c, -8, 2, 11, '#c9782c', 10);
    disc(c, 4, 3, 5.4, '#3a2118');
    limb(c, [-12, 1], [-44, -4], 5, '#5b3d22');
    [-1.5, 1.5].forEach(k => limb(c, [12, 3 + k], [-43, -4 + k], 0.8, '#fff'));
    c.restore();
  },
  bin: (c, x, y, s) => {
    disc(c, x, y + 1, 22, '#00000035', 5);
    box(c, x - 18, y - 62, 36, 62, '#2c3a34', 5);
    box(c, x - 20, y - 68, 40, 12, '#17211d', 6);
    box(c, x - 11, y - 50, 22, 8, '#0b110e', 3);
    box(c, x - 18, y - 30, 36, 3, '#c9a24a');
    [
      [-6, -70],
      [4, -72],
      [10, -69],
    ].forEach(([a, b], k) => box(c, x + a, y + b - 5, 8, 11, ['#fff', '#e2412c', '#8a5a34'][k], 2));
  },
  dog: (c, x, y, s, t, i) => {
    drawRunner(c, x + 60, y - 16, s * 0.92, 0, tuPerson(i), 'rest');
    curve(c, [x + 54, y - 76], [x + 26, y - 20], [x + 14, y - 23], 2, '#e2412c');
    const f = '#b5622c';
    [-19, -13, 10, 16].forEach((k, j) =>
      limb(c, [x + k, y - 11], [x + k + Math.sin(t * 9 + j) * 2, y], 4.6, '#94501f'),
    );
    limb(c, [x - 18, y - 16], [x + 14, y - 16], 17, f);
    curve(c, [x + 20, y - 18], [x + 31, y - 24], [x + 32 + Math.sin(t * 16) * 4, y - 34], 4, f);
    disc(c, x - 27, y - 25, 9, f, 8);
    disc(c, x - 36, y - 22, 6, f, 4.4);
    disc(c, x - 41, y - 23, 2.2, '#17131f');
    disc(c, x - 23, y - 21, 4, '#7a3f18', 8);
    disc(c, x - 30, y - 27, 1.4, '#17131f');
  },
};
/* the sign over each one says what to do: yellow to shout, blue to dodge */
const drawTuSign = (c, x, y, need, t, k = 1) => {
  const s = (1 + 0.06 * Math.sin(t * 13)) * k,
    shout = need === 'shout';
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  if (shout) {
    poly(
      c,
      [
        [-10, 14],
        [10, 14],
        [-4, 30],
      ],
      '#24102f',
    );
    box(c, -40, -19, 80, 37, '#24102f', 11);
    poly(
      c,
      [
        [-7, 13],
        [6, 13],
        [-3, 24],
      ],
      '#ffd21f',
    );
    box(c, -37, -16, 74, 31, '#ffd21f', 9);
    OLY_TEXT(c, 'SHOUT', 0, 8, 25, '#24102f', 66);
  } else {
    poly(
      c,
      [
        [-47, 0],
        [-31, -19],
        [40, -19],
        [40, 19],
        [-31, 19],
      ],
      '#fff',
    );
    poly(
      c,
      [
        [-42, 0],
        [-29, -16],
        [37, -16],
        [37, 16],
        [-29, 16],
      ],
      '#1a6fd4',
    );
    OLY_TEXT(c, 'DODGE', 4, 9, 25, '#fff', 58);
  }
  c.restore();
};
const TU_CRY = ['EXCUSE ME!', 'COMING THROUGH!', 'MIND OUT, PLEASE!', 'SORRY! IN A HURRY!'],
  TU_REPLY = ['Oops!', 'Crikey!', 'Sorry!', 'Whoa!', 'Go on!', 'Run!', 'Blimey!', 'Wow!'];
const drawTuSay = (c, x, y, s, z, f = '#fff', max = 230) => {
  c.font = `800 ${z}px ${TU_FONT}`;
  const k = Math.min(max, c.measureText(s).width) + 22;
  box(c, x - k / 2 - 3, y - z - 3, k + 6, z + 20, '#24102f', 14);
  poly(
    c,
    [
      [x - 9, y + 10],
      [x + 9, y + 10],
      [x - 6, y + 27],
    ],
    '#24102f',
  );
  box(c, x - k / 2, y - z, k, z + 14, f, 12);
  poly(
    c,
    [
      [x - 5, y + 11],
      [x + 6, y + 11],
      [x - 4, y + 21],
    ],
    f,
  );
  OLY_TEXT(c, s, x, y + 5, z, '#24102f', max);
};

/* ---------- the train ----------
   x is the place of the marked door, and y the floor. open: how far open the doors are. s: its size */
const TU_CAR = 330;
const drawTubeTrain = (c, x, y, s, t, open, w, moving, party) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const lo = -x / s - 40,
    hi = (w - x) / s + 40;
  for (let n = -3; n <= 2; n++) {
    const X = n * TU_CAR - 95;
    if (X > hi || X + TU_CAR < lo) continue;
    const front = n === 2;
    box(c, X + 3, 0, TU_CAR - 6, 15, '#20242e');
    for (const k of [48, 92, 238, 282]) {
      disc(c, X + k, 13, 12, '#4a4f5c');
      disc(c, X + k, 13, 6, '#8d93a0');
      if (moving) limb(c, [X + k, 13], [X + k + Math.cos(t * 22) * 10, 13 + Math.sin(t * 22) * 10], 2, '#cdd2da');
    }
    c.beginPath();
    c.roundRect(X + 2, -147, TU_CAR - 4, 148, front ? [12, 46, 8, 6] : 9);
    c.fillStyle = '#f2f4f7';
    c.fill();
    box(c, X + 8, -147, TU_CAR - (front ? 40 : 16), 13, '#c9ced6', 5);
    box(c, X + 2, -19, TU_CAR - 4, 20, '#1b3f8f', 3);
    box(c, X + 2, -24, TU_CAR - 4, 4, '#ffffff');
    if (front) {
      poly(
        c,
        [
          [X + TU_CAR - 58, -112],
          [X + TU_CAR - 14, -112],
          [X + TU_CAR - 6, -64],
          [X + TU_CAR - 58, -64],
        ],
        '#17202f',
      );
      poly(
        c,
        [
          [X + TU_CAR - 40, -108],
          [X + TU_CAR - 24, -108],
          [X + TU_CAR - 34, -68],
          [X + TU_CAR - 50, -68],
        ],
        '#ffffff30',
      );
      box(c, X + TU_CAR - 20, -52, 16, 30, '#e2321f', 3);
      disc(c, X + TU_CAR - 9, -31, 5, '#fff8c8');
      if (moving)
        poly(
          c,
          [
            [X + TU_CAR - 6, -36],
            [X + TU_CAR + 210, -84],
            [X + TU_CAR + 210, 22],
            [X + TU_CAR - 6, -24],
          ],
          '#fff6b030',
        );
    }
    /* windows with people in them */ for (const [a, b] of [
      [10, 52],
      [134, 62],
      [front ? 999 : 268, 52],
    ]) {
      if (a > 900) continue;
      box(c, X + a, -113, b, 52, '#1c2433', 7);
      box(c, X + a + 3, -110, b - 6, 46, '#ffe9b0', 5);
      for (let j = 0; j < Math.floor(b / 24); j++) {
        const p = tuPerson(Math.abs(n * 7 + a + j) % 24),
          q = X + a + 14 + j * 24,
          hop = party ? Math.abs(Math.sin(t * 7 + j)) * 4 : 0;
        box(c, q - 9, -79 - hop, 18, 16 + hop, p.vest.c, 5);
        disc(c, q, -88 - hop, 7.6, p.skin);
        disc(c, q - 0.5, -92 - hop, 7.8, p.hair, 5);
        disc(c, q + 3, -88 - hop, 1, '#17131f');
      }
      poly(
        c,
        [
          [X + a + b - 18, -110],
          [X + a + b - 9, -110],
          [X + a + b - 24, -64],
          [X + a + b - 33, -64],
        ],
        '#ffffff38',
      );
    }
    /* two pairs of doors in each carriage. The second pair of the middle one is the marked one. */ for (const a of [
      65, 199,
    ]) {
      const mine = n === 0 && a === 65,
        q = X + a,
        k = open * 27;
      box(c, q, -122, 60, 122, mine ? '#ffd21f' : '#c21e1e', 4);
      box(c, q + 3, -119, 54, 119, '#ffe9b0');
      if (open > 0.1) {
        limb(c, [q + 30, -119], [q + 30, 0], 3, '#ffd23d');
        box(c, q + 3, -34, 54, 34, '#3a5fae');
        if (mine) drawTuFriend(c, q + 44, -2, t, 0.82);
      }
      c.save();
      c.beginPath();
      c.rect(q + 1, -121, 58, 121);
      c.clip();
      [
        [q + 3 - k, 1],
        [q + 30.5 + k, 0],
      ].forEach(([d]) => {
        box(c, d, -119, 27, 119, '#e2321f');
        box(c, d + 5, -107, 17, 45, '#1c2433', 4);
        box(c, d + 7, -105, 13, 41, '#ffe9b0', 3);
      });
      c.restore();
      if (mine) {
        if (open < 0.5) drawTuHead(c, q + 30, -84, t);
        star(c, q + 30, -134, 10, '#ffd21f');
      }
    }
  }
  c.restore();
};
/* the friend who stays on the train, filming it all on a phone */
const TU_PAL = {
  vest: { id: 'tupal', c: '#12924a', d: '#ffd23d', style: 'band' },
  shorts: { id: 'tupas', c: '#24304f', d: '#fff', style: 'side', long: true },
  tier: 1,
  shoe: '#ffffff',
  fit: 0.5,
  g: 'm',
  age: 'adult',
  h: 'mid',
  shape: 'mid',
  beard: 'none',
  hips: 'slim',
  bust: 'small',
  style: 'curly',
  hair: '#94592b',
  skin: '#e8b48c',
  skinD: '#c08f6c',
};
const drawTuFriend = (c, x, y, t, s) => {
    drawRunner(c, x, y, s, 0, TU_PAL, Math.sin(t * 3) > 0.2 ? 'win' : 'rest');
  },
  drawTuHead = (c, x, y, t) => {
    const q = Math.sin(t * 5) * 1.6;
    box(c, x - 11, y + 10, 22, 13, '#12924a', 5);
    disc(c, x, y + q, 9, '#e8b48c');
    disc(c, x - 0.5, y - 5 + q, 9.4, '#94592b', 6);
    [-3, 3].forEach(k => disc(c, x + k, y + q, 1.2, '#17131f'));
    c.beginPath();
    c.arc(x, y + 2.4 + q, 3.6, 0.2, Math.PI - 0.2);
    c.lineWidth = 1.4;
    c.strokeStyle = '#7a2a20';
    c.stroke();
    drawPhone(c, x + 12, y + 1, 0.2);
  };

/* ---------- the stations and the street ---------- */
const drawTuName = (c, x, y, s, z = 27) => {
  c.font = `800 ${z}px ${TU_FONT}`;
  const k = c.measureText(s).width + 34;
  box(c, x - k / 2 - 3, y - z * 0.82 - 9, k + 6, z + 20, '#ffffff', 4);
  box(c, x - k / 2, y - z * 0.82 - 6, k, z + 14, '#1b3f8f', 3);
  box(c, x - k / 2, y + z * 0.18 + 5, k, 4, '#ffd21f');
  OLY_TEXT(c, s, x, y + 1, z, '#fff', k - 12);
};
const TU_ADS = [
  ['CATS', 'WITH', 'HATS', '#8a5fd0', '#ffd23d'],
  ['EAT', 'MORE', 'PLUMS', '#6b2f7a', '#b6f07a'],
  ['VISIT', 'THE', 'MOON', '#17204a', '#8df3ff'],
  ['BIG', 'SHOE', 'SALE', '#e2412c', '#ffffff'],
  ['LEARN', 'TO', 'YODEL', '#12704a', '#ffe9a8'],
];
const drawTuAd = (c, x, y, i) => {
  const [a, b, d, f, g] = TU_ADS[((i % 5) + 5) % 5];
  box(c, x - 27, y - 78, 54, 78, '#5d5668', 2);
  box(c, x - 24, y - 75, 48, 72, f);
  [a, b, d].forEach((s, k) => OLY_TEXT(c, s, x, y - 53 + k * 21, 21, g, 42));
};
/* a rail with moving steps. dir: 1 goes up to the right, -1 is the wrong way escalator. a, z: where it starts and ends on the screen, with heights. */
const drawEscalator = (c, x0, y0, x1, y1, t, way) => {
  const n = Math.round((x1 - x0) / 26),
    sx = (x1 - x0) / n,
    sy = (y1 - y0) / n,
    off = way ? (((t * 2.2) % 1) + 1) % 1 : 0,
    dir = way;
  poly(
    c,
    [
      [x0 - 12, y0 + 4],
      [x1 + 12, y1 + 4],
      [x1 + 12, y1 + 46],
      [x0 - 12, y0 + 46],
    ],
    '#3a3f4c',
  );
  c.save();
  c.beginPath();
  c.rect(x0, Math.min(y0, y1) - 60, x1 - x0, Math.abs(y1 - y0) + 130);
  c.clip();
  for (let i = -1; i <= n; i++) {
    const k = i + (dir > 0 ? off : 1 - off),
      x = x0 + k * sx,
      y = y0 + k * sy;
    if (x > x1 + 10 || x < x0 - 40) continue;
    poly(
      c,
      [
        [x, y],
        [x + sx, y],
        [x + sx, y + sy + 14],
        [x, y + 24],
      ],
      '#8d93a0',
    );
    box(c, x, y - 1.5, sx, 4, '#d7dbe2');
    limb(c, [x + 1, y], [x + 1, y + Math.abs(sy)], 2.4, '#ffd21f');
  }
  c.restore();
};
const drawRail = (c, x0, y0, x1, y1, front) => {
  const h = front ? 34 : 62;
  if (!front)
    poly(
      c,
      [
        [x0, y0 - h],
        [x1, y1 - h],
        [x1, y1],
        [x0, y0],
      ],
      '#b9c4d655',
    );
  limb(c, [x0 - 14, y0 - h], [x1 + 14, y1 - h], 9, '#17131f');
  limb(c, [x0 - 14, y0 - h - 2], [x1 + 14, y1 - h - 2], 2, '#6b6470');
};
const drawTuGate = (c, x, y, open, t) => {
  for (const front of [0, 1]) {
    const Y = y + (front ? 24 : -14);
    box(c, x - 34, Y - 62, 68, 62, front ? '#c9ced6' : '#aab1bd', 7);
    box(c, x - 34, Y - 62, 68, 9, '#6b7280', 5);
    box(c, x - 26, Y - 46, 20, 12, open ? '#12d06a' : '#e2321f', 3);
    disc(c, x + 14, Y - 40, 12, '#ffd21f');
    disc(c, x + 14, Y - 40, 6, '#1b3f8f');
    if (!front) {
      c.save();
      c.translate(x + 2, Y - 2);
      const q = 1 - open * 0.85;
      poly(
        c,
        [
          [0, -48],
          [18 * q, -44],
          [18 * q, 14],
          [0, 18],
        ],
        '#e2321f',
      );
      poly(
        c,
        [
          [-2, -48],
          [-18 * q, -52],
          [-18 * q, 6],
          [-2, 16],
        ],
        '#f0503c',
      );
      c.restore();
    }
  }
};
const drawBus = (c, x, y, t) => {
  box(c, x, y - 122, 226, 108, '#d3202f', 11);
  box(c, x, y - 68, 226, 5, '#f7e6c8');
  [-111, -58].forEach((d, r) => {
    for (let i = 0; i < 6; i++)
      if (!(r && i === 5)) {
        box(c, x + 9 + i * 35, y + d, 29, 32, '#22304a', 4);
        if (rnd(i + r * 7) > 0.4) {
          disc(c, x + 24 + i * 35, y + d + 20, 6.4, ['#e8b48c', '#8a5a3c', '#f6d3b8'][i % 3]);
          disc(c, x + 24 + i * 35, y + d + 15, 6.4, ['#1d1614', '#d9a441'][i % 2], 4);
        }
      }
  });
  box(c, x + 186, y - 60, 24, 45, '#22304a', 3);
  box(c, x + 166, y - 134 + 24, 54, 0, '#fff');
  [46, 178].forEach(k => {
    disc(c, x + k, y - 13, 15, '#17131f');
    disc(c, x + k, y - 13, 7, '#aab1bd');
    limb(c, [x + k, y - 13], [x + k + Math.cos(t * 12) * 12, y - 13 + Math.sin(t * 12) * 12], 2, '#5d5668');
  });
  disc(c, x + 222, y - 32, 5, '#fff8c8');
};
const drawCab = (c, x, y, t) => {
  c.beginPath();
  c.moveTo(x, y - 14);
  c.lineTo(x + 2, y - 40);
  c.quadraticCurveTo(x + 18, y - 45, x + 30, y - 68);
  c.lineTo(x + 84, y - 68);
  c.quadraticCurveTo(x + 96, y - 50, x + 104, y - 43);
  c.quadraticCurveTo(x + 130, y - 41, x + 132, y - 14);
  c.closePath();
  c.fillStyle = '#17131f';
  c.fill();
  poly(
    c,
    [
      [x + 34, y - 62],
      [x + 56, y - 62],
      [x + 56, y - 44],
      [x + 24, y - 44],
    ],
    '#8fb4cc',
  );
  poly(
    c,
    [
      [x + 60, y - 62],
      [x + 81, y - 62],
      [x + 93, y - 44],
      [x + 60, y - 44],
    ],
    '#8fb4cc',
  );
  box(c, x + 48, y - 77, 28, 9, '#ff9d2e', 3);
  [28, 104].forEach(k => {
    disc(c, x + k, y - 12, 12, '#2b2530');
    disc(c, x + k, y - 12, 5.4, '#cdd2da');
  });
  disc(c, x + 129, y - 30, 3.6, '#fff8c8');
};
/* the dome of St Paul's, on the skyline */
const drawDome = (c, x, y, s, f = '#a9b8cc') => {
  box(c, x - 62 * s, y - 44 * s, 124 * s, 44 * s, f);
  box(c, x - 34 * s, y - 82 * s, 68 * s, 40 * s, f);
  for (let i = 0; i < 8; i++)
    limb(c, [x - 30 * s + i * 8.6 * s, y - 80 * s], [x - 30 * s + i * 8.6 * s, y - 46 * s], 2.4 * s, '#c6d1df');
  c.beginPath();
  c.moveTo(x - 32 * s, y - 82 * s);
  c.bezierCurveTo(x - 32 * s, y - 120 * s, x - 14 * s, y - 134 * s, x, y - 136 * s);
  c.bezierCurveTo(x + 14 * s, y - 134 * s, x + 32 * s, y - 120 * s, x + 32 * s, y - 82 * s);
  c.closePath();
  c.fillStyle = '#93a5bd';
  c.fill();
  box(c, x - 6 * s, y - 152 * s, 12 * s, 18 * s, f);
  limb(c, [x, y - 152 * s], [x, y - 172 * s], 2.4 * s, '#d9a62f');
  limb(c, [x - 5 * s, y - 165 * s], [x + 5 * s, y - 165 * s], 2.4 * s, '#d9a62f');
  [-52, 52].forEach(k => {
    box(c, x + k * s - 9 * s, y - 80 * s, 18 * s, 40 * s, f);
    poly(
      c,
      [
        [x + k * s - 9 * s, y - 80 * s],
        [x + k * s + 9 * s, y - 80 * s],
        [x + k * s, y - 100 * s],
      ],
      '#93a5bd',
    );
  });
};
const TU_SHOPS = [
  ['TEA & CAKE', '#12704a'],
  ['UMBRELLAS', '#1b3f8f'],
  ['FISH & CHIPS', '#c8202f'],
  ['HATS', '#6b2f7a'],
  ['BOOKS', '#8a5a34'],
  ['PIE SHOP', '#b5481d'],
  ['SANDWICHES', '#23707a'],
];
/* everything on the course round the runner. e: the race */
export const drawTubeWorld = (c, w, X, e, tm, q) => {
  const T = TUBE,
    zm = tuHigh(e.d),
    ym = tuFloor(zm),
    at = x => X + (x - e.d),
    Y = z => ym + zm - z,
    y = x => Y(tuHigh(x)),
    t = e.t,
    tx = tuTrain(t),
    going = t > T.train[0] && t < T.train[1];
  /* the earth */ c.fillStyle = '#5a4436';
  c.fillRect(0, 0, w, 430);
  for (let i = 0; i < 60; i++) {
    const x = (((((rnd(i) * 900 - e.d) % 900) + 900) % 900) * (w + 80)) / 900 - 40,
      yy = ((((rnd(i + 70) * 600 + zm) % 600) + 600) % 600) - 60;
    disc(c, x, yy, 5 + rnd(i + 5) * 9, i % 3 ? '#4a372c' : '#6d5443', 4 + rnd(i) * 4);
  }
  /* the street and the sky */ const s0 = at(2230),
    s1 = at(7470);
  if (s1 > 0 && s0 < w) {
    const a = Math.max(-5, s0),
      b = Math.min(w + 5, s1),
      yy = Y(TU_STREET),
      g = c.createLinearGradient(0, yy - 330, 0, yy);
    g.addColorStop(0, '#5aa9e6');
    g.addColorStop(1, '#e6f1f4');
    c.save();
    c.beginPath();
    c.rect(a, -10, b - a, yy + 11);
    c.clip();
    c.fillStyle = g;
    c.fillRect(a, -10, b - a, yy + 12);
    along(w, e.d * 0.04 + tm * 3, 280, 90, (x, i) => cloud(c, x, yy - 215 + rnd(i) * 30, 0.8 + rnd(i + 2) * 0.4));
    along(w, e.d * 0.12, 900, 200, x => drawDome(c, x + 330, yy - 46, 0.92));
    along(w, e.d * 0.14, 78, 80, (x, i) => {
      const hh = 70 + rnd(i) * 66;
      if ((x + e.d * 0.14) % 900 < 210 || (x + e.d * 0.14) % 900 > 430)
        box(c, x, yy - 40 - hh, 70, hh + 40, ['#b9c6d6', '#c7d2de', '#adbccd'][((i % 3) + 3) % 3]);
    });
    /* the buildings along the street, each with a shop */ along(w, e.d, 214, 230, (x, i) => {
      const hh = 196 + rnd(i) * 40,
        f = ['#e6d6bd', '#c98d6a', '#d9d5cc', '#b5694c', '#efe6d2'][((i % 5) + 5) % 5],
        [nm, k] = TU_SHOPS[((i % 7) + 7) % 7],
        d = tint(f, 0.82),
        gap = i % 4 === 0 ? 34 : 6;
      box(c, x, yy - 34 - hh, 214 - gap, hh, f);
      box(c, x - 3, yy - 38 - hh, 220 - gap, 9, d);
      for (let r = 0; r < 2; r++)
        for (let j = 0; j < 4; j++) {
          const wx = x + 15 + j * 47;
          if (wx + 28 > x + 212 - gap) continue;
          box(c, wx - 3, yy - 22 - hh + r * 47, 30, 38, d);
          box(c, wx, yy - 19 - hh + r * 47, 24, 32, rnd(i * 9 + r * 4 + j) > 0.7 ? '#ffe9b0' : '#5f7d95');
          limb(c, [wx + 12, yy - 19 - hh + r * 47], [wx + 12, yy + 13 - hh + r * 47], 1.6, '#fff');
        }
      box(c, x + 6, yy - 118, 200 - gap, 22, k, 3);
      OLY_TEXT(c, nm, x + 104 - gap / 2, yy - 101, 19, '#fff', 150);
      for (let j = 0; j < 8; j++) {
        const ax = x + 8 + (j * (198 - gap)) / 8;
        poly(
          c,
          [
            [ax, yy - 96],
            [ax + (198 - gap) / 8, yy - 96],
            [ax + (198 - gap) / 8 - 3, yy - 82],
            [ax - 3, yy - 82],
          ],
          j % 2 ? '#fff' : k,
        );
      }
      box(c, x + 12, yy - 80, 116 - gap / 2, 44, '#22304a', 3);
      box(c, x + 14, yy - 78, 112 - gap / 2, 40, '#ffe9b0', 2);
      [0, 1, 2, 3].forEach(j =>
        box(
          c,
          x + 20 + j * 25,
          yy - 58 - rnd(i + j) * 12,
          15,
          19 + rnd(i + j) * 12,
          ['#e2412c', '#23b5a8', '#ffb52e', '#8a5fd0'][(j + i + 40) % 4],
          3,
        ),
      );
      box(c, x + 146 - gap / 2, yy - 80, 34, 46, tint(k, 0.75), 2);
    });
    /* the road, with a bus and a taxi */ box(c, a, yy - 36, b - a, 26, '#4f4c57');
    along(w, e.d, 80, 40, x => box(c, x, yy - 24, 38, 3, '#fff'));
    {
      const p = ((((tm * 90 - e.d * 1) % 1700) + 1700) % 1700) - 300;
      if (p < w + 20) drawBus(c, p, yy - 14, tm);
      const q2 = ((((tm * 150 - e.d + 900) % 1300) + 1300) % 1300) - 200;
      if (q2 < w + 20) drawCab(c, q2, yy - 11, tm);
    }
    /* the pavement, lamp posts and post boxes */ box(c, a, yy - 11, b - a, 13, '#d5d0cb');
    limb(c, [a, yy - 11], [b, yy - 11], 3, '#8d8890');
    along(w, e.d, 410, 60, (x, i) => {
      limb(c, [x, yy - 10], [x, yy - 146], 5, '#1f2a27');
      poly(
        c,
        [
          [x - 11, yy - 168],
          [x + 11, yy - 168],
          [x + 7, yy - 146],
          [x - 7, yy - 146],
        ],
        '#ffe9a8',
      );
      limb(c, [x - 12, yy - 169], [x + 12, yy - 169], 5, '#1f2a27');
      if (i % 2) {
        box(c, x + 150, yy - 66, 28, 56, '#d3202f', 7);
        disc(c, x + 164, yy - 66, 16, '#d3202f', 7);
        box(c, x + 155, yy - 54, 18, 4, '#17131f');
      }
    });
    c.restore();
  }
  /* the tunnel under the street, with the train in it */ {
    const a = Math.max(-10, at(2330)),
      b = Math.min(w + 10, at(7390));
    if (b > a && zm > 240) {
      const yr = Y(TU_STREET - 142);
      c.save();
      c.beginPath();
      c.rect(a, yr - 108, b - a, 132);
      c.clip();
      box(c, a, yr - 108, b - a, 132, '#1d1a22');
      along(w, e.d, 58, 60, x => limb(c, [x, yr - 108], [x, yr + 6], 5, '#322d3a'));
      along(w, e.d, 174, 40, x => {
        disc(c, x, yr - 84, 17, '#ffd98a28');
        disc(c, x, yr - 84, 5, '#ffe9b0');
      });
      box(c, a, yr + 11, b - a, 13, '#3a3440');
      along(w, e.d, 24, 20, x => box(c, x, yr + 11, 13, 5, '#5b4a3c'));
      limb(c, [a, yr + 11], [b, yr + 11], 3.4, '#b9c4d6');
      drawTubeTrain(c, at(tx), yr, 0.66, tm, 0, w, going);
      c.restore();
      limb(c, [a, yr - 108], [b, yr - 108], 7, '#8d6a58');
      limb(c, [a, Y(TU_STREET) + 5], [b, Y(TU_STREET) + 5], 9, '#8d8890');
    }
  }
  /* the rooms under the ground */
  const room = (x0, x1, tall, tile) => {
    const a = Math.max(-20, at(x0)),
      b = Math.min(w + 20, at(x1));
    if (b < a) return false;
    const p0 = Y(tuHigh(e.d + a - X)),
      p1 = Y(tuHigh(e.d + b - X - 0.01));
    poly(
      c,
      [
        [a, p0 - tall],
        [b, p1 - tall],
        [b, p1 + 2],
        [a, p0 + 2],
      ],
      tile,
    );
    c.save();
    c.beginPath();
    c.moveTo(a, p0 - tall);
    c.lineTo(b, p1 - tall);
    c.lineTo(b, p1);
    c.lineTo(a, p0);
    c.closePath();
    c.clip();
    for (let r = 1; r < tall / 22; r++) limb(c, [a, p0 - r * 22], [b, p1 - r * 22], 1, '#00000018');
    along(w, e.d, 30, 20, x => limb(c, [x, -400], [x, 900], 1, '#00000012'));
    limb(c, [a, p0 - 58], [b, p1 - 58], 9, '#12704a');
    limb(c, [a, p0 - 48], [b, p1 - 48], 3, '#ffd21f');
    c.restore();
    limb(c, [a, p0 - tall], [b, p1 - tall], 9, '#c9bfae');
    return true;
  };
  for (const [x0, x1, name, base] of [
    [-900, 760, 'MANSION HOUSE', 0],
    [8940, 10900, 'CANNON STREET', 1],
  ])
    if (room(x0, x1, 226, '#efe7d6')) {
      const yy = Y(0);
      c.save();
      c.beginPath();
      c.rect(Math.max(-20, at(x0)), yy - 222, Math.min(w + 20, at(x1)) - Math.max(-20, at(x0)), 260);
      c.clip();
      along(w, e.d, 250, 130, (x, i) => {
        if (i % 2) drawTuAd(c, x, yy - 150 + 78, i);
      });
      const here = base ? tx > 7800 : tx < 1900;
      if (here)
        drawTubeTrain(
          c,
          at(tx),
          yy - 17,
          1,
          tm,
          base ? e.open || 0 : e.first || 0,
          w,
          (t > T.train[0] && t < T.train[1]) || t > T.train[2] + 0.35,
        );
      else {
        box(c, -20, yy - 40, w + 40, 26, '#2a2630');
        along(w, e.d, 24, 20, x => box(c, x, yy - 26, 13, 6, '#5b4a3c'));
        limb(c, [-10, yy - 25], [w + 10, yy - 25], 3, '#b9c4d6');
      }
      along(w, e.d, 520, 200, x => {
        const k = x + 120;
        limb(c, [k - 60, yy - 226], [k - 60, yy - 206], 3, '#5d5668');
        limb(c, [k + 60, yy - 226], [k + 60, yy - 206], 3, '#5d5668');
        drawTuName(c, k, yy - 184, name, 25);
      });
      box(c, -20, yy - 17, w + 40, 80, '#a9a4ad');
      box(c, -20, yy - 17, w + 40, 5, '#ffffff');
      box(c, -20, yy - 9, w + 40, 5, '#ffd21f');
      along(w, e.d, 330, 100, x => OLY_TEXT(c, 'MIND THE GAP', x, yy + 1 + 34, 15, '#ffffffa0'));
      c.restore();
    }
  room(760, 1240, 176, '#f4ecdc');
  if (room(1240, 1960, 172, '#efe7d6')) {
    const yy = Y(180);
    [1340, 1640, 1800].forEach((x, i) => drawTuAd(c, at(x), yy - 72, i));
    drawTuName(c, at(1500), yy - 122, 'TICKETS READY', 21);
    drawTuName(c, at(1830), yy - 146, 'WAY OUT \u2192', 21);
  }
  room(1960, 2330, 200, '#f4ecdc');
  room(7400, 7720, 190, '#f4ecdc');
  if (room(7720, 8420, 172, '#efe7d6')) {
    const yy = Y(210);
    [7800, 8060, 8340].forEach((x, i) => drawTuAd(c, at(x), yy - 72, i + 2));
    drawTuName(c, at(8230), yy - 122, 'TICKETS READY', 21);
  }
  if (room(8420, 8940, 180, '#f4ecdc')) {
    const x = at(8470);
    limb(c, [x, Y(210) - 172], [x, Y(210) - 150], 3, '#5d5668');
    box(c, x - 78, Y(210) - 152, 156, 44, '#d3202f', 5);
    OLY_TEXT(c, 'DOWN ESCALATOR', x, Y(210) - 133, 19, '#fff', 146);
    OLY_TEXT(c, 'CLOSED: USE THIS ONE', x, Y(210) - 115, 16, '#ffd23d', 146);
  }
  /* the way in and out of each station, on the street */ for (const [x, name] of [
    [2285, 'MANSION HOUSE'],
    [7440, 'CANNON STREET'],
  ]) {
    const a = at(x),
      yy = Y(TU_STREET);
    if (a > -200 && a < w + 200) {
      box(c, a - 96, yy - 178, 192, 40, '#1b3f8f', 5);
      box(c, a - 96, yy - 142, 192, 5, '#ffd21f');
      OLY_TEXT(c, name, a, yy - 149, 27, '#fff', 176);
      [-92, 84].forEach(k => box(c, a + k, yy - 140, 9, 140, '#5d5668'));
    }
  }
  /* floors, stairs and escalators */
  const floor = (x0, x1, f, edge) => {
    const a = Math.max(-20, at(x0)),
      b = Math.min(w + 20, at(x1));
    if (b > a) {
      const yy = y((x0 + x1) / 2);
      box(c, a, yy - 6, b - a, 54, f);
      box(c, a, yy - 6, b - a, 4, edge);
    }
  };
  floor(1240, 1960, '#8d93a0', '#c9ced6');
  floor(7720, 8420, '#8d93a0', '#c9ced6');
  {
    const a = Math.max(-20, at(2320)),
      b = Math.min(w + 20, at(7400));
    if (b > a) {
      box(c, a, Y(TU_STREET), b - a, 24, '#bdb6b2');
      along(w, e.d, 62, 60, x => {
        if (x > a && x < b) limb(c, [x, Y(TU_STREET)], [x - 9, Y(TU_STREET) + 23], 1.6, '#9a938f');
      });
    }
  }
  const slope = (x0, x1, f) => {
      const a = at(x0),
        b = at(x1);
      if (b > -60 && a < w + 60) f(a, y(x0), b, Y(tuHigh(x1 + 0.01)));
    },
    steps = (a, ya, b, yb) => {
      const n = Math.round((b - a) / 24),
        sx = (b - a) / n,
        sy = (yb - ya) / n;
      for (let i = 0; i < n; i++) {
        const x = a + i * sx,
          yy = Math.min(ya + i * sy, ya + (i + 1) * sy);
        if (x < -40 || x > w + 20) continue;
        box(c, x, yy - 3, sx + 1, 70, i % 2 ? '#a19ba6' : '#aca6b0');
        box(c, x, yy - 3, sx + 1, 5, '#ffe27a');
      }
    };
  slope(760, 1240, (a, ya, b, yb) => {
    drawRail(c, a, ya, b, yb, 0);
    drawEscalator(c, a, ya, b, yb, tm, 1);
  });
  slope(1960, 2320, steps);
  slope(7400, 7720, steps);
  slope(8420, 8940, (a, ya, b, yb) => {
    drawRail(c, a, ya, b, yb, 0);
    drawEscalator(c, a, ya, b, yb, tm, -1);
  });
  /* people standing on the right, who are in nobody's way */ for (let i = 0; i < 5; i++) {
    const x = 800 + ((i * 104 + tm * 40) % 440),
      a = at(x);
    if (a > -40 && a < w + 40) drawRunner(c, a, y(x) - 9, 0.86, 0, tuPerson(i + 9), 'rest');
    const x2 = 8900 - ((i * 118 + tm * 40) % 460),
      b = at(x2);
    if (b > -40 && b < w + 40) drawRunner(c, b, y(x2) - 9, 0.86, 0, tuPerson(i + 14), 'rest');
  }
  /* pigeons, which take off when the runner comes near */ for (let f = 0; f < 7; f++) {
    const px = 2950 + f * 640;
    if (at(px) < -400 || at(px) > w + 100) continue;
    const near = Math.max(0, e.d + 190 - px);
    for (let i = 0; i < 7; i++) {
      const up = near * (0.7 + rnd(i + f) * 0.6),
        x = at(px + i * 15 + rnd(i) * 9) + near * (0.5 + rnd(i + 3)),
        yy = Y(TU_STREET) - 4 - up,
        fl = Math.sin(tm * 24 + i) * 9;
      if (yy < -20) continue;
      disc(c, x, yy - 5, 7, i % 3 ? '#7d8496' : '#9aa1b2', 4.6);
      disc(c, x + 6, yy - 10, 3.4, '#5b7a72');
      limb(c, [x + 8.5, yy - 9.5], [x + 11, yy - 9], 1.6, '#ff9d2e');
      if (near) {
        poly(
          c,
          [
            [x - 3, yy - 6],
            [x + 3, yy - 6],
            [x - 4, yy - 9 - fl],
          ],
          '#c3c8d4',
        );
      } else limb(c, [x, yy - 1], [x, yy + 3], 1.4, '#e2412c');
    }
  }
  /* what is in the way */ const nxt = e.next();
  for (const n of [...e.things].reverse()) {
    const x = at(n.x);
    if (x < -260 || x > w + 160 || n.need === 'jump') continue;
    const yy = y(n.x) + 4,
      i = Math.floor(n.x) % 19;
    if (n.kind === 'gate') {
      drawTuGate(c, x, yy, n.done ? Math.min(1, (t - n.at) * 6) : 0, tm);
      continue;
    }
    let dx = 0,
      dy = 0,
      rot = 0;
    if (n.done && n.ok && n.need === 'shout') {
      const k = Math.min(1, (t - n.at) * 2.4);
      dy = -k * 24 - Math.sin(k * Math.PI) * 58;
      dx = k * 20;
      rot = Math.sin(k * Math.PI) * 0.35;
    } else if (n.done && !n.ok) {
      const k = Math.min(1, (t - n.at) * 2);
      dy = -Math.sin(k * Math.PI) * 40;
      rot = k * (n.need === 'dodge' ? 1.3 : 0) + Math.sin(k * Math.PI * 3) * 0.3 * (1 - k);
    }
    c.save();
    c.translate(x + dx, yy + dy);
    c.rotate(rot);
    TU_ART[n.kind](c, 0, 0, 1.02, tm, i);
    c.restore();
    if (n.done && n.ok && n.need === 'shout' && t - n.at < 1.3)
      drawTuSay(c, x + dx + 8, yy + dy - 142, TU_REPLY[i % 8], 20);
    else if (n.done && !n.ok && t - n.at < 0.5) star(c, x, yy - 70, 46 * (1 - (t - n.at)), '#ffd23d');
    if (!n.done && n.x - e.d < 520 && n.x > e.d)
      drawTuSign(
        c,
        Math.min(w - 52, x + 6),
        Math.max(92, yy - (n.kind === 'guide' ? 212 : 158)),
        n.need,
        tm,
        n === nxt ? 1.06 : 0.74,
      );
  }
  /* the runner */ if (!q.gone) {
    const s = 1.14,
      dk = Math.max(0, e.duck) / T.duck,
      side = e.duck > 0 ? Math.sin(dk * Math.PI) : 0,
      k = e.leap ? Math.min(1, (t - e.leap) * 2.4) : 0,
      Xr = X + k * (tx - e.d),
      yr = y(e.d) + 12 + side * 22 - Math.sin(k * Math.PI) * 44 - k * 26;
    if (k < 1) {
      disc(c, Xr, y(e.d) + 13 + side * 22, 26, '#00000030', 5);
      c.beginPath();
      c.ellipse(Xr, y(e.d) + 13 + side * 22, 30, 7, 0, 0, TAU);
      c.lineWidth = 3;
      c.strokeStyle = '#eaff3d';
      c.stroke();
    }
    if (!e.trip && e.v > 0.85 && !k)
      for (let i = 0; i < 8; i++) {
        const x = Xr - 30 - ((rnd(i) * 90 + tm * 300) % 120),
          yy = yr - 110 + i * 13;
        limb(c, [x, yy], [x - 34 * e.v, yy], 2.4, i % 2 && e.flow > 0.1 ? '#ff9d2ec0' : '#ffffffa8');
      }
    c.save();
    c.translate(Xr, yr);
    const lean = (tuHigh(e.d + 6) - tuHigh(e.d - 6)) / 12;
    c.rotate(-lean * 0.35 + side * 0.38 + (e.trip > 0 ? Math.sin(e.trip * 9) * 0.34 : 0) + k * 0.5);
    drawRunner(c, 0, 0, s * (1 - k * 0.16), q.legs, q.look, k ? 'win' : q.pose);
    c.restore();
    if (e.trip > 0)
      for (let i = 0; i < 3; i++)
        star(c, Xr + 10 + Math.cos(tm * 9 + i * 2.1) * 24, yr - 146 + Math.sin(tm * 9 + i * 2.1) * 6, 6, '#ffd23d');
    if (e.cry && t - e.cry < 0.7) {
      const z = (t - e.cry) / 0.7;
      [0, 1, 2].forEach(i => {
        c.beginPath();
        c.arc(Xr + 14, yr - 124, 22 + ((z * 60 + i * 20) % 80), -0.6, 0.5);
        c.lineWidth = 5 * (1 - z);
        c.strokeStyle = '#ffd21f';
        c.stroke();
      });
      drawTuSay(c, Math.max(104, Xr + 26), Math.max(94, yr - 168), TU_CRY[q.words || 0], 25, '#ffd21f', 190);
    }
  }
  slope(760, 1240, (a, ya, b, yb) => drawRail(c, a, ya + 34, b, yb + 34, 1));
  slope(8420, 8940, (a, ya, b, yb) => drawRail(c, a, ya + 34, b, yb + 34, 1));
};
/* the line along the top: the runner above it and the train below it */
export const drawTubeMap = (c, x, y, w, e, t) => {
  box(c, x, y, w, 56, '#150a1be0', 12);
  const X = d => x + 18 + (w - 36) * Math.max(0, Math.min(1, (d - 300) / (TUBE.door - 300))),
    m = y + 29;
  limb(c, [X(300), m], [X(TUBE.door), m], 7, '#ffd21f');
  [
    [300, 'Mansion House', 'left'],
    [TUBE.door, 'Cannon St', 'right'],
  ].forEach(([d, s, al]) => {
    disc(c, X(d), m, 8, '#24102f');
    disc(c, X(d), m, 5.6, '#fff');
    c.font = `800 13px ${TU_FONT}`;
    c.textAlign = al;
    c.fillStyle = '#ffffffb0';
    c.fillText(s, X(d) + (al === 'left' ? -8 : 8), y + 51);
  });
  const a = X(tuTrain(e.t));
  box(c, a - 15, m + 3, 30, 13, '#e2321f', 4);
  box(c, a - 11, m + 6, 9, 5, '#fff', 1);
  box(c, a + 1, m + 6, 9, 5, '#fff', 1);
  const b = X(e.d);
  disc(c, b, m - 11, 9 + Math.sin(t * 7), '#24102f');
  disc(c, b, m - 11, 7, '#eaff3d');
};

/* ---------- the picture, the ticket and the outfit ---------- */
let tubeArt = '';
const tuHero = () => ({
  ...CROSS_LOOKS[1].look,
  vest: TUBE_PRIZE.vest,
  shorts: TUBE_PRIZE.kit.short,
  socks: TUBE_PRIZE.kit.sock,
  hat: { style: 'tube', c: '#17131f' },
});
export const tubePic = () => {
  if (!tubeArt) {
    const v = document.createElement('canvas');
    v.width = 840;
    v.height = 420;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    const e = makeTube(() => 0.35);
    e.d = 4300;
    e.t = 16.4;
    e.v = 1.1;
    e.flow = 0.2;
    e.cry = 16.1;
    e.things = [
      { x: 4300 + 235, need: 'shout', kind: 'guide', done: 1, ok: true, at: 15.9 },
      { x: 4300 + 455, need: 'dodge', kind: 'phones' },
    ];
    drawTubeWorld(c, 840, 290, e, 3.3, { legs: 1, look: tuHero(), pose: 'run', words: 0 });
    tubeArt = v.toDataURL('image/jpeg', 0.86);
  }
  return `<img src="${tubeArt}" alt="">`;
};
export const drawTicket = (c, x, y, r, turn, won) => {
  c.save();
  c.translate(x, y);
  c.rotate(-0.12);
  c.scale(turn, 1);
  const W = r * 0.98,
    H = r * 0.62,
    shape = k => {
      c.beginPath();
      c.moveTo(-W * k, -H * k);
      c.lineTo(W * k, -H * k);
      c.lineTo(W * k, -r * 0.16);
      c.arc(W * k, 0, r * 0.15, -Math.PI / 2, Math.PI / 2, true);
      c.lineTo(W * k, H * k);
      c.lineTo(-W * k, H * k);
      c.lineTo(-W * k, r * 0.16);
      c.arc(-W * k, 0, r * 0.15, Math.PI / 2, -Math.PI / 2, true);
      c.closePath();
    },
    g = c.createLinearGradient(-r, -r, r, r);
  (won ? ['#fff3b0', '#ffc928', '#d99a10'] : ['#e4dfe8', '#cfc6d6', '#b4aabd']).forEach((f, i) =>
    g.addColorStop(i / 2, f),
  );
  shape(1);
  c.fillStyle = won ? '#8f5f00' : '#8f8599';
  c.fill();
  shape(0.94);
  c.fillStyle = g;
  c.fill();
  box(c, -W * 0.74, -H * 0.74, W * 1.48, H * 0.4, won ? '#1b3f8f' : '#8f8599', r * 0.04);
  OLY_TEXT(c, 'BEAT THE TUBE', 0, -H * 0.44, r * 0.25, '#fff', W * 1.36);
  OLY_TEXT(c, '80 SECONDS', 0, H * 0.22, r * 0.34, won ? '#7a1424' : '#776d82', W * 1.4);
  limb(c, [-W * 0.6, H * 0.52], [W * 0.6, H * 0.52], r * 0.07, won ? '#e2321f' : '#8f8599');
  [-1, 0, 1].forEach(k => {
    disc(c, k * W * 0.6, H * 0.52, r * 0.1, won ? '#7a1424' : '#776d82');
    disc(c, k * W * 0.6, H * 0.52, r * 0.06, '#fff');
  });
  c.restore();
};
export const tubeBadges = {},
  tubeBadge = won => {
    won = !!won;
    if (!tubeBadges[won]) {
      const v = document.createElement('canvas');
      v.width = v.height = 240;
      const c = v.getContext('2d');
      c.lineCap = c.lineJoin = 'round';
      drawTicket(c, 120, 120, 108, 1, won);
      const u = v.toDataURL();
      if (!document.fonts.check('800 20px "Barlow Condensed"')) return `<img src="${u}" alt="">`;
      tubeBadges[won] = u;
    }
    return `<img src="${tubeBadges[won]}" alt="">`;
  };
const TU_LINES = ['#e2321f', '#ffd21f', '#12924a', '#5fc8ff', '#ff8a1f', '#c77dff'];
Object.assign(PRIZE_VESTS, {
  tube: (c, v) => {
    c.fillStyle = v.c;
    c.fillRect(-20, -46, 46, 54);
    TU_LINES.slice(0, 5).forEach((f, i) => {
      const y = -32 + i * 5.4;
      c.beginPath();
      c.moveTo(-20, y);
      c.lineTo(-6 + i * 2, y);
      c.lineTo(3 + i * 2, y + (i % 2 ? 6 : -5));
      c.lineTo(26, y + (i % 2 ? 6 : -5));
      c.lineWidth = 2.7;
      c.strokeStyle = f;
      c.stroke();
      if (i % 2 === 0) {
        disc(c, 5 + i, y - 5, 2.6, '#17131f');
        disc(c, 5 + i, y - 5, 1.7, '#fff');
      }
    });
  },
});
Object.assign(PRIZE_TRIMS, {
  tube: (c, q, at, w, line) => {
    line(
      [
        [0.1, -w * 0.4],
        [0.5, -w * 0.4],
        [0.66, w * 0.3],
        [1, w * 0.3],
      ],
      q.d,
      2,
    );
    line(
      [
        [0.1, w * 0.2],
        [0.4, w * 0.2],
        [0.56, w * 0.8],
        [1, w * 0.8],
      ],
      q.e,
      2,
    );
  },
});
Object.assign(PRIZE_HATS, {
  tube: c => {
    c.beginPath();
    c.moveTo(-13, -4);
    c.quadraticCurveTo(-1, -11, 11.6, -7.4);
    c.lineWidth = 4.4;
    c.strokeStyle = '#17131f';
    c.stroke();
    c.beginPath();
    c.moveTo(-11, -6);
    c.quadraticCurveTo(-2, -24, 9, -8);
    c.lineWidth = 3;
    c.strokeStyle = '#3a3f4c';
    c.stroke();
    box(c, 5, -19, 12, 11, '#aab1bd', 2);
    disc(c, 14.4, -13.4, 4.4, '#17131f');
    disc(c, 15, -13.4, 2.6, '#2f8dff');
    disc(c, 7.6, -16.6, 1.3, '#ff3b30');
  },
});

/* ---------- the party on the train ---------- */
export const drawTubeParty = (cv, t, name, look, beat, won) => {
  const q = cv.getBoundingClientRect(),
    { c, w, h } = fit(cv, 640 * Math.max(1, q.height / Math.max(320, q.width) / 1.25)),
    foot = cv.nextElementSibling ? cv.nextElementSibling.offsetHeight : 0,
    fl = h - Math.max(110, ((foot + 40) * h) / Math.max(1, q.height)) - 34,
    mid = w / 2,
    b = t / beat,
    hop = z => Math.abs(Math.sin(z * Math.PI)),
    big = Math.min(1.35, Math.max(1.05, w / 440)),
    sway = Math.sin(t * 1.7) * 4,
    by = h * 0.1,
    top = fl - 330 * Math.max(1, big * 0.95);
  c.fillStyle = '#17131f';
  c.fillRect(0, 0, w, h);
  c.save();
  c.translate(0, sway * 0.5);
  /* the carriage */ box(c, -10, by - 60, w + 20, fl - by + 80, '#e9ecf1');
  box(c, -10, by - 60, w + 20, 50, '#c9ced6');
  along(w, 0, 150, 160, (x, i) =>
    box(
      c,
      x + 22,
      by - 44,
      106,
      14,
      i % 2 === Math.floor(b) % 2 ? '#fff8c8' : ['#ff9ad0', '#8df3ff', '#b6f07a'][Math.floor(b / 2) % 3],
      7,
    ),
  );
  along(w, 0, 236, 240, (x, i) => {
    const X = x + 14;
    box(c, X, top + 24, 208, 104, '#3a3f4c', 16);
    c.save();
    c.beginPath();
    c.roundRect(X + 6, top + 30, 196, 92, 12);
    c.clip();
    box(c, X, top + 24, 208, 104, '#1d1a22');
    for (let k = 0; k < 5; k++) {
      const p = ((((k * 150 - t * 560 + i * 60) % 520) + 520) % 520) - 90;
      limb(c, [X + p, top + 56], [X + p + 76, top + 56], 5, '#ffe9b0');
      limb(c, [X + p * 1.1, top + 98], [X + p * 1.1 + 40, top + 98], 3, '#6b7a98');
    }
    c.restore();
  });
  along(w, 0, 118, 90, (x, i) => {
    const s = Math.min(1.5, Math.max(1, (top - by - 90) / 130));
    if (Math.abs(x + 40 - mid) > 74) {
      c.save();
      c.translate(x + 40, top + 6);
      c.scale(s, s);
      drawTuAd(c, 0, 0, i);
      c.restore();
    }
  });
  /* seats in the colours of the city lines */ box(c, -10, fl - 118, w + 20, 62, '#1b3f8f');
  along(w, 0, 26, 30, (x, i) => {
    box(c, x, fl - 114, 12, 24, TU_LINES[((i % 6) + 6) % 6], 4);
    box(c, x + 13, fl - 88, 12, 24, TU_LINES[(((i + 3) % 6) + 6) % 6], 4);
  });
  box(c, -10, fl - 56, w + 20, 58, '#13294b');
  box(c, -10, fl, w + 20, h, '#5d6270');
  for (let i = 0; i < 90; i++) disc(c, rnd(i) * w, fl + 6 + rnd(i + 40) * (h - fl), 1.8, '#ffffff50');
  /* sweeping lights */ [0, 1, 2, 3].forEach(i => {
    const x = (w * (i + 0.5)) / 4,
      a = Math.sin(t * 1.2 + i * 1.7) * 0.5;
    poly(
      c,
      [
        [x - 6, by - 20],
        [x + 6, by - 20],
        [x + a * 300 + 80, h],
        [x + a * 300 - 80, h],
      ],
      TU_LINES[(i + Math.floor(b / 4)) % 6] + '22',
    );
  });
  {
    const x = mid,
      y = by + 118;
    limb(c, [x, by - 20], [x, y - 24], 2, '#5d5668');
    disc(c, x, y, 25, '#cdd2da');
    for (let r = 0; r < 5; r++)
      for (let k = 0; k < 5; k++)
        if (Math.hypot(k - 2, r - 2) < 2.7)
          box(
            c,
            x - 21 + k * 8.6,
            y - 21 + r * 8.6,
            7,
            7,
            rnd(k + r * 5 + Math.floor(t * 5)) > 0.5 ? '#fff' : TU_LINES[(k + r) % 6],
          );
  }
  /* the passengers */ const n = Math.max(4, Math.round(w / 82)),
    pose = i => (Math.floor(b / 2 + i) % 3 ? 'win' : 'rest');
  for (let i = 0; i < n; i++) {
    const x = (w * (i + 0.5)) / n,
      f = b + (i % 2) * 0.5;
    drawRunner(c, x, fl - 26 - hop(f) * 10, big * 0.9, b, tuPerson((i * 5 + 2) % 24), pose(i));
  }
  [w * 0.2, w * 0.8].forEach(x => {
    limb(c, [x, by - 14], [x, fl + 6], 7, '#ffd21f');
    limb(c, [x - 1.6, by - 14], [x - 1.6, fl + 6], 1.6, '#fff6b0');
  });
  drawRunner(
    c,
    mid + Math.min(110, w * 0.25),
    fl + 14 - hop(b + 0.5) * 9,
    big * 1.05,
    b,
    TU_PAL,
    Math.floor(b) % 4 < 3 ? 'win' : 'rest',
  );
  {
    const wide = Math.min(110, w * 0.25),
      part = Math.floor(b / 8) % 2,
      y = fl + 18 - hop(b) * (part ? 26 : 12);
    c.save();
    c.translate(mid - wide * 0.45, y);
    c.rotate(Math.sin((b * Math.PI) / 2) * 0.1);
    drawRunner(c, 0, 0, big * 1.22, b * Math.PI, { ...look, fit: 1 }, part ? 'run' : 'win');
    c.restore();
  }
  drawCase(c, w * 0.93, fl + 34 - hop(b) * 5, 1.1, '#ff6fae', t);
  drawCase(c, w * 0.06, fl + 30 - hop(b + 0.5) * 5, 1, '#2f8dff', t);
  /* the banner, like the map over the windows */ const bw = Math.min(w - 32, 600);
  box(c, mid - bw / 2, by, bw, 78, '#ffffff', 8);
  limb(c, [mid - bw / 2 + 20, by + 66], [mid + bw / 2 - 20, by + 66], 6, '#ffd21f');
  for (let i = 0; i < 6; i++) {
    const x = mid - bw / 2 + 20 + (i * (bw - 40)) / 5;
    disc(c, x, by + 66, 7, '#24102f');
    disc(c, x, by + 66, 4.4, i <= b % 6 ? '#e2321f' : '#fff');
  }
  OLY_TEXT(c, won ? `${name} beat the tube!` : 'Race the Tube', mid, by + 46, 46, '#13294b', bw - 30);
  if (won) {
    const fall = Math.max(0, 1 - t / 0.9);
    drawTicket(
      c,
      w > 760 ? mid + bw / 2 + 90 : mid,
      (w > 760 ? by + 50 : by + 196) - fall * fall * h,
      w > 760 ? 64 : 52,
      calm ? 1 : Math.cos(t * 1.6),
      true,
    );
  }
  c.restore();
  for (let i = 0; i < 70; i++) {
    const y = (rnd(i) * h + t * (50 + rnd(i + 3) * 60)) % h;
    c.save();
    c.translate(rnd(i + 20) * w + Math.sin(t + i) * 14, y);
    c.rotate(t * 3 + i);
    box(c, -5, -3, 10, 6, TU_LINES[i % 6]);
    c.restore();
  }
};
/* fast and busy, like a city in the rush hour */
const TU_MINOR = [0, 2, 3, 5, 7, 8, 10];
PARKSONGS.tube = {
  key: 57,
  steps: 246,
  lead: 'synth',
  chordal: 'synth',
  scale: TU_MINOR,
  chords: '11661477',
  kick: 'x..x....x.x..x..',
  snare: '....x..x.x..x..x',
  hat: 'xxx.xxx.xxx.xxxx',
  low: '1.1.8.1.1.1.8.5.',
  comp: 'x..x..x..x..x.x.',
  tune: [
    '1.1.3.1.5.4.3.1.',
    '1.1.3.1.7-5-....',
    '3.3.5.3.a.7.5.3.',
    '3.5.6.5.6-a-....',
    'a.a.c.a.7.5.7.a.',
    '4.4.6.4.a.6.4.6.',
    '7.7.b.7.d.b.7.5.',
    '7.b.d.b.d-e-d.b.',
  ],
};
PARKSONGS.tubeparty = {
  key: 60,
  steps: 252,
  lead: 'brass',
  chordal: 'synth',
  scale: MAJOR,
  chords: '14561451',
  kick: 'x...x...x...x...',
  snare: '....x.......x..x',
  hat: '..x.x.x...x.x.x.',
  low: '1.8.1.8.1.8.1.8.',
  comp: '..x..x....x..x..',
  tune: [
    '5.5.a.5.c.a.5...',
    '6.6.a.6.c.a.6...',
    '7.7.b.7.d.b.7.5.',
    'c.c.b.a.6-a-....',
    '5.5.a.5.e.c.a...',
    '6.a.c.a.f.d.c...',
    '7.b.d.b.d.c.b.7.',
    'a.5.3.5.a---....',
  ],
};

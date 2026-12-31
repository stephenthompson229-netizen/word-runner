/* THE EUROPEAN CROSS COUNTRY CHAMPIONSHIPS IN BELGRADE: the race itself, the park, the medal, the music and the ceremony. The buttons and the pages are in page.js, and the difficulty and the runners are in settings.js (CROSS).
   It follows the course of 13 December 2026 in Friendship Park: flat laps with tight turns, sand, a long stretch of mud that gets worse, hay bales, and a barrier that is a shortcut for anybody who dares to jump it. The last hill is an extra for the game. */
import {
  PRIZE_TRIMS,
  PRIZE_VESTS,
  TAU,
  along,
  box,
  cloud,
  disc,
  drawRunner,
  limb,
  poly,
  rnd,
  star,
  tint,
} from '../../drawing/art.js';
import { FOLK, MAJOR, PARKSONGS } from '../../sound/tunes.js';
import { OLY_FONT, OLY_TEXT, drawNation, olyBadge } from '../olympic/race.js';

/* ---------- the race ---------- */
/* where on the lap this is, and which lap */
export const crossAt = d =>
  d < 0 || d >= CROSS.hill
    ? { lap: d < 0 ? 0 : CROSS.laps - 1, u: -1 }
    : { lap: Math.floor(d / CROSS.lap), u: d % CROSS.lap };
export const crossOn = d => {
  const { u } = crossAt(d),
    T = CROSS;
  return u < 0 ? '' : ['mud', 'bend', 'sand'].find(k => u >= T[k][0] && u < T[k][1]) || '';
};
/* the height of the ground: flat, and then the last hill */
const crossHigh = d => {
  const q = d - CROSS.hill - 4,
    s = k => {
      k = Math.max(0, Math.min(1, k));
      return k * k * (3 - 2 * k);
    };
  return 74 * (s(q / 52) - s((q - 60) / 30));
};
export const makeCross = (n = CROSS_FIELD.length, dice = Math.random) => {
  const T = CROSS,
    [lo, hi] = T.zone,
    me = { me: true, d: -9, row: 2, v: 1 },
    e = {
      me,
      push: T.start,
      x: T.start,
      tired: 0,
      t: 0,
      end: '',
      blown: 0,
      kicking: false,
      cad: 0,
      marks: 0,
      time: 0,
      good: 0,
      news: [],
      air: -9,
    },
    taps = [];
  e.jumps = [];
  for (let l = 0; l < T.laps; l++)
    e.jumps.push({ d: l * T.lap + T.bales, kind: 'bales' }, { d: l * T.lap + T.barrier, kind: 'barrier' });
  const order = [...Array(n).keys()]
      .map(i => [dice() - (CROSS_FIELD[i].plus || 0) * 25, i])
      .sort((a, b) => a[0] - b[0])
      .map(q => q[1]),
    [weak, strong] = T.kick.rivals;
  /* back: how far behind the front each rival will be when they reach the hill. The first few stay together, and the others get strung out. */
  e.men = order.map((who, i) => ({
    who,
    d: -Math.floor(i / 4) * 3.4 - dice() * 2,
    row: [0, 1, 3, 0.5][i % 4],
    v: 1,
    back: i < 6 ? i * 1.5 + dice() * 1.5 : 9 + (i - 6) * 7 + dice() * 5,
    sway: dice() * 9,
    power: weak + dice() * (strong - weak) + (CROSS_FIELD[who].plus || 0),
  }));
  let front = 0;
  /* one of them always has a great finish */ e.men[Math.floor(dice() * 4)].power = strong + 0.012;
  e.where = () => (e.x < lo ? 'low' : e.x > hi ? 'high' : 'in');
  e.press = way => {
    if (!e.end && !e.kicking) e.push = Math.min(100, Math.max(0, e.push + way * T.press));
  };
  e.next = () => e.jumps.find(j => !j.done && j.d > me.d - 2);
  /* a jump at the right moment clears it. Jumping at nothing is tiring. */
  e.jump = () => {
    if (e.end || e.kicking || e.t - e.air < 0.55) return '';
    e.air = e.t;
    const j = e.next(),
      far = j ? j.d - me.d : 99;
    if (far > T.window[0] && far < T.window[1]) {
      j.done = 1;
      j.ok = true;
      e.good++;
      e.shift = (e.shift || 0) + T.jumps[j.kind][0];
      return j.kind;
    }
    e.tired = Math.min(0.97, e.tired + 0.08);
    return 'early';
  };
  /* the finish: every tap counts, on either button */
  e.tap = () => {
    if (!e.kicking || e.end || e.t - (taps[taps.length - 1] || -9) < 0.035) return false;
    taps.push(e.t);
    if (taps.length > 12) taps.shift();
    return true;
  };
  /* how fast the ground is, for everybody */
  e.ground = d => {
    const on = crossOn(d),
      up = crossHigh(d + 1) - crossHigh(d - 1);
    return (
      (on === 'mud' ? 0.84 : on === 'sand' ? 0.88 : on === 'bend' ? 0.94 : 1) -
      Math.max(-0.03, Math.min(0.05, up * 0.02)) * 3
    );
  };
  const run = dt => {
    e.t += dt;
    if (!e.kicking) front += T.speed * e.ground(front) * dt;
    const share = Math.min(1, Math.max(0, front) / T.hill);
    for (const q of e.men) {
      const was = q.d;
      if (q.done) {
        q.v = Math.max(0.35, q.v - dt * 0.5);
        q.d += q.v * T.speed * dt;
        continue;
      }
      if (q.d < T.hill) {
        const goal =
          front -
          q.back * share -
          (1 - share) * (3 + q.back * 0.16) +
          Math.sin(e.t * 0.5 + q.sway) * 1.6 * (1 - share * 0.4);
        q.v = e.ground(q.d) + Math.max(-0.09, Math.min(0.09, (goal - q.d) * 0.03));
        if (e.kicking) q.v = e.ground(q.d) * 1.02;
      } else {
        q.on = Math.min(1, (q.on || 0) + dt / 1.2);
        q.v = e.ground(q.d) * (1 + q.power * q.on);
      }
      q.d += q.v * T.speed * dt;
      if (q.d >= T.finish) q.done = e.t - dt + (dt * (T.finish - was)) / (q.d - was);
    }
    /* the player */
    const g = e.ground(me.d),
      was = me.d;
    let v;
    if (e.kicking) {
      while (taps.length && e.t - taps[0] > 0.9) taps.shift();
      const c = (Math.min(taps.length, 12) / Math.min(0.9, Math.max(0.3, e.t - e.kicked))) * 60;
      e.cad += (c - e.cad) * Math.min(1, dt * 7);
      v = g * (0.97 + (T.kick.top + 0.03) * Math.min(1.12, e.cad / T.kick.need));
    } else {
      const { lap } = crossAt(me.d),
        on = crossOn(me.d);
      e.push = Math.max(0, e.push - T.tire * dt);
      const pull =
        on === 'mud'
          ? T.feel.mud + lap * T.feel.worse
          : on === 'sand'
            ? T.feel.sand + lap * 1.2
            : on === 'bend'
              ? T.feel.bend
              : 0;
      e.x += (Math.min(98, Math.max(2, e.push + pull)) - e.x) * Math.min(1, dt * 5);
      if (e.t > 3) {
        e.time += dt;
        if (e.where() === 'in') e.marks += dt;
      }
      e.tired = Math.max(0, e.tired + dt * (e.x > hi ? 0.05 + (e.x - hi) / T.high : e.x < lo ? -0.07 : -0.045));
      if (e.tired >= 1 && !e.blown) {
        e.blown = T.blown[0];
        e.news.push('blown');
      }
      let rel = e.x > hi ? T.gain * 1.25 : e.x >= lo ? T.gain : -(lo - e.x) * T.low;
      if (e.t < 2.5) rel = Math.max(rel, -0.3);
      if (e.blown) {
        e.blown = Math.max(0, e.blown - dt);
        rel = -T.blown[1];
        e.tired = Math.max(0.35, e.tired - dt * 0.22);
      }
      /* out in front there is nobody to follow, so the lead does not grow */ const lead = Math.max(
        ...e.men.map(q => q.d),
      );
      if (rel > 0 && me.d > lead + 0.5) rel = 0;
      if (e.shift) {
        const z = Math.sign(e.shift) * Math.min(Math.abs(e.shift), dt * 7);
        e.shift -= z;
        me.d += z;
      }
      v = g + rel / T.speed;
      const j = e.next();
      if (j && !j.done && me.d > j.d - T.window[0]) {
        j.done = 1;
        j.ok = false;
        e.shift = (e.shift || 0) + T.jumps[j.kind][1];
        e.trip = e.t;
        e.news.push(j.kind);
      }
    }
    me.v = v;
    me.d += v * T.speed * dt;
    if (!e.kicking && me.d >= T.hill) {
      e.kicking = true;
      e.kicked = e.t;
      e.shift = 0;
      e.blown = 0;
      e.behind = Math.max(...e.men.map(q => q.d)) - me.d;
      e.news.push('hill');
    }
    if (me.d >= T.finish) {
      me.done = e.t - dt + (dt * (T.finish - was)) / (me.d - was);
      e.end = 'done';
    }
  };
  e.step = dt => {
    while (dt > 1e-6 && !e.end) {
      const k = Math.min(dt, 1 / 60);
      run(k);
      dt -= k;
    }
  };
  e.place = () => 1 + e.men.filter(q => (me.done ? q.done && q.done < me.done : q.done || q.d > me.d)).length;
  e.green = () => (e.time ? e.marks / e.time : 1);
  e.table = () =>
    [me, ...e.men]
      .map(q => ({
        me: q.me,
        who: q.who,
        t: (q.done || e.t + (T.finish - q.d) / (Math.max(1, q.v) * T.speed)) * T.clock,
      }))
      .sort((a, b) => a.t - b.t);
  e.after = dt => {
    e.t += dt;
    for (const q of [me, ...e.men]) {
      const was = q.d;
      if (!q.done && !q.me && q.d < T.hill) q.v = 1;
      q.d += q.v * T.speed * dt;
      if (!q.done && q.d >= T.finish) q.done = e.t + (dt * (T.finish - was)) / (q.d - was);
      if (q.done) q.v = Math.max(0.35, q.v - dt * 0.5);
    }
  };
  return e;
};

/* ---------- the park ---------- */
export const CROSS_LOOKS = CROSS_FIELD.map((q, i) => ({
  ...q,
  look: {
    vest: q.vest,
    shorts: SHORTS[0],
    tier: 3,
    shoe: SHOE_COLOURS[(i * 5 + 3) % 12][0],
    design: DESIGNS[(i + 1) % 8],
    fit: 1,
    g: 'm',
    style: q.hair[0],
    hair: q.hair[1],
    skin: q.skin,
    skinD: q.skinD,
    h: i % 3 ? 'mid' : 'tall',
    shape: 'slim',
    age: 'adult',
    beard: 'none',
    hips: 'slim',
    bust: 'small',
  },
}));
/* the outfit: a tracksuit with a zip, a collar and a stripe across the chest. The sleeves and the long legs are in art.js. */
PRIZE_VESTS.suit = (c, v) => {
  box(c, -20, -27, 44, 7, v.d);
  box(c, -20, -19.5, 44, 1.8, v.e);
  limb(c, [7, -40], [8, 4], 1.2, v.e);
  box(c, -20, -1.6, 44, 5, tint(v.c, 0.7));
  star(c, 1.5, -31.5, 2.6, '#ffd23d');
};
PRIZE_TRIMS.suit = () => {};
/* a bare winter tree */
const bareTree = (c, x, y, s, f) => {
  const go = (x, y, a, l, w, n) => {
    const p = [x + Math.sin(a) * l, y - Math.cos(a) * l];
    limb(c, [x, y], p, w, f);
    if (n)
      [-0.45, 0.1, 0.55].forEach((k, i) =>
        go(...p, a + k + (rnd(n * 7 + i + s * 30) - 0.5) * 0.3, l * 0.66, w * 0.62, n - 1),
      );
  };
  go(x, y, 0, 26 * s, 5 * s, 3);
};
const crossTrees = [];
const crossTree = i => {
  if (!crossTrees[i]) {
    const v = document.createElement('canvas');
    v.width = 200;
    v.height = 220;
    const c = v.getContext('2d');
    c.lineCap = 'round';
    c.scale(2, 2);
    bareTree(c, 50, 100, 1 + i * 0.12, ['#5b4a48', '#6a5650', '#4f4346'][i]);
    crossTrees[i] = v;
  }
  return crossTrees[i];
};
/* Belgrade across the river: the walls of the old fortress on its hill, with the tall Victor monument */
const drawBelgrade = (c, w, off, t, low, dusk = 0) => {
  const g = c.createLinearGradient(0, 0, 0, low);
  (dusk ? ['#1c1c52', '#7a4a86', '#f0a070'] : ['#8fb0c8', '#c3d3dc', '#ece6da']).forEach((f, i) =>
    g.addColorStop(i / 2, f),
  );
  c.fillStyle = g;
  c.fillRect(0, 0, w, low + 4);
  if (!dusk)
    along(w, off * 0.01 + t * 3, 230, 100, (x, i) =>
      cloud(c, x, low * 0.2 + rnd(i) * low * 0.22, 1 + rnd(i + 4) * 0.6),
    );
  const base = low - 40,
    hill = dusk ? '#3b3358' : '#8fa08f',
    wall = dusk ? '#6a5470' : '#c9b79c',
    shade = dusk ? '#4d3f5e' : '#a89478';
  along(w, off * 0.03, 760, 520, x => {
    c.beginPath();
    c.moveTo(x - 60, base);
    c.quadraticCurveTo(x + 60, base - 62, x + 230, base - 58);
    c.quadraticCurveTo(x + 420, base - 60, x + 560, base);
    c.closePath();
    c.fillStyle = hill;
    c.fill();
    box(c, x + 70, base - 66, 330, 26, wall);
    for (let i = 0; i < 22; i++) box(c, x + 70 + i * 15, base - 71, 9, 7, wall);
    [96, 220, 344].forEach(k => {
      box(c, x + k, base - 86, 30, 48, shade);
      for (let i = 0; i < 3; i++) box(c, x + k + i * 11, base - 91, 7, 7, shade);
      box(c, x + k + 12, base - 72, 6, 12, dusk ? '#ffd98a' : '#5b4c3c');
    });
    for (let i = 0; i < 9; i++) box(c, x + 84 + i * 36, base - 58, 2, 14, shade);
    limb(c, [x + 440, base - 44], [x + 440, base - 104], 5, dusk ? '#8b7a90' : '#d8d2c4');
    limb(c, [x + 440, base - 104], [x + 440, base - 118], 3, '#5c7a62');
    disc(c, x + 440, base - 121, 2.6, '#5c7a62');
  });
  /* the river, with the light on it */
  box(c, 0, base, w, 22, dusk ? '#6a4f86' : '#8ea9b8');
  for (let i = 0; i < 30; i++)
    box(
      c,
      ((((rnd(i) * w * 1.4 - off * 0.05 + t * 5) % (w + 40)) + w + 40) % (w + 40)) - 20,
      base + 3 + rnd(i + 9) * 15,
      16 + rnd(i + 3) * 18,
      1.3,
      dusk ? '#ffc79a90' : '#ffffff90',
    );
  box(c, 0, base + 20, w, 24, dusk ? '#3f5a40' : '#7d9a5e');
};
/* people behind a tape, wrapped up warm, with flags */
/* the same crowd cut into strips, each with a clear edge all round, so that the ground under them can rise and fall */
const crossStrips = {};
export const crossStrip = (k, i) => {
  const n = k * 10 + i;
  if (!crossStrips[n]) {
    const v = document.createElement('canvas');
    v.width = 108;
    v.height = 138;
    v.getContext('2d').drawImage(crossFan(k), i * 100, 0, 100, 130, 4, 4, 100, 130);
    crossStrips[n] = v;
  }
  return crossStrips[n];
};
const crossFans = [];
const crossFan = k => {
  if (!crossFans[k]) {
    const v = document.createElement('canvas');
    v.width = 1000;
    v.height = 130;
    const c = v.getContext('2d');
    c.scale(2, 2);
    for (let row = 0; row < 2; row++)
      for (let i = 0; i < 34; i++) {
        const n = row * 57 + i,
          x = (i * 14.7 + row * 7) % 500,
          y = 28 + row * 9 - (rnd(n + k * 41) > 0.55 ? 3 : 0);
        disc(
          c,
          x,
          y + 14,
          7.5,
          ['#27457a', '#8a2f3c', '#3d6b57', '#c9803a', '#57486e', '#c8b03c', '#2f3c4c'][Math.floor(rnd(n) * 7)],
          11,
        );
        disc(c, x, y, 4.6, ['#e8b48c', '#f0c4a4', '#c98f68', '#8a5a3c'][n % 4]);
        if (rnd(n + 3) > 0.4) {
          disc(c, x, y - 2.6, 4.8, ['#d3202f', '#2f55c9', '#ffd23d', '#ffffff'][n % 4], 3.2);
          disc(c, x, y - 6.4, 1.7, '#fff');
        }
        if (rnd(n + 12) > 0.78) {
          const f = ['France', 'Spain', 'Great Britain', 'Italy', 'Norway', 'Belgium', 'Switzerland', 'Luxembourg'][
              n % 8
            ],
            z = k ? 2 : 0;
          limb(c, [x + 6, y + 8], [x + 9, y - 20 + z], 1.2, '#6b5a4a');
          drawNation(c, f, x + 9, y - 21 + z, 19, 12);
        }
      }
    crossFans[k] = v;
  }
  return crossFans[k];
};
export const CROSS_ROWS = [330, 349, 369, 392],
  crossRow = r => {
    const a = Math.max(0, Math.min(2, Math.floor(r)));
    return CROSS_ROWS[a] + (CROSS_ROWS[a + 1] - CROSS_ROWS[a]) * (r - a);
  },
  crossSize = r => 0.98 + r * 0.05;
/* how far down the screen the ground is, x units from the left. The picture follows the player over the hill. */
export const crossLift = (x, X, me) => (crossHigh(me) * 0.62 - crossHigh(me + (x - X) / PXM)) * 1;
const drawBales = (c, x, y, s) => {
  for (let r = 1; r >= 0; r--) {
    const X = x - r * 3,
      Y = y - r * 13 * s;
    box(c, X - 13 * s, Y - 13 * s, 26 * s, 13 * s, '#d9ae4e', 3);
    box(c, X - 13 * s, Y - 13 * s, 26 * s, 4 * s, '#f0cf7a', 2);
    [-5, 5].forEach(k => box(c, X + k * s, Y - 13 * s, 1.6, 13 * s, '#a5762a'));
  }
};
export const drawPark = (c, w, d, t, X, flags = true) => {
  const off = d * PXM,
    at = m => X + (m - d) * PXM,
    lift = x => crossLift(x, X, d);
  drawBelgrade(c, w, off, t, 214);
  const tilt = crossHigh(d) * 0.62;
  box(c, 0, 212, w, 220, '#7d9a5e');
  along(w, off * 0.22, 150, 90, (x, i) => c.drawImage(crossTree(((i % 3) + 3) % 3), x, 140 + tilt * 0.3, 100, 110));
  /* the grass */ const hill = (y, f) => {
    c.beginPath();
    for (let x = 0; x <= w + 14; x += 14) c.lineTo(x, y + lift(x));
    c.lineTo(w + 14, 430);
    c.lineTo(0, 430);
    c.closePath();
    c.fillStyle = f;
    c.fill();
  };
  hill(236, '#7f9c50');
  along(w, off * 0.8, 500, 500, x => {
    for (let i = 0; i < 10; i++) {
      const X0 = x + i * 50;
      if (X0 > -54 && X0 < w + 4)
        c.drawImage(crossStrip(Math.floor(t * 3 + i * 0.5) & 1, i), X0 - 2, 234 + lift(X0 + 25), 54, 69);
    }
  });
  hill(302, '#8fae58');
  [
    ['#fff', 292],
    ['#e0313f', 298],
  ].forEach(([f, y]) => {
    c.beginPath();
    for (let x = 0; x <= w + 14; x += 14) c.lineTo(x, y + lift(x));
    c.strokeStyle = f;
    c.lineWidth = 2.4;
    c.stroke();
  });
  along(w, off, 132, 20, x => limb(c, [x, 312 + lift(x)], [x, 284 + lift(x)], 3, '#f4f4f0'));
  along(w, off, 700, 130, (x, i) => {
    const y = 280 + lift(x + 60);
    box(c, x, y, 128, 30, ['#1f3f8f', '#c8202f', '#0b7a3b'][((i % 3) + 3) % 3], 3);
    OLY_TEXT(c, i % 2 ? 'BELGRADE' : 'CROSS COUNTRY', x + 64, y + 22, 20, '#fff', 116);
  });
  /* the running line, worn by thousands of feet */ hill(318, '#93a850');
  along(w, off, 46, 40, (x, i) => {
    const y = 324 + rnd(i) * 88,
      z = rnd(i + 6);
    limb(c, [x, y + lift(x)], [x + 3, y - 5 + lift(x)], 1.4, z > 0.5 ? '#a9c46a' : '#6f8a3e');
    if (z > 0.72) disc(c, x + 12, y + lift(x + 12), 9, '#7d7a3c80', 2.4);
  });
  /* mud, sand and the obstacles. They come round once a lap. */
  const T = CROSS,
    strip = (a, b, base, f) => {
      const x0 = Math.max(-20, at(a)),
        x1 = Math.min(w + 20, at(b));
      if (x1 < -10 || x0 > w + 10) return;
      poly(
        c,
        [
          [x0 + 14, 320],
          [x1 + 14, 320],
          [x1 - 18, 426],
          [x0 - 18, 426],
        ],
        base,
      );
      f(x0, x1);
    };
  for (let l = Math.max(0, Math.floor((d - 45) / T.lap)); l < T.laps && l <= Math.floor((d + 70) / T.lap); l++) {
    const o = l * T.lap;
    strip(o + T.mud[0], o + T.mud[1], ['#6b4a2c', '#644427', '#5c3e22', '#54371d', '#4b3018'][l], (x0, x1) => {
      for (let i = 0; i < 40 + l * 8; i++) {
        const x = at(o + T.mud[0] + rnd(i) * 40),
          y = 326 + rnd(i + 50) * 92;
        if (x < -20 || x > w + 20) continue;
        disc(c, x, y, 9 + rnd(i + 3) * 12, i % 3 ? '#4a301a' : '#8a6a48', 2.6);
        if (i % 5 === 0) disc(c, x + 4, y - 1, 7, '#b9c9d2a0', 1.6);
      }
    });
    strip(o + T.bend[0], o + T.bend[1], '#a5a84e60', () => {
      for (let m = T.bend[0]; m < T.bend[1]; m += 7) {
        const x = at(o + m);
        if (x > -30 && x < w + 30) {
          box(c, x, 286, 30, 24, '#ffd23d', 3);
          poly(
            c,
            [
              [x + 7, 290],
              [x + 15, 290],
              [x + 24, 298],
              [x + 15, 306],
              [x + 7, 306],
              [x + 15, 298],
            ],
            '#17131f',
          );
        }
      }
    });
    strip(o + T.sand[0], o + T.sand[1], '#e6cf95', () => {
      for (let i = 0; i < 46; i++) {
        const x = at(o + T.sand[0] + rnd(i + 7) * 34),
          y = 325 + rnd(i + 70) * 94;
        if (x > -20 && x < w + 20) disc(c, x, y, 8, i % 2 ? '#d2b872' : '#f4e3b4', 2.2);
      }
    });
    const b = at(o + T.bales);
    if (b > -80 && b < w + 80)
      [326, 344, 363, 384, 408].forEach((y, i) => drawBales(c, b + 12 - i * 6, y, 0.9 + i * 0.07));
    const z = at(o + T.barrier);
    if (z > -90 && z < w + 90) {
      [
        [z + 14, 322],
        [z - 16, 414],
      ].forEach(([x, y]) => {
        limb(c, [x, y], [x, y - 30], 6, '#5b3d22');
      });
      [8, 20].forEach(k => {
        limb(c, [z + 14, 322 - k], [z - 16, 414 - k], 8, '#8a5a34');
        limb(c, [z + 13, 320 - k], [z - 17, 412 - k], 2.4, '#c08a55');
      });
    }
  }
  /* the last hill has a sign, and the finish has an arch */
  {
    const x = at(T.hill - 6);
    if (x > -90 && x < w + 90) {
      limb(c, [x, 318 + lift(x)], [x, 246 + lift(x)], 5, '#5b3d22');
      box(c, x - 54, 232 + lift(x), 108, 32, '#c8202f', 5);
      OLY_TEXT(c, 'LAST HILL', x, 256 + lift(x), 25, '#fff', 98);
    }
    const y = at(T.finish);
    if (y > -140 && y < w + 140) {
      box(c, y - 10, 176, 12, 146, '#1f3f8f');
      box(c, y - 66, 168, 132, 38, '#1f3f8f', 6);
      OLY_TEXT(c, 'FINISH', y, 197, 32, '#fff');
      for (let r = 0; r < 16; r++)
        for (let k = 0; k < 2; k++)
          box(c, y - 6 + k * 6 - r * 1.6, 320 + r * 6.4, 6, 6.4, (r + k) & 1 ? '#fff' : '#24102f');
    }
  }
};
/* a jump: how high somebody is, at a distance from the middle of the obstacle */
export const crossHop = (gap, far = 4.4) => (Math.abs(gap) < far ? 34 * (1 - (gap / far) ** 2) : 0);
/* everybody on the course. q: { legs, look, pose, tm, end, hop, trip } */
export const drawCrossPack = (c, w, X, e, q) => {
  const all = [...e.men, e.me].sort((a, b) => a.row - b.row || a.d - b.d);
  all.forEach(p => {
    const x = X + (p.d - e.me.d) * PXM;
    if (x < -70 || x > w + 70) return;
    const y = crossRow(p.row) + crossLift(x, X, e.me.d),
      s = crossSize(p.row),
      on = crossOn(p.d),
      still = q.pose === 'rest' && !q.end,
      ph = p.me ? q.legs : still ? p.who : q.tm * 9.8 * Math.max(0.5, p.v) + p.who * 1.7;
    let up = p.me ? q.hop || 0 : 0;
    if (!p.me) for (const j of e.jumps) up = Math.max(up, crossHop(p.d - j.d));
    const slope = ((crossHigh(p.d + 1) - crossHigh(p.d - 1)) * PXM) / 24;
    disc(c, x, y + 1, 26 * s, '#0000002e', 5);
    if (p.me) {
      c.beginPath();
      c.ellipse(x, y + 1, 29, 7.5, 0, 0, TAU);
      c.lineWidth = 3;
      c.strokeStyle = '#eaff3d';
      c.stroke();
    }
    c.save();
    c.translate(x, y - up);
    c.rotate(-Math.atan(slope) * 0.5 + (p.me && q.trip ? q.trip * 0.5 : 0));
    drawRunner(
      c,
      0,
      0,
      s * (p.me ? 1.06 : 1),
      ph,
      p.me ? q.look : CROSS_LOOKS[p.who].look,
      p.me ? q.pose : still ? 'rest' : 'run',
    );
    c.restore();
    if ((on === 'mud' || on === 'sand') && !still && !up)
      for (let i = 0; i < 5; i++) {
        const k = (q.tm * 2.6 + rnd(i + (p.who || 0) * 5)) % 1;
        disc(
          c,
          x - 10 - k * 34,
          y - Math.sin(k * 3.1) * (10 + rnd(i) * 22),
          2.6 * (1 - k * 0.5),
          on === 'mud' ? '#4b3018' : '#d2b872',
        );
      }
  });
  const near = e.men.filter(p => Math.abs(p.d - e.me.d) < 28).sort((a, b) => a.d - b.d),
    last = [-99, -99, -99];
  near.forEach(p => {
    const x = X + (p.d - e.me.d) * PXM,
      n = CROSS_LOOKS[p.who].tag;
    c.font = `800 14px ${OLY_FONT}`;
    const k = c.measureText(n).width + 12,
      lv = [0, 1, 2].find(i => x - k / 2 > last[i] + 3);
    if (lv === undefined || x < -20 || x > w + 20) return;
    last[lv] = x + k / 2;
    const y = 190 - lv * 20 + Math.min(20, Math.max(-40, crossLift(x, X, e.me.d)));
    box(c, x - k / 2, y, k, 18, '#150a1bd8', 5);
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.fillText(n, x, y + 14);
  });
};
/* the ten jumps, in a row under the name of the place: green for a clean one, red for a miss */
export const drawJumpCount = (c, jumps) => {
  box(c, 12, 64, 190, 26, '#150a1be0', 9);
  OLY_TEXT(c, 'Jumps', 40, 83, 17, '#fff');
  jumps.forEach((q, i) => disc(c, 74 + i * 13, 77, 4.8, q.done ? (q.ok ? '#4be08a' : '#ff4b55') : '#ffffff50'));
};
export const drawJumpNow = (c, x, y, k, t, what) => {
  const s = 1 + 0.08 * Math.sin(t * 14);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  disc(c, 0, 0, 43, '#fff');
  disc(c, 0, 0, 38, k ? '#d3202f' : '#e08a1a');
  poly(
    c,
    [
      [0, -28],
      [20, -5],
      [8, -5],
      [8, 9],
      [-8, 9],
      [-8, -5],
      [-20, -5],
    ],
    '#ffd23d',
  );
  OLY_TEXT(c, k ? 'JUMP!' : 'READY', 0, 28, k ? 20 : 17, '#fff', 58);
  OLY_TEXT(c, what, 0, 62, 18, '#fff', 120, '#24102f');
  c.restore();
};
let crossArt = '';
export const crossPic = () => {
  if (!crossArt) {
    const v = document.createElement('canvas');
    v.width = 840;
    v.height = 420;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    drawPark(c, 840, 75, 1, 420);
    CROSS_LOOKS.slice(0, 9)
      .map((q, i) => [q, [0, 1, 3, 0, 2, 1, 3, 0, 2][i], 640 - i * 72])
      .sort((a, b) => a[1] - b[1])
      .forEach(([q, r, x], i) =>
        drawRunner(c, x, crossRow(r) - crossHop((x - 607) / PXM), crossSize(r) * 1.08, i * 1.7, q.look, 'run'),
      );
    crossArt = v.toDataURL('image/jpeg', 0.85);
  }
  return `<img src="${crossArt}" alt="" style="height:auto;max-width:440px;margin:0 auto;border-radius:10px">`;
};
/* the medal, and the ceremony in the park at dusk */
export const CROSS_WORDS = ['CROSS', 'CROSS', 'COUNTRY'],
  crossBadge = place => olyBadge(place, CROSS_WORDS, ['#1f3f8f', '#ffd23d']);
export const CROSS_SCENE = {
  champ: 'European champion',
  line: 'European Cross Country Championships, Belgrade',
  words: CROSS_WORDS,
  back: (c, w, h, top, low, t) => drawBelgrade(c, w, 60, t, low - 8, 1),
  front: (c, w, h, top, low, t, wild) => {
    for (let x = -30, i = 0; x < w; x += 92, i++) if (i % 2) c.drawImage(crossTree(i % 3), x, low - 121, 110, 121);
    box(c, 0, low - 6, w, h, '#6f8f48');
    for (let x = 0; x < w; x += 500) c.drawImage(crossFan(Math.floor(t * (wild ? 5 : 2)) & 1), x, low - 50, 500, 65);
    c.fillStyle = '#1c1c5230';
    c.fillRect(0, low - 60, w, h);
    box(c, 0, low + 13, w, 3, '#fff');
    box(c, 0, low + 19, w, 3, '#e0313f');
    for (let x = 20; x < w; x += 110) limb(c, [x, low + 32], [x, low + 6], 3, '#f4f4f0');
    /* strings of lights */ for (let k = 0; k < Math.ceil(w / 160); k++)
      for (let i = 0; i <= 8; i++) {
        const a = i / 8,
          x = k * 160 + a * 160;
        disc(c, x, low - 96 + Math.sin(a * Math.PI) * 22, 3.2, ['#ffd23d', '#ff8d5a', '#fff6c9'][(i + k) % 3]);
        disc(c, x, low - 96 + Math.sin(a * Math.PI) * 22, 9, '#ffd98a28');
      }
  },
};
PARKSONGS.cross = {
  key: 60,
  steps: 188,
  lead: 'accordion',
  chordal: 'guitar',
  scale: FOLK,
  chords: '11744171',
  kick: 'x..x..x.x..x..x.',
  snare: '....x.......x..x',
  hat: 'x.xxx.xxx.xxx.xx',
  low: '1..1..5.1..1..8.',
  comp: 'x..x..x...x..x..',
  tune: [
    '5.a.b.a.5-3-1-..',
    '3.5.6.5.3.1.3.5.',
    '7.b.d.b.7-6-4-..',
    '6.a.c.a.6.4.6.a.',
    'a.a.c.a.6.4.6.a.',
    '5.a.b.c.b.a.5.3.',
    '7.7.b.7.6.5.4.2.',
    'a.5.6.7.a---....',
  ],
};
PARKSONGS.crossparty = {
  key: 67,
  steps: 240,
  bars: 40,
  anthem: true,
  lead: 'accordion',
  chordal: 'pluck',
  scale: MAJOR,
  chords: '11451641',
  kick: 'x...x...x...x...',
  snare: '..x...x...x...xx',
  hat: 'x.x.x.x.x.x.x.x.',
  low: '1...5...1...5...',
  comp: '..x...x...x...x.',
  tune: [
    '5.5.a.b.c.b.a.5.',
    'c.c.b.a.5.6.a...',
    '6.6.a.b.c.d.c.a.',
    'b.b.c.d.e.d.b.7.',
    'c.c.e.c.a.5.a.c.',
    '6.a.c.a.6.a.c.d.',
    'd.c.b.a.6.4.6.a.',
    'c.b.a.5.a---....',
  ],
};

/* ---------- the crowd ----------
   Cheering, clapping and cowbells, worked out sample by sample. They are mixed into the race music itself, so that an iPhone plays them too, even in silent mode.
   It can be done ahead of time because the jumps come at nearly the same moment in every race: crossTimes runs one race in secret to find out when. */
let crossWhen = null;
export const crossTimes = () => {
  if (crossWhen) return crossWhen;
  const e = makeCross(undefined, () => 0.5),
    jumps = [];
  while (!e.end && e.t < 200) {
    if (e.kicking) e.tap();
    else {
      e.press(e.x < 49 ? 1 : e.x > 53 ? -1 : 0);
      const j = e.next();
      if (j && !j.done && j.d - e.me.d < 5) {
        jumps.push(e.t);
        e.jump();
      }
    }
    e.step(1 / 30);
  }
  return (crossWhen = { jumps, hill: e.kicked, end: e.t });
};
/* one crowd noise. secs: how long. people: how many shout. loud(q): how loud it is at each moment, q from 0 to 1. bells: cowbells or not */
const crowdNoise = (rate, secs, people, loud, bells) => {
  const n = Math.round(rate * secs),
    out = new Float32Array(n),
    R = Math.random,
    vow = [
      [760, 1220, 2600],
      [640, 1050, 2500],
      [380, 820, 2350],
      [700, 1700, 2600],
    ];
  /* each shout: a buzzing voice through three mouth-shaped filters, sliding up and then down */
  for (let p = 0; p < people; p++) {
    const at = Math.floor(R() * Math.max(1, n - rate * 0.5)),
      m = Math.min(n - at, Math.floor(rate * (0.5 + R() * 0.95))),
      child = R() < 0.4,
      f0 = child ? 300 + R() * 170 : R() < 0.5 ? 190 + R() * 110 : 125 + R() * 75,
      up = 1.1 + R() * 0.45,
      vib = 4 + R() * 3,
      form = vow[Math.floor(R() * 4)].map(f => f * (child ? 1.22 : 0.95 + R() * 0.12)),
      v = (0.25 + R() * 0.75) * 0.5,
      bent = form.map((f, i) => {
        const w = (2 * Math.PI * f) / rate,
          r = Math.exp((-Math.PI * [110, 130, 220][i]) / rate);
        return [2 * r * Math.cos(w), -r * r, (1 - r) * [1.5, 1, 0.55][i], 0, 0];
      });
    let ph = R(),
      old = 0;
    for (let i = 0; i < m; i++) {
      const q = i / m,
        f =
          f0 *
          (1 + (up - 1) * Math.sin(Math.min(1, q * 1.25) * Math.PI * 0.8)) *
          (1 + 0.018 * Math.sin((i / rate) * vib * 6.28) + (R() - 0.5) * 0.02);
      ph += f / rate;
      if (ph > 1) ph--;
      const buzz = (ph < 0.45 ? Math.sin((ph / 0.45) * Math.PI) : 0) + (R() - 0.5) * 0.22,
        x = (buzz - old) * 6;
      old = buzz;
      let s = 0;
      for (const b of bent) {
        const y = b[0] * b[3] + b[1] * b[4] + b[2] * x;
        b[4] = b[3];
        b[3] = y;
        s += y;
      }
      out[at + i] += s * v * Math.min(1, q * 9) * Math.min(1, (1 - q) * 3.2) * loud((at + i) / n);
    }
  }
  /* the roar of everybody further away, and the clapping */
  let a = 0,
    b = 0;
  for (let i = 0; i < n; i++) {
    const w = R() * 2 - 1;
    a += (w - a) * 0.16;
    b += (a - b) * 0.035;
    out[i] += (a - b) * 0.5 * loud(i / n);
  }
  for (let k = 0; k < secs * people * 0.75; k++) {
    const at = Math.floor(R() * (n - 400)),
      v = (0.1 + R() * 0.3) * loud(at / n),
      l = 90 + R() * 130,
      c = 0.3 + R() * 0.35;
    let z = 0,
      y = 0;
    for (let i = 0; i < l * 4 && at + i < n; i++) {
      z += (R() * 2 - 1 - z) * c;
      y += (z - y) * 0.12;
      out[at + i] += (z - y) * v * Math.exp(-i / l) * 1.6;
    }
  }
  if (bells)
    for (let r = 0; r < 3; r++) {
      const f = [540, 610, 700][r],
        gap = [0.21, 0.26, 0.19][r];
      for (let s = R() * 0.3; s < secs - 0.3; s += gap * (0.9 + R() * 0.2)) {
        const at = Math.floor(s * rate),
          v = 0.075 * loud(s / secs);
        for (let i = 0; i < rate * 0.16 && at + i < n; i++) {
          const u = i / rate;
          out[at + i] +=
            v *
            Math.exp(-u * 26) *
            (Math.sin(u * f * 6.283) + 0.8 * Math.sin(u * f * 1.504 * 6.283) + 0.4 * Math.sin(u * f * 2.74 * 6.283));
        }
      }
    }
  let top = 0.01;
  for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(out[i]));
  for (let i = 0; i < n; i++) out[i] = Math.tanh((out[i] / top) * 1.8) / 0.95;
  return out;
};
/* the whole plan: [seconds since the start, sound, volume]. A cheer at the start, a swell that lands with every jump, and a roar all the way up the last hill and over the line.
   The five sounds take a moment to work out, so crowdWarm makes them one at a time while the player reads the instructions. */
const crowdMade = [];
const crowdPart = (i, rate) => {
  if (crowdMade[i]) return crowdMade[i];
  const T = crossTimes(),
    s = k => {
      k = Math.max(0, Math.min(1, k));
      return k * k * (3 - 2 * k);
    },
    swell = q => 0.12 + 0.88 * s(q / 0.36) * (1 - s((q - 0.5) / 0.5)) - 0.12 * s((q - 0.8) / 0.2),
    end = T.end - T.hill + 4.4;
  return (crowdMade[i] =
    i === 0
      ? crowdNoise(rate, 3.4, 30, q => 1 - s(q), true)
      : i < 4
        ? crowdNoise(rate, 3.6, 42, swell, true)
        : crowdNoise(
            rate,
            end,
            Math.round(end * 16),
            q =>
              s((q * end) / 2.2) *
              (0.72 + 0.28 * s((q * end) / (T.end - T.hill))) *
              (1 - s((q * end - end + 1.6) / 1.6)),
            true,
          ));
};
export const crowdWarm = async rate => {
  for (let i = 0; i < 5; i++) {
    await new Promise(ok => setTimeout(ok, 60));
    crowdPart(i, rate);
  }
};
export const crowdPlan = rate => {
  const T = crossTimes();
  return [
    [0.1, crowdPart(0, rate), 0.7],
    ...T.jumps.map((t, i) => [t - 1.05, crowdPart(1 + (i % 3), rate), 0.95 + i * 0.02]),
    [T.hill - 0.9, crowdPart(4, rate), 1.7],
  ];
};
/* into the recorded track, for iPhones and iPads. from: where the race starts in the track */
export const addCrowd = (all, rate, from) => {
  let top = 0;
  for (let i = 0; i < all.length; i++) top = Math.max(top, Math.abs(all[i]));
  for (const [t, x, v] of crowdPlan(rate)) {
    const at = Math.round((from + t) * rate);
    for (let i = 0; i < x.length && at + i < all.length; i++) all[at + i] += x[i] * v * top * 0.8;
  }
};

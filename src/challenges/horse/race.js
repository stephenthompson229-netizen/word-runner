/* MAN V HORSE: 22 miles over the Welsh hills, against three horses and their riders. The race itself (makeHorse), the scenery, the horses, the golden horseshoe, the outfit and the feast. The buttons and the pages are in page.js, and the settings are in settings.js (HORSE).
   It is based on the Man versus Horse race, held at Llanwrtyd Wells in Wales every June since 1980: the horses start 15 minutes after the runners, stop halfway for a vet check, and are slower than a runner on bog, rock and steep descents. The horses, the riders and the exact route are made up. */
import {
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
  mix,
  poly,
  rnd,
  star,
  tint,
} from '../../drawing/art.js';
import { FOLK, MAJOR, PARKSONGS } from '../../sound/tunes.js';
import { OLY_TEXT } from '../olympic/race.js';
import { CROSS_LOOKS, crossStrip } from '../cross/race.js';

/* ---------- the race ----------
   There are three lines to run on: 0 is the far one, 2 the near one. d is how far along, in drawing units. The ground is a list of things, each on one line: bog and water slow the runner down for as long as they last, and rocks, gorse, logs and sheep trip them up.
   There is always one clear line, and it never moves by more than one at a time. A horse never takes the only clear line through a bog or a river. */
export const hoLong = HORSE.miles * HORSE.mile,
  hoWay = d => {
    const m = d / HORSE.mile;
    let i = 0;
    while (HORSE.way[i + 1] && HORSE.way[i + 1][0] <= m) i++;
    return i;
  };
const HO_TRIPS = { rock: 1, gorse: 1, log: 1, sheep: 1 };
const hoGround = dice => {
  const T = HORSE,
    list = [],
    cols = [],
    add = (kind, line, a, b) => list.push({ kind, line, a, b: b || a });
  let line = 1,
    buck = 0;
  T.way.forEach(([from, kind], n) => {
    const a = from * T.mile,
      z = (T.way[n + 1] ? T.way[n + 1][0] : T.miles) * T.mile,
      step = { town: 230, climb: 205, bog: 186, river: 168, top: 240, wood: 200, down: 196, field: 205 }[kind],
      last = n === T.way.length - 1;
    for (let x = a + (n ? 60 : 420); x + step < z - (last ? 420 : 40); x += step) {
      const was = line,
        go = dice() < ({ town: 0.5, bog: 0.72, river: 0.8, down: 0.72 }[kind] || 0.62);
      if (go) line = was === 1 ? (dice() < 0.5 ? 0 : 2) : dice() < 0.8 ? 1 : was;
      const rest = [0, 1, 2].filter(q => q !== line),
        both = dice() < ({ town: 0.1, climb: 0.45, top: 0.2, wood: 0.6, down: 0.62, field: 0.4 }[kind] || 1);
      cols.push({ a: x, line });
      if (kind === 'bog') rest.forEach(q => add('bog', q, x + 16, x + step - 6));
      else if (kind === 'river') rest.forEach(q => add('water', q, x + 14, x + step - 4));
      else {
        const what = {
            town: ['barrel'],
            climb: n > 3 ? ['sheep', 'sheep', 'gorse'] : ['gorse', 'rock', 'gorse'],
            top: ['gorse', 'rock'],
            wood: ['log', 'log', 'rock'],
            down: ['rock', 'rock', 'gorse'],
            field: ['sheep', 'gorse', 'log'],
          }[kind],
          hit = both ? rest : [go && was !== line ? was : rest[dice() < 0.5 ? 0 : 1]];
        hit.forEach((q, i) =>
          add(what[Math.floor(dice() * what.length)].replace('barrel', 'log'), q, x + step * 0.62 + i * 14),
        );
      }
      /* buckets: black ones for runners, yellow ones for horses */
      if (++buck % 6 === 0) add(dice() < 0.66 ? 'black' : 'yellow', line, x + step * 0.3);
      else if (buck % 6 === 3 && kind !== 'bog' && kind !== 'river') {
        add('yellow', line, x + step * 0.28);
        const near = line === 1 ? (dice() < 0.5 ? 0 : 2) : 1;
        add('black', near, x + step * 0.28);
      }
    }
  });
  return { list: list.sort((a, b) => a.a - b.a), cols };
};
export const makeHorse = (dice = Math.random) => {
  const T = HORSE,
    me = { me: true, d: 0, v: 0, row: 1 },
    e = {
      me,
      line: 1,
      t: 0,
      legs: 1,
      surge: 0,
      trip: 0,
      bump: 0,
      end: '',
      news: [],
      count: { clean: 0, all: 0, black: 0, yellow: 0, trips: 0, bumps: 0, surges: 0, wet: 0 },
      run: 0,
      best: 0,
      on: '',
    },
    G = hoGround(dice);
  e.ground = G.list;
  e.cols = G.cols;
  let at = 0,
    col = 0,
    spoilt = false,
    soak = 0;
  e.horses = T.horses.map(([name, coat, mane, pace, vet, silks], i) => ({
    who: i,
    name,
    coat,
    mane,
    pace,
    vet,
    silks,
    d: -150 - i * 90,
    v: 0,
    row: [1, 0, 2][i],
    line: [1, 0, 2][i],
    wait: 0,
    checked: false,
  }));
  e.move = way => {
    if (e.end || e.bump > 0) return false;
    const to = Math.max(0, Math.min(2, e.line + way));
    if (to === e.line) return false;
    e.line = to;
    return true;
  };
  e.go = () => {
    if (e.end || e.surge > 0 || e.trip > 0 || e.bump > 0) return '';
    if (e.legs < T.surge.cost) return 'empty';
    e.legs -= T.surge.cost;
    e.surge = T.surge.secs;
    e.count.surges++;
    return 'surge';
  };
  /* the thing under the runner now */
  const under = () => {
    const q = Math.round(me.row);
    return e.ground.find(g => g.line === q && (g.kind === 'bog' || g.kind === 'water') && me.d > g.a && me.d < g.b);
  };
  const step = dt => {
    e.t += dt;
    const was = me.d,
      w = T.way[hoWay(me.d)];
    e.legs = Math.min(1, e.legs + T.rest * dt);
    me.row += Math.sign(e.line - me.row) * Math.min(Math.abs(e.line - me.row), dt / T.swap);
    const g = under(),
      wet = g ? g.kind : '';
    if (wet && !e.on) e.news.push(wet);
    e.on = wet;
    if (wet) {
      e.count.wet += dt;
      soak += dt;
      if (soak > 0.16) spoilt = true;
    }
    let v = w[3] * (wet ? T.slow[wet] : 1);
    if (e.surge > 0) {
      e.surge = Math.max(0, e.surge - dt);
      v *= 1 + T.surge.plus * (wet ? 0.3 : 1);
    }
    if (e.trip > 0) {
      e.trip = Math.max(0, e.trip - dt);
      v *= T.slow.trip[0];
    }
    if (e.bump > 0) {
      e.bump = Math.max(0, e.bump - dt);
      v *= T.slow.bump[0];
    }
    me.v += (v - me.v) * Math.min(1, dt * 7);
    me.d += me.v * T.speed * dt;
    /* a horse in front on the same line is in the way */
    for (const h of e.horses)
      if (
        h.d > me.d &&
        h.d - me.d < 128 &&
        h.d - was >= 126 &&
        Math.abs(h.row - me.row) < 0.5 &&
        h.v < me.v &&
        !h.wait
      ) {
        me.d = Math.max(was, h.d - 128);
        e.stuck = h;
      }
    while (e.ground[at] && e.ground[at].a <= me.d) {
      const q = e.ground[at++];
      if (Math.abs(q.line - me.row) > 0.55) continue;
      if (HO_TRIPS[q.kind]) {
        e.trip = T.slow.trip[1];
        e.surge = 0;
        e.count.trips++;
        spoilt = true;
        q.hit = e.t;
        e.news.push(q.kind);
      } else if (q.kind === 'black') {
        e.legs = Math.min(1, e.legs + T.bucket);
        e.count.black++;
        q.hit = e.t;
        e.news.push('black');
      } else if (q.kind === 'yellow') {
        e.count.yellow++;
        q.hit = e.t;
        e.news.push('yellow');
      }
    }
    while (e.cols[col + 1] && e.cols[col + 1].a <= me.d) {
      col++;
      e.count.all++;
      if (spoilt) e.run = 0;
      else {
        e.count.clean++;
        e.run++;
        e.best = Math.max(e.best, e.run);
        if (e.run % 8 === 0) {
          e.legs = Math.min(1, e.legs + 0.12);
          e.news.push('flow');
        }
      }
      spoilt = false;
      soak = 0;
    }
    if (e.t >= T.late && !e.off) {
      e.off = true;
      e.news.push('off');
    }
    e.near = null;
    for (const h of e.horses) {
      if (!e.off || h.done) {
        if (h.done) h.d += T.speed * 0.9 * dt;
        continue;
      }
      if (h.wait > 0) {
        h.wait -= dt;
        h.v = 0;
        if (h.wait <= 0) {
          h.wait = 0;
          e.news.push('vetted' + h.who);
        }
        continue;
      }
      const gap = me.d - h.d;
      let v = T.way[hoWay(h.d)][4] * h.pace * (1 + Math.max(-0.035, Math.min(0.05, (gap - 260) / 16000)));
      if (h.held > 0) {
        h.held -= dt;
        v = Math.min(v, me.v * 0.8);
      }
      /* coming up from behind: it picks a line, usually the runner's, and keeps to it. The runner has to get out of the way. */
      if (gap > 0 && gap < 480 && v > me.v * 0.96 && !h.call) {
        h.call = e.t;
        const wide = !['bog', 'river'].includes(T.way[hoWay(me.d + 200)][1]),
          clear = e.cols[Math.min(e.cols.length - 1, col + 2)].line;
        h.line = wide
          ? dice() < 0.8
            ? e.line
            : Math.floor(dice() * 3)
          : clear === 1
            ? dice() < 0.5
              ? 0
              : 2
            : 2 - clear;
        e.news.push('horse' + h.who);
      }
      if (gap < -260 || gap > 620) h.call = 0;
      if (gap < -200 && dice() < dt * 0.5) h.line = Math.max(0, Math.min(2, h.line + (dice() < 0.5 ? 1 : -1)));
      h.row += Math.sign(h.line - h.row) * Math.min(Math.abs(h.line - h.row), dt * 2.2);
      if (h.call && gap > 0 && (!e.near || gap < me.d - e.near.d)) e.near = h;
      /* side by side, the rider steers round a runner who drifts across */ if (Math.abs(gap) < 96 && h.line === e.line)
        h.line = e.line === 1 ? (h.row < 1 ? 0 : 2) : 1;
      h.v += (v - h.v) * Math.min(1, dt * 3);
      const before = h.d;
      h.d += h.v * T.speed * dt;
      if (me.d - before > 96 && me.d - h.d <= 96 && Math.abs(h.row - me.row) < 0.55 && h.v > me.v) {
        h.d = me.d - 98;
        h.held = 1;
        h.v = me.v * 0.6;
        if (!(e.bump > 0)) {
          e.bump = T.slow.bump[1];
          e.surge = 0;
          e.count.bumps++;
          spoilt = true;
          e.news.push('bump');
          e.line = me.row < 1 ? 1 : me.row > 1 ? 1 : dice() < 0.5 ? 0 : 2;
        }
      }
      if (!h.checked && h.d >= T.vet * T.mile) {
        h.checked = true;
        h.wait = h.vet;
        h.call = 0;
        e.news.push('vet' + h.who);
      }
      if (h.d >= hoLong) h.done = e.t;
    }
    if (me.d >= hoLong) {
      me.done = e.t - dt + (dt * (hoLong - was)) / (me.d - was);
      e.end = 'done';
    }
  };
  e.step = dt => {
    while (dt > 1e-6 && !e.end) {
      const k = Math.min(dt, 1 / 60);
      step(k);
      dt -= k;
    }
  };
  e.after = dt => {
    e.t += dt;
    me.d += T.speed * 0.8 * dt;
    for (const h of e.horses) {
      h.d += (h.wait > 0 ? 0 : T.speed * 1.2) * dt;
      if (!h.done && h.d >= hoLong) h.done = e.t;
    }
  };
  e.place = () => 1 + e.horses.filter(h => (me.done ? h.done && h.done < me.done : h.done || h.d > me.d)).length;
  e.clock = () => Math.round((me.done || e.t) * T.clock);
  e.clean = () => (e.count.all ? e.count.clean / e.count.all : 1);
  e.table = () =>
    [
      { me: true, t: me.done || e.t },
      ...e.horses.map(h => ({ who: h.who, t: h.done || e.t + (hoLong - h.d) / (T.speed * 1.22) })),
    ]
      .sort((a, b) => a.t - b.t)
      .map(q => ({ ...q, t: q.t * T.clock }));
  return e;
};

/* ---------- the drawing ---------- */
export const HO_ROWS = [324, 357, 394],
  hoRow = r => {
    const a = Math.max(0, Math.min(1, Math.floor(r)));
    return HO_ROWS[a] + (HO_ROWS[a + 1] - HO_ROWS[a]) * (r - a);
  },
  hoSize = r => 0.98 + r * 0.1,
  hoX = w => Math.min(w * 0.27, 330),
  HO_FONT = '"Barlow Condensed","Arial Narrow",sans-serif';
/* how high the course is, from 0 to 1, as [mile, height]. It draws the map, and tips the ground up and down. */
const HO_HIGH = [
  [0, 0.04],
  [1.4, 0.1],
  [4.6, 0.62],
  [7.2, 0.5],
  [8.2, 0.4],
  [10.4, 0.92],
  [11.8, 0.84],
  [14.2, 0.7],
  [16.4, 0.95],
  [19.2, 0.14],
  [20.2, 0.06],
  [22, 0.04],
];
const hoHigh = m => {
  let i = 0;
  while (i < HO_HIGH.length - 2 && m > HO_HIGH[i + 1][0]) i++;
  const [a, x] = HO_HIGH[i],
    [b, y] = HO_HIGH[i + 1],
    k = Math.max(0, Math.min(1, (m - a) / (b - a)));
  return x + (y - x) * k * k * (3 - 2 * k);
};
const HO_LEAN = { town: 0, climb: -0.085, bog: 0, river: 0, top: 0, wood: 0.012, down: 0.105, field: 0 };
const hoTilt = d => {
  const at = HORSE.way.map(q => q[0] * HORSE.mile);
  let v = 0;
  for (let i = 0; i < at.length; i++) {
    const s = k => {
      k = Math.max(0, Math.min(1, k));
      return k * k * (3 - 2 * k);
    };
    v += (HO_LEAN[HORSE.way[i][1]] - (i ? HO_LEAN[HORSE.way[i - 1][1]] : 0)) * s((d - at[i] + 100) / 240);
  }
  return v;
};

/* a horse and rider, facing right, standing on (x, y). ph: the gallop. pose: 'run', 'stand' or 'eat'. q: { coat, mane, silks, tag } */
const drawHorse = (c, x, y, s, ph, q, pose = 'run', rider = true) => {
  const run = pose === 'run',
    dark = tint(q.coat, 0.72),
    lit = tint(q.coat, 1.18),
    leg = (hx, hy, p, back, f) => {
      const a = run ? 0.78 * Math.sin(p) : back ? 0.04 : -0.02,
        b = run ? Math.max(0, Math.cos(p)) * (back ? 1.05 : 1.5) + 0.12 : 0.02,
        k = [hx + Math.sin(a) * 27, hy + Math.cos(a) * 27],
        e = [k[0] + Math.sin(a - b) * 27, k[1] + Math.cos(a - b) * 27];
      limb(c, [hx, hy], k, back ? 13 : 11, f);
      limb(c, k, e, 6.4, f);
      limb(c, mix(k, e, 0.55), e, 6.8, q.sock || f);
      c.save();
      c.translate(...e);
      c.rotate(-(a - b) * 0.8);
      poly(
        c,
        [
          [-4, -2],
          [3.4, -2],
          [6.4, 5],
          [-5, 5],
        ],
        '#1d1613',
      );
      c.restore();
    };
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  disc(c, 0, 1, 56, '#00000033', 8);
  if (run) {
    c.translate(0, -3 - 5 * Math.abs(Math.sin(ph * 0.5 + 0.4)));
    c.rotate(Math.sin(ph) * 0.045);
  }
  leg(-34, -56, ph + 0.9, true, dark);
  leg(30, -56, ph + 3.5, false, dark);
  /* the tail */ {
    const f = run ? Math.sin(ph) * 7 : Math.sin(ph) * 9,
      o = run ? 1 : 0;
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(-47, -76);
      c.bezierCurveTo(
        -62 - o * 8,
        -82 + i * 2,
        -66 - o * 18,
        -60 + f * 0.4 + i * 3 - o * 8,
        -58 - o * 34 + i * 3,
        -30 + f + i * 4 - o * 26,
      );
      c.lineWidth = 7 - i;
      c.strokeStyle = i % 2 ? tint(q.mane, 1.3) : q.mane;
      c.stroke();
    }
  }
  /* the body: rump, back, chest and belly */ const body = () => {
    c.beginPath();
    c.moveTo(-50, -66);
    c.bezierCurveTo(-50, -86, -26, -86, -12, -80);
    c.bezierCurveTo(4, -76, 14, -80, 26, -84);
    c.bezierCurveTo(44, -82, 48, -62, 38, -50);
    c.bezierCurveTo(26, -40, -8, -42, -24, -48);
    c.bezierCurveTo(-40, -46, -50, -52, -50, -66);
    c.closePath();
  };
  /* the neck and head stretch out in a gallop, and go down to eat */
  const nod =
    pose === 'eat'
      ? 1.12 + Math.sin(ph * 2) * 0.05
      : run
        ? 0.16 + Math.sin(ph + 0.6) * 0.07
        : Math.sin(ph * 0.7) * 0.03;
  const head = () => {
    c.save();
    c.translate(26, -70);
    c.rotate(nod);
    c.beginPath();
    c.moveTo(-10, -12);
    c.bezierCurveTo(4, -28, 14, -46, 26, -54);
    c.lineTo(38, -44);
    c.bezierCurveTo(32, -26, 26, -8, 14, 14);
    c.closePath();
    c.fillStyle = q.coat;
    c.fill();
    curve(c, [-2, -12], [14, -26], [27, -44], 5, lit);
    c.save();
    c.translate(29, -48);
    c.rotate(pose === 'eat' ? -0.25 : 0);
    c.beginPath();
    c.moveTo(-6, -7);
    c.quadraticCurveTo(4, -13, 13, -7);
    c.lineTo(34, 11);
    c.quadraticCurveTo(39, 17, 33, 21);
    c.quadraticCurveTo(27, 23, 22, 18);
    c.quadraticCurveTo(10, 14, -2, 9);
    c.closePath();
    c.fillStyle = q.coat;
    c.fill();
    disc(c, 32, 17, 6.4, dark, 5.4);
    disc(c, 34.4, 14.6, 1.4, '#17110f');
    if (q.blaze)
      poly(
        c,
        [
          [10, -7],
          [15, -5],
          [34, 10],
          [31, 12],
        ],
        q.blaze,
      );
    limb(c, [27, 20], [33, 20.6], 1, '#17110f');
    poly(
      c,
      [
        [-5, -7],
        [-2, -20],
        [4, -10],
      ],
      q.coat,
    );
    poly(
      c,
      [
        [1, -9],
        [6, -21],
        [9, -8],
      ],
      dark,
    );
    disc(c, 11, -1, 2.7, '#17110f');
    disc(c, 11.9, -1.9, 0.8, '#fff');
    /* the bridle */ limb(c, [3, -10], [7, 11], 2, '#2a1a14');
    limb(c, [21, 0], [16, 15], 2, '#2a1a14');
    limb(c, [5, 2], [19, 7], 1.6, '#2a1a14');
    c.restore();
    /* the mane */ for (let i = 0; i < 7; i++) {
      const k = i / 6,
        mx = -8 + 34 * k,
        my = -14 - 44 * k + 6 * Math.sin(k * 3),
        w = run ? 13 + 5 * Math.sin(ph * 1.5 + i) : 8;
      c.beginPath();
      c.moveTo(mx + 2, my - 3);
      c.quadraticCurveTo(mx - w, my - 6 + (run ? 0 : 6), mx - w - 3, my + (run ? 5 : 15));
      c.lineWidth = 6;
      c.strokeStyle = i % 2 ? tint(q.mane, 1.3) : q.mane;
      c.stroke();
    }
    if (rider) limb(c, [44, -34], [4, -24], 1.6, '#2a1a14');
    c.restore();
  };
  head();
  body();
  c.fillStyle = q.coat;
  c.fill();
  c.save();
  body();
  c.clip();
  disc(c, -20, -82, 34, lit, 9);
  disc(c, 0, -40, 50, dark, 9);
  disc(c, 34, -64, 10, lit, 13);
  if (q.dapple) for (let i = 0; i < 16; i++) disc(c, -44 + rnd(i) * 80, -80 + rnd(i + 30) * 34, 3.4, q.dapple, 2.8);
  c.restore();
  leg(-38, -56, ph, true, q.coat);
  leg(34, -56, ph + 2.7, false, q.coat);
  /* the saddle, the number and the rider */ poly(
    c,
    [
      [-20, -83],
      [14, -82],
      [12, -56],
      [-18, -56],
    ],
    q.silks,
  );
  limb(c, [-18, -57], [12, -57], 2, '#fff');
  if (q.tag) {
    box(c, -14, -78, 22, 18, '#fff', 3);
    OLY_TEXT(c, q.tag, -3, -63.5, 17, '#24102f');
  }
  c.beginPath();
  c.moveTo(-18, -84);
  c.quadraticCurveTo(-3, -78, 14, -87);
  c.lineWidth = 7;
  c.strokeStyle = '#3a2118';
  c.stroke();
  if (rider) {
    const up = run ? 4 + 3 * Math.sin(ph + 1) : 0,
      hip = [-6, -92 - up],
      neck = run ? [13, -118 - up] : [-1, -124],
      hand = run ? [38, -100] : [22, -98],
      knee = [12, -82 - up * 0.3],
      foot = [2, -58];
    limb(c, foot, [9, -56], 6, '#17131f');
    limb(c, hip, knee, 11, '#f4f0e6');
    limb(c, knee, foot, 8, '#17131f');
    limb(c, hip, neck, 17, q.silks);
    limb(c, mix(hip, neck, 0.3), mix(hip, neck, 0.62), 17.6, '#ffffff');
    star(c, ...mix(hip, neck, 0.46), 5, q.silks);
    const el = [(neck[0] + hand[0]) / 2 - 1, (neck[1] + hand[1]) / 2 + 9];
    limb(c, neck, el, 7, q.silks);
    limb(c, el, hand, 6, q.silks);
    disc(c, ...hand, 3.4, q.skin || '#e8b48c');
    const hx = neck[0] + 7,
      hy = neck[1] - 11;
    disc(c, hx + 1, hy + 2, 8.4, q.skin || '#e8b48c');
    c.beginPath();
    c.arc(hx, hy, 10, Math.PI * 0.96, TAU * 1.01);
    c.closePath();
    c.fillStyle = q.silks;
    c.fill();
    limb(c, [hx + 6, hy - 1], [hx + 15, hy + 1], 3, '#17131f');
    limb(c, [hx - 7, hy], [hx + 1, hy + 9], 1.6, '#17131f');
    disc(c, hx, hy - 10, 2.4, '#fff');
  }
  c.restore();
};
export const HO_LOOKS = HORSE.horses.map(([name, coat, mane, , , silks], i) => ({
  name,
  coat,
  mane,
  silks,
  tag: String(i + 1),
  sock: ['#f4efe8', '', '#f4efe8'][i],
  blaze: ['#f4efe8', '', '#f4efe8'][i],
  dapple: i === 1 ? '#bdb6ae' : '',
  skin: ['#e8b48c', '#8a5a3c', '#f0c8a4'][i],
}));

/* ---------- the things on the ground ---------- */
export const drawSheep = (c, x, y, s, t, i = 0) => {
  const n = Math.sin(t * 5 + i) * 1.6;
  disc(c, x, y + 1, 21 * s, '#00000030', 4 * s);
  [-9, -4, 6, 11].forEach((d, k) =>
    limb(c, [x + d * s, y - 11 * s], [x + (d + (k % 2 ? n : -n)) * s, y], 3 * s, '#2b2422'),
  );
  [
    [-10, -18, 10],
    [-2, -22, 11],
    [8, -20, 10],
    [0, -15, 12],
    [-13, -13, 7],
    [12, -14, 7],
  ].forEach(([a, b, r], k) => disc(c, x + a * s, y + b * s, r * s, k % 2 ? '#fffdf5' : '#ebe5d8'));
  disc(c, x + 19 * s, y - 21 * s + n * 0.5, 7 * s, '#2b2422', 5.6 * s);
  disc(c, x + 14 * s, y - 25 * s + n * 0.5, 4 * s, '#2b2422', 2 * s);
  disc(c, x + 20.5 * s, y - 22.4 * s + n * 0.5, 1.2 * s, '#fff');
};
const drawBucket = (c, x, y, s, black, t) => {
  const f = black ? '#23202b' : '#ffd21f',
    d = black ? '#0d0b12' : '#c79400';
  disc(c, x, y + 1, 17 * s, '#00000035', 4 * s);
  poly(
    c,
    [
      [x - 15 * s, y - 25 * s],
      [x + 15 * s, y - 25 * s],
      [x + 11 * s, y],
      [x - 11 * s, y],
    ],
    f,
  );
  poly(
    c,
    [
      [x + 6 * s, y - 25 * s],
      [x + 15 * s, y - 25 * s],
      [x + 11 * s, y],
      [x + 5 * s, y],
    ],
    d,
  );
  disc(c, x, y - 25 * s, 15 * s, d, 4.6 * s);
  disc(c, x, y - 25 * s, 12.6 * s, '#7fd3f5', 3.4 * s);
  limb(c, [x - 6 * s + Math.sin(t * 3) * 2, y - 25.4 * s], [x + 4 * s, y - 25.4 * s], 1.2, '#fff');
  c.beginPath();
  c.arc(x, y - 26 * s, 15 * s, Math.PI * 1.08, Math.PI * 1.92);
  c.lineWidth = 2;
  c.strokeStyle = '#8d8898';
  c.stroke();
  if (black) {
    disc(c, x + 1 * s, y - 16.5 * s, 2.5 * s, '#fff');
    limb(c, [x - 1 * s, y - 13 * s], [x - 3 * s, y - 8 * s], 2.4 * s, '#fff');
    limb(c, [x - 3 * s, y - 8 * s], [x + 1.4 * s, y - 3.4 * s], 2 * s, '#fff');
    limb(c, [x - 3 * s, y - 8 * s], [x - 6 * s, y - 4 * s], 2 * s, '#fff');
    limb(c, [x - 1 * s, y - 12 * s], [x + 4 * s, y - 10 * s], 1.8 * s, '#fff');
  } else drawShoeU(c, x, y - 11 * s, 7 * s, '#7a4a00', 2.8 * s);
};
/* a horseshoe, open at the top for luck */
const drawShoeU = (c, x, y, r, f, wide) => {
  c.beginPath();
  c.arc(x, y, r, -Math.PI * 0.3, Math.PI * 1.3);
  c.lineWidth = wide;
  c.strokeStyle = f;
  c.lineCap = 'butt';
  c.stroke();
  c.lineCap = 'round';
};
const drawGorse = (c, x, y, s) => {
  disc(c, x, y + 1, 24 * s, '#00000030', 5 * s);
  [
    [-13, -10, 12],
    [0, -16, 15],
    [13, -11, 12],
    [4, -7, 13],
  ].forEach(([a, b, r], i) => disc(c, x + a * s, y + b * s, r * s, i % 2 ? '#3f6b2c' : '#2f5522'));
  for (let i = 0; i < 15; i++)
    disc(c, x + (rnd(i) - 0.5) * 44 * s, y - 4 * s - rnd(i + 20) * 24 * s, 2.7 * s, i % 3 ? '#ffd21f' : '#ffec7a');
  for (let i = 0; i < 6; i++)
    limb(c, [x - 20 * s + i * 8 * s, y - 14 * s], [x - 23 * s + i * 9 * s, y - 27 * s - rnd(i) * 6], 1.6, '#4c7d35');
};
export const drawRock = (c, x, y, s, i = 0) => {
  disc(c, x, y + 1, 23 * s, '#00000035', 5 * s);
  poly(
    c,
    [
      [x - 21 * s, y],
      [x - 18 * s, y - 14 * s],
      [x - 6 * s, y - (24 + (i % 3) * 3) * s],
      [x + 9 * s, y - 21 * s],
      [x + 20 * s, y - 9 * s],
      [x + 21 * s, y],
    ],
    '#7d7a80',
  );
  poly(
    c,
    [
      [x - 18 * s, y - 14 * s],
      [x - 6 * s, y - (24 + (i % 3) * 3) * s],
      [x + 9 * s, y - 21 * s],
      [x + 1 * s, y - 12 * s],
    ],
    '#b4b1b8',
  );
  poly(
    c,
    [
      [x + 1 * s, y - 12 * s],
      [x + 9 * s, y - 21 * s],
      [x + 20 * s, y - 9 * s],
      [x + 21 * s, y],
      [x + 5 * s, y],
    ],
    '#5d5a62',
  );
  disc(c, x - 8 * s, y - 5 * s, 5 * s, '#8fa05a', 2.4 * s);
};
const drawLog = (c, x, y, s) => {
  disc(c, x + 2, y + 1, 26 * s, '#00000035', 4.6 * s);
  limb(c, [x - 15 * s, y - 9 * s], [x + 16 * s, y - 9 * s], 18 * s, '#6b4427');
  limb(c, [x - 14 * s, y - 13 * s], [x + 14 * s, y - 13 * s], 3, '#8f6340');
  disc(c, x + 20 * s, y - 9 * s, 6.4 * s, '#d9ae7a', 9 * s);
  disc(c, x + 20 * s, y - 9 * s, 3.4 * s, '#a87848', 5 * s);
  limb(c, [x - 5 * s, y - 16 * s], [x - 11 * s, y - 27 * s], 4 * s, '#6b4427');
  disc(c, x - 12 * s, y - 28 * s, 5 * s, '#4c8a3f', 3.4 * s);
};
export const HO_ART = {
  rock: (c, x, y, s, t, i) => drawRock(c, x, y, s, i),
  gorse: drawGorse,
  log: drawLog,
  sheep: (c, x, y, s, t, i) => drawSheep(c, x, y, s, t, i),
  black: (c, x, y, s, t) => drawBucket(c, x, y, s, true, t),
  yellow: (c, x, y, s, t) => drawBucket(c, x, y, s, false, t),
};

/* ---------- the scenery ---------- */
const HO_LAND = {
  town: ['#9c9aa0', '#8b8990'],
  climb: ['#86b04f', '#a98d5a'],
  bog: ['#93a84a', '#a9bd5c'],
  river: ['#7ea75a', '#4f93b8'],
  top: ['#94b552', '#b39a66'],
  wood: ['#5f8a45', '#94734c'],
  down: ['#8d9a5c', '#a3947e'],
  field: ['#79b84c', '#9ccb62'],
};
/* a tall fir, drawn once and used again */
const hoFirs = [];
export const hoFir = i => {
  if (!hoFirs[i]) {
    const v = document.createElement('canvas');
    v.width = 180;
    v.height = 340;
    const c = v.getContext('2d');
    c.scale(2, 2);
    c.lineCap = 'round';
    box(c, 41, 140, 8, 28, '#4d3222');
    for (let k = 5; k >= 0; k--) {
      const y = 40 + k * 21,
        r = 10 + k * 6.4;
      poly(
        c,
        [
          [45, y - 34],
          [45 + r, y],
          [45 + r * 0.5, y - 3],
          [45, y + 5],
          [45 - r * 0.5, y - 3],
          [45 - r, y],
        ],
        ['#2f6440', '#28583a', '#356e45'][(k + i) % 3],
      );
      poly(
        c,
        [
          [45, y - 34],
          [45 - r, y],
          [45 - r * 0.4, y - 4],
        ],
        '#ffffff14',
      );
    }
    hoFirs[i] = v;
  }
  return hoFirs[i];
};
/* a Welsh stone or painted house. k picks the colours. */
const drawCottage = (c, x, y, k, hh = 74) => {
  const wall = ['#f3ead6', '#e9a9a0', '#a9cfe0', '#c9c2b8', '#f4d98a', '#b8d3a6'][k % 6],
    w = 82;
  box(c, x - w / 2, y - hh, w, hh, wall);
  if (k % 6 === 3)
    for (let i = 0; i < 26; i++)
      box(
        c,
        x - w / 2 + rnd(i + k) * (w - 12),
        y - hh + rnd(i + k + 40) * (hh - 6),
        11,
        5,
        i % 2 ? '#aaa296' : '#ddd6cc',
        1.5,
      );
  poly(
    c,
    [
      [x - w / 2 - 6, y - hh],
      [x + w / 2 + 6, y - hh],
      [x + w / 2 - 6, y - hh - 27],
      [x - w / 2 + 6, y - hh - 27],
    ],
    '#4a4d5c',
  );
  for (let i = 1; i < 4; i++) limb(c, [x - w / 2 + 2, y - hh - i * 7], [x + w / 2 - 2, y - hh - i * 7], 0.8, '#646878');
  [-1, 1].forEach(d => {
    box(c, x + d * 27 - 8, y - hh - 40, 14, 18, '#8d6a58');
    box(c, x + d * 27 - 6, y - hh - 45, 4, 6, '#c47a4e');
    [y - hh + 10, y - hh + 40].forEach((q, j) => {
      if (hh < 70 && j) return;
      box(c, x + d * 24 - 9, q, 18, 20, '#fff');
      box(c, x + d * 24 - 7, q + 2, 14, 16, '#5b7a92');
      limb(c, [x + d * 24, q + 2], [x + d * 24, q + 18], 1.4, '#fff');
      if (j)
        [0, 1, 2].forEach(z =>
          disc(c, x + d * 24 - 6 + z * 6, q + 21, 3.4, ['#e0313f', '#ff8fb4', '#ffd23d'][(z + k) % 3]),
        );
    });
  });
  box(c, x - 8, y - 32, 16, 32, ['#c8202f', '#1f4f8f', '#12704a'][k % 3], 2);
  disc(c, x + 4.5, y - 15, 1.4, '#ffd23d');
};
/* the hotel on the square where the race was thought of. The name is made up. */
const drawInn = (c, x, y, s = 1, lit = 0) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  box(c, -92, -124, 184, 124, '#f6efe0');
  [-92, 88].forEach(k => box(c, k, -124, 6, 124, '#3a3f4c'));
  poly(
    c,
    [
      [-102, -124],
      [102, -124],
      [84, -158],
      [-84, -158],
    ],
    '#474b5a',
  );
  [-52, 0, 52].forEach(k => {
    poly(
      c,
      [
        [k - 20, -136],
        [k + 20, -136],
        [k, -166],
      ],
      '#f6efe0',
    );
    limb(c, [k - 22, -135], [k, -168], 3, '#3a3f4c');
    limb(c, [k + 22, -135], [k, -168], 3, '#3a3f4c');
    box(c, k - 6, -152, 12, 13, lit ? '#ffd98a' : '#5b7a92');
  });
  [-74, 74].forEach(k => box(c, k - 8, -178, 16, 30, '#8d6a58'));
  [-66, -24, 24, 66].forEach((k, i) => {
    box(c, k - 13, -112, 26, 28, '#3a3f4c');
    box(c, k - 11, -110, 22, 24, lit ? '#ffd98a' : '#6f90a8');
    limb(c, [k, -110], [k, -86], 1.6, '#fff');
    limb(c, [k - 11, -98], [k + 11, -98], 1.6, '#fff');
    if (i % 3 === 0) {
      box(c, k - 15, -46, 30, 34, '#3a3f4c');
      box(c, k - 13, -44, 26, 30, lit ? '#ffd98a' : '#6f90a8');
      limb(c, [k, -44], [k, -14], 1.6, '#fff');
    }
  });
  box(c, -78, -76, 156, 21, '#7a1424', 3);
  OLY_TEXT(c, 'THE OLD DROVER INN', 0, -59.6, 19, '#ffe9a8', 148);
  box(c, -17, -46, 34, 46, '#3a3f4c');
  box(c, -14, -43, 28, 43, '#12704a', 2);
  disc(c, 8, -21, 2, '#ffd23d');
  [-30, 30].forEach(k => {
    disc(c, k, -48, 8, '#3f7d35', 7);
    for (let i = 0; i < 6; i++) disc(c, k - 7 + i * 3, -50 + (i % 2) * 5, 2.4, ['#e0313f', '#ff8fb4', '#fff'][i % 3]);
  });
  c.restore();
};
export const drawBunting = (c, x0, x1, y, sag, t, seed = 0) => {
  c.beginPath();
  c.moveTo(x0, y);
  c.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y);
  c.lineWidth = 1.6;
  c.strokeStyle = '#f4f0e6';
  c.stroke();
  const n = Math.max(4, Math.round((x1 - x0) / 22));
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n,
      X = x0 + (x1 - x0) * k,
      Y = y + sag * 4 * k * (1 - k),
      q = Math.sin(t * 5 + i + seed) * 2;
    poly(
      c,
      [
        [X - 7, Y],
        [X + 7, Y],
        [X + q, Y + 15],
      ],
      ['#c8202f', '#ffffff', '#12924a', '#ffd23d'][(i + seed) % 4],
    );
  }
};
/* a red dragon in outline on the Welsh colours */
export const drawWales = (c, x, y, s, t) => {
  limb(c, [x, y], [x, y - 92 * s], 3 * s, '#e9e4da');
  const wv = k => Math.sin(t * 5 - k * 4) * 3 * k * s;
  c.save();
  for (let h = 0; h < 2; h++) {
    c.beginPath();
    for (let i = 0; i <= 8; i++) c.lineTo(x + i * 6 * s, y - 92 * s + h * 15 * s + wv(i / 8));
    for (let i = 8; i >= 0; i--) c.lineTo(x + i * 6 * s, y - 77 * s + h * 15 * s + wv(i / 8));
    c.closePath();
    c.fillStyle = h ? '#12924a' : '#fff';
    c.fill();
  }
  const X = x + 24 * s,
    Y = y - 77 * s + wv(0.5);
  [
    [
      [-13, 7],
      [-9, 0],
      [-2, -2],
      [4, -3],
      [8, -8],
      [14, -8],
      [16, -4],
      [11, -3],
      [8, 1],
      [5, 4],
      [8, 9],
      [3, 8],
      [0, 4],
      [-5, 5],
      [-6, 10],
      [-10, 9],
    ],
    [
      [-6, -1],
      [-10, -11],
      [-3, -8],
      [0, -12],
      [3, -5],
    ],
  ].forEach(p =>
    poly(
      c,
      p.map(([a, b]) => [X + a * s, Y + b * s]),
      '#d3202f',
    ),
  );
  c.beginPath();
  c.moveTo(X - 11 * s, Y + 5 * s);
  c.quadraticCurveTo(X - 20 * s, Y + 2 * s, X - 16 * s, Y - 6 * s);
  c.lineWidth = 2 * s;
  c.strokeStyle = '#d3202f';
  c.stroke();
  c.restore();
};
/* everything behind the running lines, and the lines themselves. d: where the runner is. X: where that is on the screen. */
const drawWales22 = (c, w, d, t, X, G, live) => {
  const M = HORSE.mile,
    at = q => X + (q - d),
    mile = d / M,
    high = hoHigh(mile),
    tilt = hoTilt(d),
    g = c.createLinearGradient(0, 0, 0, 300);
  [
    [0, '#3f9be0'],
    [0.6, '#a9dcf2'],
    [1, '#eaf6e6'],
  ].forEach(([a, f]) => g.addColorStop(a, f));
  c.fillStyle = g;
  c.fillRect(0, 0, w, 430);
  disc(c, w * 0.8, 104, 46, '#fff6c050');
  disc(c, w * 0.8, 104, 27, '#fff3b0');
  along(w, d * 0.03 + t * 4, 300, 100, (x, i) => cloud(c, x, 96 + rnd(i) * 40, 0.7 + rnd(i + 4) * 0.6));
  /* two rows of hills. They sink as the runner climbs. */ const hill = (y, r, f, a, b) => {
    c.beginPath();
    c.moveTo(0, 430);
    for (let x = 0; x <= w + 16; x += 16) {
      const q = x + d * r;
      c.lineTo(x, y - a * Math.sin(q / 190) - b * Math.sin(q / 83 + 1) - 5 * Math.sin(q / 31));
    }
    c.lineTo(w + 16, 430);
    c.closePath();
    c.fillStyle = f;
    c.fill();
  };
  hill(212 + high * 34, 0.05, '#8db3c0', 26, 14);
  hill(240 + high * 24, 0.12, '#86ad7e', 22, 12);
  along(w, d * 0.12, 46, 30, (x, i) => {
    if (rnd(i) > 0.45) {
      const q = x + d * 0.12,
        y = 252 + high * 24 - 22 * Math.sin(q / 190) - 12 * Math.sin(q / 83 + 1);
      if (rnd(i + 5) > 0.7) {
        disc(c, x, y, 2.6, '#fff', 2);
        disc(c, x + 7, y + 2, 2.6, '#fff', 2);
      } else disc(c, x, y, 7 + rnd(i) * 5, '#5f8a5a', 5);
    }
  });
  hill(270 + high * 10, 0.3, '#74a05a', 10, 7);
  c.save();
  c.translate(X, 360);
  c.rotate(tilt);
  c.translate(-X, -360);
  /* the ground, one stretch at a time */
  HORSE.way.forEach(([from, kind], n) => {
    const a = at(from * M),
      z = at((HORSE.way[n + 1] ? HORSE.way[n + 1][0] : HORSE.miles + 9) * M);
    if (a > w + 90 || z < -90) return;
    const x0 = Math.max(-90, n ? a : -90),
      x1 = Math.min(w + 90, z),
      [land, path] = HO_LAND[kind];
    poly(
      c,
      [
        [x0 + 14, 284],
        [x1 + 14, 284],
        [x1 - 26, 560],
        [x0 - 26, 560],
      ],
      land,
    );
    poly(
      c,
      [
        [x0 + 8, 306],
        [x1 + 8, 306],
        [x1 - 14, 420],
        [x0 - 14, 420],
      ],
      path,
    );
    if (kind === 'river') {
      for (let i = 0; i < 26; i++) {
        const p = ((((rnd(i) * 900 - d - t * 34) % 900) + 900) % 900) - 60;
        if (p > x0 && p < x1 - 20)
          limb(
            c,
            [p, 312 + rnd(i + 9) * 104],
            [p + 16 + rnd(i + 3) * 18, 312 + rnd(i + 9) * 104],
            2,
            i % 3 ? '#a8dcf0' : '#ffffffb0',
          );
      }
      limb(c, [x0 + 10, 304], [x1 + 10, 304], 5, '#d8cfa0');
    }
  });
  /* faint marks between the three lines */ along(w, d, 46, 60, (x, i) => {
    const k = HORSE.way[hoWay(Math.max(0, d + x - X))][1];
    if (k !== 'river' && k !== 'bog') [341, 376].forEach(y => limb(c, [x, y], [x + 18, y], 2, '#ffffff45'));
  });
  /* what stands behind the path, each kind of country with its own */
  along(w, d, 92, 160, (x, i) => {
    const p = d + x - X,
      m = p / M,
      k = m < 0 ? 'town' : HORSE.way[hoWay(p)][1],
      r = rnd(i),
      y = 304;
    if (m > 21.35 || Math.abs(m - HORSE.vet) < 0.42) return;
    if (k === 'town') {
      if (Math.abs(m - 0.5) > 0.24) drawCottage(c, x, y, Math.floor(r * 60), 62 + rnd(i + 2) * 34);
    } else if (k === 'climb' || k === 'field') {
      if (i % 3 === 0) {
        [
          [0, -46, 24],
          [-17, -36, 17],
          [18, -37, 18],
        ].forEach(([a, b, q], j) => {
          if (!j) limb(c, [x, y], [x, y - 30], 7, '#5b4030');
          disc(c, x + a, y + b, q, j ? '#4f8a3e' : '#5d9a48');
        });
      } else if (r > 0.5) drawSheep(c, x, y - 8, 0.62, t, i);
      limb(c, [x - 46, y - 6], [x + 46, y - 6], 11, '#8f8c88');
      for (let j = 0; j < 7; j++)
        disc(c, x - 40 + j * 13, y - 7 - (j % 2) * 4, 6.4, j % 3 ? '#a9a6a2' : '#c4c1bc', 4.4);
    } else if (k === 'bog') {
      for (let j = 0; j < 7; j++) {
        const X1 = x - 40 + j * 13;
        if ((i + j) % 3) {
          limb(c, [X1, y], [X1 + Math.sin(t * 2 + j) * 2, y - 16 - rnd(i + j) * 9], 1.4, '#7d8a3a');
          disc(c, X1 + Math.sin(t * 2 + j) * 2, y - 19 - rnd(i + j) * 9, 3.4, '#fdfdf6');
        } else disc(c, X1, y - 5, 11, '#9a5fa0', 7);
      }
      if (r > 0.8) {
        limb(c, [x, y], [x, y - 44], 4, '#5b4030');
        limb(c, [x, y - 34], [x - 15, y - 52], 3, '#5b4030');
        limb(c, [x, y - 38], [x + 12, y - 55], 2.6, '#5b4030');
      }
    } else if (k === 'river') {
      drawGorse(c, x, y - 2, 0.8);
      if (i % 2)
        for (let j = 0; j < 8; j++) limb(c, [x + 30 + j * 4, y], [x + 28 + j * 5, y - 24 - rnd(j) * 14], 2, '#5f8a3e');
    } else if (k === 'wood') {
      [0, 46].forEach((o, j) => {
        const q = rnd(i * 2 + j),
          hh = 170 + q * 60;
        c.drawImage(hoFir((i + j + 90) % 3), x + o - hh * 0.265, y + 4 - hh, hh * 0.53, hh);
      });
    } else if (k === 'down') {
      if (r > 0.35) drawRock(c, x, y, 1 + rnd(i + 6) * 1.1, Math.abs(i));
      else drawGorse(c, x, y, 1.1);
    } else if (r > 0.5) drawGorse(c, x, y, 0.9);
    else disc(c, x, y - 4, 22, '#9a5fa0', 9);
  });
  /* the crowds: in the square, at each river, at the halfway hill, and at the finish */ if (
    typeof crossStrip === 'function'
  )
    for (const [a, b] of [
      [0.05, 1.1],
      [7.5, 8],
      [10.62, 10.84],
      [11.3, 11.7],
      [19.5, 20],
      [21.3, 22.4],
    ])
      for (let q = a * M, i = 0; q < b * M; q += 50, i++) {
        const x = at(q);
        if (x > -110 && x < w + 90) c.drawImage(crossStrip(Math.floor(t * 3 + i * 0.5) & 1, i % 10), x, 247, 54, 69);
      }
  /* the square, with the hotel */ {
    const x = at(M * 0.5);
    if (x > -260 && x < w + 260) {
      drawInn(c, x, 304, 0.98);
      drawWales(c, x - 118, 304, 1.2, t);
      drawWales(c, x + 122, 304, 1.2, t + 1);
    }
    for (let i = -2; i < 6; i++) {
      const a = at(i * 190);
      if (a > -200 && a < w + 10) drawBunting(c, a, a + 190, 196, 14, t, i + 4);
    }
  }
  /* the vet check */ {
    const x = at(HORSE.vet * M + 26);
    if (x > -260 && x < w + 260) {
      poly(
        c,
        [
          [x - 90, 304],
          [x - 90, 238],
          [x - 50, 206],
          [x + 30, 206],
          [x + 70, 238],
          [x + 70, 304],
        ],
        '#f7f7f2',
      );
      for (let i = 0; i < 4; i++)
        poly(
          c,
          [
            [x - 90 + i * 40, 238],
            [x - 70 + i * 40, 238],
            [x - 40 + i * 20, 206],
            [x - 50 + i * 20, 206],
          ],
          '#12924a',
        );
      box(c, x - 78, 244, 136, 25, '#12704a', 3);
      OLY_TEXT(c, 'VET CHECK', x - 10, 264, 24, '#fff', 126);
      [
        [x - 62, 0],
        [x + 44, 2],
      ].forEach(([p, z], j) => {
        limb(c, [p, 304], [p, 284], 9, '#2b3f6b');
        limb(c, [p, 286], [p, 268], 14, '#f4f4f0');
        disc(c, p, 259, 7.6, j ? '#8a5a3c' : '#e8b48c');
        disc(c, p, 254, 7.6, j ? '#2b1a14' : '#b5622c', 4);
        limb(c, [p + 5, 273], [p + 17, 268 + Math.sin(t * 4 + z) * 3], 5, '#f4f4f0');
      });
    }
  }
  /* a wooden sign where each stretch begins */ HORSE.way.forEach(([from, , name], n) => {
    if (!n) return;
    const x = at(from * M + 30);
    if (x < -90 || x > w + 90) return;
    limb(c, [x, 306], [x, 238], 6, '#5b3d22');
    c.font = `800 20px ${HO_FONT}`;
    const k = c.measureText(name).width + 22;
    box(c, x - k / 2, 222, k, 29, '#8a5a34', 4);
    box(c, x - k / 2 + 2, 224, k - 4, 25, '#a8713f', 3);
    OLY_TEXT(c, name, x, 243, 20, '#fff8e0');
  });
  /* the mile posts */ for (let m = Math.max(1, Math.floor(mile) - 1); m < 22; m++) {
    const x = at(m * M);
    if (x > -30 && x < w + 30) {
      limb(c, [x, 308], [x, 282], 5, '#f4f0e6');
      box(c, x - 13, 268, 26, 19, '#c8202f', 3);
      OLY_TEXT(c, String(m), x, 284, 18, '#fff');
    }
  }
  /* the ground on each line */
  const near = G ? G.ground.filter(q => q.b > d - X - 130 && q.a < d + w - X + 130) : [],
    edge = [306, 341, 376, 420];
  for (const q of near)
    if (q.kind === 'bog') {
      const x0 = at(q.a) - 2,
        x1 = at(q.b) + 4,
        y0 = edge[q.line] + 1,
        y1 = edge[q.line + 1] - 1;
      c.beginPath();
      c.roundRect(x0, y0, x1 - x0, y1 - y0, 14);
      c.fillStyle = '#4b331d';
      c.fill();
      c.beginPath();
      c.roundRect(x0 + 5, y0 + 4, x1 - x0 - 10, y1 - y0 - 9, 11);
      c.fillStyle = '#5f4225';
      c.fill();
      for (let i = 0; i < 7; i++) {
        const x = x0 + 14 + rnd(i + q.a) * (x1 - x0 - 30),
          y = y0 + 8 + rnd(i + q.a + 7) * (y1 - y0 - 16);
        if (i % 2) disc(c, x, y, 9, '#9fc0cc90', 2.4);
        else {
          const z = (t * 0.8 + rnd(i + q.a)) % 1;
          c.beginPath();
          c.arc(x, y, 1.5 + z * 4, 0, TAU);
          c.lineWidth = 1.3;
          c.strokeStyle = `rgba(205,170,120,${1 - z})`;
          c.stroke();
        }
      }
      for (let i = 0; i < 3; i++) limb(c, [x0 + 8 + i * 4, y0 + 8], [x0 + 4 + i * 5, y0 - 5], 1.6, '#6f8a3e');
    }
  /* the stepping stones are wherever the clear line goes */
  if (G)
    G.cols.forEach((q, i) => {
      if (q.a < d - X - 260 || q.a > d + w - X + 60 || HORSE.way[hoWay(q.a + 20)][1] !== 'river') return;
      const z = G.cols[i + 1] && HORSE.way[hoWay(G.cols[i + 1].a)][1] === 'river' ? G.cols[i + 1].a : q.a + 150;
      for (let p = q.a + 6, j = 0; p < z + 14; p += 33, j++) {
        const x = at(p),
          y = HO_ROWS[q.line] + 1,
          k = 17 + rnd(p) * 3;
        disc(c, x, y + 5, k + 2, '#2f6a8a80', 8);
        disc(c, x, y + 2, k, '#7f7c84', 7.4);
        disc(c, x, y - 1, k, '#c2bfc6', 6.4);
        disc(c, x - 4, y - 2, k * 0.5, '#dedbe0', 2.6);
      }
    });
  /* the finish */ {
    const x = at(hoLong);
    if (x > -240 && x < w + 240) {
      for (let r = 0; r < 12; r++)
        for (let q = 0; q < 2; q++)
          box(c, x - 8 + q * 9 - r * 1.7, 306 + r * 9.5, 9, 9.5, (r + q) % 2 ? '#17131f' : '#fff');
      limb(c, [x + 4, 306], [x + 4, 176], 9, '#c8202f');
      box(c, x - 88, 160, 184, 42, '#c8202f', 6);
      box(c, x - 84, 164, 176, 34, '#12924a', 4);
      OLY_TEXT(c, 'FINISH', x + 4, 192, 34, '#fff');
      drawBunting(c, x - 260, x - 88, 176, 12, t);
      drawBunting(c, x + 96, x + 270, 176, 12, t, 2);
    }
  }
  if (live) live(c, near, at);
  /* the front edge of the path */ along(w, d * 1.25, 38, 30, (x, i) => {
    const p = d + x - X,
      k = HORSE.way[hoWay(Math.max(0, p))][1];
    if (k !== 'town')
      limb(c, [x, 436], [x + 5 * Math.sin(t * 2 + i), 418 - rnd(i) * 8], 3, i % 2 ? '#4f8a3e' : '#6fa04a');
  });
  c.restore();
};
/* the runner, the horses and everything they can trip over, from the far line to the near one. q: { legs, look, pose, tm, hop } */
export const drawHorseRace = (c, w, X, e, q) => {
  const d = e.me.d,
    tm = q.tm;
  drawWales22(c, w, d, tm, X, e, (c, near, at) => {
    const all = [
      ...near.filter(n => HO_ART[n.kind]).map(n => ({ row: n.line, n })),
      ...e.horses.map(h => ({ row: h.wait > 0 ? -0.4 : h.row, h })),
      { row: e.me.row, me: true },
    ].sort((a, b) => a.row - b.row || (a.n ? -1 : 1));
    for (const o of all) {
      if (o.n) {
        const n = o.n,
          x = at(n.a),
          y = HO_ROWS[n.line],
          s = hoSize(n.line);
        if ((n.kind === 'black' || n.kind === 'yellow') && n.hit) {
          const k = (e.t - n.hit) * 1.6;
          if (k < 1)
            for (let i = 0; i < 9; i++)
              disc(
                c,
                x + (rnd(i) - 0.5) * 90 * k,
                y - 26 - Math.sin(k * 3) * 44 * rnd(i + 4) + k * 12,
                4 * (1 - k),
                '#7fd3f5',
              );
          if (n.kind === 'black') continue;
        }
        HO_ART[n.kind](c, x, y, s, n.kind === 'sheep' ? tm : tm, Math.floor(n.a));
        continue;
      }
      if (o.h) {
        const h = o.h,
          x = X + h.d - d;
        if (x < -120 || x > w + 120) continue;
        const y = h.wait > 0 ? 312 : hoRow(h.row),
          s = 0.9 * hoSize(h.row),
          wet = !h.wait && HORSE.way[hoWay(h.d)][1];
        drawHorse(
          c,
          x,
          y,
          s,
          h.wait > 0 || h.v < 0.1 ? tm * 2 + h.who : tm * (9 + h.v * 4) + h.who * 2,
          HO_LOOKS[h.who],
          h.wait > 0 || h.v < 0.1 ? 'stand' : 'run',
        );
        if ((wet === 'bog' || wet === 'river') && h.v > 0.1)
          for (let i = 0; i < 9; i++) {
            const k = (tm * 2.4 + rnd(i + h.who * 9)) % 1;
            disc(
              c,
              x - 30 + (i % 2) * 60 - k * 36,
              y - Math.sin(k * 3.1) * (16 + rnd(i) * 32),
              4.4 * (1 - k * 0.5),
              wet === 'bog' ? '#4b331d' : '#c9ecfa',
            );
          }
        c.font = `800 15px ${HO_FONT}`;
        const k = c.measureText(h.name).width + 14;
        box(c, x - k / 2, y - 158 * s, k, 20, '#150a1be0', 6);
        OLY_TEXT(c, h.name, x, y - 158 * s + 15.4, 15, '#fff');
        continue;
      }
      const y = hoRow(e.me.row),
        s = hoSize(e.me.row) * 1.08,
        wet = e.on,
        sink = wet ? 7 : 0,
        fall = e.trip > 0 ? Math.sin((1 - e.trip / HORSE.slow.trip[1]) * Math.PI) : 0;
      disc(c, X, y + 1, 28 * s, '#0000002e', 5.4);
      c.beginPath();
      c.ellipse(X, y + 1, 31, 8, 0, 0, TAU);
      c.lineWidth = 3;
      c.strokeStyle = '#eaff3d';
      c.stroke();
      if (e.surge > 0)
        for (let i = 0; i < 9; i++) {
          const x = X - 32 - ((rnd(i) * 90 + tm * 280) % 130),
            yy = y - 108 + i * 12;
          limb(c, [x, yy], [x - 36, yy], 2.6, i % 2 ? '#eaff3dc0' : '#ffffffb8');
        }
      c.save();
      c.beginPath();
      c.rect(X - 90, y - 260, 180, 262 + (wet ? 0 : 8));
      c.clip();
      c.translate(X, y + sink - (q.hop || 0));
      c.rotate(-hoTilt(d) * 0.5 + fall * 0.5 + (e.bump > 0 ? Math.sin(e.bump * 9) * 0.14 : 0));
      drawRunner(c, 0, 0, s, q.legs, q.look, q.pose);
      c.restore();
      if (wet)
        for (let i = 0; i < 10; i++) {
          const k = (tm * 2.6 + rnd(i)) % 1;
          disc(
            c,
            X + (rnd(i + 5) - 0.6) * 60 - k * 22,
            y - Math.sin(k * 3.1) * (12 + rnd(i) * 26),
            3.6 * (1 - k * 0.5),
            wet === 'bog' ? '#4b331d' : '#d8f2fc',
          );
        }
      if (fall)
        for (let i = 0; i < 3; i++)
          star(c, X + 14 + Math.cos(tm * 9 + i * 2.1) * 22, y - 128 + Math.sin(tm * 9 + i * 2.1) * 6, 5, '#ffd23d');
    }
  });
};
/* the map along the top: the hills of the course with everybody on it */
const HO_INK = {
  town: '#a7a4ad',
  climb: '#8cc152',
  bog: '#8a5f34',
  river: '#4fb4e6',
  top: '#c7dc6a',
  wood: '#2f7a48',
  down: '#a39d94',
  field: '#7fd35a',
};
export const drawHorseMap = (c, x, y, w, e, t) => {
  box(c, x, y, w, 56, '#150a1be0', 12);
  const X = m => x + 14 + (w - 28) * Math.max(0, Math.min(1, m / HORSE.miles)),
    Y = m => y + 45 - hoHigh(m) * 24;
  HORSE.way.forEach(([a, kind], i) => {
    const b = HORSE.way[i + 1] ? HORSE.way[i + 1][0] : HORSE.miles;
    c.beginPath();
    c.moveTo(X(a), y + 50);
    for (let k = 0; k <= 8; k++) {
      const m = a + ((b - a) * k) / 8;
      c.lineTo(X(m), Y(m));
    }
    c.lineTo(X(b), y + 50);
    c.closePath();
    c.fillStyle = HO_INK[kind];
    c.fill();
  });
  {
    const v = X(HORSE.vet);
    limb(c, [v, Y(HORSE.vet)], [v, y + 12], 1.6, '#fff');
    box(c, v - 13, y + 5, 26, 13, '#fff', 3);
    OLY_TEXT(c, 'VET', v, y + 16, 12, '#12704a');
  }
  [...e.horses].reverse().forEach(h => {
    const m = Math.max(0, h.d) / HORSE.mile,
      on = e.off || h.d > 0;
    if (!on) return;
    disc(c, X(m), Y(m) - 5, 7.6, '#fff');
    disc(c, X(m), Y(m) - 5, 6.2, h.silks);
    OLY_TEXT(c, String(h.who + 1), X(m), Y(m) - 1, 11, '#fff');
  });
  const m = e.me.d / HORSE.mile;
  disc(c, X(m), Y(m) - 5, 8.4 + Math.sin(t * 6), '#24102f');
  disc(c, X(m), Y(m) - 5, 6.6, '#eaff3d');
};
/* the warning at the left edge, on the line that the horse has picked */
export const drawHorseCall = (c, y, k, t, same) => {
  const s = 1 + 0.07 * Math.sin(t * 16);
  c.save();
  c.translate(48, y - 30);
  c.scale(s * 0.84, s * 0.84);
  poly(
    c,
    [
      [-52, -21],
      [42, -21],
      [58, 0],
      [42, 21],
      [-52, 21],
    ],
    '#fff',
  );
  poly(
    c,
    [
      [-49, -18],
      [40.6, -18],
      [54, 0],
      [40.6, 18],
      [-49, 18],
    ],
    same ? '#d3202f' : '#e08a1a',
  );
  OLY_TEXT(c, 'HORSE!', -3, 9.6, 29, '#fff', 84);
  c.restore();
};

/* ---------- the picture, the medal and the outfit ---------- */
let horseArt = '';
export const horsePic = () => {
  if (!horseArt) {
    const v = document.createElement('canvas');
    v.width = 840;
    v.height = 420;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    const e = makeHorse(() => 0.4);
    e.me.d = 6.4 * HORSE.mile;
    e.me.row = 2;
    e.off = true;
    const near = e.cols.filter(q => q.a < e.me.d + 100).pop();
    e.me.row = near.line;
    [
      [-190, 0],
      [-330, 1],
      [240, 2],
    ].forEach(([o, r], i) => {
      e.horses[i].d = e.me.d + [-170, 230, -330][i];
      e.horses[i].row = [near.line ? 0 : 2, 0, 1][i];
      e.horses[i].v = 1;
    });
    drawHorseRace(c, 840, 400, e, { legs: 0.9, look: look22(), pose: 'run', tm: 1.3 });
    horseArt = v.toDataURL('image/jpeg', 0.86);
  }
  return `<img src="${horseArt}" alt="">`;
};
/* the runner on the poster wears the prize */
const look22 = () => ({
  ...CROSS_LOOKS[0].look,
  vest: HORSE_PRIZE.vest,
  shorts: HORSE_PRIZE.kit.short,
  socks: HORSE_PRIZE.kit.sock,
  hat: { style: 'horse', c: HORSE_PRIZE.kit.hat.c },
});
export const drawHorseMedal = (c, x, y, r, turn, won) => {
  c.save();
  c.translate(x, y);
  c.scale(turn, 1);
  const g = c.createLinearGradient(-r, -r, r, r);
  (won ? ['#fff3b0', '#ffc928', '#c98a08'] : ['#e4dfe8', '#cfc6d6', '#aaa0b4']).forEach((f, i) =>
    g.addColorStop(i / 2, f),
  );
  disc(c, 0, 0, r, won ? '#8f5f00' : '#8f8599');
  disc(c, 0, 0, r * 0.95, won ? '#c8202f' : '#b8aec2');
  disc(c, 0, 0, r * 0.84, won ? '#12704a' : '#cbc2d3');
  drawShoeU(c, 0, -r * 0.04, r * 0.5, won ? '#7a5200' : '#8f8599', r * 0.32);
  drawShoeU(c, 0, -r * 0.04, r * 0.5, g, r * 0.26);
  for (let i = 0; i < 7; i++) {
    const a = -0.08 * Math.PI + (i / 6) * 1.16 * Math.PI;
    disc(c, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5 - r * 0.04, r * 0.036, won ? '#7a5200' : '#776d82');
  }
  OLY_TEXT(c, '22', 0, r * 0.1, r * 0.4, won ? '#fff' : '#8f8599');
  OLY_TEXT(c, 'MILES', 0, r * 0.27, r * 0.17, won ? '#ffe9a8' : '#8f8599');
  c.restore();
};
export const horseBadges = {},
  horseBadge = won => {
    won = !!won;
    if (!horseBadges[won]) {
      const v = document.createElement('canvas');
      v.width = v.height = 240;
      const c = v.getContext('2d');
      c.lineCap = c.lineJoin = 'round';
      drawHorseMedal(c, 120, 120, 112, 1, won);
      const u = v.toDataURL();
      if (!document.fonts.check('800 20px "Barlow Condensed"')) return `<img src="${u}" alt="">`;
      horseBadges[won] = u;
    }
    return `<img src="${horseBadges[won]}" alt="">`;
  };
Object.assign(PRIZE_VESTS, {
  horse: (c, v) => {
    c.fillStyle = v.c;
    c.fillRect(-20, -46, 46, 54);
    [
      [-20, -4],
      [3, 26],
    ].forEach(([a, b], i) => {
      for (let r = 0; r < 4; r++)
        for (let k = 0; k < 2; k++) if ((r + k + i) % 2) box(c, -20 + k * 23, -46 + r * 14, 23, 14, '#12924a');
    });
    limb(c, [-20, -34], [26, -2], 5, v.d);
    drawShoeU(c, 3, -19, 6.6, '#7a5200', 5.2);
    drawShoeU(c, 3, -19, 6.6, v.e, 3.8);
  },
});
Object.assign(PRIZE_TRIMS, {
  horse: (c, q, at, w, line) => {
    line(
      [
        [0.05, 0],
        [1, 0],
      ],
      q.d,
      2.6,
    );
    line(
      [
        [1, -w],
        [1, w],
      ],
      q.e || q.d,
      2,
    );
  },
});
Object.assign(PRIZE_HATS, {
  horse: (c, dome) => {
    for (let i = 0; i < 7; i++) {
      const k = i / 6;
      c.beginPath();
      c.moveTo(2 - 14 * k, -21 + 15 * k * k);
      c.quadraticCurveTo(-10 - 12 * k, -25 + 18 * k, -13 - 11 * k, -13 + 21 * k);
      c.lineWidth = 5;
      c.strokeStyle = i % 2 ? '#2b1a14' : '#1d1210';
      c.stroke();
    }
    dome(-20, -3);
    [
      [-4, '#7a4526'],
      [6, '#8a5230'],
    ].forEach(([x, f]) => {
      poly(
        c,
        [
          [x - 4.6, -17],
          [x - 1, -34],
          [x + 5, -17],
        ],
        f,
      );
      poly(
        c,
        [
          [x - 1.8, -18],
          [x - 0.4, -28],
          [x + 2.6, -18],
        ],
        '#e8a8a0',
      );
    });
    poly(
      c,
      [
        [1, -20],
        [11.6, -7],
        [7, -6.4],
        [3, -11],
        [2, -5],
        [-2, -14],
      ],
      '#1d1210',
    );
    limb(c, [-12, -4.4], [11, -7.6], 2, '#c8202f');
    disc(c, 9.6, -7.6, 2, '#ffcf4a');
  },
});

/* ---------- the feast in the square ---------- */
const HO_FOODS = [
  (c, x, y, s, t) => {
    /* a pot of pasta */ box(c, x - 27 * s, y - 30 * s, 54 * s, 30 * s, '#c8202f', 7 * s);
    [-1, 1].forEach(d => limb(c, [x + d * 27 * s, y - 20 * s], [x + d * 35 * s, y - 20 * s], 5 * s, '#8f1220'));
    disc(c, x, y - 30 * s, 27 * s, '#8f1220', 6 * s);
    for (let i = 0; i < 7; i++) {
      c.beginPath();
      c.arc(x - 16 * s + i * 5.4 * s, y - 32 * s, 6 * s, Math.PI, TAU);
      c.lineWidth = 3 * s;
      c.strokeStyle = i % 2 ? '#ffd76a' : '#f2bd3f';
      c.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.5 + i / 3) % 1;
      c.globalAlpha = 0.5 * (1 - k);
      disc(c, x - 12 * s + i * 12 * s + Math.sin(t * 2 + i) * 4, y - 44 * s - k * 34 * s, (5 + k * 7) * s, '#fff');
      c.globalAlpha = 1;
    }
  },
  (c, x, y, s) => {
    /* a roast chicken */ disc(c, x, y - 3 * s, 32 * s, '#f4f0e6', 6 * s);
    disc(c, x, y - 17 * s, 22 * s, '#c9782c', 14 * s);
    disc(c, x - 4 * s, y - 22 * s, 13 * s, '#e6a04e', 6 * s);
    [-1, 1].forEach(d => {
      limb(c, [x + d * 15 * s, y - 18 * s], [x + d * 27 * s, y - 28 * s], 8 * s, '#b5652a');
      disc(c, x + d * 29 * s, y - 30 * s, 4 * s, '#fff3df');
    });
  },
  (c, x, y, s) => {
    /* a loaf of bread */ disc(c, x, y - 11 * s, 30 * s, '#b8702e', 13 * s);
    disc(c, x, y - 14 * s, 27 * s, '#dfa155', 10 * s);
    [-13, 0, 13].forEach(k => limb(c, [x + (k - 4) * s, y - 20 * s], [x + (k + 4) * s, y - 10 * s], 3 * s, '#fbe0ac'));
  },
  (c, x, y, s) => {
    /* fried eggs */ disc(c, x, y - 4 * s, 30 * s, '#3a3f4c', 7 * s);
    limb(c, [x + 28 * s, y - 5 * s], [x + 48 * s, y - 12 * s], 6 * s, '#23202b');
    [-11, 9].forEach(k => {
      disc(c, x + k * s, y - 7 * s, 11 * s, '#fff', 4.6 * s);
      disc(c, x + k * s, y - 9 * s, 5 * s, '#ffb52e', 3.6 * s);
    });
  },
];
/* three hungry boys: a crown for the hero, a big one with muscles, and a chef's hat for the cook */
const HO_BOYS = [
  ['#f0c8a4', '#c9a07e', '#b98a4a', 'short', '#2f6fd8', 'short', 'slim'],
  ['#e8b48c', '#bf906c', '#4a2f20', 'curly', '#c8202f', 'tall', 'strong'],
  ['#d9a47c', '#b07f5a', '#2b1a14', 'fade', '#12924a', 'mid', 'mid'],
].map(([skin, skinD, hair, style, top, h, shape], i) => ({
  vest: { id: 'hob' + i, c: top, d: '#ffffff', style: i === 1 ? 'chevron' : 'band' },
  shorts: { id: 'hop' + i, c: '#24304f', d: '#fff', style: 'side' },
  tier: 2,
  shoe: '#ffffff',
  fit: 0.8,
  g: 'm',
  age: 'child',
  h,
  shape,
  beard: 'none',
  hips: 'slim',
  bust: 'small',
  style,
  hair,
  skin,
  skinD,
}));
export const drawHorseParty = (cv, t, name, look, beat, won, words, quiet) => {
  const q = cv.getBoundingClientRect(),
    { c, w, h } = fit(cv, 640 * Math.max(1, q.height / Math.max(320, q.width) / 1.25)),
    foot = cv.nextElementSibling ? cv.nextElementSibling.offsetHeight : 0,
    fl = h - Math.max(110, ((foot + 40) * h) / Math.max(1, q.height)) - 92,
    mid = w / 2,
    b = t / beat,
    hop = z => Math.abs(Math.sin(z * Math.PI)),
    back = fl - 118,
    big = Math.min(1.25, Math.max(1, w / 480)),
    by = h * 0.1,
    still = quiet ? 0 : 1;
  const g = c.createLinearGradient(0, 0, 0, back);
  [
    [0, '#1b2a6b'],
    [0.5, '#7a4a96'],
    [0.8, '#f0805a'],
    [1, '#ffd08a'],
  ].forEach(([a, k]) => g.addColorStop(a, k));
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++)
    disc(
      c,
      rnd(i) * w,
      rnd(i + 99) * back * 0.45,
      1 + rnd(i + 7),
      `rgba(255,255,255,${0.35 + 0.35 * Math.sin(t * 2 + i)})`,
    );
  c.beginPath();
  c.moveTo(0, back + 9);
  for (let x = 0; x <= w + 20; x += 20) c.lineTo(x, back - 70 - 26 * Math.sin(x / 120 + 1) - 12 * Math.sin(x / 47));
  c.lineTo(w + 20, back + 9);
  c.closePath();
  c.fillStyle = '#54508a';
  c.fill();
  if (still)
    for (let j = 0; j < 4; j++) {
      const u = t / 2.6 + j * 0.27,
        n = Math.floor(u),
        k = u % 1;
      if (k > 0.12)
        burst(
          c,
          w * (0.08 + 0.84 * rnd(n * 7 + j)),
          by + 170 + (back - by - 320) * rnd(n * 3 + j + 50),
          (k - 0.12) / 0.88,
          60 + 30 * rnd(n + j),
          (n + j) % 4,
          ['#ffd23d', '#ff6a5c', '#7fe0a0', '#ffffff', '#7fd3f5'][(n + j) % 5],
          '#ffcf4a',
          22,
          '',
        );
    }
  /* the square */ const inn = Math.min(1.5, Math.max(1.15, w / 420));
  [-1, 1].forEach(d => {
    for (let i = 0; i < 4; i++)
      drawCottage(c, mid + d * (92 * inn + 48 + i * 90), back + 8, i * 2 + (d > 0 ? 1 : 0), 84);
  });
  drawInn(c, mid, back + 10, inn, 1);
  box(c, 0, back + 6, w, h, '#7d7680');
  for (let i = 0; i < 70; i++) {
    const y = back + 14 + rnd(i) * (h - back);
    disc(c, rnd(i + 80) * w, y, 13, i % 2 ? '#8d8690' : '#6f6873', 5);
  }
  {
    const n = Math.max(1, Math.ceil(w / 420));
    for (let i = 0; i < n; i++) {
      drawBunting(c, (i * w) / n, ((i + 1) * w) / n, by + 140, 26, t, i);
      drawBunting(c, (i * w) / n - w / n / 2, ((i + 0.5) * w) / n, by + 176, 24, t, i + 2);
    }
  }
  /* the three horses have a bucket each */ HO_LOOKS.forEach((k, i) => {
    const x = w > 700 ? mid + [-0.4, 0.4, 0.3][i] * Math.min(w, 1000) : [w * 0.12, w * 0.9, w * 0.56][i],
      y = back + [58, 52, 34][i],
      s = big * [0.9, 0.9, 0.74][i],
      f = x > mid ? -1 : 1;
    if (i === 2 && w < 700) return;
    c.save();
    c.translate(x, y);
    c.scale(f, 1);
    drawHorse(c, 0, 0, s, ((b * Math.PI) / 2) * still + i, f < 0 ? { ...k, tag: '' } : k, 'eat', false);
    drawBucket(c, 98 * s, 2, 1.25 * s, false, t);
    c.restore();
  });
  /* the banner */ const bw = Math.min(w - 36, 580);
  box(c, mid - bw / 2 - 4, by - 4, bw + 8, 98, '#ffcf4a', 10);
  box(c, mid - bw / 2, by, bw, 90, won ? '#c8202f' : '#5b4a6a', 8);
  OLY_TEXT(c, won ? `${name} beat the horses!` : 'Man v Horse', mid, by + 60, 50, '#fff', bw - 34, '#24102f');
  /* the table */ const wide = Math.min(w * 0.36, 250),
    dance = (x, y, s, i, lk, over) => {
      const part = Math.floor(b / 8) % 3,
        f = b + (i % 2) * 0.5,
        up = still * (part === 1 ? hop(b) * 8 : hop(f) * 13),
        lean = still * (part === 2 ? Math.sin((b * Math.PI) / 2 + i) * 0.14 : Math.sin(f * Math.PI) * 0.06);
      c.save();
      c.translate(x, y - up);
      c.rotate(lean);
      drawRunner(c, 0, 0, s, part === 1 ? b * Math.PI + i : b * Math.PI, lk, part === 1 ? 'run' : 'win');
      if (over) over(s);
      c.restore();
    };
  const chef = s => {
    c.save();
    c.translate(0, -118 * s);
    [
      [-9, -18, 9],
      [0, -24, 11],
      [10, -18, 9],
    ].forEach(([x, y, r]) => disc(c, x * s, y * s, r * s, '#fff'));
    box(c, -11 * s, -18 * s, 23 * s, 14 * s, '#f2f2ee', 2);
    c.restore();
  };
  HO_BOYS.forEach((k, i) => {
    const x = mid + (i - 1) * wide * 1.02 + (i === 1 ? wide * 0.52 : 0) + (i === 2 ? wide * 0.1 : 0);
    dance(
      x,
      fl + 2,
      big * [1.12, 1.3, 1.2][i],
      i,
      i === 0 ? { ...k, hat: { style: 'crown', c: '#ffcf33' } } : k,
      i === 2 ? chef : null,
    );
  });
  dance(mid - wide * 0.42, fl + 26, big * 1.24, 3, { ...look, fit: 1 });
  if (won) {
    const fall = Math.max(0, 1 - t / 0.9);
    drawHorseMedal(
      c,
      w > 760 ? mid + bw / 2 + 74 : mid,
      (w > 760 ? by + 44 : by + 146) - fall * fall * h,
      w > 760 ? 56 : 44,
      calm ? 1 : Math.cos(t * 1.6),
      true,
    );
  }
  {
    const top = fl + 44,
      n = Math.max(5, Math.round(w / 88));
    box(c, 0, top, w, 9, '#5b2a1c');
    box(c, 0, top + 9, w, 62, '#12704a');
    for (let i = 0; i * 34 < w + 30; i++)
      poly(
        c,
        [
          [i * 34 - 17, top + 9],
          [i * 34 + 17, top + 9],
          [i * 34, top + 28],
        ],
        i % 2 ? '#fff' : '#c8202f',
      );
    box(c, 0, top, w, 6, '#8a4630');
    OLY_TEXT(c, 'FEED THE BEASTS!', mid, top + 62, 36, '#fff', w - 40, '#24102f');
    for (let i = 0; i < n; i++)
      HO_FOODS[i % 4](c, (w * (i + 0.5)) / n, top + 2 - still * hop(b + i * 0.25) * 6, 1, t + i);
  }
  if (words) {
    c.font = `800 25px ${HO_FONT}`;
    const k = Math.min(w - 20, c.measureText(words).width + 36),
      y = w > 760 ? by + 112 : by + 200;
    box(c, mid - k / 2, y, k, 34, '#eaff3d', 17);
    OLY_TEXT(c, words, mid, y + 25, 25, '#24102f', k - 22);
  }
  if (still)
    for (let i = 0; i < 70; i++) {
      const y = (rnd(i) * h + t * (50 + rnd(i + 3) * 60)) % h;
      c.save();
      c.translate(rnd(i + 20) * w + Math.sin(t + i) * 14, y);
      c.rotate(t * 3 + i);
      box(c, -4, -2.4, 8, 5, ['#c8202f', '#fff', '#12924a', '#ffd23d'][i % 4]);
      c.restore();
    }
};
/* if the recorded song cannot be loaded, these play instead */
PARKSONGS.horse = {
  key: 55,
  steps: 194,
  lead: 'accordion',
  chordal: 'guitar',
  scale: FOLK,
  chords: '11741147',
  kick: 'x..x..x.x..x.xx.',
  snare: '....x..x....x...',
  hat: 'x.xxx.x.x.xxx.xx',
  low: '1..1.1.5..1.5.8.',
  comp: '..x..x....x..x..',
  tune: [
    '1.3.5.5.4.3.1...',
    '3.5.a.5.3.1.3...',
    '7.b.7.6.5.4.2...',
    '4.5.6.4.a.6.4...',
    '1.3.5.a.b.a.5...',
    'a.a.5.3.5.3.1...',
    '7.6.5.4.5.6.7...',
    'a.5.3.5.a---....',
  ],
};
PARKSONGS.horseparty = {
  ...PARKSONGS.horse,
  key: 60,
  steps: 200,
  scale: MAJOR,
  chords: '14151451',
  lead: 'accordion',
  chordal: 'pluck',
};

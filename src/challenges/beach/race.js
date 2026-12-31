/* THE WOBBLY BEACH RUN: how far can you get along the sand without falling over? The keys are the ones made famous by QWOP (Bennett Foddy, 2008): Q and W swing the thighs, and O and P bend the knees. The physics, the beach and the drawing here are Word Runner's own.
   The buttons and the pages are in page.js, and the settings are in settings.js (BEACH). */
import { TAU, along, box, cloud, disc, drawRunner, limb, poly, rnd, star } from '../../drawing/art.js';
import { MAJOR, PARKSONGS } from '../../sound/tunes.js';
import { OLY_TEXT } from '../olympic/race.js';

/* ---------- the physics ----------
   Five solid parts joined at the hips and the knees: the body, two thighs and two shins with feet. The muscles turn the joints, the sand pushes back, and gravity does the rest. Metres, kilograms and seconds, with y going up and angles anticlockwise from standing straight. */
export const makeBeach = (tune = {}) => {
  const T = { ...BEACH.body, ...tune },
    H = 1 / 120,
    body = (m, len, x, y) => ({ m, im: 1 / m, ii: 12 / (m * len * len * 1.15), x, y, a: 0, vx: 0, vy: 0, w: 0 });
  const hipY = 0.92,
    torso = body(T.mass[0], 0.8, 0, hipY + 0.36),
    thR = body(T.mass[1], 0.46, 0, hipY - 0.225),
    shR = body(T.mass[2], 0.5, 0, hipY - 0.675),
    thL = body(T.mass[1], 0.46, 0, hipY - 0.225),
    shL = body(T.mass[2], 0.5, 0, hipY - 0.675),
    parts = [torso, thR, shR, thL, shL];
  /* p and q: where the joint is on each part. lo and hi: how far it bends. */
  const joint = (A, B, p, q, lo, hi, power) => ({ A, B, p, q, lo, hi, power, speed: 0, ix: 0, iy: 0, im: 0, il: 0 }),
    HIP = [-0.75, 1.25],
    KNEE = [-2.1, -0.04];
  const joints = [
      joint(torso, thR, [0, -0.36], [0, 0.225], ...HIP, T.hip),
      joint(torso, thL, [0, -0.36], [0, 0.225], ...HIP, T.hip),
      joint(thR, shR, [0, -0.225], [0, 0.225], ...KNEE, T.knee),
      joint(thL, shL, [0, -0.225], [0, 0.225], ...KNEE, T.knee),
    ],
    [hipR, hipL, kneeR, kneeL] = joints;
  /* the points that can touch the sand: [part, x, y, how thick, what it is] */
  const touch = [
    [shR, -0.07, -0.23, 0.02, 'foot'],
    [shR, 0.17, -0.23, 0.02, 'foot'],
    [shL, -0.07, -0.23, 0.02, 'foot'],
    [shL, 0.17, -0.23, 0.02, 'foot'],
    [shR, 0, 0.2, 0.06, 'knee'],
    [shL, 0, 0.2, 0.06, 'knee'],
    [torso, 0, 0.56, 0.12, 'head'],
    [torso, 0.02, 0.2, 0.12, 'back'],
    [torso, 0, -0.33, 0.1, 'seat'],
  ].map(([B, x, y, r, what]) => ({ B, x, y, r, what, n: 0, f: 0 }));
  const e = {
    parts,
    joints,
    touch,
    t: 0,
    keys: { Q: false, W: false, O: false, P: false },
    over: false,
    far: 0,
    best: 0,
    steps: 0,
    feet: [0, 0],
    news: [],
    mark: 0,
    since: 0,
  };
  /* start leaning into the first step */
  torso.a = -T.lean;
  {
    const set = (th, sh, s, k) => {
      th.a = s;
      th.x = Math.sin(s) * 0.225;
      th.y = hipY - Math.cos(s) * 0.225;
      const kx = Math.sin(s) * 0.45,
        ky = hipY - Math.cos(s) * 0.45;
      sh.a = s + k;
      sh.x = kx + Math.sin(sh.a) * 0.225;
      sh.y = ky - Math.cos(sh.a) * 0.225;
    };
    set(thR, shR, -0.12, -0.12);
    set(thL, shL, 0.22, -0.12);
    torso.x = Math.sin(T.lean) * 0.36;
    torso.y = hipY + Math.cos(T.lean) * 0.36;
    const low = Math.min(
      ...touch.map(q => {
        const c = Math.cos(q.B.a),
          s = Math.sin(q.B.a);
        return q.B.y + s * q.x + c * q.y - q.r;
      }),
    );
    parts.forEach(b => (b.y -= low));
  }
  const rot = (b, p) => {
    const c = Math.cos(b.a),
      s = Math.sin(b.a);
    return [c * p[0] - s * p[1], s * p[0] + c * p[1]];
  };
  e.at = (b, x, y) => {
    const r = rot(b, [x, y]);
    return [b.x + r[0], b.y + r[1]];
  };
  const push = (b, r, x, y, k) => {
    b.vx += k * x * b.im;
    b.vy += k * y * b.im;
    b.w += k * (r[0] * y - r[1] * x) * b.ii;
  };
  const step = () => {
    const K = e.keys;
    hipR.speed = ((K.Q ? 1 : 0) - (K.W ? 1 : 0)) * T.hipSpeed;
    hipL.speed = -hipR.speed;
    kneeR.speed = ((K.P ? 1 : 0) - (K.O ? 1 : 0)) * T.kneeSpeed;
    kneeL.speed = -kneeR.speed;
    for (const b of parts) {
      b.vy -= T.gravity * H;
      b.w *= 1 - 0.3 * H;
    }
    /* a little help with staying upright, so that it is hard but not hopeless */ {
      /* and the further you go, the wobblier it gets */ const k = Math.max(T.least, 1 - Math.max(0, torso.x) / T.fade);
      torso.w += (-(torso.a + T.lean) * T.help * k - torso.w * T.calm * k) * H;
    }
    for (const j of joints) {
      j.ra = rot(j.A, j.p);
      j.rb = rot(j.B, j.q);
      const { A, B, ra, rb } = j,
        k11 = A.im + B.im + A.ii * ra[1] ** 2 + B.ii * rb[1] ** 2,
        k12 = -A.ii * ra[0] * ra[1] - B.ii * rb[0] * rb[1],
        k22 = A.im + B.im + A.ii * ra[0] ** 2 + B.ii * rb[0] ** 2,
        det = 1 / (k11 * k22 - k12 * k12);
      j.inv = [k22 * det, -k12 * det, k11 * det];
      j.bias = [((B.x + rb[0] - A.x - ra[0]) * 0.2) / H, ((B.y + rb[1] - A.y - ra[1]) * 0.2) / H];
      j.ang = B.a - A.a;
      j.mass = 1 / (A.ii + B.ii);
      j.im = 0;
      j.il = 0;
      push(B, rb, j.ix, j.iy, 1);
      push(A, ra, j.ix, j.iy, -1);
    }
    for (const q of touch) {
      q.rr = rot(q.B, [q.x, q.y]);
      q.rr = [q.rr[0], q.rr[1] - q.r];
      q.deep = -(q.B.y + q.rr[1]);
      q.on = q.deep > -0.004;
      if (!q.on) {
        q.n = q.f = 0;
        continue;
      }
      const b = q.B,
        r = q.rr;
      q.mn = 1 / (b.im + b.ii * r[0] ** 2);
      q.mf = 1 / (b.im + b.ii * r[1] ** 2);
      push(b, r, q.f, q.n, 1);
    }
    for (let i = 0; i < 14; i++) {
      for (const j of joints) {
        const { A, B, ra, rb } = j;
        /* the muscle */ let l = -(B.w - A.w - j.speed) * j.mass;
        const was = j.im;
        j.im = Math.max(-j.power * H, Math.min(j.power * H, was + l));
        l = j.im - was;
        A.w -= l * A.ii;
        B.w += l * B.ii;
        /* the end of the joint's range */ const over = j.ang < j.lo ? j.lo - j.ang : j.ang > j.hi ? j.hi - j.ang : 0;
        if (over) {
          let m = ((over * 0.2) / H - (B.w - A.w)) * j.mass;
          const h = j.il;
          j.il = over > 0 ? Math.max(0, h + m) : Math.min(0, h + m);
          m = j.il - h;
          A.w -= m * A.ii;
          B.w += m * B.ii;
        }
        const cx = -(B.vx - B.w * rb[1] - A.vx + A.w * ra[1] + j.bias[0]),
          cy = -(B.vy + B.w * rb[0] - A.vy - A.w * ra[0] + j.bias[1]),
          x = j.inv[0] * cx + j.inv[1] * cy,
          y = j.inv[1] * cx + j.inv[2] * cy;
        j.ix += x;
        j.iy += y;
        push(B, rb, x, y, 1);
        push(A, ra, x, y, -1);
      }
      for (const q of touch)
        if (q.on) {
          const b = q.B,
            r = q.rr,
            vy = b.vy + b.w * r[0],
            up = (Math.max(0, q.deep - 0.006) * 0.12) / H,
            was = q.n;
          q.n = Math.max(0, was + (up - vy) * q.mn);
          push(b, r, 0, 1, q.n - was);
          const vx = b.vx - b.w * r[1],
            f = q.f,
            top = q.n * T.grip;
          q.f = Math.max(-top, Math.min(top, f - vx * q.mf));
          push(b, r, 1, 0, q.f - f);
        }
    }
    for (const b of parts) {
      b.x += b.vx * H;
      b.y += b.vy * H;
      b.a += b.w * H;
    }
    e.t += H;
    e.far = torso.x;
    e.best = Math.max(e.best, torso.x);
    if (torso.x > e.mark + BEACH.stall.step) {
      e.mark = torso.x;
      e.since = e.t;
    }
    /* a footprint each time a foot lands */ [0, 1].forEach(k => {
      const down = touch[k * 2].on || touch[k * 2 + 1].on;
      if (down && !e.feet[k] && e.t > 0.2) {
        e.steps++;
        const p = e.at(k ? shL : shR, 0.05, -0.23);
        e.news.push(['step', p[0], k]);
      }
      e.feet[k] = down;
    });
    const hit = touch.find(q => q.on && ['head', 'back', 'seat'].includes(q.what));
    if (hit && !e.over) {
      e.over = true;
      e.how = hit.what === 'seat' ? 'seat' : torso.a > 0.2 ? 'back' : 'head';
      e.where = Math.max(0, torso.x);
      e.news.push(['fall', torso.x]);
    }
  };
  /* 'warn' or 'still' when the runner has stopped getting anywhere, and 'back' when they are going backwards */
  e.stuck = () => {
    const Z = BEACH.stall,
      idle = e.t - e.since;
    return e.over ? '' : e.best - torso.x > Z.back ? 'back' : idle > Z.end ? 'still' : idle > Z.warn ? 'warn' : '';
  };
  let left = 0;
  e.step = dt => {
    left += Math.min(dt, 0.1);
    while (left >= H) {
      step();
      left -= H;
      if (e.over && !e.flop) break;
    }
  };
  e.H = H;
  e.one = step;
  return e;
};

/* ---------- the beach ---------- */
export const BEACH_PM = 100,
  BEACH_GROUND = 366;
/* where the parts of the body are, for drawRunner. The right leg is the one nearer to us. */
const beachRag = (e, t) => {
  const [b, tr, sr, tl, sl] = e.parts,
    lean = -b.a,
    r = q => q.a + lean,
    flail = e.over ? 1 : 0,
    wave = Math.sin(t * 15) * 0.5;
  return {
    lean,
    near: [r(tr), r(sr)],
    far: [r(tl), r(sl)],
    arm: flail
      ? [2.4 + wave, 1.7 - wave]
      : [
          Math.max(-1.6, Math.min(1.9, -r(tr) * 1.25 + b.w * 0.12)),
          Math.max(-1.6, Math.min(1.9, -r(tl) * 1.25 + b.w * 0.12)),
        ],
    elbow: flail ? 0.4 : 1.25,
  };
};
const drawGull = (c, x, y, s, t) => {
  const f = Math.sin(t * 6) * 7 * s;
  [-1, 1].forEach(d => {
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + d * 9 * s, y - 9 * s - f, x + d * 22 * s, y - 2 * s - f * 0.4);
    c.lineWidth = 3.4 * s;
    c.strokeStyle = '#fff';
    c.stroke();
    limb(c, [x + d * 17 * s, y - 5 * s - f * 0.6], [x + d * 22 * s, y - 2 * s - f * 0.4], 3 * s, '#5b6474');
  });
  disc(c, x, y + 1, 6 * s, '#fff', 3.4 * s);
  poly(
    c,
    [
      [x + 5 * s, y],
      [x + 11 * s, y + 1.5 * s],
      [x + 5 * s, y + 3 * s],
    ],
    '#ff9d2e',
  );
};
const drawCrab = (c, x, y, s, t) => {
  const k = Math.sin(t * 9) * 2;
  [-1, 1].forEach(d => {
    for (let i = 0; i < 3; i++)
      limb(c, [x + d * 8 * s, y - 5 * s], [x + d * (15 + i * 3) * s, y + (i % 2 ? k : -k) * 0.5], 2 * s, '#c4381d');
    limb(c, [x + d * 9 * s, y - 9 * s], [x + d * 17 * s, y - (17 + k) * s], 2.6 * s, '#c4381d');
    disc(c, x + d * 18 * s, y - (19 + k) * s, 5 * s, '#e8512e', 4 * s);
    limb(c, [x + d * 4 * s, y - 12 * s], [x + d * 5 * s, y - 18 * s], 1.6 * s, '#c4381d');
    disc(c, x + d * 5 * s, y - 19 * s, 2.6 * s, '#fff');
    disc(c, x + d * 5 * s + 1, y - 19 * s, 1.3 * s, '#24102f');
  });
  disc(c, x, y - 8 * s, 12 * s, '#e8512e', 7.5 * s);
};
const drawCastle = (c, x, y, s) => {
  const f = '#d9a85a',
    d = '#b98840';
  box(c, x - 34 * s, y - 26 * s, 68 * s, 26 * s, f);
  [-34, 34].forEach(k => {
    box(c, x + (k - 11) * s, y - 44 * s, 22 * s, 44 * s, f);
    for (let i = 0; i < 3; i++) box(c, x + (k - 11 + i * 8) * s, y - 50 * s, 6 * s, 7 * s, f);
    box(c, x + (k + 5) * s, y - 44 * s, 6 * s, 44 * s, d);
  });
  for (let i = 0; i < 5; i++) box(c, x + (-21 + i * 9) * s, y - 31 * s, 6 * s, 6 * s, f);
  disc(c, x, y - 4 * s, 7 * s, d, 11 * s);
  limb(c, [x + 34 * s, y - 48 * s], [x + 34 * s, y - 72 * s], 2 * s, '#6b4a2e');
  poly(
    c,
    [
      [x + 34 * s, y - 72 * s],
      [x + 52 * s, y - 66 * s],
      [x + 34 * s, y - 60 * s],
    ],
    '#d3202f',
  );
};
/* one shell. won: false draws the empty outline. */
export const drawShell = (c, x, y, r, f, d, won = true) => {
  c.save();
  c.translate(x, y);
  const fan = () => {
    c.beginPath();
    c.moveTo(-r * 0.3, r * 0.72);
    c.quadraticCurveTo(-r * 1.15, r * 0.1, -r * 0.9, -r * 0.35);
    for (let i = 0; i < 5; i++) {
      const a = Math.PI + ((i + 1) / 5) * Math.PI * 0.84 + 0.25,
        b = Math.PI + ((i + 0.5) / 5) * Math.PI * 0.84 + 0.25;
      c.quadraticCurveTo(
        Math.cos(b) * r * 1.18,
        Math.sin(b) * r * 1.02 - r * 0.06,
        Math.cos(a) * r * 0.95,
        Math.sin(a) * r * 0.82,
      );
    }
    c.quadraticCurveTo(r * 1.15, r * 0.1, r * 0.3, r * 0.72);
    c.closePath();
  };
  if (!won) {
    c.setLineDash([r * 0.16, r * 0.14]);
    fan();
    c.lineWidth = r * 0.07;
    c.strokeStyle = '#8d7599';
    c.stroke();
    return c.restore();
  }
  box(c, -r * 0.42, r * 0.56, r * 0.84, r * 0.3, d, r * 0.1);
  const g = c.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.1, 0, 0, r * 1.1);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.35, f);
  g.addColorStop(1, d);
  fan();
  c.fillStyle = g;
  c.fill();
  c.lineWidth = r * 0.06;
  c.strokeStyle = d;
  c.stroke();
  for (let i = -3; i <= 3; i++)
    limb(
      c,
      [i * r * 0.06, r * 0.62],
      [Math.sin(i * 0.36) * r * 0.84, -Math.cos(i * 0.36) * r * 0.66],
      r * 0.05,
      d + '90',
    );
  c.restore();
};
const beachShells = {};
export const beachShell = (i, won) => {
  const k = i + (won ? 'y' : 'n');
  if (!beachShells[k]) {
    const v = document.createElement('canvas');
    v.width = v.height = 160;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    drawShell(c, 80, 84, 62, BEACH.shells[i][2], BEACH.shells[i][3], won);
    beachShells[k] = v.toDataURL();
  }
  return `<img src="${beachShells[k]}" alt="">`;
};
/* everything behind the runner. d: metres along the beach at the left of the picture. sun: 0 in the morning, up to 1 at sunset. */
export const drawBeach = (c, w, d, t, sun, best) => {
  const off = d * BEACH_PM,
    mix3 = (a, b) =>
      '#' +
      [1, 3, 5]
        .map(i =>
          Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - sun) + parseInt(b.slice(i, i + 2), 16) * sun)
            .toString(16)
            .padStart(2, '0'),
        )
        .join(''),
    g = c.createLinearGradient(0, 0, 0, 190);
  g.addColorStop(0, mix3('#3f9fe0', '#4a3a86'));
  g.addColorStop(0.7, mix3('#a9dcf2', '#f08a5a'));
  g.addColorStop(1, mix3('#e8f7fb', '#ffd08a'));
  c.fillStyle = g;
  c.fillRect(0, 0, w, 420);
  const sx = w * 0.72,
    sy = 58 + sun * 96;
  disc(c, sx, sy, 60, '#fff6c940');
  disc(c, sx, sy, 27, mix3('#fff3b0', '#ffe08a'));
  along(w, off * 0.015 + t * 4, 260, 90, (x, i) => cloud(c, x, 44 + rnd(i) * 50, 0.8 + rnd(i + 9) * 0.5));
  /* the sea, with a lighthouse on the rocks, boats and rolling waves */ along(w, off * 0.02, 1500, 160, x => {
    poly(
      c,
      [
        [x, 186],
        [x + 30, 166],
        [x + 90, 160],
        [x + 140, 186],
      ],
      '#6d6a78',
    );
    box(c, x + 58, 96, 24, 66, '#fff');
    [104, 128].forEach(y => box(c, x + 58, y, 24, 12, '#d3202f'));
    box(c, x + 55, 88, 30, 9, '#39415a');
    box(c, x + 61, 74, 18, 14, '#ffe98a');
    poly(
      c,
      [
        [x + 58, 74],
        [x + 70, 62],
        [x + 82, 74],
      ],
      '#d3202f',
    );
  });
  const z = c.createLinearGradient(0, 180, 0, 286);
  z.addColorStop(0, mix3('#2b7fb8', '#6a4a86'));
  z.addColorStop(1, mix3('#5fd0d0', '#e89a78'));
  c.fillStyle = z;
  c.fillRect(0, 182, w, 110);
  along(w, off * 0.04 - t * 3, 430, 80, (x, i) => {
    const y = 196 + rnd(i) * 14 + Math.sin(t * 1.4 + i) * 2;
    poly(
      c,
      [
        [x, y],
        [x + 44, y],
        [x + 36, y + 10],
        [x + 8, y + 10],
      ],
      '#fff',
    );
    limb(c, [x + 21, y], [x + 21, y - 46], 2, '#6b5a4a');
    poly(
      c,
      [
        [x + 23, y - 45],
        [x + 23, y - 4],
        [x + 46, y - 4],
      ],
      ['#ff5a3c', '#ffd23d', '#ffffff'][((i % 3) + 3) % 3],
    );
    poly(
      c,
      [
        [x + 19, y - 40],
        [x + 19, y - 4],
        [x + 2, y - 4],
      ],
      '#fff8e6',
    );
  });
  for (let r = 0; r < 5; r++)
    along(w, off * (0.05 + r * 0.03) - t * (9 + r * 5), 120 - r * 6, 60, (x, i) => {
      const y = 206 + r * 15 + Math.sin(t * 1.7 + i + r) * 2;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 18, y - 4 - r, x + 36 + r * 4, y);
      c.lineWidth = 1.4 + r * 0.5;
      c.strokeStyle = '#ffffff' + ['60', '78', '90', 'a8', 'c0'][r];
      c.stroke();
    });
  /* the edge of the water slides up and down the sand */ const tide = Math.sin(t * 0.9) * 7,
    edge = (y, f) => {
      c.beginPath();
      for (let x = 0; x <= w + 20; x += 20) c.lineTo(x, y + Math.sin((x + off * 0.3) / 60 + t * 0.7) * 5);
      c.lineTo(w + 20, 430);
      c.lineTo(0, 430);
      c.closePath();
      c.fillStyle = f;
      c.fill();
    };
  edge(280 + tide, '#fff');
  edge(287 + tide, mix3('#c9a86a', '#a87a5a'));
  edge(302, mix3('#ecd49a', '#d9a878'));
  box(c, 0, 330, w, 100, mix3('#f3dfa8', '#e2b484'));
  along(w, off, 70, 60, (x, i) => {
    c.beginPath();
    c.moveTo(x, 316 + rnd(i) * 92);
    c.quadraticCurveTo(x + 22, 311 + rnd(i) * 92, x + 46, 316 + rnd(i) * 92);
    c.lineWidth = 2;
    c.strokeStyle = '#c9a05a70';
    c.stroke();
    if (rnd(i + 5) > 0.6) disc(c, x + 8, 326 + rnd(i + 8) * 80, 2.4, i % 2 ? '#fff' : '#c98a7a', 1.8);
  });
  /* people's things on the sand */ along(w, off * 0.72, 330, 130, (x, i) => {
    const k = ((i % 5) + 5) % 5,
      y = 318;
    if (k === 0) {
      limb(c, [x + 40, y], [x + 46, y - 84], 4, '#f4f0e4');
      c.save();
      c.translate(x + 46, y - 80);
      c.rotate(0.08);
      for (let q = 0; q < 6; q++) {
        c.beginPath();
        c.moveTo(0, -22);
        c.lineTo(-54 + q * 18, 6);
        c.quadraticCurveTo(-45 + q * 18, 12, -36 + q * 18, 6);
        c.closePath();
        c.fillStyle = q % 2 ? '#fff' : ['#ff4f9a', '#2f7fd0', '#ff7a1a'][((i % 3) + 3) % 3];
        c.fill();
      }
      c.restore();
      poly(
        c,
        [
          [x + 56, y + 4],
          [x + 122, y + 4],
          [x + 112, y - 8],
          [x + 62, y - 8],
        ],
        '#5fc0ff',
      );
    } else if (k === 1) drawCastle(c, x + 50, y + 2, 0.72);
    else if (k === 2) {
      const n = ['#ff7a8a', '#5fc0ff', '#ffd23d'];
      for (let q = 0; q < 3; q++) {
        box(c, x + q * 40, y - 66, 34, 66, n[q]);
        for (let m = 0; m < 3; m++) box(c, x + 5 + q * 40 + m * 10, y - 62, 4, 60, '#ffffff70');
        poly(
          c,
          [
            [x - 3 + q * 40, y - 66],
            [x + 17 + q * 40, y - 88],
            [x + 37 + q * 40, y - 66],
          ],
          '#fff',
        );
        box(c, x + 11 + q * 40, y - 34, 13, 34, '#24305e');
      }
    } else if (k === 3) drawCrab(c, x + 40 + Math.sin(t * 0.8 + i) * 34, y + 6, 1.1, t);
    else {
      disc(c, x + 40, y - 12, 15, '#fff');
      [0, 2, 4].forEach(q => {
        c.beginPath();
        c.moveTo(x + 40, y - 12);
        c.arc(x + 40, y - 12, 15, (q * TAU) / 6, ((q + 1) * TAU) / 6);
        c.closePath();
        c.fillStyle = ['#d3202f', '#2f7fd0', '#ffd23d'][q / 2];
        c.fill();
      });
    }
  });
  /* a post every five metres, with the best run so far marked by a flag */ for (
    let m = Math.max(0, Math.floor(d / 5) * 5);
    m < d + w / BEACH_PM + 1;
    m += 5
  ) {
    const x = (m - d) * BEACH_PM;
    limb(c, [x, 344], [x, 300], 5, '#8a6a48');
    box(c, x - 26, 286, 52, 25, m && m % 50 === 0 ? '#d3202f' : '#fff', 5);
    OLY_TEXT(c, m ? m + 'm' : 'START', x, 305, 20, m && m % 50 === 0 ? '#fff' : '#24102f', 46);
  }
  if (best > 1) {
    const x = (best - d) * BEACH_PM;
    if (x > -80 && x < w + 20) {
      limb(c, [x, 350], [x, 226], 4, '#fff');
      poly(
        c,
        [
          [x, 226],
          [x + 74, 240],
          [x, 256],
        ],
        '#eaff3d',
      );
      OLY_TEXT(c, 'BEST', x + 25, 247, 17, '#24102f');
    }
  }
  for (let i = 0; i < 3; i++)
    drawGull(
      c,
      ((((rnd(i) * w * 1.3 + t * (16 + i * 7) - off * 0.06) % (w + 80)) + w + 80) % (w + 80)) - 40,
      84 + i * 26 + Math.sin(t + i * 2) * 8,
      0.8 + i * 0.15,
      t + i,
    );
};
/* the footprints, the shadow, the runner and the sand they throw up */
export const drawBeachRun = (c, w, d, e, look, t, prints, fell) => {
  prints.forEach(([x, k]) => {
    const X = (x - d) * BEACH_PM;
    if (X > -20 && X < w + 20) {
      disc(c, X, BEACH_GROUND + 3 + k * -4, 11, '#c9a05a', 2.6);
      disc(c, X + 9, BEACH_GROUND + 3 + k * -4, 4, '#c9a05a', 2.2);
    }
  });
  const [hx, hy] = e.at(e.parts[0], 0, -0.36),
    X = (hx - d) * BEACH_PM,
    Y = BEACH_GROUND - hy * BEACH_PM;
  disc(c, X + 6, BEACH_GROUND + 2, 44, '#7a5a2a40', 7);
  drawRunner(c, X, Y, BEACH_PM / 66, t * 6, { ...look, rag: beachRag(e, t) }, 'run');
  if (fell >= 0 && fell < 1.2)
    for (let i = 0; i < 34; i++) {
      const a = Math.PI * (0.08 + 0.84 * rnd(i)),
        v = 90 + rnd(i + 40) * 210,
        x = X + Math.cos(a) * v * fell,
        y = BEACH_GROUND - Math.sin(a) * v * fell + 260 * fell * fell;
      if (y < BEACH_GROUND + 4) disc(c, x, y, 3.4 * (1 - fell * 0.5), i % 3 ? '#e2bf7a' : '#c9a05a');
    }
  if (fell > 0.35)
    for (let i = 0; i < 4; i++) {
      const a = t * 4 + (i * TAU) / 4,
        h = e.at(e.parts[0], 0, 0.52),
        x = (h[0] - d) * BEACH_PM + Math.cos(a) * 26,
        y = BEACH_GROUND - h[1] * BEACH_PM - 20 + Math.sin(a) * 7;
      star(c, x, y, 6, '#ffd23d');
    }
};
let beachArt = '';
export const beachPic = () => {
  if (!beachArt) {
    const v = document.createElement('canvas');
    v.width = 840;
    v.height = 420;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    drawBeach(c, 840, 15.6, 2, 0, 0);
    const e = makeBeach(),
      l = {
        vest: VESTS[2] || VESTS[0],
        shorts: SHORTS[1] || SHORTS[0],
        tier: 0,
        fit: 0.6,
        g: 'm',
        style: 'curly',
        hair: '#5a3420',
        skin: '#e8b48c',
        skinD: '#c98f68',
        hat: { style: 'sun', c: '#ffd23d' },
        glasses: { style: 'round', c: '#ff4f9a' },
      };
    e.keys.W = e.keys.O = true;
    for (let i = 0; i < 52; i++) e.one();
    const [hx] = e.at(e.parts[0], 0, -0.36);
    drawBeachRun(c, 840, hx - 4.2, e, l, 1, [], -1);
    beachArt = v.toDataURL('image/jpeg', 0.85);
  }
  return `<img src="${beachArt}" alt="" style="height:auto;max-width:440px;margin:0 auto;border-radius:10px">`;
};
/* the tune: a sunny one with a drum on every change of legs. A bar is 2.4 seconds, which is two strides of each leg. */
PARKSONGS.beach = {
  key: 60,
  steps: 200,
  lead: 'steel',
  chordal: 'pluck',
  scale: MAJOR,
  chords: '14511451',
  kick: 'x...x...x...x...',
  snare: '................',
  hat: '..x...x...x...x.',
  low: '1...3...5...3...',
  comp: '..x...x...x...x.',
  tune: [
    '5...6...5...3...',
    '6...a...6...4...',
    '5...7...b...7...',
    'a---....5---....',
    'c...b...a...5...',
    '6...a...c...a...',
    'b...a...7...5...',
    'a---....a---....',
  ],
};

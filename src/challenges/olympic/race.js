/* THE OLYMPIC 1500m FINAL IN LONDON: the race itself, the stadium, the medal, the flags, the music and the medal ceremony. The buttons and the pages are in page.js, and the difficulty is in settings.js (OLY). */
import {
  LANES,
  PRIZE_TRIMS,
  PRIZE_VESTS,
  TAU,
  along,
  box,
  burst,
  disc,
  drawRunner,
  fit,
  limb,
  poly,
  rnd,
  sag,
  star,
} from '../../drawing/art.js';
import { MAJOR, PARKSONGS } from '../../sound/tunes.js';
import { flagShield, flagStripes } from '../camp/party.js';

/* ---------- the race ----------
   Everybody has d (metres run) and lane (0 is the inside, 3 is the outside). Nobody can run through anybody else, so a runner with somebody just in front and somebody alongside is boxed in. Going wide on a bend is further to run. */
export const olyBend = d => {
  const q = ((((d + 100) % 400) + 400) % 400) / 100;
  return q % 2 < 1 ? Math.sin(Math.PI * (q % 1)) : 0;
};
export const makeOly = (n = 9, dice = Math.random) => {
  const T = OLY,
    [lo, hi] = T.zone,
    some = ([a, b]) => a + dice() * (b - a),
    me = { me: true, d: -5, lane: 1, want: 1, v: 1 },
    e = {
      me,
      push: T.start,
      energy: 1,
      t: 0,
      end: '',
      kicked: false,
      moves: [],
      tied: false,
      box: 0,
      says: [],
      marks: 0,
      time: 0,
    },
    taps = [];
  let foot = null,
    shuffle = 5;
  /* the pack speeds up and slows down in a different way each time */
  {
    let at = 170 + dice() * 60,
      up = dice() < 0.5;
    while (at < T.bell - 130) {
      const long = 90 + dice() * 60;
      e.moves.push([at, at + long, up ? 0.045 : -0.04]);
      at += long + 60 + dice() * 60;
      up = !up;
    }
  }
  const SLOTS = [
    [0, 0],
    [-1.5, 1],
    [-6, 0],
    [-7.2, 1],
    [-12, 0],
    [-13.4, 1],
    [-18, 0],
    [-10, 2],
    [-19.5, 1],
  ];
  const order = [...Array(n).keys()]
    .map(i => [dice(), i])
    .sort((a, b) => a[0] - b[0])
    .map(q => q[1]);
  e.men = order.map((who, i) => ({
    who,
    d: [0, 0, 0, 0, -5, -5, -5, -10, -10][i],
    lane: [0, 1, 2, 3, 0, 2, 3, 0, 1][i],
    want: 0,
    v: 1,
    slot: i,
    power: some(T.rivals.power),
    kick: T.metres - some(T.rivals.kick),
    on: 0,
  }));
  const all = [me, ...e.men];
  let front = 0;
  /* one of them is always in great form */ e.men[Math.floor(dice() * n)].power = T.rivals.power[1] + 0.006;
  e.pace = d =>
    e.moves.reduce((s, [a, b, k]) => s + k * Math.max(0, Math.min(1, (d - a) / 18, (b - d) / 18)), 1) +
    (d > T.bell ? 0.035 * Math.min(1, (d - T.bell) / 60) : 0);
  const ahead = (q, lane, far) => {
      let b = null;
      for (const p of all)
        if (p !== q && Math.abs(p.lane - lane) < 0.62 && p.d > q.d && p.d - q.d < far && (!b || p.d < b.d)) b = p;
      return b;
    },
    room = (q, lane) =>
      lane >= 0 &&
      lane < T.lanes &&
      !all.some(p => p !== q && Math.abs(p.lane - lane) < 0.7 && Math.abs(p.d - q.d) < 3.3);
  e.ahead = far => ahead(me, me.lane, far);
  e.room = way => room(me, Math.round(me.want) + way);
  e.x = 50;
  e.where = () => (e.x < lo ? 'low' : e.x > hi ? 'high' : 'in');
  e.press = way => {
    if (!e.end && !e.kicked) e.push = Math.min(100, Math.max(0, e.push + way * T.press));
  };
  /* way: -1 goes in and 1 goes out. False if there is no room. */
  e.steer = way => {
    if (e.end) return false;
    const to = me.want + way;
    if (Math.abs(me.lane - me.want) > 0.5 || !room(me, to)) return false;
    me.want = to;
    return true;
  };
  e.kick = () => {
    if (e.end || e.kicked || me.d < T.bell) return false;
    e.kicked = me.d;
    e.cad = 0;
    return true;
  };
  e.tap = f => {
    if (!e.kicked || e.end) return false;
    if (f === foot && e.t - (taps[taps.length - 1] || -9) < 0.5) return false;
    foot = f;
    taps.push(e.t);
    if (taps.length > 6) taps.shift();
    return true;
  };
  e.cad = 0;
  const move = (q, v, dt) => {
    q.v = v;
    q.d += (v * T.speed * dt) / (1 + q.lane * 0.042 * olyBend(q.d));
    const z = q.want - q.lane,
      m = dt * 2.6;
    q.lane += Math.abs(z) < m ? z : Math.sign(z) * m;
  };
  const run = dt => {
    e.t += dt;
    const P = e.pace(front);
    front += P * T.speed * dt;
    if ((shuffle -= dt) < 0) {
      shuffle = 3 + dice() * 4;
      const a = Math.floor(dice() * (n - 1)),
        p = e.men.find(q => q.slot === a),
        o = e.men.find(q => q.slot === a + 1);
      if (p && o) {
        p.slot++;
        o.slot--;
      }
    }
    for (const q of e.men) {
      if (q.done) {
        q.d += q.v * T.speed * dt;
        q.v = Math.max(0.35, q.v - dt * 0.5);
        continue;
      }
      const [back, lane] = SLOTS[q.slot];
      let v;
      if (q.d < q.kick) {
        v = P + Math.max(-0.05, Math.min(0.05, (front + back - q.d) * 0.014));
        if (q.d > 40 && q.want !== lane && room(q, q.want + Math.sign(lane - q.want)))
          q.want += Math.sign(lane - q.want);
      } else {
        q.on += dt;
        const gone = q.d - q.kick;
        v =
          1.035 +
          (q.power - 0.035) * Math.min(1, q.on / 1.1) * (1 - 0.3 * Math.max(0, Math.min(1, (gone - 190) / 110)));
      }
      const b = ahead(q, q.lane, 5.5);
      if (b && b.v < v + 0.004) {
        if (q.d >= q.kick || b.me) {
          if (Math.abs(q.want - q.lane) < 0.1) {
            if (room(q, q.want + 1)) q.want++;
            else if (room(q, q.want - 1)) q.want--;
          }
        }
        if (b.d - q.d < 4.2) v = Math.min(v, b.v + (b.d - q.d - 3.5) * 0.06);
      } else if (
        q.d > q.kick &&
        q.want > 0 &&
        Math.abs(q.want - q.lane) < 0.1 &&
        olyBend(q.d) > 0.2 &&
        room(q, q.want - 1) &&
        !ahead(q, q.want - 1, 9)
      )
        q.want--;
      const was = q.d;
      move(q, v, dt);
      if (q.d >= T.metres) {
        q.done = e.t - dt + (dt * (T.metres - was)) / (q.d - was);
      }
    }
    /* the player */
    const L = T.legs,
      tuck = ahead(me, me.lane, 9),
      blocked = ahead(me, me.lane, 4.2);
    let v;
    if (e.kicked) {
      while (taps.length && e.t - taps[0] > 1.3) taps.shift();
      const c =
        taps.length > 1
          ? ((taps.length - 1) /
              Math.max(
                0.12,
                Math.max(e.t - taps[taps.length - 1] > 0.35 ? e.t - taps[0] : 0, taps[taps.length - 1] - taps[0]),
              )) *
            60
          : 0;
      e.cad += (c - e.cad) * Math.min(1, dt * 6);
      const q = Math.min(1.12, e.cad / T.need);
      v = 0.96 + (T.top + 0.04) * q;
      e.energy -= L.sprint * dt * (0.25 + 0.75 * q ** 1.6);
    } else {
      e.push = Math.max(0, e.push - T.tire * dt);
      v = 0.84 + (0.32 * e.push) / 100;
      const x = 50 + (v - P) * 330;
      e.x += (Math.min(98, Math.max(2, x)) - e.x) * Math.min(1, dt * 7);
      if (e.where() === 'in') v += 0.004;
      if (me.d > 60) {
        e.time += dt;
        if (e.where() === 'in') e.marks += dt;
      }
      e.energy -=
        dt * ((tuck ? L.tuck : L.wind) + (e.x > hi ? (e.x - hi) * L.fast : e.x < lo ? L.slow : 0) + me.lane * 0.0016);
    }
    e.tuck = !!tuck;
    e.energy = Math.min(1, e.energy);
    if (e.energy <= 0) {
      e.energy = 0;
      if (!e.tied) {
        e.tied = true;
        e.tiedAt = me.d;
      }
    }
    if (e.tied) v = Math.min(v, e.kicked ? 0.93 : 0.97);
    e.box = 0;
    if (blocked && blocked.v < v) {
      v = Math.min(v, blocked.v + (blocked.d - me.d - 3.4) * 0.06);
      e.box = room(me, me.want + 1) || room(me, me.want - 1) ? 1 : 2;
    }
    const was = me.d;
    move(me, v, dt);
    if (me.d >= T.metres) {
      me.done = e.t - dt + (dt * (T.metres - was)) / (me.d - was);
      e.end = 'done';
    }
  };
  /* small steps, so a slow screen gives the same race */
  e.step = dt => {
    while (dt > 1e-6 && !e.end) {
      const k = Math.min(dt, 1 / 60);
      run(k);
      dt -= k;
    }
  };
  e.place = () => 1 + e.men.filter(q => (me.done ? q.done && q.done < me.done : q.done || q.d > me.d)).length;
  /* everybody's time. Those still running are given the time they are heading for. */
  e.table = () =>
    all
      .map(q => ({
        me: q.me,
        who: q.who,
        t: (q.done || e.t + (T.metres - q.d) / (Math.max(0.95, q.v) * T.speed)) * T.clock,
      }))
      .sort((a, b) => a.t - b.t);
  /* after the line: let the others finish */ e.after = dt => {
    for (const q of e.men) {
      const was = q.d;
      q.d += q.v * T.speed * dt;
      if (!q.done && q.d >= T.metres) q.done = e.t + (dt * (T.metres - was)) / (q.d - was);
      if (q.done) q.v = Math.max(0.35, q.v - dt * 0.45);
    }
    e.t += dt;
    me.d += me.v * T.speed * dt;
    me.v = Math.max(0.35, me.v - dt * 0.45);
  };
  return e;
};

/* ---------- the stadium ---------- */
export const OLY_FIELD = [
    ...MILE_STARS.map(q => ({ ...q, more: { kerr: KERR_LOOK, hocker: HOCKER_LOOK }[q.more] })),
    ...OLY_MORE,
  ],
  OLY_FONT = '"Barlow Condensed","Arial Narrow",sans-serif';
export const OLYMPIANS = OLY_FIELD.map((q, i) => ({
  ...q,
  look: {
    vest: q.vest,
    shorts: SHORTS[0],
    tier: 5,
    shoe: SHOE_COLOURS[(i * 5 + 1) % 12][0],
    design: DESIGNS[(i + 3) % 8],
    fit: 1,
    g: 'm',
    style: q.hair[0],
    hair: q.hair[1],
    skin: q.skin,
    skinD: q.skinD,
    h: i % 3 ? 'tall' : 'mid',
    shape: 'slim',
    age: 'adult',
    beard: 'none',
    hips: 'slim',
    bust: 'small',
    ...q.more,
  },
}));
export const OLY_TEXT = (c, s, x, y, z, f, max = 9999, edge) => {
  c.textAlign = 'center';
  c.font = `800 ${z}px ${OLY_FONT}`;
  const m = c.measureText(s).width;
  if (m > max) c.font = `800 ${(z * max) / m}px ${OLY_FONT}`;
  if (edge) {
    c.lineJoin = 'round';
    c.lineWidth = z * 0.15;
    c.strokeStyle = edge;
    c.strokeText(s, x, y);
  }
  c.fillStyle = f;
  c.fillText(s, x, y);
};
/* the national flags, drawn simply */
export const drawNation = (c, from, x, y, w, h) => {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  const jack = (x, y, w, h) => {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    box(c, x, y, w, h, '#1b2f7a');
    [
      ['#fff', 0.24],
      ['#c8202f', 0.09],
    ].forEach(([f, k]) => {
      limb(c, [x - w * 0.1, y - h * 0.1], [x + w * 1.1, y + h * 1.1], h * k, f);
      limb(c, [x + w * 1.1, y - h * 0.1], [x - w * 0.1, y + h * 1.1], h * k, f);
    });
    [
      ['#fff', 0.34],
      ['#c8202f', 0.2],
    ].forEach(([f, k]) => {
      box(c, x, y + h * (0.5 - k / 2), w, h * k, f);
      box(c, x + w / 2 - (h * k) / 2, y, h * k, h, f);
    });
    c.restore();
  };
  if (from === 'Great Britain') jack(x, y, w, h);
  else if (from === 'Norway') {
    box(c, x, y, w, h, '#ba0c2f');
    [
      ['#fff', 0.25],
      ['#00205b', 0.125],
    ].forEach(([f, k]) => {
      box(c, x, y + h * (0.5 - k / 2), w, h * k, f);
      box(c, x + w * 0.36 - (h * k) / 2, y, h * k, h, f);
    });
  } else if (from === 'United States') {
    for (let i = 0; i < 13; i++) box(c, x, y + (h * i) / 13, w, h / 13 + 0.4, i % 2 ? '#fff' : '#b22234');
    box(c, x, y, w * 0.42, (h * 7) / 13, '#3c3b6e');
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 5; k++) disc(c, x + w * (0.05 + k * 0.08), y + h * (0.07 + r * 0.13), h * 0.022, '#fff');
  } else if (from === 'Kenya') {
    flagStripes(c, x, y, w, h);
    flagShield(c, x + w / 2, y + h / 2, h * 0.34);
  } else if (from === 'Portugal') {
    box(c, x, y, w, h, '#da291c');
    box(c, x, y, w * 0.4, h, '#046a38');
    disc(c, x + w * 0.4, y + h / 2, h * 0.22, '#ffe900');
    disc(c, x + w * 0.4, y + h / 2, h * 0.13, '#da291c');
    disc(c, x + w * 0.4, y + h / 2, h * 0.08, '#fff');
  } else if (from === 'France')
    ['#0b2f8a', '#fff', '#e0232e'].forEach((f, i) => box(c, x + (w * i) / 3, y, w / 3 + 0.5, h, f));
  else if (from === 'Australia') {
    box(c, x, y, w, h, '#012169');
    jack(x, y, w / 2, h / 2);
    [
      [0.25, 0.76, 0.11],
      [0.75, 0.2, 0.06],
      [0.63, 0.44, 0.06],
      [0.87, 0.4, 0.06],
      [0.75, 0.8, 0.06],
    ].forEach(([a, b, r]) => star(c, x + w * a, y + h * b, h * r, '#fff'));
  } else if (from === 'Spain') {
    box(c, x, y, w, h, '#c60b1e');
    box(c, x, y + h * 0.25, w, h * 0.5, '#ffc400');
    box(c, x + w * 0.22, y + h * 0.36, w * 0.1, h * 0.26, '#ad1519', 2);
  } else if (from === 'Italy')
    ['#008c45', '#f4f9ff', '#cd212a'].forEach((f, i) => box(c, x + (w * i) / 3, y, w / 3 + 0.5, h, f));
  else if (from === 'Belgium')
    ['#17131f', '#ffd90c', '#ef3340'].forEach((f, i) => box(c, x + (w * i) / 3, y, w / 3 + 0.5, h, f));
  else if (from === 'Luxembourg')
    ['#ef3340', '#fff', '#00a3e0'].forEach((f, i) => box(c, x, y + (h * i) / 3, w, h / 3 + 0.5, f));
  else if (from === 'Switzerland') {
    box(c, x, y, w, h, '#da291c');
    box(c, x + w / 2 - h * 0.31, y + h * 0.4, h * 0.62, h * 0.2, '#fff');
    box(c, x + w / 2 - h * 0.1, y + h * 0.19, h * 0.2, h * 0.62, '#fff');
  } else if (from === 'Turkey') {
    box(c, x, y, w, h, '#e30a17');
    disc(c, x + w * 0.34, y + h / 2, h * 0.26, '#fff');
    disc(c, x + w * 0.385, y + h / 2, h * 0.21, '#e30a17');
    star(c, x + w * 0.55, y + h / 2, h * 0.13, '#fff');
  }
  c.restore();
};
/* the crowd is drawn once and then moved along, which is much quicker */
const olyCrowds = [];
const olyCrowd = k => {
  if (!olyCrowds[k]) {
    const v = document.createElement('canvas');
    v.width = 1000;
    v.height = 200;
    const c = v.getContext('2d');
    c.scale(2, 2);
    for (let row = 0; row < 7; row++)
      for (let i = 0; i < 42; i++) {
        const n = row * 61 + i,
          x = (i * 11.9 + (row % 2) * 6) % 500,
          y = 8 + row * 14 + (rnd(n + k * 77) > 0.6 ? -2.6 : 0);
        disc(
          c,
          x,
          y + 7,
          5.4,
          ['#ff4f9a', '#ffd23d', '#ffffff', '#4fd6ff', '#e0313f', '#2f55c9', '#8a5ae0'][Math.floor(rnd(n) * 7)],
          6,
        );
        disc(c, x, y, 3.3, ['#e8b48c', '#8a5a3c', '#c98f68', '#5c3a28'][n % 4]);
        if (rnd(n + 9 + k * 31) > 0.82) {
          limb(c, [x - 4, y + 4], [x - 6, y - 6], 1.6, '#e8b48c');
          limb(c, [x + 4, y + 4], [x + 6, y - 6], 1.6, '#e8b48c');
        }
        if (rnd(n + 40) > 0.93) {
          limb(c, [x + 4, y + 4], [x + 6, y - 10], 1, '#ddd');
          drawNation(c, ['Great Britain', 'Kenya', 'Norway', 'France'][n % 4], x + 6, y - 11, 11, 7);
        }
      }
    olyCrowds[k] = v;
  }
  return olyCrowds[k];
};
/* London's stadium: two decks of seats under a ring of white triangles, with lights on top */
const drawOlyStands = (c, w, off, t, top, low, loud = 1) => {
  const roof = top + 30,
    k = Math.floor(t * 3 * loud) & 1;
  along(w, off * 0.1, 500, 500, x => {
    c.drawImage(olyCrowd(k), x, roof + 6, 500, 62);
  });
  {
    const g = c.createLinearGradient(0, roof, 0, roof + 70);
    g.addColorStop(0, '#0a0d2acc');
    g.addColorStop(1, '#0a0d2a20');
    c.fillStyle = g;
    c.fillRect(0, roof, w, 70);
  }
  /* the roof edge and its triangles */
  along(w, off * 0.07, 84, 84, x => {
    limb(c, [x, roof + 2], [x + 42, top], 3, '#dfe5f2');
    limb(c, [x + 42, top], [x + 84, roof + 2], 3, '#dfe5f2');
  });
  box(c, 0, roof, w, 6, '#f4f6fb');
  box(c, 0, top - 2, w, 3, '#c3cbdd');
  along(w, off * 0.07, 336, 100, x => {
    poly(
      c,
      [
        [x, top - 2],
        [x + 92, top - 2],
        [x + 46, top - 46],
      ],
      '#e9edf6',
    );
    poly(
      c,
      [
        [x + 9, top - 6],
        [x + 83, top - 6],
        [x + 46, top - 40],
      ],
      '#59658c',
    );
    for (let r = 0; r < 3; r++)
      for (let q = 0; q <= 5 - r * 2; q++)
        disc(c, x + 46 + (q - (5 - r * 2) / 2) * 12, top - 11 - r * 10, 3.8, '#fffbe2');
    const z = c.createRadialGradient(x + 46, top - 18, 6, x + 46, top - 18, 110);
    z.addColorStop(0, '#fffbe28c');
    z.addColorStop(0.3, '#fff4c030');
    z.addColorStop(1, '#fff4c000');
    c.fillStyle = z;
    c.fillRect(x - 64, top - 130, 220, 230);
  });
  /* the ribbon between the decks, then the lower deck */
  box(c, 0, roof + 66, w, 13, '#2a1a6e');
  along(w, off * 0.12 + t * 14, 190, 150, (x, i) =>
    OLY_TEXT(
      c,
      ['LONDON', '1500m FINAL', 'GO GO GO!'][((i % 3) + 3) % 3],
      x + 70,
      roof + 77,
      13,
      ['#ff4f9a', '#ffd23d', '#5fe0ff'][((i % 3) + 3) % 3],
    ),
  );
  along(w, off * 0.15, 500, 500, x => {
    c.drawImage(olyCrowd(1 - k), x, roof + 80, 500, low - roof - 92);
  });
  box(c, 0, roof + 79, w, low - roof - 90, '#0a0d2a66');
  for (let i = 0; i < 6; i++) {
    const u = t * 1.9 + i * 0.37,
      n = Math.floor(u);
    if (u % 1 < 0.12) disc(c, rnd(n * 7 + i) * w, roof + 14 + rnd(n + i * 3) * (low - roof - 30), 12, '#ffffffd0');
  }
  box(c, 0, low - 13, w, 15, '#f4f6fb');
  along(w, off * 0.2, 230, 230, (x, i) => {
    box(c, x, low - 13, 115, 15, ['#e0313f', '#2f55c9', '#ff4f9a', '#1a8f7a'][((i % 4) + 4) % 4]);
    OLY_TEXT(c, i % 2 ? 'LONDON' : '1500m', x + 57, low - 1, 13, '#fff');
  });
};
/* a flame in a bowl */
const drawCauldron = (c, x, y, s, t) => {
  limb(c, [x, y], [x, y - 40 * s], 5 * s, '#c98a4a');
  poly(
    c,
    [
      [x - 17 * s, y - 52 * s],
      [x + 17 * s, y - 52 * s],
      [x + 6 * s, y - 38 * s],
      [x - 6 * s, y - 38 * s],
    ],
    '#e0a45c',
  );
  [
    ['#ff7a1a', 1],
    ['#ffd23d', 0.62],
    ['#fff6c9', 0.3],
  ].forEach(([f, k], i) => {
    const z = Math.sin(t * 11 + i) * 4 * s;
    c.beginPath();
    c.moveTo(x - 14 * s * k, y - 52 * s);
    c.quadraticCurveTo(x - 16 * s * k, y - 74 * s * k - 8 * s, x + z, y - (52 + 46 * k) * s);
    c.quadraticCurveTo(x + 17 * s * k, y - 74 * s * k - 8 * s, x + 14 * s * k, y - 52 * s);
    c.closePath();
    c.fillStyle = f;
    c.fill();
  });
};
export const OLY_ROWS = [334, 353, 374, 397],
  olyRow = lane => {
    const a = Math.max(0, Math.min(2, Math.floor(lane)));
    return OLY_ROWS[a] + (OLY_ROWS[a + 1] - OLY_ROWS[a]) * (lane - a);
  },
  olySize = lane => 0.98 + lane * 0.045;
export const drawOlympic = (c, w, off, t, bend, X) => {
  const g = c.createLinearGradient(0, 0, 0, 200);
  g.addColorStop(0, '#0a0c2c');
  g.addColorStop(1, '#35226e');
  c.fillStyle = g;
  c.fillRect(0, 0, w, 420);
  drawOlyStands(c, w, off, t, 64, 256);
  box(c, 0, 258, w, 70, '#2f8048');
  along(w, off * 0.4, 120, 60, (x, i) => {
    if (i % 2) box(c, x, 258, 120, 66, '#358c50');
  });
  along(w, off * 0.4, 900, 60, x => drawCauldron(c, x, 304, 0.9, t));
  along(w, off * 0.55, 300, 60, (x, i) => {
    if (i % 3) return;
    box(c, x, 288, 30, 14, '#20253c', 3);
    limb(c, [x + 15, 288], [x + 15, 278], 4, '#20253c');
    box(c, x + 6, 268, 22, 12, '#39415f', 2);
    disc(c, x + 29, 274, 4, '#9fd0ff');
  });
  const edge = y => {
    c.beginPath();
    for (let x = 0; x <= w + 16; x += 16) c.lineTo(x, y + sag(x, X, bend));
  };
  edge(LANES[0]);
  c.lineTo(w + 16, 420);
  c.lineTo(0, 420);
  c.closePath();
  c.fillStyle = '#b8432a';
  c.fill();
  along(w, off, 90, 60, (x, i) =>
    box(c, x, 326 + rnd(i) * 86 + sag(x, X, bend), 34 + rnd(i + 5) * 20, 1.6, '#00000014'),
  );
  LANES.forEach((y, i) => {
    edge(y);
    c.strokeStyle = i ? '#ffffffd0' : '#fff';
    c.lineWidth = 1.6 + i * 0.5;
    c.stroke();
  });
  [0, 300, 700, 1100, 1500].forEach(m => {
    const x = X + m * PXM - off;
    if (x < -60 || x > w + 60) return;
    const u = sag(x, X, bend);
    if (m === 1500)
      for (let r = 0; r < 14; r++)
        for (let q = 0; q < 2; q++)
          box(c, x - 6 + q * 6 - r * 1.4, 321 + r * 7 + u, 6, 7, (r + q) & 1 ? '#fff' : '#24102f');
    else
      poly(
        c,
        [
          [x, 320 + u],
          [x + 5, 320 + u],
          [x - 12, 420 + u],
          [x - 20, 420 + u],
        ],
        '#fff',
      );
  });
};
/* a view from above: who is near, and where the gaps are */
export const drawOlyMap = (c, x, y, wide, e, t) => {
  const row = 12,
    h = row * 4,
    me = e.me,
    sx = (wide - 14) / 38,
    at = d => x + 7 + (d - me.d + 13) * sx,
    ly = l => y + 6 + row * (l + 0.5);
  box(c, x, y, wide, h + 12, '#150a1bd8', 10);
  box(c, x + 5, y + 6, wide - 10, h, '#a83c26', 3);
  for (let i = 1; i < 4; i++) box(c, x + 5, y + 6 + row * i - 0.5, wide - 10, 1, '#ffffff90');
  if (OLY.metres - me.d < 24) box(c, at(OLY.metres), y + 6, 3, h, '#fff');
  [-1, 1].forEach(z => {
    if (e.room(z)) {
      const l = Math.round(me.want) + z;
      box(c, at(me.d - 3.3), y + 7 + row * l, 6.6 * sx, row - 2, '#2bff8866', 3);
    }
  });
  e.men.forEach(q => {
    const z = q.d - me.d;
    if (z < -12.4 || z > 24.4) return;
    disc(c, at(q.d), ly(q.lane), 5.6, '#150a1b', 4.6);
    disc(c, at(q.d), ly(q.lane), 4.6, q.d > q.kick ? '#ff8d5a' : '#fff', 3.6);
  });
  const px = at(me.d),
    py = ly(me.lane),
    s = 1 + 0.12 * Math.sin(t * 7);
  poly(
    c,
    [
      [px - 6 * s, py - 5 * s],
      [px + 8 * s, py],
      [px - 6 * s, py + 5 * s],
    ],
    '#eaff3d',
  );
  c.lineWidth = 1.4;
  c.strokeStyle = '#24102f';
  c.stroke();
};
export const olyNth = n => n + (['th', 'st', 'nd', 'rd'][n] || 'th');
/* everybody on the track, from the far side to the near side. q: { legs, look, pose, tm, end } */
export const drawOlyPack = (c, w, X, e, q) => {
  const bend = olyBend(e.me.d),
    list = [...e.men, e.me].sort((a, b) => a.lane - b.lane || a.d - b.d);
  list.forEach(p => {
    const x = X + (p.d - e.me.d) * PXM,
      y = olyRow(p.lane) + sag(x, X, bend),
      s = olySize(p.lane);
    if (x < -70 || x > w + 70) return;
    disc(c, x, y + 1, 26 * s, '#0000002e', 5);
    if (p.me) {
      c.beginPath();
      c.ellipse(x, y + 1, 29, 7.5, 0, 0, TAU);
      c.lineWidth = 3;
      c.strokeStyle = '#eaff3d';
      c.stroke();
      drawRunner(c, x, y, s * 1.06, q.legs, q.look, q.pose);
    } else
      drawRunner(
        c,
        x,
        y,
        s,
        q.pose === 'rest' && !q.end ? p.who : q.tm * 10.2 * Math.max(0.5, p.v) + p.who * 1.7,
        OLYMPIANS[p.who].look,
        q.pose === 'rest' && !q.end ? 'rest' : 'run',
      );
  });
  /* names, on three levels so that they do not cover each other */
  const near = e.men.filter(p => Math.abs(p.d - e.me.d) < 26).sort((a, b) => a.d - b.d),
    last = [-99, -99, -99];
  near.forEach(p => {
    const x = X + (p.d - e.me.d) * PXM,
      n = OLYMPIANS[p.who].tag;
    c.font = `800 14px ${OLY_FONT}`;
    const k = c.measureText(n).width + 12,
      lv = [0, 1, 2].find(i => x - k / 2 > last[i] + 3);
    if (lv === undefined || x < -20 || x > w + 20) return;
    last[lv] = x + k / 2;
    const y = 194 - lv * 20 + Math.min(0, sag(x, X, bend));
    box(c, x - k / 2, y, k, 18, p.d > p.kick && !q.end ? '#c4381de8' : '#150a1bd8', 5);
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.fillText(n, x, y + 14);
  });
};
let olyArt = '';
export const olyPic = () => {
  if (!olyArt) {
    const v = document.createElement('canvas');
    v.width = 840;
    v.height = 420;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    drawOlympic(c, 840, 400, 1, 0, 400);
    OLYMPIANS.map((q, i) => [q, [0, 1, 0, 1, 2, 0, 1, 2, 0][i], 700 - i * 74])
      .sort((a, b) => a[1] - b[1])
      .forEach(([q, l, x], i) => drawRunner(c, x, olyRow(l), olySize(l) * 1.1, i * 1.7, q.look, 'run'));
    olyArt = v.toDataURL('image/jpeg', 0.85);
  }
  return `<img src="${olyArt}" alt="" style="height:auto;max-width:440px;margin:0 auto;border-radius:10px">`;
};

/* ---------- the medal ---------- place: 1, 2 or 3, or 0 for the empty space in the cabinet */
export const drawOlyMedal = (c, x, y, r, turn = 1, place = 1, words = ['1500m', '1500', 'FINAL']) => {
  c.save();
  c.translate(x, y);
  c.scale(Math.max(0.08, Math.abs(turn)), 1);
  if (!place) {
    disc(c, 0, 0, r * 0.96, '#fff');
    c.setLineDash([r * 0.14, r * 0.14]);
    c.lineWidth = r * 0.07;
    c.strokeStyle = '#8d7599';
    c.beginPath();
    c.arc(0, 0, r * 0.92, 0, TAU);
    c.stroke();
    c.setLineDash([]);
    OLY_TEXT(c, words[1], 0, r * 0.1, r * 0.6, '#5f4d69', r * 1.5);
    OLY_TEXT(c, words[2], 0, r * 0.52, r * 0.36, '#5f4d69', r * 1.4);
    return c.restore();
  }
  const m = OLY_MEDALS[place];
  disc(c, 0, 0, r, m.d);
  disc(c, 0, 0, r * 0.93, m.c);
  c.beginPath();
  c.arc(0, 0, r * 0.8, 0, TAU);
  c.lineWidth = r * 0.04;
  c.strokeStyle = m.d;
  c.stroke();
  [-1, 1].forEach(d => {
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 2 + d * (0.95 + i * 0.3);
      c.save();
      c.translate(Math.cos(a) * r * 0.64, Math.sin(a) * r * 0.64);
      c.rotate(a + d * 0.9);
      disc(c, 0, 0, r * 0.13, m.d, r * 0.055);
      c.restore();
    }
  });
  OLY_TEXT(c, String(place), 0, r * 0.2, r * 0.86, m.d);
  OLY_TEXT(c, words[0], 0, r * 0.52, r * 0.3, m.d);
  c.globalAlpha = 0.35;
  poly(
    c,
    [
      [-r * 0.5, -r * 0.78],
      [-r * 0.2, -r * 0.9],
      [r * 0.1, r * 0.88],
      [-r * 0.2, r * 0.84],
    ],
    '#fff',
  );
  c.restore();
};
const olyBadges = {};
export const olyBadge = (place, words, ribbon = ['#e0313f', '#2f55c9']) => {
  const key = place + (words ? words[0] : '');
  if (!olyBadges[key]) {
    const v = document.createElement('canvas');
    v.width = v.height = 240;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    if (place) {
      poly(
        c,
        [
          [70, 0],
          [108, 0],
          [136, 70],
          [104, 70],
        ],
        ribbon[0],
      );
      poly(
        c,
        [
          [170, 0],
          [132, 0],
          [104, 70],
          [136, 70],
        ],
        ribbon[1],
      );
      drawOlyMedal(c, 120, 148, 86, 1, place, words);
    } else drawOlyMedal(c, 120, 122, 108, 1, 0, words);
    const u = v.toDataURL();
    if (!document.fonts.check('800 20px "Barlow Condensed"')) return `<img src="${u}" alt="">`;
    olyBadges[key] = u;
  }
  return `<img src="${olyBadges[key]}" alt="">`;
};
/* the outfit: red and white stripes sweeping across navy, with a gold star */
PRIZE_VESTS.final = (c, v) => {
  [
    [-20, 7, v.d],
    [-11.5, 2.6, v.e],
    [-6, 5, v.d],
  ].forEach(([y, z, f]) => limb(c, [-20, y + 14], [24, y - 14], z, f));
  star(c, 4, -29, 3.6, '#ffd23d');
};
PRIZE_TRIMS.final = (c, q, at, w, line) => {
  line(
    [
      [0.35, -w],
      [0.75, w],
    ],
    q.d,
    3.4,
  );
  line(
    [
      [0.52, -w],
      [0.92, w],
    ],
    q.e,
    1.8,
  );
  line(
    [
      [0.97, -w],
      [0.97, w],
    ],
    '#ffd23d',
    1.8,
  );
};

/* ---------- the music ----------
   The ceremony is one piece: two bars of fanfare, the national anthem (God Save the King, an old tune that belongs to nobody), and then the party from bar 16. Every bar lasts two seconds. */
PARKSONGS.oly = {
  key: 62,
  steps: 204,
  lead: 'brass',
  chordal: 'synth',
  scale: MAJOR,
  chords: '66441155',
  kick: 'x...x...x...x.x.',
  snare: '....x.......x.xx',
  hat: 'x.x.x.x.x.x.x.x.',
  low: '1.1.1.8.1.1.1.8.',
  comp: 'x.....x.....x...',
  tune: [
    '6---a---c--b--a-',
    '6-..a.a.c---b---',
    '4---a---d--c--a-',
    '4-..a.a.d---c---',
    '5---c---e--d--c-',
    '5-..c.c.e---d---',
    '7---b---d--c--b-',
    'b.b.d.d.e.d.c.b.',
  ],
};
PARKSONGS.olyparty = {
  key: 67,
  steps: 240,
  bars: 40,
  anthem: true,
  lead: 'brass',
  chordal: 'piano',
  scale: MAJOR,
  chords: '14561451',
  kick: 'x...x...x...x...',
  snare: '....x.......x..x',
  hat: '..x...x...x...x.',
  low: '1.8.1.8.1.8.1.8.',
  comp: '..x..x..x...x.x.',
  tune: [
    '5.a.a-b.c-b.a.5.',
    '6.a.a-c.d-c.a.6.',
    'b.b.b-c.d-c.b.5.',
    'c.b.a.6.a---....',
    'c.c.c-d.e-d.c.a.',
    'd.c.a.c.d-..a.b.',
    'd.d.d-e.d.c.b.7.',
    'a.5.a.c.a---....',
  ],
};
/* [beat, how many beats, semitones above the key]. Three beats to a bar. The chords are one for each beat. */
export const ANTHEM = [
  [
    [0, 1, 0],
    [1, 1, 0],
    [2, 1, 2],
  ],
  [
    [0, 1.5, -1],
    [1.5, 0.5, 0],
    [2, 1, 2],
  ],
  [
    [0, 1, 4],
    [1, 1, 4],
    [2, 1, 5],
  ],
  [
    [0, 1.5, 4],
    [1.5, 0.5, 2],
    [2, 1, 0],
  ],
  [
    [0, 1, 2],
    [1, 1, 0],
    [2, 1, -1],
  ],
  [[0, 3, 0]],
  [
    [0, 1, 7],
    [1, 1, 7],
    [2, 1, 7],
  ],
  [
    [0, 1.5, 7],
    [1.5, 0.5, 5],
    [2, 1, 4],
  ],
  [
    [0, 1, 5],
    [1, 1, 5],
    [2, 1, 5],
  ],
  [
    [0, 1.5, 5],
    [1.5, 0.5, 4],
    [2, 1, 2],
  ],
  [
    [0, 1, 4],
    [1, 0.5, 5],
    [1.5, 0.5, 4],
    [2, 0.5, 2],
    [2.5, 0.5, 0],
  ],
  [
    [0, 1.5, 4],
    [1.5, 0.5, 5],
    [2, 1, 7],
  ],
  [
    [0, 0.5, 9],
    [0.5, 0.5, 5],
    [1, 1, 4],
    [2, 1, 2],
  ],
  [[0, 3, 0]],
];
export const ANTHEM_CHORDS = [
    'GEA',
    'DDD',
    'GGC',
    'GGE',
    'AGD',
    'GGG',
    'GGG',
    'GGG',
    'DDD',
    'DDD',
    'GGG',
    'GGG',
    'CGD',
    'GGG',
  ],
  ANTHEM_KEYS = { G: [0, 4, 7], E: [-3, 0, 4], A: [-3, 2, 5], D: [-5, -1, 2], C: [-3, 0, 5] },
  ANTHEM_LOW = { G: 0, E: -3, A: -10, D: -5, C: -7 };

/* ---------- the medal ceremony ----------
   four seconds of fanfare while the medals go on, then the anthem while the flags go up, and then the party. podium: the first three, each { me, name, from, look }, winner first. */
const OLY_ANTHEM = 4,
  OLY_PARTY = 32;
/* scene: a different place for the same ceremony. { champ, line, words, back(c, w, h, top, low, t, wild) } */
export const drawOlyParty = (cv, t, name, place, podium, scene = {}) => {
  const q = cv.getBoundingClientRect(),
    { c, w, h } = fit(cv, 640 * Math.max(1, q.height / Math.max(320, q.width) / 1.25)),
    foot = cv.nextElementSibling ? cv.nextElementSibling.offsetHeight : 0,
    fl = h - Math.max(110, ((foot + 30) * h) / Math.max(1, q.height)),
    mid = w / 2,
    wild = t >= OLY_PARTY,
    b = t * 2,
    hop = z => Math.abs(Math.sin(z * Math.PI)),
    CO = ['#ffd23d', '#ff4f9a', '#5fe0ff', '#ffffff', '#e0313f'],
    low = fl - 150,
    tall = h > w,
    top = low - (tall ? 200 : 190);
  if (scene.back) scene.back(c, w, h, top, low, t, wild);
  else {
    const g = c.createLinearGradient(0, 0, 0, low);
    g.addColorStop(0, '#080a28');
    g.addColorStop(1, '#3a2378');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 50; i++)
      disc(c, rnd(i) * w, rnd(i + 99) * top, 1 + rnd(i + 7), `rgba(255,255,255,${0.4 + 0.35 * Math.sin(t * 2 + i)})`);
  }
  if (wild)
    for (let j = 0; j < 7; j++) {
      const u = t / 2 + j * 0.29,
        n = Math.floor(u),
        k = u % 1;
      if (k > 0.1)
        burst(
          c,
          w * (0.06 + 0.88 * rnd(n * 7 + j)),
          h * (0.05 + 0.3 * rnd(n * 3 + j + 50)),
          (k - 0.1) / 0.9,
          80 + 40 * rnd(n + j),
          (n + j) % 4,
          CO[(n + j) % 5],
          CO[(n + j + 1) % 5],
          26,
          '',
        );
    }
  if (scene.front) scene.front(c, w, h, top, low, t, wild);
  else {
    drawOlyStands(c, w, 0, t, top, low, wild ? 2 : 0.6);
    if (!wild && t > OLY_ANTHEM) {
      c.fillStyle = '#07092480';
      c.fillRect(0, top - 50, w, low - top + 50);
      for (let i = 0; i < 90; i++)
        disc(
          c,
          rnd(i) * w,
          top + 40 + rnd(i + 200) * (low - top - 60) + Math.sin(t * 1.6 + i) * 2,
          1.8,
          `rgba(255,246,207,${0.5 + 0.5 * Math.sin(t * 3 + i * 2)})`,
        );
    }
    box(c, 0, low, w, h, '#2f8048');
    for (let i = 0; i * 120 < w; i += 2) box(c, i * 120, low, 120, h, '#358c50');
    disc(c, mid, fl - 24, Math.min(w * 0.6, 420), '#fff6cf30', 70);
    drawCauldron(c, w * (tall ? 0.1 : 0.08), low + 40, tall ? 1.1 : 1.6, t);
    drawCauldron(c, w * (tall ? 0.9 : 0.92), low + 40, tall ? 1.1 : 1.6, t + 3);
  }
  OLY_TEXT(
    c,
    place === 1 ? `${scene.champ || 'Olympic champion'}, ${name}!` : `${OLY_MEDALS[place].name} medal, ${name}!`,
    mid,
    h * 0.06 + 26,
    46,
    OLY_MEDALS[place].c,
    w - 30,
    '#24102f',
  );
  OLY_TEXT(c, scene.line || 'Olympic 1500m final, London', mid, h * 0.06 + 54, 23, '#fff', w - 30, '#24102f');
  /* the podium: the winner in the middle, second on the left and third on the right */
  const gap = Math.min(w * 0.31, 190),
    size = Math.min(1.35, Math.max(1.02, w / 520)),
    step = [0, 74, 48, 32],
    X = [0, mid, mid - gap, mid + gap];
  /* the flags go up together, with the winner's the highest */
  const up = Math.max(0, Math.min(1, (t - OLY_ANTHEM) / (OLY_PARTY - OLY_ANTHEM - 3))),
    fw = Math.min(104, w * 0.235),
    fh = fw * 0.62,
    base = low - 30,
    high = h * 0.06 + 76;
  [1, 2, 3].forEach(p => {
    const x = X[p],
      end = high + [0, 0, 26, 40][p];
    limb(c, [x - fw / 2 - 4, base], [x - fw / 2 - 4, end - 8], 3, '#dfe5f2');
    disc(c, x - fw / 2 - 4, end - 9, 4, '#ffd23d');
    const y = base - fh - 10 + (end - base + fh + 10) * up;
    c.save();
    for (let i = 0; i < 12; i++) {
      const a = i / 12,
        z = Math.sin(t * 3.4 - a * 5) * 4 * a;
      c.save();
      c.beginPath();
      c.rect(x - fw / 2 + a * fw, y - 10, fw / 12 + 0.7, fh + 20);
      c.clip();
      drawNation(c, podium[p - 1].from, x - fw / 2, y + z, fw, fh);
      c.fillStyle = `rgba(0,0,20,${0.13 + 0.13 * Math.sin(t * 3.4 - a * 5 + 1)})`;
      c.fillRect(x - fw / 2 + a * fw, y + z, fw / 12 + 0.7, fh);
      c.restore();
    }
    c.restore();
  });
  [2, 3, 1].forEach(p => {
    const q = podium[p - 1],
      x = X[p],
      y = fl - 14 - step[p],
      ph = gap * 0.96,
      at = [0, 2.8, 1.8, 0.8][p],
      worn = t > at,
      jump = wild ? hop(b * 0.5 + p * 0.2) * (q.me ? 26 : 14) : worn && t < at + 1 ? hop((t - at) * 2) * 10 : 0;
    box(c, x - ph / 2, y, ph, step[p] + 6, '#f4f6fb', 4);
    box(c, x - ph / 2, y, ph, 7, OLY_MEDALS[p].c, 3);
    OLY_TEXT(c, String(p), x, y + step[p] * 0.5 + 15, 34, '#2a1a6e');
    const pose = wild || (worn && t < at + 1.1) ? 'win' : 'rest',
      lk = {
        ...q.look,
        ...(q.me ? { fit: 1 } : {}),
        medal: worn ? { vest: { d: '#e0313f' }, medal: ['', OLY_MEDALS[p].c, OLY_MEDALS[p].d], n: p } : undefined,
      };
    c.save();
    c.translate(x, y - jump);
    if (wild && !q.me) c.rotate(Math.sin((b * Math.PI) / 2 + p) * 0.08);
    drawRunner(c, 0, 2, size * (q.me ? 1.08 : 1), wild ? b * Math.PI : 0, lk, pose);
    c.restore();
    /* the player lifts their flag */ if (q.me && wild) {
      const fy = y - jump - 176 * size,
        z = 132 * size;
      for (let i = 0; i < 12; i++) {
        const a = i / 12,
          k = Math.sin(t * 6 - a * 6) * 5;
        c.save();
        c.beginPath();
        c.rect(x - z / 2 + a * z, fy - 60, z / 12 + 0.7, 110);
        c.clip();
        drawNation(c, q.from, x - z / 2, fy - 36 + k, z, 60);
        c.restore();
      }
    }
    if (!worn && t > at - 0.8) {
      const k = (t - at + 0.8) / 0.8;
      drawOlyMedal(c, x, y - 230 * size + 120 * size * k * k, 17, Math.cos(k * 9), p, scene.words);
    }
    if (worn && t < at + 0.6) {
      const k = (t - at) / 0.6;
      c.globalAlpha = 1 - k;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        star(c, x + Math.cos(a) * 70 * k, y - 100 * size + Math.sin(a) * 70 * k, 6, OLY_MEDALS[p].c);
      }
      c.globalAlpha = 1;
    }
    c.font = `800 17px ${OLY_FONT}`;
    const tw = Math.min(gap - 4, c.measureText(q.name).width + 14);
    box(c, x - tw / 2, y + step[p] + 8, tw, 22, q.me ? '#eaff3d' : '#150a1be0', 6);
    OLY_TEXT(c, q.name, x, y + step[p] + 25, 17, q.me ? '#24102f' : '#fff', tw - 8);
  });
  if (t > OLY_ANTHEM && t < OLY_PARTY - 1) {
    const s = 'The crowd is singing the national anthem';
    c.globalAlpha = Math.min(1, t - OLY_ANTHEM, OLY_PARTY - 1 - t);
    OLY_TEXT(c, '♪  ' + s + '  ♪', mid, low + 24, 21, '#fff', w - 24, '#24102f');
    c.globalAlpha = 1;
  }
  if (wild || t < 4)
    for (let i = 0; i < (wild ? 110 : 40); i++) {
      const y = (rnd(i) * h + t * (50 + rnd(i + 3) * 60)) % h;
      c.save();
      c.translate(rnd(i + 20) * w + Math.sin(t + i) * 14, y);
      c.rotate(t * 3 + i);
      box(c, -4, -2, 8, 4, CO[i % 5]);
      c.restore();
    }
};

/* BEAT THE STEAM TRAIN: 14 miles up a Welsh valley and back, against a little steam train. The race itself (makeSteam), the valley, the engine, the brass whistle, the outfit, the music and the party. The buttons and the pages are in page.js, and the settings are in settings.js (STEAM).
   It is based on Race the Train, held at Tywyn in Wales every August since 1984. The course here is made up, and the hills are much bouncier than the real ones. */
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
import { tuPerson } from '../tube/race.js';
import { drawBunting, drawRock, drawWales, hoFir } from '../horse/race.js';
import { drawGate, drawSlip, drawSmoke } from './driver.js';
import { drawPlatform, drawThing, drawWeather } from './things.js';
import { CROSS_LOOKS, crossStrip } from '../cross/race.js';

/* ---------- the race ----------
   There is one button. Holding it makes the runner heavy, which is good going down a hill. Letting go makes them light, which is good going up and for flying off the top. Heights are in drawing units, and up is more. */
/* the hills: a list of [d, height], valley and top by turns, joined by smooth curves */
const stHills = dice => {
  const T = STEAM,
    L = T.miles * T.mile,
    list = [
      [-600, 0],
      [0, 0],
      [260, 0],
    ];
  let d = 260,
    up = true;
  const turn = T.turn * T.mile;
  /* the last stretch is flat, for the platform */
  while (d < L - T.sprint[0] - 560) {
    const m = d / T.mile,
      far = m < T.turn ? m : m - T.turn,
      hard = m < 1 ? 0 : m < T.turn ? 0.3 + (0.4 * far) / 7 : 0.55 + 0.45 * Math.min(1, far / 5),
      wide = m < 1 ? 235 : 190 + dice() * (70 + 60 * hard),
      tall = m < 1 ? 62 : 58 + dice() * (22 + 44 * hard);
    if (d < turn && d + wide * 2.2 > turn - 260) {
      list.push([turn - 220, 0], [turn + 240, 0]);
      d = turn + 240;
      up = true;
      continue;
    }
    d += up ? wide * 0.95 : wide * 1.05;
    list.push([d, up ? tall : -8 + dice() * 16]);
    up = !up;
  }
  if (!up) {
    d += 200;
    list.push([d, 0]);
  }
  list.push([L - 60, 0], [L + 2600, 0]);
  return list;
};
/* wins: how often this runner has beaten the train before. Each one puts more coal on the fire, and gets the train home a little sooner. lost: how many races they lost before the first win, which gives the driver time for tea. */
export const steamHome = (wins, lost = 0) => {
  const { home, coal, tea } = STEAM;
  if (wins) return home - Math.min(coal.most, wins) * coal.secs;
  return home + Math.min(tea.most, Math.max(0, lost - tea.from + 1) * tea.secs);
};
export const makeSteam = (dice = Math.random, wins = 0, lost = 0) => {
  const T = STEAM,
    L = T.miles * T.mile,
    hills = stHills(dice),
    e = {
      d: 0,
      y: 0,
      vx: 0,
      vy: 0,
      s: 0,
      t: 0,
      home: steamHome(wins, lost),
      air: false,
      hold: false,
      steam: 0,
      full: 0,
      turning: 0,
      back: false,
      end: '',
      news: [],
      walls: [],
      whistles: [],
      hills,
      count: {
        smooth: 0,
        thud: 0,
        walls: 0,
        whistle: 0,
        full: 0,
        land: 0,
        leaps: 0,
        gates: 0,
        slip: 0,
        bogs: 0,
        sheep: 0,
        gold: 0,
        taps: 0,
      },
      run: 0,
      best: 0,
      top: 0,
      airT: 0,
      stun: 0,
      help: 1,
      aim: null,
      tt: 0, // the train’s own clock, which runs faster when the driver is in a hurry
      hurry: 0,
      passed: 0,
      front: false,
      chase: 0,
      chasing: false,
      pull: false,
      smoke: 0,
      wait: 0,
      look: 0,
    };
  let seg = 0;
  const find = d => {
    while (seg && d < hills[seg][0]) seg--;
    while (hills[seg + 1] && hills[seg + 1][0] <= d) seg++;
    return seg;
  };
  /* the height of the ground, and how steep it is */
  e.ground = d => {
    const i = Math.min(hills.length - 2, find(d)),
      [a, x] = hills[i],
      [b, y] = hills[i + 1],
      k = Math.max(0, Math.min(1, (d - a) / (b - a)));
    return x + ((y - x) * (1 - Math.cos(Math.PI * k))) / 2;
  };
  e.slope = d => {
    const i = Math.min(hills.length - 2, find(d)),
      [a, x] = hills[i],
      [b, y] = hills[i + 1],
      k = Math.max(0, Math.min(1, (d - a) / (b - a)));
    return ((((y - x) * Math.PI) / 2) * Math.sin(Math.PI * k)) / (b - a);
  };
  /* a wall just past the top of some hills, and whistles along the line a good jump takes */
  {
    let n = 0;
    hills.forEach(([d, y], i) => {
      if (y < 40 || d < T.mile) return;
      n++;
      if (n % 5 === 0) e.walls.push({ d: d + STEAM.wall[2], done: 0, kind: 'wall' });
      if (n % 7 === 3 && n % 5 && d > T.sheep[0] * T.mile)
        e.walls.push({ d: d + STEAM.wall[2], at: d + STEAM.wall[2], done: 0, kind: 'sheep', n });
      if (n % 4 === 2 && d > 2 * T.mile) e.whistles.push({ d: d + 140, y: y + T.gold[0], got: 0, gold: true });
      if (n % 3 === 1) {
        const v = 315;
        for (let k = 1; k < 4; k++) {
          const t = 0.13 + k * 0.15;
          e.whistles.push({ d: d + v * t, y: y + STEAM.arc[0] + STEAM.arc[1] * t - 165 * t * t, got: 0 });
        }
      }
    });
    /* the level crossings are walls that are only there while the train is near */
    for (const at of T.gates.at) {
      const [d] = hills
        .filter(h => h[1] >= 40)
        .sort((a, b) => Math.abs(a[0] - at * T.mile) - Math.abs(b[0] - at * T.mile))[0];
      e.walls = e.walls.filter(w => Math.abs(w.d - d) > 500);
      e.walls.push({ d: d + T.wall[2], done: 0, kind: 'gate', gate: true });
    }
    /* bogs, in every fourth dip that has room for one */
    let dips = 0;
    hills.forEach(([d, y], i) => {
      const m = d / T.mile,
        flat = Math.abs(m - T.turn) < 0.6;
      if (y > 20 || m < T.bog[0] || m > T.bog[1] || flat || !hills[i + 1] || hills[i + 1][1] < 40) return;
      if (dips++ % 4 === 0 && !e.walls.some(w => Math.abs(w.d - d) < 170))
        e.walls.push({ d: d - T.bog[2] / 2, len: T.bog[2], done: 0, kind: 'bog' });
    });
    e.walls.sort((a, b) => a.d - b.d);
  }
  /* the weather on the way home. wind: 1 from behind, -1 in the face, 0 for none */
  const gust = dice() < 0.5 ? 1 : -1,
    within = ([a, b], m) => m > a && m < b;
  e.rain = () => within(T.rain, e.d / T.mile);
  e.wind = () => {
    const i = T.wind.at.findIndex(x => within(x, e.d / T.mile));
    return i < 0 ? 0 : i ? -gust : gust;
  };
  const even = () => T.smooth[0] - (e.rain() ? T.rain[2] : 0);
  e.sprint = () => e.d > L - T.sprint[0];
  /* where the train is, in miles */
  e.train = () => stTrain(e.tt, e.home);
  e.shut = w => {
    const past = e.train() - w.d / T.mile;
    return past > -T.gates.shut[0] && past < T.gates.shut[1];
  };
  /* the next thing to leap over */
  e.next = () => e.walls.find(w => !w.done && w.d > e.d && (!w.gate || e.shut(w)));
  /* the race between the two of them: who is in front, the pull beside the carriages, and the smoke behind the engine */
  const beside = dt => {
    e.hurry = Math.max(0, e.hurry - dt);
    const gap = e.train() - e.d / T.mile,
      share = (far, [from, by, most]) => Math.max(0, Math.min(most, (far - from) * by)),
      { from, by, most, ease } = T.chase;
    e.chase = e.t > 4 ? share(-gap, [from, by, most]) - share(gap, ease) : 0;
    if (e.chase > 0.3 && !e.chasing) e.news.push('chase');
    if (e.chase > 0.3 || e.chase <= 0) e.chasing = e.chase > 0;
    e.tt += dt * (1 + e.chase + (e.hurry ? T.driver[1] : 0));
    if (!e.front && gap < 0 && e.t > 4) {
      e.front = true;
      if (e.passed++ < T.driver[2]) e.hurry = T.driver[0];
      e.news.push('pass');
    } else if (e.front && gap > 0.03) {
      e.front = false;
      e.news.push('behind');
    }
    const was = e.pull;
    e.pull = !e.turning && !e.wait && e.t > 4 && gap < T.slip[0] && gap > T.slip[1];
    if (e.pull) {
      e.count.slip += dt;
      if (!was) e.news.push('slip');
      if (e.air) e.vx += T.slip[2] * dt;
      else e.s += T.slip[2] * dt;
    }
    const thick = e.t > 4 && gap < T.smoke[0] && gap > -T.smoke[1] ? 1 : 0;
    e.smoke += (thick - e.smoke) * Math.min(1, dt * 4);
  };
  /* where this flight comes down if gravity stays at g: how far along, how steep the ground is there, and whether it is a good downhill landing */
  const lands = g => {
    let x = e.d,
      y = e.y,
      v = e.vy;
    for (let i = 0; i < 160; i++) {
      v -= g / 40;
      x += e.vx / 40;
      y += v / 40;
      if (y <= e.ground(x)) break;
    }
    const m = e.slope(x),
      into = ((Math.atan2(v, e.vx) - Math.atan(m)) * -180) / Math.PI;
    return { d: x, m, good: m < -0.1 && into < T.thud[0] - 6, smooth: m < -0.1 && into < even() - 2 };
  };
  /* a helping hand: a flight that would come down on an uphill slope is made a little longer or shorter, up to the limits in T.help, so that it reaches the nearest downhill. aim is what the picture shows: the landing place, and whether it is a good one. */
  /* It is there to teach, so it fades away as the miles go by: T.fade. */
  const helpLeft = () => {
    const [a, b, left] = T.fade;
    return 1 - (1 - left) * Math.max(0, Math.min(1, (e.d / T.mile - a) / (b - a)));
  };
  const nudge = g => {
    let first = null;
    const share = helpLeft();
    for (let i = 0; i < 17; i++) {
      const n = (Math.ceil(i / 2) / 8) * share,
        k = i % 2 ? 1 + (T.help[1] - 1) * n : 1 - (1 - T.help[0]) * n,
        l = lands(g * k);
      first = first || l;
      if (l.good) return [k, l];
    }
    return [1, first];
  };
  const aimAt = () => {
    const heavy = T.pull * T.dive,
      [k, l] = nudge(e.hold ? heavy : T.pull);
    e.help = k;
    e.aim = { d: l.d, good: l.good, smooth: l.smooth };
  };
  const boil = k => {
    e.steam = Math.max(0, Math.min(1, e.steam + k));
    if (e.steam >= 1 && !e.full) {
      e.steam = 0;
      e.full = T.steam.secs;
      e.kick = T.steam.kick;
      e.count.full++;
      e.news.push('full');
    }
  };
  const step = dt => {
    e.t += dt;
    beside(dt);
    if (e.wait > 0) {
      e.wait = Math.max(0, e.wait - dt);
      if (!e.shut(e.gate)) e.wait = 0;
      if (!e.wait) e.s = T.base * 0.9;
      return;
    }
    if (e.turning > 0) {
      e.turning = Math.max(0, e.turning - dt);
      if (e.turning < 0.45) e.back = true;
      if (!e.turning) {
        e.s = T.base * 0.9;
        e.news.push('home');
      }
      return;
    }
    if (e.air) {
      if (!(e.look-- > 0) || e.held !== e.hold) {
        e.look = 5;
        e.held = e.hold;
        aimAt();
      }
    } else {
      e.help = 1;
      e.look = 0;
      e.aim = null;
    }
    /* letting go just before a wall is a leap over it */
    for (const w of e.walls) if (w.kind === 'sheep' && !w.done) w.d = w.at + T.sheep[1] * Math.sin(e.t * 1.4 + w.n);
    const near = e.next();
    /* tapping makes a runner faster along the platform */
    if (e.sprint() && (e.tapped || (e.hold && !e.held1))) {
      e.s = Math.max(e.s, Math.min(T.sprint[2], e.s + T.sprint[1]));
      e.count.taps++;
    }
    e.tapped = false;
    const low = !e.air || e.y - e.ground(e.d) < T.wall[0];
    if (e.held1 && !e.hold && low && near && !near.leapt && near.d - e.d < e.vx * T.wall[3]) {
      near.leapt = true;
      e.air = true;
      e.airT = 0;
      e.y += 0.5;
      e.vx += T.wall[5];
      /* the far side of a bog is uphill, so a leap over one never ends with a thud */
      e.sure = near.kind === 'bog';
      e.vy = Math.max(0, e.vy) + T.wall[4];
      e.count.leaps++;
      e.news.push('leap');
    }
    e.held1 = e.hold;
    /* holding on the way up to a wall is a crouch before the leap, and does not make the runner heavy */
    const away = near ? (near.d - e.d) / Math.max(80, e.vx) : 9;
    e.crouch =
      e.hold &&
      low &&
      near?.kind !== 'bog' &&
      !!near &&
      !near.leapt &&
      away < (e.slope(e.d) > -0.05 ? 1.6 : T.wall[3] * 2.5);
    const g = T.pull * (e.hold && !e.crouch ? T.dive : 1) * e.help,
      was = e.d;
    e.full = Math.max(0, e.full - dt);
    const base = T.base + (e.full ? T.steam.plus : 0);
    /* full steam is a push that lasts about half a second, and then the speed stays until the steam runs out */
    if (e.kick > 0) {
      const k = Math.min(e.kick, T.steam.kick * 2 * dt);
      e.kick -= k;
      if (e.air) e.vx += k;
      else e.s += k;
    }
    if (!e.air) {
      const m = e.slope(e.d),
        c = 1 / Math.hypot(1, m);
      e.s += -g * m * c * dt;
      if (e.s < base) e.s += (base - e.s) * Math.min(1, dt * (m > 0 ? 2.6 : 1.8));
      else if (!e.full) e.s -= (e.s - base) * T.drag * dt;
      if (e.stun > 0) {
        e.stun -= dt;
        e.s = Math.min(e.s, 90);
      }
      e.s = Math.max(70, e.s);
      e.vx = e.s * c;
      e.vy = e.s * m * c;
      e.d += e.vx * dt;
      const gy = e.ground(e.d),
        free = e.y + e.vy * dt - 0.5 * g * dt * dt;
      if (free > gy + (e.hold ? 0.02 : 0.004)) {
        e.air = true;
        e.airT = 0;
        e.y = free;
        e.vy -= g * dt;
        e.from = e.d;
      } else e.y = gy;
    } else {
      e.airT += dt;
      e.vy -= g * dt;
      e.vx = Math.max(90, e.vx + e.wind() * T.wind.push * dt);
      if (!e.full) e.vx -= (e.vx - T.base) * 0.05 * dt;
      else if (e.vx < base) e.vx += (base - e.vx) * dt;
      e.d += e.vx * dt;
      e.y += e.vy * dt;
      const gy = e.ground(e.d);
      e.high = Math.max(e.high || 0, e.y - gy);
      if (e.y <= gy) {
        const m = e.slope(e.d),
          c = 1 / Math.hypot(1, m),
          into = ((Math.atan2(e.vy, e.vx) - Math.atan(m)) * -180) / Math.PI,
          v = (e.vx + e.vy * m) * c;
        e.y = gy;
        e.air = false;
        const sure = e.sure;
        e.sure = false;
        e.s = Math.max(70, v, Math.hypot(e.vx, e.vy) * T.keep);
        if (e.airT > 0.28) {
          e.count.land++;
          if (into < even() && m < -0.08) {
            e.count.smooth++;
            e.run++;
            e.s += Math.min(T.smooth[3], T.smooth[1] + T.smooth[2] * (e.run - 1));
            e.best = Math.max(e.best, e.run);
            boil(T.steam.land);
            e.news.push('smooth');
          } else if (into > T.thud[0] && !sure) {
            /* nothing can slow down a runner with full steam */
            if (!e.full) {
              e.s = Math.max(80, e.s * T.thud[1]);
              boil(-T.steam.thud);
            }
            e.count.thud++;
            e.run = 0;
            e.news.push('thud');
          } else {
            e.run = 0;
            e.news.push('land');
          }
        }
        e.high = 0;
      }
    }
    for (const w of e.walls)
      if (!w.done && w.d > was - 2 && w.d <= e.d) {
        w.done = 1;
        if (w.gate && !e.shut(w)) e.news.push('open');
        else if (w.gate && !w.leapt && e.y - e.ground(w.d) < T.wall[0]) {
          w.hit = e.t;
          e.count.gates++;
          e.gate = w;
          e.wait = T.gates.wait;
          e.air = false;
          e.d = w.d - 12;
          e.y = e.ground(e.d);
          e.run = 0;
          e.news.push('gate');
          return;
        } else if (w.kind === 'bog' || w.kind === 'sheep') {
          if (w.leapt || e.y - e.ground(w.d) >= (w.kind === 'bog' ? 5 : T.wall[0])) e.news.push('over');
          else {
            w.hit = e.t;
            e.count[w.kind === 'bog' ? 'bogs' : 'sheep']++;
            if (!e.full) e.s *= w.kind === 'bog' ? T.bog[3] : T.sheep[2];
            if (e.air && !e.full) e.vx *= w.kind === 'bog' ? T.bog[3] : T.sheep[2];
            e.run = 0;
            e.news.push(w.kind);
          }
        } else if (!w.leapt && e.y - e.ground(w.d) < T.wall[0]) {
          w.hit = e.t;
          e.count.walls++;
          e.air = false;
          e.y = e.ground(e.d);
          e.s = Math.max(70, e.s * T.wall[1]);
          e.run = 0;
          if (!e.full) boil(-T.steam.thud);
          e.news.push('wall');
        } else e.news.push('over');
      }
    for (const w of e.whistles)
      if (!w.got && Math.abs(w.d - e.d) < 24 && Math.abs(w.y - (e.y + 50)) < 44) {
        w.got = e.t;
        e.count[w.gold ? 'gold' : 'whistle']++;
        boil(w.gold ? T.gold[1] : T.steam.whistle);
        e.news.push(w.gold ? 'gold' : 'whistle');
      }
    e.top = Math.max(e.top, e.air ? e.vx : e.s);
    if (!e.back && !e.turning && e.d >= T.turn * T.mile) {
      e.d = T.turn * T.mile;
      e.turning = 0.9;
      e.air = false;
      e.y = 0;
      e.news.push('turn');
    }
    if (e.d >= L) e.end = 'done';
  };
  e.step = dt => {
    while (dt > 1e-6 && !e.end) {
      const k = Math.min(dt, 1 / 120);
      step(k);
      dt -= k;
    }
  };
  e.clock = () => Math.round((e.t / T.home) * T.clock);
  e.speed = () => (e.turning || e.wait ? 0 : e.air ? Math.hypot(e.vx, e.vy) : e.s);
  return e;
};
/* how far the train has gone after t seconds, in miles. It pulls away gently and stops for water. */
const stTrain = (t, home = STEAM.home) => {
  const T = STEAM,
    stops = T.train,
    still = stops.reduce((s, x) => s + x[1], 0),
    v = T.miles / (home - still - 2 * (stops.length + 1) * 0.8);
  let at = 0,
    left = t;
  for (const [m, wait] of [...stops, [T.miles, 1e9]]) {
    const len = m - at,
      a = 1.6,
      move = len / v + a;
    if (left < move) {
      const k =
        left < a
          ? (left * left) / (2 * a)
          : left > move - a
            ? len / v - (move - left) ** 2 / (2 * a) + 0
            : left - a / 2;
      return Math.min(m, at + k * v);
    }
    left -= move;
    if (left < wait) return m;
    left -= wait;
    at = m;
  }
  return T.miles;
};

/* ---------- the drawing ---------- */
const ST_FONT = '"Barlow Condensed","Arial Narrow",sans-serif',
  ST_TRACK = 134,
  stX = w => Math.min(w * 0.25, 300);
/* words inside the picture stay the right way round when everything else is mirrored for the run home */
const stText = (c, s, x, y, z, f, max, side, edge) => {
  c.save();
  c.translate(x, y);
  c.scale(side < 0 ? -1 : 1, 1);
  OLY_TEXT(c, s, 0, 0, z, f, max, edge);
  c.restore();
};
/* where on the course this is: the town by the sea, farms, the woods with the viaduct, the high valley and the station at the top */
const stLand = d => {
  const T = STEAM,
    m = d / T.mile,
    q = m > T.turn ? T.miles - m : m;
  return q < 1 ? 'town' : q < 2.7 ? 'farm' : q < 4.4 ? 'wood' : q < 6.6 ? 'high' : 'station';
};
const ST_GROUND = {
  town: ['#8fc45a', '#6f9f45', '#a7825a'],
  farm: ['#93cf4f', '#6ca53a', '#9a6b42'],
  wood: ['#5fa04a', '#437a38', '#6b4a33'],
  high: ['#b0b350', '#8a8f3e', '#7d6a55'],
  station: ['#8fc45a', '#6f9f45', '#8d7a62'],
};
/* the little engine. x is its front, y the rail, and t the time. go: 0 when it is standing, 1 at full speed */
const drawPuffer = (c, x, y, s, t, go) => {
  const G = '#c8202f',
    D = '#8d1420',
    K = '#17131f',
    B = '#ffcf4a',
    r = t * 9 * go;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  box(c, -122, -26, 116, 11, K, 2);
  box(c, -8, -30, 9, 15, D);
  disc(c, 2, -22, 4, '#8d93a0', 6);
  /* cab */ box(c, -122, -80, 44, 58, G, 3);
  box(c, -117, -74, 17, 21, '#8fc6de', 2);
  box(c, -97, -74, 14, 21, '#8fc6de', 2);
  box(c, -129, -88, 58, 9, K, 4);
  {
    const q = Math.sin(t * 5) * 1.4;
    disc(c, -92, -62 + q, 6.4, '#e8b48c');
    box(c, -99, -72 + q, 13, 6, '#1b2436', 2);
    limb(c, [-94, -53], [-82, -60 + q * 3], 4, '#24467f');
  }
  /* the boiler with its saddle tank */ box(c, -80, -58, 72, 36, G, 9);
  box(c, -72, -68, 46, 24, D, 9);
  limb(c, [-72, -46], [-26, -46], 1.6, B);
  limb(c, [-76, -36], [-10, -36], 1.6, B);
  disc(c, -8, -40, 7, K, 17);
  disc(c, -7, -40, 4.6, '#5d5668', 13);
  box(c, -66, -52 - 10, 34, 11, '#17131f00');
  /* chimney and brass dome */ poly(
    c,
    [
      [-23, -57],
      [-13, -57],
      [-11, -88],
      [-25, -88],
    ],
    K,
  );
  box(c, -28, -93, 20, 7, B, 2);
  c.beginPath();
  c.arc(-48, -68, 9, Math.PI, TAU);
  c.closePath();
  c.fillStyle = B;
  c.fill();
  limb(c, [-68, -68], [-68, -78], 3, B);
  disc(c, -68, -80, 3, B);
  [-104, -72, -38].forEach(k => {
    disc(c, k, -13, 14, K);
    disc(c, k, -13, 10.6, D);
    for (let i = 0; i < 6; i++)
      limb(c, [k, -13], [k + Math.cos(r + (i * TAU) / 6) * 10, -13 + Math.sin(r + (i * TAU) / 6) * 10], 1.8, B);
    disc(c, k, -13, 3, B);
  });
  {
    const a = [Math.cos(r) * 7, Math.sin(r) * 7];
    limb(c, [-104 + a[0], -13 + a[1]], [-38 + a[0], -13 + a[1]], 4, '#cdd2da');
    limb(c, [-38 + a[0], -13 + a[1]], [-14, -15], 3, '#aab1bd');
    box(c, -24, -23, 18, 12, D, 3);
  }
  c.restore();
};
const drawCoach = (c, x, y, s, t, i) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  box(c, -104, -20, 100, 7, '#17131f');
  box(c, -106, -64, 104, 46, i % 2 ? '#7a1424' : '#1f5b3c', 4);
  box(c, -106, -33, 104, 4, '#ffcf4a');
  box(c, -110, -77, 112, 11, '#f0e6cf', 5);
  for (let k = 0; k < 4; k++) {
    const X = -100 + k * 25;
    box(c, X, -61, 20, 25, '#24303f', 3);
    const p = tuPerson((i * 5 + k * 3) % 24),
      q = Math.sin(t * 7 + k + i) * 2;
    disc(c, X + 10, -45 + q, 6.4, p.skin);
    disc(c, X + 9.6, -49 + q, 6.8, p.hair, 4.6);
    box(c, X + 3, -39 + q, 14, 6, p.vest.c, 2);
    if ((k + i) % 2) limb(c, [X + 15, -40], [X + 21 + q, -56 + q * 2], 3.4, p.skin);
  }
  [-84, -24].forEach(k => {
    disc(c, k, -8, 9, '#17131f');
    disc(c, k, -8, 5, '#6b6470');
    limb(c, [k, -8], [k + Math.cos(t * 12) * 7, -8 + Math.sin(t * 12) * 7], 1.4, '#cdd2da');
  });
  c.restore();
};
const drawPuffs = (c, x, y, s, t, go, n = 9) => {
  for (let i = 0; i < n; i++) {
    const k = (t * (0.45 + go * 0.35) + i / n) % 1;
    c.globalAlpha = 0.72 * (1 - k);
    disc(
      c,
      x - k * 190 * go * s - Math.sin(i * 3) * 6,
      y - (18 + k * 66) * s - Math.sin(t * 2 + i) * 4,
      (8 + k * 25) * s,
      i % 3 ? '#ffffff' : '#e6e1ea',
    );
  }
  c.globalAlpha = 1;
};
/* a brass whistle: something to collect, and the prize */
const drawBrass = (c, x, y, r, side = 1) => {
  c.save();
  c.translate(x, y);
  c.scale(r / 20, r / 20);
  box(c, -19, -9, 22, 12, '#c98a08', 4);
  box(c, -19, -9, 22, 6, '#ffe27a', 4);
  disc(c, 6, 1, 13, '#c98a08');
  disc(c, 5, 0, 11.6, '#ffc928');
  disc(c, 2, -4, 4, '#fff3b0');
  box(c, -6, -9, 7, 5, '#5b3d08', 1);
  disc(c, 6, 2, 4, '#5b3d08');
  c.restore();
};
const drawStWall = (c, x, y, s, hit) => {
  for (let r = -1; r < 3; r++)
    for (let i = 0; i < 5; i++)
      box(
        c,
        x - 27 * s + i * 11 * s + (r % 2) * 3 * s,
        y - (r + 1) * 8 * s - 1 + (hit ? rnd(i + r) * 4 : 0),
        11 * s,
        7.6 * s,
        ['#a9a6a2', '#8f8c88', '#c4c1bc'][(i + r) % 3],
        2.4 * s,
      );
  for (let i = 0; i < 6; i++) box(c, x - 26 * s + i * 9.4 * s, y - 32 * s, 8 * s, 9 * s, '#5f5c58', 2);
};
/* the whole picture. e: the race. q: { legs, look, pose, tm, zoom, cam, train: miles, flip: 1 outward to -1 homeward, go } */
export const drawValley = (c, w, e, q) => {
  const T = STEAM,
    M = T.mile,
    Z = q.zoom,
    X = stX(w),
    base = 352,
    t = q.tm,
    side = q.flip < 0 ? -1 : 1,
    at = d => X + (d - e.d) * Z,
    Y = h => base - (h - q.cam) * Z,
    m = e.d / M,
    home = m > T.turn,
    up = home ? T.miles - m : m,
    k7 = Math.min(1, up / 7),
    lo = e.d - (X + 70) / Z,
    hi = e.d + (w - X + 70) / Z;
  {
    const g = c.createLinearGradient(0, 0, 0, 340);
    [
      [0, home ? '#e08a5a' : '#4aa3e6'],
      [0.55, home ? '#f7c98a' : '#a9dcf2'],
      [1, home ? '#fde9c4' : '#eef8ea'],
    ].forEach(([a, f]) => g.addColorStop(a, f));
    c.fillStyle = g;
    c.fillRect(0, 0, w, 430);
  }
  c.save();
  c.translate(w / 2, 0);
  c.scale(Math.abs(q.flip) < 0.04 ? 0.04 * side : q.flip, 1);
  c.translate(-w / 2, 0);
  const lift = q.cam * Z;
  disc(c, w * 0.82, 96 + lift * 0.06, 42, '#fff6c050');
  disc(c, w * 0.82, 96 + lift * 0.06, 25, home ? '#ffdf9a' : '#fff3b0');
  along(w, e.d * 0.03 + t * 4, 290, 100, (x, i) => cloud(c, x, 78 + rnd(i) * 46 + lift * 0.08, 0.7 + rnd(i + 3) * 0.6));
  /* the sea at Tywyn, and the mountains at the top of the valley */ if (up < 2) {
    c.globalAlpha = Math.min(1, 2 - up);
    const y = 216 + lift * 0.2;
    box(c, 0, y, w, 70, '#4f93b8');
    for (let i = 0; i < 20; i++)
      limb(
        c,
        [(rnd(i) * w * 1.3 - e.d * 0.05 + t * 8) % (w + 40), y + 5 + rnd(i + 5) * 40],
        [((rnd(i) * w * 1.3 - e.d * 0.05 + t * 8) % (w + 40)) + 18, y + 5 + rnd(i + 5) * 40],
        1.6,
        '#ffffff90',
      );
    poly(
      c,
      [
        [w * 0.62, y + 2],
        [w * 0.62 + 22, y + 2],
        [w * 0.62 + 18, y + 8],
        [w * 0.62 + 4, y + 8],
      ],
      '#8a5a34',
    );
    poly(
      c,
      [
        [w * 0.62 + 11, y - 24],
        [w * 0.62 + 11, y],
        [w * 0.62 + 26, y],
      ],
      '#fff',
    );
    c.globalAlpha = 1;
  }
  const ridge = (y, r, f, a, b, sharp) => {
    c.beginPath();
    c.moveTo(0, 430);
    for (let x = 0; x <= w + 14; x += 14) {
      const p = x + e.d * r;
      let h = a * Math.sin(p / 210) + b * Math.sin(p / 77 + 1);
      if (sharp) h += 22 * Math.abs(Math.sin(p / 60)) + 9 * Math.abs(Math.sin(p / 23));
      c.lineTo(x, y + lift * (r + 0.1) - h);
    }
    c.lineTo(w + 14, 430);
    c.closePath();
    c.fillStyle = f;
    c.fill();
  };
  if (up > 0.6) {
    c.globalAlpha = Math.min(1, (up - 0.6) / 1.2);
    ridge(218 - k7 * 26, 0.03, home ? '#a08aa8' : '#8fa6c4', 24 + k7 * 14, 13, true);
    c.globalAlpha = 1;
  }
  ridge(248 - k7 * 14, 0.09, home ? '#a59a72' : '#82ab86', 24, 13);
  ridge(280, 0.2, home ? '#99a05e' : '#74a560', 13, 8);
  along(w, e.d * 0.2, 38, 20, (x, i) => {
    if (rnd(i) > 0.5) {
      const p = x + e.d * 0.2,
        y = 281 + lift * 0.3 - 13 * Math.sin(p / 210) - 8 * Math.sin(p / 77 + 1);
      disc(c, x, y, rnd(i + 5) > 0.6 ? 2.4 : 6, rnd(i + 5) > 0.6 ? '#fff' : '#5d8f50', rnd(i + 5) > 0.6 ? 1.8 : 5);
    }
  });
  /* the railway on its bank. At the woods it crosses a tall viaduct beside a waterfall. */
  {
    const ty = Y(ST_TRACK),
      a = -20,
      b = w + 20;
    const via = [
      [3.05, 3.75],
      [10.25, 10.95],
    ].map(v => v.map(z => at(z * M)));
    poly(
      c,
      [
        [a, ty + 6],
        [b, ty + 6],
        [b, 440],
        [a, 440],
      ],
      home ? '#8a9450' : '#6d9c4c',
    );
    for (const [v0, v1] of via)
      if (v1 > a && v0 < b) {
        const x0 = Math.max(a, v0),
          x1 = Math.min(b, v1);
        box(c, x0, ty + 6, x1 - x0, 260, '#4d7a45');
        const fx = (v0 + v1) / 2;
        for (let j = 0; j < 9; j++) {
          const z = (t * 1.6 + j / 9) % 1;
          box(c, fx - 20 * Z + j * 4.4 * Z, ty + 10, 5 * Z, 240, j % 2 ? '#d6eef7' : '#b4dcec');
          limb(
            c,
            [fx - 18 * Z + j * 4.4 * Z, ty + 20 + z * 190],
            [fx - 18 * Z + j * 4.4 * Z, ty + 48 + z * 190],
            2,
            '#fff',
          );
        }
        const n = 7,
          sw = (v1 - v0) / n;
        for (let j = 0; j <= n; j++) box(c, v0 + j * sw - 11 * Z, ty + 6, 22 * Z, 260, '#a8583a');
        for (let j = 0; j < n; j++) {
          c.beginPath();
          c.moveTo(v0 + j * sw, ty + 6);
          c.lineTo(v0 + (j + 1) * sw, ty + 6);
          c.lineTo(v0 + (j + 1) * sw, ty + sw * 0.5);
          c.arc(v0 + (j + 0.5) * sw, ty + sw * 0.5 + 9 * Z, sw * 0.5 - 9 * Z, 0, Math.PI, true);
          c.lineTo(v0 + j * sw, ty + sw * 0.5);
          c.closePath();
          c.fillStyle = '#b8674a';
          c.fill();
        }
        box(c, v0 - 14, ty - 1, v1 - v0 + 28, 10 * Z, '#8d442c');
      }
    box(c, a, ty, b - a, 7 * Z, '#8f887e');
    along(w, e.d * Z, 17 * Z, 20, x => box(c, x, ty, 9 * Z, 5 * Z, '#5b4030'));
    limb(c, [a, ty - 1], [b, ty - 1], 2.6, '#cdd2da');
    along(w, e.d * Z, 420 * Z, 200, (x, i) => {
      limb(c, [x, ty], [x, ty - 84 * Z], 4 * Z, '#5b4030');
      limb(c, [x - 12 * Z, ty - 76 * Z], [x + 12 * Z, ty - 76 * Z], 3 * Z, '#5b4030');
    });
    /* the three stops */ for (const [d, name] of [
      [0, 'TYWYN'],
      [3.4, 'DOLGOCH'],
      [7, 'ABERGYNOLWYN'],
      [10.6, 'DOLGOCH'],
      [14, 'TYWYN'],
    ]) {
      const x = at(d * M) - 40 * Z;
      if (x < -400 || x > w + 400) continue;
      const s = Z;
      if (d !== 3.4 && d !== 10.6) {
        box(c, x - 210 * s, ty - 104 * s, 170 * s, 104 * s, '#c9c2b8');
        for (let j = 0; j < 22; j++)
          box(
            c,
            x - 206 * s + rnd(j) * 152 * s,
            ty - 100 * s + rnd(j + 30) * 90 * s,
            13 * s,
            7 * s,
            j % 2 ? '#aaa296' : '#ddd6cc',
            2,
          );
        poly(
          c,
          [
            [x - 222 * s, ty - 104 * s],
            [x - 28 * s, ty - 104 * s],
            [x - 48 * s, ty - 142 * s],
            [x - 202 * s, ty - 142 * s],
          ],
          '#4a4d5c',
        );
        [-180, -100].forEach(j => box(c, x + j * s, ty - 74 * s, 30 * s, 32 * s, '#ffe9b0', 2));
        box(c, x - 140 * s, ty - 62 * s, 26 * s, 62 * s, '#7a1424', 2);
      } else {
        limb(c, [x + 150 * s, ty], [x + 150 * s, ty - 96 * s], 9 * s, '#5b4030');
        limb(c, [x + 196 * s, ty], [x + 196 * s, ty - 96 * s], 9 * s, '#5b4030');
        box(c, x + 132 * s, ty - 142 * s, 82 * s, 50 * s, '#3f6f8f', 5);
        limb(c, [x + 132 * s, ty - 100 * s], [x + 106 * s, ty - 88 * s], 7 * s, '#17131f');
      }
      const z = 25 * s,
        X1 = x + 40 * s;
      c.font = `800 ${z}px ${ST_FONT}`;
      const k = c.measureText(name).width + 26 * s;
      limb(c, [X1, ty], [X1, ty - 118 * s], 5 * s, '#5b4030');
      box(c, X1 - k / 2, ty - 146 * s, k, 36 * s, '#1f5b3c', 4);
      box(c, X1 - k / 2 + 3 * s, ty - 143 * s, k - 6 * s, 30 * s, '#f0e6cf', 3);
      stText(c, name, X1, ty - 119 * s, z, '#1f5b3c', k, side);
    }
    /* the train */ const tx = at(q.train * M) + 60 * Z;
    if (tx > -560 * Z && tx < w + 600 * Z) {
      for (let i = 0; i < 4; i++) drawCoach(c, tx - (128 + i * 112) * Z, ty, Z, t, i);
      drawPuffer(c, tx, ty, Z, t, q.go);
      drawPuffs(c, tx - 18 * Z, ty - 88 * Z, Z, t, q.go, 9 + 2 * (q.coal || 0));
    }
  }
  /* trees, cottages and sheep behind the running line */ along(w, e.d * Z, 118 * Z, 150, (x, i) => {
    const d = e.d + (x - X) / Z,
      k = d < 0 || d > T.miles * M ? 'town' : stLand(d),
      r = rnd(i),
      y = Y(e.ground(Math.max(-500, d))) + 5;
    if (Math.abs(d - T.turn * M) < 330 || Math.abs(d - T.miles * M) < 260 || Math.abs(d) < 200) return;
    /* nothing beside a wall that looks like another thing to jump over */
    if (e.walls.some(v => Math.abs(v.d - d) < 110)) return;
    c.save();
    c.translate(x, y);
    c.scale(Z, Z);
    if (k === 'town') {
      /* low bushes only, so that nothing here looks like something to jump over */ if (i % 2) {
        disc(c, -9, -5, 13, '#5d9a48', 9);
        disc(c, 8, -6, 14, '#4f8a3e', 10);
        if (r > 0.5) [-12, 0, 11].forEach(k => disc(c, k, -10, 2.6, '#fff'));
      }
    } else if (k === 'wood') {
      const hh = 128 + r * 66;
      if (r > 0.15) c.drawImage(hoFir((i + 90) % 3), -hh * 0.26, 4 - hh, hh * 0.53, hh);
    } else if (k === 'high') {
      if (r > 0.6) drawRock(c, 0, 0, 0.8 + rnd(i + 2) * 0.6, Math.abs(i));
      else if (r > 0.3) disc(c, 0, -5, 22, '#9a5fa0', 10);
    } else if (r > 0.3) {
      limb(c, [0, 0], [0, -30], 7, '#5b4030');
      disc(c, 0, -46, 23, '#5d9a48');
      disc(c, -16, -36, 16, '#4f8a3e');
      disc(c, 16, -37, 17, '#4f8a3e');
    }
    c.restore();
  });
  /* the ground. The faces that go down are bright, because that is where to hold the button. */
  {
    const [g1, g2, earth] = ST_GROUND[stLand(Math.max(0, Math.min(T.miles * M, e.d + 120)))],
      st = 9,
      pts = [];
    for (let x = -20; x <= w + 20; x += st) {
      const d = e.d + (x - X) / Z;
      pts.push([x, Y(e.ground(d)), d]);
    }
    c.beginPath();
    c.moveTo(-20, 440);
    pts.forEach(p => c.lineTo(p[0], p[1]));
    c.lineTo(w + 20, 440);
    c.closePath();
    c.fillStyle = earth;
    c.fill();
    const band = (o, h, f) => {
      c.beginPath();
      pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1] + o) : c.moveTo(p[0], p[1] + o)));
      [...pts].reverse().forEach(p => c.lineTo(p[0], p[1] + o + h));
      c.closePath();
      c.fillStyle = f;
      c.fill();
    };
    band(0, 26, g2);
    band(0, 11, g1);
    band(42, 7, '#00000016');
    band(66, 9, '#ffffff14');
    for (let i = 1; i < pts.length; i++) {
      const s = e.slope(pts[i][2]);
      if (s < -0.12) limb(c, [pts[i - 1][0], pts[i - 1][1] + 3], [pts[i][0], pts[i][1] + 3], 7, '#e9ff6a');
    }
    for (let d = Math.floor(lo / 34) * 34; d < hi; d += 34) {
      const s = e.slope(d);
      if (s < -0.2) {
        const x = at(d),
          y = Y(e.ground(d)) + 17,
          a = Math.atan(-s);
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.scale(Z, Z);
        c.beginPath();
        c.moveTo(-6, -6);
        c.lineTo(3, 0);
        c.lineTo(-6, 6);
        c.lineWidth = 4;
        c.strokeStyle = '#ffffffb0';
        c.stroke();
        c.restore();
      } else if (rnd(d) > 0.55) {
        const x = at(d),
          y = Y(e.ground(d));
        for (const j of [-4, 0, 4])
          limb(c, [x + j * Z, y + 2], [x + (j * 1.5 + Math.sin(t * 2 + d) * 1.5) * Z, y - 8 * Z], 1.6, g2);
      }
    }
  }
  /* what to do, written over the first hills */ e.hills.slice(3, 10).forEach(([d, h], i, l) => {
    const n = l[i + 1];
    if (!n) return;
    const x = at((d + n[0]) / 2),
      dn = n[1] < h;
    if (x > -80 && x < w + 80) {
      const y = Y((h + n[1]) / 2) + 74;
      box(c, x - 48, y - 24, 96, 33, dn ? '#e9ff6a' : '#24102f', 10);
      stText(c, dn ? 'HOLD' : 'LET GO', x, y + 2, 26, dn ? '#24102f' : '#fff', 86, side);
    }
  });
  drawPlatform(c, at(T.miles * M - T.sprint[0] - 40), at(T.miles * M + 420), Y(0), Z, w, t);
  /* walls and whistles */ for (const v of e.walls) {
    const x = at(v.d);
    if (x <= -50 || x >= w + 50) continue;
    const y = Y(e.ground(v.d)) + 4,
      away = (v.d - e.d) / Math.max(80, e.vx);
    const shut = v.gate && e.shut(v);
    if (v.kind === 'bog' || v.kind === 'sheep') drawThing(c, v, e, at, Y, Z, t);
    else if (v.gate) drawGate(c, x, y, Z, shut, t);
    else drawStWall(c, x, y, Z * 0.88, v.hit);
    /* what to do, over the wall that is coming, until they have the idea */
    const met = e.walls.filter(a => a.done && a.kind === v.kind).length;
    if (v === e.next() && (v.gate ? !e.wait : met < 2) && !v.done && !v.leapt && away > 0 && away < 1.5) {
      const now = away < T.wall[3];
      box(c, x - 50, y - 176 * Z - 24, 100, 33, now ? '#ffd23d' : '#e9ff6a', 10);
      stText(c, now ? 'LET GO' : 'HOLD', x, y - 176 * Z + 2, 26, '#24102f', 90, side);
    }
  }
  for (const v of e.whistles) {
    const x = at(v.d);
    if (x < -50 || x > w + 50) continue;
    if (v.got) {
      const k = (e.t - v.got) * 2.2;
      if (k < 1)
        for (let i = 0; i < 6; i++)
          star(c, x + Math.cos(i) * 40 * k, Y(v.y) + Math.sin(i * 1.7) * 40 * k, 7 * (1 - k), '#ffd23d');
      continue;
    }
    if (v.gold) {
      disc(c, x, Y(v.y), (31 + Math.sin(t * 6) * 3) * Z, '#ffd23d70');
      for (let i = 0; i < 4; i++)
        star(c, x + Math.cos(t * 2 + i * 1.57) * 34 * Z, Y(v.y) + Math.sin(t * 2 + i * 1.57) * 34 * Z, 6 * Z, '#fff');
      drawBrass(c, x, Y(v.y) + Math.sin(t * 4 + v.d) * 3, 25 * Z);
      continue;
    }
    disc(c, x, Y(v.y), 23 * Z, '#fff6cf60');
    drawBrass(c, x, Y(v.y) + Math.sin(t * 4 + v.d) * 3, 17 * Z);
  }
  /* the station where everybody turns, and the finish */ {
    const x = at(T.turn * M);
    if (x > -200 && x < w + 200) {
      limb(c, [x, Y(0)], [x, Y(0) - 122 * Z], 6 * Z, '#f4f0e6');
      drawWales(c, x, Y(0) - 26 * Z, 1.2 * Z, t);
      box(c, x - 60 * Z, Y(0) - 60 * Z, 120 * Z, 34 * Z, '#c8202f', 5);
      stText(c, 'TURN HERE', x, Y(0) - 35 * Z, 26 * Z, '#fff', 112 * Z, side);
    }
    for (const [d, s] of [
      [0, 'START'],
      [T.miles * M, 'FINISH'],
    ]) {
      const x1 = at(d) + (d ? 0 : 30);
      if (x1 < -260 || x1 > w + 260) continue;
      if (typeof crossStrip === 'function')
        for (let i = -4; i < 5; i++)
          c.drawImage(
            crossStrip(Math.floor(t * 3 + i * 0.5) & 1, (i + 10) % 10),
            x1 + i * 50 * Z - 25 * Z,
            Y(0) - 60 * Z,
            54 * Z,
            69 * Z,
          );
      [-76, 76].forEach(k => box(c, x1 + (k - 5) * Z, Y(0) - 176 * Z, 10 * Z, 178 * Z, '#7a1424'));
      box(c, x1 - 92 * Z, Y(0) - 208 * Z, 184 * Z, 42 * Z, '#7a1424', 6);
      stText(c, s, x1, Y(0) - 176 * Z, 35 * Z, '#ffe9a8', 170 * Z, side);
      drawBunting(c, x1 - 250 * Z, x1 - 92 * Z, Y(0) - 190 * Z, 12, t);
      drawBunting(c, x1 + 92 * Z, x1 + 250 * Z, Y(0) - 190 * Z, 12, t, 2);
    }
  }
  if (e.pull) drawSlip(c, X, Y(e.y), Z, t);
  if (e.smoke > 0.02) drawSmoke(c, X + 90 * Z, Y(e.y) - 30 * Z, Z, e.smoke, t);
  /* where this flight will land: a green ring on a downhill, and an orange one on an uphill */ if (
    e.air &&
    e.aim &&
    e.airT > 0.1 &&
    e.smoke < 0.5 &&
    e.aim.d - e.d > 30
  ) {
    const l = e.aim,
      x = at(l.d),
      y = Y(e.ground(l.d)),
      f = l.smooth ? '#ffc400' : l.good ? '#19b45a' : '#ff8a1f',
      b = Math.sin(t * 10) * 3;
    if (x < w + 30) {
      c.save();
      c.translate(x, y);
      c.rotate(-Math.atan(e.slope(l.d)));
      c.beginPath();
      c.ellipse(0, 0, 32 * Z, 10 * Z, 0, 0, TAU);
      c.lineWidth = 9;
      c.strokeStyle = '#ffffff';
      c.stroke();
      c.lineWidth = 5;
      c.strokeStyle = f;
      c.stroke();
      c.restore();
      poly(
        c,
        [
          [x - 15, y - 44 + b],
          [x + 15, y - 44 + b],
          [x, y - 20 + b],
        ],
        '#fff',
      );
      poly(
        c,
        [
          [x - 10, y - 41 + b],
          [x + 10, y - 41 + b],
          [x, y - 25 + b],
        ],
        f,
      );
    }
  }
  /* the runner */ {
    const y = Y(e.y) + 2,
      gy = Y(e.ground(e.d)) + 2,
      a = e.air ? Math.atan2(e.vy, e.vx) * 0.75 : Math.atan(e.slope(e.d)),
      s = 1.02 * Z,
      v = e.speed(),
      hot = e.full > 0;
    disc(c, X, gy, Math.max(8, 26 - (gy - y) * 0.06) * Z, '#00000030', 5 * Z);
    if (!e.air) {
      c.beginPath();
      c.ellipse(X, gy, 29 * Z, 7 * Z, 0, 0, TAU);
      c.lineWidth = 3;
      c.strokeStyle = '#eaff3d';
      c.stroke();
    }
    if (v > 300 || hot)
      for (let i = 0; i < 9; i++) {
        const x = X - 28 * Z - ((rnd(i) * 90 + t * 320) % 130),
          yy = y - (108 - i * 13) * Z + (x - X) * a * 0.5;
        limb(
          c,
          [x, yy],
          [x - Math.min(70, v * 0.1), yy + Math.min(70, v * 0.1) * a * 0.7],
          2.6,
          hot ? (i % 2 ? '#ff9d2ed0' : '#ffd23dd0') : '#ffffffb0',
        );
      }
    /* sparks behind a runner who has landed smoothly a few times in a row */
    if (e.run > 1)
      for (let i = 0; i < Math.min(8, e.run) * 2; i++) {
        const k = (t * 1.7 + rnd(i)) % 1;
        star(
          c,
          X - (12 + k * 90) * Z,
          y - (8 + rnd(i + 9) * 50) * Z + k * 70 * Z * a,
          6 * (1 - k) * Z + 1,
          i % 2 ? '#ffd23d' : '#fff6cf',
        );
      }
    if (hot) drawPuffs(c, X - 6, y - 118 * Z, 0.5 * Z, t * 2, 1, 7);
    c.save();
    c.translate(X, y);
    c.rotate(-a * (e.air ? 0.9 : 0.55) + (e.hold ? 0.24 : e.air ? -0.12 : 0));
    if (e.hold) c.scale(1.05, 0.93);
    drawRunner(c, 0, 0, s, q.legs, q.look, q.pose);
    c.restore();
    if (q.dust > 0)
      for (let i = 0; i < 9; i++)
        disc(
          c,
          X + (i - 4) * 15 * (1.4 - q.dust),
          gy - 5 - Math.sin(i * 1.7) * 6 * (1 - q.dust),
          8 * q.dust * Z,
          q.good ? '#ffffffc0' : '#b08a60c0',
        );
    if (e.stun > 0 || e.wait > 0 || q.bad > 0)
      for (let i = 0; i < 3; i++)
        star(c, X + Math.cos(t * 9 + i * 2.1) * 22, y - 132 * Z + Math.sin(t * 9 + i * 2.1) * 6, 5, '#ffd23d');
  }
  c.restore();
  drawWeather(c, w, t, q.rain || 0, e.wind() * (q.flip < 0 ? -1 : 1));
  const engine = at(q.train * M) + 40 * Z;
  return { x: q.flip < 0 ? w - engine : engine, y: Y(ST_TRACK) - 120 * Z };
};
/* the line up the valley, with the runner under it and the train on top. Everybody goes up it and then back down. */
export const drawSteamMap = (c, x, y, w, e, train, t) => {
  box(c, x, y, w, 56, '#150a1be0', 12);
  const T = STEAM,
    X = m => x + 20 + ((w - 40) * (m > T.turn ? T.miles - m : m)) / T.turn,
    l = y + 27;
  limb(c, [X(0), l], [X(7), l], 5, '#cdd2da');
  for (let m = 0; m <= 7; m++) limb(c, [X(m), l - 5], [X(m), l + 5], 2, '#8d93a0');
  c.font = `800 13px ${ST_FONT}`;
  c.fillStyle = '#ffffffb8';
  c.textAlign = 'left';
  c.fillText('Tywyn', x + 12, y + 51);
  c.textAlign = 'right';
  c.fillText('Abergynolwyn', x + w - 12, y + 51);
  const a = X(train),
    d = train >= T.turn && train < T.miles ? -1 : 1;
  c.save();
  c.translate(a, l - 3);
  c.scale(d, 1);
  box(c, -14, -11, 15, 8, '#1f5b3c', 2);
  box(c, 2, -12, 13, 9, '#c8202f', 2);
  box(c, 10, -17, 4, 6, '#17131f');
  disc(c, 8 - ((t * 9) % 8), -20 - ((t * 5) % 4), 3, '#ffffffc0');
  c.restore();
  const b = X(e.d / T.mile),
    D = e.back ? -1 : 1;
  disc(c, b, l + 9, 8.4 + Math.sin(t * 6), '#24102f');
  disc(c, b, l + 9, 6.6, '#eaff3d');
  poly(
    c,
    [
      [b + D * 9, l + 5],
      [b + D * 15, l + 9],
      [b + D * 9, l + 13],
    ],
    '#eaff3d',
  );
};
/* the boiler: how much steam there is */
export const drawBoiler = (c, x, y, r, k, full, t) => {
  const j = full ? Math.sin(t * 40) * 1.4 : 0;
  c.save();
  c.translate(x + j, y);
  disc(c, 0, 0, r + 4, '#8f5f00');
  disc(c, 0, 0, r + 1, '#ffcf4a');
  disc(c, 0, 0, r - 4, full ? '#ffe27a' : '#fffaf0');
  const A = Math.PI * 0.8,
    B = Math.PI * 2.2;
  c.lineWidth = r * 0.2;
  c.lineCap = 'butt';
  [
    [0, 0.7, '#cdd2da'],
    [0.7, 1, '#e2321f'],
  ].forEach(([a, b, f]) => {
    c.beginPath();
    c.arc(0, 0, r * 0.68, A + (B - A) * a, A + (B - A) * b);
    c.strokeStyle = f;
    c.stroke();
  });
  if (k > 0.01) {
    c.beginPath();
    c.arc(0, 0, r * 0.68, A, A + (B - A) * k);
    c.strokeStyle = '#ff9d2e';
    c.stroke();
  }
  c.lineCap = 'round';
  const q = A + (B - A) * k;
  limb(c, [0, 0], [Math.cos(q) * r * 0.62, Math.sin(q) * r * 0.62], 3.4, '#24102f');
  disc(c, 0, 0, 4, '#24102f');
  OLY_TEXT(c, 'STEAM', 0, r * 0.72, r * 0.34, '#24102f', r * 1.2);
  c.restore();
};

/* ---------- the picture, the medal and the outfit ---------- */
const stHero = () => ({
  ...CROSS_LOOKS[2].look,
  vest: STEAM_PRIZE.vest,
  shorts: STEAM_PRIZE.kit.short,
  socks: STEAM_PRIZE.kit.sock,
  hat: { style: 'steam', c: '#1b2436' },
});
let steamArt = '';
export const steamPic = () => {
  if (!steamArt) {
    const v = document.createElement('canvas');
    v.width = 840;
    v.height = 420;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    const e = makeSteam(() => 0.5),
      i = e.hills.findIndex(q => q[0] > 2.1 * STEAM.mile && q[1] > 40);
    e.d = e.hills[i][0] + 40;
    e.y = e.ground(e.d) + 74;
    e.air = true;
    e.vx = 420;
    e.vy = 40;
    e.full = 1;
    e.whistles = [1, 2, 3].map(k => ({ d: e.d + 60 + k * 62, y: e.y + 66 - k * k * 5 }));
    drawValley(c, 840, e, {
      legs: 0.9,
      look: stHero(),
      pose: 'run',
      tm: 2.2,
      zoom: 0.95,
      cam: 40,
      train: e.d / STEAM.mile + 0.27,
      flip: 1,
      go: 1,
    });
    steamArt = v.toDataURL('image/jpeg', 0.86);
  }
  return `<img src="${steamArt}" alt="">`;
};
export const drawSteamMedal = (c, x, y, r, turn, won) => {
  c.save();
  c.translate(x, y);
  c.scale(turn, 1);
  disc(c, 0, 0, r, won ? '#8f5f00' : '#8f8599');
  disc(c, 0, 0, r * 0.95, won ? '#ffcf4a' : '#cfc6d6');
  disc(c, 0, 0, r * 0.84, won ? '#1f5b3c' : '#aaa0b4');
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    disc(c, Math.cos(a) * r * 0.895, Math.sin(a) * r * 0.895, r * 0.035, won ? '#8f5f00' : '#8f8599');
  }
  c.save();
  c.globalAlpha = won ? 1 : 0.45;
  [
    [-0.36, -0.42, 0.15],
    [-0.16, -0.55, 0.2],
    [0.12, -0.6, 0.24],
  ].forEach(([a, b, q]) => disc(c, a * r, b * r, q * r, '#ffffffd8'));
  drawPuffer(c, r * 0.62, r * 0.42, r / 92, 0.2, 1);
  c.restore();
  box(c, -r * 0.72, r * 0.4, r * 1.44, r * 0.07, won ? '#ffcf4a' : '#8f8599');
  OLY_TEXT(c, '14 MILES', 0, r * 0.7, r * 0.25, won ? '#ffe9a8' : '#776d82');
  c.restore();
};
export const steamBadges = {},
  steamBadge = won => {
    won = !!won;
    if (!steamBadges[won]) {
      const v = document.createElement('canvas');
      v.width = v.height = 240;
      const c = v.getContext('2d');
      c.lineCap = c.lineJoin = 'round';
      drawSteamMedal(c, 120, 120, 112, 1, won);
      const u = v.toDataURL();
      if (!document.fonts.check('800 20px "Barlow Condensed"')) return `<img src="${u}" alt="">`;
      steamBadges[won] = u;
    }
    return `<img src="${steamBadges[won]}" alt="">`;
  };
Object.assign(PRIZE_VESTS, {
  steam: (c, v) => {
    c.fillStyle = '#d9e6f2';
    c.fillRect(-20, -46, 46, 54);
    for (let i = 0; i < 9; i++) limb(c, [-20 + i * 5.4, -46], [-20 + i * 5.4, 8], 1.3, '#7f9cc4');
    poly(
      c,
      [
        [-9, -24],
        [12, -24],
        [14, 8],
        [-20, 8],
        [-20, -8],
      ],
      v.c,
    );
    [
      [-7, -24],
      [9, -24],
    ].forEach(([x, y]) => {
      limb(c, [x, y], [x - 2, -44], 4, v.c);
      disc(c, x, y + 1, 2.4, v.e);
    });
    box(c, -3, -19, 11, 9, tint(v.c, 0.8), 2);
    poly(
      c,
      [
        [-4, -40],
        [10, -40],
        [4, -31],
      ],
      v.d,
    );
  },
});
Object.assign(PRIZE_TRIMS, {
  steam: (c, q, at, w, line) => {
    line(
      [
        [0.05, 0],
        [1, 0],
      ],
      q.d,
      1.3,
    );
    line(
      [
        [1, -w],
        [1, w],
      ],
      q.e,
      2.4,
    );
  },
});
Object.assign(PRIZE_HATS, {
  steam: (c, dome, peak) => {
    dome(-19, -3);
    c.save();
    c.clip();
    limb(c, [-15, -5], [13, -9], 5, '#0f1624');
    limb(c, [-15, -8.4], [13, -12.2], 1.4, '#ffcf4a');
    c.restore();
    peak([8, -7], [15, -8], [19, -3.6]);
    disc(c, 5.4, -13, 2.8, '#ffcf4a');
    disc(c, 5.4, -13, 1.3, '#c8202f');
  },
});

/* ---------- the party at the station ---------- */
export const drawSteamParty = (cv, t, name, look, beat, won) => {
  const q = cv.getBoundingClientRect(),
    { c, w, h } = fit(cv, 640 * Math.max(1, q.height / Math.max(320, q.width) / 1.25)),
    foot = cv.nextElementSibling ? cv.nextElementSibling.offsetHeight : 0,
    fl = h - Math.max(110, ((foot + 40) * h) / Math.max(1, q.height)) - 78,
    mid = w / 2,
    b = t / beat,
    hop = z => Math.abs(Math.sin(z * Math.PI)),
    big = Math.min(1.3, Math.max(1.05, w / 460)),
    by = h * 0.1,
    rail = fl - 74,
    bounce = hop(b) * 5;
  const g = c.createLinearGradient(0, 0, 0, rail);
  [
    [0, '#2a2a6b'],
    [0.5, '#a0508a'],
    [0.8, '#f58a5a'],
    [1, '#ffd79a'],
  ].forEach(([a, k]) => g.addColorStop(a, k));
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 36; i++)
    disc(
      c,
      rnd(i) * w,
      rnd(i + 99) * rail * 0.4,
      1 + rnd(i + 7),
      `rgba(255,255,255,${0.35 + 0.35 * Math.sin(t * 2 + i)})`,
    );
  c.beginPath();
  c.moveTo(0, rail + 9);
  for (let x = 0; x <= w + 20; x += 20)
    c.lineTo(x, rail - 120 - 34 * Math.sin(x / 130 + 1) - 22 * Math.abs(Math.sin(x / 47)));
  c.lineTo(w + 20, rail + 9);
  c.closePath();
  c.fillStyle = '#6b5590';
  c.fill();
  for (let j = 0; j < 4; j++) {
    const u = t / 2.5 + j * 0.27,
      n = Math.floor(u),
      k = u % 1;
    if (k > 0.12)
      burst(
        c,
        w * (0.08 + 0.84 * rnd(n * 7 + j)),
        by + 170 + (rail - by - 330) * rnd(n * 3 + j + 50),
        (k - 0.12) / 0.88,
        60 + 30 * rnd(n + j),
        (n + j) % 4,
        ['#ffd23d', '#ff6a5c', '#7fe0a0', '#ffffff', '#7fd3f5'][(n + j) % 5],
        '#ffcf4a',
        22,
        '',
      );
  }
  /* the station with its long roof */ box(c, -10, rail - 150, w + 20, 152, '#c9c2b8');
  for (let i = 0; i < 80; i++)
    box(c, rnd(i) * w, rail - 146 + rnd(i + 90) * 140, 20, 9, i % 2 ? '#aaa296' : '#ddd6cc', 2);
  along(w, 0, 118, 90, (x, i) => {
    box(c, x + 30, rail - 112, 40, 52, '#4a4d5c', 3);
    box(c, x + 33, rail - 109, 34, 46, '#ffe9a8', 2);
    limb(c, [x + 50, rail - 109], [x + 50, rail - 63], 2, '#4a4d5c');
  });
  box(c, -10, rail - 176, w + 20, 28, '#7a1424');
  for (let i = 0; i * 26 < w + 30; i++)
    poly(
      c,
      [
        [i * 26 - 13, rail - 149],
        [i * 26 + 13, rail - 149],
        [i * 26, rail - 130],
      ],
      i % 2 ? '#fff' : '#c8202f',
    );
  drawTuNamePlate(c, mid, rail - 156, 'TYWYN');
  {
    const n = Math.max(1, Math.ceil(w / 420));
    for (let i = 0; i < n; i++) drawBunting(c, (i * w) / n, ((i + 1) * w) / n, by + 150, 28, t, i);
  }
  /* the engine, bouncing to the music and tooting */ box(c, -10, rail + 6, w + 20, 40, '#8f887e');
  limb(c, [0, rail + 8], [w, rail + 8], 4, '#cdd2da');
  {
    const s = Math.min(1.75, w / 270),
      x = Math.min(w - 16, mid + 118 * s);
    for (let i = 0; i < 3; i++) drawCoach(c, x - (128 + i * 112) * s, rail + 8 - (i % 2 ? 0 : bounce * 0.6), s, t, i);
    c.save();
    c.translate(x - 60 * s, rail + 8);
    c.rotate(Math.sin(b * Math.PI) * 0.025);
    c.translate(-(x - 60 * s), -(rail + 8));
    drawPuffer(c, x, rail + 8 - bounce, s, t, 0.5);
    c.restore();
    drawPuffs(c, x - 18 * s, rail - 84 * s, s * 1.1, t, 0.5, 12);
    if (b % 8 > 6.6) {
      [0, 1, 2].forEach(i => {
        c.beginPath();
        c.arc(x - 48 * s, rail - 74 * s, 16 + i * 13 + ((b * 20) % 12), -2.4, -0.8);
        c.lineWidth = 4;
        c.strokeStyle = '#ffd23d';
        c.stroke();
      });
      OLY_TEXT(c, 'TOOT TOOT!', x - 74 * s, rail - 124 * s, 38, '#ffd23d', 220, '#24102f');
    }
  }
  /* everybody on the platform */ box(c, -10, fl - 28, w + 20, h, '#a9a4ad');
  box(c, -10, fl - 28, w + 20, 6, '#fff');
  for (let i = 0; i < 60; i++) box(c, rnd(i) * w, fl - 14 + rnd(i + 30) * (h - fl), 40, 2, '#8d8890');
  const wide = Math.min(w * 0.36, 250),
    dance = (x, y, s, i, lk) => {
      const part = Math.floor(b / 8) % 3,
        f = b + (i % 2) * 0.5,
        up = part === 1 ? hop(b) * 8 : hop(f) * 14;
      c.save();
      c.translate(x, y - up);
      c.rotate(part === 2 ? Math.sin((b * Math.PI) / 2 + i) * 0.14 : 0);
      drawRunner(c, 0, 0, s, b * Math.PI + i, lk, part === 1 ? 'run' : Math.floor(b / 2 + i) % 3 ? 'win' : 'rest');
      c.restore();
    };
  const driver = {
    ...tuPerson(2),
    age: 'older',
    beard: 'full',
    vest: STEAM_PRIZE.vest,
    shorts: { ...STEAM_PRIZE.kit.short, long: true },
    hat: { style: 'steam', c: '#1b2436' },
    glasses: null,
  };
  dance(mid - wide * 1.1, fl + 4, big * 0.95, 1, tuPerson(5));
  dance(mid + wide * 1.12, fl + 4, big * 0.95, 2, tuPerson(10));
  dance(mid + wide * 0.5, fl + 10, big * 1.08, 3, driver);
  dance(mid - wide * 0.3, fl + 28, big * 1.24, 0, { ...look, fit: 1 });
  const bw = Math.min(w - 36, 580);
  box(c, mid - bw / 2 - 4, by - 4, bw + 8, 98, '#ffcf4a', 10);
  box(c, mid - bw / 2, by, bw, 90, won ? '#1f5b3c' : '#5b4a6a', 8);
  OLY_TEXT(c, won ? `${name} beat the train!` : 'Beat the Steam Train', mid, by + 60, 50, '#fff', bw - 34, '#24102f');
  if (won) {
    const fall = Math.max(0, 1 - t / 0.9);
    drawSteamMedal(
      c,
      w > 760 ? mid + bw / 2 + 74 : mid,
      (w > 760 ? by + 44 : by + 152) - fall * fall * h,
      w > 760 ? 58 : 48,
      calm ? 1 : Math.cos(t * 1.6),
      true,
    );
  }
  {
    const top = fl + 48,
      n = Math.max(5, Math.round(w / 88));
    box(c, 0, top, w, 9, '#5b2a1c');
    box(c, 0, top + 9, w, 40, '#f4f0e6');
    for (let i = 0; i * 22 < w + 30; i++) box(c, i * 44, top + 9, 22, 40, '#c8202f30');
    for (let i = 0; i < n; i++) {
      const x = (w * (i + 0.5)) / n,
        y = top + 2 - hop(b + i * 0.25) * 5;
      if (i % 2) {
        poly(
          c,
          [
            [x - 24, y - 15],
            [x + 26, y - 15],
            [x + 26, y - 1],
            [x - 24, y - 1],
          ],
          '#f2bd3f',
        );
        box(c, x - 24, y - 24, 50, 9, '#fff', 4);
        [-14, 2, 18].forEach(k => disc(c, x + k, y - 26, 4, '#e2321f'));
      } else {
        box(c, x - 13, y - 21, 26, 20, '#ffffff', 6);
        c.beginPath();
        c.arc(x + 15, y - 12, 6, -1.4, 1.4);
        c.lineWidth = 3;
        c.strokeStyle = '#fff';
        c.stroke();
        limb(c, [x - 13, y - 13], [x + 13, y - 13], 3, '#1b3f8f');
        for (let j = 0; j < 2; j++) {
          const k = (t * 0.6 + j / 2) % 1;
          c.globalAlpha = 0.5 * (1 - k);
          disc(c, x - 4 + j * 8, y - 26 - k * 22, 4 + k * 5, '#fff');
          c.globalAlpha = 1;
        }
      }
    }
  }
  for (let i = 0; i < 70; i++) {
    const y = (rnd(i) * h + t * (50 + rnd(i + 3) * 60)) % h;
    c.save();
    c.translate(rnd(i + 20) * w + Math.sin(t + i) * 14, y);
    c.rotate(t * 3 + i);
    box(c, -4, -2.4, 8, 5, ['#c8202f', '#fff', '#1f5b3c', '#ffd23d'][i % 4]);
    c.restore();
  }
};
const drawTuNamePlate = (c, x, y, s) => {
  c.font = `800 26px ${ST_FONT}`;
  const k = c.measureText(s).width + 34;
  box(c, x - k / 2, y - 14, k, 34, '#1f5b3c', 4);
  box(c, x - k / 2 + 3, y - 11, k - 6, 28, '#f0e6cf', 3);
  OLY_TEXT(c, s, x, y + 12, 26, '#1f5b3c');
};
/* a train rhythm: clickety-clack, with a banjo on top */
PARKSONGS.steam = {
  key: 55,
  steps: 226,
  lead: 'banjo',
  chordal: 'banjo',
  scale: MAJOR,
  chords: '11441551',
  kick: 'x...x...x...x...',
  snare: 'x.xxx.xxx.xxx.xx',
  hat: '..x...x...x...x.',
  low: '1...5...1...5...',
  comp: '..x...x...x...x.',
  tune: [
    '1.3.5.6.5.3.1.3.',
    '5.6.a.6.5.3.5...',
    '4.6.a.6.4.6.a.6.',
    'a.b.a.6.5.3.1...',
    '1.3.5.a.b.a.5.3.',
    '5.5.7.b.7.5.4.2.',
    '5.7.b.d.b.7.5.7.',
    'a.a.5.3.a---....',
  ],
};
PARKSONGS.steamparty = {
  key: 60,
  steps: 244,
  lead: 'brass',
  chordal: 'banjo',
  scale: MAJOR,
  chords: '14151451',
  kick: 'x...x...x...x...',
  snare: '..x.x.xx..x.x.xx',
  hat: 'x.x.x.x.x.x.x.x.',
  low: '1...5...1...5...',
  comp: '..x...x...x...x.',
  tune: [
    '5.5.3.5.a.5.3.5.',
    '6.6.4.6.a---6...',
    '5.3.5.a.c.a.5.3.',
    '2.4.5.7.5---....',
    '5.5.3.5.a.b.c.a.',
    '4.6.a.c.a.6.4.6.',
    '5.7.b.d.c.b.a.7.',
    'a.5.a.b.a---....',
  ],
};

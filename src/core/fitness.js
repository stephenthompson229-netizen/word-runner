/* HOW FAST THE RUNNER IS */
import { hash, mmss, secsWord } from './tools.js';
import { isMaster } from './level.js';

export const sessions = r => r.train.vo2 + r.train.lt + r.train.long;
/* Jack Daniels' running equations: oxygen used at a speed (metres a minute), and the share of VO2 max that can be held for t minutes */
const oxygen = v => -4.6 + 0.182258 * v + 0.000104 * v * v,
  speed = o => (-0.182258 + Math.sqrt(0.182258 ** 2 + 0.000416 * (o + 4.6))) / 0.000208;
const held = t => 0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t);
const vdot = (sec, d = 5000) => oxygen(d / (sec / 60)) / held(sec / 60);
const raceTime = (vd, d) => {
  let a = d / 600,
    b = d / 40;
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    oxygen(d / m) / held(m) > vd ? (a = m) : (b = m);
  }
  return b * 60;
};
const grown = n => (1 - BODY.fade ** Math.min(TRAIN_MAX, n)) / (1 - BODY.fade ** TRAIN_MAX);
/* hard blocks without enough base behind them count for less until the base catches up */
export const spare = (t, k) => Math.max(0, Math.min(TRAIN_MAX, t[k]) - SUPPORT[k](t));
/* elite blocks open when all three kinds are finished */
export const eliteOpen = t => Math.min(t.long, t.lt, t.vo2) >= TRAIN_MAX,
  masterOpen = t => Math.min(t.long, t.lt, t.vo2) >= ELITE.max,
  topOf = t => (masterOpen(t) ? MASTER.max : eliteOpen(t) ? ELITE.max : TRAIN_MAX),
  eliteDone = t => ['long', 'lt', 'vo2'].reduce((n, k) => n + Math.max(0, Math.min(ELITE.max, t[k]) - TRAIN_MAX), 0),
  masterDone = t => ['long', 'lt', 'vo2'].reduce((n, k) => n + Math.max(0, t[k] - ELITE.max), 0);
const systems = t => ({
  long: grown(t.long),
  lt: grown(t.lt - BODY.half * spare(t, 'lt')),
  vo2: grown(t.vo2 - BODY.half * spare(t, 'vo2')),
});
const bodyOf = t => {
  const s = systems(t),
    f = k => {
      const b = BODY[k];
      return b.lo + (b.hi - b.lo) * (b.long * s.long + b.lt * s.lt + b.vo2 * s.vo2);
    };
  return { vo2: f('vo2'), lt: f('lt'), cost: f('cost'), s };
};
const power = b => (b.vo2 * (1 + 0.85 * (b.lt - BODY.lt.lo))) / b.cost;
const SCALE = vdot(START_TIME) / power(bodyOf({ long: 0, lt: 0, vo2: 0 }));
/* the challenges lift the body itself (see BUILD), so the same challenge takes more seconds off a slow runner than a fast one. t[k] is how much of it is done, from 0 to 1 */
const builtOf = (t, k) => (t[k] || 0) + (t[k + '2'] ? MASTER.gain : 0); /* a master trophy adds a little more */
const lift = (b, t) => {
  let v = 0,
    l = 0,
    e = 0;
  for (const [k, q] of Object.entries(BUILD.of)) {
    const n = builtOf(t, k) * q.hard * BUILD.step;
    v += n * q.vo2;
    l += n * q.lt;
    e += n * q.base;
  }
  return { ...b, vo2: b.vo2 * (1 + v), lt: b.lt + l * (1 / 0.85 + b.lt - BODY.lt.lo), cost: b.cost / (1 + e) };
};
export const shellsOf = r => BEACH.shells.filter(x => (r.beachTop || 0) >= x[0] * 100).length,
  doneOf = r => ({ beach: shellsOf(r) / BEACH.shells.length, ...r.train });
export const trained = t =>
  raceTime(SCALE * power(lift(bodyOf(t), t)), 5000) - ELITE.saves * eliteDone(t) - MASTER.saves * masterDone(t);
/* a runner from before this model keeps any time they would have lost: old is [seconds, blocks done then], and it fades as they train on */
export const keepOld = r => {
  if (r.old === undefined) {
    const was = START_TIME - ['vo2', 'lt', 'long'].reduce((s, k) => s + (24 * (1 - 0.95 ** r.train[k])) / 0.05, 0);
    r.old = [Math.max(0, trained(r.train) - was), sessions(r)];
    r.log = r.log || [];
  }
  return r.old;
};
/* master blocks do not fade it, because they save less than the fading would take away */
export const fitness = (r, t = r.train) => {
  const o = keepOld(r),
    n = ['long', 'lt', 'vo2'].reduce((s, k) => s + Math.min(ELITE.max, t[k]), 0);
  return trained({ ...doneOf(r), ...t }) - (o ? o[0] * Math.max(0, 1 - (n - o[1]) / 20) : 0);
};
/* where n more blocks take one kind of training. It stops at the top of the stage, unless that opens the next stage. Then the rest of the session counts there, so finishing the last bit of a stage is never a wasted session. */
export const grownTo = (t, k, n) => {
  const top = topOf(t),
    to = Math.round((t[k] + n) * 100) / 100,
    next = to >= top ? topOf({ ...t, [k]: top }) : top;
  return Math.min(next, to);
};
export const nextSaves = (r, k, n = 1) => fitness(r) - fitness(r, { ...r.train, [k]: grownTo(r.train, k, n) });
/* a session's saving depends on the score: one block for 75%, and a bigger boost for a perfect one */
export const sessionSaves = (r, k) => {
  const a = Math.round(nextSaves(r, k)),
    b = Math.round(nextSaves(r, k, BOOST.most));
  return a < 1
    ? b < 1
      ? 'Saves less than a second'
      : `Saves up to ${secsWord(b)}`
    : b > a
      ? `Saves ${a} ${a === 1 ? 'second' : 'seconds'} for ${isMaster(r, k) ? `an ${Math.round(MASTER.full * 100)}%` : 'a 75%'} score, up to ${b} for a perfect one`
      : `Saves about ${a} ${a === 1 ? 'second' : 'seconds'}`;
};
export const kitSaves = r => SHOES[r.tier].saves + (r.vest ? KIT_SAVES : 0) + (r.short ? KIT_SAVES : 0);
/* everything on the fitness page, worked out from the runner's 5k fitness */
export const profileOf = r => {
  const T = fitness(r),
    vd = vdot(T),
    b = lift(bodyOf(r.train), doneOf(r)),
    vo2 = (b.vo2 * vd) / (SCALE * power(b)),
    g = (b.lt - BODY.lt.lo) / (BODY.lt.hi - BODY.lt.lo);
  const lt = speed(vd * (0.84 + 0.05 * g)),
    stay = 0.8 * b.s.long + 0.15 * b.s.lt + 0.05 * b.s.vo2,
    kit = (T - kitSaves(r)) / T;
  return {
    T,
    vo2,
    lt,
    share: b.lt,
    endurance:
      Math.round((1500 + 60 * vo2 + 3000 * stay) / 10) * 10 +
      Math.round(
        Object.entries(BUILD.of).reduce((n, [k, q]) => n + builtOf(doneOf(r), k) * q.hard * q.base * BUILD.base, 0) /
          10,
      ) *
        10,
    s: b.s,
    races: DISTANCES.map(([n, d]) => [
      n,
      d,
      raceTime(vd, d) * (d > 5000 ? (d / 5000) ** (0.05 * (1 - stay)) : 1) * kit,
    ]),
  };
};
export const perKm = v => mmss(Math.round(60000 / v));
export const paces = r => {
  const p = profileOf(r);
  return { easy: `${perKm(p.lt * 0.88)} to ${perKm(p.lt * 0.78)}`, lt: perKm(p.lt), vo2: perKm(p.lt * 1.09) };
};
/* the next race is at the parkrun this runner has done least, in list order, so newly added ones come up soon */
export const course = r => {
  const n = COURSES.map(c => r.races.filter(x => x.c === c.id).length);
  return COURSES[n.indexOf(Math.min(...n))];
};
/* the song for the next race. Half of them have the song from Man v Horse, and the rest have the parkrun's own tune. In every two races there is one of each, in a random order, so it never comes three times in a row.
   Like the weather, it is fixed by the runner's id and race count, so the plan and the race always agree. */
export const raceTune = r => {
  const n = r.races.length,
    first = parseInt(hash(`${n >> 1} song ${r.id}`), 36) % 100 < 50;
  return first === !(n % 2) ? CHALLENGE.horse.tune : course(r).id;
};
export const predict = (r, c) =>
  fitness(r) - kitSaves(r) - FUEL.reduce((s, f) => s + (r.fuel[f.id] ? f.saves : 0), 0) + c.hill;
/* the weather for a runner's next race is fixed by their id and race count, so reloading the page cannot change it */
export const sky = r => {
  let n = parseInt(hash(r.id + ' weather ' + r.races.length), 36) % 100;
  return WEATHER.find(w => (n -= w.chance) < 0) || WEATHER[0];
};
export const weatherCost = (w, c) => w.slows + (EXPOSED.includes(c.id) ? w.exposed : 0);
/* the pacer hired for the next race, or undefined */
export const PACERS = FUEL.filter(f => f.kind === 'pacer'),
  pacerOf = fuel => PACERS.find(f => fuel[f.id]);
export const strat = id => STRATEGIES.find(s => s.id === id) || STRATEGIES[0];
export const stage = r => STAGES.filter(s => sessions(r) >= s[0]).pop()[1];

export const best = (races, id) =>
  races.filter(x => !id || x.c === id).reduce((a, x) => (!a || x.t < a.t ? x : a), null);
/* awards can be added to the end of the list after somebody has already run that fast. r.shown is how many awards were in the list at the runner's last race, so the next race also gives the show for any that are new. The four from 11:30 down were added before this was kept. */

export const fastNear = r => {
  const b = best(r.races);
  return b ? Math.min(0.99, GOAL / b.t) ** 3 : 0;
};

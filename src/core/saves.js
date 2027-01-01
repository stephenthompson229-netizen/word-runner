/* A PLAYER'S SAVE. SAVE has everything that is kept about a runner: what it starts as, what is allowed, and what happens to it when two copies of the same runner meet. Nothing in here needs a page, so it can all be tested in a moment.
   Real players have weeks in these saves. So: never take something out of a save, never make a rule stricter, and add a new thing in a way that a save without it is still right.

   start: what a new runner has. When there is one, a save must have it, of the same kind.    ok: is this allowed?    tidy: puts a part of it right, or leaves it out by giving undefined.
   join: which of the two is kept when two copies meet. low: the lower one. high: the higher one. A function works it out. With nothing, it comes from the copy that is kept, which is the one that has got further. */
import { joinTries, tidyTries } from './tries.js';

const whole = (lo, hi) => v => Number.isInteger(v) && v >= lo && v <= hi;
const DAY = 864e5;
export const today = () => {
  const d = new Date();
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
};

/* the questions of the day: { day: [right, asked] }, for the last few days. The better one of two is kept. */
const DQ_KEEP = 8;
const dqFair = v =>
  Array.isArray(v) && v.length === 2 && v.every(n => Number.isInteger(n) && n >= 0 && n < 1e4) && v[0] <= v[1];
const dqMost = (a, b) => (!a || (b && (b[1] > a[1] || (b[1] === a[1] && b[0] > a[0]))) ? b : a);
export const joinDays = (a, b) => {
  const o = {};
  for (const q of [a, b])
    if (q && typeof q === 'object')
      for (const [d, v] of Object.entries(q))
        if (/^\d{5}$/.test(d) && dqFair(v) && d > today() - DQ_KEEP && d < today() + 2) o[d] = dqMost(o[d], v);
  return o;
};
/* the days in a row: the newer run of days, and the best that there has ever been */
const joinStreak = (a, b) => {
  if (!a || !b) return a || b || null;
  const x = a.last > b.last || (a.last === b.last && a.n >= b.n) ? a : b;
  return { ...x, best: Math.max(a.best, b.best) };
};
export const joinRaces = (a, b) =>
  Object.values(Object.fromEntries([...b, ...a].map(x => [x.id, x]))).sort((x, y) => x.at - y.at);

/* a round of questions that has been started. One that is damaged is left out, and the runner starts another. */
const goodRound = (u, Q) =>
  u &&
  typeof u === 'object' &&
  Q[u.q] &&
  ['order', 'tried', 'miss', 'topics'].every(k => Array.isArray(u[k])) &&
  u.slots &&
  typeof u.slots === 'object' &&
  u.order.length === 4 &&
  u.order.every(whole(0, 3)) &&
  (u.size === undefined || whole(3, 30)(u.size)) &&
  [undefined, 1].includes(u.two) &&
  (u.hard === undefined || Array.isArray(u.hard)) &&
  (u.second === undefined || Number.isInteger(u.second)) &&
  ['n', 'ok', 'pts'].every(k => Number.isInteger(u[k]))
    ? u
    : null;
const goodRace = x =>
  x &&
  /^[a-z0-9]{4,20}$/.test(x.id) &&
  COURSES.some(c => c.id === x.c) &&
  Number.isInteger(x.t) &&
  x.t > TIMES.fast &&
  x.t < TIMES.slow &&
  x.at > 1.7e12 &&
  x.at < Date.now() + 2 * DAY;

/* The best tries at the challenges come from challenges.js: { steamBest: ['low', 0, 1e6] } is which is better, and the least and most it can be. A runner who has not tried one does not have it. */
const SCORE_FIELDS = Object.fromEntries(
  Object.values(CHALLENGE).flatMap(C =>
    Object.entries({ ...C.scores, ...C.counts }).map(([k, [join, lo, hi]]) => [
      k,
      { ok: v => v === undefined || whole(lo, hi)(v), join },
    ]),
  ),
);
const count = { ok: v => v === undefined || whole(0, 1e6)(v), join: 'high' };
// eslint-disable-next-line game/taken-somewhere -- the tests take it
export const SAVE = {
  /* who it is. rev goes up by one each time it is saved. named: when the name was last changed. from: the runner that this is a copy of. hide: not on the leaderboard. */
  v: { start: () => 1, ok: v => v === 1 },
  id: {
    start: () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    ok: v => /^r[a-z0-9]{6,20}$/.test(v),
  },
  rev: { start: () => 0, ok: whole(0, 1e9) },
  name: { start: () => '' },
  named: { tidy: v => (v > 1.7e12 && v < Date.now() + 2 * DAY ? v : undefined) },
  from: {},
  hide: {},
  friend: { ok: v => !v }, // somebody else's results are not a save
  /* points, and rounds of questions. lvl: how hard the questions are. tens and nines: rounds with ten and with nine right. */
  pts: { start: () => 0, ok: whole(0, 1e7) },
  earned: { start: () => 0, ok: whole(0, 1e7) },
  lvl: { start: () => 0 },
  rounds: { start: () => 0, ok: whole(0, 1e6) },
  ready: { start: () => false },
  tens: count,
  nines: count,
  photoPts: { tidy: v => (v === 1 ? 1 : undefined) },
  prime: { ok: v => v === undefined || whole(0, 1)(v), join: 'high' }, // the badge from the prime question: PRIME in settings.js
  /* what they wear, and what they have bought. body: how they look. */
  vests: { start: () => [] },
  shorts: { start: () => [] },
  vest: { start: () => null },
  short: { start: () => null },
  tier: { start: () => 0, ok: v => !!SHOES[v] },
  shoe: { start: () => SHOE_COLOURS[0][0] },
  designs: { start: () => [] },
  design: { start: () => 'plain' },
  glasses: { start: () => [] },
  glass: { start: () => null },
  glassC: { start: () => EXTRA_COLOURS[0][0] },
  hats: { start: () => [] },
  hat: { start: () => null },
  sock: { start: () => null },
  wrist: { start: () => null },
  ear: { start: () => null },
  pack: { start: () => null },
  streak: {
    start: () => null,
    ok: v => !v || (whole(1, 1e5)(v.n) && whole(1, 1e5)(v.best) && v.best >= v.n && whole(0, today() + 2)(v.last)),
    join: joinStreak,
  },
  hatC: { start: () => EXTRA_COLOURS[2][0] },
  /* training, with the trophies from the challenges. log: each session, for the chart and the level of the next one (see level.js). old: what a runner from before the training changed is allowed to keep. runs: long runs, which choose the next route. owed, owedLt and owedLong: a session that is paid for. */
  train: { start: () => ({ vo2: 0, lt: 0, long: 0 }) },
  log: { start: () => [] },
  old: { start: () => null },
  runs: {},
  owed: {},
  owedLt: {},
  owedLong: {},
  owed2: {}, // master levels that are paid for
  tries: { tidy: v => tidyTries(v), join: joinTries }, // at each challenge: see tries.js
  /* for the next race: what they bought, and how they want to run it */
  fuel: { start: () => ({}) },
  plan: {},
  /* questions. seen and missed: which ones. st: right first time and asked, for each topic. laps and lapped: how often they have been through a whole set. set: the set they are on. side: where they were in the others. cur: the round they are in. */
  seen: { start: () => ({}) },
  missed: { start: () => ({}) },
  st: { start: () => ({}) },
  laps: {},
  lapped: {},
  set: { tidy: (v, { SETS }) => (v && !SETS[v] ? undefined : v) },
  side: {
    tidy: (v, { Q }) => {
      if (v) for (const x of Object.values(v)) x.cur = goodRound(x.cur, Q);
      return v;
    },
  },
  dq: { tidy: v => joinDays(v), join: joinDays },
  /* races. shown: how many of the awards they have had the show for. */
  races: { start: () => [], tidy: v => v.filter(goodRace), join: joinRaces },
  shown: {},
  cur: { start: () => null, tidy: (v, { Q }) => goodRound(v, Q) },
  body: { start: () => firstLook() },
  steamMiss: { ok: v => v === undefined || whole(0, 1e6)(v) }, // races lost to the steam train before the first win
  busMiss: { ok: v => v === undefined || whole(0, 1e6)(v) }, // school buses missed in a row
  ...SCORE_FIELDS,
};
/* what the save calls a challenge that is paid for, but not won yet */
export const owedOf = k => 'owed' + k[0].toUpperCase() + k.slice(1);
/* the challenges with a trophy of their own, which is kept with the training. The beach run has shells instead. */
export const TROPHIES = Object.keys(CHALLENGE).filter(k => CHALLENGE[k].prize);
for (const k of TROPHIES) SAVE[owedOf(k)] = {};
/* the challenges with a master level. It is kept with the training too: camp2 is 1 when it is won, and camp2s is the best score. */
const MASTERED = Object.keys(CHALLENGE).filter(k => CHALLENGE[k].master);

export const newRunner = name => ({
  ...Object.fromEntries(Object.entries(SAVE).flatMap(([k, F]) => (F.start ? [[k, F.start()]] : []))),
  name,
});

/* text, numbers and lists, and nothing that could run or be drawn on a page */
const PLAIN = /^[\w #.,:()-]{0,60}$/;
const clean = (v, deep = 0) => {
  if (v === null || typeof v === 'boolean' || Number.isFinite(v)) return v;
  if (typeof v === 'string' && PLAIN.test(v)) return v;
  if (!v || typeof v !== 'object' || deep > 7) throw 0;
  if (Array.isArray(v)) {
    if (v.length > 5000) throw 0;
    return v.map(x => clean(x, deep + 1));
  }
  return Object.fromEntries(
    Object.entries(v).map(([k, x]) => {
      if (!PLAIN.test(k) || ['__proto__', 'constructor', 'prototype'].includes(k)) throw 0;
      return [k, clean(x, deep + 1)];
    }),
  );
};
/* the trophies have to be possible: 1 when it is won, and won when the best place is good enough */
const goodTrain = r => {
  const t = r.train;
  return (
    ['vo2', 'lt', 'long'].every(k => t[k] >= 0 && t[k] <= MASTER.max) &&
    TROPHIES.every(k => [undefined, 0, 1].includes(t[k])) &&
    TROPHIES.every(k => {
      const [field, last] = CHALLENGE[k].place || [];
      return !field || !!t[k] === r[field] <= last;
    }) &&
    MASTERED.every(
      k => [undefined, 0, 1].includes(t[k + '2']) && (t[k + '2s'] === undefined || whole(0, 1e6)(t[k + '2s'])),
    )
  );
};
/* gives a tidy copy of a save from somewhere else, or throws if it is not one. known: { Q, SETS }, the questions and the sets of them that there are. What SAVE does not know about is kept, because it may come from a newer version of the game. */
export const checkSave = (raw, known) => {
  if (!raw || typeof raw !== 'object' || typeof raw.name !== 'string' || !raw.name.trim()) throw 0;
  const base = newRunner('x'),
    kind = v => (Array.isArray(v) ? 'list' : typeof v),
    r = { ...base, ...clean({ ...raw, name: '' }), name: raw.name.trim().slice(0, 16) };
  for (const k of Object.keys(base)) if (base[k] !== null && (r[k] === null || kind(r[k]) !== kind(base[k]))) throw 0;
  /* two devices could once join up as a first place with no trophy. It was won, so the trophy goes back. */
  if (r.horseTop === 1 && !r.train.horse) r.train.horse = 1;
  for (const [k, F] of Object.entries(SAVE)) if (F.ok && !F.ok(r[k])) throw 0;
  if (!goodTrain(r)) throw 0;
  for (const [k, F] of Object.entries(SAVE)) {
    if (!F.tidy) continue;
    const v = F.tidy(r[k], known);
    if (v === undefined) delete r[k];
    else r[k] = v;
  }
  return r;
};

/* ---------- when two copies of a runner meet ----------
   What has been won stays won. The trophies and the best scores of both are kept, and everything else comes from the one that is kept. */
const better = (o, k, x, how) => {
  if (x && (!o[k] || (how === 'low' ? x < o[k] : x > o[k]))) o[k] = x;
};
const BEST_FIELDS = Object.entries(SAVE).filter(([, F]) => ['low', 'high'].includes(F.join));
export const joinWins = (keep, other) => {
  const r = { ...keep, train: { ...keep.train } },
    a = r.train,
    b = other.train;
  for (const [k, F] of BEST_FIELDS) better(r, k, other[k], F.join);
  for (const k of MASTERED) {
    if (b[k] && !a[k]) {
      a[k] = 1;
      delete r[owedOf(k)];
    }
    if (b[k + '2'] && !a[k + '2']) {
      a[k + '2'] = 1;
      if (r.owed2) {
        r.owed2 = { ...r.owed2 };
        delete r.owed2[k];
      }
    }
    better(a, k + '2s', b[k + '2s'], CHALLENGE[k].master);
  }
  return r;
};
/* the same for two copies with the same wins */
export const winList = r =>
  BEST_FIELDS.map(([k]) => r[k] || 0).join() +
  MASTERED.map(k => [k, k + '2', k + '2s'].map(q => r.train[q] || 0)).join();
/* the newest name wins */
const newName = (a, b) => {
  const x = (b.named || 0) > (a.named || 0) ? b : a;
  return { name: x.name, ...(x.named ? { named: x.named } : {}) };
};
/* the questions that somebody has answered, leaving out one that is still on the screen */
export const answered = r => Object.keys(r.seen).filter(k => !(r.cur && r.cur.q === k && !r.cur.done));
export const sameLap = (a, b) => (a.laps || 0) === (b.laps || 0);
/* one runner from two copies. learnt: the questions that the other one has learnt or missed, which then count here too. */
export const joinSaves = (keep, other, learnt) => {
  const r = { ...joinWins(keep, other), ...newName(keep, other), seen: { ...keep.seen }, missed: { ...keep.missed } };
  for (const [k, F] of Object.entries(SAVE)) if (typeof F.join === 'function') r[k] = F.join(keep[k], other[k]);
  for (const k of learnt)
    if (!r.seen[k]) {
      r.seen[k] = 1;
      if (other.missed[k]) r.missed[k] = other.missed[k];
    }
  r.rev = Math.max(keep.rev, other.rev);
  return r;
};

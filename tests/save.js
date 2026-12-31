/* ARE THE RULES FOR A SAVE RIGHT? These test src/core/saves.js by itself, without a browser, so they take a moment. The rest of what happens to saves is in history.js. The list of the functions in the database is checked here too. */
const assert = require('assert/strict'),
  fs = require('fs'),
  path = require('path'),
  vm = require('vm'),
  { fileOf, AHEAD } = require('./lib.js'),
  { makeDb } = require('./db.js'),
  { core, functions } = require('./build.js');

/* the saves were made on a calendar that is ahead of the real one, like the phones in the other tests */
const world = vm.createContext({ AHEAD });
vm.runInContext(
  `{ const D = Date; globalThis.Date = class extends D {
    constructor(...a) { a.length ? super(...a) : super(D.now() + AHEAD); }
    static now() { return D.now() + AHEAD; }
  }; }`,
  world,
);
for (const f of ['settings.js', 'challenges.js']) vm.runInContext(String(fileOf(f)), world, { filename: f });
vm.runInContext(core(), world, { filename: 'core' });
const { SAVE, MASTER_CH, newRunner, checkSave, joinSaves, joinWins, answered, today } = vm.runInContext('CORE', world),
  CHALLENGE = vm.runInContext('CHALLENGE', world);
const known = { Q: { q1: {}, q2: {} }, SETS: { en: 1 } },
  plain = v => JSON.parse(JSON.stringify(v)),
  check = r => plain(checkSave(plain(r), known)),
  refused = r => {
    try {
      check(r);
      return false;
    } catch {
      return true;
    }
  };
const OLD = JSON.parse(fs.readFileSync(path.join(__dirname, 'saves.json'))).flatMap(x => Object.values(x.save.runners)),
  FULL = OLD.at(-1);
/* the best tries at the challenges, written out here on purpose, so that a slip in challenges.js is noticed. A few of the most and least that they can be are here too. */
const LOW = 'twoTop olyTop olyBest crossTop crossBest ultraBest horseTop horseBest tubeBest steamBest'.split(' '),
  HIGH = 'campTop mileTop beach beachTop beachRuns horseTries tens nines'.split(' '),
  LIMITS = {
    olyTop: [1, 10],
    crossTop: [1, 14],
    horseTop: [1, 4],
    twoTop: [7178, 7200],
    mileTop: [0, 300],
    pts: [0, 1e7],
  };

const checks = {
  'every save from the past is accepted, and nothing in it changes': async () => {
    assert.ok(OLD.length > 30);
    for (const r of OLD) {
      const now = check(r);
      for (const k of Object.keys(r)) if (k !== 'dq') assert.deepEqual(now[k], r[k], k);
    }
  },
  'a new runner is a good save, and shares nothing with the next one': async () => {
    const a = newRunner('Ann'),
      b = newRunner('Bo');
    assert.equal(check(a).name, 'Ann');
    for (const k of Object.keys(a)) if (a[k] && typeof a[k] === 'object') assert.notEqual(a[k], b[k], k);
  },
  'everything that the game writes in a save is in the table': async () => {
    const code = String(fileOf('game.js')),
      wrote = new Set([...code.matchAll(/\b(?:r|me\(\))\.([a-zA-Z]\w*) (?:\|\|)?=(?!=)/g)].map(m => m[1]));
    for (const r of OLD) for (const k of Object.keys(r)) wrote.add(k);
    /* results on the leaderboard are called r in places too, and these are only for them. catch is a promise. */
    for (const k of ['last', 'real', 'fid', 'at']) wrote.delete(k);
    assert.ok(wrote.size > 50);
    assert.deepEqual([...wrote].filter(k => !SAVE[k]).sort(), []);
  },
  'what cannot be true is refused': async () => {
    for (const [k, v] of [
      ['v', 2],
      ['id', 'x'],
      ['name', ' '],
      ['friend', true],
      ['pts', -1],
      ['pts', 1.5],
      ['pts', '9'],
      ['rounds', null],
      ['tier', 99],
      ['races', {}],
      ['train', []],
      ['seen', []],
      ['shoe', '<b>'],
      ['steamBest', -1],
      ['streak', { n: 5, best: 4, last: 1 }],
      ['beach', 2],
    ])
      assert.ok(refused({ ...FULL, [k]: v }), `${k}: ${JSON.stringify(v)}`);
    for (const [k, v] of [
      ['camp', 2],
      ['steam', true],
      ['vo2', 999],
      ['long', -1],
      ['oly2', 'yes'],
      ['oly2s', 1.5],
    ])
      assert.ok(refused({ ...FULL, train: { ...FULL.train, [k]: v } }), `train.${k}: ${v}`);
    /* a trophy goes with the place that wins it */
    for (const [k, field, wins, loses] of [
      ['oly', 'olyTop', 3, 4],
      ['cross', 'crossTop', 3, 4],
      ['horse', 'horseTop', 1, 2],
    ]) {
      const as = (place, won) => ({ ...FULL, [field]: place, train: { ...FULL.train, [k]: won } });
      assert.ok(!refused(as(wins, 1)) && !refused(as(loses, 0)), k);
      assert.ok(refused(as(loses, 1)), k);
      if (k !== 'horse') assert.ok(refused(as(wins, 0)), k);
    }
    assert.equal(
      check({ ...FULL, horseTop: 1, train: { ...FULL.train, horse: 0 } }).train.horse,
      1,
      'it is given back',
    );
  },
  'the least and the most are allowed, and nothing beyond them': async () => {
    const as = (k, v) => ({
      ...FULL,
      ...(v === undefined ? {} : { [k]: v }),
      train: { ...FULL.train, oly: 0, cross: 0, horse: 0 },
    });
    const free = { olyTop: 5, crossTop: 5, horseTop: 2 };
    for (const [k, [lo, hi]] of Object.entries(LIMITS)) {
      const at = v => {
        const r = { ...as(k, v), ...free, [k]: v };
        const won = { olyTop: ['oly', 3], crossTop: ['cross', 3], horseTop: ['horse', 1] }[k];
        if (won && v <= won[1]) r.train[won[0]] = 1;
        return refused(r);
      };
      assert.ok(!at(lo) && !at(hi), `${k} can be ${lo} and ${hi}`);
      assert.ok(at(lo - 1) && at(hi + 1), `${k} cannot be less or more`);
    }
  },
  'damaged parts are left out, and the rest is kept': async () => {
    const r = check({
      ...FULL,
      cur: { q: 'nothing' },
      set: 'gone',
      photoPts: 7,
      named: 5,
      races: [...FULL.races, { id: 'x' }, null],
      brandNew: { from: ['a newer version'] },
    });
    assert.equal(r.cur, null);
    for (const k of ['set', 'photoPts', 'named']) assert.ok(!(k in r), k);
    assert.deepEqual(r.races, FULL.races);
    assert.deepEqual(r.brandNew, { from: ['a newer version'] }, 'something from a newer version is not lost');
  },
  'two copies keep the better score, whichever is kept': async () => {
    const both = Object.entries(SAVE).filter(([, F]) => typeof F.join === 'string');
    assert.deepEqual(both.map(x => x[0]).sort(), [...LOW, ...HIGH].sort());
    for (const k of [...LOW, ...HIGH]) {
      const a = { ...FULL, [k]: 20 },
        b = { ...FULL, [k]: 30 },
        none = { ...FULL, [k]: undefined },
        best = LOW.includes(k) ? 20 : 30;
      for (const [x, y] of [
        [a, b],
        [b, a],
      ]) {
        assert.equal(joinWins(x, y)[k], best, k);
        assert.equal(joinWins(x, none)[k], x[k], k);
        assert.equal(joinWins(none, x)[k], x[k], k);
      }
    }
  },
  'two copies keep every trophy, and what was owed for it is gone': async () => {
    assert.deepEqual(Object.keys(MASTER_CH).sort(), Object.keys(CHALLENGE).sort(), 'they all have a master level');
    const T = Object.keys(MASTER_CH).flatMap(k => (CHALLENGE[k].prize ? [k, k + '2'] : [k + '2']));
    assert.equal(T.length, 19);
    for (const k of T) {
      const owed = 'owed' + k[0].toUpperCase() + k.slice(1),
        none = { ...FULL, train: { ...FULL.train, [k]: 0 }, owed2: { [k.slice(0, -1)]: 1, other: 1 }, [owed]: 1 },
        won = { ...FULL, train: { ...FULL.train, [k]: 1 } };
      for (const r of [joinWins(none, won), joinWins(won, none)]) assert.equal(r.train[k], 1, k);
      const r = plain(joinWins(none, won));
      if (k.endsWith('2')) assert.deepEqual(r.owed2, { other: 1 }, k);
      else assert.ok(!(owed in r), k);
      assert.equal(none.train[k], 0, 'the copies are not changed');
      assert.equal(Object.keys(none.owed2).length, 2, 'the copies are not changed');
    }
  },
  'two copies keep every race, answer, name and streak': async () => {
    const at = 1.76e12,
      race = n => ({ id: 'race' + n, c: 'peninsula', t: 900, at: at + n }),
      now = today(),
      a = {
        ...FULL,
        rev: 5,
        races: [race(1), race(3)],
        seen: { q1: 1 },
        missed: { q1: 2 },
        streak: { n: 3, best: 9, last: 50 },
        dq: { [now]: [2, 5] },
        named: at,
      },
      b = {
        ...FULL,
        rev: 9,
        races: [race(2), race(3)],
        seen: { q2: 1, q3: 1 },
        missed: { q2: 1 },
        streak: { n: 1, best: 2, last: 51 },
        dq: { [now]: [3, 5], [now - 1]: [1, 5], [now - 40]: [5, 5] },
        name: 'Newer',
        named: at + 1,
        pts: 1,
        cur: { q: 'q3', done: false },
      };
    const r = plain(joinSaves(a, b, answered(b)));
    assert.deepEqual(r.races, [race(1), race(2), race(3)]);
    assert.deepEqual(r.seen, { q1: 1, q2: 1 }, 'a question that is still on the screen does not count');
    assert.deepEqual(r.missed, { q1: 2, q2: 1 });
    assert.deepEqual(r.streak, { n: 1, best: 9, last: 51 });
    assert.deepEqual(r.dq, { [now]: [3, 5], [now - 1]: [1, 5] });
    assert.deepEqual([r.name, r.rev, r.pts], ['Newer', 9, FULL.pts]);
  },
  'supabase/functions.sql has every function in the database, as it is now': async () => {
    const db = await makeDb();
    try {
      const all = () =>
        db.look(
          "select n.nspname || '.' || p.proname as name, pg_get_functiondef(p.oid) as code, p.proacl::text as who from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public', 'wr') order by 1",
        );
      const before = await all();
      const listed = [...functions().matchAll(/^create or replace function ([\w.]+)/gm)].map(x => x[1]);
      assert.deepEqual(
        listed,
        before.map(f => f.name),
      );
      /* nothing changes when they are all made again from the list */
      await db.run(functions());
      assert.deepEqual(await all(), before);
    } finally {
      await db.close();
    }
  },
};
module.exports = { checks };

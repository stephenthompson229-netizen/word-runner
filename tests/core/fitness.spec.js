/* DOES TRAINING MAKE A RUNNER FASTER? These test the sums in src/core/fitness.js. */
const assert = require('assert/strict');
const { test } = require('@playwright/test');
const { CORE, CHALLENGE, SETTINGS } = require('./kit.js');
const { newRunner, fitness, grownTo, topOf, profileOf, course, sky, best, predict, raceTune, MASTER_CH } = CORE;
const { START_TIME, TRAIN_MAX, ELITE, MASTER, COURSES, FUEL } = SETTINGS;
const KINDS = ['long', 'lt', 'vo2'];

const runner = (blocks = {}, more = {}) => {
  const r = newRunner('Tester');
  Object.assign(r.train, blocks);
  return Object.assign(r, more);
};
const all = n => ({ long: n, lt: n, vo2: n });

test('a new runner starts at the time in the settings', () => {
  assert.ok(Math.abs(fitness(runner()) - START_TIME) < 0.1);
});

test('every block of every kind of training makes a runner faster, right to the top', () => {
  for (let n = 0; n < MASTER.max; n++)
    for (const k of KINDS) {
      const r = runner(all(n));
      const next = { ...r.train, [k]: grownTo(r.train, k, 1) };
      assert.ok(next[k] > n, `block ${n + 1} of ${k} can be done`);
      assert.ok(fitness(r, next) < fitness(r), `block ${n + 1} of ${k} saves something`);
    }
});

test('one kind of training stops at the top of its stage until the others catch up', () => {
  assert.equal(topOf(all(0)), TRAIN_MAX);
  assert.equal(grownTo({ ...all(0), long: TRAIN_MAX - 0.5 }, 'long', 2), TRAIN_MAX);
  assert.equal(topOf(all(TRAIN_MAX)), ELITE.max);
  assert.equal(topOf(all(ELITE.max)), MASTER.max);
  /* the last one to get there opens the next stage, and the rest of the session counts in it */
  assert.equal(grownTo({ ...all(TRAIN_MAX), vo2: TRAIN_MAX - 0.5 }, 'vo2', 1), TRAIN_MAX + 0.5);
});

test('every trophy makes a runner faster, and its master trophy makes them faster again', () => {
  for (const k of Object.keys(MASTER_CH)) {
    const r = runner(all(12));
    const before = fitness(r);
    if (k === 'beach') r.beachTop = 10000;
    else r.train[k] = 1;
    const once = fitness(r);
    assert.ok(once < before, CHALLENGE[k].name);
    r.train[k + '2'] = 1;
    assert.ok(fitness(r) < once, `${CHALLENGE[k].name}, master level`);
  }
});

test('a time from before the training changed is kept, and fades without ever making a runner slower', () => {
  let was = Infinity;
  for (let n = 0; n <= TRAIN_MAX; n++) {
    const now = fitness(runner(all(n), { old: [30, 0] }));
    assert.ok(now < was, `${n} blocks`);
    assert.ok(now <= fitness(runner(all(n), { old: [0, 0] })), 'it never takes anything away');
    was = now;
  }
});

test('a longer race takes longer, and is run more slowly', () => {
  for (const n of [0, 9, TRAIN_MAX, MASTER.max]) {
    const { races } = profileOf(runner(all(n)));
    for (let i = 1; i < races.length; i++) {
      const [[, d1, t1], [name, d2, t2]] = [races[i - 1], races[i]].sort((a, b) => a[1] - b[1]);
      assert.ok(t2 > t1, name);
      assert.ok(t2 / d2 > t1 / d1, `${name} is run faster than a shorter race`);
    }
  }
});

test('the next race is at the parkrun that has been run least, in the order of the list', () => {
  const r = runner();
  for (const c of [...COURSES, ...COURSES]) {
    assert.equal(course(r).id, c.id);
    r.races.push({ id: 'race' + r.races.length, c: c.id, t: 1000, at: 1 });
  }
});

test('half of the parkruns have the song from Man v Horse, in a random order', () => {
  const at = Object.fromEntries(COURSES.map(c => [c.id, 0]));
  const orders = new Set();
  for (let k = 0; k < 200; k++) {
    const r = runner({}, { id: 'player' + k });
    let order = '';
    for (let i = 0; i < 40; i++) {
      const { id } = course(r),
        tune = raceTune(r);
      assert.ok(tune === 'horse' || tune === id, `${tune} at ${id}`);
      assert.equal(raceTune(JSON.parse(JSON.stringify(r))), tune, 'closing the game does not change it');
      if (tune === 'horse') at[id]++;
      order += tune === 'horse' ? 'H' : '-';
      r.races.push({ id: 'race' + i, c: id, t: 1000, at: 1 });
    }
    for (const two of order.match(/../g)) assert.match(two, /H-|-H/, 'one of each in every two races');
    orders.add(order);
  }
  assert.ok(orders.size > 190, `only ${orders.size} different orders for 200 players`);
  /* so every parkrun keeps its own tune about half the time */
  for (const [id, n] of Object.entries(at)) assert.ok(n > 320 && n < 480, `${id} had the song ${n} times out of 800`);
});

test('closing the game does not change the weather for the next race', () => {
  const r = runner();
  const was = sky(r);
  for (let i = 0; i < 20; i++) assert.equal(sky(JSON.parse(JSON.stringify(r))), was);
  const seen = new Set();
  for (let i = 0; i < 300; i++) {
    r.races.push({});
    seen.add(sky(r));
  }
  assert.equal(seen.size, SETTINGS.WEATHER.length, 'every kind of weather comes in the end');
});

test('the time that the game expects has the hills and everything that was bought in it', () => {
  const [flat] = COURSES.filter(c => c.hill === 0);
  const hilly = COURSES.find(c => c.hill > 0);
  const r = runner();
  const plain = predict(r, hilly);
  if (flat) assert.ok(plain > predict(r, flat));
  const f = FUEL.find(f => f.saves > 0);
  r.fuel[f.id] = 1;
  assert.ok(Math.abs(plain - predict(r, hilly) - f.saves) < 1e-6);
});

test('the best race is the fastest, on one course or on all of them', () => {
  const races = [
    { c: 'a', t: 900 },
    { c: 'b', t: 800 },
    { c: 'a', t: 850 },
  ];
  assert.equal(best(races).t, 800);
  assert.equal(best(races, 'a').t, 850);
  assert.equal(best(races, 'nowhere'), null);
});

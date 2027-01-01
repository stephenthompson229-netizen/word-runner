/* THE LEVELS OF TRAINING: which one a runner is at, and how strict it is for them. */
const assert = require('assert/strict');
const { test } = require('@playwright/test');
const { CORE, SETTINGS } = require('./kit.js');
const { levelOfTraining, isNewLevel, notchOf, isMaster, TOP_LEVEL } = CORE;
const KINDS = ['vo2', 'long', 'lt'];
const runner = (n, log = []) => ({ train: { vo2: n, long: n, lt: n }, log });
/* lines of the log as they were before there were levels, and as they are now */
const old = (k, n) => Array.from({ length: n }, (_, i) => [k, i, 95]);
const line = (k, score, level = 1) => [k, 1, score, level];

test('a new runner starts at level 1, and the blocks open one level after another up to the top', () => {
  for (const k of KINDS) {
    const r = runner(0);
    const seen = [];
    while (r.train[k] < SETTINGS.MASTER.max) {
      const l = levelOfTraining(r, k);
      assert.ok(l >= (seen.at(-1) || 1) && l <= (seen.at(-1) || 0) + 1, `${seen.join()} and then ${l}`);
      assert.equal(isNewLevel(r, k), l > 1 && l !== seen.at(-1), 'a level is new only once');
      seen.push(l);
      r.log.push(line(k, 80, l));
      r.train[k] += 1;
    }
    assert.deepEqual([...new Set(seen)], [1, 2, 3, 4, 5, 6, 7]);
  }
});

test('somebody who trained before there were levels meets one new one each session', () => {
  const r = runner(12, old('lt', 12));
  for (const want of [2, 3, 4, 5, 5]) {
    assert.equal(levelOfTraining(r, 'lt'), want);
    r.log.push(line('lt', 80, want));
  }
  assert.equal(levelOfTraining(r, 'vo2'), 2, 'each kind has its own level');
});

test('somebody who was already doing master sessions stays at the top, and the others work up to it', () => {
  for (const k of KINDS) {
    const r = runner(20, old(k, 20));
    assert.equal(levelOfTraining(r, k), TOP_LEVEL);
    assert.ok(isMaster(r, k));
    assert.ok(!isNewLevel(r, k));
    assert.equal(levelOfTraining(runner(18, old(k, 18)), k), 2, 'no master session yet');
    assert.ok(!isMaster(runner(18), k));
  }
});

test('two good scores in a row make it stricter and two poor ones gentler, and only for that kind', () => {
  const notch = (...scores) =>
    notchOf(
      runner(
        1,
        scores.map(s => line('vo2', s)),
      ),
      'vo2',
    );
  assert.equal(notch(), 0);
  assert.equal(notch(95), 0);
  assert.equal(notch(95, 90), 1);
  assert.equal(notch(95, 89, 95), 0, 'not in a row');
  assert.equal(notch(95, 95, 95), 1, 'the count starts again');
  assert.equal(notch(69, 50), -1);
  assert.equal(notch(69, 70, 69), 0);
  assert.equal(notch(95, 95, 60, 60, 60, 60), -1);
  const { most } = SETTINGS.TRAIN_LEVELS;
  assert.equal(notch(...Array(40).fill(100)), most);
  assert.equal(notch(...Array(40).fill(10)), -most);
  assert.equal(notchOf(runner(1, [line('vo2', 95), line('lt', 20), line('vo2', 95)]), 'vo2'), 1);
  assert.equal(notchOf(runner(1, [line('vo2', 95), line('lt', 20), line('vo2', 95)]), 'lt'), 0);
});

test('scores from before there were levels do not count, and a damaged log does no harm', () => {
  assert.equal(notchOf(runner(12, old('vo2', 12)), 'vo2'), 0);
  const odd = [
    ['vo2', 3],
    ['vo2', 3, null, 2],
    ['camp', 1],
    ['vo2', 2, 95, 0],
    ['vo2', 2, 95, null],
  ];
  assert.equal(notchOf(runner(12, odd), 'vo2'), 0);
  assert.equal(levelOfTraining(runner(12, odd), 'vo2'), 3);
  assert.equal(levelOfTraining({ train: { vo2: 0, long: 0, lt: 0 } }, 'vo2'), 1);
  assert.equal(levelOfTraining(runner(0, [line('vo2', 95, 99)]), 'vo2'), 1, 'never more than the blocks allow');
});

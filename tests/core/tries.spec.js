/* FIVE TRIES AT A CHALLENGE, AND FIVE MORE FOR 50 POINTS: the counting, and what happens when two copies of a runner meet. */
const assert = require('assert/strict');
const { test } = require('@playwright/test');
const { CORE, SETTINGS } = require('./kit.js');
const { triesLeft, useTry, giveTries, tryPrice, tidyTries, joinTries } = CORE;
const plain = x => JSON.parse(JSON.stringify(x ?? null));

test('the owner asked for five tries, and 50 points for five more', () => {
  assert.deepEqual(plain(SETTINGS.TRIES), { n: 5, cost: 50 });
});

test('somebody who played before tries were counted has all five', () => {
  assert.equal(triesLeft({}, 'camp'), 5);
  assert.equal(tryPrice({}, 'camp', true, 250), 0);
});

test('entry costs its price, five tries cost nothing more, and then it is 50 points each time', () => {
  const r = {};
  assert.equal(tryPrice(r, 'camp', false, 250), 250);
  for (let set = 0; set < 3; set++) {
    for (let i = 5; i > 0; i--) {
      assert.equal(triesLeft(r, 'camp'), i);
      assert.equal(tryPrice(r, 'camp', true, 250), 0);
      useTry(r, 'camp');
    }
    assert.equal(triesLeft(r, 'camp'), 0);
    assert.equal(tryPrice(r, 'camp', true, 250), 50);
    giveTries(r, 'camp');
  }
  assert.equal(triesLeft(r, 'camp2'), 5, 'the master level has its own');
  assert.equal(triesLeft(r, 'tube'), 5, 'and so does every challenge');
});

test('two copies keep the most tries used and the most bought, and paying always gives a full five', () => {
  const r = { tries: joinTries({ camp: [5, 0], tube: [2, 0] }, { camp: [7, 1], swim2: [1, 0] }) };
  assert.deepEqual(plain(r.tries), { camp: [7, 1], tube: [2, 0], swim2: [1, 0] });
  assert.equal(triesLeft(r, 'camp'), 3);
  /* both phones used some that the other did not know about */
  const over = { tries: { camp: [8, 0] } };
  assert.equal(triesLeft(over, 'camp'), 0);
  giveTries(over, 'camp');
  assert.equal(triesLeft(over, 'camp'), 5);
  assert.equal(joinTries(undefined, undefined), undefined);
});

test('damaged tries are left out, and the save is still good', () => {
  const bad = { camp: [3, 0], tube: 'x', swim: [1], mile: [-1, 0], oly: [1.5, 0], two: null };
  assert.deepEqual(plain(tidyTries(bad)), { camp: [3, 0] });
  for (const v of [undefined, null, 7, 'x', [], {}]) assert.equal(tidyTries(v), undefined);
});

/* CAN THE PRIME QUESTION BE WON ONCE, ON ITS DAY, AND KEPT FOR EVER? */
const assert = require('assert/strict');
const { test } = require('../test.js');
const { mine } = require('../moves.js');
const { hand, runnerIn, keyIn, stored } = require('./kit.js');

const DAY = '2027-01-01T12:00:00Z';
const pick = (p, n) => p.click(`#prime [data-i="${n}"]`);
const medal = async p => /\bPrime\b/.test(await p.innerText('#medals'));

test('the prime question is there from 9am to midnight on its day, and not before or after', async ({ game }) => {
  for (const [at, on] of [
    ['2026-12-31T12:00:00Z', false],
    ['2027-01-01T08:59:00Z', false],
    ['2027-01-01T09:00:05Z', true],
    ['2027-01-01T23:58:00Z', true],
    ['2027-01-02T00:00:05Z', false],
  ]) {
    const p = await game.open({ at });
    await p.runner(5);
    await p.evaluate(() => WR.go('home'));
    assert.equal(await p.isVisible('#prime'), on, at);
    assert.equal(await medal(p), on, `the badge, ${at}`);
    await p.done();
  }
});

test('a wrong answer gives a hint and no points, and the right one wins the badge and 50 points, once', async ({
  game,
}) => {
  const p = await game.open({ at: DAY });
  await p.runner(5, { pts: 100, earned: 100 });
  await p.evaluate(() => WR.go('home'));
  const right = await p.evaluate(() => PRIME.answers.findIndex(x => !x[1]));
  for (let i = 0; i < 4; i++) {
    if (i === right) continue;
    await pick(p, i);
    assert.ok((await p.innerText('#prime [role=status]')).includes(await p.evaluate(i => PRIME.answers[i][1], i)));
    assert.ok(await p.isDisabled(`#prime [data-i="${i}"]`));
  }
  const before = await mine(p);
  assert.deepEqual([before.pts, before.earned, before.prime], [100, 100, undefined]);
  /* two quick taps */
  await p.evaluate(i => {
    const b = document.querySelector(`#prime [data-i="${i}"]`);
    b.click();
    b.click();
  }, right);
  const won = await mine(p);
  assert.deepEqual([won.pts, won.earned, won.prime], [150, 150, 1]);
  assert.match(await p.innerText('#finT'), /Maths prime champion!.*50 bonus points/);
  await p.click('#finX');
  assert.match(await p.innerText('#nums'), /150/);
  assert.match(await p.innerText('#prime'), /Maths prime champion!/);
  assert.equal(await p.locator('#prime button').count(), 0);
  /* the next day the card has gone, and the badge has not. Somebody else on the same phone has neither. */
  const save = await p.evaluate(() => JSON.stringify(WR.S()));
  const q = await game.open({ save, at: '2027-01-02T10:00:00Z' });
  assert.ok(await q.isHidden('#prime'));
  assert.ok(await medal(q));
  assert.equal((await mine(q)).pts, 150);
  await q.runner(5);
  await q.evaluate(() => WR.go('home'));
  assert.ok(!(await medal(q)));
  assert.deepEqual([...p.errors, ...q.errors], []);
});

test('the prime question cannot be answered after midnight on a page that was left open', async ({ game }) => {
  const p = await game.open({ at: '2027-01-01T23:55:00Z' });
  await p.runner(5, { pts: 100 });
  await p.evaluate(() => WR.go('home'));
  assert.ok(await p.isVisible('#prime'));
  await p.evaluate(() => (window.ahead += 6 * 60000));
  assert.ok(await p.evaluate(() => Date.now() > Date.parse(PRIME.till)));
  await pick(p, 2);
  assert.ok(await p.isHidden('#prime'));
  const r = await mine(p);
  assert.deepEqual([r.pts, r.prime], [100, undefined]);
});

test('the prime badge goes to another phone, is saved online, and cannot be won there again', async ({ online }) => {
  const site = await online(),
    x = hand(),
    r0 = runnerIn(x.save);
  /* this player is from a day after this one, and nobody can have trained tomorrow */
  r0.streak = null;
  delete r0.dq;
  r0.races.forEach((q, i) => (q.at = Date.parse(DAY) - (r0.races.length - i) * 36e5));
  const a = await site.phone({ save: JSON.stringify(x.save), at: DAY });
  await a.synced();
  const b = await site.phone({ hash: '#me=' + (await keyIn(a)), at: DAY });
  await b.waitForFunction(() => WR.S().active);
  await b.synced();
  const was = r0.pts;
  await a.evaluate(() => {
    WR.go('home');
    document.querySelector('#prime [data-i="2"]').click();
  });
  await a.synced();
  const on = (await stored(site, (await mine(a)).id)).data;
  assert.deepEqual([on.prime, on.pts], [1, was + 50]);
  await b.reload();
  await b.synced();
  await b.evaluate(() => WR.go('home'));
  const r = await mine(b);
  assert.deepEqual([r.prime, r.pts], [1, was + 50]);
  assert.equal(await b.locator('#prime button').count(), 0);
});

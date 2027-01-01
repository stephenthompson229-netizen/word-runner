/* WHAT CATCH THE SCHOOL BUS KEEPS: the stars, the book of excuses, and how many buses have been missed in a row. On the real pages, with a runner who has played for a long time. */
const assert = require('assert/strict');
const { test } = require('../test.js');
const { calm, mine } = require('../moves.js');
const { midway, runnerIn, same } = require('./kit.js');

const end = p => p.waitForSelector('#trEnd:not([hidden])', { timeout: 60000 });
/* one morning that is nearly over: at the bus stop, or still at home when the bus goes */
const morning = async (p, { win, dirt = 0 }, again = false) => {
  if (again) await p.click('#trAgain'); // this shows the start page again
  await p.click('#trGo');
  const wait = await p.evaluate(
    ([win, dirt]) => {
      const { e } = WR.session();
      if (win) {
        e.n = e.jobs.length - 1;
        e.way = [];
        e.dirt = dirt;
        e.me.d = BUS.run.long - 30;
      } else e.t = BUS.leave + e.wait - 0.1;
      return e.wait;
    },
    [win, dirt],
  );
  await end(p);
  if (win) {
    await p.waitForSelector('#finale:not([hidden])'); // the party
    await calm(p);
  }
  return wait;
};

test('missed buses fill the book of excuses, the driver waits, and catching it gives stars', async ({ game }) => {
  const x = midway();
  const was = runnerIn(x.save);
  const p = await game.open({ fast: true, save: JSON.stringify(x.save) });
  await p.evaluate(() => WR.openChallenge('bus', false));
  /* nothing has been kept yet, and nothing is missing from the save */
  assert.deepEqual((r => [r.busStars, r.busLines, r.busMiss])(await mine(p)), [undefined, undefined, undefined]);
  const waits = [];
  for (let n = 1; n <= 3; n++) {
    waits.push(await morning(p, { win: false }, n > 1));
    const r = await mine(p);
    assert.deepEqual([r.busMiss, r.busLines, r.busBest], [n, n, undefined]);
    const words = await p.words('#trEnd');
    assert.match(words, new RegExp(`Excuse ${n} of 20`));
    assert.equal(/wait a little longer/.test(words), n >= 2);
  }
  assert.deepEqual(waits, [0, 0, 4]);
  /* muddy, but on time */
  assert.equal(await morning(p, { win: true, dirt: 1 }, true), 8);
  let r = await mine(p);
  assert.deepEqual([r.busMiss, r.busLines, r.busStars, r.train.bus], [0, 3, 2, 1]);
  assert.ok(r.busBest > 0);
  await p.evaluate(() => WR.openChallenge('bus', false));
  assert.equal(await morning(p, { win: true }), 0);
  r = await mine(p);
  assert.equal(r.busStars, 3);
  /* a worse morning does not take a star away */
  await p.evaluate(() => WR.openChallenge('bus', true));
  await morning(p, { win: false });
  const after = await mine(p);
  assert.deepEqual([after.busStars, after.busLines, after.busMiss], [3, 3, 0], 'practice keeps nothing');
  /* the shop has the book */
  await p.evaluate(() => WR.go('shop'));
  await p.locator('#shop button', { hasText: 'Challenges' }).first().click();
  await p.click('#shelves [data-k=chal][data-id=bus]');
  assert.match(await p.words('#busBook summary'), /3 of 20/);
  assert.equal(await p.locator('#busBook li').count(), 3);
  same({ races: was.races, name: was.name, seen: was.seen }, await mine(p), 'the rest of the history');
  /* and it is all still there when the game is opened again */
  await p.reload();
  const again = await mine(p);
  assert.deepEqual([again.busStars, again.busLines, again.busMiss, again.train.bus], [3, 3, 0, 1]);
});

/* CAN EACH MASTER LEVEL BE PLAYED TO THE END? */
const assert = require('assert/strict');
const { test } = require('../test.js');
const { CHALLENGES, board, phone } = require('./kit.js');

/* the master levels are meant to be hard, so this does not ask for a win. It asks that the page and the save agree. */
const mastering = async (game, k) => {
  const p = await phone(game, 22);
  const read = () =>
    p.evaluate(k => {
      const r = WR.S().runners[WR.S().active];
      return [!!r.train[k + '2'], !!(r.owed2 || {})[k], r.pts];
    }, k);
  const [, , before] = await read();
  await p.evaluate(k => WR.openMaster(k), k);
  await p.begin(k, 'expert');
  const page = await p.toTheEnd();
  const won = /You won the master level!/.test(page);
  assert.ok(won || /Not this time/.test(page), page.slice(0, 200));
  assert.deepEqual(await read(), [won, !won, before - 300]);
  await board(p, 4);
};

for (const k of Object.keys(CHALLENGES))
  test(`${k}, master level: it can be played to the end`, ({ game }) => mastering(game, k));

test('beach, master level: it can be played to the end', async ({ game }) => {
  const p = await phone(game, 22);
  await p.evaluate(() => WR.openMaster('beach'));
  await p.begin('beach', 'expert');
  const won = /You won the master level!/.test(await p.toTheEnd());
  assert.equal(await p.me(r => !!r.train.beach2), won);
});

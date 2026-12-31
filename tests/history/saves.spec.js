/* DOES EVERY OLD SAVE STILL OPEN? The game has real players with weeks of history, so the tests in this folder are the most important of all. These open saves made by playing old versions of the game. */
const assert = require('assert/strict');
const frozen = require('../frozen.js');
const { test } = require('../test.js');
const { mine, race, round, tour } = require('../moves.js');
const { SAVES, runnerIn, same } = require('./kit.js');

for (const v of [...new Set(SAVES.map(x => x.v))]) {
  test(`a player from version ${v} finds everything as they left it`, async ({ game }) => {
    for (const x of SAVES.filter(x => x.v === v)) {
      const was = runnerIn(x.save),
        what = `version ${v}, ${x.who}`;
      const p = await game.open({ save: JSON.stringify(x.save) });
      same(was, await mine(p), what);
      const fit = await p.me(r => WR.fitness(r));
      assert.ok(fit <= x.best + 0.1, `${what}: the 5k fitness got worse, from ${x.best} to ${fit.toFixed(1)}`);
      await tour(p, what);
      same(was, await mine(p), what + ', after looking around');
      await race(p);
      let now = await mine(p);
      assert.equal(now.races.length, was.races.length + 1);
      assert.deepEqual(now.races.slice(0, -1), was.races, 'the old races');
      assert.deepEqual(now.train, was.train, 'the training and trophies');
      await p.reload();
      assert.deepEqual(await mine(p), now, 'after closing the game and opening it');
      assert.deepEqual(p.errors, []);
      /* the backup message they once sent themselves, on a new phone */
      const q = await game.open({ hash: '#save=' + encodeURIComponent(x.code) });
      await q.waitForFunction(() => WR.S().active);
      now = await mine(q);
      same(was, now, what + ', from a backup message');
      assert.deepEqual(q.errors, []);
      await p.done();
      await q.done();
    }
  });
}
test('nothing that players own has been renamed, moved or taken away', async ({ game }) => {
  const p = await game.open(),
    bad = frozen.compare(frozen.load(), await frozen.read(p));
  assert.equal(bad.length, 0, bad.join('. ') + '. If this is on purpose, run: node tests/run.js freeze');
});

test('the game still opens when a phone refuses to save, or its save is damaged', async ({ game }) => {
  for (const save of ['{"v":1,"runners":{"r', 'null', '{"v":1}', '[]']) {
    const p = await game.open({ save });
    assert.ok(await p.isVisible('#name'), save);
    await p.fill('#name', 'Tester');
    await p.press('#name', 'Enter');
    assert.ok(await p.evaluate(() => WR.S().active));
    assert.deepEqual(p.errors, [], save);
    await p.done();
  }
  const p = await game.open();
  await p.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error('full');
    };
  });
  await p.fill('#name', 'Tester');
  await p.press('#name', 'Enter');
  await round(p);
  assert.equal(await p.me(r => r.rounds), 1);
  assert.deepEqual(p.errors, []);
});

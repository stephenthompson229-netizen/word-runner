/* THE LEVELS OF TRAINING on the real pages, for people who have played for weeks. */
const assert = require('assert/strict');
const { test } = require('../test.js');
const { mine } = require('../moves.js');
const fs = require('fs');
const path = require('path');
const PLAYERS = fs.readFileSync(path.join(__dirname, '../players.js'), 'utf8');

const session = async (p, k, who = 'good') => {
  await p.evaluate(k => WR.openTrack(false, k), k);
  const before = await p.words('#trCard');
  await p.evaluate(a => PLAYERS.sit(...a), [k, who, k]);
  await p.click('#trGo');
  await p.waitForSelector('#trEnd:not([hidden])', { timeout: 150000 });
  return { before, after: await p.words('#trEnd') };
};
/* as it was saved before there were levels */
const log = (k, n) => Array.from({ length: n }, (_, i) => [k, i, 96]);

test('a runner with 12 blocks keeps them all, and meets one new level each session', async ({ game }) => {
  const p = await game.open({ fast: true });
  await p.evaluate(PLAYERS);
  await p.runner(12, { log: log('long', 12) });
  await p.evaluate(() => WR.go('shop'));
  assert.match(await p.words('#shelves [data-id=long]'), /Level 2 of 7 New: Some lights are red/);
  const first = await session(p, 'long');
  assert.match(first.before, /Level 2 of 7 New today: Some lights are red/);
  assert.match(first.after, /Next time: level 3 of 7\. Press closer to the light/);
  const now = await mine(p);
  assert.ok(now.train.long > 12);
  assert.equal(now.log.length, 13);
  assert.deepEqual([now.log[12][0], now.log[12][3]], ['long', 2], 'the level is kept with the score');
  await p.reload();
  await p.evaluate(() => WR.openTrack(true, 'long'));
  assert.match(await p.words('#trCard'), /Level 3 of 7 New today: Press closer/, 'practice has the next level too');
  await p.evaluate(() => WR.openTrack(false, 'vo2'));
  assert.match(await p.words('#trCard'), /Level 2 of 7/, 'the track has its own level');
});

test('a runner at master level carries on there, and gets a master block for it', async ({ game }) => {
  const p = await game.open({ fast: true });
  await p.evaluate(PLAYERS);
  await p.runner(20, { log: log('lt', 20) });
  const { before, after } = await session(p, 'lt', 'expert');
  assert.match(before, /Level 7 of 7, master/);
  assert.match(before, /at master level you need 85%/);
  assert.doesNotMatch(before, /New today/);
  assert.match(after, /training blocks? earned/);
  assert.equal((await mine(p)).log[20][3], 7);
});

test('a brand new runner sees level 1 with nothing extra, and every setting goes back afterwards', async ({ game }) => {
  const p = await game.open({ fast: true });
  const was = await p.evaluate(() => JSON.stringify([TRACK, LONG, THRESH]));
  for (const n of [0, 4, 7, 10, 13, 16, 21])
    for (const k of ['vo2', 'long', 'lt']) {
      await p.runner(n, {
        log: [
          [k, 1, 95, 6],
          [k, 1, 95, 6],
        ],
      });
      await p.evaluate(k => WR.openTrack(false, k), k);
      const text = await p.words('#trCard');
      assert.match(text, /Level \d of 7/);
      assert.doesNotMatch(text, /undefined|NaN|null/);
      if (!n) {
        assert.match(text, /Level 1 of 7/);
        assert.doesNotMatch(text, /New today/);
      }
      if (n) assert.notEqual(await p.evaluate(() => JSON.stringify([TRACK, LONG, THRESH])), was);
      await p.evaluate(() => WR.go('shop'));
      assert.equal(await p.evaluate(() => JSON.stringify([TRACK, LONG, THRESH])), was, `${k} at ${n} blocks`);
    }
});

test('somebody who has asked for less movement does not play, so there is no talk of levels', async ({ game }) => {
  const p = await game.open();
  await p.runner(12);
  await p.evaluate(() => WR.go('shop'));
  assert.doesNotMatch(await p.words('#shelves'), /Level \d/);
  await p.evaluate(() => WR.openTrack(false, 'lt'));
  assert.doesNotMatch(await p.words('#trCard'), /Level \d/);
  await p.click('#trGo');
  await p.waitForSelector('#trEnd:not([hidden])');
  assert.equal((await mine(p)).train.lt, 13);
});

test('the track starts with surges only, and the rest comes in one level at a time', async ({ game }) => {
  const p = await game.open({ fast: true });
  await p.evaluate(PLAYERS);
  const kinds = level =>
    p.evaluate(level => {
      WR.useLevel('vo2', level);
      const all = new Set();
      for (let i = 0; i < 30; i++)
        for (const rep of [0, 1, 2]) {
          const { list } = WR.trackPlan(rep, 20);
          list.forEach(([, k], n) => {
            if (n && list[n - 1][1] === k) all.add('the same twice');
            all.add(k);
          });
        }
      WR.setLevel('');
      return [...all].sort().join();
    }, level);
  assert.equal(await kinds(1), 'steady,surge');
  assert.equal(await kinds(2), 'float,steady,surge');
  for (const level of [3, 4, 5, 6, 7]) assert.equal(await kinds(level), 'float,kick,steady,surge');
  await p.runner(0);
  const first = await session(p, 'vo2');
  assert.match(first.before, /Level 1 of 7/);
  assert.match(first.before, /when the group surges, so/);
  assert.doesNotMatch(first.before + first.after, /breath|kick|eases off/i, 'nothing about what is not there yet');
  assert.match(first.after, /Smooth steps/);
  assert.ok(+first.after.match(/Your score (\d+)%/)[1] >= 85, first.after);
  await p.runner(10, { log: [['vo2', 1, 80, 3]] });
  const fourth = await session(p, 'vo2');
  assert.match(fourth.before, /Level 4 of 7 New today: Breathing/);
  assert.match(fourth.after, /Breathing \d+ of \d+ on time/);
});

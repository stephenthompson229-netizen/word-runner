/* WHAT BEAT THE STEAM TRAIN KEEPS: the best time, and how often the train has been beaten, which makes the next one faster. On the real pages, with runners who have played for a long time. */
const assert = require('assert/strict');
const { test } = require('../test.js');
const { calm, mine } = require('../moves.js');
const { midway, runnerIn, same } = require('./kit.js');

/* one race that is nearly over: won, or still out in the hills when the train gets home. Gives the time when the train gets home. */
const race = async (p, win, practice = false) => {
  await p.evaluate(x => WR.openChallenge('steam', x), practice);
  await p.click('#trGo');
  const home = await p.evaluate(win => {
    const { e } = WR.session();
    if (win) {
      e.back = true;
      e.d = STEAM.miles * STEAM.mile - 30;
      e.t = e.tt = 60;
    } else e.t = e.tt = e.home - 0.1;
    return e.home;
  }, win);
  await p.waitForSelector('#trEnd:not([hidden])', { timeout: 60000 });
  if (win) {
    await p.waitForSelector('#finale:not([hidden])'); // the party
    await calm(p);
  }
  return home;
};

test('each win makes the next train a little faster, and nothing else does', async ({ game }) => {
  const x = midway();
  const was = runnerIn(x.save);
  const p = await game.open({ fast: true, save: JSON.stringify(x.save) });
  const [first, step] = await p.evaluate(() => [STEAM.home, STEAM.coal.secs]);
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a}, and not ${b}`);
  assert.equal((await mine(p)).steamWins, undefined);
  near(await race(p, false), first);
  assert.deepEqual((r => [r.steamWins, r.steamBest, r.train.steam || 0])(await mine(p)), [undefined, undefined, 0]);
  near(await race(p, true), first);
  const won = await mine(p);
  assert.deepEqual([won.steamWins, won.train.steam], [1, 1]);
  assert.match(await p.words('#trEnd'), /more coal on the fire/);
  near(await race(p, false), first - step);
  near(await race(p, true), first - step);
  /* practice has the first train, and keeps nothing */
  near(await race(p, true, true), first);
  const after = await mine(p);
  assert.equal(after.steamWins, 2);
  assert.ok(after.steamBest > 0 && after.steamBest <= won.steamBest + 1);
  same({ races: was.races, name: was.name, seen: was.seen }, after, 'the rest of the history');
  await p.reload();
  assert.deepEqual((r => [r.steamWins, r.steamBest])(await mine(p)), [2, after.steamBest]);
});

test('somebody who won before wins were counted keeps everything, and meets a train with one win’s coal', async ({
  game,
}) => {
  const x = midway();
  const r = runnerIn(x.save);
  r.train.steam = 1;
  r.steamBest = 4700; // better than the race below
  const p = await game.open({ fast: true, save: JSON.stringify(x.save) });
  const now = await mine(p);
  assert.deepEqual([now.train.steam, now.steamBest, now.steamWins], [1, 4700, undefined]);
  const [first, step] = await p.evaluate(() => [STEAM.home, STEAM.coal.secs]);
  const home = await race(p, true);
  assert.ok(Math.abs(home - (first - step)) < 1e-6, `${home}`);
  const after = await mine(p);
  assert.deepEqual([after.steamBest, after.steamWins], [4700, 2], 'the old best time is safe');
});

test('until the first win, each race lost gives a little more time, and a win puts that away for good', async ({
  game,
}) => {
  const p = await game.open({ fast: true, save: JSON.stringify(midway().save) });
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a}, and not ${b}`);
  const [first, tea, coal] = await p.evaluate(() => [STEAM.home, STEAM.tea.secs, STEAM.coal.secs]);
  for (const more of [0, 0, 1]) near(await race(p, false), first + more * tea);
  assert.equal((await mine(p)).steamMiss, 3);
  assert.match(await p.words('#trEnd'), /longer cup of tea/);
  near(await race(p, false, true), first); // practice is always the same, and is not counted
  near(await race(p, true), first + 2 * tea);
  near(await race(p, false), first - coal);
  const r = await mine(p);
  assert.deepEqual([r.steamMiss, r.steamWins], [3, 1], 'a race lost after that is not counted');
});

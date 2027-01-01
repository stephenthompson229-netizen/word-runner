/* FIVE TRIES, THEN 50 POINTS FOR FIVE MORE, on the real pages. And the label for a challenge that is complete, and the leaderboard at the end. */
const assert = require('assert/strict');
const { test } = require('../test.js');
const { mine, saveAs } = require('../moves.js');
const { hand, runnerIn, keyIn, stored } = require('./kit.js');

const end = p => p.waitForSelector('#trEnd:not([hidden])', { timeout: 60000 });
/* a run on the beach that is soon over: one button held still */
const run = async (p, button) => {
  await p.click(button);
  await p.dispatchEvent('#beW', 'pointerdown', { button: 0 });
  await end(p);
};
const challenges = async p => {
  await p.evaluate(() => WR.go('shop'));
  await p.locator('#shop button', { hasText: 'Challenges' }).first().click();
};
const rowOf = (p, k) => p.words(`#shelves [data-k=chal][data-id=${k}]`);

test('five tries, then 50 points for five more, and the questions for somebody without the points', async ({
  game,
}) => {
  const p = await game.open({ fast: true });
  await p.runner(5, { pts: 190, beach: undefined, beachTop: undefined });
  await p.evaluate(() => WR.openChallenge('beach', false));
  assert.match(await p.words('#trCard'), /It costs 100 points for 5 tries\. After that, 5 more cost 50 points\./);
  await run(p, '#trGo');
  assert.equal((await mine(p)).pts, 90);
  for (let left = 4; left > 0; left--) {
    assert.match(await p.words('#trLeft'), new RegExp(`You have ${left} tr`));
    assert.equal(await p.innerText('#trAgain'), 'Run again');
    await run(p, '#trAgain');
    assert.equal((await mine(p)).pts, 90, 'those are paid for');
  }
  assert.match(await p.words('#trLeft'), /no tries left\. 5 more cost 50 points/);
  /* the same in the shop, and before the start */
  await challenges(p);
  assert.match(await rowOf(p, 'beach'), /50 points for 5 tries/);
  await p.click('#shelves [data-k=chal][data-id=beach]');
  await p.click('#shelves .chStart');
  assert.equal(await p.innerText('#trGo'), 'On to the sand for 50 points');
  assert.equal((await mine(p)).pts, 90, 'looking costs nothing');
  await run(p, '#trGo');
  assert.deepEqual([(await mine(p)).pts, (await mine(p)).tries.beach], [40, [6, 1]]);
  for (let i = 0; i < 4; i++) await run(p, '#trAgain');
  /* 40 points are not enough */
  assert.match(await p.words('#trLeft'), /You need 10 more points to buy 5 more/);
  await p.evaluate(() => WR.openChallenge('beach', false));
  assert.ok(await p.isVisible('#trEnd'), 'it cannot be started');
  await p.click('#trAgain');
  assert.equal(await p.evaluate(() => WR.session()), null);
  assert.ok(!(await p.isVisible('#trEnd')), 'the button leads to the questions');
  assert.equal((await mine(p)).pts, 40);
  /* practice is still free */
  await p.evaluate(() => WR.openChallenge('beach', true));
  await run(p, '#trGo');
  assert.match(await p.words('#trPlace'), /In the real one/);
  assert.equal(await p.locator('#trLeft').count(), 0);
  assert.deepEqual([(await mine(p)).pts, (await mine(p)).tries.beach], [40, [10, 1]]);
});

test('a challenge that was won long ago has five tries, and then costs 50. So does its master level', async ({
  game,
}) => {
  const p = await game.open({ fast: true });
  await p.runner(24, { pts: 1000 });
  for (const [open, key] of [
    [() => WR.openChallenge('tube', false), 'tube'],
    [() => WR.openMaster('tube'), 'tube2'],
  ]) {
    if (key === 'tube2') await p.evaluate(() => (WR.S().runners[WR.S().active].train.tube2 = 1));
    await p.evaluate(open);
    assert.match(await p.words('#trCard'), /You have 5 tries left/);
    const before = (await mine(p)).pts;
    await p.click('#trGo');
    assert.deepEqual([(await mine(p)).pts, (await mine(p)).tries[key]], [before, [1, 0]]);
    await p.evaluate(key => (WR.S().runners[WR.S().active].tries[key] = [5, 0]), key);
    await p.evaluate(open);
    assert.match(await p.innerText('#trGo'), /for 50 points/);
    await p.click('#trGo');
    assert.deepEqual([(await mine(p)).pts, (await mine(p)).tries[key]], [before - 50, [6, 1]]);
  }
});

test('the shop and the lists say which challenges are complete', async ({ game }) => {
  const p = await game.open();
  await p.runner(24, { train: { tube2: 1, tube2s: 400, steam: 0 }, owedSteam: 1, beachTop: 900 });
  await challenges(p);
  /* Safari leaves the space out when it copies the words next to a label */
  assert.match(
    await rowOf(p, 'tube'),
    /^Race the Tube .*over 5k Complete ?5 tries left .*Master level: 5 tries left ?Complete ?How/,
  );
  assert.match(await rowOf(p, 'mile'), /Complete ?\d+ tries left .*Master level: 300 points ?How/);
  for (const k of ['steam', 'beach']) assert.doesNotMatch(await rowOf(p, k), /Complete/, k);
  await p.click('#shelves [data-k=chal][data-id=tube]');
  assert.match(await p.words('#shelves .chStart'), /Complete You have 5 tries left/);
  await p.evaluate(() => WR.go('board'));
  assert.match(await p.words('#chalList [data-h=tube]'), /^Race the Tube Complete/);
  assert.doesNotMatch(await p.words('#chalList [data-h=steam]'), /Complete/);
});

test('the leaderboard at the end has the other players, and the place of this try', async ({ online }) => {
  const site = await online();
  for (const [name, top] of [
    ['Ada', 9000],
    ['Bo', 5000],
    ['Cy', 3000],
    ['Dee', 2000],
    ['Eli', 1],
  ]) {
    const a = await site.phone();
    await a.runner(5, { beachTop: top, rounds: 9 });
    await saveAs(a, name);
  }
  const p = await site.phone({ fast: true });
  await p.runner(5, { beach: 1, beachTop: undefined });
  await p.evaluate(() => WR.openChallenge('beach', false));
  await run(p, '#trGo');
  await p.waitForFunction(() => /5th of 6/.test(document.getElementById('trPlace').innerText));
  assert.match(
    await p.words('#trBoard'),
    /1 Ada 90\.0 metres 2 Bo 50\.0 metres 3 Cy 30\.0 metres 4 Dee 20\.0 metres 5 Tester 0\.\d metres 6 Eli 0\.0 metres$/,
  );
  /* a try that is not as good as the best one has a line of its own */
  await p.evaluate(() => (WR.S().runners[WR.S().active].beachTop = 4000));
  await run(p, '#trAgain');
  assert.match(
    await p.words('#trPlace'),
    /On its own, this try would be 5th on the leaderboard\. Your best keeps you 3rd of 6\./,
  );
  assert.match(
    await p.words('#trBoard'),
    /2 Bo \S+ metres 3 Tester 40\.0 metres 4 Cy .* 5 Dee \S+ metres This try 0\.\d metres 6 Eli/,
  );
});

test('tries that were used or bought go to another phone, and nobody pays twice', async ({ online }) => {
  const site = await online(),
    x = hand();
  Object.assign(runnerIn(x.save), { beach: 1, pts: 500 });
  const a = await site.phone({ save: JSON.stringify(x.save), fast: true });
  await a.synced();
  const b = await site.phone({ hash: '#me=' + (await keyIn(a)) });
  await b.waitForFunction(() => WR.S().active);
  await b.synced();
  await a.evaluate(() => {
    WR.S().runners[WR.S().active].tries = { beach: [5, 0] };
    WR.openChallenge('beach', false);
  });
  await run(a, '#trGo');
  await a.synced();
  const on = (await stored(site, (await mine(a)).id)).data;
  assert.deepEqual([on.pts, on.tries], [450, { beach: [6, 1] }]);
  await b.reload();
  await b.synced();
  assert.deepEqual([(await mine(b)).pts, (await mine(b)).tries], [450, { beach: [6, 1] }]);
});

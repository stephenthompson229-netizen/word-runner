/* DO THE TRAINING SESSIONS AND THE 5K RACE WORK? */
const assert = require('assert/strict');
const { test } = require('../test.js');
const { LONGEST, phone, saved } = require('./kit.js');

/* training cannot be lost, but doing it well is worth more */
const PAID = { vo2: 'owed', long: 'owedLong', lt: 'owedLt' };
const trainingWell = async (game, k, blocks) => {
  const p = await phone(game, blocks);
  const before = await saved(p, k, PAID[k]);
  await p.training(k);
  await p.begin(k, 'expert');
  const page = await p.toTheEnd();
  const score = +page.match(/Your score (\d+)%/)[1];
  const after = await saved(p, k, PAID[k]);
  assert.ok(score >= 90, `an expert scored ${score}%`);
  assert.ok(after.blocks - before.blocks >= 1, `it earned ${after.blocks - before.blocks} blocks`);
  assert.equal(after.paid, false);
  assert.ok(after.points < before.points);
  await p.reload();
  assert.equal((await saved(p, k, PAID[k])).blocks, after.blocks, 'the blocks are saved');
};
const trainingBadly = async (game, k) => {
  const p = await phone(game, 12);
  const before = await saved(p, k, PAID[k]);
  await p.training(k);
  await p.begin(k, 'good');
  await p.underWay();
  await p.stop();
  const stopped = await saved(p, k, PAID[k]);
  assert.equal(stopped.blocks, before.blocks, 'stopping half way earns nothing');
  assert.equal(stopped.paid, true, 'but it is still paid for');
  await p.training(k);
  /* the track session waits for the runner, so it cannot be finished by standing still */
  await p.begin(k, k === 'vo2' ? 'beginner' : '');
  await p.toTheEnd();
  const after = await saved(p, k, PAID[k]);
  assert.equal(after.points, stopped.points, 'it is not paid for twice');
  if (k !== 'vo2')
    assert.ok(after.blocks - before.blocks < 0.7, `doing nothing earned ${after.blocks - before.blocks} blocks`);
  assert.ok(after.blocks > before.blocks, 'finishing always earns something');
};

for (const k of Object.keys(PAID)) {
  test(`${k} training: doing it well earns a whole block`, ({ game }) => trainingWell(game, k, 12));
  test(`${k} training, master level: doing it well earns a whole block`, ({ game }) => trainingWell(game, k, 19));
  test(`${k} training: it can be stopped, and doing it badly earns less`, ({ game }) => trainingBadly(game, k));
}

/* the 5k race, with its feet buttons pressed so many times a minute */
const raceAt = async (game, steps) => {
  const p = await phone(game, 12);
  await p.evaluate(steps => {
    let was = 0;
    let foot = 'footL';
    const run = () => {
      const now = performance.now();
      if (steps && now - was > 60000 / steps && document.getElementById('tapper').checkVisibility()) {
        was = now;
        document.getElementById(foot).dispatchEvent(new PointerEvent('pointerdown', { button: 0 }));
        foot = foot === 'footL' ? 'footR' : 'footL';
      }
      requestAnimationFrame(run);
    };
    window.heard = [];
    new MutationObserver(() => heard.push(document.getElementById('shout').textContent)).observe(
      document.getElementById('shout'),
      { childList: true, characterData: true, subtree: true },
    );
    WR.S().runners[WR.S().active].ready = true;
    WR.go('plan');
    WR.runRace();
    window.before = WR.S().runners[WR.S().active].races.at(-1).t;
    run();
  }, steps);
  await p.waitForSelector('#result:not([hidden])', { timeout: LONGEST });
  const times = await p.me(r => r.races.map(x => x.t));
  assert.equal(times.length, 2, 'the race is saved once');
  const clock = await p.innerText('#clock');
  const [mins, secs] = clock.split(':').map(Number);
  assert.equal(mins * 60 + secs, times[1], 'the clock shows the time that is saved');
  /* the time that the race started with has the training, the day and the luck in it, so this is what the feet did */
  return { p, lost: times[1] - (await p.evaluate(() => before)), said: (await p.evaluate(() => heard)).join(' ') };
};
test('the 5k race: a good rhythm wins seconds, no steps change nothing, and far too many cost seconds', async ({
  game,
}) => {
  const [steady, idle, wild] = await Promise.all([170, 0, 400].map(n => raceAt(game, n)));
  assert.ok(steady.lost < -2, `a good rhythm should win some seconds, and it lost ${steady.lost}`);
  assert.equal(Math.round(idle.lost), 0, 'taking no steps should change nothing');
  assert.ok(wild.lost > 2, `far too many steps should cost some seconds, and they cost ${wild.lost}`);
  assert.match(wild.said, /has been sick|legs are burning/);
  assert.match(steady.said, /Across the line/);
});

/* CAN EACH CHALLENGE BE LOST, AND STOPPED? Neither costs any points, but each one uses up one of the five tries. */
const assert = require('assert/strict');
const { test } = require('../test.js');
const { CHALLENGES, beach, board, phone, saved } = require('./kit.js');

const losing = async (game, k) => {
  const { paid, fresh } = CHALLENGES[k];
  const p = await phone(game, 18, { train: { [k]: 0 }, ...fresh });
  const before = await p.points();
  await p.challenge(k);
  await p.begin(k);
  await p.toTheEnd();
  const lost = await saved(p, k, paid);
  assert.equal(lost.won, false, 'no trophy for somebody who never pressed a button');
  assert.equal(lost.paid, true, 'the next go is still paid for');
  assert.ok(lost.points < before);
  assert.equal(await p.isVisible('#finale'), false, 'and there is no party');
  await board(p, 4);
  await p.click('#trAgain');
  await p.begin(k, 'good');
  await p.underWay();
  await p.stop();
  await p.challenge(k);
  await p.begin(k, 'good');
  await p.underWay();
  assert.deepEqual(await saved(p, k, paid), lost, 'stopping half way changes nothing, and it is never paid for twice');
  assert.deepEqual(await p.me(r => r.tries), { [k]: [3, 0] }, 'three of the five tries have been used');
};

for (const k of Object.keys(CHALLENGES))
  test(`${k}: it can be lost, tried again and stopped`, ({ game }) => losing(game, k));

test('beach: stopping keeps the distance', async ({ game }) => {
  const p = await beach(game, 18, () => WR.openChallenge('beach', false));
  await p.begin('beach', 'expert');
  /* pressed from inside the page, because the clock is so quick that the run could be over first. Everybody gets a metre. */
  const far = await p.evaluate(
    () =>
      new Promise(done => {
        const look = () => {
          const { far } = WR.session().peek();
          if (far < 1) return requestAnimationFrame(look);
          document.getElementById('trStop').click();
          done(far);
        };
        look();
      }),
  );
  await p.toTheEnd();
  const kept = (await p.me(r => r.beachTop)) / 100;
  assert.ok(Math.abs(kept - far) < 0.1, `stopping at ${far} metres kept ${kept}`);
});

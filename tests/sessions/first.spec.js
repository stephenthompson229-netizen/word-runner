/* CAN EACH CHALLENGE BE WON? A win gives the trophy and a party, and it is paid for once. */
const assert = require('assert/strict');
const { test } = require('../test.js');
const { shows } = require('../moves.js');
const { CHALLENGES, GOES, beach, board, phone, saved } = require('./kit.js');

const winning = async (game, k) => {
  const { paid, fresh } = CHALLENGES[k];
  const p = await phone(game, 18, { train: { [k]: 0 }, ...fresh });
  const before = await p.points();
  await p.challenge(k);
  /* even an expert can lose, so there are a few goes. Losing one never costs anything. */
  let tries = 0;
  let after;
  do {
    await p.begin(k, 'expert', `${k} ${++tries}`);
    if (tries === 1) {
      await p.waitForFunction(b => WR.S().runners[WR.S().active].pts < b, before);
      assert.equal((await saved(p, k, paid)).paid, true, 'it is paid for as soon as it starts');
    }
    const atStart = await p.points();
    await p.toTheEnd();
    after = await saved(p, k, paid);
    const text = await board(p, 4 - ((tries - 1) % 5));
    if (after.won)
      assert.match(text, /You are the first on the leaderboard!.* Leaderboard Place Runner Score 1 Tester \S/);
    if (!after.won) {
      assert.equal(after.points, atStart, 'losing costs nothing');
      await p.click('#trAgain');
    }
  } while (!after.won && tries < GOES);
  assert.ok(after.won, `an expert did not win in ${tries} goes`);
  assert.equal(after.paid, false, 'the next go is not marked as paid for');
  assert.ok((await shows(p)).length, 'there is a party');
  await p.reload();
  assert.equal((await saved(p, k, paid)).won, true, 'the trophy is saved');
};

for (const k of Object.keys(CHALLENGES))
  test(`${k}: an expert can win it, and it is paid for once`, ({ game }) => winning(game, k));

test('beach: steady steps win shells', async ({ game }) => {
  const p = await beach(game, 18, () => WR.openChallenge('beach', false));
  const read = () => p.me(r => [r.pts, r.beachTop || 0, r.beachRuns || 0]);
  const [before] = await read();
  /* one leg held still: the run is soon over */
  await p.begin('beach');
  await p.dispatchEvent('#beW', 'pointerdown', { button: 0 });
  assert.match(await p.toTheEnd(), /ran 0\.\d metres/);
  const [paid, short, runs] = await read();
  assert.ok(paid < before && short < 100);
  assert.equal(runs, 1);
  assert.match(await board(p, 4), /1 Tester 0\.\d metres/);
  /* and then steady steps. Even those fall over early one time in four, so there are a few goes. */
  let tries = 0;
  let now;
  do {
    await p.click('#trAgain');
    await p.evaluate(a => PLAYERS.sit(...a), ['beach', 'expert', `beach ${++tries}`]);
    await p.toTheEnd();
    now = await read();
    assert.equal(now[0], paid - 50 * Math.floor(tries / 5), 'every five runs after the first five cost 50');
    assert.equal(now[2], 1 + tries, 'every run is counted');
  } while (now[1] < 2000 && tries < GOES);
  assert.ok(now[1] >= 2000, `steady steps went ${now[1] / 100} metres at best, in ${tries} goes`);
  assert.match(await p.words('#trEnd'), /New shells?!|A new shell!/);
});

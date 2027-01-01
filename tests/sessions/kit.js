/* CAN EVERY SESSION BE PLAYED? The three training sessions and every challenge, played from start to finish by the simulated players in players.js.
   They press the real buttons on the real page. The page draws everything, but its clock runs as fast as this computer can manage: see `fast` in lib.js.
   The 5k race is here too. This checks that each one can be won, lost and stopped, and what that does to the runner. How hard they are is checked in hardness.spec.js.
   This file is what those tests share. */
const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const PLAYERS = fs.readFileSync(path.join(__dirname, '../players.js'), 'utf8');
const LONGEST = 150000; /* a session takes from 5 to 30 seconds here, and up to 3 times that in Safari's engine, which has to draw without a graphics chip. This only stops a test that is stuck. */
const GOES = 12; /* the expert wins only about half of the Olympic finals, so with six goes the test failed by bad luck once in 140 times */

/* what is saved for somebody who has not finished it, and the flag for one that is paid for */
const CHALLENGES = {
  camp: { paid: 'owedCamp' },
  two: { paid: 'owedTwo', fresh: { twoTop: undefined } },
  ultra: { paid: 'owedUltra' },
  horse: { paid: 'owedHorse', fresh: { horseTop: undefined } },
  tube: { paid: 'owedTube' },
  steam: { paid: 'owedSteam' },
  bus: { paid: 'owedBus' },
  swim: { paid: 'owedSwim' },
  mile: { paid: 'owedMile', fresh: { mileTop: undefined } },
  oly: { paid: 'owedOly', fresh: { olyTop: undefined } },
  cross: { paid: 'owedCross', fresh: { crossTop: undefined } },
};

/* a new phone with a runner on it, ready for the simulated players */
const phone = async (game, blocks, more) => {
  const p = await game.open({ fast: true });
  await p.runner(blocks, more);
  await p.evaluate(PLAYERS);
  p.challenge = k => p.evaluate(k => WR.openChallenge(k, false), k);
  p.training = k => p.evaluate(k => WR.openTrack(false, k), k);
  p.points = () => p.me(r => r.pts);
  /* presses Start. who: a kind of simulated player, or nothing for somebody who never touches a button. */
  p.begin = async (k, who, text = k) => {
    if (who) await p.evaluate(a => PLAYERS.sit(...a), [k, who, text]);
    await p.click('#trGo');
  };
  p.toTheEnd = async () => {
    await p.waitForSelector('#trEnd:not([hidden])', { timeout: LONGEST });
    return p.words('#trEnd');
  };
  /* waits until the session has been going for a few seconds */
  p.underWay = () =>
    p.waitForFunction(() => {
      const g = WR.session();
      const now = g && g.peek && g.peek();
      return now && now.state !== 'set' && (now.t > 3 || now.mine > 60);
    });
  p.stop = async () => {
    await p.click('#trStop');
    assert.equal(await p.evaluate(() => WR.session()), null, 'the session is over');
    assert.ok(await p.isVisible('#shop'), 'back in the shop');
  };
  return p;
};
/* everything that is saved about one session */
const saved = (p, k, paid) =>
  p.evaluate(
    ([k, paid]) => {
      const r = WR.S().runners[WR.S().active];
      return { won: !!r.train[k], blocks: r.train[k], paid: !!r[paid], points: r.pts };
    },
    [k, paid],
  );

const beach = async (game, blocks, open) => {
  const p = await phone(game, blocks, { beachTop: undefined });
  await p.evaluate(open);
  return p;
};
/* the leaderboard at the end has this try on it when it scored, and says how many tries are left */
const board = async (p, left) => {
  const all = `${await p.words('#trPlace')} ${await p.words('#trBoard')}`;
  assert.match(all, /on the leaderboard|top of the leaderboard/);
  assert.doesNotMatch(all, /undefined|NaN|null/);
  assert.match(
    await p.words('#trLeft'),
    left ? new RegExp(`You have ${left} tr(y|ies) left`) : /You have no tries left/,
  );
  return all;
};
module.exports = { CHALLENGES, GOES, LONGEST, beach, board, phone, saved };

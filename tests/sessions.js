/* CAN EVERY SESSION BE PLAYED? The three training sessions and the ten challenges, played from start to finish by the simulated players in players.js.
   They press the real buttons on the real page. The page draws everything, but its clock runs as fast as this computer can manage: see `fast` in lib.js.
   The 5k race is here too. This checks that each one can be won, lost and stopped, and what that does to the runner. How hard they are is checked in hardness.js. */
const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const { shows } = require('./play.js');
const PLAYERS = fs.readFileSync(path.join(__dirname, 'players.js'), 'utf8');
const LONGEST = 60000; /* a session takes from 5 to 30 seconds here */
const GOES = 12; /* the expert wins only about half of the Olympic finals, so with six goes the test failed by bad luck once in 140 times */

/* how to open each challenge, what is saved for somebody who has not finished it, and the flag for one that is paid for */
const CHALLENGES = {
  camp: { open: 'openCamp', paid: 'owedCamp' },
  two: { open: 'openTwo', paid: 'owedTwo', fresh: { twoTop: undefined } },
  ultra: { open: 'openUltra', paid: 'owedUltra' },
  horse: { open: 'openHorse', paid: 'owedHorse', fresh: { horseTop: undefined } },
  tube: { open: 'openTube', paid: 'owedTube' },
  steam: { open: 'openSteam', paid: 'owedSteam' },
  mile: { open: 'openMile', paid: 'owedMile', fresh: { mileTop: undefined } },
  oly: { open: 'openOly', paid: 'owedOly', fresh: { olyTop: undefined } },
  cross: { open: 'openCross', paid: 'owedCross', fresh: { crossTop: undefined } },
};

/* a new phone with a runner on it, ready for the simulated players */
const phone = async (game, blocks, more) => {
  const p = await game.open({ fast: true });
  await p.runner(blocks, more);
  await p.evaluate(PLAYERS);
  p.challenge = k => p.evaluate(f => WR[f](false), CHALLENGES[k].open);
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

const winning = k => async game => {
  const { paid, fresh } = CHALLENGES[k];
  const p = await phone(game, 18, { train: { [k]: 0 }, ...fresh });
  const before = await p.points();
  await p.challenge(k);
  /* even an expert can lose, so there are a few goes. Each one after the first has to be free. */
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
  return p;
};

const losing = k => async game => {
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
  await p.click('#trAgain');
  await p.begin(k, 'good');
  await p.underWay();
  await p.stop();
  await p.challenge(k);
  await p.begin(k, 'good');
  await p.underWay();
  assert.deepEqual(await saved(p, k, paid), lost, 'stopping half way changes nothing, and it is never paid for twice');
  return p;
};

/* the master levels are meant to be hard, so this does not ask for a win. It asks that the page and the save agree. */
const mastering = k => async game => {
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
  return p;
};

/* training cannot be lost, but doing it well is worth more */
const PAID = { vo2: 'owed', long: 'owedLong', lt: 'owedLt' };
const trainingWell = (k, blocks) => async game => {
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
  return p;
};
const trainingBadly = k => async game => {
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
  return p;
};

const beach = async (game, blocks, open) => {
  const p = await phone(game, blocks, { beachTop: undefined });
  await p.evaluate(open);
  return p;
};
const beachRun = async game => {
  const p = await beach(game, 18, () => WR.openBeach(false));
  const read = () => p.me(r => [r.pts, r.beachTop || 0, r.beachRuns || 0]);
  const [before] = await read();
  /* one leg held still: the run is soon over */
  await p.begin('beach');
  await p.dispatchEvent('#beW', 'pointerdown', { button: 0 });
  assert.match(await p.toTheEnd(), /ran 0\.\d metres/);
  const [paid, short, runs] = await read();
  assert.ok(paid < before && short < 100);
  assert.equal(runs, 1);
  /* and then steady steps. Even those fall over early one time in four, so there are a few goes. */
  let tries = 0;
  let now;
  do {
    await p.click('#trAgain');
    await p.evaluate(a => PLAYERS.sit(...a), ['beach', 'expert', `beach ${++tries}`]);
    await p.toTheEnd();
    now = await read();
    assert.equal(now[0], paid, 'it is only paid for once');
    assert.equal(now[2], 1 + tries, 'every run is counted');
  } while (now[1] < 2000 && tries < GOES);
  assert.ok(now[1] >= 2000, `steady steps went ${now[1] / 100} metres at best, in ${tries} goes`);
  assert.match(await p.words('#trEnd'), /New shells?!|A new shell!/);
  return p;
};
const beachStop = async game => {
  const p = await beach(game, 18, () => WR.openBeach(false));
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
  return p;
};
const beachMaster = async game => {
  const p = await phone(game, 22);
  await p.evaluate(() => WR.openMaster('beach'));
  await p.begin('beach', 'expert');
  const won = /You won the master level!/.test(await p.toTheEnd());
  assert.equal(await p.me(r => !!r.train.beach2), won);
  return p;
};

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
const racing = async game => {
  const [steady, idle, wild] = await Promise.all([170, 0, 400].map(n => raceAt(game, n)));
  assert.ok(steady.lost < -2, `a good rhythm should win some seconds, and it lost ${steady.lost}`);
  assert.equal(Math.round(idle.lost), 0, 'taking no steps should change nothing');
  assert.ok(wild.lost > 2, `far too many steps should cost some seconds, and they cost ${wild.lost}`);
  assert.match(wild.said, /has been sick|legs are burning/);
  assert.match(steady.said, /Across the line/);
  for (const { p } of [idle, wild]) {
    assert.deepEqual(p.errors, []);
    await p.done();
  }
  return steady.p;
};
const each = (list, name, f) => Object.fromEntries(list.map(k => [name(k), f(k)]));
const kinds = Object.keys(CHALLENGES);
module.exports = {
  kinds,
  parts: {
    first: {
      ...each(kinds, k => `${k}: an expert can win it, and it is paid for once`, winning),
      'beach: steady steps win shells': beachRun,
    },
    lost: {
      ...each(kinds, k => `${k}: it can be lost, tried again and stopped`, losing),
      'beach: stopping keeps the distance': beachStop,
    },
    master: {
      ...each(kinds, k => `${k}, master level: it can be played to the end`, mastering),
      'beach, master level: it can be played to the end': beachMaster,
    },
    training: {
      'the 5k race: a good rhythm wins seconds, no steps change nothing, and far too many cost seconds': racing,
      ...each(
        ['vo2', 'long', 'lt'],
        k => `${k} training: doing it well earns a whole block`,
        k => trainingWell(k, 12),
      ),
      ...each(
        ['vo2', 'long', 'lt'],
        k => `${k} training, master level: doing it well earns a whole block`,
        k => trainingWell(k, 19),
      ),
      ...each(
        ['vo2', 'long', 'lt'],
        k => `${k} training: it can be stopped, and doing it badly earns less`,
        trainingBadly,
      ),
    },
  },
};

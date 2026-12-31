/* DO THE QUESTIONS WORK, AND THE DAILY STREAK THAT THEY FEED? */
const assert = require('assert/strict');
const { test } = require('../test.js');
const { mine, round } = require('../moves.js');
const { SAVES, copy, runnerIn, hand, midway } = require('./kit.js');

test('every question has one right answer, three different wrong ones, and a reason', async ({ game }) => {
  const p = await game.open();
  const bad = await p.evaluate(() => {
    const bad = [],
      n = {};
    for (const q of Object.values(WR.Q)) {
      const all = [q.a, ...q.wrong],
        say = w => bad.push(`${q.set}, "${q.ask}": ${w}`);
      if (all.some(x => typeof x !== 'string' || !x.trim())) say('an answer is empty');
      else if (new Set(all.map(x => x.trim())).size < 4) say('two answers are the same');
      if (!q.why || !q.why.trim()) say('no reason');
      if (!(q.lv >= 0 && q.lv < 3)) say('no level');
      const k = q.set + q.lv;
      n[k] = (n[k] || 0) + 1;
    }
    for (const s of Object.keys(WR.BANK))
      for (const l of [0, 1, 2])
        if ((n[s + l] || 0) < 10) bad.push(`${s}: only ${n[s + l] || 0} questions at level ${l}`);
    return bad;
  });
  assert.deepEqual(bad, []);
});

test('a round can be played in every question set, and points add up', async ({ game }) => {
  const x = hand(),
    p = await game.open({ save: JSON.stringify(x.save) }),
    sets = await p.evaluate(() => Object.keys(WR.BANK));
  for (const s of sets) {
    const [pts, rounds] = await p.evaluate(s => {
      const r = WR.S().runners[WR.S().active];
      WR.useSet(r, s);
      return [r.pts, r.rounds];
    }, s);
    await round(p);
    const r = await mine(p);
    assert.equal(r.rounds, rounds + 1, s);
    assert.ok(r.pts >= pts + 100, `${s}: ten right answers win at least 100 points`);
    await p.evaluate(() => {
      WR.S().runners[WR.S().active].ready = false;
    });
  }
  assert.deepEqual(p.errors, []);
});

test('the Run page and the daily streak show work on every day of the next six weeks', async ({ game }) => {
  const who = [
    ['new', 0, 1],
    ['new', 0, 13],
    ['old hand', 1, 13],
    ['old hand', 6000, 39],
    ['old hand', 6000, 52],
    ['old hand', 0, 52],
  ].map(([w, pts, v]) => {
    const x = copy(SAVES.find(x => x.who === w && x.v === v));
    runnerIn(x.save).pts = pts;
    return x;
  });
  who.push(midway());
  for (const x of who) {
    const p = await game.open({ save: JSON.stringify(x.save) }),
      bad = await p.evaluate(() => {
        const bad = [],
          r = WR.S().runners[WR.S().active],
          $ = id => document.getElementById(id);
        for (let d = 1; d <= 42; d++) {
          ahead = d * 864e5;
          try {
            WR.go('home');
            const home = document.querySelector('main').innerText;
            r.ready = true;
            WR.go('plan');
            WR.playDay();
            const say = $('finT').innerText + ' ' + $('finTry').innerText;
            if ($('finale').hidden) bad.push(`day ${d}: no streak show`);
            if (!$('finTry').innerText.trim() || /undefined|NaN/.test(say + home)) bad.push(`day ${d}: ${say}`);
            for (let i = 0; i < 9 && !$('finale').hidden; i++) $('finX').click();
            if (r.streak.n !== d && r.streak.last !== WR.today()) bad.push(`day ${d}: the streak was not counted`);
          } catch (e) {
            bad.push(`day ${d}: ${e.message}`);
            $('finale').hidden = true;
          }
        }
        return bad;
      });
    assert.deepEqual(bad, [], `version ${x.v}, ${x.who}`);
    assert.deepEqual(p.errors, []);
    await p.done();
  }
});

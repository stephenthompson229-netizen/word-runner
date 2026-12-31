/* DOES IT PLAY AT ITS REAL SPEED? Real races, drawn and timed as a player sees them. They take up to a minute and a half each. */
const assert = require('assert/strict');
const { test } = require('./test.js');

test('steam, in real time, doing nothing: the train wins, and another go is free', async ({ game }) => {
  const p = await game.open({ live: true });
  await p.runner(22);
  await p.evaluate(() => WR.openMaster('steam'));
  await p.click('#trGo');
  await p.waitForSelector('#trEnd:not([hidden])', { timeout: 100000 });
  assert.match(await p.words('#trEnd'), /Not this time/);
  assert.equal(await p.me(r => (r.owed2 || {}).steam), 1);
  await p.click('#trAgain');
  assert.equal(await p.innerText('#trGo'), 'Start');
});

test('tube, in real time, tapping fast: the train is caught', async ({ game }) => {
  const p = await game.open({ live: true });
  await p.runner(22, { train: { tube: 0 } });
  await p.evaluate(() => WR.openChallenge('tube', false));
  await p.click('#trGo');
  await p.evaluate(() => {
    const g = WR.session(),
      e = g.e;
    let next = 0,
      last = 0;
    const f = () => {
      if (g.over || e.end) return;
      requestAnimationFrame(f);
      if (e.t <= 0) return;
      const n = e.next(),
        far = n ? n.x - e.d : 999;
      if (n && e.t - last > 0.3 && far < (n.need === 'dodge' ? 70 : n.need === 'shout' ? 230 : 110)) {
        last = e.t;
        e.act(n.need === 'dodge' ? 'dodge' : 'shout');
      }
      while (next < e.t) {
        next = Math.max(next, e.t - 0.05) + 60 / 450;
        e.tap();
      }
    };
    f();
  });
  await p.waitForSelector('#trEnd:not([hidden])', { timeout: 90000 });
  assert.match(await p.words('#trEnd'), /You beat the tube!/);
});

test('horse, in real time, always on the clear line: it reaches the finish', async ({ game }) => {
  const p = await game.open({ live: true });
  await p.runner(22, { train: { horse: 0 }, horseTop: undefined });
  await p.evaluate(() => WR.openChallenge('horse', false));
  await p.click('#trGo');
  await p.evaluate(() => {
    const g = WR.session(),
      e = g.e;
    let last = 0;
    const f = () => {
      if (g.over || e.end) return;
      requestAnimationFrame(f);
      if (e.t < 0.1 || e.t - last < 0.2) return;
      let c = 0;
      while (e.cols[c + 1] && e.cols[c + 1].a < e.me.d + 20) c++;
      const w = e.cols[c].line;
      if (w !== e.line) {
        e.move(Math.sign(w - e.line));
        last = e.t;
      } else if (e.legs > 0.8) e.go();
    };
    f();
  });
  await p.waitForSelector('#trEnd:not([hidden])', { timeout: 150000 });
  assert.match(await p.words('#trEnd'), /You beat|horses won/);
});

/* DOES A RELEASE UPSET ANYBODY? These go from the version that is live now to this one, while people are playing. */
const assert = require('assert/strict');
const vm = require('vm');
const { test } = require('../test.js');
const { mine, race, win } = require('../moves.js');
const { hand, midway, same, keyIn } = require('./kit.js');
const { fileOf, liveRef } = require('../lib.js');

const live = liveRef();
const against = 'there is no main branch here to compare with';

test('a new release keeps everything, and does not upset a phone that still has the live version', async ({
  online,
}) => {
  test.skip(!live, against);
  const site = await online({ ref: live }),
    x = midway(),
    a = await site.phone({ save: JSON.stringify(x.save) });
  await a.synced();
  const b = await site.phone({ hash: '#me=' + (await keyIn(a)) });
  await b.waitForFunction(() => WR.S().active);
  await b.synced();
  const was = await mine(a);
  site.ref = null;
  await a.reload();
  assert.deepEqual(await mine(a), was, 'just after the release');
  await a.synced();
  await win(a, 'openChallenge', 'steam', false);
  await win(a, 'openMaster', 'cross');
  await race(a);
  await a.synced();
  const now = await mine(a);
  site.ref = live;
  await b.reload();
  await b.waitForFunction(n => WR.S().runners[WR.S().active].races.length === n, now.races.length);
  same(now, await mine(b), 'the live version opens a save from the new one');
  await race(b);
  await b.synced();
  site.ref = null;
  await a.reload();
  await a.waitForFunction(n => WR.S().runners[WR.S().active].races.length === n, now.races.length + 1);
  const end = await mine(a);
  assert.deepEqual(end.train, now.train);
  assert.equal(end.steamBest, now.steamBest);
});

test('a phone with the live version open picks up the new release by itself', async ({ online }) => {
  test.skip(!live, against);
  const v = ref => +String(fileOf('index.html', ref)).match(/game\.js\?v=(\d+)/)[1];
  test.skip(v(null) === v(live), 'the live version has the same number');
  const site = await online({ ref: live }),
    p = await site.phone({ save: JSON.stringify(hand().save) });
  await p.synced();
  const was = await mine(p);
  site.ref = null;
  await p.evaluate(() => {
    ahead = 6e5;
    WR.go('home');
  });
  await p.waitForFunction(
    v => (document.querySelector('script[src^="game.js"]') || {}).src?.endsWith('v=' + v) && window.WR,
    v(null),
  );
  assert.deepEqual(await mine(p), was);
});

test('the version numbers make phones fetch what has changed', async () => {
  const read = (f, ref) =>
    [...String(fileOf(f, ref)).matchAll(/<(?:script src|link rel="stylesheet" href)="([^":?]+)\?v=(\d+)"/g)].map(m => [
      m[1],
      +m[2],
    ]);
  let list = [];
  for (const f of ['index.html', 'admin.html']) {
    const l = read(f),
      tags = String(fileOf(f)).match(/<(script src|link rel="stylesheet" href)="[^":]+"/g).length;
    assert.equal(l.length, tags, `${f}: a script or a file of styles has no version number`);
    list.push(...l);
  }
  const vs = [...new Set(list.map(x => x[1]))];
  assert.equal(vs.length, 1, `different version numbers: ${vs}`);
  for (const [f] of list) {
    const code = fileOf(f);
    assert.ok(code, `${f} is missing`);
    if (f.endsWith('.js')) new vm.Script(String(code), { filename: f });
  }
  if (!live) return;
  const [[, was]] = read('index.html', live),
    changed = list.map(x => x[0]).filter(f => String(fileOf(f)) !== String(fileOf(f, live)));
  if (changed.length) assert.ok(vs[0] > was, `${changed} changed, so the number has to be more than ${was}`);
});

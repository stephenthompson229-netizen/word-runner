/* DOES ANYTHING GET LOST BETWEEN TWO COPIES OF A PLAYER? The same runner can be on two phones, online, and in an old backup. */
const assert = require('assert/strict');
const { test } = require('../test.js');
const { mine, race, round, win } = require('../moves.js');
const { copy, runnerIn, hand, midway, same, keyIn, stored } = require('./kit.js');

test('a personal link opens the whole runner on another phone', async ({ online }) => {
  const site = await online(),
    x = hand(),
    a = await site.phone({ save: JSON.stringify(x.save) });
  await a.synced();
  const key = await keyIn(a),
    was = await mine(a),
    b = await site.phone({ hash: '#me=' + key });
  await b.waitForFunction(() => WR.S().active);
  assert.deepEqual(await mine(b), was);
  assert.ok(!(await b.evaluate(() => location.href)).includes(key), 'the code does not stay in the address');
});

test('two phones used at the same time lose no races, trophies or answers', async ({ online }) => {
  const site = await online(),
    x = midway(),
    a = await site.phone({ save: JSON.stringify(x.save) });
  await a.synced();
  const b = await site.phone({ hash: '#me=' + (await keyIn(a)) });
  await b.waitForFunction(() => WR.S().active);
  await b.synced();
  site.down = true;
  await win(a, 'openChallenge', 'horse', false);
  await win(a, 'openMaster', 'cross');
  await race(a);
  await win(b, 'openChallenge', 'steam', false);
  await win(b, 'openChallenge', 'tube', false);
  await round(b);
  await round(b);
  await race(b);
  await race(b);
  const ra = await mine(a),
    rb = await mine(b);
  assert.ok(ra.train.horse && ra.train.cross2 && rb.train.steam, 'they did win');
  site.down = false;
  for (const p of [a, b, a, b]) {
    await p.reload();
    await p.synced();
  }
  const calls = site.calls.filter(c => c[0] === 'wr_save').length;
  const [na, nb] = [await mine(a), await mine(b)],
    ids = r => r.races.map(x => x.id).sort();
  for (const [n, who] of [
    [na, 'the first phone'],
    [nb, 'the second phone'],
    [(await stored(site, na.id)).data, 'the online save'],
  ]) {
    for (const k of ['horse', 'steam', 'tube', 'cross2', 'camp', 'two', 'oly', 'mile', 'ultra', 'cross', 'camp2'])
      assert.equal(n.train[k], 1, `${who} has lost the ${k} trophy`);
    assert.deepEqual(ids(n), [...new Set([...ids(ra), ...ids(rb)])].sort(), `${who} has lost a race`);
    for (const k of Object.keys({ ...ra.seen, ...rb.seen })) assert.ok(n.seen[k], `${who} has forgotten an answer`);
    assert.equal(n.horseTop, 1);
  }
  for (const p of [a, b]) {
    await p.reload();
    await p.synced();
    await p.waitForTimeout(1800);
  }
  assert.equal(
    site.calls.filter(c => c[0] === 'wr_save').length,
    calls,
    'the phones settle down, and do not save over each other for ever',
  );
  const c = await site.phone({ hash: '#me=' + (await keyIn(a)) });
  await c.waitForFunction(() => WR.S().active);
  assert.equal((await mine(c)).train.horse, 1);
});

test('a runner that an older version saved without its Man v Horse trophy gets it back', async ({ online }) => {
  const x = hand(),
    r = runnerIn(x.save),
    site = await online();
  delete r.train.horse;
  assert.equal(r.horseTop, 1);
  await site.db.call('wr_save', {
    p_id: r.id,
    p_key: 'ABCDEFGHJKMN',
    p_ver: 0,
    p_name: r.name,
    p_results: [],
    p_data: r,
    p_hidden: false,
  });
  const p = await site.phone({ hash: '#me=ABCDEFGHJKMN' });
  await p.waitForFunction(() => WR.S().active);
  assert.equal((await mine(p)).train.horse, 1);
});

for (const [name, d] of [
  ['has got further', 1],
  ['is further behind', -1],
]) {
  test(`loading an old backup keeps every trophy, when the phone ${name}`, async ({ game }) => {
    const code = hand(),
      x = midway(),
      r = runnerIn(x.save);
    r.rounds += d;
    r.train.beach2 = 1;
    r.beachTop = 8000;
    const p = await game.open({ save: JSON.stringify(x.save), hash: '#save=' + encodeURIComponent(code.code) });
    await p.waitForFunction(() => /loaded/.test(document.getElementById('homeMsg').textContent));
    const n = await mine(p);
    for (const k of ['horse', 'steam', 'tube', 'cross2', 'camp2', 'beach2']) assert.equal(n.train[k], 1, k);
    assert.equal(n.beachTop, 8000);
    await p.reload();
    assert.equal((await mine(p)).train.horse, 1);
  });
}

test('a runner reset on one phone goes from the other, and nobody else does', async ({ online }) => {
  const site = await online(),
    x = hand(),
    r = runnerIn(x.save),
    other = { ...copy(r), id: 'rother12345', name: 'Sister' };
  x.save.runners[other.id] = other;
  const p = await site.phone({ save: JSON.stringify(x.save) });
  await p.synced();
  await site.db.call('wr_remove', { p_id: r.id, p_key: await p.evaluate(id => WR.S().keys[id], r.id) });
  await p.reload();
  await p.waitForFunction(id => !WR.S().runners[id], r.id);
  same(other, await p.evaluate(() => WR.S().runners.rother12345), 'the other runner');
});

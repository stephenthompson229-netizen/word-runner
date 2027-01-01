/* IS THE ONLINE SAVE SAFE? The database here is a real one, made from the files in supabase. See db.js. */
const assert = require('assert/strict');
const { makeDb } = require('../db.js');
const { test } = require('../test.js');
const { mine, win } = require('../moves.js');
const { copy, runnerIn, hand, midway, same, stored } = require('./kit.js');
const { fileOf } = require('../lib.js');

test('playing without a connection is saved when it comes back', async ({ online }) => {
  const site = await online(),
    x = midway(),
    p = await site.phone({ save: JSON.stringify(x.save) });
  await p.synced();
  site.down = true;
  await win(p, 'openChallenge', 'steam', false);
  await p.waitForTimeout(1800);
  assert.match(await p.textContent('#cloud'), /Saved on this device/);
  await p.reload();
  assert.equal((await mine(p)).train.steam, 1);
  site.down = false;
  await p.evaluate(() => dispatchEvent(new Event('online')));
  await p.reload();
  await p.synced();
  assert.equal((await stored(site, (await mine(p)).id)).data.train.steam, 1);
});

test('nobody can save over somebody else’s runner', async ({ online }) => {
  const site = await online(),
    x = hand(),
    r = runnerIn(x.save),
    key = 'ABCDEFGHJKMN';
  await site.db.call('wr_save', {
    p_id: r.id,
    p_key: key,
    p_ver: 0,
    p_name: 'Real One',
    p_results: [],
    p_data: { ...r, name: 'Real One' },
    p_hidden: false,
  });
  const p = await site.phone({ save: JSON.stringify(x.save) });
  await p.waitForFunction(id => WR.S().active !== id, r.id);
  await p.synced();
  const now = await mine(p);
  assert.equal(now.from, r.id);
  same({ ...r, id: now.id }, now, 'the copy');
  assert.equal((await stored(site, r.id)).data.name, 'Real One');
});

test('a day-old copy of each runner is kept online, in case something goes wrong', async ({ online }) => {
  const site = await online(),
    x = midway(),
    p = await site.phone({ save: JSON.stringify(x.save) });
  await p.synced();
  await win(p, 'openChallenge', 'steam', false);
  await p.synced();
  const [c] = await site.db.look('select data from wr.copies');
  assert.ok(c && !c.data.train.steam);
});

test('the biggest history there could be still fits in the online save', async ({ online }) => {
  const site = await online(),
    x = hand(),
    p = await site.phone();
  const big = await p.evaluate(
    r => {
      const T = Date.now();
      for (const k in WR.Q) r.seen[k] = 1;
      Object.keys(WR.Q).forEach((k, i) => {
        if (i % 5 === 0) r.missed[k] = 900;
      });
      r.races = Array.from({ length: 1000 }, (_, i) => ({
        id: 'mrace' + (1e5 + i).toString(36),
        c: COURSES[i % COURSES.length].id,
        t: 700 + i,
        at: T - i * 36e5,
      }));
      r.log = Array.from({ length: 72 }, (_, i) => ['long', i]);
      return r;
    },
    copy(runnerIn(x.save)),
  );
  const size = JSON.stringify(big).length;
  console.log(`     every question and 1000 races take ${Math.round(size / 1000)} KB of the 250 there is`);
  x.save.runners[big.id] = big;
  const q = await site.phone({ save: JSON.stringify(x.save) });
  await q.synced();
  assert.equal((await stored(site, big.id)).data.races.length, 1000);
  assert.ok(size < 2e5, 'too close to the limit');
});

test('the leaderboards show a player, and hide one who asked to be hidden', async ({ online }) => {
  const site = await online(),
    x = hand(),
    r = runnerIn(x.save);
  r.name = 'Zebedee';
  r.swimBest = 3300; // newer than the save
  r.busBest = 1100; // and so is this
  const h = {
    ...copy(r),
    id: 'rhidden1234',
    name: 'Hidden Person',
    hide: 1,
    races: r.races.map(x => ({ ...x, id: 'h' + x.id })),
  };
  x.save.runners[h.id] = h;
  const a = await site.phone({ save: JSON.stringify(x.save) });
  await a.synced();
  const b = await site.phone();
  await b.evaluate(() => WR.go('board'));
  await b.waitForFunction(() => document.getElementById('best').innerText.includes('Zebedee'));
  assert.ok(!(await b.innerText('main')).includes('Hidden Person'));
  const [, card] = await site.db.call('wr_card', { p_id: r.id });
  for (const k of [
    'olyTop',
    'olyBest',
    'crossTop',
    'crossBest',
    'horseTop',
    'horseBest',
    'tubeBest',
    'steamBest',
    'swimBest',
    'busBest',
    'ultraBest',
    'twoTop',
    'mileTop',
    'campTop',
    'tier',
    'vest',
    'hat',
    'body',
    'streak',
  ])
    if (r[k] !== undefined) assert.deepEqual(card[k], r[k], `other people cannot see ${k}`);
  assert.deepEqual(card.train, r.train);
  for (const k of ['missed', 'seen', 'pts', 'cur', 'dq']) assert.ok(!(k in card), `${k} is private`);
});

test('players cannot look inside the database', async () => {
  const db = await makeDb();
  for (const t of ['runners', 'copies', 'photos', 'spares', 'admin', 'admin_doors', 'settings']) {
    await db.look('set role anon');
    await assert.rejects(db.look(`select * from wr.${t}`), /permission denied/, t);
    await db.look('reset role');
  }
  await db.close();
});

test('every online call that the game makes is in the database files', async () => {
  const db = await makeDb();
  for (const f of ['game.js', 'admin.js']) {
    const calls = [...String(fileOf(f)).matchAll(/['"](wr_[a-z_]+)['"]/g)].map(m => m[1]);
    assert.ok(calls.length > 3, `${f} calls the online save`);
    for (const n of calls) assert.ok(db.types[n], `${f} calls ${n}, and no file in supabase makes it`);
  }
  await db.close();
});

test('only the public key of the online save is in the game', async () => {
  const t = String(fileOf('config.js'));
  assert.match(t, /url: 'https:\/\//);
  assert.match(t, /key: 'sb_publishable_/);
  assert.ok(
    String(fileOf('admin.html')).includes('connect-src ' + t.match(/url: '([^']+)'/)[1] + ';'),
    'admin.html is allowed to talk to a different online save from the one in config.js',
  );
  for (const f of ['config.js', 'game.js', 'admin.js', 'index.html', 'admin.html'])
    assert.doesNotMatch(String(fileOf(f)), /sb_secret_|service_role/, f);
});

/* DOES MOVING TO ANOTHER PHONE WORK, EVEN WHEN IT GOES WRONG? A player can come with a link, a code, an old backup or a mistake, and can have the game open twice. Nothing may be lost, and nobody may end up as two runners. */
const assert = require('assert/strict');
const { test } = require('../test.js');
const { mine, race, round, win } = require('../moves.js');
const { copy, runnerIn, hand, midway, same, keyIn, stored } = require('./kit.js');

const ids = r => r.races.map(x => x.id).sort();
const together = (...l) => [...new Set(l.flatMap(ids))].sort();
const runners = p => p.evaluate(() => Object.keys(WR.S().runners).length);
const says = (p, id, words) =>
  p.waitForFunction(([id, w]) => document.getElementById(id).textContent.includes(w), [id, words]);
/* puts something in the box under Played before?, on the first page */
const bring = async (p, text) => {
  if (!(await p.isVisible('#hello .loader textarea'))) await p.click('#hello summary');
  await p.fill('#hello .loader textarea', text);
  await p.click('#hello .loader .go');
};

test('swim wins on two phones that were not online both count, with the better time', async ({ online }) => {
  const site = await online(),
    a = await site.phone({ save: JSON.stringify(midway().save) });
  await a.synced();
  const b = await site.phone({ hash: '#me=' + (await keyIn(a)) });
  await b.waitForFunction(() => WR.S().active);
  await b.synced();
  site.down = true;
  await win(a, 'openChallenge', 'swim', false);
  await win(b, 'openChallenge', 'swim', false);
  await win(b, 'openMaster', 'swim');
  /* a swim that is won at once has no time, so each phone is given one */
  for (const [p, t] of [
    [a, 3300],
    [b, 3500],
  ]) {
    await p.evaluate(t => (WR.S().runners[WR.S().active].swimBest = t), t);
    await race(p);
  }
  const [ra, rb] = [await mine(a), await mine(b)];
  assert.ok(ra.train.swim && !ra.train.swim2 && rb.train.swim && rb.train.swim2, 'they did win');
  site.down = false;
  for (const p of [a, b, a, b]) {
    await p.reload();
    await p.synced();
  }
  for (const [n, who] of [
    [await mine(a), 'the first phone'],
    [await mine(b), 'the second phone'],
    [(await stored(site, ra.id)).data, 'the online save'],
  ]) {
    assert.equal(n.train.swim, 1, `${who} has lost Neptune’s pearl`);
    assert.equal(n.train.swim2, 1, `${who} has lost the master trophy`);
    assert.equal(n.swimBest, 3300, `${who} does not have the best time`);
    assert.deepEqual(ids(n), together(ra, rb), `${who} has lost a race`);
    assert.ok(!n.owedSwim && !(n.owed2 || {}).swim, `${who} would pay for the swim again`);
  }
});

test('an old backup of somebody who has moved leads them to their link, and not to a second runner', async ({
  online,
}) => {
  const site = await online(),
    x = hand(),
    a = await site.phone({ save: JSON.stringify(x.save) });
  await a.synced();
  const key = await keyIn(a),
    was = await mine(a),
    b = await site.phone();
  await bring(b, `Here it is: ${x.code}`);
  await b.waitForSelector('#hereCard:not([hidden])');
  assert.match(await b.innerText('#hereP'), /Old Hand has already moved to this website/);
  assert.equal(await runners(b), 0, 'nobody is made twice');
  await b.fill('#hereIn', 'I cannot find it');
  await b.click('#hereForm .go');
  await says(b, 'hereMsg', 'does not look like a personal link');
  await b.fill('#hereIn', 'K7QM-2XPD-9RWT');
  await b.click('#hereForm .go');
  await says(b, 'hereMsg', 'No runner has that code');
  await b.fill('#hereIn', `My link is https://example.com/#me=${key.match(/.{4}/g).join('-')} for the game`);
  await b.click('#hereForm .go');
  await b.waitForSelector('#hereCard', { state: 'hidden' });
  assert.deepEqual(await mine(b), was);
  assert.equal(await runners(b), 1);
});

test('somebody who lost their link can carry on from a backup, and joins up when they find it', async ({ online }) => {
  const site = await online(),
    x = hand(),
    a = await site.phone({ save: JSON.stringify(x.save) });
  await a.synced();
  await race(a);
  await a.synced();
  const key = await keyIn(a),
    was = await mine(a),
    b = await site.phone();
  await bring(b, x.code);
  await b.waitForSelector('#hereCard:not([hidden])');
  await b.click('#hereSkip');
  await b.waitForFunction(() => WR.S().active);
  await b.synced();
  /* the website keeps them apart, so that the copy cannot write over the real one */
  const spare = await mine(b);
  assert.equal(spare.from, was.id);
  assert.notEqual(spare.id, was.id);
  assert.deepEqual((await stored(site, was.id)).data, was, 'the real one is as it was');
  await race(b);
  await round(b);
  const also = await mine(b);
  /* the game asks for the link, and does not ask again after Not now */
  await b.reload();
  await b.waitForSelector('#hereCard:not([hidden])');
  assert.match(await b.innerText('#hereP'), /has its own copy of Old Hand/);
  await b.click('#hereSkip');
  await b.synced();
  await b.reload();
  await b.waitForTimeout(1200);
  assert.ok(await b.isHidden('#hereCard'));
  /* the link turns up, and is put in the address while the game is open. The game takes it out again at once, so this must not load the page again. */
  await b.evaluate(k => (location.hash = 'me=' + k), key);
  await b.waitForFunction(id => WR.S().active === id, was.id);
  await b.synced();
  const n = await mine(b);
  assert.equal(await runners(b), 1, 'the two are one runner');
  assert.deepEqual(ids(n), together(was, also));
  for (const k of Object.keys(also.seen)) assert.ok(n.seen[k], 'an answer was forgotten');
  for (const k of Object.keys(was.train)) assert.ok(n.train[k] >= was.train[k], k);
  await b.waitForFunction(id => !(WR.S().keys || {})[id], also.id);
  assert.deepEqual(
    (await site.db.look('select id from wr.runners where not gone')).map(r => r.id),
    [was.id],
    'the copy is off the website',
  );
});

test('an old copy stays off the leaderboards, even when the original has beaten every result that they shared', async ({
  online,
}) => {
  const site = await online(),
    x = hand(),
    a = await site.phone({ save: JSON.stringify(x.save) });
  await a.synced();
  const was = await mine(a),
    b = await site.phone();
  await bring(b, x.code);
  await b.waitForSelector('#hereCard:not([hidden])');
  await b.click('#hereSkip');
  await b.waitForFunction(() => WR.S().active);
  await b.synced();
  const spare = await mine(b);
  assert.equal(spare.from, was.id);
  /* who is in each list that other players see. An id is there once for each runner. */
  const lists = async () => {
    const out = {};
    for (const [name, args] of [
      ['wr_board', {}],
      ['wr_quiz', {}],
      ['wr_challenges', {}],
      ['wr_course', { p_course: was.races[0].c }],
    ]) {
      const [, got] = await site.db.call(name, args);
      out[name] = [...new Set(got.filter(row => row[1]).map(row => row[0]))].sort();
    }
    return out;
  };
  const all = (...ids) =>
    Object.fromEntries(['wr_board', 'wr_quiz', 'wr_challenges', 'wr_course'].map(k => [k, [...ids].sort()]));
  assert.deepEqual(await lists(), all(was.id), 'the copy is new');
  /* the original gets faster at every parkrun, and runs ten more */
  await a.evaluate(() => {
    const S = WR.S(),
      r = S.runners[S.active],
      places = [...new Set(r.races.map(x => x.c))];
    for (let i = 0; i < places.length + 10; i++)
      r.races.push({ id: 'faster' + i, c: places[i % places.length], t: 600 + i, at: Date.now() - 1e6 + i });
    r.rounds += 5;
    r.rev++;
    localStorage.setItem('word-runner-save', JSON.stringify(S));
  });
  await a.reload();
  await a.synced();
  const ids = async id => (await stored(site, id)).results.map(x => x[0]),
    old = await ids(spare.id);
  assert.ok(old.length && !(await ids(was.id)).some(id => old.includes(id)), 'they share no result any more');
  assert.deepEqual(await lists(), all(was.id), 'the copy is old');
  assert.deepEqual((await stored(site, spare.id)).data, spare, 'it is only left out, and has not been changed');
  /* somebody who chose to be hidden is not shown by their copy either */
  await site.db.run(`update wr.runners set hidden = true where id = '${was.id}'`);
  assert.deepEqual(await lists(), all(), 'the original is hidden');
  await site.db.run(`update wr.runners set hidden = false where id = '${was.id}'`);
  /* a copy that has got further than the original is shown, and so is another runner who shares no race with it */
  const change = more =>
    site.db.run(`update wr.runners set data = data || '${JSON.stringify(more)}' where id = '${spare.id}'`);
  await change({ rounds: was.rounds + 50 });
  assert.deepEqual(await lists(), all(was.id, spare.id), 'the copy has got further');
  await change({ rounds: 1, races: spare.races.map(x => ({ ...x, id: 'x' + x.id })) });
  assert.deepEqual(await lists(), all(was.id, spare.id), 'it is somebody else');
});

test('a code that cannot be opened says why, and changes nothing', async ({ online }) => {
  const site = await online(),
    p = await site.phone(),
    note = words =>
      p.waitForFunction(w => document.querySelector('#hello .loader [role=status]').textContent.includes(w), words);
  await bring(p, 'K7QM-2XPD-9RWT');
  await note('No runner has that code');
  await bring(p, 'hello');
  await note('does not look right');
  await bring(p, hand().code.slice(0, 300));
  await note('Part of the backup is missing');
  site.down = true;
  await bring(p, 'K7QM-2XPD-9RWT');
  await note('Could not reach the online save');
  site.down = false;
  /* somebody who was reset */
  const a = await site.phone({ save: JSON.stringify(hand().save) });
  await a.synced();
  const key = await keyIn(a);
  await site.db.call('wr_remove', { p_id: (await mine(a)).id, p_key: key });
  await bring(p, key);
  await note('was reset');
  assert.equal(await runners(p), 0);
  /* a link that was cut off */
  const q = await site.phone({ hash: '#me=K7QM-2X' });
  await says(q, 'nameMsg', 'That link is not complete');
});

for (const [button, words] of [
  ['Use the backup', /is loaded/],
  ['Keep this device’s copy', /Kept this device’s copy/],
])
  test(`a backup of somebody who is already here: ${button}`, async ({ game }) => {
    const x = midway(),
      r = runnerIn(x.save),
      old = hand();
    /* the backup has a race that this phone does not. This phone has been used since, and has a race and a trophy that the backup does not. */
    r.races.shift();
    r.races.push({ id: 'racelater', c: r.races[0].c, t: 640, at: Date.now() });
    r.train.beach2 = 1;
    const p = await game.open({ save: JSON.stringify(x.save) });
    await p.evaluate(() => WR.go('settings'));
    await p.fill('#moveCard .loader textarea', old.code);
    await p.click('#moveCard .loader .go');
    await p.waitForFunction(() => /already on this device/.test(document.querySelector('#moveCard .loader').innerText));
    const was = await mine(p);
    await p.locator('#moveCard .loader button', { hasText: button }).click();
    await p.waitForFunction(
      w =>
        new RegExp(w).test(
          document.getElementById('homeMsg').textContent + document.querySelector('#moveCard').textContent,
        ),
      words.source,
    );
    const n = await mine(p);
    assert.equal(await runners(p), 1);
    assert.deepEqual(ids(n), together(was, runnerIn(old.save)), 'races from both');
    for (const [k, v] of Object.entries(was.train)) assert.ok(n.train[k] >= Math.min(1, v), `${k} is lost`);
    if (button === 'Use the backup') assert.equal(n.train.horse, 1, 'and the trophies from the backup');
    await p.reload();
    assert.deepEqual(await mine(p), n, 'after closing the game');
  });

test('the game open twice on one phone: neither writes over the other', async ({ online }) => {
  const site = await online(),
    a = await site.phone({ save: JSON.stringify(hand().save) });
  await a.synced();
  /* by its link, because a phone that is given a save here is given it again in each new tab */
  const p = await site.phone({ hash: '#me=' + (await keyIn(a)) });
  await p.waitForFunction(() => WR.S().active);
  await p.synced();
  const was = await mine(p),
    q = await p.context().newPage();
  q.setDefaultTimeout(9000);
  q.on('pageerror', e => p.errors.push('the other tab: ' + e.message));
  q.me = f => q.evaluate(`(${f})(WR.S().runners[WR.S().active])`);
  await q.goto(site.url);
  await q.waitForFunction(() => WR.S().active);
  assert.deepEqual(await mine(q), was);
  await race(p);
  await race(q);
  await round(p);
  await race(q);
  for (const t of [p, q]) {
    await t.waitForFunction(n => WR.S().runners[WR.S().active].races.length === n, was.races.length + 3);
    assert.equal((await mine(t)).rounds, was.rounds + 1);
  }
  assert.equal((await mine(p)).pts, (await mine(q)).pts);
  await p.reload();
  assert.equal((await mine(p)).races.length, was.races.length + 3);
});

for (const [left, leave] of [
  ['the result of a race', race],
  ['the end of a round', round],
  [
    'the middle of a round',
    async p => {
      await p.evaluate(() => WR.go('home'));
      await p.click('#start');
      if (await p.isVisible('#bank')) await p.locator('#bank button', { hasText: 'Start a round' }).first().click();
      await p.click('#pick [data-o="0"]');
      await p.click('#next');
    },
  ],
])
  test(`a phone left at ${left} takes in what was done on another one, and does not undo it`, async ({ online }) => {
    const site = await online(),
      a = await site.phone({ save: JSON.stringify(hand().save) });
    await a.synced();
    const b = await site.phone({ hash: '#me=' + (await keyIn(a)) });
    await b.waitForFunction(() => WR.S().active);
    await b.synced();
    await leave(b);
    await b.synced();
    await a.reload();
    await a.synced();
    if ((await mine(a)).ready) await race(a); // a parkrun that is waiting comes before the next round
    await round(a);
    await a.synced();
    const before = await mine(b),
      now = await mine(a),
      asked = await b.evaluate(() => document.getElementById('ask').textContent);
    assert.ok(now.pts > before.pts && now.rounds > before.rounds);
    await b.evaluate(() => {
      ahead += 60000;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await b.waitForFunction(r => WR.S().runners[WR.S().active].rounds === r, now.rounds);
    assert.equal((await mine(b)).pts, now.pts, 'the points from the other phone');
    if (/middle/.test(left)) {
      assert.ok(await b.isVisible('#quiz'));
      assert.equal(await b.evaluate(() => document.getElementById('ask').textContent), asked);
      assert.deepEqual((await mine(b)).cur, before.cur, 'the round goes on where it was');
      await b.click('#pick [data-o="0"]');
      assert.ok((await mine(b)).pts > now.pts, 'and the next answer still wins points');
    } else await race(b);
    await b.synced();
    const end = (await stored(site, now.id)).data;
    assert.equal(end.rounds, now.rounds);
    assert.ok(end.pts >= now.pts && end.earned >= now.earned, 'the online save lost points');
  });

test('a lost connection: the phone keeps everything, and sends it when it is back', async ({ online }) => {
  const site = await online(),
    x = hand(),
    a = await site.phone({ save: JSON.stringify(x.save) });
  await a.synced();
  const b = await site.phone({ hash: '#me=' + (await keyIn(a)) });
  await b.waitForFunction(() => WR.S().active);
  await b.synced();
  site.down = true;
  await race(a);
  await says(a, 'cloud', 'Saved on this device');
  const now = await mine(a),
    online2 = async () => (await stored(site, now.id)).data.races.length;
  assert.equal(await online2(), now.races.length - 1);
  site.down = false;
  await a.evaluate(() => dispatchEvent(new Event('online')));
  await a.synced();
  assert.equal(await online2(), now.races.length);
  /* the other phone was left open, and is picked up again a minute later */
  assert.equal((await mine(b)).races.length, now.races.length - 1);
  await b.evaluate(() => {
    ahead += 60000;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await b.waitForFunction(n => WR.S().runners[WR.S().active].races.length === n, now.races.length);
  /* and what is done just before the phone goes in a pocket is sent at once */
  await b.evaluate(() => {
    const r = WR.S().runners[WR.S().active];
    r.pts++;
    WR.go('profile');
  });
  await b.click('#proName');
  await b.fill('#proNameIn', 'Pocket');
  await b.press('#proNameIn', 'Enter');
  await b.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await b.waitForTimeout(700); // it would wait longer than this by itself
  assert.equal((await stored(site, now.id)).data.name, 'Pocket');
});

test('results from an old message are added once, can be taken away, and can be brought back', async ({ game }) => {
  const p = await game.open({ save: JSON.stringify(hand().save) }),
    x = midway();
  const friend = { ...copy(runnerIn(x.save)), id: 'rfriend1234', name: 'Friend' };
  await p.evaluate(() => WR.go('board'));
  await p.click('#codeForm >> xpath=.. >> summary');
  const send = async text => {
    await p.fill('#codeIn', text);
    await p.click('#codeForm .go');
    await p.waitForFunction(() => document.getElementById('codeMsg').textContent);
    const said = await p.innerText('#codeMsg');
    await p.evaluate(() => (document.getElementById('codeMsg').textContent = ''));
    return said;
  };
  const code = await p.evaluate(r => WR.makeCode(r), friend),
    n = friend.races.length;
  assert.match(await send(`Look! ${code} Beat that`), new RegExp(`Added Friend: ${n} results`));
  assert.match(await send(code), /Friend is already up to date/);
  friend.races.push({ id: 'racelater', c: friend.races[0].c, t: 640, at: Date.now() });
  assert.match(await send(await p.evaluate(r => WR.makeCode(r), friend)), /Updated Friend: 1 new result/);
  assert.match(await send(code.slice(0, -3)), /damaged or incomplete/);
  assert.match(await send('hello'), /No results found/);
  assert.match(await p.innerText('#best'), /Friend/);
  /* a backup is kept for them as well */
  assert.match(await send(await p.evaluate(r => WR.packSave(r), friend)), /backup is kept here too/);
  /* the whole leaderboard, as the old versions sent it */
  const all = await p.evaluate(r => {
    const s = JSON.stringify([1, [['rthird12345', 'Third', r.races.map(x => [x.id, x.c, x.t, x.at])], 'rubbish']]);
    let h = 2166136261;
    const b = 'p' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    for (const c of b) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return `WRBOARD-${b}.${(h >>> 0).toString(36)}`;
  }, friend);
  assert.match(await send(all), /Updated the leaderboard: 1 added/);
  assert.match(await send(all), /already up to date/);
  /* taken away, and brought back by a message of their own */
  const was = await mine(p);
  await p.locator('#friends button[data-f]', { hasText: 'Friend' }).click();
  await says(p, 'codeMsg', 'Removed Friend');
  assert.doesNotMatch(await p.innerText('#best'), /Friend/);
  assert.match(await send(code), /Added Friend/);
  await p.reload();
  same(was, await mine(p), 'the player');
  assert.equal(
    await p.evaluate(() => Object.values(WR.S().friends).filter(f => /Friend|Third/.test(f.name)).length),
    2,
  );
});

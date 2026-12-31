/* DOES THE OWNER'S PAGE WORK? See admin.html. */
const assert = require('assert/strict');
const { test } = require('../test.js');
const { round, race } = require('../moves.js');
const { hand, midway } = require('./kit.js');

const CODE = 'a-long-random-set-up-code',
  PASS = 'three quiet words';
/* a control room that nobody has a password for yet */
const fresh = site =>
  site.db.look(
    "insert into wr.admin (one, setup_hash, setup_until) values (true, sha256(convert_to($1, 'UTF8')), now() + interval '7 days')",
    [CODE],
  );
/* the first time in, with the set-up link */
const enter = async site => {
  await fresh(site);
  const a = await site.phone({ page: 'admin.html', hash: '#setup=' + CODE, w: 900 });
  await a.fill('#pass', PASS);
  await a.fill('#again', PASS);
  await a.click('#doorGo');
  await a.waitForSelector('#room:not([hidden])');
  return a;
};
const says = (a, id, words) =>
  a.waitForFunction(([id, w]) => document.getElementById(id).textContent.includes(w), [id, words]);
const save = async a => {
  await a.click('#save');
  await says(a, 'barP', 'Saved!');
};
const flick = (a, id) => a.locator(`label[for="${id}"]`).click();
/* somebody opens the game after the owner has changed something */
const player = async (site, x = midway()) => {
  const p = await site.phone({ save: JSON.stringify(x.save) });
  await p.waitForFunction(() => WR.S().active);
  await p.waitForTimeout(600); // the settings come just after the page
  return p;
};
const price = async (p, k) => {
  await p.page('shop', '#tab-goals');
  return p.words(`#shelves [data-k=chal][data-id=${k}]`);
};

test('the owner can sign in, change the message, and players see it', async ({ online }) => {
  const site = await online(),
    a = await enter(site);
  await a.locator('#days [data-k=every]').evaluate(b => b.click());
  assert.deepEqual(
    (await a.$$eval('#chs select', l => l.map(e => e.id))).sort(),
    (await a.evaluate(() => Object.keys(CHALLENGE).map(k => 'off-' + k))).sort(),
    'every challenge can have a price of its own',
  );
  for (const t of await a.locator('#room [role=tab]').all()) {
    await t.click();
    if (await a.isVisible('#noteHead')) break;
  }
  await a.locator('label[for=noteOn]').click();
  await a.fill('#noteHead', 'Quiz night tonight');
  await a.click('#save');
  await a.waitForFunction(() => /Saved!/.test(document.getElementById('barP').textContent));
  const p = await site.phone({ save: JSON.stringify(hand().save) });
  await p.waitForFunction(() => /Quiz night tonight/.test(document.getElementById('ownerNote').innerText));
  assert.deepEqual(
    (await site.db.call('wr_admin_save', { p_token: 'f'.repeat(64), p_ver: 2, p_data: {} }))[1],
    { error: 'out' },
    'nobody else can',
  );
});

test('the door: only the right password opens it, and signing out shuts it', async ({ online }) => {
  const site = await online();
  await fresh(site);
  const a = await site.phone({ page: 'admin.html', hash: '#setup=' + CODE, w: 900 }),
    open = async (pass, again) => {
      await a.fill('#pass', pass);
      if (again !== undefined) await a.fill('#again', again);
      await a.click('#doorGo');
    };
  assert.ok(!(await a.evaluate(() => location.href)).includes(CODE), 'the code does not stay in the address');
  await open('short', 'short');
  await says(a, 'doorMsg', 'at least 10 characters');
  await open(PASS, PASS + '!');
  await says(a, 'doorMsg', 'two passwords are different');
  await flick(a, 'peek');
  assert.equal(await a.getAttribute('#pass', 'type'), 'text');
  await open(PASS, PASS);
  await a.waitForSelector('#room:not([hidden])');
  await a.reload();
  await a.waitForSelector('#room:not([hidden])');
  await a.click('#out');
  await a.waitForSelector('#door:not([hidden])');
  await a.reload();
  assert.ok(await a.isVisible('#door'), 'it is still shut after closing the page');
  await open('three loud words');
  await says(a, 'doorMsg', 'That password is not right');
  assert.ok(await a.isHidden('#room'));
  site.down = true;
  await open(PASS);
  await says(a, 'doorMsg', 'Could not reach');
  site.down = false;
  await open(PASS);
  await a.waitForSelector('#room:not([hidden])');
  /* the link works once */
  const b = await site.phone({ page: 'admin.html', hash: '#setup=' + CODE, w: 900 });
  await b.fill('#pass', 'somebody else entirely');
  await b.fill('#again', 'somebody else entirely');
  await b.click('#doorGo');
  await says(b, 'doorMsg', 'has been used');
  assert.ok(await b.isHidden('#room'));
});

test('a sale for one day has the right prices for players, and ends when it is removed', async ({ online }) => {
  const site = await online(),
    a = await enter(site),
    { cost } = await a.evaluate(() => ({ cost: CHALLENGE.swim.T.cost }));
  /* the days start with every other day, and then today */
  await a.locator('#days button').nth(1).click();
  if (await a.isVisible('#planAdd')) await a.click('#planAdd');
  await a.selectOption('#all', '20');
  await a.selectOption('#off-swim', '50');
  await a.selectOption('#star', 'swim');
  await a.fill('#saleName', 'Seaside sale');
  assert.match(await a.innerText('#see'), /challenge of the day is the New Year’s Swim, at 50% off/);
  await save(a);
  const p = await player(site);
  assert.match(await price(p, 'swim'), new RegExp(`${Math.ceil(cost / 2)} points ${cost} 50% off`));
  assert.match(await price(p, 'steam'), /20% off/);
  await p.page('home');
  assert.match(await p.words('main'), /Challenge of the day/i);
  await p.done();
  /* the same as the others again, and then no plan at all */
  await a.selectOption('#off-swim', '');
  await save(a);
  const q = await player(site);
  assert.match(await price(q, 'swim'), /20% off/);
  await q.done();
  await a.click('#planCut');
  assert.ok(await a.isVisible('#planAdd'));
  await save(a);
  await a.reload();
  await a.waitForSelector('#room:not([hidden])');
  await a.locator('#days button').nth(1).click();
  assert.ok(await a.isVisible('#planAdd'), 'the plan is still gone after opening the page again');
  assert.doesNotMatch(await price(await player(site), 'steam'), /20% off/);
  /* a date further on can be picked, and one that has gone cannot */
  const day = await a.evaluate(() => new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10));
  await a.fill('#pickDay', day);
  await a.click('#planAdd');
  assert.equal(await a.locator(`#days [data-k="${day}"]`).getAttribute('aria-pressed'), 'true');
  await a.fill('#pickDay', '2020-01-01');
  assert.equal(await a.inputValue('#pickDay'), day);
});

test('the owner can take somebody off the leaderboards, and turn parts of them off', async ({ online }) => {
  const site = await online(),
    one = await player(site, hand());
  await one.synced();
  const a = await enter(site),
    id = await one.me(r => r.id);
  await a.click('#t-board');
  assert.match(await a.innerText('#people'), /Old Hand/);
  await flick(a, 'who-' + id);
  await flick(a, 'part-recs');
  await flick(a, 'race');
  assert.ok(await a.isHidden('#raceMore'));
  await save(a);
  const p = await site.phone();
  await p.runner(3);
  await p.evaluate(() => WR.go('board'));
  await p.waitForTimeout(900);
  assert.doesNotMatch(await p.innerText('main'), /Old Hand/, 'other people still see them');
  assert.ok(await p.isHidden('#toRecs'));
  assert.ok(await p.isHidden('#dayCard'));
  /* they can still play, and have lost nothing */
  await one.reload();
  await race(one);
  await one.synced();
  await one.evaluate(() => WR.go('board'));
  assert.deepEqual(one.errors, []);
  /* and can come back */
  await flick(a, 'who-' + id);
  await save(a);
  await p.reload();
  await p.evaluate(() => WR.go('board'));
  await p.waitForFunction(() => /Old Hand/.test(document.getElementById('best').innerText));
});

test('admin abuse changes the rounds for everybody, and only for as long as it is on', async ({ online }) => {
  const site = await online(),
    a = await enter(site);
  await a.click('#t-abuse');
  await flick(a, 'abOn');
  await a.selectOption('#abSize', '10');
  await says(a, 'abErr', 'Nothing is different yet');
  await a.click('#save');
  await says(a, 'barP', 'Admin abuse: Nothing is different yet');
  await a.selectOption('#abSize', '4');
  await flick(a, 'abTwo');
  await a.locator('#abQuick button', { hasText: '1 hour' }).click();
  assert.match(await a.innerText('#abSee'), /4/);
  /* it has to end after it starts */
  const ends = await a.inputValue('#abTo');
  await a.fill('#abTo', await a.inputValue('#abFrom'));
  await says(a, 'abErr', 'end after it starts');
  await a.fill('#abTo', ends);
  await save(a);
  const p = await player(site),
    was = await p.me(r => ({ pts: r.pts, rounds: r.rounds }));
  assert.ok(await p.isVisible('#abuse'));
  await p.evaluate(() => WR.go('home'));
  await p.click('#start');
  if (await p.isVisible('#bank')) await p.locator('#bank button', { hasText: 'Start a round' }).first().click();
  assert.match(await p.innerText('#qn'), /Question 1 of 4/);
  /* a second try wins the points too */
  await p.click('#pick [data-o="1"]');
  assert.equal(await p.me(r => r.pts), was.pts);
  await p.click('#pick [data-o="0"]');
  assert.ok((await p.me(r => r.pts)) > was.pts);
  await p.click('#next');
  await round(p);
  assert.equal(await p.me(r => r.rounds), was.rounds + 1);
  /* an hour later it is over by itself */
  await p.evaluate(() => (ahead += 61 * 60000));
  await p.evaluate(() => WR.go('home'));
  assert.ok(await p.isHidden('#abuse'));
});

test('two control rooms do not write over each other, and a message is only shown until it is closed', async ({
  online,
}) => {
  const site = await online(),
    a = await enter(site),
    b = await site.phone({ page: 'admin.html', w: 900 });
  await b.fill('#pass', PASS);
  await b.click('#doorGo');
  await b.waitForSelector('#room:not([hidden])');
  for (const x of [a, b]) await x.click('#t-ask');
  await flick(a, 'noteOn');
  await a.fill('#noteHead', 'Beach picnic');
  await a.fill('#noteText', 'Bring a towel');
  await save(a);
  await flick(b, 'noteOn');
  await b.fill('#noteHead', 'Something else');
  await b.click('#save');
  await says(b, 'barP', 'changed somewhere else');
  const p = await player(site);
  assert.match(await p.innerText('#ownerNote'), /Beach picnic\s+Bring a towel/);
  await p.click('#ownerNoteNo');
  await p.reload();
  await p.waitForTimeout(600);
  assert.ok(await p.isHidden('#ownerNote'), 'it came back after it was closed');
  /* a new message is shown to everybody again */
  await a.fill('#noteText', 'Bring two towels');
  site.down = true;
  await a.click('#save');
  await says(a, 'barP', 'Could not save just now');
  site.down = false;
  await save(a);
  await p.reload();
  await p.waitForFunction(() => /two towels/.test(document.getElementById('ownerNote').innerText));
  /* the tabs can be used from the keyboard */
  await a.press('#t-ask', 'ArrowRight');
  assert.ok(await a.isVisible('#p-board'));
  await a.press('#t-board', 'ArrowLeft');
  assert.ok(await a.isVisible('#p-ask'));
});

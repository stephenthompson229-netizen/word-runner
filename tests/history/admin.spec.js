/* DOES THE OWNER'S PAGE WORK? See admin.html. */
const assert = require('assert/strict');
const { test } = require('../test.js');
const { hand } = require('./kit.js');

test('the owner can sign in, change the message, and players see it', async ({ online }) => {
  const site = await online(),
    code = 'a-long-random-set-up-code';
  await site.db.look(
    "insert into wr.admin (one, setup_hash, setup_until) values (true, sha256(convert_to($1, 'UTF8')), now() + interval '7 days')",
    [code],
  );
  const a = await site.phone({ page: 'admin.html', hash: '#setup=' + code, w: 900 });
  await a.fill('#pass', 'three quiet words');
  await a.fill('#again', 'three quiet words');
  await a.click('#doorGo');
  await a.waitForSelector('#room:not([hidden])');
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

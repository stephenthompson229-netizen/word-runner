/* What a player does, for all the tests: races, rounds of questions, winning a challenge, and closing the shows that come after. */
const assert = require('assert/strict');
const mine = p => p.me(r => JSON.parse(JSON.stringify(r)));
/* closes award shows, and gives what each one said */
const shows = async p => {
  const l = [];
  while ((await p.isVisible('#finale')) && l.length < 30) {
    l.push(await p.innerText('#finT'));
    await p.click('#finX');
  }
  return l;
};

/* closes shows, and says no to new kit */
const calm = async p => {
  for (let i = 0; i < 40 && (await p.isVisible('#finale')); i++) await p.click('#finX');
  if (await p.isVisible('#wearNo')) {
    await p.waitForTimeout(700);
    await p.click('#wearNo');
  }
};
const race = async p => {
  await p.evaluate(() => {
    WR.S().runners[WR.S().active].ready = true;
    WR.go('plan');
    WR.runRace();
  });
  await p.waitForTimeout(300);
  if (await p.isVisible('#skip')) await p.click('#skip');
  await p.waitForSelector('#result:not([hidden])');
  await p.waitForTimeout(3500);
  await calm(p);
};
/* does something, and closes any show that comes up on the way, such as the one for a training streak */
const closing = async (p, f) => {
  const show = p.locator('#finale');
  await p.addLocatorHandler(show, () => p.locator('#finX').click());
  await f();
  await p.removeLocatorHandler(show);
  await calm(p);
};
/* plays a whole round of questions with the real buttons */
const round = p =>
  closing(p, async () => {
    await p.evaluate(() => WR.go('home'));
    await p.click('#start');
    if (await p.isVisible('#bank')) await p.locator('#bank button', { hasText: 'Start a round' }).first().click();
    for (let i = 0; i < 40 && (await p.isVisible('#quiz')); i++) {
      await p.click('#pick [data-o="0"]');
      await calm(p);
      await p.click('#next');
    }
  });
const win = async (p, f, ...a) => {
  await calm(p);
  await closing(p, async () => {
    await p.evaluate(([f, a]) => WR[f](...a), [f, a]);
    await p.click('#trGo');
    await p.waitForTimeout(400);
  });
};
const tour = async (p, what) => {
  for (const [v, tabs] of [
    ['home'],
    ['shop', '#shop [role=tab]'],
    ['report', '#report [role=tab]'],
    ['board'],
    ['bank'],
    ['plan'],
    ['design'],
  ]) {
    await p.evaluate(v => WR.go(v), v);
    for (const t of tabs ? await p.locator(tabs).all() : []) if (await t.isVisible()) await t.click();
    assert.deepEqual(p.errors, [], `${what}: the ${v} page`);
    assert.doesNotMatch(await p.innerText('main'), /undefined|NaN|\[object/, `${what}: the ${v} page`);
  }
};

/* opens the page of every challenge in the list under Shop, Challenges, and goes back again. Gives the ones that have a button like this. */
const challengesWith = async (p, button) => {
  await p.page('shop', '#tab-goals');
  const have = [];
  for (const k of await p.$$eval('#shelves [data-k=chal]', l => l.map(b => b.dataset.id))) {
    await p.click(`#shelves [data-k=chal][data-id=${k}]`);
    assert.equal(await p.locator('#ch-' + k).count(), 1, `the page of ${k}`);
    if (await p.locator('#shelves ' + button(k)).count()) have.push(k);
    await p.locator('#shelves [data-k=chalBack]').first().click();
  }
  return have;
};
/* a photo, made in the page and chosen as a file from the phone */
const choosePhoto = async (p, colour) => {
  const url = await p.evaluate(c => {
    const v = document.createElement('canvas');
    v.width = 300;
    v.height = 500;
    const x = v.getContext('2d');
    x.fillStyle = c;
    x.fillRect(0, 0, 300, 500);
    return v.toDataURL('image/png');
  }, colour);
  await p.setInputFiles('#faceFile', {
    name: 'me.png',
    mimeType: 'image/png',
    buffer: Buffer.from(url.split(',')[1], 'base64'),
  });
};
/* gives the runner a name, on the Profile page, and waits until that is saved online */
const saveAs = async (p, name) => {
  await p.evaluate(() => WR.go('profile'));
  await p.click('#proName');
  await p.fill('#proNameIn', name);
  await p.press('#proNameIn', 'Enter');
  await p.synced();
};

module.exports = {
  choosePhoto,
  challengesWith,
  saveAs,
  mine,
  shows,
  calm,
  closing,
  race,
  round,
  win,
  tour,
};

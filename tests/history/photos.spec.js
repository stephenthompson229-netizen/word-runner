/* ARE PHOTOS SHOWN TO THE RIGHT PEOPLE? A photo goes online only when its owner says so, and comes off again when they change their mind. The players are a family, so this matters more than most things. */
const assert = require('assert/strict');
const { test } = require('../test.js');
const { choosePhoto, mine } = require('../moves.js');
const { hand, midway } = require('./kit.js');

const says = (p, words) =>
  p.waitForFunction(w => document.getElementById('faceMsg').textContent.includes(w), words, { timeout: 9000 });
const online = async site => (await site.db.look('select count(*)::int as n from wr.photos'))[0].n;
/* how many photos another player can see on the leaderboard */
const seen = async p => {
  await p.reload();
  await p.evaluate(() => WR.go('board'));
  await p.waitForFunction(() => /Old Hand/.test(document.getElementById('best').innerText));
  await p.waitForTimeout(700); // the photos come after the names
  return p.locator('#best img.face').count();
};

test('a photo is seen by everybody only while its owner wants that', async ({ online: open }) => {
  const site = await open(),
    a = await site.phone({ save: JSON.stringify(hand().save) }),
    b = await site.phone();
  await a.synced();
  await b.runner(3, { races: [], train: {} });
  /* kept private from the start */
  await a.evaluate(() => WR.go('profile'));
  await a.locator('label[for=faceShare]').click();
  assert.match(await a.innerText('#faceNote'), /stays on this device only/);
  await choosePhoto(a, '#c03020');
  await a.waitForSelector('#faceEdit:not([hidden])');
  assert.equal(await a.innerText('#faceUse'), 'Use this photo');
  await a.click('#faceUse');
  await says(a, 'saved on this device only');
  await a.waitForTimeout(500);
  assert.equal(await online(site), 0, 'a private photo went online');
  assert.equal(await seen(b), 0);
  /* shown to everybody */
  await a.locator('label[for=faceShare]').click();
  await says(a, 'Everybody who plays can now see your photo');
  assert.equal(await online(site), 1);
  assert.equal(await seen(b), 1);
  /* and private again */
  await a.locator('label[for=faceShare]').click();
  await says(a, 'Your photo is private again');
  assert.equal(await online(site), 0, 'the photo is still online');
  assert.equal(await seen(b), 0, 'another phone still shows a photo that was taken away');
  assert.ok(await a.isVisible('#facePic img'), 'the owner still has it');
  /* taking it off this phone takes it off the website too */
  await a.locator('label[for=faceShare]').click();
  await says(a, 'Everybody who plays');
  await a.click('#faceOff');
  await says(a, 'removed from this device and from the website');
  assert.equal(await online(site), 0);
  await a.reload();
  await a.evaluate(() => WR.go('profile'));
  assert.equal(await a.locator('#facePic img').count(), 0);
});

test('a photo chosen without a connection is shown when it is back, and cannot be left online by mistake', async ({
  online: open,
}) => {
  const site = await open(),
    a = await site.phone({ save: JSON.stringify(midway().save) });
  await a.synced();
  await a.evaluate(() => WR.go('profile'));
  site.down = true;
  await choosePhoto(a, '#2030c0');
  await a.waitForSelector('#faceEdit:not([hidden])');
  await a.click('#faceUse');
  await says(a, 'No connection just now');
  site.down = false;
  await a.evaluate(() => dispatchEvent(new Event('online')));
  await says(a, 'Everybody who plays can now see your photo');
  assert.equal(await online(site), 1);
  /* it does not say that a photo is gone when it is not */
  site.down = true;
  await a.click('#faceOff');
  await says(a, 'could not be taken off the website');
  assert.ok(await a.isVisible('#facePic img'));
  await a.locator('label[for=faceShare]').click();
  await says(a, 'could not be saved just now');
  site.down = false;
  await a.click('#faceOff');
  await says(a, 'from the website');
  assert.equal(await online(site), 0);
});

test('a photo can be moved with a finger, and zoomed with two', async ({ game }) => {
  const p = await game.open();
  await p.runner(12);
  await p.evaluate(() => WR.go('profile'));
  /* half red and half blue, so that it is easy to see where the circle is */
  const url = await p.evaluate(() => {
    const v = document.createElement('canvas');
    v.width = 400;
    v.height = 400;
    const x = v.getContext('2d');
    x.fillStyle = '#ff0000';
    x.fillRect(0, 0, 200, 400);
    x.fillStyle = '#0000ff';
    x.fillRect(200, 0, 200, 400);
    return v.toDataURL('image/png');
  });
  await p.setInputFiles('#faceFile', {
    name: 'me.png',
    mimeType: 'image/png',
    buffer: Buffer.from(url.split(',')[1], 'base64'),
  });
  await p.waitForSelector('#faceEdit:not([hidden])');
  const finger = (id, kind, x, y) =>
    p.evaluate(
      ([id, kind, x, y]) => {
        const cv = document.getElementById('faceCv'),
          b = cv.getBoundingClientRect();
        cv.setPointerCapture = () => {}; // it only takes real fingers
        cv.dispatchEvent(
          new PointerEvent(kind, { pointerId: id, clientX: b.left + b.width * x, clientY: b.top + b.height * y }),
        );
      },
      [id, 'pointer' + kind, x, y],
    );
  const middle = () =>
    p.evaluate(() => [...document.getElementById('faceCv').getContext('2d').getImageData(170, 160, 1, 1).data]);
  const zoom = () => p.evaluate(() => +document.getElementById('faceZoom').value);
  assert.equal((await middle())[2], 255, 'just right of the middle is blue');
  await finger(1, 'down', 0.4, 0.5);
  await finger(2, 'down', 0.6, 0.5);
  await finger(2, 'move', 0.8, 0.5);
  assert.ok((await zoom()) > 1.5, 'two fingers moving apart zoom in');
  await finger(2, 'up', 0.8, 0.5);
  await finger(1, 'move', 0.7, 0.5);
  assert.equal((await middle())[0], 255, 'the photo follows the finger to the right, so there is red in the middle');
  await finger(1, 'up', 0.7, 0.5);
  await finger(1, 'move', 0.1, 0.5);
  assert.equal((await middle())[0], 255, 'and stays there after the finger is lifted');
  await p.click('#faceUse');
  assert.ok(await p.isVisible('#facePic img'));
  const face = await p.evaluate(async () => {
    const i = document.querySelector('#facePic img');
    return [i.naturalWidth, i.naturalHeight, i.src.slice(0, 15)];
  });
  assert.deepEqual(face, [320, 320, 'data:image/jpeg'], 'a small new picture, without what the phone hides in a photo');
});

test('the reminder to add a photo comes every second visit, and goes away when asked', async ({ online: open }) => {
  const site = await open(),
    p = await site.phone({ hash: '' });
  await p.runner(5);
  await p.evaluate(() => {
    const r = WR.S().runners[WR.S().active];
    localStorage.setItem('word-runner-save', JSON.stringify({ ...WR.S(), runners: { [r.id]: r } }));
  });
  const asks = async () => {
    await p.reload();
    await p.waitForFunction(() => WR.S().active);
    await p.waitForTimeout(700);
    return p.isVisible('#photoAsk');
  };
  const got = [await asks(), await asks(), await asks(), await asks()];
  assert.equal(got.filter(Boolean).length, 2, `every second time: ${got}`);
  if (!(await p.isVisible('#photoAsk'))) await asks();
  await p.click('#photoAskNo');
  assert.ok(await p.isHidden('#photoAsk'));
  await p.evaluate(() => WR.go('home'));
  assert.ok(await p.isHidden('#photoAsk'), 'it does not come straight back');
  /* coming back after a while away is a visit too */
  const visit = () =>
    p.evaluate(() => {
      const hide = v => {
        Object.defineProperty(document, 'hidden', { value: v, configurable: true });
        document.dispatchEvent(new Event('visibilitychange'));
      };
      hide(true);
      ahead += 11 * 60000;
      hide(false);
    });
  await visit();
  assert.ok(await p.isHidden('#photoAsk'));
  await visit();
  assert.ok(await p.isVisible('#photoAsk'));
  await p.click('#photoAskGo');
  assert.ok(await p.isVisible('#faceCard'));
  assert.equal((await mine(p)).photoPts, undefined, 'nothing is won until there is a photo');
});

/* Makes tests/saves.json: the saves of made-up players, made by really playing old versions of the game, which are fetched from the git history.
   A save from an old version is what a returning player has on their phone, so the game has to open every one of them for ever. ADD to the file, and never make the old ones again: that would hide a fault.
     node tests/make-saves.js                 adds the version that is live now, if it is not there yet
     node tests/make-saves.js 7f48ec3 a6d61f8    adds these */
const fs = require('fs'),
  path = require('path'),
  { start, fileOf, liveRef, git } = require('./lib.js'),
  FILE = path.join(__dirname, 'saves.json');
const versionOf = ref => +((String(fileOf('index.html', ref)).match(/game\.js\?v=(\d+)/) || [])[1] || 1);
/* runs the jobs a few at a time */
const pool = async (jobs, n) => {
  const out = [];
  let at = 0;
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (at < jobs.length) {
        const i = at++;
        out[i] = await jobs[i]();
      }
    }),
  );
  return out;
};
/* plays one version: a new player, or an old hand who has done nearly everything there was to do */
const play = async (game, ref, hand) => {
  const site = await game.site({ ref }),
    p = await game.open({ site }),
    did = [];
  const shut = async () => {
    for (let i = 0; i < 30 && (await p.isVisible('#finale')); i++) await p.click('#finX');
    await p.waitForTimeout(700);
    if ((await p.locator('#wearNo').count()) && (await p.isVisible('#wearNo'))) await p.click('#wearNo');
  };
  await p.fill('#name', hand ? 'Old Hand' : 'New One');
  await p.press('#name', 'Enter');
  await p.waitForFunction(() => WR.S().active);
  if (hand)
    await p.evaluate(() => {
      const S = WR.S(),
        r = S.runners[S.active],
        T = Date.now();
      r.pts = 9000;
      r.earned = 9000;
      Object.assign(r.train, { long: 14, lt: 14, vo2: 14 });
      r.races = [
        [1100, 5],
        [980, 4],
        [830, 3],
        [657, 2],
      ].map(([t, d], i) => ({ id: 'race' + i, c: COURSES[i].id, t, at: T - d * 864e5 }));
    });
  /* a round of questions, with some wrong, and some trouble with others */
  await p.evaluate(() => WR.go('home'));
  await p.click('#start');
  if (await p.isHidden('#quiz')) {
    await p.locator('#bank button', { hasText: 'Start a round' }).first().click();
  }
  for (let i = 0; i < 40 && (await p.isVisible('#quiz')); i++) {
    await p.evaluate(i => {
      WR.answer(i % 4 === 1 ? 2 : 0);
      if (i % 4 === 1) WR.answer(i % 8 === 1 ? 3 : 0);
    }, i);
    if (await p.isVisible('#finale')) await shut();
    await p.click('#next');
  }
  await shut();
  did.push('round');
  if (hand) {
    await p.evaluate(() => WR.go('shop'));
    for (const k of ['vest', 'short', 'glass', 'hat', 'design', 'shoe', 'colour', 'fuel']) {
      for (const tab of await p.locator('[role=tab]').all()) {
        const b = p.locator(`#shelves [data-k=${k}]:not([disabled])`);
        if (await b.count()) {
          await b.last().click();
          did.push(k);
          break;
        }
        if (await tab.isVisible()) await tab.click();
      }
    }
    /* every challenge there was. Versions before 56 had no list of them, so theirs is written out here. */
    const all = await p.evaluate(() =>
      typeof CHALLENGE === 'undefined'
        ? ['camp', 'two', 'ultra', 'horse', 'tube', 'steam', 'mile', 'oly', 'cross']
        : Object.keys(CHALLENGE).filter(k => CHALLENGE[k].prize),
    );
    for (const k of all) {
      if (
        !(await p.evaluate(k => {
          const r = WR.S().runners[WR.S().active];
          r.pts = Math.max(r.pts, 3000);
          /* older versions had a function for each challenge */
          const one = WR['open' + k[0].toUpperCase() + k.slice(1)];
          if (WR.openChallenge) WR.openChallenge(k, false);
          else if (one) one(false);
          return !!WR.session();
        }, k))
      )
        continue;
      if (!(await p.isVisible('#trGo'))) continue;
      await p.click('#trGo');
      await p.waitForTimeout(300);
      await shut();
      did.push(k);
    }
    if (await p.evaluate(() => !!WR.openMaster)) {
      await p.evaluate(() => Object.assign(WR.S().runners[WR.S().active].train, { long: 20.4, lt: 20, vo2: 20 }));
      for (const k of ['camp', 'cross', ...(all.includes('swim') ? ['swim'] : [])]) {
        /* the swim at master level opens later than the other two */
        if (k === 'swim')
          await p.evaluate(() => Object.assign(WR.S().runners[WR.S().active].train, { long: 24, lt: 24, vo2: 24 }));
        await p.evaluate(k => WR.openMaster(k), k);
        if (!(await p.isVisible('#trGo'))) continue;
        await p.click('#trGo');
        await p.waitForTimeout(300);
        await shut();
        did.push('master ' + k);
      }
    }
  }
  if (hand)
    await p.evaluate(() => {
      const r = WR.S().runners[WR.S().active];
      r.train.lt -= 0.35; // part of a block, as after a session that was not perfect
      /* a challenge that is won at once, as here, has no time or score. A real player has one for each. */
      if (typeof CHALLENGE !== 'undefined')
        for (const C of Object.values(CHALLENGE))
          for (const [k, [, lo, hi]] of Object.entries(C.scores || {}))
            if (r[k] === undefined) r[k] = Math.min(hi, lo + 3300);
    });
  await p.evaluate(() => {
    const r = WR.S().runners[WR.S().active];
    r.ready = true;
    WR.go('plan');
    WR.runRace();
  });
  await p.waitForTimeout(300);
  if (await p.isVisible('#skip')) await p.click('#skip');
  await p.waitForSelector('#result:not([hidden])');
  await p.waitForTimeout(3500);
  await shut();
  did.push('race');
  const got = await p.evaluate(async () => {
    const S = WR.S(),
      r = S.runners[S.active];
    return {
      save: localStorage.getItem('word-runner-save'),
      code: await WR.packSave(r),
      fit: Math.round(WR.fitness(r) * 10) / 10,
    };
  });
  if (p.errors.length) console.log('  page errors', p.errors[0]);
  await p.done();
  return {
    v: versionOf(ref),
    ref,
    who: hand ? 'old hand' : 'new',
    did,
    ...got,
    save: { ...JSON.parse(got.save), friends: {} },
  };
}; /* friends are real people's results, which the game adds by itself */
/* how fast the game says they are today */
const fitNow = async (game, x, ref) => {
  const p = await game.open({ site: await game.site({ ref }), save: JSON.stringify(x.save) });
  const f = await p.evaluate(() => Math.round(WR.fitness(WR.S().runners[WR.S().active]) * 10) / 10);
  await p.done();
  return f;
};
(async () => {
  const live = liveRef(),
    had = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE)) : [],
    want = (process.argv.length > 2 ? process.argv.slice(2) : [live])
      .map(r => git('rev-parse', r).toString().trim())
      .filter(r => !had.some(x => x.ref === r));
  if (!want.length) return console.log('Nothing new to add.');
  const game = await start();
  try {
    const got = await pool(
      want.flatMap(ref =>
        [false, true].map(hand => async () => {
          try {
            const x = await play(game, ref, hand);
            x.best = await fitNow(game, x, live);
            console.log(`v${x.v} ${x.who}: 5k ${x.fit}, today ${x.best}. ${x.did.join(', ')}`);
            return x;
          } catch (e) {
            console.log(
              `v${versionOf(ref)} ${hand ? 'old hand' : 'new'} FAILED: ${String(e.message).split('\n').slice(0, 6).join(' / ')}`,
            );
            process.exitCode = 1;
          }
        }),
      ),
      4,
    );
    const all = [...had, ...got.filter(Boolean)].sort((a, b) => a.v - b.v || (a.who > b.who ? 1 : -1));
    fs.writeFileSync(FILE, '[\n' + all.map(x => JSON.stringify(x)).join(',\n') + '\n]\n');
  } finally {
    await game.stop();
  }
})();

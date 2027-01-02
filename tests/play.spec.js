/* DOES IT PLAY? Each check opens the game in a browser and uses it as a player would. A check fails by throwing. */
const assert = require('assert/strict');
const { test } = require('./test.js');
const { challengesWith, shows } = require('./moves.js');
const ALL = ['camp', 'two', 'ultra', 'horse', 'tube', 'steam', 'swim', 'bus', 'mile', 'oly', 'cross'];
const kit = p => p.me(r => [r.vest, r.short, r.sock, r.hat, r.glass].map(x => x || '').join());

const answer = async (p, id) => {
  await p.waitForTimeout(700);
  await p.click(id);
};
const race = async p => {
  await p.evaluate(() => {
    WR.S().runners[WR.S().active].ready = true;
    WR.go('plan');
    WR.runRace();
  });
  await p.waitForTimeout(400);
  if (await p.isVisible('#skip')) await p.click('#skip');
  await p.waitForSelector('#result:not([hidden])');
  await p.waitForTimeout(3500);
  if (!(await p.isVisible('#finale')) && (await p.isVisible('#again'))) await p.click('#again');
  return shows(p);
};
const training = async p => {
  await p.page('report', '#rtab-training');
  return p.words('#proSys');
};

test('master levels stay locked until there is enough training', async ({ game }) => {
  const p = await game.open(),
    open = async (n, more) => {
      await p.runner(n, more);
      return (await challengesWith(p, () => '[data-k=master]:not([disabled])')).sort().join();
    };
  assert.equal(await open(14), '');
  assert.equal(await open(17.9), '');
  assert.equal(await open(18), 'beach,camp,cross,ultra');
  assert.equal(await open(20), 'beach,camp,cross,horse,mile,two,ultra');
  assert.equal((await open(22)).split(',').length, 12);
  assert.ok(!(await open(24, { train: { camp: 0 } })).includes('camp'), 'the first level has to be finished first');
  await p.runner(18);
  await p.evaluate(() => WR.openMaster('oly'));
  assert.equal(await p.evaluate(() => !!WR.session()), false, 'a locked level cannot be opened');
});

for (const k of ALL) {
  test(`winning ${k} on the master level: pays once, keeps the trophy, and asks about the outfit`, async ({ game }) => {
    const p = await game.open();
    await p.runner(22);
    const was = await kit(p),
      before = await p.me(r => [r.pts, WR.fitness(r)]),
      rules = () =>
        p.evaluate(() => JSON.stringify([CAMP, TWO, ULTRA, HORSE, TUBE, STEAM, SWIM, BUS, MILE, OLY, CROSS, BEACH])),
      normal = await rules();
    await p.evaluate(k => WR.openMaster(k), k);
    await p.click('#trGo');
    await p.waitForSelector('#finale:not([hidden])');
    await shows(p);
    assert.ok(await p.isVisible('#wearAsk'));
    assert.equal(await kit(p), was, 'nothing goes on by itself');
    await answer(p, '#wearNo');
    assert.equal(await kit(p), was);
    const [pts, fit, won, owed] = await p.evaluate(k => {
      const r = WR.S().runners[WR.S().active];
      return [r.pts, WR.fitness(r), r.train[k + '2'], (r.owed2 || {})[k]];
    }, k);
    assert.equal(before[0] - pts, 300);
    assert.ok(fit < before[1], 'the runner is faster');
    assert.equal(won, 1);
    assert.ok(!owed);
    await p.click('#trOut');
    assert.equal(await rules(), normal, 'the first level has its own rules back');
  });
}

for (const k of ALL) {
  test(`winning ${k} for the first time asks about the outfit`, async ({ game }) => {
    const p = await game.open();
    await p.runner(18, {
      train: { [k]: 0 },
      ...(k === 'horse'
        ? { horseTop: undefined }
        : k === 'oly'
          ? { olyTop: undefined }
          : k === 'cross'
            ? { crossTop: undefined }
            : {}),
    });
    const was = await kit(p);
    await p.evaluate(k => WR.openChallenge(k, false), k);
    await p.click('#trGo');
    await p.waitForSelector('#finale:not([hidden])');
    await shows(p);
    assert.ok(await p.isVisible('#wearAsk'));
    assert.equal(await p.me(`r => r.train.${k}`), 1, 'the trophy is won');
    assert.equal(await kit(p), was);
    await answer(p, '#wearYes');
    assert.notEqual(await kit(p), was, 'saying yes puts it on');
  });
}

test('the beach master level needs 75 metres', async ({ game }) => {
  const p = await game.open();
  await p.runner(18);
  for (const [cm, won] of [
    [7499, false],
    [7500, true],
  ]) {
    await p.evaluate(cm => {
      WR.openMaster('beach');
      WR.masterEnd(WR.session(), false, cm);
    }, cm);
    await shows(p);
    if (await p.isVisible('#wearAsk')) await answer(p, '#wearNo');
    assert.equal(await p.me(r => !!r.train.beach2), won);
  }
});

test('an award that is new to the game gets its show once, for somebody already that fast', async ({ game }) => {
  const p = await game.open();
  await p.runner(18, { vest: 'red' });
  const first = await race(p);
  assert.equal(first.length, 2);
  assert.ok(first.every(x => x.includes('10:57')));
  assert.ok(await p.isVisible('#wearAsk'));
  assert.equal(await p.me(r => r.vest), 'red');
  await answer(p, '#wearNo');
  assert.equal(await p.me(r => r.vest), 'red');
  await p.reload();
  assert.equal((await race(p)).length, 0);
});

test('a first 5k gives its awards, and asks once', async ({ game }) => {
  const p = await game.open();
  await p.runner(14, { races: [], old: undefined });
  assert.ok((await race(p)).length >= 6);
  assert.ok(await p.isVisible('#wearAsk'));
});

test('progress survives a reload, and a bad save is refused', async ({ game }) => {
  const p = await game.open();
  await p.runner([24, 23.5, 22], { train: { camp2: 1, camp2s: 82 }, owed2: { oly: 1 } });
  await p.evaluate(() => {
    const r = WR.S().runners[WR.S().active];
    r.races.push({ id: 'race2', c: COURSES[1].id, t: 580, at: Date.now() - 5e5 });
    WR.openMaster('two');
  });
  await p.click('#trGo');
  const read = () => p.me(r => JSON.stringify([r.races, r.train, r.owed2])),
    was = await read();
  await p.reload();
  assert.equal(await read(), was);
  const tidy = f =>
    p.evaluate(
      `(() => { const r = JSON.parse(JSON.stringify(WR.S().runners[WR.S().active])); (${f})(r); try { return WR.tidySave(r).races.length; } catch { return 'refused'; } })()`,
    );
  assert.equal(await tidy(() => {}), 2, 'a race under 10 minutes is kept');
  assert.equal(
    await tidy(r => {
      r.train.camp2 = 5;
    }),
    'refused',
  );
  assert.equal(
    await tidy(r => {
      r.train.vo2 = 25;
    }),
    'refused',
  );
});

test('the training tab shows the road to 24 blocks, and why a kind has stopped', async ({ game }) => {
  const p = await game.open();
  await p.runner([18, 18, 17.6]);
  let t = await training(p);
  assert.match(t, /18 of 24 blocks/);
  assert.match(t, /Blocks 19 to 24 open when you have 18 of VO2 max \(17\.6 so far\)/);
  await p.runner(18);
  t = await training(p);
  assert.doesNotMatch(t, /open when you have/);
  await p.page('shop', '#tab-train');
  assert.equal(
    await p.evaluate(() => [...document.querySelectorAll('#shelves [data-k=train]')].filter(b => !b.disabled).length),
    3,
  );
});

test('every whole block makes a runner faster, and the coach never says 0 seconds', async ({ game }) => {
  const p = await game.open();
  for (const b of [
    [18, 18, 17.95],
    [18, 17.95, 17.95],
    [24, 24, 23.8],
    [18, 18, 18],
    [14, 14, 13.9],
    [0, 0, 0],
  ])
    for (const old of [
      [0, 0],
      [39.9, 42],
    ]) {
      await p.runner(b, { old });
      assert.doesNotMatch(await training(p), /about -?0 |about -|\b1 seconds/, b.join());
    }
  assert.equal(
    await p.evaluate(() => {
      let bad = 0;
      const r = WR.S().runners[WR.S().active];
      for (let n = 14; n <= 23; n++)
        for (const old of [0, 20, 39.9])
          for (const k of ['long', 'lt', 'vo2']) {
            r.old = [old, 42];
            Object.assign(r.train, { long: n, lt: n, vo2: n });
            if (!(WR.fitness(r) > WR.fitness(r, { ...r.train, [k]: n + 1 }))) bad++;
          }
      return bad;
    }),
    0,
  );
  await p.runner([18, 18, 17.95]);
  await p.evaluate(() => WR.openTrack(false, 'vo2'));
  await p.click('#trGo');
  await p.waitForSelector('#trEnd:not([hidden])');
  assert.ok((await p.me(r => r.train.vo2)) > 18.5, 'the rest of a session counts in the next stage');
});

test('the fastest possible 5k is still one the game will keep', async ({ game }) => {
  const p = await game.open();
  await p.runner(24, { train: Object.fromEntries([...ALL, 'beach'].map(k => [k + '2', 1])) });
  const best = await p.evaluate(
      () =>
        WR.fitness(WR.S().runners[WR.S().active]) -
        SHOES[SHOES.length - 1].saves -
        2 * KIT_SAVES -
        FUEL.reduce((s, f) => s + (f.kind === 'pacer' ? 0 : Math.max(0, f.saves)), 0) -
        Math.max(...FUEL.filter(f => f.kind === 'pacer').map(f => f.saves)) -
        RHYTHM.gain -
        LUCK -
        5 /* one pacer, and the best of luck */,
    ),
    limit = await p.evaluate(() => TIMES.fast);
  assert.ok(best > limit, `${Math.round(best)} seconds is not over ${limit}`);
});

test('the challenges are a short list, and each one opens on a page of its own', async ({ game }, info) => {
  const p = await game.open();
  await p.runner([20, 18, 14], {
    pts: 400,
    train: { steam: 0, oly: 0, mile: 0 },
    olyTop: undefined,
    mileTop: undefined,
  });
  await p.page('shop', '#tab-goals');
  const tall = await p.evaluate(() => document.getElementById('shelves').offsetHeight);
  /* in Safari's engine, the letters that GitHub's computers have are bigger */
  const most = info.project.name.startsWith('safari') ? 2000 : 1800;
  assert.ok(tall < most, `the list is ${tall} tall, and it should not need much scrolling`);
  const row = await p.words('#shelves [data-id=steam]');
  assert.match(
    row,
    /^Beat the Steam Train \d+ seconds faster over 5k The brass engine whistle \d+ points ?How hard it is: Hard$/,
  );
  assert.match(await p.words('#shelves [data-id=oly]'), /Locked\. \d+ points/);
  assert.match(await p.words('#shelves [data-id=camp]'), /Complete ?5 tries left/);
  assert.doesNotMatch(await p.words('#shelves'), /What makes it harder|What you need/);

  /* the easiest are first, and the ones that are still locked come after all that can be played */
  const order = await p.evaluate(() =>
    [...document.querySelectorAll('#shelves [data-k=chal]')].map(b => [
      b.classList.contains('locked') ? 1 : 0,
      b.querySelectorAll('.rating .on').length,
      RATINGS.indexOf(b.querySelector('.rating b').textContent) + 1,
      CHALLENGE[b.dataset.id].rating[0],
    ]),
  );
  assert.equal(order.length, await p.evaluate(() => Object.keys(CHALLENGE).length));
  for (const [i, [locked, dots, word, rating]] of order.entries()) {
    assert.deepEqual([dots, word], [rating, rating], 'the dots and the word agree');
    if (i) assert.ok(locked * 10 + rating >= order[i - 1][0] * 10 + order[i - 1][3], `number ${i + 1} is in its place`);
  }

  /* everything about it is on its page, and the button can be seen without scrolling */
  await p.locator('#shelves [data-id=steam]').scrollIntoViewIfNeeded();
  await p.click('#shelves [data-id=steam]');
  const all = await p.words('#shelves');
  for (const x of [
    /One of the hardest/,
    /How to do it/,
    /VO2 max/,
    /How hard it is/,
    /What you need to start/,
    /Master level/,
  ])
    assert.match(all, x);
  assert.equal(await p.locator('#shelves [data-k=chal]').count(), 0, 'the list has gone');
  const box = await p.locator('#shelves [data-k=steam]').boundingBox();
  assert.ok(box.y > 0 && box.y + box.height <= 800, 'the start button is on the screen');

  /* back to the same place in the list */
  await p.locator('#shelves [data-k=chalBack]').first().click();
  assert.equal(await p.evaluate(() => document.activeElement.dataset.id), 'steam');

  /* a locked one says what to do, and cannot be started */
  await p.click('#shelves [data-id=oly]');
  assert.match(await p.words('#shelves'), /What you need to unlock it/);
  assert.ok(await p.isDisabled('#shelves [data-k=oly]'));
  await p.click('#tab-goals');
  assert.ok(await p.isVisible('#shelves [data-id=mile]'), 'the tab goes back to the list');

  /* after a challenge, its page is open. Anywhere else, and the list is back. */
  await p.click('#shelves [data-id=steam]');
  await p.click('#shelves [data-k=steam]');
  await p.click('#trBack');
  assert.ok(await p.isVisible('#ch-steam'));
  await p.runner(22, { pts: 900 });
  await p.page('shop', '#tab-goals');
  await p.click('#shelves [data-id=camp]');
  await p.click('#shelves [data-k=master]');
  await p.click('#trBack');
  assert.ok(await p.isVisible('#ch-camp'), 'and the same after the master level');
  await p.page('home');
  await p.page('shop');
  assert.ok(await p.isVisible('#shelves [data-id=mile]'));
});

test('on the Run page, what can be played now comes before what opens later', async ({ game }) => {
  const p = await game.open({ at: '2026-12-31T09:00:00Z' });
  await p.runner(18, { train: { horse: 0, steam: 0, tube: 0 }, horseTop: undefined });
  await p.page('home');
  const seen = await p.evaluate(() =>
    ['new-horse', 'promo', 'soon']
      .map(id => document.getElementById(id))
      .filter(x => x.checkVisibility())
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
      .map(x => x.id),
  );
  assert.deepEqual(seen, ['new-horse', 'promo', 'soon']);
  /* and the way to the list goes straight there */
  await p.click('#promoAll');
  assert.ok((await p.locator('#shopTabs').boundingBox()).y < 200);
  assert.ok(await p.isVisible('#shelves [data-id=horse]'));
  /* there is a button for it even when the challenge of the day has been put away */
  await p.page('home');
  await p.click('#promoNo');
  assert.ok(!(await p.isVisible('#promo')));
  await p.click('#homeGoals');
  assert.ok(await p.isVisible('#shelves [data-id=horse]'));
});

test('the medal tables have a place for everything', async ({ game }) => {
  const p = await game.open();
  await p.runner(18, { beachTop: 4000, train: { mile2: 1 } });
  const t = await p.words('#medals');
  assert.match(t, /Beach 2 of 4/);
  assert.match(t, /1 of 12 won/);
  assert.match(t, /Kenya To win/);
  assert.match(t, /Steam Locked/);
  await p.page('board');
  await p.locator('#best button').first().click();
  await p.waitForSelector('#personMedals .medals');
  assert.match(await p.words('#personMedals'), /Master level/);
});

test('the leaderboards show the time of day with the date', async ({ game }) => {
  const p = await game.open();
  await p.runner(18);
  await p.evaluate(() => {
    WR.S().runners[WR.S().active].races[0].at = new Date(2027, 10, 30, 0, 5).getTime();
    WR.go('board');
  });
  assert.match(await p.words('#latest'), /30 Nov 12:05am/);
  assert.match(await p.words('#best'), /30 Nov, 12:05am/);
});

for (const w of [320, 390, 1100]) {
  test(`no page is wider than a screen of ${w}`, async ({ game }) => {
    const p = await game.open({ w });
    await p.runner([18, 17, 16], { train: { camp2: 1 } });
    for (const [v, tab] of [
      ['home'],
      ['shop', '#tab-train'],
      ['shop', '#tab-goals'],
      ['shop', '#tab-prizes'],
      ['report', '#rtab-training'],
      ['report', '#rtab-awards'],
      ['board'],
    ]) {
      await p.page(v, tab);
      assert.equal(await p.wide(), false, `${v} ${tab || ''}`);
    }
  });
}

test('the rules of the New Year’s Swim', async ({ game }) => {
  const p = await game.open();
  const got = await p.evaluate(() => {
    /* one thing in the water in front of a swimmer in still water, and what happened */
    const meet = (kind, act) => {
      const e = WR.makeSwim(() => 0.5);
      e.cols.length = 0;
      for (const q of e.flows) q.fill(0);
      e.near = [{ kind, id: 1, lane: 1, to: 1, row: 1, x: 90, len: 40, v: 0 }];
      for (let i = 0; i < 90; i++) {
        if (i === 10) act(e);
        e.step(1 / 60);
      }
      return { hit: e.count[kind], far: Math.round(e.me.d), breath: e.breath };
    };
    const nothing = () => {};
    const out = { free: meet('none', nothing).far };
    for (const k of ['net', 'boat', 'surf', 'kite', 'foil', 'pearl'])
      out[k] = { stay: meet(k, nothing), dive: meet(k, e => e.dive()), move: meet(k, e => e.move(1)) };
    /* the wind moves a swimmer one lane, unless they are under the water */
    const blow = under => {
      const e = WR.makeSwim(() => 0.5);
      e.gust = { way: 1, t: -0.1 };
      if (under) e.dive();
      e.step(0.2);
      return e.line;
    };
    out.wind = [blow(false), blow(true)];
    /* breath runs out */
    const e = WR.makeSwim();
    const dives = [];
    for (let i = 0; i < 4; i++) {
      dives.push(e.dive());
      e.under = 0;
    }
    out.dives = dives.join();
    /* the pub shuts on time, and getting there a moment before is enough */
    const end = (d, t) => {
      const e = WR.makeSwim();
      e.me.d = d;
      e.t = t;
      e.near = [];
      e.step(0.5);
      return e.end;
    };
    const long = SWIM.metres * SWIM.metre;
    out.ends = [end(long - 1, SWIM.shut - 0.4), end(long - 500, SWIM.shut - 0.4), end(long - 500, 5)];
    /* somebody who never presses anything never gets there in time */
    out.idle = Array.from({ length: 40 }, () => {
      const e = WR.makeSwim();
      for (let i = 0; i < 30 * 120 && !e.end; i++) e.step(1 / 30);
      return e.end;
    }).filter(x => x !== 'shut').length;
    return out;
  });
  for (const k of ['net', 'boat', 'surf', 'kite', 'foil']) {
    assert.equal(got[k].stay.hit, 1, `${k} stops a swimmer`);
    assert.ok(got[k].stay.far < got.free, `${k} costs time`);
    assert.equal(got[k].move.hit, 0, `there is a way round a ${k}`);
    assert.equal(got[k].dive.hit, ['net', 'boat'].includes(k) ? 1 : 0, `diving at a ${k}`);
  }
  assert.ok(got.pearl.stay.far > got.free, 'a pearl is worth having');
  assert.deepEqual(got.wind, [2, 1]);
  assert.equal(got.dives, 'dive,dive,empty,empty');
  assert.deepEqual(got.ends, ['done', 'shut', '']);
  assert.equal(got.idle, 0);
});

test('the rules of Catch the School Bus', async ({ game }) => {
  const p = await game.open();
  const got = await p.evaluate(() => {
    /* does every job at home, and waits until the next one. bag: how many things to get wrong in the bag. */
    const ready = (e, bag = 0) => {
      const wait = () => e.step(0.05);
      let foot = 0,
        bad = bag;
      for (let i = 0; i < 3000 && e.job().kind !== 'run' && !e.end; i++) {
        const q = e.job();
        if (e.lock > 0 || q.kind === 'door') wait();
        else if (q.kind === 'teeth') {
          e.step(0.25);
          e.press((foot = 2 - foot));
        } else if (q.kind === 'list') {
          e.step(1);
          e.press(1);
        } else if (q.taps) e.press((foot = 2 - foot));
        else if (q.kind === 'route') e.press(0);
        else e.press(q.what === 'bag' && bad-- > 0 ? (q.right + 1) % 3 : q.right);
      }
      return e;
    };
    const out = { level: {} };
    /* one try at each job, right and wrong */
    for (const level of ['', 'bus']) {
      WR.setLevel(level);
      const e = WR.makeBus();
      const jobs = e.jobs
        .filter(q => q.kind !== 'mess')
        .map(q => q.what || q.kind)
        .join(' ');
      const choices = e.jobs.filter(q => q.of && q.kind === 'pick');
      out.level[level] = {
        jobs,
        three: choices.every(q => q.of.length === 3 && new Set(q.of).size === 3),
        bag: e.jobs.filter(q => q.what === 'bag').map(q => q.of.filter(k => e.today.includes(k)).length),
      };
      const all = ready(WR.makeBus());
      const some = ready(WR.makeBus(), 2);
      out.level[level].forgot = [all.forgot.length, some.forgot.length];
      WR.setLevel('');
    }
    /* brushing too fast makes a mess, and the same side twice does nothing */
    const e = WR.makeBus();
    e.n = e.jobs.findIndex(q => q.kind === 'teeth'); // some mornings start with a mess
    e.step(1);
    out.brush = [e.press(0), e.press(0), e.press(2), e.press(0)];
    e.step(BUS.teeth.froth + 0.1);
    out.brush.push(e.press(0));
    /* the wrong clothes cost time, and cannot be chosen again */
    const d = WR.makeBus();
    d.n = d.jobs.findIndex(q => q.what === 'dress');
    const no = (d.job().right + 1) % 3;
    out.dress = [d.press(no), d.press(d.job().right)];
    d.step(BUS.wrong + 0.1);
    out.dress.push(d.press(no), d.press(d.job().right));
    /* one thing on the way, and what each button does about it */
    const meet = (kind, press) => {
      const e = ready(WR.makeBus());
      e.way = [{ kind, x: 300, len: 50, id: 0 }];
      let did = '';
      const from = e.t;
      for (let i = 0; i < 900 && e.me.d < 600; i++) {
        if (!did && press >= 0 && e.me.d > 300 - 50) did = e.press(press);
        e.step(1 / 60);
      }
      return { hits: e.count.hits, secs: e.t - from, clean: e.count.clean };
    };
    out.way = {};
    for (const k of ['puddle', 'bin', 'dog', 'branch', 'ladder', 'road'])
      out.way[k] = [-1, 0, 1, 2].map(press => meet(k, press));
    /* the bus goes on time, and getting there a moment before is enough */
    const end = (d, t) => {
      const e = ready(WR.makeBus());
      e.way = [];
      e.me.d = d;
      e.t = t;
      e.step(0.5);
      return e.end;
    };
    const { long } = BUS.run;
    out.ends = [end(long - 1, BUS.leave - 0.4), end(long - 900, BUS.leave - 0.4), end(long - 900, 5)];
    /* somebody who never presses anything misses it */
    const idle = WR.makeBus();
    idle.step(200);
    out.idle = [idle.end, idle.job().kind];
    /* the clock on the screen: the bus goes at half past eight, at both levels */
    out.minutes = (BUS.leave * BUS.clock) / 60;
    out.same = !('clock' in WR.MASTER_RULES.bus[1]);
    return out;
  });
  const { '': one, bus: two } = got.level;
  assert.equal(one.jobs, 'teeth dress dress dress list bag bag bag bag coat feet door route run');
  assert.equal(two.jobs, 'teeth dress dress dress list bag bag bag bag bag coat box feet door route run');
  for (const q of [one, two]) {
    assert.ok(q.three, 'there are three different things to choose from');
    assert.ok(
      q.bag.every(n => n === 1),
      'only one of the three is on the list',
    );
    assert.deepEqual(q.forgot, [0, 2]);
  }
  assert.deepEqual(got.brush, ['brush', '', 'froth', '', 'brush']);
  assert.deepEqual(got.dress, ['wrong', '', '', 'right']);
  for (const [k, [none, ...tries]] of Object.entries(got.way)) {
    const right = { branch: 2, ladder: 2, road: 1 }[k] || 0;
    assert.equal(none.hits, 1, `a ${k} stops somebody who does nothing`);
    tries.forEach((t, i) => assert.equal(t.hits, i === right ? 0 : 1, `button ${i} at a ${k}`));
    assert.ok(tries[right].secs < none.secs - 0.3, `${k}: the right button saves time`);
    assert.equal(tries[right].clean, 1);
  }
  assert.deepEqual(got.ends, ['done', 'gone', '']);
  assert.equal(got.idle[0], 'gone');
  assert.ok(['teeth', 'mess'].includes(got.idle[1]));
  assert.ok(Math.abs(got.minutes - 20) < 0.01);
  assert.ok(got.same, 'the clock is the same at both levels');
});

test('in the School Bus, the street, the weather and the last sprint work as they should', async ({ game }) => {
  const p = await game.open();
  const got = await p.evaluate(() => {
    const out = { ways: [] };
    /* at the start of the last job, with a street of our own */
    const outside = (way = [], d = 0, t = 20) => {
      const e = WR.makeBus();
      e.n = e.jobs.length - 1;
      e.way = way;
      e.me.d = d;
      e.t = t;
      return e;
    };
    const goOn = (e, secs, tap) => {
      let foot = 0;
      for (let i = 0; i < secs * 60 && !e.end; i++) {
        if (tap && i % 10 === 0) e.press((foot = tap === 'both' ? 2 - foot : 0));
        e.step(1 / 60);
      }
      return e;
    };
    for (let n = 0; n < 60; n++) {
      const e = WR.makeBus();
      const kinds = e.way.map(o => o.kind);
      out.ways.push({
        sky: e.sky,
        kinds,
        roads: kinds.filter(k => k === 'road').length,
        twice: kinds.some((k, i) => i && k === kinds[i - 1]),
        last: Math.max(...e.way.map(o => o.x + o.len)),
        gaps: e.way.slice(1).map((o, i) => o.x - e.way[i].x - e.way[i].len),
        first: e.way[1].x - e.way[0].x - e.way[0].len,
      });
    }
    out.long = BUS.run.long - BUS.run.sprint;
    /* ice: touch nothing and slide. Pressing anything is a fall. */
    const ice = press => {
      const e = outside([{ kind: 'ice', x: 300, len: 170, id: 0 }]);
      let did = '';
      for (let i = 0; i < 400 && e.me.d < 600; i++) {
        if (!did && press >= 0 && e.me.d > 350) did = e.press(press);
        e.step(1 / 60);
      }
      return [did, e.count.hits, e.count.clean];
    };
    out.ice = [-1, 0, 2].map(ice);
    /* the sprint: two feet are faster than one, and one is hardly better than none */
    const from = BUS.run.long - BUS.run.sprint;
    const time = tap => goOn(outside([], from), 20, tap).t;
    out.sprint = ['both', 'one', ''].map(time);
    out.bus = goOn(outside([], from), 3).bus;
    /* a friend holds the doors for somebody who is nearly there, and not for anybody else */
    const late = far => {
      const e = goOn(outside([], BUS.run.long - far, BUS.leave - 0.1), 5);
      return [e.end, e.held, e.clock()];
    };
    out.late = [late(100), late(BUS.hold.far - 30), late(BUS.hold.far + 60)];
    /* something forgotten: running back is quicker with both feet */
    const back = tap => {
      const e = outside();
      e.n = e.jobs.findIndex(q => q.kind === 'door');
      e.forgot = e.today.slice(0, 2);
      e.back = 2 * BUS.forgot.far;
      let foot = 0;
      let fetched = 0;
      for (let i = 0; i < 2400 && e.job().kind === 'door'; i++) {
        if (tap && i % 10 === 0) e.press((foot = 2 - foot));
        e.step(1 / 60);
        fetched += e.news.splice(0).filter(q => q === 'fetched').length;
      }
      return [e.t - 20, fetched, e.back];
    };
    out.back = [back(true), back(false)];
    /* a quick right answer gives a faster start, and a slow one does not. Nobody is told about the bag. */
    const answer = (what, secs, bad) => {
      const e = WR.makeBus();
      e.n = e.jobs.findIndex(q => q.what === what);
      e.step(secs);
      const { right } = e.job();
      if (bad) {
        e.press((right + 1) % 3);
        e.step(BUS.wrong + 0.1);
      }
      e.press(right);
      return [e.zip, e.count.quick, e.news.includes('quick')];
    };
    out.quick = [answer('dress', 0.3), answer('dress', 2), answer('dress', 0.3, true), answer('bag', 0.3)];
    return out;
  });
  const pairs = w => w.gaps.filter(g => g < 240).length;
  for (const w of got.ways) {
    assert.equal(w.roads, 2);
    assert.ok(!w.twice, 'nothing comes twice in a row');
    assert.ok(w.last < got.long, 'the sprint is clear');
    assert.ok(w.first > 300, 'it starts gently');
    assert.ok(Math.min(...w.gaps) >= 190, 'there is always time to land');
    assert.ok(pairs(w) >= 1, 'some things come in quick pairs');
    assert.equal(w.kinds.includes('ice'), w.sky === 'cold');
  }
  assert.equal(new Set(got.ways.map(w => w.sky)).size, 3);
  assert.ok(got.ways.reduce((n, w) => n + pairs(w), 0) > 2 * got.ways.length, 'most mornings have a few pairs');
  assert.deepEqual(got.ice, [
    ['', 0, 1],
    ['slip', 1, 0],
    ['slip', 1, 0],
  ]);
  const [both, one, none] = got.sprint;
  assert.ok(both < one - 0.8 && one <= none, `${got.sprint}`);
  assert.equal(got.bus, 1);
  assert.deepEqual(got.late[0], ['done', true, 1200]);
  assert.equal(got.late[1][1], true);
  assert.deepEqual(got.late[2], ['gone', false, 1200]);
  const [quickly, slowly] = got.back;
  assert.ok(quickly[0] < slowly[0] - 5, 'both feet are quicker');
  for (const [, fetched, left] of got.back) assert.deepEqual([fetched, left], [2, 0]);
  assert.deepEqual(got.quick, [
    [1, 1, true],
    [0, 0, false],
    [0, 0, false],
    [0, 0, false],
  ]);
});

test('in the School Bus, something different goes wrong each morning, and there are two ways to go', async ({
  game,
}) => {
  const p = await game.open();
  const got = await p.evaluate(() => {
    const out = { mornings: {}, broken: [] };
    const go = (e, secs) => e.step(secs);
    for (let n = 0; n < 400; n++) {
      const e = WR.makeBus();
      const all = e.jobs.filter(q => q.kind === 'mess');
      const i = e.jobs.indexOf(all[0]);
      const q = e.jobs[i + 1];
      if (all.length !== 1 || all[0].id !== e.mess) out.broken.push(e.mess);
      (out.mornings[e.mess] ||= new Set()).add(q.what || q.kind);
      if (n > 80) continue;
      /* it can be put right, with the other foot each time or with the right answer */
      e.n = i;
      if (all[0].taps) {
        e.press(0);
        e.press(0); // the same side again does nothing
        for (let k = 1; k < all[0].taps; k++) {
          if (e.job() !== all[0] || all[0].done !== k) out.broken.push(`${e.mess} ${k}`);
          e.press(k % 2 ? 2 : 0);
        }
      } else e.press(all[0].right);
      go(e, 0.3);
      if (e.n !== i + 1) out.broken.push(`${e.mess} is not finished`);
    }
    out.mornings = Object.fromEntries(Object.entries(out.mornings).map(([k, v]) => [k, [...v].join()]));
    /* the park */
    const choose = i => {
      const e = WR.makeBus();
      e.n = e.jobs.findIndex(q => q.kind === 'route');
      e.press(1); // the middle button does nothing
      if (e.turned !== -1) out.broken.push('the middle button chose a way');
      e.press(i);
      go(e, 0.3);
      return e;
    };
    out.ways = [0, 2].map(i =>
      Array.from({ length: 60 }, () => {
        const e = choose(i);
        const k = e.way.map(o => o.kind);
        return {
          park: e.park,
          d: e.me.d,
          roads: k.filter(x => x === 'road').length,
          gulls: k.filter(x => x === 'gull').length,
          mud: k.includes('mud'),
          first: e.way[0].x - e.me.d,
          last: Math.max(...e.way.map(o => o.x + o.len)),
          near: Math.min(...e.way.slice(1).map((o, n) => o.x - e.way[n].x - e.way[n].len)),
        };
      }),
    );
    out.clear = BUS.run.long - BUS.run.sprint;
    /* breakfast: eaten when both seagulls have gone by, and lost if one of them gets it */
    const meal = duck => {
      const e = choose(0);
      e.way = [300, 800].map((x, id) => ({ kind: 'gull', x, len: 50, id }));
      for (let i = 0; i < 600 && e.me.d < 1200; i++) {
        const o = e.way.find(x => !x.by);
        if (duck && o && o.x - e.me.d < 50) e.press(2);
        e.step(1 / 60);
      }
      return [e.count.ate, e.zip, e.snack, e.dirt];
    };
    out.meals = [meal(true), meal(false)];
    out.snack = BUS.snack;
    /* the stars */
    const stars = (forgot, dirt) => {
      const e = choose(0);
      e.way = dirt ? [{ kind: 'puddle', x: BUS.run.long - 900, len: 62, id: 0 }] : [];
      e.forgot = forgot ? ['kit'] : [];
      e.me.d = BUS.run.long - 1000;
      const before = e.stars();
      go(e, 12);
      return [before, e.end, e.stars()];
    };
    out.stars = [stars(0, 0), stars(1, 0), stars(0, 1), stars(1, 1)];
    /* the driver waits for somebody who has missed it a few times. The time on the clock is never later than that. */
    const late = wait => {
      const e = choose(0);
      e.way = [];
      e.wait = wait;
      e.t = BUS.leave - 0.1;
      e.me.d = BUS.run.long - 1000;
      go(e, 8);
      return [e.end, e.clock()];
    };
    out.late = [late(0), late(12)];
    return out;
  });
  assert.deepEqual(got.broken, []);
  assert.deepEqual(got.mornings, {
    ...got.mornings,
    loo: 'teeth',
    cat: 'dress',
    sock: 'list',
    tie: 'list',
    toast: 'list',
    zip: 'coat',
    bags: 'coat',
    dog: 'feet',
  });
  assert.equal(Object.keys(got.mornings).length, 8);
  const [street, park] = got.ways;
  for (const w of street) assert.deepEqual([w.park, w.d < 50, w.roads, w.mud], [false, true, 2, false]);
  for (const w of park) assert.ok(w.park && w.d >= 300 && w.roads === 1 && w.mud, 'shorter and muddier');
  for (const w of [...street, ...park]) {
    assert.equal(w.gulls, 2);
    assert.ok(w.first > 300 && w.last < got.clear && w.near >= 190, JSON.stringify(w));
  }
  assert.deepEqual(got.meals, [
    [1, got.snack, '', 0],
    [0, 0, '', 0],
  ]);
  assert.deepEqual(got.stars, [
    [0, 'done', 3],
    [0, 'done', 2],
    [0, 'done', 2],
    [0, 'done', 1],
  ]);
  assert.deepEqual(got.late, [
    ['gone', 1200],
    ['done', 1200],
  ]);
});

test('at the harder level of the School Bus, your little brother comes too, and nobody leaves him behind', async ({
  game,
}) => {
  const p = await game.open();
  const got = await p.evaluate(() => {
    const out = { broken: [], kinds: new Set(), two: 0, all: 0 };
    out.alone = WR.makeBus().bro;
    WR.setLevel('bus');
    /* where he stops */
    for (let n = 0; n < 300; n++) {
      const e = WR.makeBus();
      if (n % 2) {
        e.n = e.jobs.findIndex(q => q.kind === 'route');
        e.press(2);
      }
      const { finds } = e.bro;
      out.all++;
      if (finds.length === 2) out.two++;
      if (!finds.length) out.broken.push('he never stops');
      if (finds.length === 2 && (finds[0].kind === finds[1].kind || finds[1].x - finds[0].x < BUS.bro.apart))
        out.broken.push('the two are too alike, or too close');
      for (const f of finds) {
        out.kinds.add(f.kind);
        if (e.way.some(o => f.x > o.x && f.x < o.x + o.len)) out.broken.push('he stops on top of something');
        if (e.way.some(o => o.kind === 'road' && o.x > f.x && o.x - f.x < BUS.bro.far + BUS.look.far))
          out.broken.push('he stops just before a road');
        if (f.x > BUS.run.long - BUS.run.sprint - BUS.bro.far) out.broken.push('he stops in the sprint');
      }
    }
    out.kinds = [...out.kinds].sort();
    const outside = (finds, way = []) => {
      const e = WR.makeBus();
      e.n = e.jobs.length - 1;
      e.way = way;
      e.bro.finds = finds.map(x => ({ x, kind: 'snail' }));
      return e;
    };
    const go = (e, secs, each) => {
      for (let i = 0; i < secs * 60 && !e.end; i++) {
        each?.(e);
        e.step(1 / 60);
      }
      return e;
    };
    /* called at once, called late, and never called */
    const call = wait => {
      let at = 0;
      const e = outside([400]);
      go(e, 8, e => {
        if (e.bro.stop && !at) at = e.t;
        if (at && e.bro.stop && e.t - at >= wait) e.press(1);
      });
      return { d: e.me.d, gap: e.me.d - e.bro.d, ...e.bro.count, got: e.bro.got.length, news: e.news.join() };
    };
    out.calls = [0.3, 3, 99].map(call);
    /* the middle button still stops at a road, and nobody crosses until he has your hand */
    const e = outside([], [{ kind: 'road', x: 600, len: 150, id: 0 }]);
    let hands = 999;
    go(e, 8, e => {
      if (!e.count.looked && e.me.d > 450) e.press(1);
      if (e.me.wait > 0 && e.me.wait < BUS.look.secs) hands = Math.min(hands, e.me.d - e.bro.d);
    });
    out.road = [e.count.looked, e.count.hits, hands < BUS.bro.back + 10, e.me.d > 800];
    /* nobody stops in the air */
    const j = outside([200], [{ kind: 'puddle', x: 430, len: 62, id: 0 }]);
    go(j, 8, e => e.me.d > 395 && !e.me.air && e.me.d < 410 && e.press(0));
    out.jump = [j.count.hits, j.me.d > 490];
    out.far = BUS.bro.far;
    WR.setLevel('');
    return out;
  });
  assert.equal(got.alone, null, 'he stays at home at the first level');
  assert.deepEqual(got.broken, []);
  assert.deepEqual(got.kinds, ['pigeon', 'snail', 'stick', 'worm']);
  assert.ok(got.two / got.all > 0.95, `${got.two} of ${got.all}`);
  const [soon, late, never] = got.calls;
  assert.deepEqual([soon.quick, soon.waits, soon.got], [1, 0, 1]);
  assert.ok(soon.gap < 70, 'he catches up');
  assert.deepEqual([late.quick, late.waits, late.got], [0, 1, 1]);
  assert.ok(late.d < soon.d - 200, 'calling late costs time');
  assert.deepEqual([never.quick, never.waits, never.got], [0, 1, 0]);
  assert.ok(never.d < 400 + got.far + 60, 'you cannot go on without him');
  assert.match(never.news, /alone/);
  assert.deepEqual(got.road, [1, 0, true, true]);
  assert.deepEqual(got.jump, [0, true]);
});

test('in the steam train race, walls are leapt by letting go, and smooth landings and full steam are worth having', async ({
  game,
}) => {
  const p = await game.open();
  const got = await p.evaluate(() => {
    const out = {};
    /* running up to a wall, and letting go this many seconds before it. Nothing means never holding. */
    const wall = (before, full = 0) => {
      const e = WR.makeSteam(() => 0.5);
      const w = e.walls[0];
      e.d = w.d - 200;
      e.y = e.ground(e.d);
      e.s = 200;
      e.full = full;
      for (let i = 0; i < 300 && !w.done; i++) {
        e.hold = before !== null && w.d - e.d > e.vx * before;
        e.step(1 / 60);
      }
      const now = e.speed();
      return { leaps: e.count.leaps, hit: e.count.walls, now };
    };
    out.good = wall(0.25);
    out.held = wall(-1);
    out.never = wall(null);
    /* the same landing, after none and after three smooth ones in a row */
    const land = (run, angle, full = 0) => {
      const e = WR.makeSteam(() => 0.5);
      const top = e.hills.findIndex(([d, y]) => y > 40 && d > 3000);
      e.d = (e.hills[top][0] + e.hills[top + 1][0]) / 2;
      const m = e.slope(e.d);
      Object.assign(e, { run, full, air: true, airT: 1, y: e.ground(e.d) + 0.5 });
      const a = Math.atan(m) - (angle * Math.PI) / 180;
      e.vx = 300 * Math.cos(a);
      e.vy = 300 * Math.sin(a);
      for (let i = 0; i < 30 && e.air; i++) e.step(1 / 120);
      return [e.news[0], e.s];
    };
    out.first = land(0, 10);
    out.fourth = land(3, 10);
    out.thud = land(0, 60);
    out.steamThud = land(0, 60, 3);
    /* filling the boiler is a push */
    const e = WR.makeSteam(() => 0.5);
    e.step(0.5);
    const was = e.speed();
    Object.assign(e, { full: 5, kick: STEAM.steam.kick });
    e.step(0.6);
    out.push = e.speed() - was;
    /* every win makes the next train a little faster, up to a limit */
    out.home = [0, 1, 5, 50].map(n => WR.makeSteam(Math.random, n).home);
    return out;
  });
  assert.deepEqual([got.good.leaps, got.good.hit], [1, 0]);
  assert.deepEqual([got.held.hit, got.never.hit], [1, 1], 'holding on, or doing nothing, is no way over a wall');
  assert.ok(got.good.now > got.held.now + 30, JSON.stringify(got));
  assert.deepEqual([got.first[0], got.fourth[0], got.thud[0]], ['smooth', 'smooth', 'thud']);
  assert.ok(got.fourth[1] > got.first[1] + 20, 'smooth landings in a row are worth more');
  assert.ok(got.steamThud[1] > got.thud[1], 'nothing slows down full steam');
  assert.ok(got.push > 100, `full steam is a push: ${got.push}`);
  const [a, b, c, d] = got.home;
  assert.ok(a > b && b > c && c === d, got.home.join());
});

test('in the steam train race, the driver answers back, the carriages pull, and the gates shut for the train', async ({
  game,
}) => {
  const p = await game.open();
  const got = await p.evaluate(() => {
    const out = {};
    /* a race where the train is this many miles in front of the runner */
    const racing = (gap, d = 3000) => {
      const e = WR.makeSteam(() => 0.5);
      Object.assign(e, { t: 20, d, y: e.ground(d), s: 200 });
      e.train = () => e.d / STEAM.mile + gap;
      return e;
    };
    const speedAfter = gap => {
      const e = racing(gap);
      e.step(0.5);
      return [e.pull, e.speed(), e.smoke > 0.5];
    };
    out.far = speedAfter(1);
    out.beside = speedAfter(0.2);
    out.behindEngine = speedAfter(0.05);
    /* going past makes the driver hurry, but only so many times */
    const e = racing(0.2);
    out.hurry = [];
    for (let i = 0; i < STEAM.driver[2] + 1; i++) {
      let gap = -0.1;
      e.train = () => e.d / STEAM.mile + gap;
      const was = e.tt;
      e.step(1);
      out.hurry.push(e.tt - was > 1.1);
      gap = 0.2;
      e.step(1.5);
    }
    out.news = e.news.filter(n => n === 'pass' || n === 'behind').length;
    /* the gates: shut when the train is near, and open when it is far off or has gone */
    const gate = (gap, leap) => {
      const g = racing(gap);
      const w = g.walls.find(x => x.gate);
      g.d = w.d - 200;
      g.y = g.ground(g.d);
      g.train = () => w.d / STEAM.mile + gap;
      const t = g.t;
      for (let i = 0; i < 400 && g.d < w.d + 20; i++) {
        g.hold = leap && w.d - g.d > g.vx * 0.25;
        g.step(1 / 60);
      }
      return [g.count.gates, g.count.leaps, g.t - t];
    };
    out.gates = [gate(0, false), gate(0, true), gate(-3, false), gate(1, false)];
    return out;
  });
  assert.deepEqual([got.far[0], got.beside[0], got.behindEngine[0]], [false, true, false]);
  assert.ok(got.beside[1] > got.far[1] + 10, 'the carriages pull the runner along');
  assert.deepEqual([got.far[2], got.beside[2], got.behindEngine[2]], [false, false, true], 'smoke');
  assert.deepEqual(got.hurry, [true, true, true, true, false]);
  assert.equal(got.news, 10);
  const [stood, leapt, early, late] = got.gates;
  assert.deepEqual([stood[0], leapt[0], leapt[1], early[0], late[0]], [1, 0, 1, 0, 0]);
  assert.ok(stood[2] > leapt[2] + 1, 'a runner who does not leap has to wait');
});

test('in the steam train race, the train is never far away, and a faster runner still does better', async ({
  game,
}) => {
  const p = await game.open();
  const got = await p.evaluate(() => {
    /* a runner who goes at the same speed all the way, and how much of the race is close to the train, or a long way in front */
    const race = speed => {
      const e = WR.makeSteam(() => 0.5);
      let near = 0;
      let far = 0;
      let all = 0;
      let calls = 0;
      while (e.d < STEAM.miles * STEAM.mile - 800 && e.tt < e.home) {
        Object.assign(e, { s: speed, air: false, wait: 0, walls: [] });
        e.y = e.ground(e.d);
        e.step(1 / 60);
        const lead = e.d / STEAM.mile - e.train();
        calls += e.news.splice(0).filter(n => n === 'chase').length;
        if (e.t < 4) continue;
        all++;
        if (Math.abs(lead) < 0.5) near++;
        if (lead > 0.8) far++;
      }
      return { near: near / all, far: far / all, calls, left: e.home - e.tt };
    };
    return [380, 440, 500].map(race);
  });
  const words = JSON.stringify(got);
  for (const r of got) assert.ok(r.near > 0.6 && r.far < 0.1, words);
  assert.ok(got[2].calls > 0, 'the driver says so');
  assert.ok(got[2].left > got[0].left, `being faster is still better: ${words}`);
});

test('in the steam train race, bogs and sheep can be leapt, the wind helps or hinders, and tapping wins the sprint', async ({
  game,
}) => {
  const p = await game.open();
  const got = await p.evaluate(() => {
    const out = {};
    const meet = (kind, leap) => {
      const e = WR.makeSteam(() => 0.5);
      const w = e.walls.find(x => x.kind === kind);
      e.d = w.d - 150;
      e.y = e.ground(e.d);
      e.s = 260;
      for (let i = 0; i < 300 && !w.done; i++) {
        e.hold = leap && w.d - e.d > e.vx * 0.25;
        e.step(1 / 60);
      }
      return [e.count.leaps, e.count.bogs + e.count.sheep];
    };
    for (const k of ['bog', 'sheep']) out[k] = [meet(k, true), meet(k, false)];
    /* in the air with the wind behind, against, and none */
    const fly = n => {
      const e = WR.makeSteam(() => 0.5);
      Object.assign(e, { d: 9 * STEAM.mile, back: true, air: true, y: 400, vx: 300, vy: 0 });
      e.wind = () => n;
      e.step(0.4);
      return e.vx;
    };
    out.wind = [1, 0, -1].map(fly);
    /* a golden whistle fills more of the boiler */
    const g = WR.makeSteam(() => 0.5);
    const gold = g.whistles.find(x => x.gold);
    Object.assign(g, { d: gold.d - 2, y: gold.y - 50, air: true, vx: 300, vy: 0 });
    g.step(1 / 60);
    out.gold = [g.count.gold, g.steam];
    /* the platform: not touching the button, holding it down, and tapping it */
    const sprint = how => {
      const e = WR.makeSteam(() => 0.5);
      Object.assign(e, { back: true, t: 40, tt: 40, d: STEAM.miles * STEAM.mile - STEAM.sprint[0] + 1, s: 250 });
      let n = 0;
      while (!e.end && n++ < 900) {
        e.hold = how === 'hold' || (how === 'tap' && n % 10 < 5);
        e.step(1 / 60);
      }
      return e.t;
    };
    out.sprint = ['none', 'hold', 'tap'].map(sprint);
    /* there is always room between the things in the way, and the last stretch is clear */
    out.room = Array.from({ length: 200 }, () => {
      const e = WR.makeSteam();
      const at = e.walls.map(x => x.at || x.d);
      return [Math.min(...at.slice(1).map((d, i) => d - at[i])), STEAM.miles * STEAM.mile - at.at(-1)];
    });
    return out;
  });
  assert.deepEqual(got.bog, [
    [1, 0],
    [0, 1],
  ]);
  assert.deepEqual(got.sheep, [
    [1, 0],
    [0, 1],
  ]);
  assert.ok(got.wind[0] > got.wind[1] + 10 && got.wind[1] > got.wind[2] + 10, got.wind.join());
  assert.equal(got.gold[0], 1);
  assert.ok(got.gold[1] > 0.3, `${got.gold[1]}`);
  const [none, hold, tap] = got.sprint;
  assert.ok(tap < none - 0.3 && tap < hold - 0.25, got.sprint.join());
  assert.ok(Math.min(...got.room.map(x => x[0])) > 120, `${Math.min(...got.room.map(x => x[0]))}`);
  assert.ok(Math.min(...got.room.map(x => x[1])) > 700);
});

test('in the School Bus, a label says jump or duck until somebody has the idea', async ({ game }) => {
  const p = await game.open({ live: true });
  await p.runner(24);
  await p.evaluate(() => {
    window.words = new Set();
    const write = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (text, ...a) {
      window.words.add(text);
      return write.call(this, text, ...a);
    };
    WR.openChallenge('bus', true);
  });
  await p.click('#trGo');
  await p.waitForFunction(() => WR.session()?.peek?.().state === 'run');
  /* what is written in the picture when one thing is a little way ahead. past: how many of them somebody has got past. */
  const seen = (kind, past) =>
    p.evaluate(
      async ([kind, past]) => {
        const { e } = WR.session();
        e.step = () => {};
        e.n = e.jobs.length - 1;
        e.me.d = 2000;
        e.way = [
          ...Array.from({ length: past }, (_, id) => ({ kind, x: 500 + id * 300, len: 44, id, by: 'past' })),
          { kind, x: 2200, len: 44, id: 9 },
        ];
        const frame = () => new Promise(requestAnimationFrame);
        await frame();
        await frame();
        window.words.clear();
        await frame();
        await frame();
        return [...window.words].filter(x => /^(JUMP|DUCK)/.test(x));
      },
      [kind, past],
    );
  assert.deepEqual(await seen('puddle', 0), ['JUMP ↑']);
  assert.deepEqual(await seen('branch', 0), ['DUCK ↓']);
  assert.deepEqual(await seen('branch', 1), ['DUCK ↓']);
  assert.deepEqual(await seen('branch', 2), [], 'they know it by now');
  assert.deepEqual(await seen('ice', 0), [], 'there is nothing to press on ice');
  assert.deepEqual(p.errors, []);
});

test('in the School Bus, the pictures can be tapped as well as the buttons', async ({ game }) => {
  const p = await game.open({ live: true });
  await p.runner(22);
  await p.evaluate(() => WR.openChallenge('bus', true));
  await p.click('#trGo');
  await p.waitForFunction(() => WR.session().peek().state === 'run');
  const right = await p.evaluate(() => {
    const { e } = WR.session();
    e.n = e.jobs.findIndex(q => q.what === 'dress');
    window.from = e.n;
    return e.job().right;
  });
  await p.waitForFunction(() => document.querySelector('#buB b').textContent && !WR.session().peek().lock);
  const words = await p.$$eval('#buPad .foot b', l => l.map(b => b.textContent));
  assert.equal(words[right], 'School blazer');
  const { x, y, width, height } = await p.locator('#trCv').boundingBox();
  await p.mouse.click(x + width * (0.17 + right * 0.33), y + height * 0.35);
  await p.waitForFunction(() => WR.session().peek().n > window.from);
  await p.click('#trStop');
});

test('the New Year’s Swim is in time with its song', async ({ game }) => {
  const p = await game.open();
  const got = await p.evaluate(() => {
    const out = { winds: [], wings: [], bar: SWIM.bar, shut: SWIM.shut, songs: WR.songs };
    for (let n = 0; n < 12; n++) {
      const e = WR.makeSwim();
      for (let was = 1; !e.end;) {
        e.step(1 / 60);
        const now = e.gust ? e.gust.t : -1;
        if (was < 0 && now >= 0) out.winds.push(e.t);
        was = e.gust ? now : 1;
        if (e.news.splice(0).includes('behind')) out.wings.push(e.t);
      }
    }
    return out;
  });
  /* how long after the last beat, or before the next one */
  const off = (t, beat) => Math.abs(t - Math.round(t / beat) * beat);
  assert.ok(got.winds.length > 40 && got.wings.length > 20, 'there is wind, and there are wing foilers');
  for (const t of got.winds) assert.ok(off(t, got.bar) < 0.035, `the wind blew ${t} seconds after the start`);
  for (const t of got.wings) assert.ok(off(t, got.bar / 4) < 0.035, `a wing foiler came ${t} seconds after the start`);
  assert.ok(Math.abs(got.bar * 29 - got.shut) < 0.2, 'the song ends as the pub shuts');
  assert.ok(got.songs.swim.len > got.shut, 'and it does not start again before that');
  for (const [k, f] of Object.entries(got.songs))
    f.words.forEach(([t], i) => assert.ok(t >= (i ? f.words[i - 1][0] : 0) && t < f.len, `${k}: the words at ${t}`));
});

test('the landlord brings ale to a grown-up, and ginger beer to a child or a teenager', async ({ game }) => {
  const p = await game.open();
  await p.runner(18);
  for (const [age, drink] of [
    ['', 'pint of ale'],
    ['adult', 'pint of ale'],
    ['older', 'pint of ale'],
    ['teen', 'ginger beer'],
    ['child', 'ginger beer'],
  ]) {
    await p.evaluate(age => {
      const r = WR.S().runners[WR.S().active];
      /* somebody who started before runners had a body, and never chose one */
      if (!age) delete r.body;
      else r.body = { ...Object.fromEntries(LOOKS.map(l => [l.id, l.of[0][0]])), age };
      WR.PLAY.swim.party();
    }, age);
    const said = await p.innerText('#finT');
    assert.ok(said.includes(drink), `${age || 'no age chosen'}: ${said}`);
    if (drink !== 'pint of ale') assert.doesNotMatch(said, /\bale\b/);
    await p.click('#finX');
    /* and the pages before it say the same */
    await p.evaluate(() => WR.openChallenge('swim', true));
    const card = await p.words('#trCard');
    assert.ok(card.includes(drink) && (drink === 'pint of ale' || !/\bale\b/.test(card)), `${age}, before the start`);
  }
  assert.deepEqual(p.errors, []);
});

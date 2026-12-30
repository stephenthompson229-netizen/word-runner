/* DOES IT PLAY? Each check opens the game in a browser and uses it as a player would. A check fails by throwing. */
const assert = require('assert/strict'),
  KIT = ['vest', 'short', 'sock', 'hat', 'glass'],
  ALL = ['camp', 'two', 'ultra', 'horse', 'tube', 'steam', 'mile', 'oly', 'cross'];
const kit = p => p.me(r => [r.vest, r.short, r.sock, r.hat, r.glass].map(x => x || '').join());
/* closes award shows, and gives what each one said */
const shows = async p => {
  const l = [];
  while ((await p.isVisible('#finale')) && l.length < 30) {
    l.push(await p.innerText('#finT'));
    await p.click('#finX');
  }
  return l;
};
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
const OPENERS = {
  camp: 'openCamp',
  two: 'openTwo',
  ultra: 'openUltra',
  horse: 'openHorse',
  tube: 'openTube',
  steam: 'openSteam',
  mile: 'openMile',
  oly: 'openOly',
  cross: 'openCross',
};

const checks = {
  'master levels stay locked until there is enough training': async g => {
    const p = await g.open(),
      open = async (n, more) => {
        await p.runner(n, more);
        await p.page('shop', '#tab-goals');
        return p.evaluate(() =>
          [...document.querySelectorAll('#shelves [data-k=master]')]
            .filter(b => !b.disabled)
            .map(b => b.dataset.id)
            .sort()
            .join(),
        );
      };
    assert.equal(await open(14), '');
    assert.equal(await open(17.9), '');
    assert.equal(await open(18), 'beach,camp,cross,ultra');
    assert.equal(await open(20), 'beach,camp,cross,horse,mile,two,ultra');
    assert.equal((await open(22)).split(',').length, 10);
    assert.ok(!(await open(24, { train: { camp: 0 } })).includes('camp'), 'the first level has to be finished first');
    await p.runner(18);
    await p.evaluate(() => WR.openMaster('oly'));
    assert.equal(await p.evaluate(() => !!WR.session()), false, 'a locked level cannot be opened');
    return p;
  },
  ...Object.fromEntries(
    ALL.map(k => [
      `winning ${k} on the master level: pays once, keeps the trophy, and asks about the outfit`,
      async g => {
        const p = await g.open();
        await p.runner(22);
        const was = await kit(p),
          before = await p.me(r => [r.pts, WR.fitness(r)]),
          rules = () =>
            p.evaluate(() => JSON.stringify([CAMP, TWO, ULTRA, HORSE, TUBE, STEAM, MILE, OLY, CROSS, BEACH])),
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
        return p;
      },
    ]),
  ),
  ...Object.fromEntries(
    ALL.map(k => [
      `winning ${k} for the first time asks about the outfit`,
      async g => {
        const p = await g.open();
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
        await p.evaluate(f => WR[f](false), OPENERS[k]);
        await p.click('#trGo');
        await p.waitForSelector('#finale:not([hidden])');
        await shows(p);
        assert.ok(await p.isVisible('#wearAsk'));
        assert.equal(await kit(p), was);
        await answer(p, '#wearYes');
        assert.notEqual(await kit(p), was, 'saying yes puts it on');
        return p;
      },
    ]),
  ),
  'the beach master level needs 75 metres': async g => {
    const p = await g.open();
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
    return p;
  },
  'an award that is new to the game gets its show once, for somebody already that fast': async g => {
    const p = await g.open();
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
    return p;
  },
  'a first 5k gives its awards, and asks once': async g => {
    const p = await g.open();
    await p.runner(14, { races: [], old: undefined });
    assert.ok((await race(p)).length >= 6);
    assert.ok(await p.isVisible('#wearAsk'));
    return p;
  },
  'progress survives a reload, and a bad save is refused': async g => {
    const p = await g.open();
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
    return p;
  },
  'the training tab shows the road to 24 blocks, and why a kind has stopped': async g => {
    const p = await g.open();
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
    return p;
  },
  'every whole block makes a runner faster, and the coach never says 0 seconds': async g => {
    const p = await g.open();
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
    return p;
  },
  'the fastest possible 5k is still one the game will keep': async g => {
    const p = await g.open();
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
    return p;
  },
  'the medal tables have a place for everything': async g => {
    const p = await g.open();
    await p.runner(18, { beachTop: 4000, train: { mile2: 1 } });
    const t = await p.words('#medals');
    assert.match(t, /Beach 2 of 4/);
    assert.match(t, /1 of 10 won/);
    assert.match(t, /Kenya To win/);
    assert.match(t, /Steam Locked/);
    await p.page('board');
    await p.locator('#best button').first().click();
    await p.waitForSelector('#personMedals .medals');
    assert.match(await p.words('#personMedals'), /Master level/);
    return p;
  },
  'the leaderboards show the time of day with the date': async g => {
    const p = await g.open();
    await p.runner(18);
    await p.evaluate(() => {
      WR.S().runners[WR.S().active].races[0].at = new Date(2027, 10, 30, 0, 5).getTime();
      WR.go('board');
    });
    assert.match(await p.words('#latest'), /30 Nov 12:05am/);
    assert.match(await p.words('#best'), /30 Nov, 12:05am/);
    return p;
  },
  ...Object.fromEntries(
    [320, 390, 1100].map(w => [
      `no page is wider than a screen of ${w}`,
      async g => {
        const p = await g.open({ w });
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
        return p;
      },
    ]),
  ),
};

/* real races, drawn and timed as a player sees them. They take up to a minute and a half each. */
const real = {
  'steam, in real time, doing nothing: the train wins, and another go is free': async g => {
    const p = await g.open({ live: true });
    await p.runner(22);
    await p.evaluate(() => WR.openMaster('steam'));
    await p.click('#trGo');
    await p.waitForSelector('#trEnd:not([hidden])', { timeout: 100000 });
    assert.match(await p.words('#trEnd'), /Not this time/);
    assert.equal(await p.me(r => (r.owed2 || {}).steam), 1);
    await p.click('#trAgain');
    assert.equal(await p.innerText('#trGo'), 'Start');
    return p;
  },
  'tube, in real time, tapping fast: the train is caught': async g => {
    const p = await g.open({ live: true });
    await p.runner(22, { train: { tube: 0 } });
    await p.evaluate(() => WR.openTube(false));
    await p.click('#trGo');
    await p.evaluate(() => {
      const g = WR.session(),
        e = g.e;
      let next = 0,
        last = 0;
      const f = () => {
        if (g.over || e.end) return;
        requestAnimationFrame(f);
        if (e.t <= 0) return;
        const n = e.next(),
          far = n ? n.x - e.d : 999;
        if (n && e.t - last > 0.3 && far < (n.need === 'dodge' ? 70 : n.need === 'shout' ? 230 : 110)) {
          last = e.t;
          e.act(n.need === 'dodge' ? 'dodge' : 'shout');
        }
        while (next < e.t) {
          next = Math.max(next, e.t - 0.05) + 60 / 450;
          e.tap();
        }
      };
      f();
    });
    await p.waitForSelector('#trEnd:not([hidden])', { timeout: 90000 });
    assert.match(await p.words('#trEnd'), /You beat the tube!/);
    return p;
  },
  'horse, in real time, always on the clear line: it reaches the finish': async g => {
    const p = await g.open({ live: true });
    await p.runner(22, { train: { horse: 0 }, horseTop: undefined });
    await p.evaluate(() => WR.openHorse(false));
    await p.click('#trGo');
    await p.evaluate(() => {
      const g = WR.session(),
        e = g.e;
      let last = 0;
      const f = () => {
        if (g.over || e.end) return;
        requestAnimationFrame(f);
        if (e.t < 0.1 || e.t - last < 0.2) return;
        let c = 0;
        while (e.cols[c + 1] && e.cols[c + 1].a < e.me.d + 20) c++;
        const w = e.cols[c].line;
        if (w !== e.line) {
          e.move(Math.sign(w - e.line));
          last = e.t;
        } else if (e.legs > 0.8) e.go();
      };
      f();
    });
    await p.waitForSelector('#trEnd:not([hidden])', { timeout: 150000 });
    assert.match(await p.words('#trEnd'), /You beat|horses won/);
    return p;
  },
};
const jobs = (game, list) =>
  Object.entries(list).map(([name, f]) => async () => {
    const t = Date.now();
    let bad = '',
      p;
    try {
      p = await f(game);
      if (p) {
        if (p.errors.length) bad = 'the page had an error: ' + p.errors[0];
        await p.done();
      }
    } catch (e) {
      bad = String(e.message)
        .split('\n')
        .filter(l => l.trim())
        .slice(0, 12)
        .join(' ');
    }
    console.log(
      `${bad ? 'FAIL' : 'ok  '} ${name} (${((Date.now() - t) / 1000).toFixed(1)}s)${bad ? '\n     ' + bad : ''}`,
    );
    return bad && `${name}: ${bad}`;
  });
module.exports = { checks, real, jobs, shows };

/* IS EVERY PLAYER SAFE? The game has real players with weeks of history, so these are the most important tests of all.
   They open saves from every age of the game, move players between phones through a real copy of the online save, and go from the version that is live now to the one being tested. A check fails by throwing. */
const assert = require('assert/strict'),
  fs = require('fs'),
  path = require('path'),
  vm = require('vm'),
  { makeDb } = require('./db.js'),
  { fileOf, liveRef } = require('./lib.js'),
  frozen = require('./frozen.js');
const SAVES = JSON.parse(fs.readFileSync(path.join(__dirname, 'saves.json'))),
  copy = x => JSON.parse(JSON.stringify(x));
const runnerIn = save => save.runners[save.active],
  hand = () => copy(SAVES.filter(x => x.who === 'old hand').pop());
const mine = p => p.me(r => JSON.parse(JSON.stringify(r)));
/* rev counts the saves. old is worked out the first time a very early runner is opened. */
const same = (was, now, what) => {
  for (const k of Object.keys(was))
    if (k !== 'rev' && !(k === 'old' && was.old === null))
      assert.deepEqual(now[k], was[k], `${what}: "${k}" is not what it was`);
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
const keyIn = p => p.evaluate(() => WR.S().keys[WR.S().active]);
/* a runner with a lot of history, but with some prizes still to win */
const midway = () => {
  const x = hand(),
    r = runnerIn(x.save);
  for (const k of ['steam', 'horse', 'cross2', 'cross2s', 'tube']) delete r.train[k];
  for (const k of ['steamBest', 'horseBest', 'horseTop', 'horseTries', 'tubeBest']) delete r[k];
  r.pts = 5000;
  return x;
};
const online = async (game, o = {}) => {
  const db = await makeDb(),
    site = await game.site({ ...o, db }),
    all = [];
  site.phone = async o => {
    const p = await game.open({ site, ...o });
    all.push(p);
    return p;
  };
  /* closes everything, once it is sure that no page had an error and the database never refused a call */
  site.end = async (allow = []) => {
    for (const p of all) {
      assert.deepEqual(p.errors, []);
      await p.done();
    }
    assert.deepEqual(
      site.calls.filter(c => c[1] !== 200 && !allow.includes(c[0])).map(c => [c[0], c[2]]),
      [],
    );
    await db.close();
  };
  return site;
};
const stored = async (site, id) =>
  (await site.db.look('select data, ver, results from wr.runners where id = $1', [id]))[0];

const saves = Object.fromEntries(
  [...new Set(SAVES.map(x => x.v))].map(v => [
    `a player from version ${v} finds everything as they left it`,
    async game => {
      for (const x of SAVES.filter(x => x.v === v)) {
        const was = runnerIn(x.save),
          what = `version ${v}, ${x.who}`;
        const p = await game.open({ save: JSON.stringify(x.save) });
        same(was, await mine(p), what);
        const fit = await p.me(r => WR.fitness(r));
        assert.ok(fit <= x.best + 0.1, `${what}: the 5k fitness got worse, from ${x.best} to ${fit.toFixed(1)}`);
        await tour(p, what);
        same(was, await mine(p), what + ', after looking around');
        await race(p);
        let now = await mine(p);
        assert.equal(now.races.length, was.races.length + 1);
        assert.deepEqual(now.races.slice(0, -1), was.races, 'the old races');
        assert.deepEqual(now.train, was.train, 'the training and trophies');
        await p.reload();
        assert.deepEqual(await mine(p), now, 'after closing the game and opening it');
        assert.deepEqual(p.errors, []);
        /* the backup message they once sent themselves, on a new phone */
        const q = await game.open({ hash: '#save=' + encodeURIComponent(x.code) });
        await q.waitForFunction(() => WR.S().active);
        now = await mine(q);
        same(was, now, what + ', from a backup message');
        assert.deepEqual(q.errors, []);
        await p.done();
        await q.done();
      }
    },
  ]),
);

const phones = {
  'a personal link opens the whole runner on another phone': async game => {
    const site = await online(game),
      x = hand(),
      a = await site.phone({ save: JSON.stringify(x.save) });
    await a.synced();
    const key = await keyIn(a),
      was = await mine(a),
      b = await site.phone({ hash: '#me=' + key });
    await b.waitForFunction(() => WR.S().active);
    assert.deepEqual(await mine(b), was);
    assert.ok(!(await b.evaluate(() => location.href)).includes(key), 'the code does not stay in the address');
    await site.end();
  },
  'two phones used at the same time lose no races, trophies or answers': async game => {
    const site = await online(game),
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
    await site.end();
  },
  'a runner that an older version saved without its Man v Horse trophy gets it back': async game => {
    const x = hand(),
      r = runnerIn(x.save),
      site = await online(game);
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
    await site.end();
  },
  ...Object.fromEntries(
    [
      ['has got further', 1],
      ['is further behind', -1],
    ].map(([name, d]) => [
      `loading an old backup keeps every trophy, when the phone ${name}`,
      async game => {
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
        await p.done();
      },
    ]),
  ),
  'playing without a connection is saved when it comes back': async game => {
    const site = await online(game),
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
    await site.end();
  },
  'nobody can save over somebody else’s runner': async game => {
    const site = await online(game),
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
    await site.end();
  },
  'a runner reset on one phone goes from the other, and nobody else does': async game => {
    const site = await online(game),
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
    await site.end();
  },
  'a day-old copy of each runner is kept online, in case something goes wrong': async game => {
    const site = await online(game),
      x = midway(),
      p = await site.phone({ save: JSON.stringify(x.save) });
    await p.synced();
    await win(p, 'openChallenge', 'steam', false);
    await p.synced();
    const [c] = await site.db.look('select data from wr.copies');
    assert.ok(c && !c.data.train.steam);
    await site.end();
  },
  'the biggest history there could be still fits in the online save': async game => {
    const site = await online(game),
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
    await site.end();
  },
  'the leaderboards show a player, and hide one who asked to be hidden': async game => {
    const site = await online(game),
      x = hand(),
      r = runnerIn(x.save);
    r.name = 'Zebedee';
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
    await site.end();
  },
  'players cannot look inside the database': async () => {
    const db = await makeDb();
    for (const t of ['runners', 'copies', 'photos', 'spares', 'admin', 'admin_doors', 'settings']) {
      await db.look('set role anon');
      await assert.rejects(db.look(`select * from wr.${t}`), /permission denied/, t);
      await db.look('reset role');
    }
    await db.close();
  },
  'every online call that the game makes is in the database files': async () => {
    const db = await makeDb();
    for (const f of ['game.js', 'admin.js']) {
      const calls = [...String(fileOf(f)).matchAll(/['"](wr_[a-z_]+)['"]/g)].map(m => m[1]);
      assert.ok(calls.length > 3, `${f} calls the online save`);
      for (const n of calls) assert.ok(db.types[n], `${f} calls ${n}, and no file in supabase makes it`);
    }
    await db.close();
  },
  'the owner can sign in, change the message, and players see it': async game => {
    const site = await online(game),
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
    await site.end();
  },
};

/* from the version that is live now to this one */
const live = liveRef(),
  release = !live
    ? {}
    : {
        'a new release keeps everything, and does not upset a phone that still has the live version': async game => {
          const site = await online(game, { ref: live }),
            x = midway(),
            a = await site.phone({ save: JSON.stringify(x.save) });
          await a.synced();
          const b = await site.phone({ hash: '#me=' + (await keyIn(a)) });
          await b.waitForFunction(() => WR.S().active);
          await b.synced();
          const was = await mine(a);
          site.ref = null;
          await a.reload();
          assert.deepEqual(await mine(a), was, 'just after the release');
          await a.synced();
          await win(a, 'openChallenge', 'steam', false);
          await win(a, 'openMaster', 'cross');
          await race(a);
          await a.synced();
          const now = await mine(a);
          site.ref = live;
          await b.reload();
          await b.waitForFunction(n => WR.S().runners[WR.S().active].races.length === n, now.races.length);
          same(now, await mine(b), 'the live version opens a save from the new one');
          await race(b);
          await b.synced();
          site.ref = null;
          await a.reload();
          await a.waitForFunction(n => WR.S().runners[WR.S().active].races.length === n, now.races.length + 1);
          const end = await mine(a);
          assert.deepEqual(end.train, now.train);
          assert.equal(end.steamBest, now.steamBest);
          await site.end();
        },
        'a phone with the live version open picks up the new release by itself': async game => {
          const v = ref => +String(fileOf('index.html', ref)).match(/game\.js\?v=(\d+)/)[1];
          if (v(null) === v(live)) return;
          const site = await online(game, { ref: live }),
            p = await site.phone({ save: JSON.stringify(hand().save) });
          await p.synced();
          const was = await mine(p);
          site.ref = null;
          await p.evaluate(() => {
            ahead = 6e5;
            WR.go('home');
          });
          await p.waitForFunction(
            v => (document.querySelector('script[src^="game.js"]') || {}).src?.endsWith('v=' + v) && window.WR,
            v(null),
          );
          assert.deepEqual(await mine(p), was);
          await site.end();
        },
      };

const files = {
  'nothing that players own has been renamed, moved or taken away': async game => {
    const p = await game.open(),
      bad = frozen.compare(frozen.load(), await frozen.read(p));
    assert.equal(bad.length, 0, bad.join('. ') + '. If this is on purpose, run: node tests/run.js freeze');
    await p.done();
  },
  'the version numbers make phones fetch what has changed': async () => {
    const read = (f, ref) =>
      [...String(fileOf(f, ref)).matchAll(/<(?:script src|link rel="stylesheet" href)="([^":?]+)\?v=(\d+)"/g)].map(
        m => [m[1], +m[2]],
      );
    let list = [];
    for (const f of ['index.html', 'admin.html']) {
      const l = read(f),
        tags = String(fileOf(f)).match(/<(script src|link rel="stylesheet" href)="[^":]+"/g).length;
      assert.equal(l.length, tags, `${f}: a script or a file of styles has no version number`);
      list.push(...l);
    }
    const vs = [...new Set(list.map(x => x[1]))];
    assert.equal(vs.length, 1, `different version numbers: ${vs}`);
    for (const [f] of list) {
      const code = fileOf(f);
      assert.ok(code, `${f} is missing`);
      if (f.endsWith('.js')) new vm.Script(String(code), { filename: f });
    }
    if (!live) return;
    const [[, was]] = read('index.html', live),
      changed = list.map(x => x[0]).filter(f => String(fileOf(f)) !== String(fileOf(f, live)));
    if (changed.length) assert.ok(vs[0] > was, `${changed} changed, so the number has to be more than ${was}`);
  },
  'only the public key of the online save is in the game': async () => {
    const t = String(fileOf('config.js'));
    assert.match(t, /url: 'https:\/\//);
    assert.match(t, /key: 'sb_publishable_/);
    assert.ok(
      String(fileOf('admin.html')).includes('connect-src ' + t.match(/url: '([^']+)'/)[1] + ';'),
      'admin.html is allowed to talk to a different online save from the one in config.js',
    );
    for (const f of ['config.js', 'game.js', 'admin.js', 'index.html', 'admin.html'])
      assert.doesNotMatch(String(fileOf(f)), /sb_secret_|service_role/, f);
  },
  'every question has one right answer, three different wrong ones, and a reason': async game => {
    const p = await game.open();
    const bad = await p.evaluate(() => {
      const bad = [],
        n = {};
      for (const q of Object.values(WR.Q)) {
        const all = [q.a, ...q.wrong],
          say = w => bad.push(`${q.set}, "${q.ask}": ${w}`);
        if (all.some(x => typeof x !== 'string' || !x.trim())) say('an answer is empty');
        else if (new Set(all.map(x => x.trim())).size < 4) say('two answers are the same');
        if (!q.why || !q.why.trim()) say('no reason');
        if (!(q.lv >= 0 && q.lv < 3)) say('no level');
        const k = q.set + q.lv;
        n[k] = (n[k] || 0) + 1;
      }
      for (const s of Object.keys(WR.BANK))
        for (const l of [0, 1, 2])
          if ((n[s + l] || 0) < 10) bad.push(`${s}: only ${n[s + l] || 0} questions at level ${l}`);
      return bad;
    });
    assert.deepEqual(bad, []);
    await p.done();
  },
  'a round can be played in every question set, and points add up': async game => {
    const x = hand(),
      p = await game.open({ save: JSON.stringify(x.save) }),
      sets = await p.evaluate(() => Object.keys(WR.BANK));
    for (const s of sets) {
      const [pts, rounds] = await p.evaluate(s => {
        const r = WR.S().runners[WR.S().active];
        WR.useSet(r, s);
        return [r.pts, r.rounds];
      }, s);
      await round(p);
      const r = await mine(p);
      assert.equal(r.rounds, rounds + 1, s);
      assert.ok(r.pts >= pts + 100, `${s}: ten right answers win at least 100 points`);
      await p.evaluate(() => {
        WR.S().runners[WR.S().active].ready = false;
      });
    }
    assert.deepEqual(p.errors, []);
    await p.done();
  },
  'the Run page and the daily streak show work on every day of the next six weeks': async game => {
    const who = [
      ['new', 0, 1],
      ['new', 0, 13],
      ['old hand', 1, 13],
      ['old hand', 6000, 39],
      ['old hand', 6000, 52],
      ['old hand', 0, 52],
    ].map(([w, pts, v]) => {
      const x = copy(SAVES.find(x => x.who === w && x.v === v));
      runnerIn(x.save).pts = pts;
      return x;
    });
    who.push(midway());
    for (const x of who) {
      const p = await game.open({ save: JSON.stringify(x.save) }),
        bad = await p.evaluate(() => {
          const bad = [],
            r = WR.S().runners[WR.S().active],
            $ = id => document.getElementById(id);
          for (let d = 1; d <= 42; d++) {
            ahead = d * 864e5;
            try {
              WR.go('home');
              const home = document.querySelector('main').innerText;
              r.ready = true;
              WR.go('plan');
              WR.playDay();
              const say = $('finT').innerText + ' ' + $('finTry').innerText;
              if ($('finale').hidden) bad.push(`day ${d}: no streak show`);
              if (!$('finTry').innerText.trim() || /undefined|NaN/.test(say + home)) bad.push(`day ${d}: ${say}`);
              for (let i = 0; i < 9 && !$('finale').hidden; i++) $('finX').click();
              if (r.streak.n !== d && r.streak.last !== WR.today()) bad.push(`day ${d}: the streak was not counted`);
            } catch (e) {
              bad.push(`day ${d}: ${e.message}`);
              $('finale').hidden = true;
            }
          }
          return bad;
        });
      assert.deepEqual(bad, [], `version ${x.v}, ${x.who}`);
      assert.deepEqual(p.errors, []);
      await p.done();
    }
  },
  'new challenges open on time, and nothing breaks just before or after': async game => {
    for (const [at, open] of [
      ['2026-12-30T18:59:00Z', ''],
      ['2026-12-30T19:01:00Z', 'steam'],
      ['2026-12-30T23:58:00Z', 'steam'],
      ['2026-12-31T00:01:00Z', 'steam horse'],
      ['2026-12-31T11:58:00Z', 'steam horse'],
      ['2026-12-31T12:01:00Z', 'steam horse tube'],
      ['2027-01-01T00:01:00Z', 'steam horse tube'],
      ['2027-03-28T01:30:00Z', 'steam horse tube'],
    ]) {
      const p = await game.open({ at });
      await p.runner(20, { train: { steam: 0, horse: 0, tube: 0 }, horseTop: undefined, streak: null });
      await tour(p, at);
      await p.evaluate(() => WR.go('shop'));
      await p.click('#tab-goals');
      const has = await p.evaluate(() =>
        ['steam', 'horse', 'tube']
          .filter(k => document.querySelector(`#shelves [data-k="${k}"]:not([disabled])`))
          .join(' '),
      );
      assert.equal(has, open, at);
      await p.done();
    }
  },
  'the shop never sells without points, and takes the right price once': async game => {
    const x = SAVES.find(x => x.who === 'new'),
      p = await game.open({ save: JSON.stringify(x.save) });
    const all = pts =>
      p.evaluate(async pts => {
        const r = WR.S().runners[WR.S().active],
          out = [];
        for (const tab of ['#tab-train', '#tab-race', '#tab-shoes', '#tab-kit']) {
          r.pts = pts;
          WR.go('shop');
          const t = document.querySelector(tab);
          if (!t) continue;
          t.click();
          for (const k of ['train', 'shoe', 'design', 'vest', 'short', 'glass', 'hat', 'fuel']) {
            const b = document.querySelector(`#shelves [data-k="${k}"]:not([disabled])`);
            if (!b || k === 'train') continue;
            r.pts = pts;
            b.click();
            out.push([k, b.dataset.id, pts - r.pts]);
          }
        }
        return out;
      }, pts);
    const was = await mine(p);
    for (const [k, id, paid] of await all(0))
      assert.ok(paid <= 0, `${k} ${id} was sold for points that were not there`);
    const now = await mine(p);
    for (const k of ['vests', 'shorts', 'tier', 'glasses', 'hats', 'designs']) assert.deepEqual(now[k], was[k], k);
    const paid = Object.fromEntries((await all(1000)).map(([k, id, n]) => [k, n])),
      cost = await p.evaluate(() => ({ kit: KIT_COST, extra: EXTRA_COST, shoe: SHOES[1].cost }));
    assert.equal(paid.vest, cost.kit);
    assert.equal(paid.short, cost.kit);
    assert.equal(paid.glass, cost.extra);
    assert.equal(paid.shoe, cost.shoe);
    await p.done();
  },
  'the game still opens when a phone refuses to save, or its save is damaged': async game => {
    for (const save of ['{"v":1,"runners":{"r', 'null', '{"v":1}', '[]']) {
      const p = await game.open({ save });
      assert.ok(await p.isVisible('#name'), save);
      await p.fill('#name', 'Tester');
      await p.press('#name', 'Enter');
      assert.ok(await p.evaluate(() => WR.S().active));
      assert.deepEqual(p.errors, [], save);
      await p.done();
    }
    const p = await game.open();
    await p.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new Error('full');
      };
    });
    await p.fill('#name', 'Tester');
    await p.press('#name', 'Enter');
    await round(p);
    assert.equal(await p.me(r => r.rounds), 1);
    assert.deepEqual(p.errors, []);
    await p.done();
  },
};
module.exports = {
  groups: { saves, phones, release, files },
  checks: { ...release, ...phones, ...files, ...saves },
  live,
};

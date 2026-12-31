/* DOES EVERY PAGE WORK, AND IS EVERY CHALLENGE ON IT?
   The first part opens the pages that a player uses less often, and does everything there is to do on them.
   The second part goes through every challenge, and checks that it is in each place that has a list of them. Adding a challenge means adding it in many places, and forgetting one has broken the game before. */
const assert = require('assert/strict');
const { makeDb } = require('./db.js');
const { shows } = require('./play.js');

const mine = p => p.me(r => JSON.parse(JSON.stringify(r)));
const go = (p, view) => p.evaluate(v => WR.go(v), view);
const shut = async p => {
  await shows(p);
  if (await p.isVisible('#wearNo')) {
    await p.waitForTimeout(700); /* the button is asleep at first, so that nobody presses it by mistake */
    await p.click('#wearNo');
  }
};
/* what the page copies, kept where a test can read it */
const catchCopies = p =>
  p.evaluate(() => {
    window.copied = '';
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async t => void (window.copied = t), readText: async () => window.copied },
    });
  });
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
/* gives the runner a name, which also saves them online */
const saveAs = async (p, name) => {
  await go(p, 'profile');
  await p.click('#proName');
  await p.fill('#proNameIn', name);
  await p.press('#proNameIn', 'Enter');
  await p.synced();
};
/* a site with an online save. end() closes it, once it is sure that nothing went wrong. */
const online = async game => {
  const db = await makeDb();
  const site = await game.site({ db });
  const all = [];
  return {
    site,
    phone: async o => {
      const p = await game.open({ site, ...o });
      all.push(p);
      return p;
    },
    end: async () => {
      for (const p of all) {
        assert.deepEqual(p.errors, []);
        await p.done();
      }
      const refused = site.calls.filter(c => c[1] !== 200);
      assert.deepEqual(
        refused.map(c => [c[0], c[2]]),
        [],
      );
      await db.close();
    },
  };
};

const pages = {
  'every page has one main heading, for people who listen to it': async game => {
    const p = await game.open();
    const headings = () =>
      p.evaluate(() =>
        [...document.querySelectorAll('main h1')].filter(h => h.checkVisibility()).map(h => h.textContent.trim()),
      );
    assert.equal((await headings()).length, 1, 'the welcome page');
    await p.runner(20, { ready: true });
    for (const view of ['home', 'bank', 'plan', 'shop', 'design', 'report', 'profile', 'settings', 'board']) {
      await go(p, view);
      const found = await headings();
      assert.ok(found.length === 1 && found[0], `the ${view} page has ${found.length}: ${found}`);
    }
    await p.evaluate(() => WR.openChallenge('steam', false));
    assert.equal((await headings()).length, 1, 'a challenge');
    return p;
  },
  /* a browser is stricter with files that it joins up itself. It stops at the first name that is used before its file has run, and the joined-up game would only find nothing there. */
  'the game opens from the files in src, with nothing used before it is made': async game => {
    const site = await game.site({ pieces: true });
    const p = await game.open({ site });
    await p.waitForFunction(() => window.WR, null, { timeout: 5000 }).catch(() => {});
    assert.deepEqual(p.errors, []);
    assert.ok(site.asked.includes('src/main.js') && !site.asked.includes('game.js'));
    await p.runner(30);
    for (const v of ['home', 'shop', 'report', 'board', 'bank', 'plan', 'settings', 'profile']) await go(p, v);
    assert.deepEqual(p.errors, []);
    await p.done();
  },
  'the runner profile shows the runner, and leads to the other pages': async game => {
    const p = await game.open();
    await p.runner([18, 17, 16]);
    await go(p, 'profile');
    const words = await p.words('#profile');
    assert.match(words, /Tester’s runner profile/);
    assert.match(words, /VO2 max/);
    assert.match(words, /Next reward:/);
    assert.doesNotMatch(words, /undefined|NaN/);
    await p.click('#proGifts');
    assert.ok(await p.isVisible('#shop'));
    await go(p, 'profile');
    await p.click('#proFit');
    assert.ok(await p.isVisible('#rep-fitness'));
    return p;
  },
  'a new name keeps everything, and two runners cannot have the same one': async game => {
    const p = await game.open();
    await p.runner(18);
    await p.evaluate(() => {
      const r = WR.newRunner('Sister');
      WR.S().runners[r.id] = r;
    });
    const was = await mine(p);
    const rename = async name => {
      await go(p, 'profile');
      if (await p.isVisible('#proName')) await p.click('#proName');
      await p.fill('#proNameIn', name);
      await p.press('#proNameIn', 'Enter');
      return p.words('#proNameMsg');
    };
    assert.match(await rename('sister'), /already a runner called/);
    assert.equal((await mine(p)).name, 'Tester');
    assert.match(await rename('  New   Name '), /Tester is now New Name/);
    const now = await mine(p);
    assert.equal(now.name, 'New Name');
    for (const k of ['id', 'races', 'train', 'pts']) assert.deepEqual(now[k], was[k], k);
    await p.reload();
    assert.equal((await mine(p)).name, 'New Name');
    return p;
  },
  'a photo can be added, moved, kept and taken away, and wins its points once': async game => {
    const p = await game.open();
    await p.runner(12);
    await go(p, 'profile');
    const points = () => p.me(r => r.pts);
    const before = await points();
    await choosePhoto(p, '#c03020');
    await p.waitForSelector('#faceEdit:not([hidden])');
    await p.press('#faceCv', 'ArrowUp');
    await p.fill('#faceZoom', '2');
    await p.click('#faceUse');
    assert.match(await p.words('#faceWon'), /You won \d+ points/);
    const after = await points();
    assert.ok(after > before);
    await p.reload();
    await go(p, 'profile');
    assert.ok(await p.isVisible('#facePic img'), 'it is still there after closing the game');
    await choosePhoto(p, '#2030c0');
    await p.waitForSelector('#faceEdit:not([hidden])');
    await p.click('#faceStop');
    assert.equal(await p.isVisible('#faceEdit'), false);
    await p.click('#faceOff');
    assert.equal(await p.locator('#facePic img').count(), 0);
    await choosePhoto(p, '#2030c0');
    await p.waitForSelector('#faceEdit:not([hidden])');
    await p.click('#faceUse');
    assert.equal(await points(), after, 'a second photo wins nothing');
    /* the game tries to share the photo, and says how that went before it says anything else */
    await p.waitForFunction(() => /No connection/.test(document.getElementById('faceMsg').textContent));
    await p.setInputFiles('#faceFile', { name: 'bad.png', mimeType: 'image/png', buffer: Buffer.from('not a photo') });
    await p.waitForFunction(() => /could not be opened/.test(document.getElementById('faceMsg').textContent));
    return p;
  },
  'the switches in the settings are remembered': async game => {
    const p = await game.open();
    await p.runner(12);
    await go(p, 'settings');
    const switches = ['setSound', 'setShow', 'setPractice', 'setPreviews'];
    const read = () => p.evaluate(l => l.map(id => document.getElementById(id).checked), switches);
    assert.deepEqual(await read(), [true, true, false, false]);
    for (const id of switches) await p.locator(`label[for=${id}]`).click();
    assert.deepEqual(await read(), [false, false, true, true]);
    assert.ok(await p.me(r => r.hide), 'the leaderboard hides the runner');
    await p.reload();
    await go(p, 'settings');
    assert.deepEqual(await read(), [false, false, true, true]);
    assert.ok((await p.isVisible('#setPracBox')) && (await p.isVisible('#setPrevBox')));
    return p;
  },
  'practice is free, and changes nothing': async game => {
    const p = await game.open();
    /* somebody new, who has not unlocked or finished anything */
    await p.runner(0, {
      pts: 0,
      beachTop: undefined,
      olyTop: undefined,
      crossTop: undefined,
      horseTop: undefined,
      mileTop: undefined,
      twoTop: undefined,
      train: { ...NOTHING },
    });
    const was = await mine(p);
    const kinds = [];
    await p.evaluate(() => (WR.S().show = { practice: true }));
    await go(p, 'settings');
    const buttons = await p.$$eval('#setPracBox button', l => l.map(b => b.dataset.k));
    for (const k of buttons) {
      await go(p, 'settings');
      await p.click(`#proAll [data-k=${k}]`);
      kinds.push(await p.evaluate(() => WR.session().kind));
      assert.equal(kinds.at(-1), k);
      await p.click('#trGo');
      /* the beach run never ends at once, so it is stopped by its page being left */
      if (kinds.at(-1) !== 'beach') await p.waitForSelector('#trEnd:not([hidden])');
      await shut(p);
    }
    assert.deepEqual(
      kinds.sort(),
      [...TEN, 'vo2', 'long', 'lt'].sort(),
      'there is a practice button for every session',
    );
    const now = await mine(p);
    for (const k of Object.keys(now)) if (k !== 'rev') assert.deepEqual(now[k], was[k], `practice changed "${k}"`);
    return p;
  },
  'every celebration can be watched first, and watching wins nothing': async game => {
    const p = await game.open();
    await p.runner(0, { train: { ...NOTHING } });
    await p.evaluate(() => (WR.S().show = { previews: true }));
    await go(p, 'settings');
    const was = await mine(p);
    const buttons = await p.$$eval('#previews button', l => l.map(b => b.dataset.a));
    for (const k of TEN.filter(k => k !== 'beach')) assert.ok(buttons.includes(k), `there is no preview for ${k}`);
    for (const a of buttons) {
      await p.click(`#previews [data-a="${a}"]`);
      await p.waitForSelector('#finale:not([hidden])');
      assert.ok((await p.innerText('#finT')).length > 20, `the ${a} preview says nothing`);
      await shut(p);
    }
    assert.deepEqual(await mine(p), was);
    return p;
  },
  'a backup message from the settings brings the whole runner back on a new phone': async game => {
    const p = await game.open();
    await p.runner([18, 17, 16.5], { train: { camp2: 1, camp2s: 80 } });
    await catchCopies(p);
    await go(p, 'settings');
    await p.click('#saveCopy:not([disabled])');
    assert.match(await p.words('#saveMsg'), /Copied/);
    const message = await p.evaluate(() => copied);
    assert.match(message, /Word Runner backup for Tester/);
    const q = await game.open();
    await q.click('#hello summary');
    await q.fill('#hello .loader textarea', message);
    await q.click('#hello .loader .go');
    await q.waitForFunction(() => WR.S().active);
    const [was, now] = [await mine(p), await mine(q)];
    for (const k of Object.keys(was)) if (k !== 'rev') assert.deepEqual(now[k], was[k], k);
    assert.deepEqual(p.errors, []);
    await p.done();
    return q;
  },
  'a friend’s results can be added from an old message, brought up to date and taken off': async game => {
    const p = await game.open();
    await p.runner(12);
    /* somebody else's message, made from a runner who is not on this phone */
    const code = races =>
      p.evaluate(races => {
        const r = WR.newRunner('Friend');
        Object.assign(r, {
          id: 'rfriend1234',
          races: races.map((t, i) => ({ id: 'frace' + i, c: COURSES[0].id, t, at: Date.now() - 1e7 + i })),
        });
        return WR.makeCode(r);
      }, races);
    const paste = async text => {
      await go(p, 'board');
      await p.evaluate(() => (document.getElementById('codeForm').closest('details').open = true));
      await p.fill('#codeIn', text);
      await p.click('#codeForm .go');
      await p.waitForFunction(() => document.getElementById('codeMsg').textContent);
      return p.words('#codeMsg');
    };
    assert.match(await paste('hello'), /No results found/);
    assert.match(await paste((await code([900])).slice(0, -2) + 'zz'), /damaged|incomplete/);
    assert.match(await paste('Look: ' + (await code([900]))), /Added Friend: 1 result, best 15:00/);
    assert.match(await p.words('#best'), /Friend/);
    assert.match(await paste(await code([900])), /already up to date/);
    assert.match(await paste(await code([900, 880])), /Updated Friend: 1 new result, best 14:40/);
    await p.locator('#friends [data-f]', { hasText: 'Friend' }).click();
    assert.doesNotMatch(await p.words('#best'), /Friend/);
    assert.match(await p.words('#codeMsg'), /Removed Friend/);
    return p;
  },
  'a reset asks first, and clears one runner or all of them': async game => {
    const p = await game.open();
    await p.runner(18, { body: { g: 'f', skin: '#a8714a' } });
    const names = () =>
      p.evaluate(() =>
        Object.values(WR.S().runners)
          .map(r => [r.name, r.races.length])
          .sort(),
      );
    await p.evaluate(() => {
      const r = WR.newRunner('Sister');
      r.races = [{ id: 'race9', c: COURSES[0].id, t: 1500, at: Date.now() }];
      WR.S().runners[r.id] = r;
    });
    const was = await mine(p);
    await go(p, 'settings');
    await p.click('#resetOne');
    assert.match(await p.words('#sureP'), /Clear everything for Tester/);
    await p.click('#no');
    assert.deepEqual(await mine(p), was);
    await p.click('#resetOne');
    await p.click('#yes');
    assert.deepEqual(
      await names(),
      [
        ['Sister', 1],
        ['Tester', 0],
      ],
      'nobody else is touched',
    );
    const now = await mine(p);
    assert.notEqual(now.id, was.id, 'old copies cannot come back');
    assert.equal(now.pts, 0);
    assert.deepEqual(now.body, was.body, 'the look stays');
    await go(p, 'settings');
    await p.click('#resetAll');
    await p.click('#yes');
    assert.deepEqual(await names(), []);
    assert.ok(await p.isVisible('#hello'));
    await p.reload();
    assert.ok(await p.isVisible('#hello'));
    return p;
  },
  'the page for one parkrun shows everybody’s results, in both orders': async game => {
    const net = await online(game);
    const a = await net.phone();
    const course = await a.evaluate(() => COURSES[0].id);
    const now = await a.evaluate(() => Date.now());
    await a.runner(18, {
      rounds: 3,
      races: [1500, 1300, 1400].map((t, i) => ({ id: 'race' + i, c: course, t, at: now - 1e7 + i * 1e6 })),
    });
    await saveAs(a, 'Zebedee');
    const b = await net.phone();
    await b.runner(5, { races: [] });
    await go(b, 'board');
    await b.selectOption('#course', course);
    await b.click('#courseOpen');
    await b.waitForFunction(() => /Every result/.test(document.getElementById('courseMsg').textContent));
    const times = async () =>
      (await b.$$eval('#courseAll tr', l => l.map(x => x.innerText)))
        .filter(x => x.includes('Zebedee'))
        .map(x => x.match(/\d\d:\d\d/)[0]);
    assert.deepEqual(await times(), ['21:40', '23:20', '25:00']);
    await b.click('#courseNew');
    assert.deepEqual(await times(), ['23:20', '21:40', '25:00']);
    for (const id of await b.$$eval('#coursePick option', l => l.map(o => o.value))) {
      await b.selectOption('#coursePick', id);
      assert.doesNotMatch(await b.words('#courseSec'), /undefined|NaN/, id);
    }
    await b.click('#courseBack');
    assert.ok(await b.isVisible('#board'));
    await net.end();
  },
};

/* the ten challenges, in the words of the save */
const TEN = ['steam', 'tube', 'horse', 'oly', 'cross', 'two', 'mile', 'ultra', 'camp', 'beach'];
const NOTHING = Object.fromEntries(TEN.filter(k => k !== 'beach').map(k => [k, 0]));
/* somebody who has won everything there is to win */
const BESTS = {
  campTop: 97,
  twoTop: 7190,
  mileTop: 240,
  olyTop: 1,
  olyBest: 20950,
  crossTop: 1,
  crossBest: 1360,
  beachTop: 10000,
  ultraBest: 34000,
  horseBest: 7800,
  horseTop: 1,
  tubeBest: 747,
  steamBest: 5000,
};
const MASTERS = Object.fromEntries(
  TEN.flatMap(k => [
    [k + '2', 1],
    [k + '2s', k === 'beach' ? 7600 : 77],
  ]),
);
/* somebody who has won everything too, but not as well. A horse race can only be won by coming first. */
const WORSE = {
  campTop: 96,
  twoTop: 7191,
  mileTop: 239,
  olyTop: 2,
  olyBest: 20951,
  crossTop: 2,
  crossBest: 1361,
  beachTop: 9999,
  ultraBest: 34001,
  horseBest: 7801,
  horseTop: 1,
  tubeBest: 748,
  steamBest: 5001,
};
const LOW = ['two', 'horse', 'tube', 'steam', 'oly', 'cross']; /* a smaller number is better at master level */
const WORSE_MASTERS = Object.fromEntries(
  TEN.flatMap(k => [
    [k + '2', 1],
    [k + '2s', MASTERS[k + '2s'] + (LOW.includes(k) ? 1 : -1)],
  ]),
);
const WON = [...TEN.filter(k => k !== 'beach'), ...TEN.map(k => k + '2')];

/* how the leaderboards show those, first for the challenge and then for its master level */
const SCORES = {
  steam: ['1:23:20', '0:01:17'],
  tube: ['74.7 seconds', '7.7 seconds'],
  horse: ['2:10:00', '0:01:17'],
  oly: ['Gold medal 3:29.50', '0:00.77'],
  cross: ['Gold medal 22:40', '1:17'],
  two: ['1:59:50', '0:01:17'],
  mile: ['240 points', '77 points'],
  ultra: ['9:26:40', '77% steady'],
  camp: ['97%', '77%'],
  beach: ['100.0 metres', '76.0 metres'],
};

const everywhere = {
  'the list of challenges in these tests is the same as in the game': async game => {
    const p = await game.open();
    const lists = await p.evaluate(() => ({
      CHALLENGE: Object.keys(CHALLENGE),
      PLAY: Object.keys(WR.PLAY),
      MASTER_CH: Object.keys(WR.MASTER_CH),
      'the leaderboard': [...document.querySelectorAll('#chalPick option')].map(o => o.value),
    }));
    for (const [name, list] of Object.entries(lists)) assert.deepEqual(list.sort(), [...TEN].sort(), name);
    return p;
  },
  'nothing is missing from what the game knows about each challenge': async game => {
    const p = await game.open();
    await p.runner(24, BESTS);
    const bad = await p.evaluate(() => {
      const bad = [],
        r = WR.S().runners[WR.S().active],
        need = (k, what, ok) => ok || bad.push(`${k} has no ${what}`),
        text = x => typeof x === 'string' && x.length > 1 && !/undefined|NaN/.test(x.replace(/data:[^"]*/g, ''));
      for (const [k, C] of Object.entries(CHALLENGE)) {
        const does = WR.PLAY[k];
        for (const x of ['name', 'short', 'about', 'invite', 'practise']) need(k, x, text(C[x]));
        if (C.prize) for (const x of ['how', 'preview', 'watch', 'next']) need(k, x, text(C[x]));
        need(k, 'price', C.T.cost > 0);
        need(k, 'wins', C.wins(r).length > 1 && C.wins(r).every(text));
        need(k, 'scores', Object.keys(C.scores).length);
        for (const h of Object.values({ ...C.scores, ...C.counts }))
          need(k, 'low or high', ['low', 'high'].includes(h[0]) && h[1] < h[2] + 1);
        need(k, 'music', WR.PARKSONGS[C.tune]);
        need(k, 'looks', Array.isArray(C.looks));
        need(k, 'buttons', document.getElementById(C.pad));
        need(k, 'fitness to win', BUILD.of[k]);
        need(k, 'master rules', WR.MASTER_RULES[k] && WR.MASTER_RULES[k][0]() === C.T);
        need(k, 'master notes', WR.MASTER_NOTES[k] && WR.MASTER_NOTES[k]().every(text));
        if (C.launch) for (const x of ['soon', 'outfit']) need(k, 'launch ' + x, text(C.launch[x]));
        for (const x of ['pic', 'scene', 'medal', 'score', 'shelf']) need(k, x, text(does[x](r)));
        for (const x of ['start', 'brief', 'says']) need(k, x, typeof does[x] === 'function');
        if (C.prize) need(k, 'cup', does.cup(r).length === 2 && does.cup(r).every(text));
        if (C.prize) need(k, 'party', typeof does.party === 'function');
        need(k, 'finish', does.did(r) === true);
      }
      /* the lists in ORDER only have challenges in them, once each */
      for (const [name, list] of Object.entries(ORDER)) {
        for (const k of list)
          if (!CHALLENGE[k] && !(name === 'practice' && ['vo2', 'long', 'lt'].includes(k))) bad.push(`${k} in ${name}`);
        if (new Set(list).size !== list.length) bad.push(`twice in ${name}`);
        CHALLENGE.brandNew = {};
        if (inOrder(name)[0] !== 'brandNew') bad.push(`a new one is not at the top of ${name}`);
        delete CHALLENGE.brandNew;
      }
      return bad;
    });
    assert.deepEqual(bad, []);
    /* every score that is kept is in BESTS above, so the tests below find out if it is lost or not shared */
    const scores = await p.evaluate(() => Object.values(CHALLENGE).flatMap(C => Object.keys(C.scores)));
    assert.deepEqual(scores.sort(), Object.keys(BESTS).sort());
    return p;
  },
  'the right keys work in each challenge, and turning the sound on again plays its own music': async game => {
    const p = await game.open({ live: true, apple: true }); /* an iPhone plays the music of a race as one track */
    await p.runner(24, BESTS);
    const KEYS = [
      ['horse', 'arrowup', 'U'],
      ['horse', ' ', 'D'],
      ['oly', 'k', 'D'],
      ['oly', 'arrowup', 'I'],
      ['cross', ' ', 'D'],
      ['tube', 's', 'S'],
      ['tube', 'arrowdown', 'D'],
      ['ultra', 'w', 'W'],
      ['camp', 'arrowup', 'D'],
      ['two', 'd', 'D'],
      ['mile', 'f', 'L'],
      ['mile', 'arrowright', 'R'],
    ];
    for (const [k, key, want] of KEYS) {
      const [foot, kind, tune] = await p.evaluate(
        ([k, key]) => {
          const tune = 'race-' + CHALLENGE[k].tune;
          let foot = '';
          WR.PLAY[k].start(true);
          WR.session().tap = x => (foot = x); /* as if the race had begun */
          document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
          WR.tape.made[tune] = { url: WR.countClip(), begins: 0 }; /* any sound will do */
          WR.tape.kind = '';
          for (let i = 0; i < 2; i++) document.getElementById('setSound').click();
          const kind = WR.tape.kind;
          delete WR.tape.made[tune];
          WR.go('shop');
          return [foot, kind, tune];
        },
        [k, key],
      );
      assert.equal(foot, want, `the ${key} key in ${k}`);
      assert.equal(kind, tune, `the music in ${k}`);
    }
    return p;
  },
  'the shop has every challenge, with its master level and its outfits': async game => {
    for (const [blocks, more] of [
      [24, { ...BESTS, train: MASTERS }],
      [
        0,
        {
          pts: 0,
          train: NOTHING,
          beachTop: undefined,
          olyTop: undefined,
          crossTop: undefined,
          horseTop: undefined,
          mileTop: undefined,
          twoTop: undefined,
        },
      ],
    ]) {
      const p = await game.open();
      await p.runner(blocks, more);
      await p.page('shop', '#tab-goals');
      for (const k of TEN) {
        assert.equal(await p.locator('#ch-' + k).count(), 1, `${k} is not under Challenges`);
        assert.equal(await p.locator(`#shelves [data-k=jump][data-id=${k}]`).count(), 1, `${k} is not in the trophies`);
        if (blocks)
          assert.equal(
            await p.locator(`#shelves [data-k=master][data-id=${k}]`).count(),
            1,
            `${k} has no master level`,
          );
      }
      assert.doesNotMatch(await p.words('#shelves'), /undefined|NaN/);
      if (blocks) assert.match(await p.words('#shelves'), /10 of 10 first trophies, and 10 of 10 master trophies/);
      await p.page('shop', '#tab-prizes');
      const prizes = (await p.words('#shelves')).toLowerCase();
      const outfits = await p.evaluate(() =>
        [STEAM_PRIZE, TUBE_PRIZE, HORSE_PRIZE, OLY_PRIZE, CROSS_PRIZE, TWO_PRIZE, MILE_PRIZE, ULTRA_PRIZE, CAMP_PRIZE]
          .map(a => a.outfit)
          .concat(Object.values(WR.MASTER_CH).map(m => m.out[0])),
      );
      assert.equal(outfits.length, 19);
      for (const o of outfits) assert.ok(prizes.includes(o.toLowerCase()), `the ${o} outfit is not under Prizes`);
      assert.deepEqual(p.errors, []);
      await p.done();
    }
  },
  'a save with everything in it is accepted, and nothing is dropped': async game => {
    const p = await game.open();
    await p.runner(24, { ...BESTS, train: MASTERS, owed2: { oly: 1 } });
    const [was, now] = await p.evaluate(() => {
      const r = WR.S().runners[WR.S().active];
      return [JSON.parse(JSON.stringify(r)), WR.tidySave(JSON.parse(JSON.stringify(r)))];
    });
    for (const k of Object.keys(BESTS)) assert.equal(now[k], was[k], k);
    assert.deepEqual(now.train, was.train);
    return p;
  },
  /* the bug that nearly lost a trophy: one was missing from the list that is used when two copies are joined */
  ...Object.fromEntries(
    [
      ['further on', 5],
      ['further behind', -1],
    ].map(([name, more]) => [
      `joining two copies keeps every trophy and best, when the one without them is ${name}`,
      async game => {
        const p = await game.open();
        await p.runner(24, { ...BESTS, rounds: 10, rev: 10, train: MASTERS });
        const code = await p.evaluate(
          ([more, bests]) => {
            const r = JSON.parse(JSON.stringify(WR.S().runners[WR.S().active]));
            r.rounds += more;
            r.rev += more;
            for (const k of bests) delete r[k];
            r.train = { vo2: 24, lt: 24, long: 24 };
            return WR.packSave(r);
          },
          [more, Object.keys(BESTS)],
        );
        const save = await p.evaluate(() => localStorage.getItem('word-runner-save') && JSON.stringify(WR.S()));
        const q = await game.open({ save, hash: '#save=' + encodeURIComponent(code) });
        await q.waitForFunction(() => /loaded/.test(document.getElementById('homeMsg').textContent));
        const now = await mine(q);
        for (const k of WON) assert.equal(now.train[k], 1, `the ${k} trophy is lost`);
        for (const k of TEN)
          assert.equal(now.train[k + '2s'], MASTERS[k + '2s'], `the best score in ${k} at master level is lost`);
        for (const k of Object.keys(BESTS)) assert.equal(now[k], BESTS[k], `${k} is lost`);
        await p.done();
        return q;
      },
    ]),
  ),
  /* the same, when both have won everything but one has better scores */
  ...Object.fromEntries(
    [true, false].map(here => [
      `joining two copies keeps the better of the two scores, when it is on ${here ? 'this phone' : 'the other one'}`,
      async game => {
        const better = { ...BESTS, train: MASTERS },
          worse = { ...WORSE, train: WORSE_MASTERS };
        const p = await game.open();
        await p.runner(24, { ...(here ? better : worse), rounds: 10, rev: 10 });
        const code = await p.evaluate(
          other => {
            const r = JSON.parse(JSON.stringify(WR.S().runners[WR.S().active]));
            const { train, ...rest } = other;
            Object.assign(r, rest);
            Object.assign(r.train, train);
            r.rounds += 5;
            r.rev += 5;
            return WR.packSave(r);
          },
          here ? worse : better,
        );
        const save = await p.evaluate(() => JSON.stringify(WR.S()));
        const q = await game.open({ save, hash: '#save=' + encodeURIComponent(code) });
        await q.waitForFunction(() => /loaded/.test(document.getElementById('homeMsg').textContent));
        const now = await mine(q);
        for (const k of Object.keys(BESTS)) assert.equal(now[k], BESTS[k], k);
        for (const k of TEN) assert.equal(now.train[k + '2s'], MASTERS[k + '2s'], `${k} at master level`);
        await p.done();
        return q;
      },
    ]),
  ),
  'other players can see every challenge that somebody has finished': async game => {
    const net = await online(game);
    const a = await net.phone();
    await a.runner(24, { ...BESTS, rounds: 9, train: MASTERS });
    await saveAs(a, 'Zebedee');
    const b = await net.phone();
    await b.runner(0, { races: [], train: NOTHING, beachTop: undefined });
    await go(b, 'board');
    for (const k of TEN)
      assert.equal(await b.locator(`#chalList [data-h=${k}]`).count(), 1, `${k} is not on the leaderboards`);
    await b.locator('#chalList [data-h=steam]').click();
    for (const k of TEN) {
      await b.selectOption('#chalPick', k);
      await b
        .waitForFunction(() => /Finished[\s\S]*Zebedee/.test(document.getElementById('chalAll').innerText), null, {
          timeout: 5000,
        })
        .catch(() => assert.fail(`nobody can see who has finished ${k}`));
      const table = await b.words('#chalAll');
      const [first, second] = SCORES[k];
      assert.ok(
        table.endsWith(`Finished Place Runner Score 1 Zebedee ${first}`),
        `the best score in ${k} is not shown: ${table}`,
      );
      assert.ok(
        table.includes(`Place Runner Score 1 Zebedee ${second} Finished`),
        `the best score in ${k} at master level is not shown: ${table}`,
      );
      assert.doesNotMatch(table, /undefined|NaN/);
    }
    /* and on that person's own page */
    await go(b, 'board');
    await b.locator('#best button', { hasText: 'Zebedee' }).first().click();
    await b.waitForSelector('#personAll:not([hidden])');
    await b.waitForFunction(() => document.querySelectorAll('#personChal .chalRow:not(.off)').length === 10);
    await net.end();
  },
};
module.exports = { checks: { ...pages, ...everywhere } };

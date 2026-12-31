/* DO THE VOICES AND SONGS ARRIVE? They are fetched after the page has appeared, and kept on the phone. Nothing may wait for them, and nothing may break if they never come.
   iPhones and iPads play sound in their own way: a whole track with the voice already mixed in. So most of these are done on both kinds of phone. */
const assert = require('assert/strict');
const { test } = require('./test.js');
const { fileOf, liveRef } = require('./lib.js');

const PHONES = [
  ['an iPhone', true],
  ['any other phone', false],
];
const VOICES = /^voices\//;
const COUNTDOWN = 6000; /* a little longer than it lasts */

const arrived = p => p.waitForFunction(() => Object.keys(WR.voices).length === 3);
/* the recordings that the page has started to play, as [samples a second, seconds]. The countdown has 22050 a second, and the other voices 16000. */
const listen = p =>
  p.evaluate(() => {
    window.heard = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...a) {
      /* the empty ones are only there to wake up the sound */
      if (this.buffer && this.buffer.duration > 0.1) heard.push([this.buffer.sampleRate, this.buffer.duration]);
      return start.apply(this, a);
    };
    const play = Audio.prototype.play;
    Audio.prototype.play = function () {
      heard.push([this.src, 0]);
      window.player = this;
      return play.apply(this);
    };
  });
/* how loud a track is, from one second to another */
const loudness = (p, url, from, to) =>
  p.evaluate(
    ([url, from, to]) => {
      const v = new DataView(window.tracks[url][0]);
      const rate = v.getUint32(24, true);
      let sum = 0;
      for (let i = Math.round(from * rate); i < to * rate; i++) sum += Math.abs(v.getInt16(44 + i * 2, true));
      return sum / ((to - from) * rate);
    },
    [url, from, to],
  );
/* opens the plan for the runner's next parkrun that has the song from Man v Horse, or for the next one that does not */
const planWith = (p, song) =>
  p.evaluate(song => {
    const r = WR.S().runners[WR.S().active];
    while ((WR.raceTune(r) === 'horse') !== song)
      r.races.push({ id: 'race' + r.races.length, c: WR.course(r).id, t: 1100, at: Date.now() });
    r.ready = true;
    WR.go('plan');
  }, song);
/* starts the steam train race, and waits until it is under way */
const startSteam = async p => {
  await p.evaluate(() => WR.openChallenge('steam', false));
  await p.click('#trGo');
  await p.waitForFunction(() => /Runners, get ready!/.test(document.getElementById('trShout').textContent));
  await p.waitForFunction(() => WR.session().peek().t > 0.5, null, { timeout: 15000 });
};

test('the page is ready before a voice is asked for', async ({ game }) => {
  const site = await game.site({ broken: VOICES });
  site.silent = true; /* the voices never answer, and the page does not mind */
  const p = await game.open({ site });
  await p.runner(18);
  for (let i = 0; i < 50 && !site.asked.some(f => VOICES.test(f)); i++) await p.waitForTimeout(100);
  const first = site.asked.findIndex(f => VOICES.test(f));
  assert.ok(first > site.asked.indexOf('game.js'), 'the voices come last');
  assert.equal(site.asked.slice(first).filter(f => f.endsWith('.js')).length, 0, 'no script comes after them');
});

test('no voices are fetched while the sound is off, and turning it on fetches them', async ({ game }) => {
  const site = await game.site();
  const first = await game.open({ site });
  await first.runner(18);
  await arrived(first);
  await first.page('settings');
  await first.locator('label[for=setSound]').click();
  site.asked = [];
  await first.reload();
  await first.waitForTimeout(1500);
  assert.deepEqual(
    site.asked.filter(f => VOICES.test(f)),
    [],
  );
  await first.page('settings');
  await first.locator('label[for=setSound]').click();
  await arrived(first);
  return first;
});

test('every voice that the game asks for is in the files', async ({ game }) => {
  const p = await game.open();
  await arrived(p);
  const have = await p.evaluate(() =>
    Object.fromEntries(
      Object.entries(WR.voices).map(([k, v]) => [
        k,
        [v.rate, Object.entries(v.clips).map(([c, s]) => [c, atob(s).length / 2 / v.rate])],
      ]),
    ),
  );
  assert.deepEqual(
    have.countdown[1].map(x => x[0]),
    ['0', '1', '2', '3'],
  );
  assert.deepEqual(
    have.jake[1].map(x => x[0]),
    ['run', 'scran'],
  );
  assert.deepEqual(
    have.tube[1].map(x => x[0]),
    ['a', 'b', 'c', 'd', 'gap', 'doors'],
  );
  for (const [k, [, clips]] of Object.entries(have))
    for (const [c, secs] of clips) assert.ok(secs > 0.2 && secs < 12, `${k} ${c} lasts ${secs} seconds`);
});

for (const [who, apple] of PHONES)
  test(`the countdown is spoken, on ${who}`, async ({ game }) => {
    const p = await game.open({ apple, live: true });
    await p.runner(18);
    await arrived(p);
    await listen(p);
    if (apple) {
      /* the voice is mixed into the tune */
      await p.evaluate(() => WR.openChallenge('steam', false));
      await p.waitForFunction(() => WR.tape.made['race-steam'], null, { timeout: 30000 });
      const { url, begins } = await p.evaluate(() => WR.tape.made['race-steam']);
      const loud = await loudness(p, url, begins, begins + 1);
      assert.ok(loud > 300, `the first words have a loudness of only ${loud}`);
      assert.ok(
        (await loudness(p, await p.evaluate(() => WR.countClip()), 0, 1)) > 300,
        'and in the countdown that stands in for it',
      );
      await p.click('#trGo');
      await p.waitForFunction(() => WR.tape.kind === 'race-steam' && !WR.tape.el.paused);
    } else {
      await startSteam(p);
      assert.equal((await p.evaluate(() => heard)).filter(x => x[0] === 22050).length, 4, 'all four lines');
    }
  });

for (const [who, apple] of PHONES)
  test(`the shouts are heard, on ${who}`, async ({ game }) => {
    const p = await game.open({ apple, live: true });
    await p.runner(18);
    await arrived(p);
    await p.click('header b'); /* phones only allow sound after a tap */
    await listen(p);
    for (const k of ['run', 'scran', 'a', 'doors', 'gap']) {
      await p.evaluate(k => WR.jakeCalls(k), k);
      const [what] = (await p.evaluate(() => heard)).at(-1);
      /* in a race they come one at a time. Safari's engine can stop for ever on Linux, even on an empty page, if a sound is changed for another one before it has begun. */
      if (apple) await p.waitForFunction(() => window.player.currentTime > 0.05);
      if (apple) assert.ok((await loudness(p, what, 0, 0.5)) > 100, k);
      else assert.equal(what, 16000, k);
    }
  });

for (const [who, apple] of PHONES)
  test(`the race goes on without the voices, and they come the next time, on ${who}`, async ({ game }) => {
    const site = await game.site({ broken: VOICES });
    const p = await game.open({ site, apple, live: true });
    await p.runner(18);
    await startSteam(p);
    await p.evaluate(() => ['run', 'a'].forEach(k => WR.jakeCalls(k)));
    assert.deepEqual(await p.evaluate(() => Object.keys(WR.voices)), []);
    if (apple) await p.waitForFunction(() => WR.tape.made['race-steam'], null, { timeout: 30000 });
    await p.click('#trStop');
    site.broken = null;
    await p.evaluate(() => {
      WR.tape.made = {};
      WR.openChallenge('steam', false);
    });
    await arrived(p);
    if (apple) {
      await p.waitForFunction(() => WR.tape.made['race-steam'], null, { timeout: 30000 });
      const { url, begins } = await p.evaluate(() => WR.tape.made['race-steam']);
      assert.ok((await loudness(p, url, begins, begins + 1)) > 300, 'the tune is made again, with the voice');
    }
  });

for (const [who, apple] of PHONES)
  test(`the race goes on when the voices are very slow, on ${who}`, async ({ game }) => {
    const site = await game.site({ broken: VOICES });
    site.silent = true;
    const p = await game.open({ site, apple, live: true });
    await p.runner(18);
    await startSteam(p);
    if (apple)
      await p.waitForFunction(() => WR.tape.made['race-steam'] && WR.tape.kind === 'race-steam', null, {
        timeout: 30000,
      });
  });

for (const [who, apple] of PHONES)
  test(`the song from Man v Horse is played at the parkruns that have it, on ${who}`, async ({ game }, info) => {
    test.skip(
      apple && info.project.name.startsWith('safari'),
      'Safari on Linux cannot always load a track this long. The game then plays its music in the other way, which this does not wait for.',
    );
    const site = await game.site();
    const p = await game.open({ site, apple, live: true });
    await p.runner(18, { races: [] });
    await arrived(p);
    await p.click('header b');
    await listen(p);
    for (const song of [false, true, false]) {
      await p.evaluate(() => (heard.length = 0));
      await planWith(p, song);
      assert.equal(/Feed the Beasts/.test(await p.words('#sky')), song, 'the plan says which song it is');
      /* the player reads the page for a while, and the song is got ready */
      if (song && !apple) await p.waitForFunction(() => WR.songs.horse.buf, null, { timeout: 20000 });
      if (apple)
        await p.waitForFunction(k => Object.keys(WR.tape.made).some(x => (x === 'race-horse') === k), song, {
          timeout: 30000,
        });
      await p.click('#toLine');
      if (apple) {
        await p.waitForFunction(() => WR.tape.kind && !WR.tape.el.paused, null, { timeout: 15000 });
        assert.equal(await p.evaluate(() => WR.tape.kind === 'race-horse'), song);
      } else {
        await p.waitForTimeout(COUNTDOWN);
        assert.equal((await p.evaluate(() => heard)).filter(x => x[1] > 60).length, song ? 1 : 0, 'the recording');
      }
      await p.click('#skip');
      await p.waitForSelector('#result:not([hidden])');
    }
    assert.equal(site.asked.filter(f => f === 'horse.mp3').length, 1, 'the song is fetched once');
  });

for (const [who, apple] of PHONES)
  test(`the New Year’s Swim and its party have a song of their own, on ${who}`, async ({ game }, info) => {
    test.skip(apple && info.project.name.startsWith('safari'), 'the same as in the test above');
    const site = await game.site();
    const p = await game.open({ site, apple, live: true, at: '2027-01-01T12:00:00Z' });
    await p.runner(18);
    await arrived(p);
    const sung = id =>
      apple
        ? p.waitForFunction(
            k => WR.tape.kind === 'race-' + k && WR.tape.made['race-' + k].file && !WR.tape.el.paused,
            id,
          )
        : p.waitForFunction(k => WR.jam()?.part === 'file' && WR.jam().src.buffer === WR.songs[k].buf, id);
    await p.evaluate(() => WR.openChallenge('swim', false));
    /* the player reads the page for a while */
    await p.waitForFunction(k => (k ? WR.tape.made['race-swim'] : WR.songs.swim.buf), apple, { timeout: 30000 });
    await p.click('#trGo');
    await p.waitForFunction(() => WR.session().peek().t > 0.2, null, { timeout: 15000 });
    await sung('swim');
    /* moves on the beat get a note, and moves between two beats do not */
    const move = late =>
      p.evaluate(
        late =>
          new Promise(done => {
            const g = WR.session(),
              beat = SWIM.bar / 4,
              [notes, moves] = [g.notes, g.moves];
            let last = -1;
            const look = () => {
              const { t, line } = g.peek(),
                n = Math.floor(t / beat - late);
              if (n > last && t / beat - late - n < 0.1 && last !== -1) g.tap(line > 1 ? 'U' : 'N');
              if (n > last) last = n;
              if (g.moves - moves < 4) return requestAnimationFrame(look);
              done(g.notes - notes);
            };
            look();
          }),
        late,
      );
    assert.ok((await move(0)) >= 3, 'moves on the beat');
    assert.equal(await move(0.5), 0, 'moves between two beats');
    await p.click('#trStop');
    await p.evaluate(() => WR.PLAY.swim.party());
    if (apple) await p.waitForFunction(() => WR.tape.made['race-swimparty'], null, { timeout: 30000 });
    await sung('swimparty');
    assert.match(await p.innerText('#finT'), /iPad Eyes/);
    assert.deepEqual(site.asked.filter(f => f.endsWith('.mp3')).sort(), ['swim-party.mp3', 'swim.mp3']);
  });

test('a parkrun goes on without the song if it cannot be fetched', async ({ game }) => {
  const site = await game.site({ broken: /\.mp3$/ });
  const p = await game.open({ site, apple: false, live: true });
  await p.runner(18);
  await p.click('header b');
  await planWith(p, true);
  await p.click('#toLine');
  await p.waitForTimeout(COUNTDOWN);
  assert.ok(!(await p.evaluate(() => WR.songs.horse.buf)), 'the song never came');
  assert.equal(await p.evaluate(() => WR.jam().part), 'song', 'the game plays the tune itself');
  await p.click('#skip');
  await p.waitForSelector('#result:not([hidden])');
});

test('voices and songs are fetched once, and a new release does not fetch them again', async ({ game }) => {
  const site = await game.site({ github: true });
  const p = await game.open({ site, apple: false, keeps: true, live: true });
  const visit = async () => {
    await p.runner(18);
    await arrived(p);
    await p.evaluate(() => WR.openChallenge('horse', false));
    await p.waitForFunction(() => WR.songs.horse.buf, null, { timeout: 20000 });
  };
  await visit();
  const big = f => VOICES.test(f) || f.endsWith('.mp3');
  assert.deepEqual(site.asked.filter(big).sort(), [
    'horse.mp3',
    'voices/countdown.json',
    'voices/jake.json',
    'voices/tube.json',
  ]);
  site.asked = [];
  site.release++;
  await p.reload();
  await visit();
  assert.ok(site.asked.includes('game.js'), 'the scripts were fetched again');
  assert.deepEqual(site.asked.filter(big), []);
});

test('a voice or a song that has changed has a new number, or phones would keep the old one', async () => {
  const live = liveRef();
  const list = ref =>
    new Map(
      [...String(fileOf('game.js', ref)).matchAll(/['"]([\w/-]+\.(?:mp3|json))\?v=(\d+)['"]/g)].map(m => [m[1], +m[2]]),
    );
  const now = list();
  assert.ok(now.size >= 6, 'they all have a number');
  for (const f of now.keys()) assert.ok(fileOf(f), `${f} is missing`);
  if (!live) return;
  assert.ok(list(live).size >= 6, 'the live version has them too');
  for (const [f, v] of list(live))
    if (now.has(f) && !fileOf(f).equals(fileOf(f, live)))
      assert.ok(now.get(f) > v, `${f} changed, so its number has to be more than ${v}`);
});

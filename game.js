/* THE GAME: questions, saving, the shop, the race, the leaderboard and the progress page */
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, m => '&#' + m.charCodeAt(0) + ';');
  const mmss = t => {
    t = Math.floor(t);
    return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
  };
  const shuffle = a => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const pickOne = a => a[Math.floor(Math.random() * a.length)];
  const day = d => {
    const x = new Date(d),
      o = { day: 'numeric', month: 'short' };
    if (x.getFullYear() !== new Date().getFullYear()) o.year = 'numeric';
    return x.toLocaleDateString('en-GB', o);
  };

  /* ---------- questions ---------- */
  const hash = s => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return (h >>> 0).toString(36);
  };
  const Q = {};
  /* the question sets a runner can switch between on the main screen. Each keeps its own level, unfinished round and progress. */
  const SETS = {
    en: {
      name: '11+ English',
      about: 'Grammar, punctuation, vocabulary, spelling, techniques and reading.',
      ask: 'Answer 10 questions',
      topics: TOPICS,
    },
    y6m: {
      name: '11+ Maths',
      about: 'Year 6 entrance exam maths: calculation, fractions, ratio, sequences, shape, data and puzzles.',
      ask: 'Grab a pen and paper, then answer 10 maths questions',
      topics: MATHS6,
    },
    acc: {
      name: 'GCSE: A Christmas Carol',
      about: 'Plot, characters, quotations, themes, methods, context and exam skills.',
      ask: 'Answer 10 questions on A Christmas Carol',
      topics: CAROL,
    },
    y9m: {
      name: 'Year 9 Maths',
      about:
        'Number, algebra, graphs, ratio, shape, probability and challenge problems, with stretch for strong students.',
      ask: 'Grab a pen and paper, then answer 10 maths questions',
      topics: MATHS,
    },
    gk: {
      name: 'General Knowledge',
      about:
        'For teenagers and adults: UK and world news of the last few years, sport, film and TV, music, books and art, science, technology, history, geography and everyday life.',
      ask: 'Answer 10 general knowledge questions',
      topics: GENERAL,
    },
    sn: {
      name: 'Science and Nature',
      about:
        'Space, animals, dinosaurs, medicine, technology and the planet. More than half is about discoveries since 2021.',
      ask: 'Answer 10 science and nature questions',
      topics: SCIENCE,
    },
    es: {
      name: 'Spanish',
      about: 'For Years 7 to 9: useful words both ways, everyday phrases, verbs and short conversations.',
      ask: 'Answer 10 Spanish questions',
      topics: SPANISH,
    },
    geo: {
      name: 'GCSE Geology',
      about:
        'Matched to the Eduqas GCSE: minerals, rocks, fossils, plate tectonics, deep time, climate, planets, hazards and resources, with fieldwork and maths.',
      ask: 'Answer 10 geology questions',
      topics: GEOLOGY,
    },
    fr: {
      name: 'GCSE French',
      about:
        'Higher tier, for Year 11 and a grade 9: vocabulary both ways, every tense, pronouns, translation both ways, reading, false friends and a little extra.',
      ask: 'Answer 10 French questions',
      topics: FRENCH,
    },
  };
  const TOPIC = { ...TOPICS, ...CAROL, ...MATHS, ...MATHS6, ...GENERAL, ...SCIENCE, ...SPANISH, ...GEOLOGY, ...FRENCH },
    setOf = r => (SETS[r.set] ? r.set : 'en');
  for (const [set, { topics }] of Object.entries(SETS))
    for (const [topic, T] of Object.entries(topics))
      for (const l of T.rows.trim().split('\n')) {
        const [lv, q, a, x, y, z, why] = l.split('|'),
          id = hash(q + a),
          [ask, line] = q.split(' // ');
        Q[id] = {
          id,
          set,
          topic,
          lv: 'emh'.indexOf(lv),
          ask,
          line: line && line[0] === '@' ? PASSAGES[line.slice(1)] : line,
          a,
          wrong: [x, y, z],
          why,
        };
      }
  const BANK = {},
    KEYS = {};
  for (const k in SETS) {
    BANK[k] = Object.values(Q).filter(q => q.set === k);
    KEYS[k] = Object.keys(SETS[k].topics);
  }
  /* missed questions from the set in use */
  const missedOf = r => Object.keys(r.missed).filter(k => Q[k] && Q[k].set === setOf(r));
  /* how many times a runner has been through a whole set. Before there was more than one set it was counted in laps alone. */
  const lapsOf = r => r.lapped || (r.laps ? { en: r.laps } : {});
  const rich = s =>
    esc(s)
      .replace(/_{4}/g, '\u0001')
      .replace(/_([^_]+)_/g, '<u>$1</u>')
      // eslint-disable-next-line no-control-regex -- it stands for a gap, just above
      .replace(/\u0001/g, '<span aria-label="gap">______</span>')
      .replace(
        /[\u2070\u00b9\u00b2\u00b3\u2074-\u2079\u207b\u02e3]+/g,
        t =>
          `<sup>${[...t].map(c => '0123456789\u2212x'['\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079\u207b\u02e3'.indexOf(c)]).join('')}</sup>`,
      ); // powers, drawn large enough to read

  /* ---------- saving ----------
   Every runner is one record. rev goes up with each save, so the newest copy wins; race results from both copies are kept. */
  const KEY = 'word-runner-save';
  let S = { v: 1, active: null, runners: {}, friends: {}, gone: {}, mute: false },
    dirty = new Set(),
    timer = 0,
    busy = false,
    cloudNote = 'Saved on this device.';
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.v === 1) S = { ...S, ...s };
  } catch {}
  /* the real results in settings.js go on every board; a higher rev there replaces the saved copy */
  for (const p of REAL)
    if ((delete S.friends[p.was], p.off)) delete S.friends[p.id];
    else if (!S.gone[p.id] && !(S.friends[p.id] && S.friends[p.id].rev >= p.rev))
      S.friends[p.id] = {
        v: 1,
        friend: true,
        real: true,
        id: p.id,
        fid: p.fid,
        rev: p.rev,
        name: p.name,
        races: p.results
          .trim()
          .split(/,\s*/)
          .map((l, i) => {
            const [d, c, t] = l.split(' '),
              [m, s] = t.split(':');
            return { id: 'real' + i, c, t: m * 60 + +s, at: Date.parse(d + '-02T12:00Z') + i };
          }),
      };
  const me = () => S.runners[S.active];
  /* friends are results pasted in from codes. They are saved beside the runners but cannot be played.
   One marked real holds somebody's true parkrun results: only its Remove button clears it, not a reset. */
  let noSave = false,
    online = false,
    settled = false; // noSave: this browser refused to keep the save. settled: it is known whether online saving is there.
  const local = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
      noSave = false;
    } catch {
      noSave = true;
    }
  };
  /* ask the browser not to tidy the save away. Firefox would show a question, so it is left alone there. */
  const holdOn = () => {
    try {
      if (!/firefox/i.test(navigator.userAgent)) navigator.storage.persist().catch(() => {});
    } catch {}
  };
  const save = r => {
    if (r) {
      r.rev++;
      dirty.add(r.id);
      if (S.runners[r.id]) keyOf(r.id);
    }
    local();
    queue();
  };

  /* ---------- online saving ----------
   Each runner has a personal code, made on their own device. It opens that runner anywhere, so nobody needs an account.
   S.keys: the codes. S.vers: the online version this device last saw. S.sent: the rev it last sent. */
  const LETTERS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ',
    HOME = location.origin + location.pathname.replace(/index\.html$/, '');
  const makeKey = () => {
    let k = '';
    while (k.length < 12)
      for (const b of crypto.getRandomValues(new Uint8Array(24))) if (b < 248 && k.length < 12) k += LETTERS[b % 31];
    return k;
  };
  const keyOf = id => {
    S.keys = S.keys || {};
    return S.keys[id] || (S.keys[id] = makeKey());
  };
  const showKey = k => k.match(/.{4}/g).join('-');
  /* finds a personal code in a link, a message or something typed by hand */
  const findKey = text => {
    const t = String(text).trim(),
      m =
        t.match(/[#&?]me=([\w-]+)/) ||
        t.match(
          /(?:^|\s)([2-9A-HJKMNP-Za-hjkmnp-z]{4}[- ][2-9A-HJKMNP-Za-hjkmnp-z]{4}[- ][2-9A-HJKMNP-Za-hjkmnp-z]{4})(?:$|\s)/,
        ),
      k = (m ? m[1] : t).replace(/[\s-]/g, '').toUpperCase();
    return /^[2-9A-HJKMNP-Z]{12}$/.test(k) ? k : null;
  };
  const cloudOn = !!(CLOUD.url && CLOUD.key);
  const rpc = async (name, args = {}, leaving = false) => {
    const stop = new AbortController(),
      t = setTimeout(() => stop.abort(), 15000),
      body = JSON.stringify(args);
    try {
      const a = await fetch(`${CLOUD.url}/rest/v1/rpc/${name}`, {
        method: 'POST',
        headers: { apikey: CLOUD.key, 'content-type': 'application/json' },
        body,
        signal: stop.signal,
        keepalive: leaving && body.length < 6e4,
      });
      if (!a.ok) throw new Error('cloud ' + a.status);
      return await a.json();
    } finally {
      clearTimeout(t);
    }
  };
  const worth = r => r.rounds || r.races.length || Object.keys(r.seen).length;
  const queue = () => {
    if (cloudOn && pulled && !timer && dirty.size) timer = setTimeout(flush, 1500);
  };
  let pulled = false;
  /* gives a runner a new id when its old one belongs to another code: it was loaded from an old backup message */
  const renew = r => {
    const old = r.id,
      id = newRunner('x').id;
    delete S.runners[old];
    r.from = old;
    r.id = id;
    S.runners[id] = r;
    if (S.active === old) S.active = id;
    const f = faceOf(old);
    if (f) {
      setFace(id, f);
      setFace(old, null);
    }
    if (S.keys) delete S.keys[old];
    if (S.vers) delete S.vers[old];
    dirty.delete(old);
    dirty.add(id);
    keyOf(id);
    local();
  };
  const flush = async leaving => {
    clearTimeout(timer);
    timer = 0;
    if (busy || !cloudOn || !pulled) return;
    busy = true;
    let again = 0;
    try {
      while (dirty.size && again++ < 40) {
        const id = [...dirty][0],
          r = S.runners[id],
          rev = r && r.rev;
        if (!r) {
          if (S.gone[id] && S.keys && S.keys[id]) {
            await rpc('wr_remove', { p_id: id, p_key: S.keys[id] });
            delete S.keys[id];
            local();
          }
          dirty.delete(id);
          continue;
        }
        if (!worth(r)) {
          dirty.delete(id);
          continue;
        }
        const got = await rpc(
          'wr_save',
          {
            p_id: id,
            p_key: keyOf(id),
            p_ver: (S.vers || {})[id] || 0,
            p_name: r.name,
            p_results: resultsOf(r),
            p_data: r,
            p_hidden: !!r.hide,
          },
          leaving === true,
        );
        if (got.taken) {
          if (S.runners[id]) renew(S.runners[id]);
          continue;
        }
        if (got.gone) {
          merge(id, '{"gone":true}');
          delete S.keys[id];
          dirty.delete(id);
          local();
          if (me()) continue;
          go('home');
          continue;
        }
        if (got.conflict) {
          S.vers = { ...S.vers, [id]: got.ver };
          merge(id, JSON.stringify(tidySave(got.data)));
          if (S.runners[id]) S.runners[id].rev++;
          dirty.add(id);
          local();
          continue;
        }
        if (!got.ok) throw new Error(got.error || 'busy');
        S.vers = { ...S.vers, [id]: got.ver };
        S.sent = { ...S.sent, [id]: rev };
        if (!S.runners[id] || S.runners[id].rev === rev) dirty.delete(id);
        local();
        isOnline();
      }
    } catch {
      cloudNote = 'Saved on this device. It will be saved online as soon as the connection is back.';
      clearTimeout(timer);
      timer = setTimeout(flush, 20000);
    }
    busy = false;
    note();
    if (!timer) queue();
    picWaiting();
  };
  const isOnline = () => {
    cloudNote = 'Saved online.';
    if (!online) {
      online = true;
      keep();
    }
  };
  const note = () => {
    $('cloud').textContent = $('saveNote').textContent =
      noSave && !online
        ? 'This browser is not keeping your progress. Send yourself a backup from the Settings page before you close the game.'
        : cloudNote;
  };
  /* r.named: when the runner last changed their name. The newest name wins wherever two copies of a runner meet. */
  const newName = (a, b) => {
    const x = (b.named || 0) > (a.named || 0) ? b : a;
    return { name: x.name, ...(x.named ? { named: x.named } : {}) };
  };
  /* What has been won stays won. Wherever two copies of a runner meet, the trophies and the best scores of both are kept, and everything else comes from the one that is kept. LESS: a smaller number is better. MORE: a bigger one is. */
  const LESS = [
      'olyTop',
      'crossTop',
      'horseTop',
      'twoTop',
      'olyBest',
      'crossBest',
      'ultraBest',
      'horseBest',
      'tubeBest',
      'steamBest',
    ],
    MORE = ['tens', 'nines', 'beach', 'beachTop', 'beachRuns', 'campTop', 'mileTop', 'horseTries'];
  const joinWins = (keep, other) => {
    const r = { ...keep, train: { ...keep.train } },
      a = r.train,
      b = other.train,
      most = (o, k, x, less) => {
        if (x && (!o[k] || (less ? x < o[k] : x > o[k]))) o[k] = x;
      };
    for (const k of LESS) most(r, k, other[k], true);
    for (const k of MORE) most(r, k, other[k]);
    for (const [k, M] of Object.entries(MASTER_CH)) {
      if (b[k] && !a[k]) {
        a[k] = 1;
        delete r['owed' + k[0].toUpperCase() + k.slice(1)];
      }
      if (b[k + '2'] && !a[k + '2']) {
        a[k + '2'] = 1;
        if (r.owed2) {
          r.owed2 = { ...r.owed2 };
          delete r.owed2[k];
        }
      }
      most(a, k + '2s', b[k + '2s'], M.low);
    }
    return r;
  };
  const winList = r =>
    [...LESS, ...MORE].map(k => r[k] || 0).join() +
    Object.keys(MASTER_CH)
      .map(k => [k, k + '2', k + '2s'].map(q => r.train[q] || 0))
      .join();
  const merge = (id, json) => {
    if (REAL.some(p => (p.off && p.id === id) || p.was === id)) return; // taken off every board, or an old copy
    let n;
    try {
      n = JSON.parse(json);
    } catch {
      return;
    }
    if (S.gone[id]) {
      if (!n.gone) dirty.add(id);
      return;
    }
    if (n.gone) {
      S.gone[id] = 1;
      setFace(id, null);
      delete S.runners[id];
      delete S.friends[id];
      if (S.active === id) S.active = Object.keys(S.runners)[0] || null;
      return;
    }
    if (n.v !== 1) return;
    if (n.friend) {
      const o = S.friends[id];
      if (!o || n.rev > o.rev) S.friends[id] = n;
      else if (o.rev > n.rev) dirty.add(id);
      return;
    }
    const o = S.runners[id];
    if (!o) {
      S.runners[id] = n;
      return;
    }
    /* questions answered, leaving out one that is still on the screen */
    const did = q => Object.keys(q.seen).filter(k => !(q.cur && q.cur.q === k && !q.cur.done));
    const ids = q =>
      q.races
        .map(x => x.id)
        .sort()
        .join() + did(q).length;
    if (n.rev === o.rev && ids(n) === ids(o) && winList(n) === winList(o)) return;
    const all = {};
    (n.rev > o.rev ? [...o.races, ...n.races] : [...n.races, ...o.races]).forEach(x => (all[x.id] = x));
    const races = Object.values(all).sort((a, b) => a.at - b.at);
    const playing = id === S.active && ['quiz', 'race', 'sum', 'track'].includes(view),
      keep = playing || o.rev >= n.rev ? o : n;
    /* questions learnt or missed on either device count on both */
    const other = keep === o ? n : o,
      seen = { ...keep.seen },
      missed = { ...keep.missed };
    if ((o.laps || 0) === (n.laps || 0))
      did(other).forEach(k => {
        if (!seen[k]) {
          seen[k] = 1;
          if (other.missed[k]) missed[k] = other.missed[k];
        }
      });
    S.runners[id] = {
      ...joinWins(keep, other),
      ...newName(keep, other),
      races,
      seen,
      missed,
      streak: joinStreak(o.streak, n.streak),
      dq: joinDays(o.dq, n.dq),
      rev: Math.max(o.rev, n.rev),
    };
    /* write back only when the online copy is missing something, so two open devices settle down */
    if (
      races.length !== n.races.length ||
      did(S.runners[id]).length > did(n).length ||
      S.runners[id].name !== n.name ||
      winList(S.runners[id]) !== winList(n)
    ) {
      S.runners[id].rev++;
      dirty.add(id);
    } else if (o.rev > n.rev) dirty.add(id);
  };
  /* ---------- the shared leaderboard ----------
   Everybody's results come from the online store. board.js holds the results from before the game had one. */
  let shared = {};
  const FID = /^r[a-z0-9]{6,20}$/;
  /* what the leaderboard needs to know about a runner: their best at every parkrun and their last ten races */
  const resultsOf = r => {
    const pick = new Map();
    for (const x of r.races) {
      const b = pick.get(x.c);
      if (!b || x.t < b.t) pick.set(x.c, x);
    }
    const keep = new Map([...pick.values(), ...r.races.slice(-10)].map(x => [x.id, x]));
    return [...keep.values()].sort((a, b) => a.at - b.at).map(x => [x.id, x.c, x.t, x.at]);
  };
  const readShared = (fid, json) => {
    try {
      const [name, list] = JSON.parse(json);
      if (!FID.test(fid) || typeof name !== 'string' || !name.trim() || !Array.isArray(list)) return null;
      const races = list
        .slice(0, 60)
        .filter(
          x =>
            Array.isArray(x) &&
            /^[a-z0-9]{4,20}$/.test(x[0]) &&
            [...COURSES, ...PLACES].some(c => c.id === x[1]) &&
            Number.isInteger(x[2]) &&
            x[2] > TIMES.fast &&
            x[2] < TIMES.slow &&
            x[3] > 1.7e12 &&
            x[3] < Date.now() + 1728e5,
        )
        .map(x => ({ id: x[0], c: x[1], t: x[2], at: x[3] }));
      return races.length ? { id: 's' + fid, fid, name: name.trim().slice(0, 16), races } : null;
    } catch {
      return null;
    }
  };
  /* the copy stored with the game (board.js) is there for everybody. Online results take the place of the same runner's here. */
  const stored = () =>
    Object.fromEntries(
      BOARD.people.map(([fid, ...rest]) => [fid, readShared(fid, JSON.stringify(rest))]).filter(x => x[1]),
    );
  shared = stored();
  let boardAt = 0;
  const readBoardOnline = async () => {
    if (!cloudOn || Date.now() - boardAt < 8000) return;
    boardAt = Date.now();
    try {
      const list = await rpc('wr_board');
      if (!Array.isArray(list)) return;
      const all = stored();
      for (const p of list) {
        const x = readShared(p[0], JSON.stringify(p.slice(1)));
        if (x) all[p[0]] = x;
        else delete all[p[0]];
      }
      shared = all;
      if (view === 'board') board();
    } catch {
      boardAt = 0;
    }
  };
  /* own results first, then everybody else. Two entries that share a race are the same runner, so they become one line. */
  const boardAll = () => {
    const all = [...Object.values(S.runners), ...Object.values(S.friends)];
    for (const s of Object.values(shared)) {
      const ids = new Set(s.races.map(x => x.id)),
        i = all.findIndex(
          r => r.id === s.fid || r.fid === s.fid || r.from === s.fid || (!r.real && r.races.some(x => ids.has(x.id))),
        );
      if (i < 0) {
        if (!S.gone[s.fid] && !(S.hide && S.hide[s.fid])) all.push(s);
      } else {
        const had = new Set(all[i].races.map(x => x.id)),
          more = s.races.filter(x => !had.has(x.id));
        if (all[i].id !== s.fid && !all[i].real && all[i].name !== s.name) all[i] = { ...all[i], name: s.name };
        if (more.length) all[i] = { ...all[i], races: [...all[i].races, ...more].sort((a, b) => a.at - b.at) };
      }
    }
    return all;
  };

  /* the same game open in two tabs: take in what the other one saved, so neither writes over the other */
  addEventListener('storage', e => {
    if (e.key !== KEY || !e.newValue) return;
    try {
      const o = JSON.parse(e.newValue);
      if (!o || o.v !== 1) return;
      for (const id of Object.keys(o.gone || {})) if (!S.gone[id]) merge(id, '{"gone":true}');
      for (const r of [...Object.values(o.runners || {}), ...Object.values(o.friends || {})])
        merge(r.id, JSON.stringify(r));
      S.backed = { ...S.backed, ...o.backed };
      S.keys = { ...S.keys, ...o.keys };
      S.vers = { ...S.vers, ...o.vers };
      S.sent = { ...S.sent, ...o.sent };
      if (['home', 'bank', 'board', 'report'].includes(view)) go(S.active || view === 'board' ? view : 'hello');
    } catch {}
  });
  const settle = () => {
    if (!settled) {
      settled = true;
      note();
      keep();
    }
  };
  /* brings in what other devices saved. A runner this device has never sent, or has changed since, goes out afterwards. */
  let pulling = false,
    pulledAt = 0;
  const pull = async () => {
    if (!cloudOn || pulling) return;
    pulling = true;
    try {
      for (const id of Object.keys(S.runners)) {
        const k = keyOf(id);
        if (!(S.vers || {})[id]) {
          dirty.add(id);
          continue;
        }
        const got = await rpc('wr_load', { p_key: k });
        if (!S.runners[id]) continue;
        if (!got) {
          S.vers = { ...S.vers, [id]: 0 };
          dirty.add(id);
        } else if (got.gone) {
          merge(id, '{"gone":true}');
          delete S.keys[id];
        } else if (got.ver !== S.vers[id]) {
          merge(id, JSON.stringify(tidySave(got.data)));
          S.vers = { ...S.vers, [id]: got.ver };
          if (S.runners[id].rev === got.data.rev && !dirty.has(id)) S.sent = { ...S.sent, [id]: got.data.rev };
        }
        if (S.runners[id] && (S.sent || {})[id] !== S.runners[id].rev) dirty.add(id);
        else isOnline();
      }
      for (const id of Object.keys(S.keys || {})) if (S.gone[id]) dirty.add(id);
      pulledAt = Date.now();
      if (!S.active || !S.runners[S.active]) S.active = Object.keys(S.runners)[0] || null;
      local();
      if (['home', 'bank', 'board', 'report'].includes(view)) go(S.active || view === 'board' ? view : 'hello');
    } catch {
      cloudNote = 'Saved on this device. It will be saved online as soon as the connection is back.';
      Object.keys(S.runners).forEach(id => dirty.add(id));
    }
    pulled = true;
    pulling = false;
    note();
    queue();
    settle();
  };
  /* opens a runner from a personal code. Gives what went wrong, or nothing. */
  /* A copy of a runner is made when an old backup is loaded on a second device. Once the real one is opened here, the two become one: races and learnt
   questions from both are kept, the rest comes from whichever has got further, and the copy is taken off the website. */
  const joinCopies = id => {
    for (const c of Object.values(S.runners).filter(x => x.id !== id && x.from === id)) {
      const o = S.runners[id],
        on = c.rounds > o.rounds,
        main = on ? c : o,
        other = on ? o : c,
        all = {};
      [...o.races, ...c.races].forEach(x => (all[x.id] = x));
      const seen = { ...other.seen, ...main.seen },
        missed = { ...main.missed };
      for (const q of Object.keys(other.missed)) if (!main.seen[q]) missed[q] = other.missed[q];
      const { from, ...keepIt } = joinWins(main, other);
      S.runners[id] = {
        ...keepIt,
        ...newName(keepIt, other),
        ...(o.from ? { from: o.from } : {}),
        id,
        seen,
        missed,
        streak: joinStreak(o.streak, c.streak),
        dq: joinDays(o.dq, c.dq),
        races: Object.values(all).sort((a, b) => a.at - b.at),
        rev: Math.max(o.rev, c.rev) + 1,
      };
      dirty.add(id);
      let f = null;
      try {
        f = localStorage.getItem(faceKey(c.id));
      } catch {}
      if (f && isPic(f) && !faceOf(id)) setFace(id, f);
      setFace(c.id, null);
      delete S.runners[c.id];
      S.gone[c.id] = 1;
      dirty.add(c.id);
    }
  };
  /* every personal link in a message, in order */
  const findKeys = text => {
    const many = [...String(text).matchAll(/[#&?]me=([\w-]+)/g)].map(m => findKey('#me=' + m[1])).filter(Boolean);
    if (many.length) return [...new Set(many)];
    const k = findKey(text);
    return k ? [k] : [];
  };
  const openKeys = async keys => {
    const names = [];
    let bad = '';
    for (const k of keys) {
      const b = await openKey(k);
      if (b) bad = b;
      else names.push(me().name);
    }
    if (names.length > 1) $('homeMsg').textContent = `Welcome back! ${listed(names)} are ready to run.`;
    return names.length ? '' : bad;
  };
  /* which of these runners are on the website already, but not opened on this device with their own code */
  const onSite = async list => {
    const ids = list.filter(Boolean);
    if (!cloudOn || !ids.length) return [];
    try {
      const got = await rpc('wr_here', { p_ids: ids.slice(0, 20) });
      return Array.isArray(got) ? got : [];
    } catch {
      return [];
    }
  };
  let hereCodes = [],
    hereIds = [];
  const hereShow = (names, codes, ids) => {
    hereCodes = codes;
    hereIds = ids;
    const many = names.length > 1;
    $('hereP').textContent = codes.length
      ? `${listed(names)} ${many ? 'have' : 'has'} already moved to this website. To carry on here, open the personal ${many ? 'links' : 'link'}, so everything stays in one place.`
      : `This device has its own copy of ${listed(names)}. Open the personal ${many ? 'links' : 'link'} to join ${many ? 'them' : 'it'} up, and nothing will be lost.`;
    $('hereSkip').textContent = codes.length ? 'I have lost the link' : 'Not now';
    $('hereMsg').textContent = '';
    $('hereIn').value = '';
    $('hereCard').hidden = false;
    $('hereCard').scrollIntoView({ block: 'nearest' });
  };
  /* loads old backups. Any runner already on the website is held back, because loading it again would make a second copy. */
  const loadSaves = async codes => {
    const read = [];
    for (const c of codes) {
      const got = await readSave(c);
      if (got.r) read.push({ c, r: got.r });
    }
    const site = new Set(await onSite(read.filter(x => !sameRunner(x.r)).map(x => x.r.id))),
      held = read.filter(x => !sameRunner(x.r) && site.has(x.r.id)),
      free = read.filter(x => !held.includes(x));
    if (free.length) await putAll(free.map(x => x.c));
    if (held.length)
      hereShow(
        held.map(x => x.r.name),
        held.map(x => x.c),
        [],
      );
    return read.length > 0;
  };
  const findCopies = async () => {
    const list = Object.values(S.runners).filter(r => r.from && !(S.copyOk || {})[r.id]);
    if (!list.length) return;
    const site = new Set(await onSite(list.map(r => r.from))),
      mine = list.filter(r => site.has(r.from) && !S.runners[r.from]);
    if (mine.length && $('hereCard').hidden)
      hereShow(
        mine.map(r => r.name),
        [],
        mine.map(r => r.id),
      );
  };
  const openKey = async k => {
    let got;
    try {
      got = await rpc('wr_load', { p_key: k });
    } catch {
      return 'Could not reach the online save just now. Check your connection and try again.';
    }
    if (!got) return 'No runner has that code. Check each letter and number, and try again.';
    if (got.gone) return 'That runner was reset, so there is nothing left to open.';
    let r;
    try {
      r = tidySave(got.data);
    } catch {
      return 'That runner could not be opened. Please tell whoever runs the game.';
    }
    if (S.gone[r.id]) delete S.gone[r.id];
    S.keys = { ...S.keys, [r.id]: k };
    if (S.runners[r.id]) merge(r.id, JSON.stringify(r));
    else S.runners[r.id] = r;
    S.vers = { ...S.vers, [r.id]: got.ver };
    if (S.runners[r.id].rev === got.data.rev) S.sent = { ...S.sent, [r.id]: got.data.rev };
    else dirty.add(r.id);
    for (const f of Object.values(S.friends)) if (!f.real && f.fid === r.id) delete S.friends[f.id];
    joinCopies(r.id);
    r = S.runners[r.id];
    S.active = r.id;
    S.backed = { ...S.backed, [r.id]: r.rounds };
    newcomer = false;
    local();
    isOnline();
    queue();
    go('home');
    $('homeMsg').hidden = false;
    $('homeMsg').textContent = `Welcome back, ${r.name}! ${progressOf(r)}.`;
    return '';
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flush(true);
    else if (Date.now() - pulledAt > 30000) {
      pull();
      if (view === 'board') readBoardOnline();
    }
  });
  addEventListener('online', () => {
    if (pulled) flush();
  });
  $('hereForm').onsubmit = async e => {
    e.preventDefault();
    const keys = findKeys($('hereIn').value);
    if (!keys.length) {
      $('hereMsg').textContent = 'That does not look like a personal link. Copy all of it and try again.';
      return;
    }
    $('hereMsg').textContent = 'Opening…';
    const bad = await openKeys(keys);
    $('hereMsg').textContent = bad;
    if (!bad) {
      $('hereCard').hidden = true;
      findCopies();
    }
  };
  $('hereSkip').onclick = async () => {
    $('hereCard').hidden = true;
    if (hereCodes.length) {
      await putAll(hereCodes);
      queue();
    } else {
      S.copyOk = { ...S.copyOk, ...Object.fromEntries(hereIds.map(id => [id, 1])) };
      local();
    }
  };
  addEventListener('hashchange', () => arrive()); // a personal link opened while the game is already on the screen
  setInterval(() => {
    if (view === 'board' && !document.hidden) {
      readBoardOnline();
      readDays();
    }
  }, 30000);
  /* a personal link, or a runner sent over from the old version of the game. The address is tidied at once so a code is not left showing. */
  const arrive = async () => {
    const h = location.hash;
    if (h === '#today') {
      history.replaceState(null, '', location.pathname);
      return openDay();
    }
    if (!/^#(me|save)=/.test(h)) return;
    history.replaceState(null, '', location.pathname);
    if (h.startsWith('#me=')) {
      const keys = findKeys(h),
        bad = keys.length ? await openKeys(keys) : 'That link is not complete. Copy all of it and try again.';
      if (bad) {
        $('homeMsg').hidden = false;
        $('homeMsg').textContent = bad;
        $('nameMsg').textContent = bad;
      }
      return;
    }
    let codes = [];
    try {
      codes = savesIn(decodeURIComponent(h.slice(6)));
    } catch {}
    if (codes.length) {
      await loadSaves(codes);
      queue();
    }
  };

  const newRunner = name => {
    const id = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    return {
      v: 1,
      id,
      rev: 0,
      name,
      pts: 0,
      earned: 0,
      lvl: 0,
      rounds: 0,
      ready: false,
      vests: [],
      shorts: [],
      vest: null,
      short: null,
      tier: 0,
      shoe: SHOE_COLOURS[0][0],
      designs: [],
      design: 'plain',
      glasses: [],
      glass: null,
      glassC: EXTRA_COLOURS[0][0],
      hats: [],
      hat: null,
      sock: null,
      wrist: null,
      ear: null,
      pack: null,
      streak: null,
      hatC: EXTRA_COLOURS[2][0],
      train: { vo2: 0, lt: 0, long: 0 },
      log: [],
      old: null,
      fuel: {},
      seen: {},
      missed: {},
      st: {},
      races: [],
      cur: null,
      body: firstLook(),
    };
  };

  /* ---------- how fast the runner is ---------- */
  const sessions = r => r.train.vo2 + r.train.lt + r.train.long;
  /* Jack Daniels' running equations: oxygen used at a speed (metres a minute), and the share of VO2 max that can be held for t minutes */
  const oxygen = v => -4.6 + 0.182258 * v + 0.000104 * v * v,
    speed = o => (-0.182258 + Math.sqrt(0.182258 ** 2 + 0.000416 * (o + 4.6))) / 0.000208;
  const held = t => 0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t);
  const vdot = (sec, d = 5000) => oxygen(d / (sec / 60)) / held(sec / 60);
  const raceTime = (vd, d) => {
    let a = d / 600,
      b = d / 40;
    for (let i = 0; i < 40; i++) {
      const m = (a + b) / 2;
      oxygen(d / m) / held(m) > vd ? (a = m) : (b = m);
    }
    return b * 60;
  };
  const grown = n => (1 - BODY.fade ** Math.min(TRAIN_MAX, n)) / (1 - BODY.fade ** TRAIN_MAX);
  /* hard blocks without enough base behind them count for less until the base catches up */
  const spare = (t, k) => Math.max(0, Math.min(TRAIN_MAX, t[k]) - SUPPORT[k](t));
  /* elite blocks open when all three kinds are finished */
  const eliteOpen = t => Math.min(t.long, t.lt, t.vo2) >= TRAIN_MAX,
    masterOpen = t => Math.min(t.long, t.lt, t.vo2) >= ELITE.max,
    topOf = t => (masterOpen(t) ? MASTER.max : eliteOpen(t) ? ELITE.max : TRAIN_MAX),
    eliteDone = t => ['long', 'lt', 'vo2'].reduce((n, k) => n + Math.max(0, Math.min(ELITE.max, t[k]) - TRAIN_MAX), 0),
    masterDone = t => ['long', 'lt', 'vo2'].reduce((n, k) => n + Math.max(0, t[k] - ELITE.max), 0);
  const systems = t => ({
    long: grown(t.long),
    lt: grown(t.lt - BODY.half * spare(t, 'lt')),
    vo2: grown(t.vo2 - BODY.half * spare(t, 'vo2')),
  });
  const bodyOf = t => {
    const s = systems(t),
      f = k => {
        const b = BODY[k];
        return b.lo + (b.hi - b.lo) * (b.long * s.long + b.lt * s.lt + b.vo2 * s.vo2);
      };
    return { vo2: f('vo2'), lt: f('lt'), cost: f('cost'), s };
  };
  const power = b => (b.vo2 * (1 + 0.85 * (b.lt - BODY.lt.lo))) / b.cost;
  const SCALE = vdot(START_TIME) / power(bodyOf({ long: 0, lt: 0, vo2: 0 }));
  /* the challenges lift the body itself (see BUILD), so the same challenge takes more seconds off a slow runner than a fast one. t[k] is how much of it is done, from 0 to 1 */
  const builtOf = (t, k) => (t[k] || 0) + (t[k + '2'] ? MASTER.gain : 0); /* a master trophy adds a little more */
  const lift = (b, t) => {
    let v = 0,
      l = 0,
      e = 0;
    for (const [k, q] of Object.entries(BUILD.of)) {
      const n = builtOf(t, k) * q.hard * BUILD.step;
      v += n * q.vo2;
      l += n * q.lt;
      e += n * q.base;
    }
    return { ...b, vo2: b.vo2 * (1 + v), lt: b.lt + l * (1 / 0.85 + b.lt - BODY.lt.lo), cost: b.cost / (1 + e) };
  };
  const shellsOf = r => BEACH.shells.filter(x => (r.beachTop || 0) >= x[0] * 100).length,
    doneOf = r => ({ beach: shellsOf(r) / BEACH.shells.length, ...r.train });
  const trained = t =>
    raceTime(SCALE * power(lift(bodyOf(t), t)), 5000) - ELITE.saves * eliteDone(t) - MASTER.saves * masterDone(t);
  /* a runner from before this model keeps any time they would have lost: old is [seconds, blocks done then], and it fades as they train on */
  const keepOld = r => {
    if (r.old === undefined) {
      const was = START_TIME - ['vo2', 'lt', 'long'].reduce((s, k) => s + (24 * (1 - 0.95 ** r.train[k])) / 0.05, 0);
      r.old = [Math.max(0, trained(r.train) - was), sessions(r)];
      r.log = r.log || [];
    }
    return r.old;
  };
  /* master blocks do not fade it, because they save less than the fading would take away */
  const fitness = (r, t = r.train) => {
    const o = keepOld(r),
      n = ['long', 'lt', 'vo2'].reduce((s, k) => s + Math.min(ELITE.max, t[k]), 0);
    return trained({ ...doneOf(r), ...t }) - (o ? o[0] * Math.max(0, 1 - (n - o[1]) / 20) : 0);
  };
  /* where n more blocks take one kind of training. It stops at the top of the stage, unless that opens the next stage. Then the rest of the session counts there, so finishing the last bit of a stage is never a wasted session. */
  const grownTo = (t, k, n) => {
    const top = topOf(t),
      to = Math.round((t[k] + n) * 100) / 100,
      next = to >= top ? topOf({ ...t, [k]: top }) : top;
    return Math.min(next, to);
  };
  const nextSaves = (r, k, n = 1) => fitness(r) - fitness(r, { ...r.train, [k]: grownTo(r.train, k, n) });
  /* a session's saving depends on the score: one block for 75%, and a bigger boost for a perfect one */
  const sessionSaves = (r, k) => {
    const a = Math.round(nextSaves(r, k)),
      b = Math.round(nextSaves(r, k, BOOST.most));
    return a < 1
      ? b < 1
        ? 'Saves less than a second'
        : `Saves up to ${secsWord(b)}`
      : b > a
        ? `Saves ${a} ${a === 1 ? 'second' : 'seconds'} for ${masterOpen(r.train) ? `an ${Math.round(MASTER.full * 100)}%` : 'a 75%'} score, up to ${b} for a perfect one`
        : `Saves about ${a} ${a === 1 ? 'second' : 'seconds'}`;
  };
  const kitSaves = r => SHOES[r.tier].saves + (r.vest ? KIT_SAVES : 0) + (r.short ? KIT_SAVES : 0);
  /* everything on the fitness page, worked out from the runner's 5k fitness */
  const profileOf = r => {
    const T = fitness(r),
      vd = vdot(T),
      b = lift(bodyOf(r.train), doneOf(r)),
      vo2 = (b.vo2 * vd) / (SCALE * power(b)),
      g = (b.lt - BODY.lt.lo) / (BODY.lt.hi - BODY.lt.lo);
    const lt = speed(vd * (0.84 + 0.05 * g)),
      stay = 0.8 * b.s.long + 0.15 * b.s.lt + 0.05 * b.s.vo2,
      kit = (T - kitSaves(r)) / T;
    return {
      T,
      vo2,
      lt,
      share: b.lt,
      endurance:
        Math.round((1500 + 60 * vo2 + 3000 * stay) / 10) * 10 +
        Math.round(
          Object.entries(BUILD.of).reduce((n, [k, q]) => n + builtOf(doneOf(r), k) * q.hard * q.base * BUILD.base, 0) /
            10,
        ) *
          10,
      s: b.s,
      races: DISTANCES.map(([n, d]) => [
        n,
        d,
        raceTime(vd, d) * (d > 5000 ? (d / 5000) ** (0.05 * (1 - stay)) : 1) * kit,
      ]),
    };
  };
  const perKm = v => mmss(Math.round(60000 / v));
  const paces = r => {
    const p = profileOf(r);
    return { easy: `${perKm(p.lt * 0.88)} to ${perKm(p.lt * 0.78)}`, lt: perKm(p.lt), vo2: perKm(p.lt * 1.09) };
  };
  /* the next race is at the parkrun this runner has done least, in list order, so newly added ones come up soon */
  const course = r => {
    const n = COURSES.map(c => r.races.filter(x => x.c === c.id).length);
    return COURSES[n.indexOf(Math.min(...n))];
  };
  const predict = (r, c) =>
    fitness(r) - kitSaves(r) - FUEL.reduce((s, f) => s + (r.fuel[f.id] ? f.saves : 0), 0) + c.hill;
  /* the weather for a runner's next race is fixed by their id and race count, so reloading the page cannot change it */
  const sky = r => {
    let n = parseInt(hash(r.id + ' weather ' + r.races.length), 36) % 100;
    return WEATHER.find(w => (n -= w.chance) < 0) || WEATHER[0];
  };
  const weatherCost = (w, c) => w.slows + (EXPOSED.includes(c.id) ? w.exposed : 0);
  /* the pacer hired for the next race, or undefined */
  const PACERS = FUEL.filter(f => f.kind === 'pacer'),
    pacerOf = fuel => PACERS.find(f => fuel[f.id]);
  const strat = id => STRATEGIES.find(s => s.id === id) || STRATEGIES[0];
  const stage = r => STAGES.filter(s => sessions(r) >= s[0]).pop()[1];
  const best = (races, id) => races.filter(x => !id || x.c === id).reduce((a, x) => (!a || x.t < a.t ? x : a), null);
  /* awards can be added to the end of the list after somebody has already run that fast. r.shown is how many awards were in the list at the runner's last race, so the next race also gives the show for any that are new. The four from 11:30 down were added before this was kept. */
  const shownTo = r => (Number.isInteger(r.shown) ? r.shown : AWARDS.findIndex(a => a.t === 690));
  /* an award is won by the first race under its time, so it is worked out from the saved races */
  const wonBy = (r, a) => r.races.find(x => x.t < a.t),
    won = r => AWARDS.filter(a => wonBy(r, a)),
    nextAward = r => AWARDS.find(a => !wonBy(r, a));
  const medalSvg = (a, on) => {
    const [, l, d] = a.medal;
    return `<svg viewBox="0 0 60 78" aria-hidden="true">${on ? `<path d="M12 0h14l10 34H24z" fill="${a.vest.c}" stroke="#24102f"/><path d="M48 0H34L24 34h12z" fill="${a.vest.d}" stroke="#24102f"/>` : '<path d="M12 0h14l10 34H24zM48 0H34L24 34h12z" fill="#fff" stroke="#8d7599" stroke-dasharray="3 3"/>'}<circle cx="30" cy="52" r="23" fill="${on ? l : '#fff'}" stroke="${on ? d : '#8d7599'}" stroke-width="3" ${on ? '' : 'stroke-dasharray="4 4"'}/><text x="30" y="${a.n % 1 ? 57.5 : 62}" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="${a.n % 1 ? 16 : 28}" fill="${on ? '#24102f' : '#5f4d69'}">${shortTime(a.n)}</text></svg>`;
  };
  const shade = h =>
    '#' +
    [1, 3, 5]
      .map(i =>
        Math.round(parseInt(h.slice(i, i + 2), 16) * 0.82)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('');
  /* real age group world records. Every runner can chase all of them, whatever their own age or gender. The next one is the slowest still unbeaten. */
  const beaten = t => RECORDS.filter(x => t < x.t).sort((a, b) => a.t - b.t),
    nextRecord = t => RECORDS.filter(x => !(t < x.t)).sort((a, b) => b.t - a.t)[0];
  const recName = x => `${x.sex === 'W' ? 'women' : 'men'} aged ${x.ages}`,
    secs = n => {
      n = Math.max(1, Math.round(n));
      return n < 60 ? `${n} ${n === 1 ? 'second' : 'seconds'}` : mmss(n);
    };
  /* the pieces of the prize outfits. */
  /* training streaks. r.streak is { n: days in a row, best: the longest ever, last: the last day played, counted from 1970 in the player's own time zone }.
   Items depend on the longest streak, so they are never lost. */
  const today = () => {
    const d = new Date();
    return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  };
  const bestStreak = r => (r.streak ? r.streak.best : 0),
    streakNow = r => (r.streak && today() - r.streak.last <= 1 ? r.streak.n : 0);
  const streakItem = (slot, id) => (id ? STREAK.gifts.find(q => q.slot === slot && q.id === id) : undefined),
    hasGift = (r, q) => bestStreak(r) >= q.day,
    nextGift = r => STREAK.gifts.find(q => !hasGift(r, q));
  const newColours = r => STREAK.gifts.filter(q => q.slot === 'colour' && hasGift(r, q)).flatMap(q => q.colours);
  /* the last seven days, ending with today, as [letter, played] */
  const weekOf = r => {
    const now = today(),
      s = r.streak;
    return Array.from({ length: 7 }, (_, i) => {
      const d = now - 6 + i;
      return ['TFSSMTW'[((d % 7) + 7) % 7], !!s && d <= s.last && d > s.last - s.n];
    });
  };
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  /* two copies of a runner: the one played last knows the streak, and the longest counts from either */
  /* r.dq: questions answered on each of the last eight days, as day -> [right first time, answered]. The day is the player's own date (today). */
  const DQ_KEEP = 8,
    dqFair = v =>
      Array.isArray(v) && v.length === 2 && v.every(n => Number.isInteger(n) && n >= 0 && n < 1e4) && v[0] <= v[1],
    dqMost = (a, b) => (!a || (b && (b[1] > a[1] || (b[1] === a[1] && b[0] > a[0]))) ? b : a);
  const joinDays = (a, b) => {
    const o = {};
    for (const q of [a, b])
      if (q && typeof q === 'object')
        for (const [d, v] of Object.entries(q))
          if (/^\d{5}$/.test(d) && dqFair(v) && d > today() - DQ_KEEP && d < today() + 2) o[d] = dqMost(o[d], v);
    return o;
  };
  const joinStreak = (a, b) => {
    if (!a || !b) return a || b || null;
    const x = a.last > b.last || (a.last === b.last && a.n >= b.n) ? a : b;
    return { ...x, best: Math.max(a.best, b.best) };
  };
  /* counts today, once. Gives back what to celebrate, or null when today is already counted. */
  const countDay = r => {
    const now = today(),
      s = r.streak;
    if (s && s.last === now) return null;
    if (s && s.last === now + 1) return null; /* travelled west, so it is still yesterday here */
    const n = s && s.last === now - 1 ? s.n + 1 : 1,
      was = s ? s.best : 0;
    r.streak = { n, best: Math.max(was, n), last: now };
    const gift = n > was ? STREAK.gifts.find(q => q.day === n) : undefined,
      points = gift || n === 1 ? 0 : STREAK.points;
    r.pts += points;
    r.earned += points;
    save(r);
    return { n, gift, points, back: n === 1 && was > 0 };
  };
  const HORSE_ON =
    new Date(Math.round(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())))
      .toISOString()
      .slice(0, 10) >= HORSE.from;
  const TUBE_ON = Date.now() >= Date.parse(TUBE.from),
    STEAM_ON = Date.now() >= Date.parse(STEAM.from),
    hiddenYet = k => (k === 'horse' && !HORSE_ON) || (k === 'tube' && !TUBE_ON) || (k === 'steam' && !STEAM_ON);
  const PRIZES = [
      STEAM_PRIZE,
      TUBE_PRIZE,
      HORSE_PRIZE,
      ULTRA_PRIZE,
      CROSS_PRIZE,
      CAMP_PRIZE,
      TWO_PRIZE,
      MILE_PRIZE,
      OLY_PRIZE,
      ...AWARDS.filter(a => a.kit),
      ...MASTER_PRIZES,
    ],
    hasPrize = (r, a) =>
      a.master
        ? !!r.train[a.master + '2']
        : a === STEAM_PRIZE
          ? !!r.train.steam
          : a === TUBE_PRIZE
            ? !!r.train.tube
            : a === HORSE_PRIZE
              ? !!r.train.horse
              : a === ULTRA_PRIZE
                ? !!r.train.ultra
                : a === CAMP_PRIZE
                  ? !!r.train.camp
                  : a === MILE_PRIZE
                    ? !!r.train.mile
                    : a === TWO_PRIZE
                      ? !!r.train.two
                      : a === OLY_PRIZE
                        ? !!r.train.oly
                        : a === CROSS_PRIZE
                          ? !!r.train.cross
                          : !!wonBy(r, a),
    howTo = a =>
      a.master
        ? `Win the master level of ${chalOf(a.master).name}`
        : a === STEAM_PRIZE
          ? 'Beat the steam train'
          : a === TUBE_PRIZE
            ? 'Catch the train in Race the Tube'
            : a === HORSE_PRIZE
              ? 'Beat all three horses in Man v Horse'
              : a === ULTRA_PRIZE
                ? 'Finish the ultra marathon'
                : a === CAMP_PRIZE
                  ? 'Finish the Kenya camp'
                  : a === MILE_PRIZE
                    ? 'Finish the Oregon 1500m'
                    : a === TWO_PRIZE
                      ? 'Break two hours at Monza'
                      : a === OLY_PRIZE
                        ? 'Win an Olympic medal'
                        : a === CROSS_PRIZE
                          ? 'Win a European cross country medal'
                          : `Break ${minutes(a.n)}`;
  const PARTS = [
    ['vest', 'Vest'],
    ['short', 'Shorts'],
    ['sock', 'Socks'],
    ['hat', 'Hat'],
    ['glass', 'Sunglasses'],
  ];
  const pieceOf = (a, k) => (k === 'vest' ? a.vest : a.kit[k]),
    prizeFor = (k, id) => {
      const a = id && PRIZES.find(x => pieceOf(x, k).id === id);
      return a ? pieceOf(a, k) : streakItem(k, id);
    };
  const wearAll = (r, a) => PARTS.forEach(([k]) => (r[k] = pieceOf(a, k).id)),
    wearsAll = (r, a) => PARTS.every(([k]) => r[k] === pieceOf(a, k).id);
  const winsOf = a => (a.kit ? `the ${a.outfit} outfit` : `the ${a.vest.name} vest`);
  const extraOf = (k, id, col) => {
    const p = prizeFor(k, id);
    return id && { style: p ? p.style : id, c: p ? p.c : col };
  };
  const look = r => ({
    vest:
      [...VESTS, ...AWARDS.map(a => a.vest), ...PRIZES.map(a => a.vest)].find(v => v.id === r.vest) ||
      streakItem('vest', r.vest),
    wrist: streakItem('wrist', r.wrist),
    ear: streakItem('ear', r.ear),
    pack: streakItem('pack', r.pack),
    shorts: SHORTS.find(v => v.id === r.short) || prizeFor('short', r.short),
    socks: prizeFor('sock', r.sock),
    tier: r.tier,
    shoe: r.shoe,
    design: DESIGNS.find(d => d.id === r.design) || streakItem('design', r.design),
    glasses: extraOf('glass', r.glass, r.glassC || EXTRA_COLOURS[0][0]),
    hat: extraOf('hat', r.hat, r.hatC || EXTRA_COLOURS[2][0]),
    fit: Math.min(1, sessions(r) / 27),
    ...(r.body || {}),
    skinD: r.body && shade(r.body.skin),
  });

  /* ---------- sound ---------- */
  let ac = null;
  /* phones only allow sound that starts from a finished tap, so every tap, click or key press wakes the sound up if it is asleep, for example after a phone call */
  const APPLE =
    /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  /* iPhones and iPads in silent mode mute the beeps and medal music unless the page asks to be treated like a music player. Older ones cannot be asked, but playing a silent clip does the same. */
  const loud = () => {
    if (!APPLE) return;
    try {
      if (navigator.audioSession) {
        if (navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
      } else {
        if (!tape.hold) {
          tape.hold = new Audio(quietClip());
          tape.hold.loop = true;
          tape.hold.setAttribute('playsinline', '');
        }
        if (tape.hold.paused) tape.hold.play().catch(() => {});
      }
    } catch {}
  };
  const wake = () => {
    if (S.mute) return;
    loud();
    if (tape.want && tape.el && tape.el.paused) tapePlay();
    /* music that was blocked gets another try from this tap */ try {
      ac = ac || new (window.AudioContext || webkitAudioContext)();
      if (ac.state !== 'running') {
        ac.resume().catch(() => {});
        const n = ac.createBufferSource();
        n.buffer = ac.createBuffer(1, 1, 22050);
        n.connect(ac.destination);
        n.start();
      }
    } catch {}
  };
  ['touchend', 'pointerup', 'click', 'keydown'].forEach(k =>
    addEventListener(k, wake, { capture: true, passive: true }),
  );
  const beep = (notes, type = 'triangle', len = 0.13) => {
    if (S.mute) return;
    try {
      ac = ac || new (window.AudioContext || webkitAudioContext)();
      ac.resume();
      notes.forEach((f, i) => {
        const o = ac.createOscillator(),
          g = ac.createGain(),
          t = ac.currentTime + i * len;
        o.type = type;
        o.frequency.value = f;
        g.gain.setValueAtTime(0.12, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + len * 1.6);
        o.connect(g).connect(ac.destination);
        o.start(t);
        o.stop(t + len * 1.7);
      });
    } catch {}
  };
  /* the award music: one tune that gains bars, a higher key and more instruments with each award.
   Notes are [semitones above the key note, beats]; chords are semitones above it too. */
  const TUNE = [
    [
      [0, 7, 4],
      [
        [0, 0.5],
        [4, 0.5],
        [7, 1],
        [12, 2],
      ],
    ],
    [
      [7, 14, 11],
      [
        [11, 0.5],
        [7, 0.5],
        [11, 1],
        [14, 2],
      ],
    ],
    [
      [9, 16, 12],
      [
        [12, 1],
        [9, 0.5],
        [12, 0.5],
        [16, 2],
      ],
    ],
    [
      [5, 12, 9],
      [
        [12, 0.5],
        [14, 0.5],
        [17, 1],
        [16, 1],
        [14, 1],
      ],
    ],
    [
      [0, 7, 4],
      [
        [16, 1.5],
        [14, 0.5],
        [12, 1],
        [7, 1],
      ],
    ],
    [
      [5, 12, 9],
      [
        [9, 1],
        [12, 1],
        [17, 1.5],
        [16, 0.5],
      ],
    ],
    [
      [7, 14, 11],
      [
        [14, 1],
        [11, 0.5],
        [14, 0.5],
        [19, 2],
      ],
    ],
    [
      [0, 7, 4],
      [
        [12, 0.5],
        [16, 0.5],
        [19, 1],
        [24, 2],
      ],
    ],
  ];
  const SONGS = [
    [60, [0, 1, 6, 7]],
    [62, [0, 1, 2, 3, 6, 7]],
    [63, [0, 1, 2, 3, 4, 5, 6, 7]],
    [65, [0, 1, 2, 3, 4, 5, 6, 7, 2, 3, 6, 7]],
    [65, [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7]],
  ];
  let player = null,
    hiss = null;
  const noise = (out, t, len, vol, freq, type = 'lowpass') => {
    if (!hiss) {
      hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const n = ac.createBufferSource(),
      f = ac.createBiquadFilter(),
      g = ac.createGain();
    n.buffer = hiss;
    f.type = type;
    f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    n.connect(f).connect(g).connect(out);
    n.start(t);
    n.stop(t + len);
  };
  const tone = (out, midi, t, len, vol, type, to) => {
    const o = ac.createOscillator(),
      g = ac.createGain(),
      f = 440 * 2 ** ((midi - 69) / 12);
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0008, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.setValueAtTime(vol, t + len * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + len + 0.02);
  };
  const stopMusic = () => {
    if (player) {
      const g = player;
      player = null;
      try {
        g.gain.cancelScheduledValues(0);
        g.gain.setTargetAtTime(0, ac.currentTime, 0.06);
        setTimeout(() => g.disconnect(), 500);
      } catch {}
    }
  };
  const music = lv => {
    stopMusic();
    if (S.mute) return;
    try {
      ac = ac || new (window.AudioContext || webkitAudioContext)();
      ac.resume();
      const out = (player = ac.createGain()),
        squash = ac.createDynamicsCompressor();
      out.gain.value = 0.8;
      out.connect(squash).connect(ac.destination);
      const [key, bars] = SONGS[lv - 1],
        B = 60 / 132,
        t0 = ac.currentTime + 0.1;
      bars.forEach((n, i) => {
        const [chord, notes] = TUNE[n],
          t = t0 + i * 4 * B,
          k = key + (lv === 5 && i > 7 ? 2 : 0),
          last = i === bars.length - 1;
        let at = 0;
        notes.forEach(([s, b], j) => {
          const len = b * B * (last && j === notes.length - 1 ? 2.2 : 0.95);
          tone(out, k + s, t + at * B, len, 0.13, lv > 2 ? 'sawtooth' : 'triangle');
          if (lv > 1) tone(out, k + s + 12, t + at * B, len, 0.035, 'square');
          if (lv > 3) tone(out, k + s - 12, t + at * B, len, 0.07, 'sawtooth');
          at += b;
        });
        for (let q = 0; q < 4; q += 2) tone(out, k + chord[0] - 24, t + q * B, 1.8 * B, 0.2, 'triangle');
        if (lv > 1)
          for (let q = 0; q < 4; q++) {
            tone(out, 40, t + q * B, 0.16, 0.3, 'sine', 45);
            if (q & 1) noise(out, t + q * B, 0.14, 0.13, 1800, 'highpass');
          }
        if (lv > 2) {
          chord.forEach(s => tone(out, k + s - 12, t, 3.9 * B, 0.045, 'sawtooth'));
          for (let q = 0; q < 8; q++) noise(out, t + (q * B) / 2, 0.05, 0.05, 7000, 'highpass');
          if (!(i % 4) || last) noise(out, t, 1.6, 0.13, 5000, 'highpass');
        }
        if (lv > 3)
          for (let q = 0; q < 16; q++)
            tone(out, k + chord[q % 3] + 12 * (1 + (q % 6 > 2)), t + (q * B) / 4, 0.14, 0.03, 'square');
        if (lv > 4 && i % 8 === 7)
          for (let q = 0; q < 16; q++) tone(out, 43, t + (q * B) / 4, 0.16, 0.06 + q * 0.012, 'sine', 60);
      });
      if (lv > 4) {
        const t = t0 + bars.length * 4 * B;
        [-24, -12, 0, 4, 7, 12, 16, 24].forEach(s => tone(out, key + 2 + s, t, 3.4, 0.07, 'sawtooth'));
        noise(out, t, 3, 0.2, 4000, 'highpass');
      }
    } catch {}
  };
  const bang = lv => {
    if (S.mute || !player) return;
    try {
      noise(player, ac.currentTime, 0.5 + lv * 0.12, 0.05 + lv * 0.018, 260 + 60 * lv);
      if (lv > 2) noise(player, ac.currentTime + 0.18, 0.5, 0.012, 5000, 'highpass');
    } catch {}
  };
  /* ---------- music for the training sessions: two original tunes, written one bar at a time as they are played ----------
   Notes are semitones above the key note. The music follows the session's own clock, so it stays in time with the taps and the lights, and it stops by itself if the page is hidden. */
  let jam = null;
  const hushBand = (fade = 0.08) => {
    if (APPLE) tapeStop();
    if (!jam) return;
    const { out, src } = jam,
      t = ac.currentTime;
    jam = null;
    try {
      if (src) src.stop(t + fade * 6 + 0.1);
      out.gain.cancelScheduledValues(t);
      out.gain.setTargetAtTime(0, t, fade);
      setTimeout(() => out.disconnect(), fade * 6000 + 200);
    } catch {}
  };
  const bandOut = (soft, vol) => {
    const out = ac.createGain(),
      f = ac.createBiquadFilter(),
      q = ac.createDynamicsCompressor();
    out.gain.value = vol;
    f.type = 'lowpass';
    f.frequency.value = soft;
    out.connect(f).connect(q).connect(ac.destination);
    return out;
  };
  /* call this on every frame. part: which piece of music. pos: seconds since it began. len: seconds in a bar. play(out, bar, time) writes one bar. */
  const keepPlaying = (part, pos, len, soft, vol, play) => {
    if (S.mute) return hushBand(0.03);
    if (viaTape()) return follow(part, pos);
    try {
      if (!ac || ac.state !== 'running') return;
      if (!jam || jam.part !== part) {
        hushBand();
        jam = { part, out: bandOut(soft, vol), bar: pos < 0.3 ? -1 : Math.floor(pos / len) };
      }
      const n = Math.floor((pos + 0.12) / len);
      if (n > jam.bar) {
        jam.bar = n;
        play(jam.out, n, Math.max(ac.currentTime + 0.005, ac.currentTime + n * len - pos));
      }
    } catch {}
  };
  /* dance: eight steps to a bar, one for each footfall. The kick lands on one foot and the open hi-hat on the other. Each rep adds more, and the last one goes up a key. */
  const DANCE = [
      [
        [-3, 0, 4],
        [4, 4, 2, 4, 7, 4],
      ],
      [
        [-7, -3, 0],
        [7, 7, 4, 7, 9, 7],
      ],
      [
        [0, 4, 7],
        [4, 4, 2, 0, 2, 4],
      ],
      [
        [-5, -1, 2],
        [2, 2, -1, 2, 4, 2],
      ],
    ],
    HOOK = [0, 3, 6, 8, 11, 14];
  const danceBar = (step, rep) => (out, n, t) => {
    const [chord, tune] = DANCE[n % 4],
      k = 62 + (rep === TRACK.reps - 1 ? 2 : 0),
      H = step / 2,
      full = rep > 0 || n > 3;
    for (let i = 0; i < 8; i++) {
      const at = t + i * step;
      if (i % 2 === 0) tone(out, 43, at, 0.17, 0.42, 'sine', 42);
      else {
        noise(out, at, 0.11, 0.085, 7000, 'highpass');
        tone(out, k + chord[0] - 24, at, step * 0.8, 0.17, 'sawtooth');
      }
      if (i % 4 === 2) noise(out, at, 0.15, 0.17, 1500, 'highpass');
      if (rep > 0) noise(out, at + H, 0.035, 0.035, 9000, 'highpass');
      tone(out, k + chord[0] - (i % 2 ? 12 : 24), at + H, H * 0.8, 0.1, 'square');
    }
    HOOK.forEach(h => chord.forEach(c => tone(out, k + c, t + h * H, H * 1.5, 0.05, 'sawtooth')));
    if (full)
      HOOK.forEach((h, i) => {
        tone(out, k + 12 + tune[i], t + h * H, H * 1.9, 0.085, 'square');
        tone(out, k + 12.09 + tune[i], t + h * H, H * 1.9, 0.05, 'sawtooth');
      });
    if (rep > 1)
      for (let i = 0; i < 16; i++)
        tone(out, k + 12 + chord[i % 3] + (i % 6 > 2 ? 12 : 0), t + i * H, H * 0.7, 0.028, 'square');
    if (n % 4 === 3)
      for (let i = 0; i < 4; i++) noise(out, t + (14 + i / 2) * H, 0.07, 0.07 + i * 0.025, 1500, 'highpass');
    if (n % 4 === 0) noise(out, t, 1.1, 0.1, 5000, 'highpass');
  };
  /* the recovery: the drums drop out and the chords float, with a soft hat to keep the pulse */
  const floatBar = (step, rep) => (out, n, t) => {
    const [chord] = DANCE[n % 4],
      k = 62 + (rep === TRACK.reps - 1 ? 2 : 0);
    chord.forEach(c => {
      tone(out, k + c, t, step * 7.8, 0.055, 'triangle');
      tone(out, k + c + 12, t + 0.02, step * 7.6, 0.02, 'sawtooth');
    });
    tone(out, k + chord[0] - 24, t, step * 7.6, 0.15, 'sine');
    for (let i = 1; i < 8; i += 2) noise(out, t + i * step, 0.05, 0.025, 8000, 'highpass');
    [0, 2, 4].forEach(i => tone(out, k + 12 + chord[i / 2], t + i * step, step * 1.8, 0.05, 'sine'));
  };
  /* the build before each rep: faster and faster snares under a rising note */
  const buildBar = secs => (out, n, t) => {
    tone(out, 50, t, secs, 0.07, 'sawtooth', 587);
    let at = 0,
      gap = secs / 5;
    while (at < secs - 0.03) {
      noise(out, t + at, 0.07, 0.05 + (0.08 * at) / secs, 1500, 'highpass');
      at += gap;
      gap = Math.max(0.07, gap * 0.8);
    }
  };
  /* chilled pop: a bar is one green light long, with eight soft plucks in it. [chord, bass note, tune as [pluck, note, length]] */
  const POP = {
    a: [
      [
        [0, 4, 7, 11],
        0,
        [
          [0, 7, 2],
          [2, 9, 1],
          [3, 7, 3],
          [6, 4, 2],
        ],
      ],
      [
        [-1, 2, 7],
        -1,
        [
          [0, 2, 3],
          [4, 4, 1],
          [5, 2, 3],
        ],
      ],
      [
        [-3, 0, 4, 7],
        -3,
        [
          [0, 4, 2],
          [2, 7, 1],
          [3, 4, 3],
          [6, 0, 2],
        ],
      ],
      [
        [-7, -3, 0, 4],
        -7,
        [
          [0, -3, 3],
          [4, 0, 3],
        ],
      ],
      [
        [0, 4, 7, 11],
        0,
        [
          [0, 7, 2],
          [2, 9, 1],
          [3, 12, 3],
          [6, 9, 2],
        ],
      ],
      [
        [-1, 2, 7],
        -1,
        [
          [0, 7, 3],
          [4, 4, 1],
          [5, 2, 3],
        ],
      ],
      [
        [-3, 0, 4, 7],
        -3,
        [
          [0, 4, 3],
          [3, 2, 1],
          [4, 0, 4],
        ],
      ],
      [[-7, -3, 0, 4], -7, [[0, 0, 6]]],
    ],
    b: [
      [
        [-7, -3, 0, 4],
        -7,
        [
          [0, 9, 3],
          [3, 9, 1],
          [4, 12, 3],
        ],
      ],
      [
        [-5, -1, 2],
        -5,
        [
          [0, 11, 2],
          [2, 7, 2],
          [4, 7, 3],
        ],
      ],
      [
        [-8, -5, -1, 2],
        -8,
        [
          [0, 7, 3],
          [4, 4, 3],
        ],
      ],
      [
        [-3, 0, 4, 7],
        -3,
        [
          [0, 4, 2],
          [2, 7, 1],
          [3, 9, 4],
        ],
      ],
      [
        [-7, -3, 0, 4],
        -7,
        [
          [0, 9, 3],
          [4, 5, 3],
        ],
      ],
      [
        [-5, -1, 2],
        -5,
        [
          [0, 7, 2],
          [2, 4, 1],
          [3, 2, 4],
        ],
      ],
      [
        [0, 4, 7],
        0,
        [
          [0, 4, 3],
          [4, 2, 1],
          [5, 0, 3],
        ],
      ],
      [[0, 4, 7, 11], 0, []],
    ],
  };
  const popBar = (out, n, t) => {
    const m = n % 28,
      part = m < 8 ? 0 : m < 16 ? 1 : m < 20 ? 2 : 3,
      [chord, low, tune] = POP[part === 1 ? 'b' : 'a'][n % 8],
      k = 60,
      E = LONG.beat / 8,
      drums = n > 3 && part !== 2,
      sing = n > 3 && part !== 2;
    chord.forEach(c => tone(out, k + c, t, LONG.beat * 0.97, 0.042, 'triangle'));
    [0, 1, 2, 1, 3, 2, 1, 2].forEach((c, i) =>
      tone(out, k + 12 + chord[c % chord.length], t + i * E, E * 1.7, i ? 0.045 : 0.07, 'triangle'),
    );
    tone(out, k + low - 12, t, E * 2.8, 0.2, 'sine');
    tone(out, k + low - 12, t + 3 * E, E * 0.9, 0.13, 'sine');
    tone(out, k + low - 12, t + 5 * E, E * 2.6, 0.17, 'sine');
    if (drums) {
      [0, 5].forEach(i => tone(out, 41, t + i * E, 0.18, 0.3, 'sine', 44));
      noise(out, t + 4 * E, 0.13, 0.07, 1700, 'highpass');
    }
    if (n > 1) for (let i = 0; i < 8; i++) noise(out, t + i * E, 0.05, i % 2 ? 0.016 : 0.028, 6000, 'highpass');
    if (sing)
      tune.forEach(([i, c, l]) => {
        tone(out, k + 12 + c, t + i * E, l * E * 0.96, 0.11, 'sine');
        tone(out, k + 12 + c, t + i * E, l * E * 0.9, 0.03, 'triangle');
        if (part === 3) tone(out, k + c, t + i * E, l * E * 0.9, 0.035, 'sine');
      });
  };
  /* the threshold run: steady, driving electronic pop. One bar to get ready, then 8 bars for each rep and 2 for each rest. Later reps add more. */
  const DRIVE = [
    [
      [-3, 0, 4],
      [
        [0, 4, 3],
        [3, 7, 3],
        [6, 9, 2],
      ],
    ],
    [
      [-8, -5, -1],
      [
        [0, 7, 3],
        [3, 4, 5],
      ],
    ],
    [
      [-7, -3, 0],
      [
        [0, 5, 3],
        [3, 9, 3],
        [6, 12, 2],
      ],
    ],
    [
      [-5, -1, 2],
      [
        [0, 11, 3],
        [3, 7, 5],
      ],
    ],
    [
      [-3, 0, 4],
      [
        [0, 12, 3],
        [3, 9, 3],
        [6, 7, 2],
      ],
    ],
    [
      [-8, -5, -1],
      [
        [0, 11, 3],
        [3, 7, 3],
        [6, 4, 2],
      ],
    ],
    [
      [-7, -3, 0],
      [
        [0, 9, 3],
        [3, 7, 3],
        [6, 5, 2],
      ],
    ],
    [
      [-5, -1, 2],
      [
        [0, 7, 4],
        [4, 11, 4],
      ],
    ],
  ];
  const driveBar = (out, n, t) => {
    const H = THRESH.bar / 8,
      k = 63,
      at = (n - 1) % 10,
      rep = Math.floor((n - 1) / 10),
      rest = n > 0 && at > 7,
      build = () => {
        for (let i = 0; i < 8; i++) noise(out, t + i * H, 0.07, 0.04 + i * 0.014, 1500, 'highpass');
      };
    if (!n) {
      build();
      tone(out, k - 27, t, H * 7.8, 0.12, 'sawtooth');
      return tone(out, 51, t, H * 7.8, 0.06, 'sawtooth', 622);
    }
    const [chord, tune] = DRIVE[rest ? at - 2 : at],
      low = k + chord[0] - 24;
    chord.forEach(c => tone(out, k + c, t, H * 7.8, rest ? 0.06 : 0.035, rest ? 'triangle' : 'sawtooth'));
    if (rest) {
      tone(out, low, t, H * 7.6, 0.15, 'sine');
      [0, 2, 4, 6].forEach((i, j) => tone(out, k + 12 + chord[j % 3], t + i * H, H * 1.8, 0.06, 'sine'));
      if (at === 9) build();
      return;
    }
    for (let i = 0; i < 8; i++) {
      const b = t + i * H;
      if (i % 2 === 0) tone(out, 43, b, 0.16, 0.4, 'sine', 42);
      else noise(out, b, 0.09, 0.07, 7000, 'highpass');
      if (i % 4 === 2) noise(out, b, 0.14, 0.15, 1500, 'highpass');
      tone(out, low + (i % 4 === 3 ? 12 : 0), b, H * 0.75, i % 2 ? 0.16 : 0.09, 'sawtooth');
      if (rep > 0) noise(out, b + H / 2, 0.03, 0.03, 9000, 'highpass');
    }
    if (rep > 0)
      for (let i = 0; i < 16; i++) tone(out, k + 12 + chord[i % 3], t + (i * H) / 2, H * 0.4, 0.035, 'square');
    if (rep > 0 || at > 3)
      tune.forEach(([i, c, l]) => {
        tone(out, k + c, t + i * H, l * H * 0.94, 0.085, 'square');
        tone(out, k + 0.08 + c, t + i * H, l * H * 0.94, 0.045, 'sawtooth');
        if (rep > 1) tone(out, k + 12 + c, t + i * H, l * H * 0.9, 0.03, 'triangle');
      });
    if (at === 7) for (let i = 0; i < 4; i++) noise(out, t + (6 + i / 2) * H, 0.07, 0.08 + i * 0.02, 1500, 'highpass');
    if (at === 0) noise(out, t, 1.1, 0.1, 5000, 'highpass');
  };
  /* plays one bar of a parkrun song. The songs are in songs.js. The second time round, a second part joins the tune. */
  const songLen = q => 480 / q.steps;
  const VOICES = {
    synth: (o, m, t, l, v) => {
      tone(o, m, t, l, v * 0.8, 'square');
      tone(o, m + 0.09, t, l, v * 0.55, 'sawtooth');
    },
    steel: (o, m, t, l, v) => {
      tone(o, m, t, Math.max(l, 0.3), v * 1.5, 'sine');
      tone(o, m + 12, t, 0.2, v * 0.7, 'sine');
      tone(o, m + 24, t, 0.07, v * 0.4, 'sine');
    },
    brass: (o, m, t, l, v) => {
      tone(o, m, t, l, v * 0.8, 'sawtooth');
      tone(o, m - 0.07, t, l, v * 0.6, 'sawtooth');
      tone(o, m, t, l, v * 0.5, 'triangle');
    },
    flute: (o, m, t, l, v) => {
      tone(o, m + 12, t, l, v * 1.3, 'sine');
      tone(o, m + 24, t, l * 0.8, v * 0.25, 'sine');
      noise(o, t, 0.04, v * 0.25, 4000, 'highpass');
    },
    whistle: (o, m, t, l, v) => {
      tone(o, m + 12, t, l, v * 1.3, 'sine');
      tone(o, m + 12.05, t, l, v * 0.4, 'triangle');
    },
    banjo: (o, m, t, l, v) => {
      tone(o, m, t, 0.16, v * 0.9, 'square');
      tone(o, m + 12, t, 0.09, v * 0.7, 'triangle');
    },
    guitar: (o, m, t, l, v) => {
      tone(o, m, t, l, v * 0.8, 'sawtooth');
      tone(o, m + 0.1, t, l, v * 0.7, 'square');
    },
    pluck: (o, m, t, l, v) => {
      tone(o, m, t, 0.2, v * 1.5, 'triangle');
      tone(o, m + 12, t, 0.08, v * 0.5, 'square');
    },
    accordion: (o, m, t, l, v) => {
      tone(o, m, t, l, v * 0.6, 'square');
      tone(o, m + 0.12, t, l, v * 0.6, 'sawtooth');
      tone(o, m + 12, t, l, v * 0.3, 'square');
    },
    piano: (o, m, t, l, v) => {
      tone(o, m, t, Math.max(l, 0.25), v * 1.3, 'triangle');
      tone(o, m + 12, t, 0.22, v * 0.6, 'triangle');
      tone(o, m, t, 0.06, v * 0.5, 'square');
    },
  };
  /* one bar of the Olympic ceremony: two bars of fanfare, 14 of the national anthem, and then the party song */
  const anthemBar = id => (out, n, t) => {
    if (n > 15) return songBar(id, true)(out, n - 16, t);
    const q = PARKSONGS[id],
      B = songLen(q) / 3,
      k = q.key,
      drum = (at, v) => {
        tone(out, 43, at, 0.3, v, 'sine', 38);
        noise(out, at, 0.16, v * 0.2, 300);
      };
    if (n < 2) {
      const f = [
        [0, 0.5, 7],
        [0.5, 0.5, 7],
        [1, 1, 12],
        [2, 1, 7],
      ];
      if (!n) f.forEach(([a, l, m]) => VOICES.brass(out, k + m, t + a * B, l * B * 0.85, 0.11));
      else {
        [0, 4, 7, 12].forEach(m => VOICES.brass(out, k + m, t, B * 1.7, 0.05));
      }
      for (let i = 0; i < 12; i++) noise(out, t + (i * B) / 4, 0.06, n ? 0.02 + i * 0.006 : 0.02, 1500, 'highpass');
      return n ? drum(t, 0.3) : undefined;
    }
    const i = n - 2,
      full = i > 5,
      last = i === 13;
    [0, 1, 2].forEach(b => {
      if (last && b) return;
      const z = ANTHEM_CHORDS[i][b],
        l = last ? B * 2.9 : B * 0.96;
      ANTHEM_KEYS[z].forEach(m => {
        tone(out, k + m, t + b * B, l, 0.035, 'triangle');
        tone(out, k + m - 12, t + b * B, l, 0.025, 'sawtooth');
      });
      tone(out, k + ANTHEM_LOW[z] - 24 + (ANTHEM_LOW[z] < -6 ? 12 : 0), t + b * B, l, 0.16, 'triangle');
    });
    ANTHEM[i].forEach(([a, l, m]) => {
      VOICES.brass(out, k + m, t + a * B, l * B * 0.94, full ? 0.1 : 0.085);
      if (full) VOICES.flute(out, k + m, t + a * B, l * B * 0.94, 0.035);
    });
    if (full || !(i % 2)) drum(t, full ? 0.26 : 0.16);
    if (i === 5 || last)
      for (let j = 4; j < 12; j++) noise(out, t + (j * B) / 4, 0.06, 0.01 + j * 0.005, 1500, 'highpass');
    if (i === 6 || last) noise(out, t, 1.4, 0.06, 5000, 'highpass');
  };
  const songBar = (id, plain) =>
    PARKSONGS[id].anthem && !plain
      ? anthemBar(id)
      : (out, n, t) => {
          const q = PARKSONGS[id],
            b = n % 8,
            again = n > 7,
            H = 30 / q.steps,
            at = i => t + (i + (i % 2 ? q.swing || 0 : 0)) * H,
            note = d => q.key + q.scale[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7),
            root = +q.chords[b] - 1,
            triad = [0, 2, 4].map(k => note(root + k)).map(m => (m > q.key + 11 ? m - 12 : m));
          for (let i = 0; i < 16; i++) {
            if (q.kick[i] === 'x') tone(out, 43, at(i), 0.15, 0.36, 'sine', 42);
            if (q.snare[i] === 'x') noise(out, at(i), 0.12, 0.12, 1500, 'highpass');
            if (q.hat[i] === 'x') noise(out, at(i), 0.045, 0.05, 7500, 'highpass');
            if (q.comp[i] === 'x') triad.forEach(m => VOICES[q.chordal](out, m, at(i), H * 1.3, 0.034));
            const low = { 1: 0, 3: 2, 5: 4, 6: 5, 8: 7 }[q.low[i]];
            if (low !== undefined) {
              let m = note(root + low) - 24;
              if (root > 3) m -= 12;
              if (m < 33) m += 12;
              tone(out, m, at(i), H * 1.8, 0.2, 'triangle');
              tone(out, m, at(i), H * 1.4, 0.05, 'sawtooth');
            }
            const d = 'xyz1234567abcdefg'.indexOf(q.tune[b][i]);
            if (d >= 0) {
              let l = 1;
              while (q.tune[b][i + l] === '-') l++;
              VOICES[q.lead](out, note(d - 3), at(i), l * H * 0.92, 0.1);
              if (again) VOICES[q.lead](out, note(d - 1), at(i), l * H * 0.92, 0.045);
            }
          }
          if (b === 7) for (let i = 12; i < 16; i++) noise(out, at(i), 0.08, 0.06 + (i - 12) * 0.025, 1500, 'highpass');
          if (!b) noise(out, t, 1, 0.08, 5000, 'highpass');
        };
  /* ---------- the same tunes as audio tracks, for iPhones and iPads ----------
   There, sound that a page makes live is cut off by silent mode, and is often blocked altogether. A track played like a song is not. Each tune is recorded once, silently, while the player reads the instructions.
   A track holds every piece one after another: at[piece] = where it starts, how long it is, and how much of its end to repeat if the player is slow. */
  const tape = { el: null, hiss: null, kind: '', made: {}, jobs: {}, fixed: -9, lag: 0, piece: '', want: false };
  const wavOf = (data, rate) => {
    const n = data.length,
      v = new DataView(new ArrayBuffer(44 + n * 2)),
      put = (at, x) => [...x].forEach((q, i) => v.setUint8(at + i, q.charCodeAt(0)));
    let top = 0.01;
    for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(data[i]));
    const k = 29000 / top;
    put(0, 'RIFF');
    v.setUint32(4, 36 + n * 2, true);
    put(8, 'WAVEfmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, rate, true);
    v.setUint32(28, rate * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    put(36, 'data');
    v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, data[i] * k, true);
    return URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' }));
  };
  /* ---------- tunes that are recordings ----------
   Our own recorded songs. len: seconds before it starts again. again: how much of the end is repeated then. If one cannot be loaded, the tune of the same name in PARKSONGS plays instead.
   ultra: made for the game, at 124 beats a minute, with the family's own words. */
  const SONG_FILES = {
    ultra: {
      file: 'ultra.mp3?v=2',
      len: (54 * 240) / 124,
      again: (38 * 240) / 124,
      words: [
        [15.7, 'Isaac is a great runner!'],
        [19.6, 'Lewis runs fast!'],
        [23.5, 'Three generations, at the parkrun!'],
        [27.3, 'With Grandad Tony, and Dad Stephen!'],
        [33.1, 'The family is on top!'],
        [37, 'Bring in the medals!'],
        [40.9, 'Having all the fun!'],
        [46.7, 'Isaac is a great runner!'],
        [50.6, 'Lewis runs fast!'],
        [54.4, 'Three generations, at the parkrun!'],
        [58.3, 'With Grandad Tony, and Dad Stephen!'],
        [64.1, 'The family is on top!'],
        [68, 'Bring in the medals!'],
        [71.8, 'Having all the fun!'],
        [87.3, 'The family is on top!'],
        [91.2, 'Bring in the medals!'],
        [95.1, 'Having all the fun!'],
      ],
    },
    /* “Feed the Beasts” by Hakim Mendjeli, made with Suno for Man v Horse, at 96.9 beats a minute with one line of words to a bar. The race plays it from the start, and the feast goes on from the third verse. */
    horse: {
      file: 'horse.mp3?v=1',
      len: 183.4,
      again: 144.1,
      words: [
        [2.5, '“Feed the Beasts” by Hakim Mendjeli'],
        [5.6, '“Feed the Beasts” by Hakim Mendjeli'],
        [19.4, 'Lewis knows who the hero is'],
        [21.9, 'No need to ask, the answer’s his'],
        [24.3, 'The youngest, the fastest, the handsomest too'],
        [26.8, 'Just ask Lewis, he’ll confirm it’s true'],
        [29.3, 'Sports scholar with an eleven-plus brain'],
        [31.8, 'Collecting victories again and again'],
        [34.2, 'Running the show with effortless flair'],
        [36.7, 'Modesty? He’ll get to that next year'],
        [39.2, 'Isaac, Lewis and Raif'],
        [41.7, 'Three different kinds of great'],
        [44.2, 'One’s got the looks, one’s got the pace'],
        [46.6, 'One’s cooking dinner for the human race'],
        [49.1, 'Feed them early, feed them late'],
        [51.6, 'Never leave an empty plate'],
        [54.1, 'When the hunger strikes, evacuate!'],
        [56.5, 'Isaac, Lewis and Raif!'],
        [59.0, 'Raif is a running track on legs'],
        [61.5, 'Powered by pasta, chicken and eggs'],
        [64.0, 'Half a boy and half a monster'],
        [66.4, 'The teenage years have found a sponsor'],
        [68.9, 'Everybody knows he’s faster than Stephen'],
        [71.4, 'Don’t ask Stephen, he won’t believe it'],
        [73.9, 'He mogs them all, spectacular'],
        [78.8, 'He acts all tough, he’s got that stare'],
        [81.3, 'Pretends that he doesn’t really care'],
        [83.8, 'But underneath that teenage attitude'],
        [86.3, 'He’s kind and sweet, just give him food!'],
        [88.7, 'Isaac, Lewis and Raif'],
        [91.2, 'Three different kinds of great'],
        [93.7, 'One’s got the looks, one’s got the pace'],
        [96.2, 'One’s cooking dinner for the human race'],
        [98.6, 'Feed them early, feed them late'],
        [101.1, 'Never leave an empty plate'],
        [103.6, 'When the hunger strikes, evacuate!'],
        [106.1, 'Isaac, Lewis and Raif!'],
        [108.5, 'Here comes Isaac, king of the sag'],
        [111.0, 'Half his trousers, twice the swag'],
        [113.5, 'Know a better hockey player?'],
        [116.0, 'Go ahead, name one, I dare ya!'],
        [118.5, 'Smart and chilled, taking life easy'],
        [120.9, 'Making everything look so breezy'],
        [128.4, 'Isaac knew what had to be done'],
        [130.8, 'Learned how to cook while the others run'],
        [133.3, 'While Raif and Lewis demand to be fed'],
        [135.8, 'Chef Isaac’s making gourmet bread'],
        [138.3, 'Who’s the hero? Lewis!'],
        [140.7, 'Who’s faster than Stephen? Raif!'],
        [143.2, 'Who’s making dinner? Isaac!'],
        [145.7, 'Who’s washing up?'],
        [148.2, 'Anybody?'],
        [149.5, 'Isaac, Lewis and Raif'],
        [151.9, 'Three different kinds of great'],
        [154.4, 'One’s got the looks, one’s got the pace'],
        [156.9, 'One’s cooking dinner for the human race'],
        [159.4, 'Feed them early, feed them late'],
        [161.8, 'Never leave an empty plate'],
        [164.3, 'When the hunger strikes, evacuate!'],
        [166.8, 'Isaac, Lewis and Raif!'],
        [169.3, 'Lewis is the hero'],
        [171.8, 'Raif is the beast'],
        [174.2, 'Isaac is the chef'],
        [176.7, 'Dinner’s ready, boys!'],
      ],
    },
    horseparty: {
      file: 'horse-feast.mp3?v=1',
      len: 76,
      again: 76,
      words: [
        [0.2, 'Here comes Isaac, king of the sag'],
        [2.7, 'Half his trousers, twice the swag'],
        [5.2, 'Know a better hockey player?'],
        [7.7, 'Go ahead, name one, I dare ya!'],
        [10.2, 'Smart and chilled, taking life easy'],
        [12.6, 'Making everything look so breezy'],
        [20.1, 'Isaac knew what had to be done'],
        [22.5, 'Learned how to cook while the others run'],
        [25.0, 'While Raif and Lewis demand to be fed'],
        [27.5, 'Chef Isaac’s making gourmet bread'],
        [30.0, 'Who’s the hero? Lewis!'],
        [32.4, 'Who’s faster than Stephen? Raif!'],
        [34.9, 'Who’s making dinner? Isaac!'],
        [37.4, 'Who’s washing up?'],
        [39.9, 'Anybody?'],
        [41.2, 'Isaac, Lewis and Raif'],
        [43.6, 'Three different kinds of great'],
        [46.1, 'One’s got the looks, one’s got the pace'],
        [48.6, 'One’s cooking dinner for the human race'],
        [51.1, 'Feed them early, feed them late'],
        [53.5, 'Never leave an empty plate'],
        [56.0, 'When the hunger strikes, evacuate!'],
        [58.5, 'Isaac, Lewis and Raif!'],
        [61.0, 'Lewis is the hero'],
        [63.5, 'Raif is the beast'],
        [65.9, 'Isaac is the chef'],
        [68.4, 'Dinner’s ready, boys!'],
      ],
    },
  };
  /* A big file that hardly ever changes, such as a song. GitHub marks every file as new at each release, so a phone would fetch them all again. This uses the phone's own copy, however old it is, if there is one.
   So when one of these files changes, the number after ?v= has to change too. If the copy is no good, a new one is fetched. */
  const keptFile = async url => {
    for (const cache of ['force-cache', 'reload']) {
      const a = await fetch(url, { cache });
      if (a.ok) return a;
    }
    throw new Error(`no ${url}`);
  };
  const songBytes = f =>
    (f.bytes =
      f.bytes ||
      keptFile(f.file)
        .then(a => a.arrayBuffer())
        .catch(() => {
          f.bytes = null;
          return null;
        }));
  const songDecode = async (f, rate) => {
    const b = await songBytes(f);
    if (!b) return null;
    const off = new (window.OfflineAudioContext || webkitOfflineAudioContext)(1, 1, rate);
    return new Promise((ok, no) => {
      const q = off.decodeAudioData(b.slice(0), ok, no);
      if (q && q.catch) q.catch(no);
    }).catch(() => null);
  };
  /* for everything that plays its music live: ready before the start, or not used */
  const songReady = async id => {
    const f = SONG_FILES[id];
    if (f && !f.buf && !viaTape() && !S.mute) f.buf = await songDecode(f, 44100);
  };
  /* the words being sung now, or nothing */
  const songWords = (id, pos) => {
    const f = SONG_FILES[id];
    if (!f || S.mute || pos < 0 || !(viaTape() ? (tape.made['race-' + id] || {}).file : jam && jam.part === 'file'))
      return '';
    const at = pos < f.len ? pos : f.len - f.again + ((pos - f.len) % f.again),
      w = f.words.filter(x => x[0] - 0.1 <= at).pop();
    return w && at < w[0] + 3.1 ? w[1] : '';
  };
  /* call this on every frame, like keepPlaying */
  const playSong = (id, pos) => {
    const f = SONG_FILES[id],
      q = PARKSONGS[id];
    if (S.mute || viaTape() || !f || !f.buf || (jam && jam.part === 'song'))
      return keepPlaying('song', pos, songLen(q), 9000, 0.5, songBar(id));
    try {
      if (!ac || ac.state !== 'running') return;
      const now = ac.currentTime;
      if (jam && jam.part === 'file' && Math.abs(now - jam.from - pos) < 0.3) return;
      hushBand(0.03);
      const out = ac.createGain(),
        src = ac.createBufferSource();
      out.gain.value = 0.55;
      src.buffer = f.buf;
      src.loop = true;
      src.loopStart = f.len - f.again;
      src.loopEnd = f.len;
      src.connect(out).connect(ac.destination);
      src.start(now, pos < f.len ? pos : f.len - f.again + ((pos - f.len) % f.again));
      jam = { part: 'file', out, src, from: now - pos, bar: 0 };
    } catch {}
  };
  const makeTape = kind =>
    (tape.jobs[kind] =
      tape.jobs[kind] ||
      (async () => {
        {
          const f = SONG_FILES[kind.slice(5)],
            hi = 32000,
            b = f && (await songDecode(f, hi));
          if (b) {
            const all = new Float32Array(Math.ceil(4.5 * hi) + b.length),
              n = b.numberOfChannels;
            for (let c = 0; c < n; c++) {
              const x = b.getChannelData(c),
                at = Math.round(4.5 * hi);
              for (let i = 0; i < x.length; i++) all[at + i] += x[i] / n;
            }
            const begins = 4.5 - COUNT_SECS;
            await voicesSoon();
            return (tape.made[kind] = {
              file: true,
              at: { song: { t: 4.5, len: f.len, again: f.again } },
              begins,
              url: wavOf(addVoice(all, hi, begins), hi),
            });
          }
        }
        const list = [],
          song = kind.startsWith('race-') && kind.slice(5);
        if (song)
          list.push([
            'song',
            song === 'cross'
              ? Math.ceil((crossTimes().end + 7) / songLen(PARKSONGS.cross))
              : PARKSONGS[song].bars || 16,
            songLen(PARKSONGS[song]),
            8,
            9000,
            0.5,
            songBar(song),
          ]);
        else if (kind === 'long') list.push(['pop', 32, LONG.beat, 28, 4200, 0.6, popBar]);
        else if (kind === 'lt') list.push(['drive', 1 + THRESH.reps * 10 - 2, THRESH.bar, 0, 8000, 0.5, driveBar]);
        else
          for (let i = 0; i < TRACK.reps; i++) {
            const step = 60 / TRACK.need[i],
              wait = i ? 1.6 : COUNT_SECS;
            if (i) list.push(['float' + i, 4, step * 8, 4, 3000, 0.55, floatBar(step, i)]);
            list.push(
              ['build' + i, 1, wait, 0, 5000, 0.5, buildBar(wait)],
              ['dance' + i, 12, step * 8, 8, 9000, 0.5, danceBar(step, i)],
            );
          }
        const at = {},
          rate = 22050;
        let t = 4.5,
          mix = null;
        list.forEach(([name, bars, len, again]) => {
          at[name] = { t, len: bars * len, again: again * len };
          t += bars * len + (name.startsWith('build') ? 0 : 1.2);
        });
        const all = new Float32Array(Math.ceil(t * rate));
        /* four bars at a time, because recording a whole tune in one go is very slow. The dance repeats its bars, so those are copied. */
        for (const [name, bars, len, , soft, vol, play] of list)
          for (let n = 0; n < bars; n += 4) {
            const some = Math.min(4, bars - n);
            if (!(name.startsWith('dance') && n > 4)) {
              const live = ac,
                was = hiss;
              let job;
              const off = new (window.OfflineAudioContext || webkitOfflineAudioContext)(
                1,
                Math.ceil((some * len + 1.2) * rate),
                rate,
              );
              try {
                ac = off;
                hiss = tape.hiss;
                const out = bandOut(soft, vol);
                for (let i = 0; i < some; i++) play(out, n + i, i * len);
                tape.hiss = hiss;
                job = new Promise((ok, no) => {
                  off.oncomplete = e => ok(e.renderedBuffer);
                  const q = off.startRendering();
                  if (q && q.catch) q.catch(no);
                });
              } finally {
                ac = live;
                hiss = was;
              }
              mix = (await job).getChannelData(0);
            }
            const from = Math.round((at[name].t + n * len) * rate);
            for (let i = 0; i < mix.length && from + i < all.length; i++) all[from + i] += mix[i];
          }
        if (song === 'cross') {
          await crowdWarm(rate);
          addCrowd(all, rate, at.song.t);
        }
        /* begins: where the countdown starts in the track. The threshold and VO2 max tunes begin underneath it. */
        const begins = 4.5 - (kind === 'vo2' ? 0 : kind === 'lt' ? COUNT_SECS - THRESH.set : COUNT_SECS);
        await voicesSoon();
        return (tape.made[kind] = { at, begins, url: wavOf(addVoice(all, rate, begins), rate) });
      })()
        .then(() => {
          if (!voices.countdown) delete tape.jobs[kind]; /* made without the voice, so it is made again next time */
        })
        .catch(() => {
          delete tape.jobs[kind];
        }));
  /* ---------- the recorded voices ----------
   They are a big download that nothing needs until a session starts, so they are fetched after the page has appeared. Until one has arrived, or if it never does, everything goes on without it. */
  const VOICE_FILES = {
    countdown: 'voices/countdown.json?v=1',
    jake: 'voices/jake.json?v=1',
    tube: 'voices/tube.json?v=1',
  };
  const voices = {}; /* the ones that have arrived: { rate, clips } */
  let voiceJob = null;
  const fetchVoices = () =>
    (voiceJob =
      voiceJob ||
      Promise.all(
        Object.entries(VOICE_FILES).map(async ([k, url]) => {
          voices[k] = voices[k] || (await (await keptFile(url)).json());
        }),
      ).catch(() => {
        voiceJob = null; /* so that the next session tries again */
      }));
  /* a tune waits a moment for the countdown that goes on top of it, but not for long */
  const voicesSoon = () => Promise.race([fetchVoices(), new Promise(ok => setTimeout(ok, 3000))]);
  /* one clip as sound samples */
  const voiceSound = ({ clips }, k) => {
    const b = atob(clips[k]),
      n = b.length >> 1,
      x = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const v = b.charCodeAt(i * 2) | (b.charCodeAt(i * 2 + 1) << 8);
      x[i] = (v > 32767 ? v - 65536 : v) / 32768;
    }
    return x;
  };
  /* the countdown lines, or none if they are not here yet */
  const voiceClips = () => {
    const v = voices.countdown;
    return v ? (tape.words = tape.words || COUNT.map((_, k) => voiceSound(v, k))) : [];
  };
  /* mixes the voice into a track, with the countdown starting at "from" seconds. The music dips while somebody is speaking. */
  const addVoice = (all, rate, from) => {
    let top = 0;
    for (let i = 0; i < all.length; i++) top = Math.max(top, Math.abs(all[i]));
    top = top || 0.5;
    const fade = Math.round(rate * 0.15);
    voiceClips().forEach((y, k) => {
      const by = voices.countdown.rate / rate,
        x =
          by === 1
            ? y
            : Float32Array.from({ length: Math.floor(y.length / by) }, (_, i) => {
                const p = i * by,
                  j = Math.floor(p);
                return y[j] + ((y[j + 1] || 0) - y[j]) * (p - j);
              }),
        at = Math.round((from + COUNT[k][0]) * rate);
      for (let i = Math.max(-fade, -at); i < x.length + fade && at + i < all.length; i++) {
        const near = i < 0 ? -i / fade : i > x.length ? (i - x.length) / fade : 0,
          v = all[at + i] * (0.3 + 0.7 * near) + (i >= 0 && i < x.length ? x[i] * top * 0.9 : 0);
        all[at + i] = Math.max(-top, Math.min(top, v));
      }
    });
    return all;
  };
  /* only the countdown, for when a tune is not ready in time */
  const countClip = () => {
    const url = tape.count || wavOf(addVoice(new Float32Array(22050 * 6), 22050, 0), 22050);
    if (voices.countdown) tape.count = url;
    return url;
  };
  const quietClip = () => (tape.quiet = tape.quiet || wavOf(new Float32Array(22050), 22050));
  /* bad: this device cannot play the tracks, so the tunes are played live instead, as on a computer */
  const viaTape = () => APPLE && !tape.bad;
  const tapePlay = () => {
    const q = tape.el.play();
    if (q && q.catch)
      q.catch(e => {
        if (e.name === 'NotSupportedError') tape.bad = true;
      });
  };
  /* call this from a tap. It has to start playing at once, so the countdown on its own stands in if the tune is not ready yet, and the tune joins in when it is.
   late: the session is already under way, so there is no countdown, and follow() finds the right place. */
  const tapeStart = (kind, late) => {
    if (!viaTape() || S.mute) return;
    loud();
    try {
      if (!tape.el) {
        tape.el = new Audio();
        tape.el.setAttribute('playsinline', '');
        tape.el.preload = 'auto';
        tape.el.onerror = () => {
          tape.bad = true;
        };
      }
      const el = tape.el,
        t0 = performance.now(),
        run = (tape.run = (tape.run || 0) + 1);
      const load = () => {
        const m = tape.made[kind],
          go = () => {
            el.currentTime = late ? 0 : m.begins + (performance.now() - t0 > 400 ? (performance.now() - t0) / 1000 : 0);
          };
        tape.kind = kind;
        el.loop = false;
        el.src = m.url;
        if (el.readyState) go();
        else
          el.onloadedmetadata = () => {
            el.onloadedmetadata = null;
            go();
          };
        tapePlay();
      };
      tape.want = true;
      tape.piece = '';
      tape.fixed = -9;
      if (tape.made[kind]) return load();
      tape.kind = '';
      el.loop = !!late;
      el.onloadedmetadata = null;
      el.src = late ? quietClip() : countClip();
      tapePlay();
      makeTape(kind).then(() => {
        if (tape.want && tape.run === run && tape.made[kind]) load();
      });
    } catch {}
  };
  const tapeStop = () => {
    tape.want = false;
    if (tape.el && !tape.el.paused) tape.el.pause();
  };
  /* called on every frame of a session: keeps the track on the right piece and in time */
  const follow = (part, pos) => {
    try {
      const m = tape.made[tape.kind],
        el = tape.el,
        p = m && m.at[part];
      if (!p || !el.readyState || el.seeking) return;
      if (!tape.want || el.paused) {
        tape.want = true;
        tapePlay();
      }
      if (pos > p.len && p.again) pos = p.len - p.again + ((pos - p.len) % p.again);
      const now = performance.now() / 1000,
        err = p.t + Math.min(pos, p.len) - el.currentTime,
        fresh = tape.piece !== part;
      if (Math.abs(err) > 0.12 && (fresh || now - tape.fixed > 1.5)) {
        if (!fresh && now - tape.fixed < 4) tape.lag = Math.min(0.4, Math.max(0, tape.lag + err * 0.7));
        el.currentTime += err + tape.lag;
        tape.fixed = now;
      }
      tape.piece = part;
    } catch {}
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      tapeStop();
      if (tape.hold) tape.hold.pause();
    }
  });
  /* gets a tune ready while the player is reading, so that it starts on time */
  const warmUp = kind => {
    if (!S.mute) fetchVoices();
    if (viaTape() && !S.mute) setTimeout(() => makeTape(kind), 250);
  };
  /* ---------- the countdown before every session and race ----------
   The words are recorded in voices/countdown.json, and shown in large letters. */
  const COUNT = [
      [0, 'Runners, get ready!'],
      [1.7, 'On your marks!'],
      [3, 'Get set!'],
      [4.2, 'Go!'],
    ],
    COUNT_SECS = 4.2;
  /* on iPhones and iPads the voice is already in the audio track with the music. Everywhere else it is played here. */
  let calling = [];
  const speak = k => {
    if (S.mute || viaTape()) return;
    try {
      wake();
      const x = voiceClips()[k];
      if (!x) return;
      const b = ac.createBuffer(1, x.length, voices.countdown.rate),
        n = ac.createBufferSource(),
        g = ac.createGain();
      b.getChannelData(0).set(x);
      n.buffer = b;
      g.gain.value = 0.75;
      n.connect(g).connect(ac.destination);
      n.start();
      calling.push(n);
    } catch {}
  };
  const hushCount = () => {
    calling.forEach(n => {
      try {
        n.stop();
      } catch {}
    });
    calling = [];
  };
  /* returns a function to call on every frame with the seconds since the start. show is given each new line. */
  const countIn = show => {
    let said = -1,
      shown = -1;
    hushCount();
    const f = t => {
      while (said < COUNT.length - 1 && t >= COUNT[said + 1][0]) speak(++said);
      while (shown < COUNT.length - 1 && t >= COUNT[shown + 1][0]) {
        show(COUNT[++shown][1]);
        if (shown === COUNT.length - 1) beep([880], 'square', 0.45);
      }
    };
    f(0);
    return f;
  };
  const drawCount = (c, w, t) => {
    const k = COUNT.filter(x => t >= x[0]).length - 1,
      go = k === COUNT.length - 1,
      age = t - COUNT[k][0];
    if (go && age > 0.9) return;
    const size = Math.min(go ? 120 : 76, w / (go ? 3 : 7.6)) * (1 + 0.25 * Math.max(0, 1 - age * 6));
    c.save();
    c.globalAlpha = go ? Math.min(1, (0.9 - age) * 4) : 1;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.font = `800 ${size}px "Barlow Condensed","Arial Narrow",sans-serif`;
    c.lineWidth = size * 0.18;
    c.strokeStyle = '#24102f';
    c.strokeText(COUNT[k][1], w / 2, 132);
    c.fillStyle = go ? '#2bff88' : '#eaff3d';
    c.fillText(COUNT[k][1], w / 2, 132);
    c.restore();
  };
  /* the sound switch is on the settings page. Sound is on unless this device has turned it off. */
  const muteLabel = () => {
    $('setSound').checked = !S.mute;
  };
  $('setSound').onchange = () => {
    S.mute = !$('setSound').checked;
    if (S.mute) {
      hushBand(0.03);
      hushCount();
      if (tape.hold) tape.hold.pause();
    } else {
      fetchVoices();
      beep([784]);
      if (session && session.tap && !session.over)
        tapeStart(
          session.kind === 'camp'
            ? 'race-kenya'
            : session.kind === 'mile'
              ? 'race-mile'
              : session.kind === 'two'
                ? 'race-two'
                : session.kind === 'oly'
                  ? 'race-oly'
                  : session.kind === 'cross'
                    ? 'race-cross'
                    : session.kind === 'ultra'
                      ? 'race-ultra'
                      : session.kind === 'horse'
                        ? 'race-horse'
                        : session.kind === 'tube'
                          ? 'race-tube'
                          : session.kind === 'steam'
                            ? 'race-steam'
                            : session.kind,
          true,
        );
      else if (view === 'race' && running && !running.over && !calm) tapeStart('race-' + running.c.id, true);
    }
    local();
    muteLabel();
  };

  /* ---------- moving between screens ---------- */
  /* training blocks for the screen: whole ones, or up to two decimal places */
  const blk = n => +n.toFixed(2);
  /* the share of a block earned for a score from 0 to 1. A session shown without animation has no score and earns one whole block. */
  /* in a master session more of the block depends on being accurate */
  const boostFor = q =>
      q == null
        ? 1
        : MASTER.sessions.includes(levelOf)
          ? Math.round(Math.max(MASTER.least, Math.min(BOOST.most, 1 + (q - MASTER.full) * MASTER.steep)) * 100) / 100
          : Math.round((BOOST.least + (BOOST.most - BOOST.least) * q) * 100) / 100,
    pct = q => Math.round(q * 100) + '%';
  /* sessions the player runs, and where a runner's record says one has been paid for but not finished */
  const OWED = { vo2: 'owed', long: 'owedLong', lt: 'owedLt' };
  /* long runs go round the routes in order, starting with the Thames Path */
  const nextRoute = r => ROUTES[(r.runs || 0) % ROUTES.length];
  let view = '',
    frame = 0,
    running = null,
    session = null;
  const VIEWS = [
    'hello',
    'design',
    'home',
    'bank',
    'quiz',
    'sum',
    'shop',
    'plan',
    'race',
    'track',
    'board',
    'person',
    'courseSec',
    'chalSec',
    'report',
    'profile',
    'settings',
  ];
  const animate = f => {
    cancelAnimationFrame(frame);
    const t0 = performance.now();
    /* the first frame can be stamped just before t0, so the time never goes below 0 */ const tick = now => {
      const t = Math.max(0, now - t0) / 1000;
      if (f(t) !== false && !calm) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };
  const go = v => {
    if (running && v !== 'race' && !running.over) {
      running.settle();
      hushBand();
      hushCount();
    } /* leaving in the middle of a race keeps the time as it stands */
    if (session && v !== 'track') {
      hushBand();
      hushCount();
      session.over = true;
      session = null;
      setLevel('');
    } /* a session left early earns nothing, but it stays paid for */
    if (!me() && !['board', 'person', 'courseSec', 'chalSec'].includes(v)) v = 'hello';
    if (v !== 'bank') bankAsk = false;
    const same = v === view;
    view = v;
    if (!same) {
      cropDone();
      $('faceMsg').textContent =
        $('faceWon').textContent =
        $('picAskMsg').textContent =
        $('proNameMsg').textContent =
          '';
      nameShut();
    }
    if (!same) {
      $('homeMsg').hidden = true;
      $('saveMsg').textContent = '';
    }
    VIEWS.forEach(x => ($(x).hidden = x !== v));
    document.querySelectorAll('header [data-go]').forEach(b => {
      const tab =
          v === 'design' && !newcomer
            ? lookFrom
            : v === 'track'
              ? session && session.practice
                ? 'settings'
                : 'shop'
              : ['quiz', 'sum'].includes(v)
                ? 'bank'
                : ['race', 'plan', 'hello', 'design'].includes(v)
                  ? 'home'
                  : ['person', 'courseSec', 'chalSec'].includes(v)
                    ? 'board'
                    : v,
        on = b.dataset.go === tab;
      on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    });
    cancelAnimationFrame(frame);
    ({
      hello,
      design,
      home,
      bank,
      quiz,
      sum,
      shop,
      plan,
      race: () => {},
      track: trackPage,
      board,
      person,
      courseSec: coursePage,
      chalSec: chalPage,
      report,
      profile,
      settings,
    })[v]();
    if (!same) scrollTo(0, 0);
    if (['quiz', 'plan', 'track'].includes(view)) playDay();
  };
  document.querySelectorAll('header [data-go]').forEach(b => (b.onclick = () => go(b.dataset.go)));
  const jog = (cv, r, id, s = 1.75, medal) =>
    animate(t => {
      const { c, w } = fit(cv);
      drawScene(c, w, id, t * 190, t, sky(r).id);
      drawRunner(c, w * 0.42, 368, s, t * (8.2 + 2 * look(r).fit), medal ? { ...look(r), medal } : look(r));
      drawWeather(c, w, sky(r).id, t);
    });

  /* ---------- name ---------- */
  const hello = () => {
    $('nameBack').hidden = !me();
    $('nameMsg').textContent = '';
    try {
      $('name').value = sessionStorage.getItem(KEY + '-name') || '';
    } catch {}
    const demo = { vest: VESTS[1], shorts: SHORTS[0], tier: 2, shoe: '#dcf22b', fit: 0.7 };
    animate(t => {
      const { c, w } = fit($('helloCv'));
      drawScene(c, w, 'peninsula', t * 190, t);
      drawRunner(c, w / 2, 345, 1.6, t * 9.5, demo);
    });
  };
  $('name').oninput = () => {
    try {
      sessionStorage.setItem(KEY + '-name', $('name').value);
    } catch {}
  };
  $('nameForm').onsubmit = e => {
    e.preventDefault();
    const n = $('name').value.trim().replace(/\s+/g, ' ');
    if (!n) return;
    const old = Object.values(S.runners).find(r => r.name.toLowerCase() === n.toLowerCase());
    let fresh = !old;
    if (old) S.active = old.id;
    else {
      const r = newRunner(n);
      S.runners[r.id] = r;
      S.active = r.id;
      save(r);
    }
    try {
      sessionStorage.removeItem(KEY + '-name');
    } catch {}
    local();
    beep([523, 659, 784]);
    newcomer = fresh;
    go(fresh ? 'design' : 'home');
  };
  $('nameBack').onclick = () => go('home');

  /* ---------- design your runner ---------- */
  let newcomer = false,
    lookFrom = 'home';
  const design = () => {
    $('desH').textContent = newcomer ? `Design your runner, ${me().name}` : `Change ${me().name}’s look`;
    $('desGo').textContent = newcomer ? 'Start training' : 'Done';
    choices();
    animate(t => {
      const r = me();
      if (!r) return false;
      const { c, w } = fit($('desCv'));
      drawScene(c, w, course(r).id, t * 190, t);
      drawRunner(c, w / 2, 368, 2.3, t * (8.2 + 2 * look(r).fit), look(r));
    });
  };
  const choices = () => {
    const b = { ...firstLook(), ...me().body };
    $('desOpts').innerHTML = LOOKS.filter(l => !l.when || l.when(b))
      .map(l => {
        const on = b[l.id],
          of = l.of.filter(o => !o[2] || o[2](b));
        if (l.id === 'style' && b.g === 'f') of.push(...of.splice(0, 9));
        return `<div class="opt" role="group" aria-labelledby="l-${l.id}"><h2 id="l-${l.id}">${l.name}</h2><div class="row">${of.map(([id, n]) => `<button data-l="${l.id}" data-id="${id}" aria-pressed="${on === id}" ${l.swatch ? `class="sw" style="background:${id}" aria-label="${n}" title="${n}"` : ''}>${l.swatch ? '' : n}</button>`).join('')}</div></div>`;
      })
      .join('');
  };
  $('desOpts').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    const r = me(),
      { l, id } = b.dataset;
    const was = { ...firstLook(), ...r.body };
    r.body = { ...was, [l]: id };
    /* switching to a woman or girl swaps the plain starting hair for long waves and takes off any beard; both can be changed back */
    if (l === 'g' && id === 'f' && was.g !== 'f') {
      r.body.beard = 'none';
      if (was.style === 'short') r.body.style = 'wavy';
    }
    if (r.body.shape === 'curvy' && !isWoman(r.body)) r.body.shape = 'mid';
    save(r);
    beep([784]);
    if (calm) design();
    else choices();
    $('desOpts').querySelector(`[data-l="${l}"][data-id="${id}"]`).focus({ preventScroll: true });
  };
  /* Done goes back to the page the player came from */
  const editLook = from => {
    newcomer = false;
    lookFrom = from;
    go('design');
  };
  $('desGo').onclick = () => {
    const to = newcomer ? 'home' : lookFrom;
    newcomer = false;
    go(to);
    if (to === 'profile') $('proLook').focus({ preventScroll: true });
  };
  /* a new name. Everything a runner has done belongs to their id, so it all stays theirs, and every leaderboard shows the new name. */
  const nameShut = () => {
    $('proNameForm').hidden = true;
    $('proName').hidden = false;
  };
  $('proName').onclick = () => {
    $('proNameMsg').textContent = '';
    $('proNameForm').hidden = false;
    $('proName').hidden = true;
    $('proNameIn').value = me().name;
    $('proNameIn').focus();
    $('proNameIn').select();
  };
  $('proNameNo').onclick = () => {
    nameShut();
    $('proNameMsg').textContent = '';
    $('proName').focus();
  };
  $('proNameForm').onsubmit = e => {
    e.preventDefault();
    const r = me(),
      n = $('proNameIn').value.trim().replace(/\s+/g, ' ').slice(0, 16),
      like = x => x.trim().toLowerCase() === n.toLowerCase(),
      say = w => {
        $('proNameMsg').textContent = w;
      };
    if (!n) return;
    if (n === r.name) {
      nameShut();
      return say('');
    }
    if (Object.values(S.runners).some(x => x.id !== r.id && like(x.name)))
      return say(`There is already a runner called ${n} on this device. Try another name.`);
    if (
      boardAll().some(
        x => !x.real && x.id !== r.id && x.fid !== r.id && x.id !== r.from && x.fid !== r.from && like(x.name),
      ) ||
      Object.entries(dayGot).some(([id, x]) => id !== r.id && id !== r.from && like(x.name))
    )
      return say(
        `Somebody on the leaderboard is already called ${n}. Add an initial, so that people can tell you apart.`,
      );
    const was = r.name;
    r.name = n;
    r.named = Date.now();
    save(r);
    beep([659, 880]);
    nameShut();
    profile();
    say(
      `Done! ${was} is now ${n}. All your results, medals and trophies have come with you, and the leaderboards will show your new name.`,
    );
    $('proName').focus({ preventScroll: true });
  };
  $('proLook').onclick = () => editLook('profile');
  $('proTrack').onclick = () => openTrack(true);
  $('proLong').onclick = () => openTrack(true, 'long');
  $('proThresh').onclick = () => openTrack(true, 'lt');
  $('proCamp').onclick = () => openCamp(true);
  $('proMile').onclick = () => openMile(true);
  $('proOly').onclick = () => openOly(true);
  $('proCross').onclick = () => openCross(true);
  $('proBeach').onclick = () => openBeach(true);
  $('proTwo').onclick = () => openTwo(true);
  $('proSteam').onclick = () => openSteam(true);
  $('proTube').onclick = () => openTube(true);
  $('proHorse').onclick = () => openHorse(true);
  $('proUltra').onclick = () => openUltra(true);

  /* ---------- the runner's photo ----------
   A small round photo, kept in this browser. It has its own place in storage, outside S, so it is never part of a save code or a results code.
   It only goes online if the player turns on Show my photo to everyone. Then a smaller copy is shared, and pics holds everybody's.
   The photo is drawn again at a small size before it is kept, which also drops the place and date that a phone hides inside its pictures. */
  const isPic = v => typeof v === 'string' && v.length < 4e5 && /^data:image\/jpeg;base64,[\w+/=]+$/.test(v);
  let pics = {},
    picsAt = 0,
    picsKnown = false;
  try {
    for (const [id, p] of Object.entries(JSON.parse(localStorage.getItem(KEY + '-pics')) || {}))
      if (p && isPic(p.pic)) pics[id] = p;
  } catch {}
  const keepPics = () => {
    try {
      localStorage.setItem(KEY + '-pics', JSON.stringify(pics));
    } catch {}
  };
  const FACE = 320,
    faceKey = id => `${KEY}-face-${id}`,
    faces = {};
  const faceOf = id => {
    if (faces[id] === undefined) {
      let v = null;
      try {
        v = localStorage.getItem(faceKey(id));
      } catch {}
      faces[id] = v && isPic(v) ? v : null;
    }
    return faces[id] || (pics[id] && pics[id].pic) || null;
  };
  const picSend = async (id, url) => {
    if (!cloudOn || !(S.keys || {})[id]) return false;
    if (dirty.size) await flush();
    try {
      if ((await rpc('wr_photo_set', { p_id: id, p_key: S.keys[id], p_pic: url })) !== true) return false;
    } catch {
      return false;
    }
    if (url) pics[id] = { at: 0, pic: url };
    else delete pics[id];
    keepPics();
    return true;
  };
  const smaller = url =>
    new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => {
        const c = document.createElement('canvas');
        c.width = c.height = 160;
        c.getContext('2d').drawImage(i, 0, 0, 160, 160);
        ok(c.toDataURL('image/jpeg', 0.82));
      };
      i.onerror = no;
      i.src = url;
    });
  const sharePic = async (id, on) => {
    try {
      return await picSend(id, on ? await smaller(faceOf(id)) : null);
    } catch {
      return false;
    }
  };
  /* fetches photos that are new or have changed. Any that are no longer shared are dropped. */
  const readPics = async () => {
    if (!cloudOn || Date.now() - picsAt < 20000) return;
    picsAt = Date.now();
    try {
      const list = (await rpc('wr_photo_list')).filter(
          x => Array.isArray(x) && FID.test(x[0]) && Number.isFinite(x[1]),
        ),
        now = new Map(list);
      let changed = false;
      for (const id of Object.keys(pics))
        if (!now.has(id)) {
          delete pics[id];
          changed = true;
        }
      const want = list.filter(([id, at]) => !pics[id] || pics[id].at !== at).map(x => x[0]);
      for (let i = 0; i < want.length; i += 40)
        for (const [id, pic] of await rpc('wr_photos', { p_ids: want.slice(i, i + 40) }))
          if (now.has(id) && isPic(pic)) {
            pics[id] = { at: now.get(id), pic };
            changed = true;
          }
      picsKnown = true;
      if (changed) keepPics();
      if (changed && view === 'board') board();
      if (changed && view === 'home' && me()) $('hiFace').innerHTML = facePic(me());
      if (view === 'home') photoAsk();
      if (view === 'courseSec' && changed) courseDraw();
      if (view === 'profile') faceCard();
    } catch {
      picsAt = 0;
    }
  };
  /* true if the photo will still be there next time */
  const setFace = (id, url) => {
    faces[id] = url;
    try {
      url ? localStorage.setItem(faceKey(id), url) : localStorage.removeItem(faceKey(id));
      return true;
    } catch {
      return false;
    }
  };
  const faceBit = r => {
    const f = faceFor(r);
    return f ? facePic(f, 'tiny') : '';
  };
  /* whose photo goes with a line on the leaderboard: the runner, or for somebody's real parkrun times, the runner here with the same name */
  const faceFor = r =>
    S.runners[r.id] ||
    (!r.real && pics[r.fid || r.id] && { id: r.fid || r.id, name: r.name }) ||
    (r.real &&
      Object.values(S.runners).find(
        x => x.name.trim().toLowerCase() === r.name.trim().toLowerCase() && faceOf(x.id),
      )) ||
    null;
  const facePic = (r, cls = '') => (faceOf(r.id) ? `<img class="face ${cls}" src="${faceOf(r.id)}" alt="">` : '');
  let crop = null;
  /* A runner's first photo is shown to everyone unless they turn the switch off before choosing it. S.picWant holds that choice.
   S.picWait lists photos that are to be shown as soon as the runner has been saved online. Photos added before this keep the choice already made. */
  const mark = (list, id, v) => {
    S[list] = { ...S[list] };
    if (v === undefined) delete S[list][id];
    else S[list][id] = v;
    local();
  };
  const willShare = id =>
    cloudOn && (faceOf(id) ? !!(pics[id] || (S.picWait || {})[id]) : (S.picWant || {})[id] !== false);
  let picGoing = false;
  const picWaiting = async () => {
    if (picGoing) return;
    picGoing = true;
    for (const id of Object.keys(S.picWait || {})) {
      const r = S.runners[id];
      if (!r || !faceOf(id)) mark('picWait', id);
      else if (online && worth(r) && (await sharePic(id, true))) {
        mark('picWait', id);
        if (view === 'profile' && S.active === id) {
          faceCard();
          $('faceMsg').textContent = 'Everybody who plays can now see your photo.';
        }
      }
    }
    picGoing = false;
  };
  const faceCard = () => {
    const r = me(),
      has = faceOf(r.id),
      show = willShare(r.id);
    $('facePic').innerHTML = has
      ? `<img class="face big1" src="${has}" alt="Photo of ${esc(r.name)}">`
      : '<svg class="face big1" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="30" fill="#f3e9ee"/><circle cx="30" cy="24" r="10" fill="#a48fae"/><path d="M11 53c2-13 9-18 19-18s17 5 19 18a30 30 0 0 1-38 0z" fill="#a48fae"/></svg>';
    $('faceAdd').textContent = has ? 'Change photo' : 'Add a photo';
    $('faceSay').textContent = has
      ? 'This is you on the profile, home and leaderboard pages, and in your award celebrations.'
      : `${r.photoPts ? 'Add a photo of your face, if you like.' : `Add a photo of your face and win ${RULES.ask.photoPts} points.`} If you are under 18, ask a parent first.`;
    $('faceOff').hidden = !has;
    $('faceShareRow').hidden = $('faceNote').hidden = !cloudOn;
    $('faceShare').checked = show;
    $('faceShare').disabled = picBusy || (!!has && !picsKnown);
    $('faceNote').textContent = show
      ? 'Turn this off to keep your photo on this device only.'
      : 'Your photo stays on this device only. Turn this on to show it to everyone.';
    $('faceUse').textContent = show ? 'Use it and show everyone' : 'Use this photo';
    if (!picsKnown) readPics();
    if (crop && crop.id !== r.id) cropDone();
    $('faceShow').hidden = !!crop;
    $('faceEdit').hidden = !crop;
  };
  /* A nudge at the top of the Run page for a runner with no photo. It shows every second time the game is opened in a day: the 2nd, 4th, 6th and so on.
   Coming back after ten minutes away counts as opening it again. S.opens: [day, how many times]. The points are won once, whether or not the photo is shown to everyone. */
  let askShut = '',
    awayAt = 0;
  /* ---------- the owner's settings ----------
   Set on admin.html and kept online. RULES holds a tidy copy, and the last one read is kept on this device for when it is offline. With none, the game uses SALES in settings.js and the usual values here.
   days: a plan for a date, and every: the plan for all other days. all: the discount on every challenge, off: a different one for some, star: the challenge of the day, or '' to let the game choose. */
  const RULES_KEY = 'word-runner-rules',
    whole = (n, lo, hi, or) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : or),
    isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const words = (t, n) => (typeof t === 'string' ? t.trim().slice(0, n) : ''),
    BOARD_PARTS = ['fast', 'latest', 'chal', 'quiz', 'recs'];
  const tidyPlan = d => {
    const off = {};
    for (const k of Object.keys(PROMO))
      if (isObj(d.off) && Number.isFinite(d.off[k])) off[k] = whole(d.off[k], 0, 90, 0);
    return { name: words(d.name, 40), all: whole(d.all, 0, 90, 0), off, star: PROMO[d.star] ? d.star : '' };
  };
  const tidyRules = x => {
    const a = isObj(x) ? x : {},
      ask = isObj(a.ask) ? a.ask : {},
      b = isObj(a.board) ? a.board : {},
      n = isObj(a.note) ? a.note : {},
      days = {};
    if (isObj(a.days))
      for (const [d, v] of Object.entries(a.days)) if (/^\d{4}-\d\d-\d\d$/.test(d) && isObj(v)) days[d] = tidyPlan(v);
    return {
      days: isObj(a.days) ? days : null,
      every: tidyPlan(isObj(a.every) ? a.every : {}),
      ask: {
        photo: ask.photo !== false,
        photoEach: whole(ask.photoEach, 1, 10, 2),
        photoPts: whole(ask.photoPts, 10, 500, 50),
        change: ask.change !== false,
        changeAfter: whole(ask.changeAfter, 1, 50, 5),
        streak: ask.streak !== false,
        promo: ask.promo !== false,
      },
      note: {
        on: n.on === true,
        head: words(n.head, 60),
        text: words(n.text, 240),
        until: /^\d{4}-\d\d-\d\d$/.test(n.until) ? n.until : '',
      },
      board: {
        race: b.race !== false,
        raceHome: b.raceHome !== false,
        open: ['0', '1', '7'].includes(b.open) ? b.open : '0',
        off: Array.isArray(b.off) ? BOARD_PARTS.filter(k => b.off.includes(k)) : [],
      },
      abuse: tidyAbuse(a.abuse),
    };
  };
  let RULES = null,
    rulesRaw = '',
    rulesAt = 0,
    noteShut = '',
    dayPicked = false;
  const dateNow = () => new Date(today() * 864e5).toISOString().slice(0, 10);
  const setRules = raw => {
    rulesRaw = raw;
    let x = null;
    try {
      x = JSON.parse(raw);
    } catch {}
    RULES = tidyRules(x);
    const b = RULES.board;
    $('dayCard').hidden = !b.race;
    $('homeDay').hidden = $('sumDay').hidden = !b.race || !b.raceHome;
    document.querySelectorAll('[data-part]').forEach(el => (el.hidden = b.off.includes(el.dataset.part)));
    $('toRecs').hidden = b.off.includes('recs');
    $('streakLine').hidden = !RULES.ask.streak;
  };
  const readRules = async () => {
    if (!cloudOn || Date.now() - rulesAt < 60000) return;
    rulesAt = Date.now();
    try {
      const got = await rpc('wr_settings'),
        raw = JSON.stringify(isObj(got) ? got : null);
      if (raw === rulesRaw) return;
      setRules(raw);
      try {
        localStorage.setItem(RULES_KEY, raw);
      } catch {}
      if (view === 'home' && me()) home();
      if (view === 'board' && !dayPicked) {
        dayTabs.open = RULES.board.open;
        dayDraw();
      }
      if (view === 'shop' && shopTabs.open === 'goals') shop();
    } catch {
      rulesAt = 0;
    }
  };
  /* "admin abuse": for a time the owner picks, new rounds can have a different number of questions, and second tries can win points. A round that has already started keeps its own length, in cur.size. Second tries work straight away, even in a round that has already started, and until the end of one that started in time (cur.two).
   Second tries only win points. The quiz race, the topics and the trophies still count answers that are right first time.
   The words are in settings.js, so that admin.html shows the same ones. */
  const abuseOn = () => {
      const a = RULES.abuse,
        t = Date.now();
      return a.on && t >= a.from && t < a.to;
    },
    roundSize = () => (abuseOn() ? RULES.abuse.size : ROUND),
    sizeOf = u => (u && u.size) || ROUND,
    twoTries = u => !!u.two || (abuseOn() && RULES.abuse.two);
  const sized = text => text.replace(/\b10\b/, roundSize());
  let abuseWas = '';
  const abuseCard = () => {
    const a = RULES.abuse,
      t = Date.now(),
      on = abuseOn(),
      soon = a.on && a.early && t < a.from && a.from - t < 864e5,
      el = $('abuse');
    abuseWas = String(on);
    el.hidden = !on && !soon;
    if (el.hidden) return;
    const w = abuseSay(a, t);
    $('abuseH').textContent = w.head;
    $('abuseWhat').textContent = w.what;
    $('abuseWhen').textContent = w.when;
    $('abuseLeft').textContent = w.left;
  };
  setInterval(() => {
    if (document.hidden || !me()) return;
    readRules();
    if (view !== 'home') return;
    if (String(abuseOn()) !== abuseWas) home();
    else abuseCard();
  }, 5000);
  /* a phone can keep the game open for days, so the Run page checks whether there is a newer one and loads it. Everything is saved already, and it only tries once for each version. */
  const MY_V = ((document.querySelector('script[src^="game.js"]') || {}).src || '').split('v=')[1] || '';
  let freshAt = Date.now();
  const freshen = async () => {
    if (!cloudOn || !MY_V || Date.now() - freshAt < 3e5) return;
    freshAt = Date.now();
    try {
      const a = await fetch(location.pathname, { cache: 'no-store' }),
        v = a.ok && ((await a.text()).match(/game\.js\?v=(\d+)/) || [])[1];
      if (!v || +v <= +MY_V || sessionStorage.getItem('word-runner-v') === v) return;
      if (
        view !== 'home' ||
        !$('finale').hidden ||
        (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))
      ) {
        freshAt = 0;
        return;
      }
      sessionStorage.setItem('word-runner-v', v);
      await flush();
      location.reload();
    } catch {}
  };
  /* a message from the owner, at the top of the Run page. Closing it hides it until the words change. */
  const noteCard = () => {
    const n = RULES.note,
      id = n.head + '|' + n.text,
      el = $('ownerNote');
    el.hidden =
      !n.on || !(n.head || n.text) || (!!n.until && dateNow() > n.until) || noteShut === id || S.noteShut === id;
    if (el.hidden) return;
    $('ownerNoteH').hidden = !n.head;
    $('ownerNoteH').textContent = n.head;
    $('ownerNoteP').textContent = n.text;
    $('ownerNoteNo').onclick = () => {
      noteShut = S.noteShut = id;
      local();
      el.hidden = true;
      $('start').focus({ preventScroll: true });
    };
  };
  const opened = () => {
    const [d, n] = S.opens || [];
    S.opens = [today(), d === today() ? n + 1 : 1];
    askShut = '';
    local();
  };
  const photoAsk = () => {
    const r = me(),
      el = $('photoAsk');
    if (!r) return;
    const sure = !cloudOn || picsKnown || !(S.vers || {})[r.id]; /* they may have a photo online that is not here yet */
    el.hidden =
      !RULES.ask.photo ||
      !(S.opens && S.opens[0] === today() && S.opens[1] % RULES.ask.photoEach === 0) ||
      askShut === r.id ||
      !sure ||
      !!faceOf(r.id);
    if (el.hidden) return;
    $('photoAskH').textContent = r.photoPts ? 'Add your photo' : `Add your photo and win ${RULES.ask.photoPts} points!`;
    $('photoAskSay').textContent =
      `${r.name}, see your own face on the leaderboard, on your profile and in your award celebrations. It makes racing your family and friends much more fun!`;
  };
  $('photoAskGo').onclick = () => {
    go('profile');
    $('faceCard').scrollIntoView({ block: 'center' });
    $('faceAdd').click();
  };
  $('photoAskNo').onclick = () => {
    askShut = S.active;
    $('photoAsk').hidden = true;
    $('start').focus({ preventScroll: true });
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) awayAt = Date.now();
    else if (awayAt && Date.now() - awayAt > 6e5) {
      opened();
      if (view === 'home') photoAsk();
    }
    if (!document.hidden) {
      readRules();
      if (view === 'home') freshen();
    }
  });
  const cropDone = () => {
    if (crop) URL.revokeObjectURL(crop.url);
    crop = null;
    $('faceFile').value = '';
  };
  /* x and y are the middle of the circle, in the photo's own pixels. The circle always stays inside the photo. */
  const cropDraw = () => {
    if (!crop) return;
    const { img, w, h } = crop,
      side = Math.min(w, h) / crop.zoom,
      half = side / 2;
    crop.x = Math.max(half, Math.min(w - half, crop.x));
    crop.y = Math.max(half, Math.min(h - half, crop.y));
    const c = $('faceCv').getContext('2d');
    c.fillStyle = '#fff';
    c.fillRect(0, 0, FACE, FACE);
    c.imageSmoothingQuality = 'high';
    c.drawImage(img, crop.x - half, crop.y - half, side, side, 0, 0, FACE, FACE);
  };
  const cropMove = (dx, dy) => {
    const k = Math.min(crop.w, crop.h) / crop.zoom;
    crop.x -= dx * k;
    crop.y -= dy * k;
    cropDraw();
  };
  $('faceAdd').onclick = () => {
    $('faceMsg').textContent = '';
    $('faceFile').click();
  };
  $('faceFile').onchange = () => {
    const f = $('faceFile').files[0],
      id = me() && me().id;
    if (!f || !id) return;
    const url = URL.createObjectURL(f),
      img = new Image(),
      bad = () => {
        URL.revokeObjectURL(url);
        $('faceFile').value = '';
        $('faceMsg').textContent =
          'That file could not be opened as a photo. Try another one, or take a screenshot of it and use that.';
      };
    img.onerror = bad;
    img.onload = () => {
      if (!img.naturalWidth) return bad();
      if (!me() || me().id !== id) return URL.revokeObjectURL(url);
      cropDone();
      crop = {
        id,
        url,
        img,
        w: img.naturalWidth,
        h: img.naturalHeight,
        zoom: 1,
        x: img.naturalWidth / 2,
        y: img.naturalHeight * (img.naturalHeight > img.naturalWidth ? 0.42 : 0.5),
      };
      $('faceZoom').value = 1;
      faceCard();
      cropDraw();
      $('faceCv').focus({ preventScroll: true });
      $('faceCard').scrollIntoView({ block: 'nearest' });
    };
    img.src = url;
  };
  $('faceZoom').oninput = () => {
    if (crop) {
      crop.zoom = +$('faceZoom').value;
      cropDraw();
    }
  };
  {
    const cv = $('faceCv'),
      at = new Map();
    let gap = 0;
    const spread = () => {
      const [a, b] = [...at.values()];
      return Math.hypot(a[0] - b[0], a[1] - b[1]);
    };
    cv.onpointerdown = e => {
      if (!crop) return;
      cv.setPointerCapture(e.pointerId);
      at.set(e.pointerId, [e.clientX, e.clientY]);
      if (at.size === 2) gap = spread();
    };
    /* one finger moves the photo and two fingers zoom it */
    cv.onpointermove = e => {
      const was = at.get(e.pointerId);
      if (!was || !crop) return;
      at.set(e.pointerId, [e.clientX, e.clientY]);
      const wide = cv.clientWidth;
      if (at.size === 1) cropMove((e.clientX - was[0]) / wide, (e.clientY - was[1]) / wide);
      else if (at.size === 2 && gap) {
        const now = spread();
        crop.zoom = Math.max(1, Math.min(5, (crop.zoom * now) / gap));
        gap = now;
        $('faceZoom').value = crop.zoom;
        cropDraw();
      }
    };
    cv.onpointerup = cv.onpointercancel = e => {
      at.delete(e.pointerId);
      gap = 0;
    };
    cv.onkeydown = e => {
      const d = { ArrowLeft: [0.04, 0], ArrowRight: [-0.04, 0], ArrowUp: [0, 0.04], ArrowDown: [0, -0.04] }[e.key];
      if (d && crop) {
        e.preventDefault();
        cropMove(...d);
      }
    };
  }
  $('faceUse').onclick = () => {
    if (!crop) return;
    const id = crop.id,
      all = willShare(id);
    cropDraw();
    const first = !faceOf(id) && !me().photoPts,
      kept = setFace(crop.id, $('faceCv').toDataURL('image/jpeg', 0.86));
    cropDone();
    if (first) {
      const r = S.runners[id];
      r.photoPts = 1;
      r.pts += RULES.ask.photoPts;
      r.earned += RULES.ask.photoPts;
      save(r);
    }
    faceCard();
    $('faceWon').textContent = first
      ? `You won ${RULES.ask.photoPts} points for adding your photo! You now have ${me().pts} to spend.`
      : '';
    $('faceMsg').textContent = kept
      ? all
        ? 'Looking good! Showing it to everyone…'
        : 'Looking good! Your photo is saved on this device only.'
      : 'Your photo is showing, but this browser would not save it, so it will be gone next time.';
    beep([784, 988]);
    $('faceAdd').focus({ preventScroll: true });
    if (all) setShare(id, true);
  };
  $('faceStop').onclick = () => {
    cropDone();
    faceCard();
    $('faceAdd').focus({ preventScroll: true });
  };
  let picBusy = false;
  const setShare = async (id, on) => {
    if (picBusy) return;
    mark('picWant', id, on);
    mark('picWait', id, on ? 1 : undefined);
    const r = S.runners[id];
    if (!on && !pics[id]) {
      faceCard();
      $('faceMsg').textContent = 'Your photo stays on this device only.';
      return true;
    }
    if (on && !worth(r)) {
      faceCard();
      $('faceMsg').textContent =
        'Looking good! Everyone will see your photo once you have answered your first question.';
      return true;
    }
    picBusy = true;
    faceCard();
    $('faceMsg').textContent = on ? 'Showing it to everyone…' : 'Saving…';
    const ok = await sharePic(id, on);
    if (ok) mark('picWait', id);
    picBusy = false;
    if (view === 'profile') faceCard();
    $('faceMsg').textContent = ok
      ? on
        ? r.hide
          ? 'Saved. You are hidden from the leaderboard, so nobody will see it until you turn that back on in Settings.'
          : 'Everybody who plays can now see your photo.'
        : 'Your photo is private again. It stays on this device only.'
      : on
        ? 'No connection just now. Everyone will see your photo as soon as it is back.'
        : 'That could not be saved just now. Check your connection and try again.';
    return ok;
  };
  $('faceShare').onchange = () => {
    const id = me().id,
      on = $('faceShare').checked;
    if (faceOf(id)) return setShare(id, on);
    mark('picWant', id, on);
    faceCard();
    $('faceMsg').textContent = '';
  };
  $('faceOff').onclick = async () => {
    const id = me().id,
      was = !!pics[id];
    if (was && !(await picSend(id, null))) {
      $('faceMsg').textContent =
        'Your photo could not be taken off the website just now. Check your connection and try again.';
      return;
    }
    mark('picWait', id);
    setFace(id, null);
    faceCard();
    $('faceMsg').textContent = was
      ? 'Photo removed from this device and from the website.'
      : 'Photo removed from this device.';
    $('faceAdd').focus({ preventScroll: true });
  };

  /* the photo in the award nights and parties, in a gold frame with stars going round it. Nothing shows for a runner with no photo. */
  const showFinFace = r => {
    const u = faceOf(r.id),
      el = $('finFace');
    el.hidden = true;
    el.classList.remove('off');
    el.innerHTML = u
      ? `<i class="rays"></i><i class="ring"></i><img src="${u}" alt="Photo of ${esc(r.name)}">${[0, 1, 2, 3, 4, 5].map(i => `<b style="--a:${i * 60}deg"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L10 15.2l-5.6 3.1 1.2-6.3L1 7.6l6.300-.8z"/></svg></b>`).join('')}`
      : '';
    void el.offsetWidth;
    el.hidden = !u;
  };

  /* ---------- the challenge of the day ----------
   One challenge is suggested on the Run page, and again after the daily streak. If the runner can start three or more now, it is one of those, a different one each day. With one or two, every other day is one they are close to. When everything is done, it is their own records to beat. */
  const PROMO = {
    steam: [
      STEAM,
      q => openSteam(q),
      () => steamPic(),
      'Dive down the hills, fly off the tops, and get home before the train!',
    ],
    tube: [
      TUBE,
      q => openTube(q),
      () => tubePic(),
      'Eighty seconds, one train, and a street full of tourists. Can you catch it?',
    ],
    horse: [HORSE, q => openHorse(q), () => horsePic(), 'Three horses are coming after you. Can you get home first?'],
    beach: [BEACH, q => openBeach(q), () => beachPic(), 'How far can you run on wobbly legs without falling over?'],
    ultra: [
      ULTRA,
      q => openUltra(q),
      () => ultraPic(),
      'Run 100 km from Tokyo to Mount Fuji with Jake. Run harder, not smarter!',
    ],
    cross: [
      CROSS,
      q => openCross(q),
      () => crossPic(),
      'Mud, hay bales and a sprint finish. Can you win a European medal?',
    ],
    camp: [CAMP, q => openCamp(q), () => campPic(), 'Run with the marathon stars, high in the mountains of Kenya.'],
    two: [TWO, q => openTwo(q), () => twoPic(), 'Join the pacers and help Eliud Kipchoge break two hours.'],
    mile: [MILE, q => openMile(q), () => milePic(), 'Race the fastest 1500m runners in the world under the lights.'],
    oly: [OLY, q => openOly(q), () => olyPic(), 'Eighty thousand people are waiting. Can you win Olympic gold?'],
  };
  /* sale days (SALES in settings.js). Every price in the game reads T.cost, so the discount is taken off here once. A price that is on the screen before the start stays the same past midnight. */
  const saleDay = () => {
      if (RULES.days) return RULES.days[dateNow()] || RULES.every;
      const { name, all, star, ...off } = SALES[dateNow()] || {};
      return tidyPlan({ name, all, star, off });
    },
    oneDay = () => !RULES.days || !!RULES.days[dateNow()];
  /* the challenges that players can see today */
  const promoKeys = () => Object.keys(PROMO).filter(k => !hiddenYet(k));
  /* some challenges cost less for their first hours, unless the owner has set a price for the day */
  const introOff = k => {
    const T = PROMO[k][0],
      q = T.intro ? Date.now() - Date.parse(T.from) : -1;
    return q >= 0 && q < T.intro.hours * 36e5 ? T.intro.off : null;
  };
  const offNow = k => (hiddenYet(k) ? 0 : (saleDay().off[k] ?? introOff(k) ?? saleDay().all));
  /* the challenge to push: the one the owner chose, or else the one with a bigger discount than the rest */
  const saleNow = () => {
    const d = saleDay(),
      keys = promoKeys();
    return (
      (keys.includes(d.star) && d.star) ||
      keys.filter(k => offNow(k) > d.all).sort((a, b) => offNow(b) - offNow(a))[0] ||
      ''
    );
  };
  for (const [k, [T]] of Object.entries(PROMO)) {
    const full = T.cost,
      now = () => Math.ceil((full * (100 - offNow(k))) / 100);
    T.full = full;
    Object.defineProperty(T, 'cost', {
      get: () => (view === 'track' && session && session.kind === k ? (session.price ??= now()) : now()),
    });
  }
  const paidFor = (r, k) => (k === 'beach' ? !!r.beach : !!(r.train[k] || r['owed' + k[0].toUpperCase() + k.slice(1)])),
    offOf = (r, k) => {
      const T = PROMO[k][0];
      return paidFor(r, k) ? 0 : Math.round((1 - T.cost / T.full) * 100);
    },
    saleTag = (r, k) => (offOf(r, k) ? `<b class="sale">${offOf(r, k)}% off${oneDay() ? ' today' : ''}</b>` : '');
  const saleBar = (r, k) => {
    const T = PROMO[k][0],
      tag = saleTag(r, k);
    return tag && `<p class="saleBar">${tag}<span>Only <b>${T.cost} points</b> instead of <s>${T.full}</s></span></p>`;
  };
  /* the sale in one sentence, when it has a name */
  const saleNews = () => {
    const d = saleDay(),
      by = {};
    if (!d.name) return '';
    for (const k of promoKeys()) if (offNow(k) !== d.all && offNow(k)) (by[offNow(k)] ||= []).push(chalOf(k).name);
    const some = Object.keys(d.off)
        .filter(k => promoKeys().includes(k))
        .some(k => offNow(k) < d.all),
      parts = [
        ...(d.all ? [`${d.all}% off ${some ? 'most challenges' : 'every challenge'}`] : []),
        ...Object.entries(by)
          .sort((a, b) => b[0] - a[0])
          .map(
            ([n, l]) =>
              `${n}% off ${['Man v Horse', 'Race the Tube', 'Beat the Steam Train'].includes(l[0]) ? '' : 'the '}${listed(l)}`,
          ),
      ];
    return parts.length
      ? `<p class="saleNews"><b>${esc(d.name)}${oneDay() ? ', today only' : ''}!</b> ${parts.length > 1 ? `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}` : parts[0]}.</p>`
      : '';
  };
  /* how near a locked challenge is, from 0 to 1 */
  const chNear = (r, k) => {
    const b = best(r.races),
      fast = b ? Math.min(0.99, GOAL / b.t) ** 3 : 0;
    return k === 'ultra'
      ? r.train.long / ULTRA.blocks
      : k === 'cross'
        ? blocksDone(r, CROSS.blocks) / (3 * CROSS.blocks)
        : k === 'camp' || k === 'two'
          ? fast
          : k === 'horse' || k === 'tube'
            ? 1
            : k === 'steam'
              ? 0.97
              : k === 'mile'
                ? (blocksDone(r, TRAIN_MAX) / (3 * TRAIN_MAX)) * 0.98
                : r.train.mile
                  ? 1
                  : 0;
  };
  const promoAll = r =>
    CHALLENGES.map(c => {
      const k = c.id,
        T = PROMO[k][0],
        open = c.open(r),
        paid =
          k === 'beach'
            ? !!r.beach
            : !!r[
                {
                  camp: 'owedCamp',
                  two: 'owedTwo',
                  mile: 'owedMile',
                  oly: 'owedOly',
                  cross: 'owedCross',
                  ultra: 'owedUltra',
                  horse: 'owedHorse',
                  tube: 'owedTube',
                  steam: 'owedSteam',
                }[k]
              ],
        did = c.did(r);
      return { c, k, T, state: did ? 'done' : !open ? 'locked' : paid ? 'paid' : r.pts >= T.cost ? 'ready' : 'short' };
    });
  const promoOf = r => {
    const day = today(),
      deal = saleNow(),
      turn = l => l[((day % l.length) + l.length) % l.length],
      all = [...promoAll(r), ...promoMaster(r)],
      pick = f => all.filter(x => f.includes(x.state));
    if (deal) return all.find(x => x.k === deal && !x.master);
    const now = pick(['paid', 'ready']),
      soon = [
        ...pick(['short']),
        ...pick(['locked'])
          .sort((a, b) => (b.near ?? chNear(r, b.k)) - (a.near ?? chNear(r, a.k)))
          .slice(0, 2),
      ];
    if (now.length > 2) return turn(now);
    if (now.length) return soon.length && day % 2 ? soon[(day >> 1) % soon.length] : now[(day >> 1) % now.length];
    return turn(soon.length ? soon : pick(['done']));
  };
  /* a challenge that cannot be started yet sends the runner to the questions, to earn the points for it */
  const toQuiz = r =>
      r.ready ? 'Run my parkrun, then answer more' : r.cur ? 'Carry on answering' : `Answer ${roundSize()} questions`,
    goQuiz = () => {
      const r = me();
      if (r && r.ready) return go('plan');
      go('home');
      if (r) $('start').click();
    };
  const promoWords = (r, x) => {
    const { k, T, state } = x,
      half =
        !x.master && offOf(r, k)
          ? `${oneDay() ? 'Today only: ' : 'Special price: '}${T.cost} points instead of ${T.full}. `
          : '';
    return state === 'done'
      ? [`You have already done this one. Can you beat your best? ${x.c.score(r)}.`, 'Beat my best', false]
      : state === 'paid'
        ? [k === 'beach' ? 'Every run is free.' : 'You have already paid, so this try is free.', 'Try it now', false]
        : state === 'ready'
          ? [
              half ? `${half}You have enough points.` : `You have enough points: it costs ${T.cost}.`,
              'Try it now',
              false,
            ]
          : state === 'short'
            ? [
                `${half}You need ${plural(T.cost - r.pts, 'more point')} to enter. Every question you get right earns points!`,
                toQuiz(r),
                true,
              ]
            : [
                `${half}To unlock it: ${x.c.need(r).replace(/^./, q => q.toLowerCase())}. Answer questions to earn the points you need!`,
                toQuiz(r),
                true,
              ];
  };
  const promoGo = x => {
    if (promoWords(me(), x)[2]) goQuiz();
    else if (x.master) openMaster(x.k);
    else PROMO[x.k][1](false);
    scrollTo(0, 0);
  };
  /* a challenge that has just opened has its own card above the challenge of the day, for its first few days and until it is won */
  const newOff = {},
    FRESH = [
      ['steam', STEAM, 'newSteam'],
      ['tube', TUBE, 'newTube'],
      ['horse', HORSE, 'newChal'],
    ];
  const newCard = r => {
    for (const [k, T, id] of FRESH) {
      const el = $(id),
        days = (Date.parse(dateNow()) - Date.parse(T.from.slice(0, 10))) / 864e5;
      if (hiddenYet(k) || newOff[k] || days >= T.fresh || r.train[k]) {
        el.hidden = true;
        continue;
      }
      const x = promoAll(r).find(q => q.k === k),
        [words, label] = promoWords(r, x);
      el.hidden = false;
      el.innerHTML = `<div class="promoPic">${PROMO[k][2]()}<span>${days ? 'New' : 'New today'}</span>${saleTag(r, k)}</div><div class="promoIn"><h2>${x.c.name}</h2><p><b>${PROMO[k][3]}</b></p>${chChips(r, k)}<p>${words}</p><div class="row"><button class="go">${label}</button><button>Not now</button></div></div>`;
      const [a, b] = el.querySelectorAll('button');
      a.onclick = () => promoGo(x);
      b.onclick = () => {
        newOff[k] = true;
        el.hidden = true;
        $('start').focus();
      };
    }
  };
  /* ---------- coming soon ----------
   Challenges that have not opened yet, with a clock counting down to each one. The card goes by itself when the last one has opened. */
  const SOON = [
    [
      'steam',
      'Beat the Steam Train',
      STEAM,
      'Fourteen miles of giant hills, one button, and one very fast little engine. Dive, fly, and get home first. It is hard!',
      () => steamPic(),
    ],
    [
      'horse',
      'Man v Horse',
      HORSE,
      'Three horses. Twenty-two miles of Welsh hills. You get a 15 minute start, and then they come after you!',
      () => horsePic(),
    ],
    [
      'tube',
      'Race the Tube',
      TUBE,
      'Jump off a train, sprint through the streets of London, and catch the same train at the next station. You have 80 seconds!',
      () => tubePic(),
    ],
  ];
  const opensAt = T =>
    T.from.length > 10
      ? Date.parse(T.from)
      : new Date(...T.from.split('-').map((x, i) => (i === 1 ? x - 1 : +x))).getTime();
  const opensWhen = T => {
    const d = new Date(opensAt(T)),
      n = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 - today()),
      h = d.getHours(),
      m = d.getMinutes();
    if (!h && !m)
      return n === 1
        ? 'Tonight at midnight'
        : `Midnight, ${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}`;
    return `${n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} at ${h === 12 && !m ? 'midday' : `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''}${h < 12 ? 'am' : 'pm'}`}`;
  };
  /* the discount on the day it opens */
  const opensOff = (k, T) => {
    const d = new Date(opensAt(T)),
      day = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10),
      p = RULES.days && RULES.days[day];
    return p && p.off[k] !== undefined ? p.off[k] : T.intro ? T.intro.off : p ? p.all : 0;
  };
  const soonList = () => SOON.filter(([, , T]) => opensAt(T) > Date.now()),
    soonLeft = T => {
      const s = Math.max(0, Math.ceil((opensAt(T) - Date.now()) / 1000));
      return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60];
    };
  const soonCard = () => {
    const el = $('soon'),
      list = soonList();
    el.hidden = !list.length;
    if (!list.length) return (el.innerHTML = '');
    const key = list.map(x => x[0]).join() + today() + list.map(([k, , T]) => opensOff(k, T)).join();
    if (el.dataset.key !== key || !el.innerHTML) {
      el.dataset.key = key;
      el.innerHTML = `<h2>Coming soon!</h2><p>${list.length > 1 ? `${list.length > 2 ? 'Three' : 'Two'} brand new challenges are nearly here.` : 'A brand new challenge is nearly here.'} Earn your points now, and be ready at the start line.</p>${list
        .map(([k, name, T, say, pic]) => {
          const off = opensOff(k, T);
          return `<div class="soonOne"><div class="promoPic">${pic()}<span>${opensWhen(T)}</span>${off ? `<b class="sale">${off}% off at launch</b>` : ''}</div><div class="soonIn"><h3>${name}</h3><p>${say}</p><div class="soonClock" role="timer" aria-live="off" data-soon="${k}">${['hours', 'mins', 'secs'].map(u => `<span><b>00</b>${u}</span>`).join('')}</div></div></div>`;
        })
        .join('')}`;
    }
    soonTick();
  };
  const soonTick = () => {
    for (const q of $('soon').querySelectorAll('[data-soon]')) {
      const t = soonLeft(SOON.find(x => x[0] === q.dataset.soon)[2]);
      q.querySelectorAll('b').forEach((b, i) => {
        const s = String(t[i]).padStart(2, '0');
        if (b.textContent !== s) b.textContent = s;
      });
    }
  };
  setInterval(() => {
    if (view !== 'home' || document.hidden || $('soon').hidden) return;
    if (soonList().length !== $('soon').querySelectorAll('[data-soon]').length) {
      soonCard();
      newDay();
    } else soonTick();
  }, 1000);
  /* the page is opened again when the day comes, if somebody has left it open */
  const newDay = () => {
    if (
      ((!HORSE_ON && dateNow() >= HORSE.from) ||
        (!TUBE_ON && Date.now() >= Date.parse(TUBE.from)) ||
        (!STEAM_ON && Date.now() >= Date.parse(STEAM.from))) &&
      view === 'home' &&
      $('finale').hidden &&
      !document.hidden &&
      !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))
    )
      flush().then(() => location.reload());
  };
  setInterval(newDay, 60000);
  document.addEventListener('visibilitychange', newDay);
  let promoOff = -1;
  const promoCard = r => {
    const el = $('promo');
    if (promoOff === today() || !RULES.ask.promo) return (el.hidden = true);
    const x = promoOf(r),
      [words, label] = promoWords(r, x);
    FRESH.forEach(([k, , id]) => {
      if (x.k === k) $(id).hidden = true;
    });
    el.hidden = false;
    el.innerHTML = `<div class="promoPic">${PROMO[x.k][2]()}<span>Challenge of the day</span>${x.master ? '' : saleTag(r, x.k)}</div>${saleNews()}<div class="promoIn"><h2>${x.c.name}</h2><p><b>${x.master ? `${MASTER_CH[x.k].goal}.` : PROMO[x.k][3]}</b></p>${x.state === 'done' ? '' : chChips(r, x.master ? x.k + '2' : x.k)}<p>${words}</p><div class="row"><button class="go" id="promoGo">${label}</button><button id="promoAll">See all challenges</button><button id="promoNo">Not today</button></div></div>`;
    $('promoGo').onclick = () => promoGo(x);
    $('promoAll').onclick = () => {
      shopTabs.open = 'goals';
      go('shop');
    };
    $('promoNo').onclick = () => {
      promoOff = today();
      el.hidden = true;
      $('start').focus();
    };
  };

  /* ---------- home ---------- */
  /* a place for the master trophy of each challenge, in the same order as the first badges. It is always there, so everybody can see what comes next. Your own ones say Locked until the master level opens. */
  const masterMedals = (r, none) => {
    const all = Object.keys(MASTER_SHORT).filter(k => r.train[k + '2'] || !hiddenYet(k)),
      n = all.filter(k => r.train[k + '2']).length,
      mine = none === 'To win';
    return `<h3 class="mHead">${MASTER_STAR}Master level</h3><p class="small" style="margin:0">${n} of ${all.length} won. These are for the harder version of each challenge.</p><div class="medals">${all
      .map(k => {
        const has = r.train[k + '2'];
        return `<div>${masterBadge(k, has)}<b>${MASTER_SHORT[k]}</b><small>${has ? 'Won' : mine && chState(r, masterQ(r, k)) === 'locked' ? 'Locked' : none}</small></div>`;
      })
      .join('')}</div>`;
  };
  /* every medal and badge in a grid. none: what to write under one that has not been won */
  const medalsShow = (r, none = 'To win') =>
    `<div class="medals">${AWARDS.map(a => {
      const on = wonBy(r, a);
      return `<div>${medalSvg(a, on)}<b>${a.n % 1 ? '' : 'Sub '}${shortTime(a.n)}</b><small>${on ? 'Won' : none}</small></div>`;
    }).join(
      '',
    )}<div>${ultraBadge(!!r.train.ultra)}<b>Ultra</b><small>${r.train.ultra ? 'Won' : none}</small></div>${STEAM_ON || r.train.steam ? `<div>${steamBadge(r.train.steam)}<b>Steam</b><small>${r.train.steam ? 'Beaten' : none}</small></div>` : ''}${TUBE_ON || r.train.tube ? `<div>${tubeBadge(r.train.tube)}<b>Tube</b><small>${r.train.tube ? 'Beaten' : none}</small></div>` : ''}${HORSE_ON || r.train.horse ? `<div>${horseBadge(r.train.horse)}<b>Horses</b><small>${r.train.horse ? 'Beaten' : none}</small></div>` : ''}<div>${crossBadge(crossPlace(r))}<b>Cross</b><small>${crossPlace(r) ? OLY_MEDALS[crossPlace(r)].name : none}</small></div><div>${badgePic(!!r.train.camp)}<b>Kenya</b><small>${r.train.camp ? 'Won' : none}</small></div><div>${twoBadge(!!r.train.two)}<b>1:59</b><small>${r.train.two ? 'Won' : none}</small></div><div>${mileBadge(!!r.train.mile)}<b>1500m</b><small>${r.train.mile ? 'Won' : none}</small></div><div>${olyBadge(olyPlace(r))}<b>Olympic</b><small>${olyPlace(r) ? OLY_MEDALS[olyPlace(r)].name : none}</small></div><div>${beachShell(BEACH.shells.length - 1, shellsOf(r) === BEACH.shells.length)}<b>Beach</b><small>${shellsOf(r) === BEACH.shells.length ? 'Won' : shellsOf(r) ? `${shellsOf(r)} of ${BEACH.shells.length}` : none}</small></div></div>${masterMedals(r, none)}`;
  const home = () => {
    $('keepMsg').textContent = '';
    keep();
    if (me() && me().rounds) holdOn();
    const r = me(),
      c = course(r),
      b = best(r.races),
      last = r.races[r.races.length - 1];
    $('hi').textContent = b
      ? b.t < GOAL
        ? `${r.name}, you broke ${shortTime(won(r).pop().n)}!`
        : `Ready to run, ${r.name}?`
      : `Welcome, ${r.name}`;
    $('hiFace').innerHTML = facePic(r);
    $('intro').textContent = r.ready
      ? `Your points are in. Next stop: ${c.name} parkrun. The forecast is ${sky(r).name.toLowerCase()}.`
      : r.cur
        ? `You stopped at question ${r.cur.n + 1}. Finish the round to earn your place on the start line.`
        : `${sized(SETS[setOf(r)].ask)} to earn points and a place at ${c.name} parkrun. ${last ? '' : 'Beat 25 minutes to win your first medal.'}`;
    {
      const n = streakNow(r),
        done = r.streak && r.streak.last >= today();
      $('streakLine').textContent = n
        ? `Training streak: ${plural(n, 'day')}. ${done ? 'Come back tomorrow to keep it going.' : `Play today to make it ${n + 1}!`}`
        : 'Play today to start a training streak and win new kit.';
    }
    $('start').textContent = r.ready
      ? 'Get race ready'
      : r.cur
        ? `Carry on with question ${r.cur.n + 1}`
        : `Start round ${r.rounds + 1}`;
    $('nums').innerHTML = [
      [b ? mmss(b.t) : 'None yet', '5k personal best'],
      [r.pts, 'points to spend'],
      [blk(sessions(r)), 'training blocks'],
      [stage(r), 'fitness'],
    ]
      .map(([a, l]) => `<div><span class="big">${a}</span>${l}</div>`)
      .join('');
    $('homeBankN').textContent = SETS[setOf(r)].name;
    abuseCard();
    photoAsk();
    noteCard();
    dayCard(r);
    readDays();
    soonCard();
    newCard(r);
    promoCard(r);
    readRules();
    freshen();
    newDay();
    const next = nextAward(r);
    $('homeCab').innerHTML =
      `<b>${r.tens || 0}</b> perfect ${r.tens === 1 ? 'round' : 'rounds'} and <b>${topRounds(r)}</b> of 9 or 10 out of 10`;
    $('medals').innerHTML =
      `${medalsShow(r)}<p>${!next ? 'You have broken every 5k time. What a runner!' : `Next medal: break ${minutes(next.n)}.${b ? ` That is ${mmss(b.t - next.t + 1)} faster than your best.` : ''}`}</p>`;
    const others = Object.values(S.runners).filter(x => x.id !== r.id);
    $('who').innerHTML =
      others.map(x => `<button data-r="${esc(x.id)}">${facePic(x, 'tiny')}Switch to ${esc(x.name)}</button>`).join('') +
      '<button data-look>Change my look</button><button data-new>Add a runner</button><button data-move>Play on another device</button>';
    jog($('homeCv'), r, c.id, 1.75, won(r).pop());
  };
  $('who').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.r) {
      S.active = b.dataset.r;
      local();
      go('home');
    } else if ('look' in b.dataset) editLook('home');
    else if ('move' in b.dataset) {
      go('settings');
      $('moveCard').scrollIntoView();
      $('moveCard').focus({ preventScroll: true });
    } else {
      go('hello');
      $('name').focus();
    }
  };
  /* the round in progress and the level are put away with the old set and come back with it. A question still on the screen is not counted as learnt. */
  /* a set that is new to a runner starts part of the way up from the best level they have reached in another set, so good runners do not go back to the beginning */
  const useSet = (r, k) => {
    const old = setOf(r),
      best = Math.max(r.lvl || 0, ...Object.values(r.side || {}).map(x => (x && x.lvl) || 0));
    if (!SETS[k] || k === old) return;
    if (r.cur && !r.cur.done && !r.cur.tried.length) delete r.seen[r.cur.q];
    const back = (r.side || {})[k] || {};
    r.side = { ...r.side, [old]: { cur: r.cur, lvl: r.lvl } };
    delete r.side[k];
    r.set = k;
    r.cur = back.cur || null;
    r.lvl = didIn(r, k) < 20 ? Math.max(back.lvl || 0, Math.min(1.5, best * 0.6)) : back.lvl || 0;
  };
  /* ---------- fancy a change? ----------
   After every RULES.ask.changeAfter rounds with one question set, the page after the round suggests three others. Sets the runner has never tried come first, in an order that suits the one they are on. */
  const CHANGE_TO = {
    en: ['y6m', 'sn', 'es', 'gk'],
    y6m: ['en', 'sn', 'es', 'gk'],
    acc: ['fr', 'geo', 'es', 'sn', 'y9m'],
    y9m: ['es', 'geo', 'sn', 'acc'],
    gk: ['sn', 'geo', 'es', 'y9m'],
    sn: ['geo', 'gk', 'es', 'y6m'],
    es: ['fr', 'geo', 'sn', 'gk', 'y9m'],
    geo: ['es', 'sn', 'y9m', 'gk'],
    fr: ['acc', 'gk', 'geo', 'es'],
  };
  const didIn = (r, k) => KEYS[k].reduce((n, t) => n + ((r.st[t] || [0, 0])[1] || 0), 0),
    roundsIn = (r, k) => Math.floor(didIn(r, k) / 10);
  const changeTo = r => {
    const now = setOf(r),
      first = CHANGE_TO[now] || [];
    return Object.keys(SETS)
      .filter(k => k !== now)
      .map(k => [k, roundsIn(r, k), first.includes(k) ? first.indexOf(k) : 9])
      .sort((a, b) => a[1] - b[1] || a[2] - b[2])
      .map(x => x[0]);
  };
  const changeCard = r => {
    const el = $('sumTry'),
      now = setOf(r),
      n = roundsIn(r, now),
      list = changeTo(r);
    el.hidden =
      !RULES.ask.change ||
      Math.floor(didIn(r, now) / 10 / RULES.ask.changeAfter) ===
        Math.floor((didIn(r, now) - (last ? last.size : 10)) / 10 / RULES.ask.changeAfter) ||
      !list.length;
    if (el.hidden) return;
    const rest = list.slice(3).map(k => SETS[k].name);
    el.innerHTML = `<h2>Fancy a change?</h2><p>Great work! You have done <b>${n} rounds of ${SETS[now].name}</b>. Why not try something different next?</p><ul class="tryList">${list
      .slice(0, 3)
      .map(
        k =>
          `<li><b>${SETS[k].name}${roundsIn(r, k) ? '' : ' <span>New to you</span>'}</b><p>${SETS[k].about}</p><button data-try="${k}">Try ${SETS[k].name}</button></li>`,
      )
      .join(
        '',
      )}</ul>${rest.length ? `<p class="small">There ${rest.length > 1 ? 'are' : 'is'} also ${listed(rest)}. You can switch at any time on the Questions page, and your place in ${SETS[now].name} is always kept.</p>` : ''}<p id="tryMsg" role="status" style="font-weight:700"></p>`;
    el.querySelectorAll('[data-try]').forEach(
      b =>
        (b.onclick = () => {
          const k = b.dataset.try;
          bankNow(r);
          if (k !== setOf(r)) {
            useSet(r, k);
            save(r);
            beep([523, 784]);
          }
          el.querySelectorAll('[data-try]').forEach(x => {
            const on = x === b;
            x.setAttribute('aria-pressed', on);
            x.textContent = on ? 'Chosen' : `Try ${SETS[x.dataset.try].name}`;
          });
          $('tryMsg').textContent = `Great choice! Your next round will be ${SETS[k].name}.`;
        }),
    );
  };
  /* ---------- the Questions page ----------
   Every question bank, with how much of it this runner has done. It also comes up by itself, to check the bank, when somebody starts a round after a break of BANK_GAP or has never answered a question on this device.
   S.lastQ: runner id -> when they last answered or picked a bank here. It stays on this device. */
  const BANK_GAP = 2 * 36e5,
    bankNow = r => {
      S.lastQ = { ...S.lastQ, [r.id]: Date.now() };
    },
    bankDue = r => !(Date.now() - ((S.lastQ || {})[r.id] || 0) < BANK_GAP);
  let bankAsk = false;
  const bankCur = (r, k) => (k === setOf(r) ? r.cur : ((r.side || {})[k] || {}).cur);
  /* counts one bank, or one topic of it: questions answered, right first time, and how many different ones are learnt */
  const bankCount = (r, set, topic) => {
    const [ok, n] = (topic ? [topic] : KEYS[set]).reduce(
        (a, t) => {
          const x = r.st[t] || [0, 0];
          return [a[0] + (x[0] || 0), a[1] + (x[1] || 0)];
        },
        [0, 0],
      ),
      all = topic ? BANK[set].filter(q => q.topic === topic) : BANK[set],
      u = bankCur(r, set);
    return {
      ok,
      n,
      size: all.length,
      learnt: lapsOf(r)[set]
        ? all.length
        : all.filter(q => r.seen[q.id] && !r.missed[q.id] && !(u && u.q === q.id && !u.done)).length,
    };
  };
  const bank = () => {
    const r = me(),
      now = setOf(r),
      total = Object.keys(SETS).reduce((a, k) => a + didIn(r, k), 0),
      fresh = !total && !r.cur && !r.ready,
      tried = k => didIn(r, k) > 0 || !!bankCur(r, k),
      open = new Set([...$('sets').querySelectorAll('details[open]')].map(d => d.dataset.k));
    const start = k => {
      const u = bankCur(r, k);
      return r.ready
        ? k === now
          ? 'Chosen for your next round'
          : 'Choose for my next round'
        : u
          ? `Carry on with question ${u.n + 1}`
          : 'Start a round';
    };
    $('bankH').textContent = bankAsk
      ? fresh
        ? 'What would you like to answer?'
        : 'Which questions today?'
      : 'Question banks';
    $('bankP').textContent = fresh
      ? 'Choose a question bank to begin. You can change it whenever you like.'
      : bankAsk
        ? `You were last on ${SETS[now].name}. Carry on with that, or pick something different below.`
        : `You have answered ${total.toLocaleString('en-GB')} ${total === 1 ? 'question' : 'questions'} so far. Your runner, points and races stay the same whichever bank you choose, and each one keeps your place.`;
    $('bankGo').hidden = fresh;
    $('bankGo').textContent = r.ready
      ? 'Your parkrun is waiting. Get race ready'
      : `${r.cur ? 'Carry on with' : 'Start'} ${SETS[now].name}`;
    const card = k => {
      const s = SETS[k],
        c = bankCount(r, k),
        on = k === now && !fresh,
        topics = () =>
          KEYS[k]
            .map(t => {
              const x = bankCount(r, k, t);
              return `<div class="bar"><div><span>${TOPIC[t].name}</span><span>${x.learnt} of ${x.size}</span></div><span class="meter"><i style="width:${(x.learnt / x.size) * 100}%"></i></span><small>${x.n ? `${x.n} answered, ${Math.round((x.ok / x.n) * 100)}% right first time` : 'Not tried yet'}</small></div>`;
            })
            .join('');
      return `<article class="card bankCard${on ? ' on' : ''}"><h3>${s.name}${on ? ' <span>Your current bank</span>' : ''}</h3><p>${s.about}</p>${tried(k) ? `<div class="bankN"><div><b>${c.n.toLocaleString('en-GB')}</b>answered</div><div><b>${c.n ? Math.round((c.ok / c.n) * 100) + '%' : 'None yet'}</b>right first time</div><div><b>${c.learnt} of ${c.size}</b>learnt</div></div><span class="meter"><i style="width:${(c.learnt / c.size) * 100}%"></i></span><details class="topicSet" data-k="${k}"${open.has(k) ? ' open' : ''}><summary>See all ${KEYS[k].length} topics</summary>${topics()}</details>` : `<p class="small"><b>${c.size} questions in ${KEYS[k].length} topics.</b> Not tried yet.</p>`}<button data-set="${k}" aria-label="${s.name}: ${start(k)}"${r.ready && k === now ? ' disabled' : ''}>${start(k)}</button></article>`;
    };
    const keys = Object.keys(SETS),
      mine = fresh ? [] : [now, ...keys.filter(k => k !== now && tried(k)).sort((a, b) => didIn(r, b) - didIn(r, a))],
      rest = keys.filter(k => !mine.includes(k));
    $('sets').innerHTML =
      (mine.length ? `<h2>Your question banks</h2>${mine.map(card).join('')}` : '') +
      (rest.length ? `${mine.length ? '<h2>Something new</h2>' : ''}${rest.map(card).join('')}` : '');
  };
  const bankPick = k => {
    const r = me();
    bankNow(r);
    if (k !== setOf(r)) {
      useSet(r, k);
      beep([523, 784]);
    }
    if (r.ready) {
      save(r);
      bank();
      return scrollTo(0, 0);
    }
    if (!r.cur) startRound(r);
    save(r);
    go('quiz');
  };
  $('sets').onclick = e => {
    const b = e.target.closest('[data-set]');
    if (b) bankPick(b.dataset.set);
  };
  $('bankGo').onclick = () => {
    const r = me();
    if (r.ready) return go('shop');
    bankPick(setOf(r));
  };
  $('homeBank').onclick = () => go('bank');
  $('start').onclick = () => {
    const r = me();
    if (r.ready) return go('shop');
    if (bankDue(r)) {
      bankAsk = true;
      return go('bank');
    }
    if (!r.cur) startRound(r);
    go('quiz');
  };

  /* ---------- a round of questions ----------
   There are ROUND of them, or another number during admin abuse */
  const startRound = r => {
    /* every round has a hard question at the end, and from the medium level up another in the middle, so everybody gets the chance of the bigger points.
     in a round of ten, four missed questions come back, or up to six when many are waiting. The longest-waiting go first, spread between new ones. Other lengths keep the same share. */
    const size = roundSize(),
      hard = r.lvl < 1 || size < 6 ? [size - 1] : [size - 1, size >> 1],
      tens = [...Array(Math.ceil(size / 10)).keys()].map(i => i * 10),
      places = [
        ...tens.flatMap(t => [1, 3, 6, 8].map(i => t + i)),
        ...tens.flatMap(t => [4, 7].map(i => t + i)),
      ].filter(i => i < size && !hard.includes(i));
    const n = r.rounds + 1,
      slots = {},
      due = missedOf(r)
        .filter(id => r.missed[id] <= n)
        .sort((a, b) => r.missed[a] - r.missed[b]),
      keys = KEYS[setOf(r)];
    due
      .slice(
        0,
        Math.min(places.length, Math.round(size * 0.6), Math.max(Math.round(size * 0.4), Math.ceil(due.length / 2))),
      )
      .forEach((id, i) => (slots[places[i]] = id));
    r.cur = {
      n: 0,
      ok: 0,
      pts: 0,
      hard,
      ...(size === ROUND ? {} : { size }),
      ...(abuseOn() && RULES.abuse.two ? { two: 1 } : {}),
      topics: shuffle(
        Array(Math.max(2, Math.ceil(size / keys.length)))
          .fill(keys)
          .flat(),
      ),
      slots,
      miss: [],
      q: null,
    };
    deal(r);
    save(r);
  };
  /* seen holds every question asked and missed holds the ones not yet right first time, so seen without missed means learnt.
   Learnt questions never come back until the whole bank is learnt. The order: this topic at the runner's level, any topic at that level, the other levels, then early recaps. */
  const deal = r => {
    const u = r.cur,
      ALL = BANK[setOf(r)],
      lv = (u.hard || []).includes(u.n) ? 2 : Math.min(2, Math.floor(r.lvl)),
      used = new Set(u.used || []);
    let id = u.slots[u.n];
    if (used.has(id)) id = null;
    if (!id) {
      const fresh = ALL.filter(q => !r.seen[q.id] && !r.missed[q.id] && !used.has(q.id));
      let pool = fresh.filter(q => q.lv === lv && q.topic === u.topics[u.n]);
      for (const l of [
        [0, 1, 2],
        [1, 2, 0],
        [2, 1, 0],
      ][lv])
        if (!pool.length) pool = fresh.filter(q => q.lv === l);
      if (!pool.length)
        pool = missedOf(r)
          .filter(k => !used.has(k))
          .sort((a, b) => r.missed[a] - r.missed[b])
          .slice(0, 1)
          .map(k => Q[k]);
      /* the only ones left were missed earlier in this same round: fill in with a learnt question and recap them next time */
      if (!pool.length && missedOf(r).length) pool = ALL.filter(q => !used.has(q.id));
      if (!pool.length) {
        const n = lapsOf(r);
        r.lapped = { ...n, [setOf(r)]: (n[setOf(r)] || 0) + 1 };
        r.seen = Object.fromEntries(
          [...Object.keys(r.seen).filter(k => Q[k] && Q[k].set !== setOf(r)), ...used].map(k => [k, 1]),
        );
        r.laps = (r.laps || 0) + 1;
        pool = ALL.filter(q => !used.has(q.id));
      }
      id = pickOne(pool).id;
    }
    r.seen[id] = 1;
    u.used = [...used, id];
    u.q = id;
    u.recap = !!r.missed[id];
    u.order = shuffle([0, 1, 2, 3]);
    u.tried = [];
    u.done = false;
    delete u.paid2;
  };
  const quiz = () => {
    const r = me(),
      u = r.cur;
    if (!u) return go('home');
    const q = Q[u.q] || (deal(r), Q[r.cur.q]),
      opts = [q.a, ...q.wrong];
    $('qn').textContent = `Question ${u.n + 1} of ${sizeOf(u)}`;
    $('qt').textContent =
      `${u.recap ? 'Recap: ' : ''}${TOPIC[q.topic].name}, ${LEVELS[q.lv].name.toLowerCase()} (+${LEVELS[q.lv].pts})`;
    $('qp').textContent = `${u.pts} points`;
    $('ask').innerHTML = rich(q.ask);
    $('line').hidden = !q.line;
    $('line').className = q.topic === 'reading' ? 'story' : '';
    $('line').innerHTML = q.line ? rich(q.line) : '';
    $('pick').innerHTML = u.order
      .map((o, i) => {
        const no = u.tried.includes(o),
          yes = u.done && o === 0;
        return `<button data-o="${o}" ${u.done || no ? 'disabled' : ''} class="${yes ? 'yes' : no ? 'no' : ''}"><kbd>${'ABCD'[i]}</kbd><span>${rich(opts[o])}${yes ? ' <b>(correct)</b>' : no ? ' <b>(not this one)</b>' : ''}</span></button>`;
      })
      .join('');
    const m = $('msg');
    m.hidden = !u.tried.length;
    $('next').hidden = !u.done;
    $('next').textContent = u.n >= sizeOf(u) - 1 ? 'Finish the round' : 'Next question';
    if (u.tried.length) {
      const first = u.tried[0] === 0,
        right = u.tried.includes(0);
      m.className = first ? 'good' : 'bad';
      m.innerHTML = !u.done
        ? '<b>Not quite.</b>Have one more try. ' +
          (twoTries(u) ? 'Get it right and you still win the points!' : 'It will not score, but it helps you learn.')
        : `<b>${first ? `Correct! +${LEVELS[q.lv].pts} points` : right ? `That’s it, on the second try${u.paid2 ? `! +${LEVELS[q.lv].pts} points` : '.'}` : 'The right answer is marked in green.'}</b>${rich(q.why)}${first ? (u.recap ? ' You missed this one before, and now you have learnt it.' : '') : ' This one will come back in a later round.'}`;
    }
    lane(r);
  };
  const lane = r =>
    animate(t => {
      const { c, w } = fit($('laneCv'), 86);
      box(c, 0, 0, w, 86, '#8f2411');
      const size = sizeOf(r.cur || last);
      for (let i = 0; i <= size; i++) {
        const x = 40 + ((w - 90) * i) / size;
        box(c, x, 0, 3, 86, i < r.cur?.n + (r.cur?.done ? 1 : 0) ? '#eaff3d' : '#ffffff66');
      }
      const at = (r.cur ? r.cur.n + (r.cur.done ? 1 : 0) : size) / size;
      drawRunner(c, 40 + (w - 90) * at, 80, 0.62, t * 9, look(r));
    });
  const answer = o => {
    const r = me(),
      u = r.cur;
    if (!u || u.done || u.tried.includes(o)) return;
    const q = Q[u.q],
      first = !u.tried.length,
      ok = o === 0;
    u.tried.push(o);
    bankNow(r);
    r.seen[q.id] = 1;
    if (first) {
      const dq = (r.dq = joinDays(r.dq)),
        dn = (dq[today()] = dq[today()] || [0, 0]);
      dn[1]++;
      if (ok) dn[0]++;
      const s = (r.st[q.topic] = r.st[q.topic] || [0, 0]);
      s[1]++;
      if (ok) {
        s[0]++;
        u.ok++;
        u.pts += LEVELS[q.lv].pts;
        r.pts += LEVELS[q.lv].pts;
        r.earned += LEVELS[q.lv].pts;
        r.lvl = Math.min(2.99, r.lvl + 0.25);
        delete r.missed[q.id];
      } else {
        if (!((u.hard || []).includes(u.n) && r.lvl < 2)) r.lvl = Math.max(0, r.lvl - 0.35);
        r.missed[q.id] = r.rounds + 2;
        u.miss.push(q.id);
      }
    }
    if (!first && ok && twoTries(u)) {
      const p = LEVELS[q.lv].pts;
      u.pts += p;
      r.pts += p;
      r.earned += p;
      u.second = (u.second || 0) + 1;
      u.paid2 = 1;
    }
    if (ok || u.tried.length > 1) u.done = true;
    beep(ok ? [660, 880] : [220, 180], ok ? 'triangle' : 'sine');
    save(r);
    quiz();
    if (u.done) $('next').focus({ preventScroll: true });
  };
  $('pick').onclick = e => {
    const b = e.target.closest('button');
    if (b && !b.disabled) answer(+b.dataset.o);
  };
  $('next').onclick = () => {
    const r = me(),
      u = r.cur;
    if (!u || !u.done) return;
    if (u.n < sizeOf(u) - 1) {
      u.n++;
      deal(r);
      save(r);
      quiz();
      $('pick').firstElementChild.focus({ preventScroll: true });
      playDay();
      if ($('lane').getBoundingClientRect().top < 0) $('lane').scrollIntoView();
    } else {
      const size = sizeOf(u),
        all = u.ok === size,
        full = size >= ROUND,
        tenOk = all && size >= PERFECT_FROM;
      last = {
        ok: u.ok,
        pts: u.pts,
        miss: u.miss,
        size,
        second: u.second || 0,
        all,
        ten: tenOk,
        top: tenOk || (full && u.ok >= size - 1),
      };
      r.rounds++;
      {
        const had = cupsWon(r);
        if (last.ten) r.tens = (r.tens || 0) + 1;
        else if (last.top) r.nines = (r.nines || 0) + 1;
        last.cups = cupsWon(r).filter(x => !had.some(y => y.id === x.id));
      }
      r.lvl = Math.max(0, r.lvl - 0.06 * size);
      r.cur = null;
      r.ready = true;
      save(r);
      if (!last.ten) beep([523, 659, 784, 1047]);
      go('sum');
      if (last.ten) perfectTen();
    }
  };
  addEventListener('keydown', e => {
    if (view !== 'quiz' || !$('finale').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase());
    if (k >= 0 && e.key) {
      const b = $('pick').children[k];
      if (b && !b.disabled) b.click();
    }
  });

  let last = null;
  /* ---------- the trophy cabinet ----------
   r.tens counts rounds with all ten right first time, and r.nines rounds with exactly nine. A top round is either. In a longer round it is all of them, or all but one. During admin abuse, a perfect round counts from PERFECT_FROM questions. Shorter ones are too easy. Each shelf has a trophy for reaching these numbers. */
  const topRounds = r => (r.tens || 0) + (r.nines || 0);
  const CABINET = [
    {
      id: 'ten',
      name: 'Perfect rounds',
      score: '10 out of 10',
      count: r => r.tens || 0,
      one: 'perfect round',
      at: [1, 5, 10, 25, 50],
    },
    {
      id: 'top',
      name: 'Top rounds',
      score: '9 or 10 out of 10',
      count: topRounds,
      one: 'top round',
      at: [1, 10, 25, 50, 100],
    },
  ];
  const CUP_METAL = [
    ['Bronze', '#e9a56b', '#8a4a1c'],
    ['Silver', '#eef2f7', '#7d8794'],
    ['Gold', '#ffd75a', '#b07a08'],
    ['Ruby', '#ff8d98', '#94081f'],
    ['Diamond', '#a8f4ff', '#1769c7'],
  ];
  const cupsWon = r =>
    CABINET.flatMap(k => k.at.map((n, i) => ({ id: k.id + n, shelf: k, n, i })).filter(x => k.count(r) >= x.n));
  const cupName = x => `${CUP_METAL[x.i][0]} ${x.shelf.id === 'ten' ? 'perfect cup' : 'top round shield'}`;
  /* every picture needs its own gradient name: one shared with a hidden page would not be painted */
  let cupNo = 0;
  const cupArt = (id, i, n, on) => {
    const [, l, d] = CUP_METAL[i],
      e = on ? d : '#c9a98a',
      dash = on ? '' : 'stroke-dasharray="3 3"',
      g = `cg${++cupNo}`;
    return `<svg viewBox="0 0 64 80" aria-hidden="true">${on ? `<defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="${d}"/><stop offset=".3" stop-color="${l}"/><stop offset=".55" stop-color="#fff"/><stop offset=".75" stop-color="${l}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs>` : ''}<g fill="${on ? `url(#${g})` : 'none'}" stroke="${e}" stroke-width="2" stroke-linejoin="round" ${dash}>${id === 'ten' ? `<path d="M15 14H5c0 14 5 20 14 21M49 14h10c0 14-5 20-14 21" fill="none" stroke-width="${on ? 4 : 2}"/><path d="M14 8h36c0 24-5 36-18 38C19 44 14 32 14 8z"/><path d="M28 46h8l2 12H26z"/>` : '<path d="M32 5l24 7v20c0 14-10 22-24 27C18 54 8 46 8 32V12z"/>'}</g>${on ? '<path d="M16 73h32v-5H42l-3-9H25l-3 9h-6z" fill="#4a2c1a"/>' : ''}<text x="32" y="${id === 'ten' ? 31 : 38}" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="${n > 99 ? 18 : 21}" fill="${on ? '#24102f' : '#f0dcc4'}">${n}</text></svg>`;
  };
  const cabinetShow = r =>
    CABINET.map(k => {
      const n = k.count(r),
        next = k.at.find(x => x > n);
      return `<div class="shelfBox"><div class="plate"><b>${n}</b><span>${k.name}<small>${k.score}</small></span></div><div class="cups">${k.at.map((x, i) => `<div class="${n >= x ? 'on' : ''}">${cupArt(k.id, i, x, n >= x)}<small>${CUP_METAL[i][0]}</small></div>`).join('')}</div><p>${next ? (n ? `${plural(next - n, `more ${k.one}`)} to win the ${CUP_METAL[k.at.indexOf(next)][0].toLowerCase()} one.` : `Get ${k.score} right first time to win your first.`) : 'You have won every trophy on this shelf!'}</p></div>`;
    }).join('');
  const cheer = r => {
    const a = r.tens || 0,
      b = topRounds(r);
    return !b
      ? 'It is waiting for your first trophy. Get 9 or 10 questions right first time in a round.'
      : `Congratulations, ${r.name}! ${a ? `You have managed ${plural(a, 'perfect round')}, and ` : 'You have managed '}${a ? `${b} ${b === 1 ? 'round' : 'rounds'} of 9 or 10 out of 10 altogether` : `${plural(b, 'round')} of 9 out of 10. A perfect ten is next`}!`;
  };
  /* the message after a round of nine or ten */
  const wellDone = r => {
    if (last.all && !last.ten)
      return `<div class="rec"><h3>All ${last.size} right first time!</h3><p>Superb, ${esc(r.name)}! Perfect rounds of ${PERFECT_FROM} or more count for your trophy cabinet, so keep going like this.</p></div>`;
    if (!last.top) return '';
    const ten = last.ten,
      n = topRounds(r),
      said =
        last.size !== ROUND
          ? Array(3).fill(
              ten
                ? `${last.size} out of ${last.size}. You should be really proud of that!`
                : `${last.ok} out of ${last.size}, so close to perfect! That is a superb round.`,
            )
          : ten
            ? [
                'Every single one right first time. That is outstanding!',
                'Flawless! All that reading and thinking is paying off.',
                'Ten out of ten. You should be really proud of that!',
              ]
            : [
                'Nine right first time is a brilliant score. One more for a perfect ten!',
                'So close to perfect! That is a superb round.',
                'Nine out of ten is top marks in anybody’s book. Well done!',
              ];
    return `<div class="rec"><h3>Congratulations, ${esc(r.name)}!</h3><p>${said[n % 3]}</p><p>You now have <b>${plural(r.tens || 0, 'perfect round')}</b> and <b>${plural(n, 'round')} of 9 or 10</b>.</p>${(last.cups || []).length ? `<div class="newCups">${last.cups.map(x => `<div>${cupArt(x.shelf.id, x.i, x.n, true)}<b>${cupName(x)}</b><small>${plural(x.n, x.shelf.one)}</small></div>`).join('')}</div><p><b>New in your trophy cabinet!</b></p>` : ''}<button id="toCab" style="margin-top:12px">See my trophy cabinet</button></div>`;
  };
  const openCabinet = () => {
    repTabs.open = 'awards';
    go('report');
    document.querySelector('#rep-awards .cabinet').scrollIntoView({ block: 'start' });
  };
  const learn = ids =>
    ids
      .map(id => Q[id])
      .filter(Boolean)
      .map(
        q =>
          `<details><summary>${rich(q.topic === 'reading' ? q.ask : q.line || q.ask)}</summary><p>${q.line ? rich(q.topic === 'reading' ? q.line : q.ask) + '<br>' : ''}<b>${rich(q.a)}</b><br>${rich(q.why)}</p></details>`,
      )
      .join('');
  const sum = () => {
    if (!last) return go('home');
    const r = me();
    $('sumH').textContent = last.ten
      ? `Perfect ${last.size === 10 ? 'ten' : 'round'}, ${r.name}!`
      : last.all
        ? `All ${last.size} right, ${r.name}!`
        : last.ok > 0.6 * last.size
          ? `Strong round, ${r.name}`
          : `Round done, ${r.name}`;
    $('sumP').textContent =
      `${last.ok} out of ${last.size} right first time${last.second ? `, and ${last.second} more on the second try` : ''}. You earned ${last.pts} points and have ${r.pts} to spend.`;
    $('sumParty').hidden = !last.ten;
    $('sumWell').innerHTML = wellDone(r);
    if ($('toCab')) $('toCab').onclick = openCabinet;
    $('sumDay').innerHTML =
      `<h2>Today’s quiz race</h2><p>${dayWords(r)}</p><div class="row"><button id="sumDayGo">See the race</button><button id="sumDayShare">Share it</button></div><p role="status" class="small" id="sumDayMsg"></p>`;
    $('sumDayGo').onclick = openDay;
    $('sumDayShare').onclick = () => shareDay($('sumDayMsg'));
    readDays();
    changeCard(r);
    $('sumMiss').innerHTML = last.miss.length
      ? '<h2 style="margin-bottom:8px">Worth another look</h2>' + learn(last.miss)
      : '';
  };
  $('homeCabGo').onclick = openCabinet;
  $('sumParty').onclick = () => perfectTen();
  $('toShop').onclick = () => go('shop');
  $('sumRace').onclick = () => go('plan');

  /* ---------- shop ---------- */
  const vestSvg = v =>
    `<svg viewBox="0 0 60 60" aria-hidden="true"><defs><clipPath id="${v.id}"><path d="M14 4h7q9 12 18 0h7q-1 12 6 18v34H8V22q7-6 6-18z"/></clipPath></defs><g clip-path="url(#${v.id})"><path d="M0 0h60v60H0z" fill="${v.c}"/><g fill="${v.d}">${
      {
        hoops: '<path d="M0 20h60v7H0zM0 34h60v7H0zM0 48h60v7H0z"/>',
        sash: '<path d="M8 6h14l34 50H40z"/>',
        halves: '<path d="M0 36l60-10v34H0z"/>',
        side: '<path d="M8 18h7v42H8zM45 18h7v42h-7z"/>',
        chevron: '<path d="M0 22l30 14 30-14v9L30 45 0 31z"/>',
        band: '<path d="M0 24h60v11H0zM0 39h60v4H0z"/>',
        bolt: '<path d="M34 14L16 38h12l-6 20 24-28H33l9-16z"/>',
        stars: [
          [20, 28, 6],
          [40, 27, 5],
          [30, 40, 7],
          [18, 50, 5],
          [43, 50, 6],
        ]
          .map(
            ([x, y, q]) =>
              `<path d="M${Array.from({ length: 10 }, (_, i) => {
                const a = (i / 10) * TAU - TAU / 4,
                  z = i & 1 ? q * 0.45 : q;
                return (x + Math.cos(a) * z).toFixed(1) + ' ' + (y + Math.sin(a) * z).toFixed(1);
              }).join('L')}z"/>`,
          )
          .join(''),
        flames:
          '<path d="M0 60l8-26 7 9 7-19 8 17 8-15 6 13 8-10 8 31z"/><path d="M10 60l8-12 5-9 7 13 8-11 10 19z" fill="#ffd23d"/>',
        rainbow: RAINBOW.map((k, i) => `<path d="M0 ${22 + i * 5}h60v5H0z" fill="${k}"/>`).join(''),
      }[v.style] || ''
    }</g></g><path d="M14 4h7q9 12 18 0h7q-1 12 6 18v34H8V22q7-6 6-18z" fill="none" stroke="#24102f" stroke-width="1.5"/></svg>`;
  const shortSvg = v =>
    `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M10 12h40l5 34H34l-4-16-4 16H5z" fill="${v.c}" stroke="#24102f" stroke-width="1.5"/>${v.style === 'side' ? `<path d="M10 14l-4 31h6l4-31zM50 14l4 31h-6l-4-31z" fill="${v.d}"/>` : ''}<path d="M10 12h40v5H10z" fill="#0003"/></svg>`;
  /* everything a streak can win. Items already won can be worn, and the colours are added to the shoes, sunglasses and hats. */
  const WORN = { wrist: 1, ear: 1, pack: 1, sock: 1 };
  const streakShelf = r => {
    const now = streakNow(r),
      skin = look(r).skin || '#e8b48c';
    return `<div class="shelf" id="streakShelf"><h2>Training streak rewards</h2><p class="small">These cannot be bought. Play on days in a row to win them, and they are yours for good. ${now ? `Your streak is ${plural(now, 'day')}` : 'Play today to start a streak'}${bestStreak(r) > now ? `, and your longest is ${plural(bestStreak(r), 'day')}` : ''}.</p><div class="items">${STREAK.gifts
      .map(q => {
        const has = hasGift(r, q),
          on = r[q.slot] === q.id,
          paint = q.slot === 'colour';
        return `<button data-k="streak" data-id="${q.id}" ${paint ? '' : `aria-pressed="${on}"`} ${has && !paint ? '' : 'disabled'} ${has ? 'class="got"' : ''}>${streakPic(q, skin)}${q.name}<small>${!has ? `${q.day} days in a row` : paint ? 'Won. For hats, sunglasses and carbon shoes' : on ? (WORN[q.slot] || q.slot === 'design' ? 'Wearing. Tap to take off' : 'Wearing') : q.slot === 'design' && !r.tier ? 'Won. Needs carbon shoes' : 'Wear this'}</small></button>`;
      })
      .join('')}</div></div>`;
  };
  const putOn = (r, q) => {
    r[q.slot] = r[q.slot] !== q.id ? q.id : q.slot === 'design' ? 'plain' : WORN[q.slot] ? null : q.id;
  };
  /* a row of tabs. list: [name in the code, label]. render: draws the page again. box: what comes into view when the tab changes. The one used last stays open. */
  const makeTabs = (id, pre, list, panel, render, box) => {
    const el = $(id),
      q = {
        open: list[0][0],
        draw: () => {
          const held = el.contains(document.activeElement);
          el.innerHTML = list
            .map(
              ([k, n]) =>
                `<button role="tab" id="${pre}-${k}" data-tab="${k}" aria-controls="${panel(k)}" aria-selected="${k === q.open}" tabindex="${k === q.open ? 0 : -1}">${n}</button>`,
            )
            .join('');
          if (held) $(`${pre}-${q.open}`).focus({ preventScroll: true });
        },
        show: k => {
          q.open = k;
          render();
          /* a row that sticks to the top is measured from what comes before it */ const at =
            box === id
              ? $(box).previousElementSibling.getBoundingClientRect().bottom + 16
              : $(box).getBoundingClientRect().top;
          if (at < 0) scrollTo(0, scrollY + at);
          $(`${pre}-${k}`).focus({ preventScroll: true });
        },
      };
    el.onclick = e => {
      const b = e.target.closest('button');
      if (b) q.show(b.dataset.tab);
    };
    el.onkeydown = e => {
      const i = list.findIndex(x => x[0] === q.open),
        n = list.length,
        to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      q.show(list[(to + n) % n][0]);
    };
    return q;
  };
  const shopTabs = makeTabs(
    'shopTabs',
    'tab',
    [
      ['train', 'Training'],
      ['goals', 'Challenges'],
      ['race', 'Race day'],
      ['shoes', 'Shoes'],
      ['kit', 'Kit'],
      ['prizes', 'Prizes'],
    ],
    () => 'shelves',
    () => shop(),
    'shopCard',
  );
  const repTabs = makeTabs(
    'repTabs',
    'rtab',
    [
      ['learn', 'Learning'],
      ['races', 'Race results'],
      ['fitness', 'Fitness'],
      ['training', 'Training'],
      ['awards', 'Awards'],
    ],
    k => 'rep-' + k,
    () => report(),
    'repTabs',
  );
  /* one kind of training on the whole road to MASTER.max, with a gap in the bar where elite and master training start */
  const roadBar = n =>
    `<span class="meter road"><i style="width:${Math.min(1, n / MASTER.max) * 100}%"></i>${[TRAIN_MAX, ELITE.max].map(x => `<u style="left:${(x / MASTER.max) * 100}%"></u>`).join('')}</span>`;
  /* why a kind of training has stopped for now: the others have to catch up before the next stage opens. Nothing if it can go on, or is finished. */
  const roadWait = (t, k) => {
    const top = topOf(t);
    if (t[k] < top || top === MASTER.max) return '';
    const l = TRAINING.filter(x => t[x.id] < top).map(
      x => `${x.id === 'vo2' ? 'VO2 max' : x.sys.toLowerCase()} (${blk(t[x.id])} so far)`,
    );
    return `Blocks ${top + 1} to ${top === TRAIN_MAX ? ELITE.max : MASTER.max} open when you have ${top} of ${l.join(' and ')}`;
  };
  /* the three stages of training, and where this runner is */
  const stageLine = r => {
    const t = r.train,
      now = masterOpen(t) ? 2 : eliteOpen(t) ? 1 : 0,
      tops = [TRAIN_MAX, ELITE.max, MASTER.max],
      next = now < 2 && ['long', 'lt', 'vo2'].reduce((n, k) => n + Math.max(0, tops[now] - t[k]), 0);
    return `<ol class="stages">${['Training', 'Elite', 'Master'].map((n, i) => `<li class="${i < now || sessions(r) >= MASTER.max * 3 ? 'done' : i === now ? 'now' : ''}"${i === now ? ' aria-current="step"' : ''}><b>${i > now ? LOCK : ''}${n}</b><small>${i ? `blocks ${tops[i - 1] + 1} to ${tops[i]}` : `blocks 1 to ${tops[0]}`}</small></li>`).join('')}</ol><p class="small">${now === 2 ? (sessions(r) >= MASTER.max * 3 - 1e-6 ? 'You have finished all the training there is!' : 'You are in master training. The sessions are harder, and each block depends on how accurate you are. These blocks also open the last master levels under Challenges.') : `${plural(Math.ceil(next - 1e-6), 'more block')} to open ${now ? 'master' : 'elite'} training, when all three kinds reach ${tops[now]}.`}</p>`;
  };
  /* one outfit under Prizes. A master outfit that is not won yet is only shown whole, to keep the page short. */
  const prizeRow = a => {
    const r = me();
    const has = hasPrize(r, a),
      skin = look(r).skin || '#e8b48c',
      full = wearsAll(r, a);
    return `<h3 style="margin:16px 0 8px">${a.outfit}: ${has ? 'won' : `${howTo(a).replace(/^./, x => x.toLowerCase())} to win`}</h3><div class="items"><button class="whole" data-k="prize" data-id="${a.n}:all" aria-pressed="${full}" ${has ? '' : 'disabled'}>${prizePic(a, 'all', skin)}Whole outfit<small>${full ? 'Wearing' : has ? 'Wear it all' : howTo(a)}</small></button>${(a.master &&
    !has
      ? []
      : PARTS
    )
      .map(([k, n]) => {
        const p = pieceOf(a, k),
          on = r[k] === p.id;
        return `<button data-k="prize" data-id="${a.n}:${k}" aria-pressed="${on}" ${has ? '' : 'disabled'}>${prizePic(a, k, skin)}${p.name}<small>${on ? (k === 'vest' || k === 'short' ? 'Wearing' : 'Wearing. Tap to take off') : has ? 'Wear this' : n}</small></button>`;
      })
      .join('')}</div>`;
  };
  const shop = () => {
    const r = me(),
      c = course(r);
    $('pts').textContent = `${r.pts} points`;
    $('guess').textContent =
      `${sky(r).name} at ${c.name}. Predicted time: about ${mmss(predict(r, c) + weatherCost(sky(r), c))}. ${r.name} is now: ${stage(r).toLowerCase()}.`;
    $('toRace').textContent = r.ready
      ? `Race at ${c.name}`
      : r.cur
        ? 'Finish your round to race'
        : `Answer ${roundSize()} questions to race`;
    const kit = (list, own, on, k, svg) =>
      list
        .map(v => {
          const has = own.includes(v.id);
          return `<button data-k="${k}" data-id="${v.id}" aria-pressed="${on === v.id}" ${!has && r.pts < KIT_COST ? 'disabled' : ''}>${svg(v)}${v.name}<small>${on === v.id ? 'Wearing' : has ? 'Wear this' : KIT_COST + ' points'}</small></button>`;
        })
        .join('');
    /* what each tab holds, in order. Only the open one is drawn. */
    const shelf = {
      train: () =>
        `<div class="shelf"><h2>Training</h2><p class="small">${TRAIN_COST} points a block, and each block stands for about ${BLOCK_WEEKS} weeks of running. This makes the biggest difference. Build your base first: hard blocks only count for half until there is enough easy running behind them.</p>${stageLine(r)}<div class="items" style="grid-template-columns:repeat(auto-fill,minmax(172px,1fr))">${TRAINING.map(
          t => {
            const n = r.train[t.id],
              top = topOf(r.train),
              full = n >= top,
              weak = SUPPORT[t.id] && !full && n < TRAIN_MAX && n + 1 > SUPPORT[t.id](r.train);
            return `<button data-k="train" data-id="${t.id}" ${full || (r.pts < TRAIN_COST && !r[OWED[t.id]]) ? 'disabled' : ''}>${t.name}<small>${t.note}</small><small><b>${t.doing(paces(r))}</b></small>${roadBar(n)}${OWED[t.id] && !full ? `<small class="${r[OWED[t.id]] ? 'junk' : ''}"><b>${r[OWED[t.id]] ? 'Already paid for. Finish your session' : t.id === 'long' ? `You run this one yourself. Next route: ${nextRoute(r).name}` : `You run this one yourself ${t.id === 'lt' ? 'on the hills' : 'on the track'}`}</b></small>` : ''}${top > TRAIN_MAX && !full ? `<small class="good"><b>${top > ELITE.max ? 'Master training: harder, and it needs more accuracy' : 'Elite training'}</b></small>` : ''}<small>${full ? (top === MASTER.max ? `All ${top} blocks done!` : `${top} of ${MASTER.max} blocks done. ${roadWait(r.train, t.id)}`) : `${blk(n)} of ${MASTER.max} blocks done. ${sessionSaves(r, t.id)}`}</small>${weak ? `<small class="junk">Needs more ${t.id === 'lt' ? 'long runs' : 'long and threshold runs'} first</small>` : ''}</button>`;
          },
        ).join('')}</div></div>`,
      goals: () => {
        const all = {
            ...(STEAM_ON ? { steam: steamShelf } : {}),
            ...(TUBE_ON ? { tube: tubeShelf } : {}),
            ...(HORSE_ON ? { horse: horseShelf } : {}),
            beach: beachShelf,
            ultra: ultraShelf,
            cross: crossShelf,
            camp: campShelf,
            two: twoShelf,
            mile: mileShelf,
            oly: olyShelf,
          },
          k = saleNow(),
          top = k && (offOf(r, k) || saleDay().star === k) ? k : '';
        return (
          trophyMap(r, Object.keys(all)) +
          saleNews() +
          [...(top ? [top] : []), ...Object.keys(all).filter(x => x !== top)]
            .map(x => `<div id="ch-${x}">${all[x](r)}${masterShelf(r, x)}</div>`)
            .join('')
        );
      },
      race: () => `<div class="shelf"><h2>Race pacers</h2><p class="small">Choose one to run your next race with you. A pacer also cuts the time you lose if your race plan does not suit the day, and the stars cut it most. Changed your mind? Tap again to get the points back, or tap another pacer to swap.</p><div class="items pacers">${PACERS.map(
        f => {
          const on = !!r.fuel[f.id],
            had = pacerOf(r.fuel),
            purse = r.pts + (had ? had.cost : 0);
          return `<button class="pacer" data-k="fuel" data-id="${f.id}" aria-pressed="${on}" ${!on && purse < f.cost ? 'disabled' : ''}><canvas id="cv-${f.id}" aria-hidden="true"></canvas><span>${f.name}${f.from ? `<small>${f.from}</small>` : ''}<small>${f.note}</small><small class="good"><b>Saves ${f.saves} seconds</b></small><small>${on ? 'Ready for the next race' : f.cost + ' points'}</small></span></button>`;
        },
      ).join(
        '',
      )}</div><p class="small" style="margin-top:10px">The star pacers are make-believe, and none of them is connected with the game.</p></div>
  ${[
    [
      'good',
      'Sleep, food and drink',
      'Get ready for your next race. Each one lasts for one race, but training lasts for good. Changed your mind? Tap again to get the points back.',
    ],
    ['junk', 'Junk food', 'Cheap and tempting, but it slows you down in your next race.'],
  ]
    .map(
      ([kind, h, p]) =>
        `<div class="shelf"><h2>${h}</h2><p class="small">${p}</p><div class="items">${FUEL.filter(f => f.kind === kind)
          .map(
            f =>
              `<button data-k="fuel" data-id="${f.id}" aria-pressed="${!!r.fuel[f.id]}" ${!r.fuel[f.id] && r.pts < f.cost ? 'disabled' : ''}>${f.name}<small>${f.note}</small>${f.energy ? `<small class="good"><b>+${f.energy}% race energy</b></small>` : ''}<small class="${kind}">${f.saves > 0 ? `Saves ${f.saves} seconds` : `Slows you by ${-f.saves} seconds`}</small><small>${r.fuel[f.id] ? 'Ready for the next race' : f.cost + ' points'}</small></button>`,
          )
          .join('')}</div></div>`,
    )
    .join('')}`,
      shoes:
        () => `<div class="shelf"><h2>Carbon shoes</h2><p class="small">Buy them in order. Each pair is faster than the last, and you keep your colour and design.</p><div class="items">${SHOES.slice(
          1,
        )
          .map((s, i) => {
            const n = i + 1,
              has = r.tier >= n;
            return `<button data-k="shoe" data-id="${n}" aria-pressed="${r.tier === n}" ${has || n !== r.tier + 1 || r.pts < s.cost ? 'disabled' : ''}>${shoePic(n, r.shoe, look(r).design)}${s.name}<small>${n > r.tier ? `Saves ${s.saves - SHOES[r.tier].saves} seconds${r.tier ? ' more than your shoes now' : ''}` : n === r.tier ? `Saving you ${s.saves} seconds` : `Saved ${s.saves} seconds`}</small><small>${r.tier === n ? 'Wearing' : has ? 'Upgraded' : s.cost + ' points'}</small></button>`;
          })
          .join('')}</div></div>
  <div class="shelf"><h2>Shoe colours and designs</h2>${
    r.tier
      ? `<p class="small">Colours are free. Designs cost ${DESIGN_COST} points each and are all about style.</p><div class="row" style="gap:14px;padding:4px;margin-bottom:14px">${[...SHOE_COLOURS, ...newColours(r)].map(([h, n]) => `<button class="sw" data-k="colour" data-id="${h}" style="background:${h}" aria-label="${n} shoes" title="${n}" aria-pressed="${r.shoe === h}"></button>`).join('')}</div><div class="items">${DESIGNS.map(
          d => {
            const has = d.id === 'plain' || (r.designs || []).includes(d.id),
              on = (r.design || 'plain') === d.id;
            return `<button data-k="design" data-id="${d.id}" aria-pressed="${on}" ${!has && r.pts < DESIGN_COST ? 'disabled' : ''}>${shoePic(r.tier, r.shoe, d)}${d.name}<small>${on ? 'Wearing' : has ? 'Wear this' : DESIGN_COST + ' points'}</small></button>`;
          },
        ).join('')}</div>`
      : '<p class="small">Buy your first carbon shoes to unlock 12 colours and 8 designs.</p>'
  }</div>`,
      kit: () => `<div class="shelf"><h2>Running vests</h2><p class="small">Swapping your T-shirt for any vest saves ${KIT_SAVES} seconds. After that, it is all about style.</p><div class="items">${kit(VESTS, r.vests, r.vest, 'vest', vestSvg)}</div></div>
  <div class="shelf"><h2>Running shorts</h2><p class="small">Any pair saves ${KIT_SAVES} seconds.</p><div class="items">${kit(SHORTS, r.shorts, r.short, 'short', shortSvg)}</div></div>
  ${[
    ['glass', 'Sunglasses', GLASSES, r.glasses || [], look(r).glasses, r.glassC || EXTRA_COLOURS[0][0]],
    ['hat', 'Hats', HATS, r.hats || [], look(r).hat, r.hatC || EXTRA_COLOURS[2][0]],
  ]
    .map(
      ([k, h, list, own, on, col]) =>
        `<div class="shelf"><h2>${h}</h2><p class="small">${EXTRA_COST} points a style, and every colour is free. All about looking cool, so they save no time. Tap what you are wearing to take it off.</p>${own.length ? `<div class="row" style="gap:14px;padding:4px;margin-bottom:14px">${[...EXTRA_COLOURS, ...newColours(r)].map(([x, n]) => `<button class="sw" data-k="${k}C" data-id="${x}" style="background:${x}" aria-label="${n} ${h.toLowerCase()}" title="${n}" aria-pressed="${col === x}"></button>`).join('')}</div>` : ''}<div class="items">${list
          .map(([id, n]) => {
            const has = own.includes(id),
              worn = on && on.style === id;
            return `<button data-k="${k}" data-id="${id}" aria-pressed="${!!worn}" ${!has && r.pts < EXTRA_COST ? 'disabled' : ''}>${wearPic(k, id, col, look(r).skin || '#e8b48c')}${n}<small>${worn ? 'Wearing. Tap to take off' : has ? 'Wear this' : EXTRA_COST + ' points'}</small></button>`;
          })
          .join('')}</div></div>`,
    )
    .join('')}`,
      prizes: () => `${streakShelf(r)}
  <div class="shelf"><h2>Award vests</h2><p class="small">These cannot be bought. Win each one, with its medal, by breaking the time.</p><div class="items">${AWARDS.filter(
    a => !a.kit,
  )
    .map(a => {
      const v = a.vest,
        has = wonBy(r, a),
        on = r.vest === v.id;
      return `<button data-k="vest" data-id="${v.id}" aria-pressed="${on}" ${has ? '' : 'disabled'}>${vestSvg(v)}${v.name}<small>${on ? 'Wearing' : has ? 'Wear this' : `Break ${minutes(a.n)} to win`}</small></button>`;
    })
    .join('')}</div></div>
  <div class="shelf"><h2>Champion outfits</h2><p class="small">Finishing the ultra marathon, the Kenya camp, the two-hour marathon or the Oregon 1500m wins a whole outfit.${HORSE_ON ? ' So does beating the horses in Man v Horse.' : ''}${TUBE_ON ? ' So does catching the train in Race the Tube.' : ''}${STEAM_ON ? ' So does beating the steam train.' : ''} So does an Olympic or a European cross country medal, and so does every award from 17 minutes down. Wear it all, or mix and match the pieces.</p>${PRIZES.filter(
    a => !hiddenYet(a.n) && !a.master,
  )
    .map(prizeRow)
    .join('')}</div>
  <div class="shelf"><h2>Master outfits</h2><p class="small">There is one to win in the master level of every challenge. The master level opens when you have finished the challenge itself, and all ${ELITE.max} blocks of each kind of training.</p>${MASTER_PRIZES.filter(
    a => !hiddenYet(a.master),
  )
    .map(prizeRow)
    .join('')}</div>`,
    };
    $('shelves').innerHTML = shelf[shopTabs.open]();
    $('shopPts').textContent = `${plural(r.pts, 'point')} to spend`;
    shopTabs.draw();
    $('shelves').setAttribute('aria-labelledby', 'tab-' + shopTabs.open);
    if (shopTabs.open === 'race')
      PACERS.forEach((f, i) => {
        const { c: x, w } = fit($('cv-' + f.id), 190);
        drawRunner(x, w / 2 + 8, 183, 0.82, 0.75, PACER_LOOKS[f.id]);
      });
    jog($('shopCv'), r, c.id, 2.2);
  };
  $('shelves').onclick = e => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const r = me(),
      { k, id } = b.dataset,
      pay = n => r.pts >= n && ((r.pts -= n), true);
    if (k === 'jump') {
      const el = $('ch-' + id);
      el.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
      el.tabIndex = -1;
      return el.focus({ preventScroll: true });
    }
    if (k === 'master') return openMaster(id);
    if (k === 'camp') return openCamp(false);
    if (k === 'mile') return openMile(false);
    if (k === 'oly') return openOly(false);
    if (k === 'cross') return openCross(false);
    if (k === 'ultra') return openUltra(false);
    if (k === 'horse') return openHorse(false);
    if (k === 'tube') return openTube(false);
    if (k === 'steam') return openSteam(false);
    if (k === 'beach') return openBeach();
    if (k === 'two') return openTwo(false);
    if (k === 'train' && OWED[id]) return openTrack(false, id);
    let ok = true,
      buy = true;
    if (k === 'train') {
      keepOld(r);
      ok = r.train[id] < topOf(r.train) && pay(TRAIN_COST) && !!++r.train[id];
      if (ok) (r.log = r.log || []).push([id, r.rounds]);
    }
    if (k === 'shoe') ok = +id === r.tier + 1 && pay(SHOES[id].cost) && !!(r.tier = +id);
    if (k === 'glassC' || k === 'hatC') {
      r[k] = id;
      buy = false;
    }
    if (k === 'glass' || k === 'hat') {
      const bag = k === 'hat' ? 'hats' : 'glasses',
        own = (r[bag] = r[bag] || []);
      if (own.includes(id)) {
        r[k] = r[k] === id ? null : id;
        buy = false;
      } else if ((ok = pay(EXTRA_COST))) {
        own.push(id);
        r[k] = id;
      }
    }
    if (k === 'prize') {
      const [n, part] = id.split(':'),
        a = PRIZES.find(x => String(x.n) === n);
      if (!a || !hasPrize(r, a)) return;
      if (part === 'all') wearAll(r, a);
      else {
        const p = pieceOf(a, part).id;
        r[part] = r[part] === p && part !== 'vest' && part !== 'short' ? null : p;
      }
      buy = false;
    }
    if (k === 'streak') {
      const q = STREAK.gifts.find(x => x.id === id);
      if (!q || q.slot === 'colour' || !hasGift(r, q)) return;
      putOn(r, q);
      buy = false;
    }
    if (k === 'colour') {
      r.shoe = id;
      buy = false;
    }
    if (k === 'fuel') {
      const f = FUEL.find(x => x.id === id);
      if (r.fuel[id]) {
        delete r.fuel[id];
        r.pts += f.cost;
        buy = false;
      } else {
        const had = f.kind === 'pacer' && pacerOf(r.fuel);
        if (had && r.pts + had.cost >= f.cost) {
          delete r.fuel[had.id];
          r.pts += had.cost;
        }
        ok = pay(f.cost) && (r.fuel[id] = 1);
      }
    }
    if (k === 'design') {
      r.designs = r.designs || [];
      if (id === 'plain' || r.designs.includes(id)) {
        r.design = id;
        buy = false;
      } else if ((ok = pay(DESIGN_COST))) {
        r.designs.push(id);
        r.design = id;
      }
    }
    if (k === 'vest' && AWARDS.some(a => a.vest.id === id)) {
      if (!won(r).some(a => a.vest.id === id)) return;
      r.vest = id;
      buy = false;
    } else if (k === 'vest' || k === 'short') {
      const own = r[k === 'vest' ? 'vests' : 'shorts'];
      if (own.includes(id)) {
        r[k] = id;
        buy = false;
      } else if ((ok = pay(KIT_COST))) {
        own.push(id);
        r[k] = id;
      }
    }
    if (!ok) return;
    beep(buy ? [784, 988, 1175] : [784]);
    save(r);
    const y = scrollY;
    shop();
    scrollTo(0, y);
    const n = $('shelves').querySelector(`[data-k="${k}"][data-id="${id}"]`);
    if (n) n.focus({ preventScroll: true });
  };
  $('toRace').onclick = () => {
    const r = me();
    if (r.ready) return go('plan');
    go('home');
    $('start').click();
  };

  /* ---------- the race plan ---------- */
  const plan = () => {
    const r = me();
    if (!r.ready) return go('home');
    const c = course(r),
      w = sky(r);
    $('planH').textContent = `Plan your race at ${c.name}`;
    $('sky').innerHTML =
      `<h2>Today: ${w.name.toLowerCase()}</h2><p>${w.note}</p><p class="small" style="margin-top:8px">${c.note} Predicted time: about ${mmss(predict(r, c) + weatherCost(w, c))}.${pacerOf(r.fuel) ? ` ${pacerOf(r.fuel).name} is ready to pace you.` : ''}</p>`;
    $('tapGain').textContent = RHYTHM.gain;
    $('tapFull').textContent =
      `You will start with ${raceEnergy(r.fuel)}% energy.${raceEnergy(r.fuel) < 170 ? ' Energy gels, pasta and porridge from the shop give you more.' : ' That is a full tank!'}`;
    plans();
    jog($('planCv'), r, c.id);
    warmUp('race-' + c.id);
  };
  const plans = () => {
    const on = strat(me().plan).id;
    $('plans').innerHTML = STRATEGIES.map(
      s =>
        `<button data-s="${s.id}" aria-pressed="${on === s.id}"><span class="t">${s.name}</span><b>${s.also}</b><small>${s.note}</small></button>`,
    ).join('');
    $('toLine').textContent = `Race with: ${strat(on).name.toLowerCase()}`;
  };
  $('plans').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    const r = me();
    r.plan = b.dataset.s;
    save(r);
    beep([784]);
    plans();
    $('plans').querySelector(`[data-s="${r.plan}"]`).focus({ preventScroll: true });
  };
  $('toLine').onclick = () => runRace();
  $('planShop').onclick = () => go('shop');

  /* ---------- the race ---------- */
  /* how the taps change the race. adj is seconds gained or lost so far; step returns how fast the runner is moving on screen, where 1 is normal. */
  const raceEnergy = fuel => 100 + FUEL.reduce((s, f) => s + ((fuel[f.id] && f.energy) || 0), 0);
  /* steps a minute from the times of the last few taps */
  const tapRate = (taps, now) => {
    while (taps.length && now - taps[0] > 2.4) taps.shift();
    const n = taps.length,
      last = taps[n - 1];
    return n < 2 || now - last > 1.1 ? 0 : 60 / Math.max((last - taps[0]) / (n - 1), now - last, 0.05);
  };
  /* how far the legs turn in dt. They keep turning at the runner's cadence, and are nudged so that a left tap swings the left leg forward and a right tap the right leg */
  const stride = (e, legs, dt, ago, free) => {
    let turn = (dt * Math.PI * e.legs) / 60;
    if (free && e.cad > 40 && ago < 0.8) {
      const off = (e.foot === 'R' ? 0.5 : 1.5) * Math.PI + ((Math.PI * e.cad) / 60) * ago - legs - turn;
      turn = Math.max(0, turn + Math.atan2(Math.sin(off), Math.cos(off)) * Math.min(1, dt * 6));
    }
    return turn;
  };
  const makeEffort = (lt, full = 100) => {
    const R = RHYTHM,
      e = {
        cad: 0,
        tired: 0,
        adj: 0,
        mode: 'run',
        left: 0,
        hammer: 0,
        sick: 0,
        weary: 0,
        count: 0,
        legs: 165,
        tank: full / 100,
        energy: full / 100,
        flat: false,
        ranOut: 0,
        tapped: -9,
      },
      taps = [],
      tough = 1.2 - 0.5 * Math.min(1, lt / TRAIN_MAX);
    /* left and right must take turns. The same foot twice, or both feet at once, does nothing and returns 'other'. After a pause either foot can start.
     A tap that arrives with no energy left does nothing, and returns false. */
    e.foot = null;
    e.good = -9;
    e.oops = -9;
    e.tap = (now, foot) => {
      e.tapped = now;
      if (e.flat || e.mode === 'sick') return false;
      if (now - e.good < 1.5 && foot === e.foot) {
        e.oops = now;
        e.both = false;
        return 'other';
      }
      if (now - e.good < 0.05) {
        if (taps.pop()) e.count--;
        e.foot = e.prev;
        e.oops = now;
        e.both = true;
        return 'other';
      }
      e.prev = e.foot;
      e.foot = foot;
      e.good = now;
      e.oops = -9;
      taps.push(now);
      e.count++;
      if (taps.length > 6) taps.shift();
      e.energy = Math.max(0, e.energy - 1 / ENERGY.taps);
      if (e.energy < 0.001) {
        e.energy = 0;
        e.flat = true;
        e.ranOut++;
        taps.length = 0;
      }
      return true;
    };
    e.step = (dt, now) => {
      if (now - e.tapped > 0.7 && e.mode !== 'sick') e.energy = Math.min(e.tank, e.energy + ENERGY.rest * dt);
      if (e.flat && e.energy >= ENERGY.ready) e.flat = false;
      const goal = tapRate(taps, now);
      e.cad += (goal - e.cad) * Math.min(1, dt * 7);
      const c = e.cad,
        part = dt / RACE_LENGTH;
      let v = 1;
      if (e.mode === 'run') {
        if (c > R.tooFast) {
          v = 1.12;
          e.adj -= R.gain * part;
          e.tired += dt * (0.28 + Math.min(200, c - R.tooFast) / 450) * tough;
        } else if (c > R.to) {
          v = 1.09;
          e.adj -= R.gain * 1.2 * part;
          e.tired += dt * 0.12 * tough;
        } else if (c >= R.from) {
          v = 1.05;
          e.adj -= R.gain * 1.05 * part;
          e.tired -= dt * 0.07;
        } else {
          if (c > R.slow) e.adj -= R.gain * 0.35 * part;
          e.tired -= dt * 0.13;
        }
        if (e.tired >= 1) {
          e.mode = 'weary';
          e.weary++;
          e.left = R.weary[1];
          e.hammer = 0;
        }
      } else if (e.mode === 'weary') {
        v = 0.72;
        e.adj += (R.weary[0] * dt) / R.weary[1];
        e.left -= dt;
        if (c > R.tooFast) e.hammer += dt;
        if (e.hammer > 1 && !e.sick) {
          e.mode = 'sick';
          e.sick = 1;
          e.energy = Math.max(0, e.energy - ENERGY.sick);
          e.left = R.sick[1];
        } else if (e.left <= 0) {
          e.mode = 'run';
          e.tired = 0.45;
        }
      } else {
        v = 0;
        e.adj += (R.sick[0] * dt) / R.sick[1];
        e.left -= dt;
        if (e.left <= 0) {
          e.mode = 'run';
          e.tired = 0.3;
          taps.length = 0;
        }
      }
      e.tired = Math.min(1, Math.max(0, e.tired));
      e.adj = Math.min(R.worst, Math.max(-R.gain, e.adj));
      e.legs +=
        ((e.mode === 'sick' ? 0 : e.mode === 'weary' ? 115 : c > 40 ? Math.min(430, Math.max(110, c)) : 165) - e.legs) *
        Math.min(1, dt * 8);
      return v;
    };
    return e;
  };
  const yuck = () => {
    if (S.mute || !ac) return;
    try {
      const t = ac.currentTime,
        out = ac.destination;
      tone(out, 50, t, 0.5, 0.12, 'sawtooth', 60);
      for (let i = 0; i < 6; i++) {
        noise(out, t + 0.45 + i * 0.2, 0.24, 0.16, 500 + (i % 3) * 260);
        tone(out, 46 - (i % 2) * 4, t + 0.45 + i * 0.2, 0.18, 0.07, 'sawtooth', 70);
      }
    } catch {}
  };
  const runRace = () => {
    const r = me();
    if (!r.ready) return go('home');
    const c = course(r),
      before = best(r.races),
      there = best(r.races, c.id),
      w = sky(r),
      s = strat(r.plan),
      pacer = pacerOf(r.fuel),
      paced = !!pacer,
      planCost = s.cost(r.train, c, w.id),
      spared = paced && planCost > 0 ? planCost * (1 - pacer.helps) : 0,
      swing = Math.round(planCost - spared + (Math.random() * 2 - 1) * s.luck * (paced ? pacer.helps : 1)),
      base = Math.round(predict(r, c) + weatherCost(w, c) + swing + (Math.random() * 2 - 1) * LUCK),
      fuel = { ...r.fuel };
    /* a result is saved now, so closing the page during the race does not lose it. Tapping then changes it a little at the finish. */
    let t = base;
    const mark = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    r.races.push({
      id: mark,
      c: c.id,
      t,
      at: Date.now(),
      round: r.rounds,
      sky: w.id,
      plan: s.id,
      vo2: Math.round(profileOf(r).vo2 * 10) / 10,
    });
    r.ready = false;
    r.fuel = {};
    const lk = look(r),
      effort = makeEffort(r.train.lt, raceEnergy(fuel));
    save(r);
    go('race');
    const race = (running = { r, c, t, before, there, award: [], fuel, w, s, swing, spared, effort });
    /* fix the final time once. The runner is looked up again, because another device may have refreshed the record during the race. New kit is offered after the award show, in askWear. */
    race.settle = () => {
      race.settle = () => {};
      const q = S.runners[r.id],
        x = q && q.races.find(y => y.id === mark);
      race.over = true;
      if (!x) return;
      race.t = t = x.t = Math.round(base + effort.adj);
      race.r = q;
      race.award = won(q).filter(a => !(before && before.t < a.t) || AWARDS.indexOf(a) >= shownTo(q));
      q.shown = AWARDS.length;
      save(q);
    };
    $('where').textContent = `${c.name} parkrun, ${w.name.toLowerCase()}`;
    $('result').hidden = true;
    $('skip').hidden = false;
    $('clock').textContent = '0:00';
    const L = RACE_LENGTH,
      LEN = 7000,
      target = before ? before.t : t + 40,
      pace = Math.min(1, Math.max(0, (1710 - t) / 700));
    const pals = Array.from({ length: 11 }, (_, i) => ({
      i,
      y: paced ? 326 + ((i * 17) % 29) : 336 + ((i * 17) % 46),
      from: -140 + rnd(i + 2) * 420,
      drift: (rnd(i + 30) - 0.35 - pace * 0.55) * 900,
      look: {
        vest: VESTS[(i * 3 + 2) % 8],
        shorts: SHORTS[(i + 1) % 6],
        tier: i % 6,
        shoe: SHOE_COLOURS[(i * 5) % 12][0],
        design: DESIGNS[i % 8],
        fit: rnd(i),
        skin: ['#e8b48c', '#8a5a3c', '#c98f68', '#5c3a28'][i % 4],
        skinD: ['#c98f68', '#6d4630', '#a8734f', '#452a1c'][i % 4],
        hair: ['#2a1c18', '#c98b2e', '#7a3b1e', '#151015'][i % 4],
        style: LOOKS.find(l => l.id === 'style').of[i % 9][0],
        shape: ['mid', 'slim', 'round', 'strong'][(i * 3 + 1) % 4],
        h: ['mid', 'tall', 'short'][i % 3],
        g: 'mfn'[i % 3],
        age: ['adult', 'teen', 'older', 'child', 'adult', 'adult'][i % 6],
        beard: i % 6 === 0 ? 'short' : i === 8 ? 'long' : 'none',
      },
    }));
    const wx = w.id,
      hill = c.hill > 20,
      junk = FUEL.find(f => f.kind === 'junk' && fuel[f.id]);
    const calls = [
      [0, w.off],
      [0.1, `${r.name} ${s.early}`],
      ...(fuel.sleep ? [[0.21, `A good night’s sleep has left ${r.name} full of energy.`]] : []),
      [
        0.3,
        junk
          ? `Uh-oh. Eating that junk food was a mistake. ${r.name} has a stitch!`
          : fuel.bottle
            ? `A quick sip from the bottle and ${r.name} looks fresh.`
            : 'The pack is starting to spread out.',
      ],
      ...(paced ? [[0.38, `${pacer.name} has the pace spot on. Follow that flag!`]] : []),
      [
        0.46,
        hill
          ? 'Up the climb. Short steps, strong arms!'
          : r.train.lt > 3
            ? 'All that threshold training is paying off.'
            : r.tier
              ? `Halfway. Those ${SHOES[r.tier].name} shoes are flying.`
              : 'Halfway. Old trainers, big heart.',
      ],
      ...(fuel.pasta || fuel.porridge ? [[0.55, 'Healthy food is powering those legs.']] : []),
      [0.66, `${r.name} ${s.late}`],
      ...(fuel.bicarb ? [[0.74, 'The bi-carb is buffering the acid. Those legs keep on turning!']] : []),
      [
        0.8,
        fuel.gel && fuel.espresso
          ? 'The gel and the espresso kick in together!'
          : fuel.espresso
            ? 'The espresso kicks in for the last kilometre!'
            : fuel.gel
              ? 'The energy gel kicks in for the last kilometre!'
              : 'One kilometre to go. Dig in!',
      ],
      ...(paced ? [[0.87, `${pacer.name} waves the flag. Go, go, go!`]] : []),
      [0.93, () => (base + effort.adj < target ? 'This could be a personal best!' : 'Sprint for the line!')],
    ];
    let done = false;
    const bits = Array.from({ length: 70 }, (_, i) => i);
    const end = () => {
      if (done) return;
      done = true;
      hushBand(0.4);
      hushCount();
      race.settle();
      $('clock').textContent = mmss(t);
      $('skip').hidden = $('tapper').hidden = true;
      showResult();
    };
    /* legs: how far through their steps. gap: how far the pack has moved ahead while the runner slowed down. */
    let legs = 0,
      gap = 0,
      sickAt = 0,
      sickOff = 0,
      sickX = null;
    lk.track = {};
    const paint = (p, tm, after) => {
      const { c: x, w } = fit($('cv')),
        X = Math.min(w * 0.42, 380),
        d = s.pace(p),
        off = d * LEN + after * 60 * Math.max(0, 1 - after / 2);
      drawScene(x, w, c.id, off, tm, wx);
      for (let k = 1; k < 5; k++) {
        const q = X + (k / 5) * LEN - off;
        if (q > -60 && q < w + 60) drawKm(x, q, k);
      }
      const fx = X + LEN - off;
      for (let k = 0; k < 9; k++) {
        const q = fx - 200 + k * 48 + (k > 3 ? 40 : 0);
        if (q > -30 && q < w + 30) people(x, q, 322, k, tm);
      }
      if (fx > -90 && fx < w + 90) drawFinish(x, fx);
      const up = hill && p > 0.4 && p < 0.6 ? Math.sin((p - 0.4) * 5 * Math.PI) * 0.05 : 0;
      x.save();
      if (up) {
        x.translate(X, 366);
        x.rotate(-up);
        x.translate(-X, -366);
      }
      const crew = pals.map(q => ({
        y: q.y,
        f: () =>
          drawRunner(
            x,
            X + q.from + q.drift * p - (d - p) * LEN * 2 + after * 210 + gap,
            q.y,
            1.05,
            tm * 9 + q.i,
            q.look,
          ),
      }));
      crew.push({
        y: 367,
        f: () => {
          const sick = effort.mode === 'sick' && !after;
          lk.mood = sick ? 'sick' : effort.mode === 'weary' && !after ? 'weary' : null;
          x.save();
          if (sick) {
            x.translate(X, 367);
            x.rotate(0.3 * Math.min(1, (tm - sickAt) * 4));
            x.translate(-X, -367);
          }
          drawRunner(x, X, 367, 1.3, sick ? 0.35 : legs, lk, after > 1.1 ? 'win' : 'run');
          x.restore();
        },
      });
      if (paced)
        crew.push({
          y: 358,
          f: () =>
            drawRunner(
              x,
              X + Math.min(118, w * 0.27) + Math.sin(tm * 0.9) * 5,
              358,
              1.3,
              tm * 11.5 + 1.6,
              PACER_LOOKS[pacer.id],
              after > 1.1 ? 'win' : 'run',
            ),
        });
      crew.sort((a, b) => a.y - b.y).forEach(q => q.f());
      x.restore();
      const k = $('cv').height / 420,
        m = lk.track.mouth.map(z => z / k);
      if (lk.mood === 'weary') drawSweat(x, m[0], m[1], tm);
      if (sickAt && tm - sickAt > 0.45) {
        sickX = sickX || m;
        if (off - sickOff < w) drawSick(x, ...sickX, 374, tm - sickAt - 0.45, off - sickOff);
      }
      drawWeather(x, w, wx, tm);
      if (after && (!before || t < before.t))
        bits.forEach(i => {
          x.save();
          x.translate(rnd(i) * w, ((rnd(i + 8) * 420 + after * (110 + rnd(i) * 90)) % 440) - 20);
          x.rotate(after * 4 + i);
          box(x, -5, -3, 10, 6, ['#eaff3d', '#ff5c8a', '#5fe0ff', '#fff'][i & 3]);
          x.restore();
        });
    };
    let skipAt = null,
      said = -1,
      p = 0,
      was = 0,
      mode = 'run',
      hush = 0,
      flat = false;
    running.skip = () => {
      skipAt = 1;
    };
    if (calm) {
      requestAnimationFrame(() => {
        paint(1, 0, 1.2);
        $('shout').textContent = 'Across the line!';
        end();
      });
      return;
    }
    tapeStart('race-' + c.id);
    const count = countIn(words => {
        $('shout').textContent = words;
      }),
      song = PARKSONGS[c.id],
      bar4 = songLen(song);
    const READY = COUNT_SECS,
      say = (words, secs) => {
        $('shout').textContent = words;
        hush = was + secs;
        said = -1;
      },
      bar = v => Math.min(100, Math.max(0, (v - 60) / 2.7)) + '%';
    const energyBar = () => {
      const e = effort.energy;
      $('energy').style.width = (e / effort.tank) * 100 + '%';
      $('energy').className = e < 0.2 ? 'low' : '';
      $('energyN').textContent = Math.round(e * 100) + '%';
    };
    energyBar();
    $('tapper').hidden = false;
    $('tapWord').textContent = 'Get ready';
    $('tapWord').className = '';
    $('tapRate').textContent = 'Left, right, left, right';
    const feet = { L: $('footL'), R: $('footR') },
      both = [feet.L, feet.R];
    both.forEach(b => (b.className = 'go foot'));
    $('needle').style.left = $('tired').style.width = 0;
    $('tapper').focus({ preventScroll: true });
    if ($('skip').getBoundingClientRect().bottom > innerHeight) $('race').scrollIntoView();
    race.tap = foot => {
      if (done || p >= 1 || was < READY) return;
      if (effort.tap(performance.now() / 1000, foot) === true) beep([foot === 'L' ? 150 : 185], 'sine', 0.04);
      feet[foot].classList.add('down');
      setTimeout(() => feet[foot].classList.remove('down'), 70);
    };
    animate(tm => {
      const dt = Math.min(0.1, tm - was);
      was = tm;
      if (tm < READY && !skipAt) {
        count(tm);
        paint(0, tm, 0);
        const { c: x, w } = fit($('cv'));
        drawCount(x, w, tm);
        return;
      }
      if (!skipAt) {
        count(tm);
        if (p < 1) keepPlaying('song', tm - READY, bar4, 9000, 0.5, songBar(c.id));
      }
      if (skipAt) p = 1;
      else if (p < 1) {
        const v = effort.step(dt, performance.now() / 1000);
        p = Math.min(1, p + (dt / L) * v);
        gap = Math.min(1100, Math.max(-260, gap + (1 - v) * dt * 330));
        if (v >= 1 && gap > 0) gap -= gap * dt * 0.16;
      }
      legs += stride(effort, legs, dt, performance.now() / 1000 - effort.good, effort.mode === 'run');
      if (p === 1 && !race.fin) race.fin = tm;
      const after = race.fin ? tm - race.fin : 0;
      if (effort.mode !== mode) {
        mode = effort.mode;
        if (mode === 'weary') {
          say(`${r.name}’s legs are burning! Slow your steps down.`, 3);
          beep([300, 240, 190], 'triangle', 0.18);
        }
        if (mode === 'sick') {
          say(`Oh no! ${r.name} went too fast and has been sick!`, 3.4);
          sickAt = tm;
          sickOff = s.pace(p) * LEN;
          yuck();
        }
        if (mode === 'run')
          say(
            effort.sick && tm - sickAt < 4
              ? 'All better. Find a steady rhythm.'
              : `${r.name} is recovering. Nice and steady.`,
            2,
          );
      }
      if (effort.flat !== flat) {
        flat = effort.flat;
        if (mode === 'run')
          say(
            flat
              ? `${r.name} is out of energy! Rest your feet for a moment.`
              : `${r.name} has a little energy back. Use it well!`,
            2.6,
          );
        if (flat) beep([260, 200], 'triangle', 0.16);
      }
      paint(p, tm, after);
      if (!skipAt && tm < READY + 0.9) {
        const { c: x, w } = fit($('cv'));
        drawCount(x, w, tm);
      }
      if (p < 1) {
        $('clock').textContent = mmss(Math.max(0, p * base + effort.adj));
        const k = calls.filter(q => q[0] <= p).length - 1;
        if (k !== said && tm > hush && tm > READY + 0.9) {
          said = k;
          const q = calls[k][1];
          $('shout').textContent = typeof q === 'function' ? q() : q;
        }
        const c2 = effort.cad,
          R = RHYTHM,
          hot = c2 > R.tooFast;
        $('needle').style.left = bar(c2);
        $('tired').style.width = effort.tired * 100 + '%';
        energyBar();
        const now = performance.now() / 1000,
          oops = mode === 'run' && !flat && now - effort.oops < 0.7,
          idle = now - effort.good > 1.5,
          next = effort.foot === 'L' ? 'R' : 'L';
        $('tapWord').textContent = oops
          ? effort.both
            ? 'One foot at a time!'
            : `Now the ${next === 'L' ? 'left' : 'right'} foot!`
          : mode === 'sick'
            ? 'Oh dear...'
            : mode === 'weary'
              ? 'Stop! Ease off!'
              : flat
                ? 'Out of energy'
                : c2 < 40
                  ? 'Left, right!'
                  : c2 < R.from
                    ? 'A bit faster'
                    : c2 <= R.to
                      ? 'Perfect rhythm!'
                      : hot
                        ? 'Too fast!'
                        : 'Fast! Careful';
        $('tapRate').textContent =
          flat && mode === 'run'
            ? 'Stop to get some back'
            : c2 < 40
              ? 'Take turns to run'
              : `${Math.round(c2 / 5) * 5} steps a minute`;
        $('tapWord').className = oops || flat || hot || mode !== 'run' ? 'warn' : '';
        for (const f in feet) {
          const k = feet[f].classList;
          k.toggle('flat', flat && mode === 'run');
          k.toggle('bad', mode !== 'run' || hot);
          k.toggle('hot', mode === 'run' && !hot && c2 > R.to);
          k.toggle('due', oops && !effort.both && !idle && f === next);
        }
      } else if (!done) {
        $('shout').textContent = 'Across the line!';
        end();
      }
    });
  };
  /* the race or the track session, whichever is being run now */
  const tapping = () => {
    const g = view === 'race' ? running : view === 'track' ? session : null;
    return g && g.tap && !g.over ? g : null;
  };
  /* steps come from fingers, the mouse, or the keys: left arrow or F, and right arrow or J. Holding a key down does not count. */
  for (const [id, foot] of [
    ['footL', 'L'],
    ['footR', 'R'],
    ['trL', 'L'],
    ['trR', 'R'],
    ['lrDrink', 'L'],
    ['lrRun', 'R'],
    ['ltEase', 'L'],
    ['ltPush', 'R'],
    ['ltDrink', 'D'],
    ['olEase', 'L'],
    ['olPush', 'R'],
    ['ulEase', 'L'],
    ['ulPush', 'R'],
    ['ulWater', 'W'],
    ['ulFood', 'E'],
    ['ulSalt', 'S'],
    ['ulLoo', 'T'],
    ['hoUp', 'U'],
    ['hoDown', 'N'],
    ['hoGo', 'D'],
    ['tuL', 'L'],
    ['tuR', 'R'],
    ['tuShout', 'S'],
    ['tuDodge', 'D'],
    ['olIn', 'I'],
    ['olOut', 'O'],
    ['olKick', 'D'],
  ]) {
    $(id).onpointerdown = e => {
      const g = tapping();
      if (!e.button && g) g.tap(foot);
    };
    $(id).onclick = e => {
      const g = tapping();
      if (!e.detail && !e.pointerType && g) g.tap(foot);
    };
    $(id).oncontextmenu = e => e.preventDefault();
  }
  const FEET = { arrowleft: 'L', f: 'L', arrowright: 'R', j: 'R' },
    footOf = e => {
      const k = e.key.toLowerCase();
      if (tapping().kind === 'cross' && k === ' ') return 'D';
      if (tapping().kind === 'tube') return { arrowup: 'S', s: 'S', ' ': 'S', arrowdown: 'D', d: 'D' }[k] || FEET[k];
      if (tapping().kind === 'horse')
        return { arrowup: 'U', w: 'U', arrowdown: 'N', s: 'N', arrowright: 'D', ' ': 'D', d: 'D' }[k];
      if (tapping().kind === 'ultra') return { w: 'W', e: 'E', s: 'S', t: 'T' }[k] || FEET[k];
      if (tapping().kind === 'oly') return { arrowup: 'I', arrowdown: 'O', ' ': 'D', k: 'D' }[k] || FEET[k];
      return (
        FEET[k] || ((k === 'arrowup' || k === 'd') && ['camp', 'mile', 'two', 'cross'].includes(tapping().kind) && 'D')
      );
    };
  const tapKey = e =>
    tapping() &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    (footOf(e) || (e.key === ' ' && !(e.target.closest && e.target.closest('button'))));
  addEventListener('keydown', e => {
    if (!tapKey(e)) return;
    e.preventDefault();
    const foot = footOf(e);
    if (foot && !e.repeat) tapping().tap(foot);
  });
  addEventListener('keyup', e => {
    if (tapKey(e)) e.preventDefault();
  });
  $('skip').onclick = () => running && running.skip();

  /* ---------- the VO2 max session: 3 x 800m with the training group ---------- */
  /* the group does not run at one speed. A plan is a list of [seconds, what the group does], different every time. speedAt gives the group's speed, where 1 is its average, so a rep always takes the same time. */
  const trackPlan = (rep, secs) => {
    const j = () => (Math.random() - 0.5) * 0.05,
      flip = Math.random() < 0.5,
      list = (
        TRACK.more
          ? [
              [
                [0, 'steady'],
                [0.16 + j(), 'surge'],
                [0.3 + j(), 'float'],
                [0.45 + j(), 'steady'],
                [0.6 + j(), 'surge'],
                [0.74 + j(), 'float'],
                [0.87, 'steady'],
              ],
              flip
                ? [
                    [0, 'steady'],
                    [0.15 + j(), 'float'],
                    [0.29 + j(), 'surge'],
                    [0.44 + j(), 'float'],
                    [0.58 + j(), 'surge'],
                    [0.72 + j(), 'steady'],
                    [0.86, 'float'],
                  ]
                : [
                    [0, 'steady'],
                    [0.15 + j(), 'surge'],
                    [0.29 + j(), 'steady'],
                    [0.44 + j(), 'surge'],
                    [0.58 + j(), 'float'],
                    [0.72 + j(), 'surge'],
                    [0.86, 'float'],
                  ],
              flip
                ? [
                    [0, 'steady'],
                    [0.14 + j(), 'surge'],
                    [0.28 + j(), 'float'],
                    [0.42 + j(), 'surge'],
                    [0.56 + j(), 'float'],
                    [0.69 + j(), 'steady'],
                    [0.82, 'kick'],
                  ]
                : [
                    [0, 'steady'],
                    [0.14 + j(), 'float'],
                    [0.28 + j(), 'steady'],
                    [0.42 + j(), 'surge'],
                    [0.56 + j(), 'steady'],
                    [0.69 + j(), 'float'],
                    [0.82, 'kick'],
                  ],
            ]
          : [
              [
                [0, 'steady'],
                [0.4 + j(), 'surge'],
                [0.58 + j(), 'steady'],
              ],
              flip
                ? [
                    [0, 'steady'],
                    [0.2 + j(), 'surge'],
                    [0.36 + j(), 'float'],
                    [0.52 + j(), 'steady'],
                    [0.7 + j(), 'surge'],
                    [0.86 + j(), 'steady'],
                  ]
                : [
                    [0, 'steady'],
                    [0.2 + j(), 'float'],
                    [0.36 + j(), 'surge'],
                    [0.53 + j(), 'steady'],
                    [0.68 + j(), 'float'],
                    [0.82 + j(), 'surge'],
                  ],
              flip
                ? [
                    [0, 'steady'],
                    [0.18 + j(), 'float'],
                    [0.33 + j(), 'surge'],
                    [0.5 + j(), 'float'],
                    [0.64 + j(), 'steady'],
                    [0.82, 'kick'],
                  ]
                : [
                    [0, 'steady'],
                    [0.2 + j(), 'surge'],
                    [0.36 + j(), 'steady'],
                    [0.52 + j(), 'float'],
                    [0.68 + j(), 'steady'],
                    [0.82, 'kick'],
                  ],
            ]
      )[rep].map(([p, k]) => [p * secs, k]);
    const mean = list.reduce((s, [t, k], n) => s + ((list[n + 1] || [secs])[0] - t) * TRACK.pace[k][0], 0) / secs,
      at = t => {
        let n = 0;
        while (list[n + 1] && list[n + 1][0] <= t) n++;
        return n;
      };
    return {
      list,
      at: t => {
        const n = at(t),
          next = list[n + 1];
        return {
          n,
          kind: list[n][1],
          since: t - list[n][0],
          next: next && next[1],
          wait: next ? next[0] - t : 99,
          share: (t - list[n][0]) / ((next ? next[0] : secs) - list[n][0]),
          speed: TRACK.pace[list[n][1]][0] / mean,
          need: TRACK.need[rep] * TRACK.pace[list[n][1]][1],
          hard: TRACK.pace[list[n][1]][2],
        };
      },
    };
  };
  /* what the taps do on the track. v is speed, where 1 is the group's speed at that moment. effort climbs from 0 to 1; at 1 the runner has to slow until it drops to TRACK.warn.
   chain: smooth steps in a row, each close to the beat of the group. From TRACK.flow of them the runner is in flow, and works less hard. breaths: the times to breathe in the recovery. */
  const makeSession = () => {
    const T = TRACK,
      e = {
        cad: 0,
        legs: 0,
        effort: 0.15,
        maxed: false,
        foot: null,
        good: -9,
        oops: -9,
        count: 0,
        v: 0,
        marks: 0,
        time: 0,
        chain: 0,
        best: 0,
        steps: 0,
        smooth: 0,
        breaths: [],
        air: 0,
        airs: 0,
        done: 0,
        burst: 0,
      },
      taps = [];
    let step = 60 / T.need[0],
      easy = true;
    /* the score has three parts: the rhythm of the group, leaving out a moment for each change of pace, smooth steps, and breathing */
    e.grade = (dt, now) => {
      easy = now.since < (now.n ? T.grace : 1.5);
      if (easy) return;
      const off = Math.abs(e.cad / now.need - 1);
      e.time += dt;
      e.marks += dt * Math.min(1, Math.max(0, 1 - (off - T.zone) / 0.28));
    };
    e.parts = () => ({
      rhythm: e.time ? e.marks / e.time : 1,
      smooth: e.steps ? Math.min(1, e.smooth / e.steps / 0.9) : 1,
      air: e.done ? e.air / e.done : 1,
    });
    e.score = () => {
      const p = e.parts(),
        [a, b, c] = T.share;
      return p.rhythm * a + p.smooth * b + p.air * c;
    };
    e.flow = () => e.chain >= T.flow && !e.maxed;
    e.tap = (now, foot) => {
      if ((now - e.good < 1.5 && foot === e.foot) || now - e.good < 0.05) {
        e.oops = now;
        e.chain = Math.max(0, Math.min(e.chain, T.flow + T.slip) - T.slip);
        return false;
      }
      const gap = now - e.good;
      e.foot = foot;
      e.good = now;
      e.oops = -9;
      e.count++;
      taps.push(now);
      if (taps.length > 7) taps.shift();
      if (!easy) {
        const ok = Math.abs(gap / step - 1) < T.even;
        e.steps++;
        if (ok) {
          e.smooth++;
          e.best = Math.max(e.best, ++e.chain);
        } else e.chain = Math.max(0, Math.min(e.chain, T.flow + T.slip) - T.slip);
      }
      return true;
    };
    /* now: the group's plan at this moment. gap: metres behind the group. At about the right rhythm the runner is pulled along, and slowly closes a gap. */
    e.run = (dt, clock, rep, gap, now) => {
      step = 60 / now.need;
      if (clock - e.good > 1.1) e.chain = 0;
      e.cad += (tapRate(taps, clock) - e.cad) * Math.min(1, dt * (e.cad < 120 ? 8 : 4.5));
      const q = e.cad / now.need;
      let v = e.cad < 40 ? 0.4 : Math.min(1.15, 0.5 + 0.5 * q);
      if (e.maxed) v = Math.min(v, 0.62);
      else if (gap < 40 && q > 0.88 && q < 1.15) v = 1 + Math.max(-0.12, Math.min(0.12, gap * 0.025));
      const top = 0.95 + (0.06 * rep) / (T.reps - 1),
        goal = (v < 1 ? 0.3 + ((v - 0.4) / 0.6) * (top - 0.3) : top + 3 * (v - 1)) + now.hard - (e.flow() ? T.ease : 0);
      e.effort += ((goal - e.effort) * dt) / (e.maxed ? 4 : goal > e.effort ? T.rise : T.fall);
      if (e.effort >= 1) {
        e.effort = 1;
        e.maxed = true;
        e.chain = 0;
        e.burst++;
      } else if (e.maxed && e.effort < T.warn) e.maxed = false;
      e.legs += ((e.cad > 40 ? Math.min(430, Math.max(110, e.cad)) : 100) - e.legs) * Math.min(1, dt * 8);
      return (e.v = v);
    };
    /* the recovery. secs: how long there is to breathe. Each breath on time brings the effort down further. */
    e.recover = secs => {
      e.breaths = [];
      for (let t = T.breath.first; t < secs - 0.3; t += T.breath.every) e.breaths.push({ t, ok: null });
      e.airs += e.breaths.length;
    };
    e.breathe = t => {
      const b = e.breaths.find(b => b.ok === null && Math.abs(t - b.t) < T.breath.every / 2);
      if (!b) return null;
      b.ok = Math.abs(t - b.t) <= T.breath.near;
      e.done++;
      if (b.ok) e.air++;
      return b.ok;
    };
    e.rest = (dt, t) => {
      taps.length = 0;
      e.cad = 0;
      e.foot = null;
      e.maxed = false;
      e.chain = 0;
      easy = true;
      if (t !== undefined)
        for (const b of e.breaths)
          if (b.ok === null && t > b.t + T.breath.near) {
            b.ok = false;
            e.done++;
          }
      const n = e.breaths.length,
        hit = e.breaths.filter(b => b.ok).length;
      e.effort += (((n ? 0.46 - (0.36 * hit) / n : 0.15) - e.effort) * dt) / 3;
    };
    return e;
  };
  /* ---------- master level ---------- the rules, prizes and pictures are in master.js. */
  const masterNote = (k, head) =>
    `<div class="masterNote"><h2>${MASTER_STAR}${head}</h2><ul>${MASTER_NOTES[k]()
      .map(x => `<li>${x}</li>`)
      .join('')}</ul></div>`;
  /* the page for every session and challenge */
  const trackPage = () => {
    const g = session;
    if (g && asMaster) g.master = true;
    const on = g && g.master && MASTER_RULES[g.kind] ? g.kind : '';
    setLevel(on);
    track();
    if (!g || session !== g) return setLevel('');
    const el = $('track');
    el.classList.toggle('master', !!on);
    if (!on) return;
    const T = MASTER_RULES[on][0]();
    if (T.zone && T.zone.length) {
      el.style.setProperty('--lo', T.zone[0] + '%');
      el.style.setProperty('--hi', T.zone[1] + '%');
    }
    if (MASTER_CH[on]) return masterBrief(g, me());
    $('trH').textContent =
      'Master level: ' + $('trH').textContent.replace(/^(Track|Threshold|Long|Lactate)/, x => x.toLowerCase());
    $('trCard').insertAdjacentHTML('afterbegin', masterNote(on, 'Master session'));
  };
  /* ---------- the master level of the challenges ----------
   A runner's master trophies are kept with their training: train.camp2 is 1 when it is won, and train.camp2s is the best score. owed2 holds the ones that are paid for. */
  const MASTER_SHORT = {
    ultra: 'Ultra',
    steam: 'Steam',
    tube: 'Tube',
    horse: 'Horses',
    cross: 'Cross',
    camp: 'Kenya',
    two: '1:59:40',
    mile: '1500m',
    oly: 'Olympic',
    beach: 'Beach',
  };
  const masterWord = (r, k) => (r.train[k + '2s'] ? MASTER_CH[k].word(r.train[k + '2s']) : '');
  const masterFirst = (r, k) => chalOf(k).did(r),
    masterBlocks = k => ELITE.max + MASTER_CH[k].gate,
    masterPaid = (r, k) => !!(r.owed2 && r.owed2[k]);
  /* the training that a master level needs, as [what, how it is going, share done] */
  const masterTrain = (r, k) => {
    const top = masterBlocks(k),
      n = blocksDone(r, top);
    return [
      `${top} blocks of each kind of training`,
      n >= top * 3 - 1e-6 ? 'Done' : `${Math.floor(n + 1e-6)} of ${top * 3} blocks done`,
      Math.min(1, n / (top * 3) + 1e-9),
    ];
  };
  const masterQ = (r, k) => {
    const first = masterFirst(r, k),
      train = masterTrain(r, k);
    return {
      id: k,
      flat: true,
      did: !!r.train[k + '2'],
      open: first && train[2] >= 1,
      paid: masterPaid(r, k),
      cost: MASTER.cost,
      rule: first ? train[0] : 'Finish the challenge first',
      goals: [[`Finish the challenge: ${chalOf(k).name}`, first ? 'Done' : 'Not finished yet', first ? 1 : 0], train],
    };
  };
  const masterNeed = (r, k) => {
    const q = masterQ(r, k);
    return q.goals
      .filter(x => x[2] < 1)
      .map(x => x[0])
      .join(', and ');
  };
  /* under each challenge in the shop. It is one line until the challenge has been finished. */
  const masterShelf = (r, k) => {
    const M = MASTER_CH[k],
      a = masterPrize(k),
      q = masterQ(r, k),
      s = chState(r, q),
      badge = masterBadge(k, q.did);
    if (!masterFirst(r, k))
      return `<div class="shelf masterRow">${badge}<p><b>${LOCK} Master level: ${M.title}</b><small>Finish this challenge first. Then there is a harder level, with a second trophy to win.</small></p></div>`;
    const [secs, t1, t2] = gainTimes(r, chGain(r, k + '2'), q.did);
    return `<div class="shelf masterBox"><div class="masterHead">${badge}<div><h3>${MASTER_STAR}Master level</h3><h2>${M.title}</h2></div></div><p><b>To win:</b> ${M.goal.replace(/^./, x => x.toLowerCase())}.</p><h3>What makes it harder</h3><ul>${MASTER_NOTES[
      k
    ]()
      .map(x => `<li>${x}</li>`)
      .join('')}</ul>
  <ul class="wins"><li>${TICK}<span>${a.name}, your second trophy for this challenge</span></li><li>${TICK}<span>The ${a.outfit} outfit</span></li><li>${TICK}<span>${secs} faster over 5k, for good: ${t1} to <b>${t2}</b></span></li></ul>${chNeeds(r, q)}
  <button class="go" data-k="master" data-id="${k}" ${['locked', 'short'].includes(s) ? 'disabled' : ''}>${{ locked: 'Locked', short: `You need ${plural(q.cost - r.pts, 'more point')}`, ready: `Try the master level for ${q.cost} points`, paid: 'Already paid for. Try again', done: 'Play it again for free' }[s]}</button>${q.did && masterWord(r, k) ? `<p class="small">Your best: <b>${masterWord(r, k)}</b></p>` : ''}</div>`;
  };
  /* all the trophies at the top of the Challenges tab. Each one goes to its challenge. */
  const trophyMap = (r, keys) => {
    const one = keys.filter(k => masterFirst(r, k)).length,
      two = keys.filter(k => r.train[k + '2']).length,
      elite = masterOpen(r.train);
    return `<div class="shelf"><h2>Your trophies</h2><p class="small">Every challenge has two trophies. Finish the challenge to win the first one. ${elite ? 'Then win the master level, which is much harder, for the second.' : `The second is for the master level, which is much harder. It opens when you have finished the challenge and all ${ELITE.max} blocks of each kind of training.`}</p><p><b>${one} of ${keys.length}</b> first trophies, and <b>${two} of ${keys.length}</b> master trophies.</p><div class="tMap">${keys
      .map(k => {
        const c = chalOf(k),
          q = masterQ(r, k),
          s = chState(r, q),
          did = masterFirst(r, k);
        return `<button data-k="jump" data-id="${k}"><span class="tTwo">${k === 'beach' ? beachShell(BEACH.shells.length - 1, did) : c.pic(r)}${masterBadge(k, q.did)}</span><b>${c.name}</b><small class="${s === 'done' ? '' : did && s !== 'locked' ? 'good' : ''}">${!did ? (c.open(r) ? 'Ready for the first trophy' : 'Locked') : s === 'done' ? 'Both trophies won!' : s === 'locked' ? `Master level: needs ${masterBlocks(k)} blocks of each` : 'Master level is open!'}</small></button>`;
      })
      .join('')}</div></div>`;
  };
  let asMaster = false;
  const openMaster = k => {
    const r = me();
    if (!r || hiddenYet(k) || !['ready', 'paid', 'done'].includes(chState(r, masterQ(r, k)))) return;
    asMaster = true;
    PROMO[k][1](false);
    asMaster = false;
  };
  /* the points are taken once, and then every try is free */
  const payMaster = (r, k) => {
    const s = chState(r, masterQ(r, k));
    if (s === 'paid' || s === 'done') return true;
    if (s !== 'ready') return false;
    keepOld(r);
    r.pts -= MASTER.cost;
    r.owed2 = { ...r.owed2, [k]: 1 };
    save(r);
    return true;
  };
  /* the page before the start. The ordinary page has already been drawn, so its picture and its start button are used. */
  const masterBrief = (g, r) => {
    const k = g.kind,
      M = MASTER_CH[k],
      q = masterQ(r, k),
      s = chState(r, q),
      start = $('trGo').onclick;
    $('trH').textContent = M.title;
    g.fun = true;
    $('trCard').innerHTML =
      `${masterNote(k, 'Master level')}<div class="masterHead" style="margin:14px 0">${masterBadge(k, q.did)}<div><h2>To win</h2><p>${M.goal}.</p></div></div><p>You play it in the same way as before. ${q.did ? `You have already won this, so it is free. ${masterWord(r, k) ? `Can you beat your best of <b>${masterWord(r, k)}</b>?` : ''}` : s === 'paid' ? 'You have already paid, so every try is free until you win.' : `It costs ${q.cost} points once, and then every try is free. It is meant to be hard, so expect to need a few goes.`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${s === 'ready' ? `Start for ${q.cost} points` : 'Start'}</button><button id="trBack">Back to the shop</button></div>`;
    $('trBack').onclick = () => go('shop');
    $('trGo').onclick = () => (payMaster(r, k) ? start() : go('shop'));
  };
  /* how it went, for each challenge: [won, the score to keep, what to say after losing] */
  const MASTER_SAYS = {
    camp: e => [
      e.end === 'done' && e.score() >= CAMP.pass,
      Math.round(e.score() * 100),
      e.end === 'ill'
        ? 'You went too fast in the thin air. Ease off as soon as you see a climb coming'
        : e.end === 'dry'
          ? 'You missed a drink. Press Drink the moment the sign appears'
          : e.end === 'dropped'
            ? 'You dropped too far behind. When the stars surge, push straight away'
            : `You finished, with ${pct(e.score())} in the green. You need ${pct(CAMP.pass)}`,
    ],
    mile: e => [
      e.end === 'done' && e.score() >= MILE.pass,
      Math.round(e.score() * MILE.points),
      e.end === 'tied'
        ? 'You went too fast and your legs tied up. Ease off early when you run into the wind'
        : e.end === 'dropped'
          ? 'You dropped too far behind. Answer every kick, and push in the surges'
          : `You finished with ${Math.round(e.score() * MILE.points)} points. You need ${Math.round(MILE.pass * MILE.points)}`,
    ],
    two: e => [
      e.end === 'done',
      Math.ceil(e.team),
      e.end === 'lost'
        ? 'You drifted out of the triangle. Small, quick presses keep you in your place'
        : `The team finished in ${hms(Math.ceil(e.team))}. Stay in the green for longer, and make every swap`,
    ],
    ultra: e => [
      e.end === 'done' && e.score() >= ULTRA.pass,
      Math.round(e.score() * 100),
      e.end === 'flat'
        ? 'You flat-lined. Fill each meter before it flashes, because they empty faster in the heat'
        : `You got to Mount Fuji, with ${pct(e.score())} at a steady pace. You need ${pct(ULTRA.pass)}`,
    ],
    horse: e => [
      e.place() === 1,
      e.clock(),
      `You finished ${olyNth(e.place())}. Change lines early, pick up the black buckets, and never let your legs stay full for long`,
    ],
    tube: e => [
      e.end === 'done',
      Math.max(1, Math.round(((e.leap || 0) / TUBE.train[2]) * TUBE.clock * 10)),
      'The train has gone. Get past everybody cleanly, because each clean pass makes you faster, and keep both thumbs tapping',
    ],
    steam: e => [
      e.end === 'done',
      Math.max(1, Math.min(STEAM.clock - 1, e.clock())),
      `The express got home first. You had ${Math.max(0.1, STEAM.miles - e.d / STEAM.mile).toFixed(1)} miles to go. Smooth landings fill the boiler, and full steam wins races`,
    ],
    oly: e => [
      e.place() === 1,
      Math.max(1, Math.round((e.me.done || 0) * OLY.clock * 100)),
      `You finished ${olyNth(e.place())}. Save your energy behind somebody, get out wide with clear track before the last bend, and then sprint`,
    ],
    cross: e => [
      e.place() === 1,
      Math.max(1, Math.round((e.me.done || 0) * CROSS.clock)),
      `You finished ${olyNth(e.place())}. Clear every jump, stay in the green to reach the hill near the front, and then tap as fast as you can`,
    ],
    beach: (e, cm) => [
      cm >= BEACH.need * 100,
      cm,
      `You ran ${beachM(cm)}. You need ${BEACH.need} metres. Keep every swap slow and even`,
    ],
  };
  const masterEnd = (g, still, cm) => {
    hushBand();
    g.live = false;
    g.over = true;
    const r = S.runners[g.id],
      k = g.kind;
    if (!r) return;
    const M = MASTER_CH[k],
      a = masterPrize(k),
      [ok, n, why] = still ? [true, 0, ''] : MASTER_SAYS[k](g.e, cm),
      key = k + '2',
      old = r.train[key + 's'] || 0,
      won1 = ok && !r.train[key],
      p = profileOf(r),
      el = $('trEnd'),
      best = ok && n && (!old || (M.low ? n < old : n > old));
    if (ok) {
      r.train[key] = 1;
      if (best) r.train[key + 's'] = n;
      if (won1) {
        if (r.owed2) delete r.owed2[k];
        offerKit(r, a);
      }
      save(r);
    }
    ['trCard', 'trStop', 'trPad', 'lrPad', 'ltPad', 'olPad', 'bePad', 'ulPad', 'hoPad', 'tuPad', 'stPad'].forEach(
      id => ($(id).hidden = true),
    );
    $('ltPad').classList.remove('wait', 'sprint');
    const left = MASTER_PRIZES.filter(q => !hiddenYet(q.master) && !r.train[q.master + '2']).length;
    el.innerHTML = `<div class="olyMedal">${masterBadge(k, ok)}</div><h2>${ok ? (won1 ? 'You won the master level!' : 'You did it again!') : 'Not this time'}</h2>${ok && n ? `<div class="big time">${M.word(n)}</div>` : ''}${won1 ? `<div class="big pb">${a.name}</div>${chTable(p, r)}<p>You are ${secsWord(p.T - fitness(r))} faster in every race from now on. You also won the <b>${a.outfit} outfit</b>. It is under Prizes in the shop.</p><p>${left ? `${plural(left, 'more master trophy').replace('trophys', 'trophies')} to win.` : '<b>You have won every master trophy in the game!</b>'}</p>` : ok ? `<p>${best && old ? `A new best! It was ${M.word(old)}.` : masterWord(r, k) ? `Your best is ${masterWord(r, k)}.` : ''}</p>` : `<p>${why}.</p><p>${r.train[key] ? 'You can play again for free.' : 'You have already paid, so you can try again for free. This one is meant to be hard, and every try teaches you something.'}</p>`}
    <div class="row" style="justify-content:center">${ok ? '<button class="go" id="trParty">See the award night</button>' : ''}<button ${ok ? '' : 'class="go" '}id="trAgain">${ok ? 'Play again' : 'Try again'}</button><button id="trOut">Back to the shop</button></div>`;
    el.style.pointerEvents = 'none';
    setTimeout(() => (el.style.pointerEvents = ''), 1000);
    el.hidden = false;
    $('trShout').textContent = ok
      ? 'What a performance! That is the hardest level there is.'
      : 'So near. Have another go!';
    beep(ok ? [523, 659, 784, 1047, 1319] : [330, 262], 'triangle', 0.14);
    el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    $('trAgain').onclick = () => openMaster(k);
    $('trOut').onclick = () => go('shop');
    if (ok) {
      $('trParty').onclick = () => finale(a);
      if (won1) {
        finale(a);
        backTo = $('trParty');
      }
    }
  };
  /* the trophies on the Progress page */
  const masterCups = r =>
    MASTER_PRIZES.filter(a => r.train[a.master + '2'] || !hiddenYet(a.master))
      .map(a => {
        const k = a.master,
          has = r.train[k + '2'],
          M = MASTER_CH[k];
        return `<div class="cup">${masterBadge(k, has)}<div><b>${a.name}</b><br><small>${has ? `Won in ${a.title}${masterWord(r, k) ? `. Your best is ${masterWord(r, k)}` : ''}` : `${M.goal}, in the master level of ${chalOf(k).name}. It opens after the challenge itself and ${masterBlocks(k)} blocks of each kind of training`}</small></div>${has ? `<button data-a="m:${k}" aria-label="Watch the award night for the ${a.name}">Watch</button>` : ''}</div>`;
      })
      .join('');
  /* on the page of a challenge: who has won the master level */
  const masterTable = c => {
    const k = c.id,
      M = MASTER_CH[k],
      none = M.low ? 1e9 : -1,
      l = chalPeople()
        .filter(r => r.train[k + '2'])
        .sort((a, b) => ((a.train[k + '2s'] || none) - (b.train[k + '2s'] || none)) * (M.low ? 1 : -1));
    return `<div class="masterNote"><h2>${MASTER_STAR}Master level</h2><p><b>${M.title}.</b> ${M.goal}. It opens after the challenge itself and ${masterBlocks(k)} blocks of each kind of training.</p>${l.length ? `<table><tr><th>Place</th><th>Runner</th><th>Score</th></tr>${l.map((r, i) => `<tr class="${r.id === S.active ? 'me' : ''}"><td>${i + 1}</td><td>${faceBit(r)}${r.races.length ? nameTap(r) : esc(r.name)}</td><td class="t">${masterWord(r, k) || 'Won'}</td></tr>`).join('')}</table>` : '<p>Nobody has won it yet.</p>'}</div>`;
  };
  /* for the challenge of the day: the master levels of the challenges that this runner has finished */
  const promoMaster = r =>
    masterOpen(r.train)
      ? Object.keys(MASTER_CH)
          .filter(k => !hiddenYet(k) && masterFirst(r, k))
          .map(k => {
            const q = masterQ(r, k);
            return {
              c: {
                id: k,
                name: MASTER_CH[k].title,
                score: r => masterWord(r, k) || 'Won',
                need: r => masterNeed(r, k),
              },
              k,
              master: true,
              near: q.goals[1][2] * 0.99,
              T: { cost: q.cost, full: q.cost },
              state: chState(r, q),
            };
          })
      : [];
  /* the runner's own VO2 max pace, the same one the shop and profile show, in seconds for one rep */
  const repTime = r => (TRACK.metres / (profileOf(r).lt * 1.09)) * 60;
  const CREW = [
    [176, 347, 'm', 'short', '#1d1614', 3],
    [128, 381, 'f', 'pony', '#94592b', 0],
    [92, 351, 'm', 'fade', '#1d1614', 2],
    [52, 386, 'f', 'braids', '#1d1614', 3],
    [-46, 350, 'n', 'curly', '#b5481d', 1],
    [-84, 383, 'm', 'bald', '#5a3420', 0],
    [-128, 353, 'f', 'bun', '#d9a441', 1],
  ].map(([dx, y, g, style, hair, k], i) => {
    const skin = ['#e8b48c', '#f6d3b8', '#a8714a', '#55362a'][k];
    return {
      dx,
      y,
      look: {
        vest: CLUB.vest,
        shorts: SHORTS[[0, 1, 0, 5, 0, 1, 0][i]],
        tier: 1 + (i % 5),
        shoe: SHOE_COLOURS[(i * 5) % 12][0],
        design: DESIGNS[i % 8],
        fit: 0.75,
        g,
        style,
        hair,
        skin,
        skinD: shade(skin),
        h: ['tall', 'mid', 'mid', 'short', 'mid', 'tall', 'mid'][i],
        shape: ['slim', 'mid', 'strong', 'slim'][i % 4],
        age: i === 5 ? 'older' : 'adult',
        beard: i === 2 ? 'short' : 'none',
        hips: 'slim',
        bust: 'small',
      },
    };
  });
  /* practice swaps between day and night each time, so both are easy to see. Real sessions are a surprise. */
  let wasNight = Math.random() < 0.5,
    tryRoute = 0;
  const openTrack = (practice, kind = 'vo2', route) => {
    const r = me();
    if (!r || (!practice && (r.train[kind] >= topOf(r.train) || (r.pts < TRAIN_COST && !r[OWED[kind]])))) return;
    const g = { practice, kind, id: r.id, master: masterOpen(r.train) };
    if (kind === 'vo2') g.night = wasNight = practice ? !wasNight : Math.random() < 0.5;
    else if (kind === 'long') g.route = !practice ? nextRoute(r) : route || ROUTES[tryRoute++ % ROUTES.length];
    go('home');
    session = g;
    go('track');
  };
  /* takes the points for a session once. It stays paid for until it is finished. False if it cannot be paid for. */
  const payFor = (g, r) => {
    const k = OWED[g.kind];
    if (g.practice || r[k]) return true;
    if (r.pts < TRAIN_COST || r.train[g.kind] >= topOf(r.train)) return false;
    keepOld(r);
    r.pts -= TRAIN_COST;
    r[k] = 1;
    save(r);
    return true;
  };
  /* the score goes from 0 to 1. Returns how much training was added. */
  const earned = (g, r, q) => {
    const k = OWED[g.kind];
    if (g.practice || !r[k]) return 0;
    const had = r.train[g.kind],
      top = topOf(r.train);
    delete r[k];
    if (g.kind === 'long') r.runs = (r.runs || 0) + 1;
    if (had < top) {
      r.train[g.kind] = grownTo(r.train, g.kind, boostFor(q));
      if (topOf(r.train) > top) g.opened = topOf(r.train);
      (r.log = r.log || []).push(q == null ? [g.kind, r.rounds] : [g.kind, r.rounds, Math.round(q * 100)]);
    }
    save(r);
    return blk(r.train[g.kind] - had);
  };
  /* the big score at the top of a session's results, and what it earned */
  const scoreLine = q => (q == null ? '' : `<p>Your score</p><div class="big time">${pct(q)}</div>`);
  const boostLine = (g, r, q, got) =>
    g.practice
      ? q == null
        ? ''
        : `<p>In the shop, this score would earn <b>${boostFor(q)}</b> training blocks.</p>`
      : `<div class="big pb">${got} training ${got === 1 ? 'block' : 'blocks'} earned!</div>${g.opened === MASTER.max ? `<p><b>Master level is now open!</b> There are ${MASTER.max - ELITE.max} more blocks of each kind, in harder sessions, and a second trophy to win in the challenges.</p>` : g.opened === ELITE.max ? `<p><b>Elite training is now open!</b> You can do ${ELITE.max - TRAIN_MAX} more blocks of each kind.</p>` : r.train[g.kind] >= topOf(r.train) ? `<p><b>${topOf(r.train) === MASTER.max ? `That is all ${MASTER.max} blocks done!` : `That is ${topOf(r.train)} of ${MASTER.max} blocks done.</b> ${roadWait(r.train, g.kind)}.<b>`}</b></p>` : q == null ? '' : `<p class="small">${q >= 0.995 || boostFor(q) >= BOOST.most ? 'That is the biggest boost there is.' : MASTER.sessions.includes(levelOf) ? SCORED() : `A perfect 100% earns ${BOOST.most}.`}</p>`}`;
  const SCORED = () =>
    `The better your score, the bigger the boost: ${MASTER.sessions.includes(levelOf) ? `at master level you need ${pct(MASTER.full)} for one training block, and ${pct(MASTER.full + (BOOST.most - 1) / MASTER.steep)}` : '75% earns one training block, and 100%'} earns ${BOOST.most}.`;
  /* the instructions are long, so the page may be scrolled down when a session starts. The picture has to be in view. */
  const showPic = () => {
    const pic = $('track').querySelector('.pic');
    if ($('trStop').getBoundingClientRect().bottom > innerHeight || pic.getBoundingClientRect().top < 0)
      pic.scrollIntoView();
  };
  const PX = 11; /* drawing units to a metre */
  const track = () => {
    const g = session,
      r = me();
    if (!g || g.id !== r.id) {
      session = null;
      return go('shop');
    }
    $('lrPad').hidden =
      $('ltPad').hidden =
      $('olPad').hidden =
      $('bePad').hidden =
      $('ulPad').hidden =
      $('hoPad').hidden =
      $('tuPad').hidden =
      $('stPad').hidden =
        true;
    $('track').classList.toggle('steam', g.kind === 'steam');
    $('track').classList.toggle('horse', g.kind === 'horse');
    $('track').classList.toggle('tube', g.kind === 'tube');
    $('track').classList.toggle('ultra', g.kind === 'ultra');
    $('track').classList.toggle('cross', g.kind === 'cross');
    $('trWhere').hidden = false;
    $('trStop').textContent = 'Stop the session';
    if (g.kind === 'beach') return beachBrief(g, r);
    if (g.kind === 'long') return longBrief(g, r);
    if (g.kind === 'steam') {
      $('track').classList.remove('camp', 'mile');
      return steamBrief(g, r);
    }
    if (g.kind === 'tube') {
      $('track').classList.remove('camp', 'mile');
      return tubeBrief(g, r);
    }
    if (g.kind === 'horse') {
      $('track').classList.remove('camp', 'mile');
      return horseBrief(g, r);
    }
    if (g.kind === 'ultra') {
      $('track').classList.remove('camp', 'mile');
      return ultraBrief(g, r);
    }
    $('track').classList.toggle('camp', ['camp', 'mile', 'two', 'cross'].includes(g.kind));
    $('track').classList.toggle('mile', ['mile', 'two', 'cross'].includes(g.kind));
    $('ltPad').classList.remove('sprint');
    $('ltEase').querySelector('b').textContent = 'Ease off';
    $('ltPush').querySelector('b').textContent = 'Push';
    $('ltPad').classList.remove('wait');
    $('ltDrink').querySelector('b').textContent =
      g.kind === 'mile' ? 'Kick' : g.kind === 'two' ? 'Swap' : g.kind === 'cross' ? 'Jump' : 'Drink';
    if (g.kind === 'camp') return campBrief(g, r);
    if (g.kind === 'mile') return mileBrief(g, r);
    if (g.kind === 'two') return twoBrief(g, r);
    if (g.kind === 'oly') return olyBrief(g, r);
    if (g.kind === 'cross') return crossBrief(g, r);
    ltWords(['Too easy', 'Threshold', 'Too hard', 'Lactate']);
    if (g.kind === 'lt') return threshBrief(g, r);
    $('trCv').setAttribute('aria-label', 'Your runner on a 400m track with a training group in light blue vests');
    const rep = repTime(r),
      free = g.practice || r.owed,
      T = TRACK;
    $('trH').textContent = g.practice ? 'Track practice: VO2 max session' : 'VO2 max session';
    $('trWhere').textContent = `${CLUB.place}, ${g.night ? 'under the floodlights' : 'sunny day'}`;
    $('trShout').textContent = g.night
      ? 'It is dark, the floodlights are on and the group is warming up.'
      : 'The sun is out and the group is warming up.';
    $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
    $('trCard').hidden = false;
    $('trCard').innerHTML =
      `<h2>${TRACK.reps} x ${TRACK.metres}m with ${CLUB.name}</h2><p style="margin:6px 0 10px">Each rep is two laps, with a short recovery in between. Stay with the light blue vests. They will run at ${esc(r.name)}’s own VO2 max pace: about <b>${mmss(rep)} for ${TRACK.metres}m</b>, or ${mmss(rep / 0.8)} per km.</p>
    <p class="how"><b>How to run:</b> go left, right, left, right. <span class="byTouch">Use your left thumb and your right thumb.</span><span class="byKey">Press <kbd>←</kbd> then <kbd>→</kbd>, or <kbd>F</kbd> then <kbd>J</kbd>.</span> Each foot lights up on the beat.</p>
    <ul class="skills"><li><b>Match the group.</b> Keep the white marker in the green zone. The zone moves when the group surges, eases off or kicks, so watch for the signs.</li><li><b>Find your flow.</b> ${T.flow} smooth steps in a row and running feels easier.</li><li><b>Save your legs.</b> Effort climbs in every surge. If it hits the maximum, your legs give up for a moment.</li><li><b>Breathe.</b> Between reps, tap each time the ring fills the circle, and you start the next rep fresher.</li></ul>
    <p style="margin-top:10px">${g.practice ? 'This is practice. It is free, and your VO2 max and points stay the same. You will get a score for your rhythm, smooth steps and breathing.' : r.owed ? 'You have already paid for this session. Finish all three reps to get the training boost. ' + SCORED() : `Finish all three reps to get the training boost. ${SCORED()} It costs ${TRAIN_COST} points. If you stop early, you can run it again without paying twice.`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Start the session' : `Start the session for ${TRAIN_COST} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
    $('trGo').onclick = () => runTrack(g);
    warmUp('vo2');
    const lk = { ...look(r), vest: CLUB.vest };
    animate(t => {
      const { c, w } = fit($('trCv')),
        X = Math.min(w * 0.42, 380);
      drawTrack(c, w, t * 150, t, g.night, 0, X, []);
      [
        ...CREW.map((q, i) => [q.y, () => drawRunner(c, X + q.dx, q.y, 1.12, t * 7.4 + i, q.look)]),
        [367, () => drawRunner(c, X, 367, 1.3, t * 7.6, lk)],
      ]
        .sort((a, b) => a[0] - b[0])
        .forEach(q => q[1]());
    });
  };
  const runTrack = g => {
    const r = me(),
      T = TRACK;
    if (g !== session || g.over || g.tap) return;
    if (!payFor(g, r)) return go('shop');
    if (!calm) tapeStart('vo2');
    const e = (g.e = makeSession()),
      goal = repTime(r),
      secs = T.secs[0] + (T.secs[1] - T.secs[0]) * look(r).fit,
      lk = { ...look(r), vest: CLUB.vest, track: {} },
      times = (g.times = []),
      groups = T.push.map(p => goal / p),
      plans = T.push.map((_, i) => trackPlan(i, secs));
    if (calm) {
      times.push(...groups);
      g.over = true;
      return trackEnd(g, groups);
    }
    /* mine and group: metres run in this rep. off: how far the scenery has moved. lines: start and finish lines on the ground. */
    let crewLegs = 0,
      state = 'set',
      rep = 0,
      left = COUNT_SECS,
      mine = 0,
      group = 0,
      spent = 0,
      late = 0,
      off = 0,
      from = 0,
      lines = [0, 400 * PX, 800 * PX],
      legs = 0,
      was = 0,
      walk = 0,
      shown = 0,
      said = '',
      hush = 0,
      topped = false,
      done = null,
      piece = '',
      since = 0,
      plan = plans[0].at(0),
      was2 = 0,
      told = -1,
      beat = 0,
      hitAt = 0,
      flowing = false,
      puff = -9,
      puffOk = true;
    const WALK = 250,
      rest = () => Math.max(T.rest * 0.6, T.rest - late),
      feet = { L: $('trL'), R: $('trR') };
    $('trCard').hidden = $('trWhere').hidden = true;
    $('trPad').hidden = $('trStop').hidden = false;
    $('trPad').focus({ preventScroll: true });
    showPic();
    const say = (words, secs = 0) => {
      if (words !== said) $('trShout').textContent = said = words;
      hush = was + secs;
    };
    const pips = () => {
      $('trPips').innerHTML = groups
        .map((_, i) => `<i class="${i < times.length ? 'on' : i === rep && state !== 'rest' ? 'now' : ''}"></i>`)
        .join('');
    };
    pips();
    const count = countIn(words => say(words, words === 'Go!' ? 0.9 : 0));
    g.tap = foot => {
      feet[foot].classList.add('down');
      setTimeout(() => feet[foot].classList.remove('down'), 70);
      if (state === 'rest') {
        const ok = e.breathe(walk);
        if (ok !== null) {
          puff = was;
          puffOk = ok;
          beep([ok ? 523 : 196], 'sine', 0.1);
        }
      } else if (state === 'run' && e.tap(performance.now() / 1000, foot)) {
        hitAt = Math.round(beat);
        beat += (hitAt - beat) * 0.5;
        beep([(foot === 'L' ? 150 : 185) * (e.flow() ? 1.5 : 1)], 'sine', 0.04);
      }
    };
    g.peek = () => ({
      plan,
      walk,
      breaths: e.breaths,
      foot: e.foot,
      chain: e.chain,
      best: e.best,
      burst: e.burst,
      parts: e.parts(),
      score: e.score(),
      beat,
      state,
      rep,
      mine,
      group,
      effort: e.effort,
      cad: e.cad,
      left,
      maxed: e.maxed,
      times,
    });
    const coach = gap =>
      e.maxed
        ? 'Your legs are full of lactate! Ease off until the scale drops.'
        : gap > 25
          ? 'The group is getting away. Lift your rhythm and close the gap!'
          : gap > 5
            ? 'You are slipping off the back. Quicker feet!'
            : gap < -8
              ? 'You are ahead of the group. Save something for the next rep.'
              : e.effort > 0.9
                ? 'This is VO2 max work. Hang on to those light blue vests!'
                : mine > 640
                  ? 'Into the last bend. Strong arms, tall and relaxed.'
                  : mine > 400
                    ? 'One lap to go. Hold your place in the group.'
                    : e.flow()
                      ? 'You are flowing! Smooth and strong.'
                      : rep === TRACK.reps - 1
                        ? 'The last rep, and the group is pushing on!'
                        : 'Good. Settle into the middle of the pack.';
    const CALL = {
        surge: 'Surge! Quicker feet, go with them!',
        float: 'The group eases off. Slow your feet and recover.',
        steady: 'Back to a steady rhythm.',
        kick: 'Kick for home! Everything you have left!',
      },
      SOON = {
        surge: 'Get ready to surge...',
        float: 'Easing off soon...',
        steady: 'Steady again soon...',
        kick: 'Get ready to kick for the line...',
      };
    animate(tm => {
      if (g.over) return false;
      const dt = Math.min(0.1, tm - was),
        now = performance.now() / 1000;
      was = tm;
      count(tm);
      let gap = group - mine,
        pose = 'run',
        speed = 1;
      if (state === 'set') {
        left -= dt;
        e.rest(dt);
        pose = 'rest';
        speed = 0;
        if (rep && left < 1.1) say('Get set...');
        if (left <= 0) {
          state = 'run';
          spent = late = mine = group = 0;
          plan = plans[rep].at(0);
          was2 = 0;
          told = -1;
          beat = hitAt = 0;
          if (rep) {
            say(`Rep ${rep + 1} of ${T.reps}. Go!`, 2);
            beep([988], 'square', 0.25);
          }
          pips();
        }
      } else if (state === 'run') {
        plan = plans[rep].at(Math.min(spent, secs - 0.01));
        beat += (dt * plan.need) / 60;
        e.run(dt, now, rep, gap, plan);
        e.grade(dt, plan);
        mine += (dt * e.v * plan.speed * 800) / secs;
        if (group < 800)
          group = Math.min(800, group + ((dt * plan.speed * 800) / secs) * Math.min(1, 0.4 + spent * 0.4));
        else late += dt;
        if (plan.n !== was2) {
          was2 = plan.n;
          if (!e.maxed) say(CALL[plan.kind], 1.5);
          beep(plan.kind === 'float' ? [587, 440] : plan.kind === 'steady' ? [523] : [587, 784, 988], 'triangle', 0.09);
        } else if (plan.next && plan.wait < 1.3 && told !== plan.n) {
          told = plan.n;
          if (!e.maxed) say(SOON[plan.next], 1.3);
        }
        if (e.flow() !== flowing) {
          flowing = e.flow();
          if (flowing) beep([784, 988, 1175], 'sine', 0.08);
        }
        spent += dt;
        gap = group - mine;
        speed = e.v;
        legs += stride(e, legs, dt, now - e.good, true);
        if (e.cad < 40) pose = 'rest';
        if (e.maxed && !topped) {
          topped = true;
          beep([300, 240, 190], 'triangle', 0.18);
          say(coach(gap), 1.6);
        }
        if (!e.maxed) topped = false;
        if (mine >= 800) {
          mine = 800;
          times.push((spent / (secs + 0.45)) * groups[rep]);
          const d = times[rep] - groups[rep];
          walk = 0;
          from = off = from + 800 * PX;
          shown = gap = group - 800;
          late = Math.max(0, late);
          beep([784, 988]);
          if (++rep === T.reps) {
            state = 'end';
            done = tm;
            say('That is the session. Superb work!');
            $('trPad').hidden = $('trStop').hidden = true;
          } else {
            state = 'rest';
            left = rest();
            e.recover(left - 1.6);
            lines = [off, off + WALK + 24, off + WALK + 24 + 400 * PX, off + WALK + 24 + 800 * PX];
            say(
              d < groups[rep - 1] * 0.015
                ? `${mmss(times[rep - 1])}. You stayed with the group! Now breathe.`
                : `${mmss(times[rep - 1])}. That was ${secsWord(d)} behind the group. Now breathe!`,
              2.2,
            );
          }
          pips();
        } else {
          off = from + mine * PX - 24 * Math.max(0, 1 - mine / 40);
          if (tm > hush) say(coach(gap), 1.6);
        }
      } else {
        /* walking on after the rep: everybody slows down and lines up again */
        walk += dt;
        e.rest(dt, walk);
        pose = 'rest';
        speed = 0.4 * Math.exp(-walk / 1.3);
        off = from + WALK * (1 - Math.exp(-walk / 1.3));
        shown *= Math.exp(-dt * 1.4);
        gap = shown;
        if (state === 'rest') {
          left -= dt;
          if (tm > hush)
            say(
              left > 2.6
                ? 'Breathe! Tap each time the ring fills the circle.'
                : `Rep ${rep + 1} of ${T.reps} is next. Back to the line...`,
            );
          if (left <= 1.6) {
            state = 'set';
            left = 1.6;
            off = lines[1] - 24;
            mine = group = 0;
            beep([440, 440], 'square', 0.5);
          }
        } else if (tm - done > 2.6) {
          g.over = true;
          trackEnd(g, groups);
        }
      }
      if (pose === 'rest') {
        if (speed > 0.05) legs += dt * 5.4;
        else legs += (Math.round(legs / Math.PI) * Math.PI - legs) * Math.min(1, dt * 6);
      }
      const step = 60 / T.need[Math.min(T.reps - 1, rep)],
        now2 = state + rep;
      if (now2 !== piece) {
        piece = now2;
        since = tm;
      }
      if (state === 'run') keepPlaying('dance' + rep, spent, step * 8, 9000, 0.5, danceBar(step, rep));
      else if (state === 'set') keepPlaying('build' + rep, tm - since, 99, 5000, 0.5, buildBar(left));
      else if (state === 'rest') keepPlaying('float' + rep, tm - since, step * 8, 3000, 0.55, floatBar(step, rep));
      else hushBand(0.5);
      const { c, w } = fit($('trCv')),
        X = Math.min(w * 0.42, 380),
        q = ((state === 'run' ? mine : 0) % 400) / 100,
        bend = q % 2 < 1 ? Math.sin((Math.PI * q) % Math.PI) : 0;
      if (state === 'set') off = lines.length > 3 ? lines[1] - 24 : -24;
      if (state === 'set') from = off + 24;
      drawTrack(c, w, off, tm, g.night, bend, X, lines);
      /* the coach stands on the infield by the line with a stopwatch */
      lines.forEach(z => {
        const x = X + z - off - 34;
        if (x > -40 && x < w + 40) {
          people(c, x, 318 + sag(x, X, bend), 1, state === 'run' ? tm : 0);
        }
      });
      const moving = state === 'run' && group < 800;
      crewLegs += (dt * 10.4 * plan.need) / T.need[Math.min(T.reps - 1, rep)];
      const crew = CREW.map((k, i) => {
        const x = X + k.dx + gap * PX;
        return [
          k.y,
          () => {
            if (x > -60 && x < w + 60)
              drawRunner(
                c,
                x,
                k.y + sag(x, X, bend),
                1.12,
                moving ? crewLegs + i * 1.7 : speed > 0.05 && state !== 'set' ? tm * 5.4 + i : Math.PI * i,
                k.look,
                moving ? 'run' : 'rest',
              );
          },
        ];
      });
      crew.push([
        367,
        () => {
          lk.mood = e.maxed || (state !== 'run' && e.effort > 0.7) ? 'weary' : null;
          drawRunner(c, X, 367, 1.3, legs, lk, state === 'end' && tm - done > 0.8 ? 'win' : pose);
        },
      ]);
      crew.sort((a, b) => a[0] - b[0]).forEach(k => k[1]());
      if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
      if (state === 'run' && e.flow()) drawFlow(c, X, tm, Math.min(1, (e.chain - T.flow) / 20));
      if (state === 'run') drawPaceSign(c, plan);
      if (state === 'rest') drawBreath(c, w, e.breaths, walk, tm - puff, puffOk);
      const m = lk.track.mouth.map(z => z / ($('trCv').height / 420));
      if (e.effort > 0.8) drawSweat(c, m[0], m[1], tm);
      /* an arrow marks the player, because everyone is in the same vest */
      const top = 178 + Math.sin(tm * 5) * 3 + Math.min(0, m[1] - 225);
      poly(
        c,
        [
          [X - 9, top - 12],
          [X + 9, top - 12],
          [X, top],
        ],
        '#eaff3d',
      );
      c.lineWidth = 2;
      c.strokeStyle = '#24102f';
      c.stroke();
      const clock =
        state === 'run'
          ? (spent / (secs + 0.45)) * groups[rep]
          : state === 'end'
            ? times[T.reps - 1]
            : state === 'rest'
              ? Math.max(0, ((left - 1.6) / (T.rest - 1.6)) * T.jog)
              : 0;
      drawMap(c, w - 104, 58, 46, 38, state === 'run' ? mine : 0, state === 'run' ? group : 0, [
        mmss(clock),
        state === 'rest' ? 'recovery' : `rep ${Math.min(T.reps, rep + (state === 'end' ? 0 : 1))} of ${T.reps}`,
      ]);
      $('trNeedle').style.left = e.effort * 100 + '%';
      const beatIs = e.cad / plan.need,
        oops = now - e.oops < 0.7,
        next = e.foot === 'L' ? 'R' : 'L',
        where = n => Math.min(100, Math.max(0, (n - 70) / 2.6)),
        run = state === 'run',
        inZone = run && Math.abs(beatIs - 1) <= T.zone;
      {
        const a = where(plan.need * (1 - T.zone)),
          b = where(plan.need * (1 + T.zone)),
          z = $('trZone');
        z.style.left = a + '%';
        z.style.width = b - a + '%';
        z.className = run ? (inZone ? 'in' : '') : 'off';
        $('trBeat').style.left = where(e.cad) + '%';
      }
      $('trWord').textContent =
        state !== 'run'
          ? state === 'rest'
            ? puff > was - 0.7
              ? puffOk
                ? 'Lovely breath!'
                : 'Not quite. Watch the ring'
              : 'Breathe with the ring'
            : 'Get ready'
          : oops
            ? `Now the ${next === 'L' ? 'left' : 'right'} foot!`
            : e.maxed
              ? 'Too much! Ease off'
              : e.cad < 40
                ? 'Left, right!'
                : beatIs < 1 - T.zone
                  ? plan.kind === 'surge' || plan.kind === 'kick'
                    ? 'Quicker! Go with them'
                    : 'A bit quicker'
                  : beatIs > 1 + T.zone
                    ? plan.kind === 'float'
                      ? 'Slow your feet'
                      : 'A bit slower'
                    : gap > 5
                      ? 'Good. Close the gap'
                      : e.flow()
                        ? `Flow! ${e.chain} smooth steps`
                        : 'Perfect rhythm!';
      $('trWord').classList.toggle('warn', run && (oops || e.maxed || gap > 25));
      $('trRate').textContent =
        run && e.chain && !e.flow()
          ? `${e.chain} smooth ${e.chain === 1 ? 'step' : 'steps'}. ${T.flow} for flow`
          : `Score so far ${pct(e.score())}`;
      if (state === 'set' && !rep) $('trRate').textContent = 'Watch the feet light up';
      $('trDist').style.width = (state === 'run' ? mine / 8 : state === 'rest' ? 100 : 0) + '%';
      $('trDistN').textContent =
        state === 'run' ? `${Math.floor(mine / 10) * 10}m of 800m` : state === 'rest' ? '800m done' : '0m of 800m';
      $('trGap').textContent =
        state !== 'run'
          ? 'With the group'
          : Math.abs(gap) < 3
            ? 'In the group'
            : gap > 0
              ? `${Math.round(gap)}m behind`
              : `${Math.round(-gap)}m ahead`;
      for (const f in feet) {
        const k = feet[f].classList;
        k.toggle('flat', state !== 'run' && state !== 'rest');
        k.toggle('bad', state === 'run' && e.maxed);
        k.toggle('due', state === 'run' && oops && f === next);
        k.toggle('dim', state === 'run' && !e.maxed && !oops);
        k.toggle('lit', state === 'run' && !e.maxed && f === next && Math.floor(beat) > hitAt && beat % 1 < 0.5);
        k.toggle('air', state === 'rest');
        feet[f].querySelector('b').textContent = state === 'rest' ? 'Breathe' : f === 'L' ? 'Left' : 'Right';
      }
    });
  };
  /* what a training session has done for the 5k */
  const fasterLine = (r, before) => {
    const [n, t1, t2] = gainTimes(r, before - fitness(r), true);
    return `Your 5k is about ${n} faster: ${t1} before, <b>${t2} now</b>, on a flat course in your shoes and kit.`;
  };
  const secsWord = n => {
    n = Math.max(1, Math.round(n));
    return `${n} ${n === 1 ? 'second' : 'seconds'}`;
  };
  const trackEnd = (g, groups) => {
    hushBand();
    const r = S.runners[g.id];
    if (!r) return;
    const kept = g.times.filter((t, i) => t < groups[i] * 1.015).length,
      was = profileOf(r).vo2,
      before = fitness(r);
    const q = calm ? null : g.e.score(),
      p = calm ? null : g.e.parts(),
      got = earned(g, r, q);
    const el = $('trEnd'),
      vo2 = profileOf(r).vo2;
    $('trCard').hidden = $('trPad').hidden = $('trStop').hidden = true;
    el.innerHTML = `${scoreLine(q)}<h2>${kept === TRACK.reps ? 'You stayed with the group on every rep!' : kept ? `You stayed with the group on ${kept} of ${TRACK.reps} reps` : 'Session done. All three reps finished!'}</h2>
    <table><tr><th>Rep</th><th>Your time</th><th>Group</th><th>Gap</th></tr>${g.times
      .map((t, i) => {
        const d = Math.round(t) - Math.round(groups[i]);
        return `<tr><td>${i + 1}</td><td class="t">${mmss(Math.round(t))}</td><td class="t">${mmss(Math.round(groups[i]))}</td><td>${d > 0 ? `${secsWord(d)} behind` : d < 0 ? `${secsWord(-d)} ahead` : 'Together'}</td></tr>`;
      })
      .join('')}</table>
    ${g.practice ? `<p><b>That was practice, so nothing has changed.</b> VO2 max is still ${was.toFixed(1)}. To get the training boost, run the session from the shop.</p>${boostLine(g, r, q, got)}` : `${boostLine(g, r, q, got)}<p>VO2 max: ${was.toFixed(1)} before, <b>${vo2.toFixed(1)} now</b>. ${fasterLine(r, before)}</p>`}
    ${p ? `<table class="parts"><tr><th>Skill</th><th>How you did</th></tr><tr><td>Rhythm of the group</td><td><b>${pct(p.rhythm)}</b></td></tr><tr><td>Smooth steps</td><td><b>${pct(p.smooth)}</b>, best run of ${g.e.best}</td></tr><tr><td>Breathing</td><td><b>${g.e.air} of ${g.e.airs}</b> on time</td></tr></table><p class="small">Tip: ${g.e.burst ? 'your effort hit the maximum. Slow right down when the group eases off, and save something for the surges.' : p.air < Math.min(p.rhythm, p.smooth) ? 'in the recovery, tap just as the ring reaches the edge of the circle.' : p.smooth < p.rhythm ? 'tap evenly, as if you were drumming. Let the lights on the feet set the beat.' : p.rhythm < 0.9 ? 'the signs tell you what is next. Change your rhythm as soon as the group does.' : 'that was superb running. Can you build an even longer flow?'}</p>` : ''}
    <div class="row" style="justify-content:center">${g.practice ? '<button class="go" id="trAgain">Practise again</button><button id="trOut">Back to settings</button>' : '<button class="go" id="trOut">Back to the shop</button>'}</div>`;
    el.style.pointerEvents = 'none';
    setTimeout(() => (el.style.pointerEvents = ''), 1000);
    el.hidden = false;
    beep([523, 659, 784, 1047]);
    $('trShout').textContent = 'High fives all round. See you next week!';
    el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    if (g.practice) $('trAgain').onclick = () => openTrack(true);
    $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
  };

  /* ---------- the long run: hold a steady rhythm and drink on time, with three clubmates ---------- */
  /* one light every LONG.beat seconds. rhythm runs from 0 to 1 and sets the speed, where v = 1 is the group's pace. */
  const makeLong = () => {
    const L = LONG,
      e = {
        t: 0,
        rhythm: 1,
        fuel: 1,
        judged: 0,
        beats: 0,
        hits: 0,
        offered: 0,
        sips: 0,
        sign: null,
        v: 1,
        word: '',
        at: -9,
        marks: 0,
        missed: 0,
        shown: -9,
        clear: -9,
      };
    /* the green light pauses from when a drink sign comes up until just after it goes, so there is only ever one button to press. Those lights do not count. */
    const rest = k => k * L.beat >= e.shown && (!!e.sign || k * L.beat < e.clear);
    e.resting = () => rest(Math.floor((e.t + L.early) / L.beat));
    /* the score: each press earns full marks close to the light and at least 60% near the edges. Drinks taken on time make up the rest. */
    /* master level only: some lights are red, and those have to be left alone. They are never the first few, and never two in a row. */
    const reds = new Set();
    if (L.red) for (let k = 4; k < 200; k += L.red[0] + Math.floor(Math.random() * L.red[1])) reds.add(k);
    e.red = k => reds.has(k);
    e.score = () =>
      (1 - L.drinks) * (e.beats ? e.marks / e.beats : 1) +
      L.drinks * (e.sips + e.missed ? e.sips / (e.sips + e.missed) : 1);
    const mark = (k, ok, word) => {
      e.judged = k;
      e.beats++;
      e.word = word;
      e.at = e.t;
      if (ok) e.hits++;
      e.rhythm = Math.min(1, Math.max(0, e.rhythm + (ok ? L.gain : -L.lose)));
      return ok;
    };
    /* a press between lights spoils the next light, so hammering the button does not work. Just too late only costs the light that was missed. */
    e.run = () => {
      const k = Math.floor((e.t + L.early) / L.beat),
        d = e.t - k * L.beat;
      if (rest(k) || (d > L.late && rest(k + 1))) return null;
      if (d <= L.late) {
        if (k <= e.judged) return null;
        if (e.red(k)) return mark(k, false, 'red');
        const far = d < 0 ? Math.max(0, -d - 0.12) / (L.early - 0.12) : Math.max(0, d - L.full) / (L.late - L.full);
        e.marks += 1 - 0.4 * far;
        return mark(k, true, 'ok');
      }
      if (d < L.beat / 2 || k + 1 <= e.judged || e.t < 1) {
        e.word = 'late';
        e.at = e.t;
        return null;
      }
      return mark(k + 1, false, 'early');
    };
    e.drink = () => {
      if (!e.sign) {
        e.word = 'nosign';
        e.at = e.t;
        return false;
      }
      e.took = e.sign.gel ? 'gel' : 'water';
      e.sign = null;
      e.clear = e.t + L.breath;
      e.sips++;
      e.fuel = Math.min(1, e.fuel + L.sip);
      e.word = 'sip';
      e.at = e.t;
      return true;
    };
    e.step = (dt, gap, near) => {
      e.t += dt;
      const k = Math.floor((e.t - L.late) / L.beat);
      if (k > e.judged) {
        if (rest(k)) e.judged = k;
        else if (e.red(k)) {
          e.marks++;
          mark(k, true, 'held');
        } else mark(k, false, 'miss');
      }
      e.fuel = Math.max(0, e.fuel - dt / L.dry);
      if (e.sign && e.t > e.sign.until) {
        e.sign = null;
        e.clear = e.t + L.breath;
        e.missed++;
        e.word = 'dry';
        e.at = e.t;
      }
      if (!near && !e.sign && e.t >= L.first + e.offered * L.every) {
        e.shown = e.t;
        e.sign = { gel: e.offered % 2 === 1, until: e.t + L.stay };
        e.offered++;
      }
      e.v = 0.55 + 0.45 * e.rhythm;
      if (e.rhythm > 0.9 && gap > 0.5) e.v = 1.14;
      if (!e.fuel) e.v *= 0.8;
      return e.v;
    };
    e.lit = () => e.t >= L.beat - 0.05 && e.t % L.beat < 0.45 && !e.resting() && !e.red(Math.floor(e.t / L.beat));
    /* a red light comes on well before the beat, so that it is a fair warning */
    e.stop = () => {
      const k = Math.floor((e.t + 1.1) / L.beat);
      return e.red(k) && k > e.judged && e.t < k * L.beat + L.late && !rest(k);
    };
    return e;
  };
  /* the distance covered at the middle of the runner's own easy pace, in km */
  const longKm = r => (LONG.mins * profileOf(r).lt * 0.83) / 1000;
  const MATES = [
    [CREW[0], 104, 349],
    [CREW[3], 50, 386],
    [CREW[5], -78, 351],
  ].map(([q, dx, y]) => ({ dx, y, look: q.look }));
  const longBrief = (g, r) => {
    const R = g.route,
      km = longKm(r),
      paid = r.owedLong;
    $('trH').textContent = `${g.practice ? 'Long run practice' : 'Long run'}: ${R.name}`;
    $('trWhere').textContent = R.name;
    $('trCv').setAttribute(
      'aria-label',
      `Your runner on a long run at ${R.name} with three clubmates in light blue vests`,
    );
    $('trShout').textContent = 'Your three clubmates are ready for an easy run.';
    $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
    $('trCard').hidden = false;
    $('trCard').innerHTML =
      `<h2>${LONG.mins} minutes with ${CLUB.name}</h2><p style="margin:6px 0 12px">A long, easy run builds endurance. You will cover about <b>${km.toFixed(1)} km</b> at ${esc(r.name)}’s easy pace of ${mmss((LONG.mins * 60) / km)} per km. It takes about a minute to play.</p>
    <div class="how"><p><b>Run (right button).</b> A green light flashes every ${LONG.beat} seconds. Press once each time it flashes to stay with the group.<span class="byKey"> You can use <kbd>→</kbd> or <kbd>J</kbd>.</span></p>
    <p style="margin-top:10px"><b>Drink (left button).</b> When the blue drink sign appears, press once before it goes. You will take some water or a running gel. The green light stops while the sign is up, so you only press one button at a time.<span class="byKey"> You can use <kbd>←</kbd> or <kbd>F</kbd>.</span></p>
    <p style="margin-top:10px"><b>Take it easy.</b> Pressing too often breaks your rhythm. Miss your drinks and your energy runs out. If you drop back, get back on the beat and you will catch up.</p></div>
    ${g.practice ? `<p style="margin-top:14px"><b>Choose a route to practise</b></p><div class="row" id="routes" style="margin-top:6px">${ROUTES.map(x => `<button data-id="${x.id}" aria-pressed="${x === R}">${x.name}</button>`).join('')}</div>` : ''}
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and your fitness and points stay the same. You will get a score for how well you match the green lights and drink signs.' : paid ? 'You have already paid for this run. Finish it to get the training boost. ' + SCORED() : `Finish the run to get the training boost. ${SCORED()} It costs ${TRAIN_COST} points. If you stop early, you can run it again without paying twice.`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${g.practice || paid ? 'Start the run' : `Start the run for ${TRAIN_COST} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
    $('trGo').onclick = () => runLong(g);
    warmUp('long');
    if (g.practice)
      $('routes').onclick = e => {
        const b = e.target.closest('button');
        if (!b) return;
        openTrack(
          true,
          'long',
          ROUTES.find(x => x.id === b.dataset.id),
        );
        $('routes').querySelector(`[data-id="${b.dataset.id}"]`).focus({ preventScroll: true });
      };
    const lk = { ...look(r), vest: CLUB.vest };
    animate(t => {
      const { c, w } = fit($('trCv')),
        X = Math.min(w * 0.36, 380);
      drawRoute(c, w, R, t * 150, t, 0.5 / R.marks.length + ((t % 60) / 60) * (1 - 1 / R.marks.length));
      longPack(c, w, X, 0, t * 7.2, lk, t * 7.4, 'run', null);
    });
  };
  const longPack = (c, w, X, ahead, ph, lk, legs, pose, sip) =>
    [
      ...MATES.map((q, i) => [
        q.y,
        () => {
          const x = X + q.dx + ahead;
          if (x > -60 && x < w + 60)
            drawRunner(c, x, q.y, 1.16, pose === 'rest' ? Math.PI * i : ph + i * 1.9, { ...q.look, sip }, pose);
        },
      ]),
      [367, () => drawRunner(c, X, 367, 1.3, legs, lk, pose)],
    ]
      .sort((a, b) => a[0] - b[0])
      .forEach(q => q[1]());
  const runLong = g => {
    const r = me();
    if (g !== session || g.over || g.tap) return;
    if (!payFor(g, r)) return go('shop');
    if (!calm) tapeStart('long');
    const R = g.route,
      L = LONG,
      km = longKm(r),
      e = (g.e = makeLong()),
      lk = { ...look(r), vest: CLUB.vest, track: {} };
    if (calm) {
      g.over = true;
      return longEnd(g, km, true);
    }
    let state = 'set',
      left = COUNT_SECS,
      done = 0,
      gap = 0,
      off = 0,
      legs = 0,
      was = 0,
      sipAt = -9,
      sipOf = null,
      mateSip = -9,
      mateOf = null,
      said = '',
      hush = 0,
      stop = 0,
      seen = -1,
      beat = 0,
      dryAt = false,
      signed = false;
    const feet = { L: $('lrDrink'), R: $('lrRun') };
    $('trCard').hidden = true;
    $('lrPad').hidden = $('trStop').hidden = false;
    $('lrPad').focus({ preventScroll: true });
    showPic();
    const say = (words, secs = 0) => {
      if (words !== said) $('trShout').textContent = said = words;
      hush = was + secs;
    };
    const count = countIn(words => say(words, words === 'Go!' ? 0.9 : 0));
    g.tap = foot => {
      feet[foot].classList.add('down');
      setTimeout(() => feet[foot].classList.remove('down'), 90);
      if (state !== 'run') return;
      if (foot === 'R') {
        if (e.run()) beep([200], 'sine', 0.06);
      } else if (e.drink()) {
        sipAt = e.t;
        sipOf = e.took;
        beep([520, 660], 'sine', 0.08);
        say(
          sipOf === 'gel' ? 'A running gel. Quick energy for tired legs!' : 'A good drink of water. Perfect timing.',
          2.4,
        );
      }
    };
    g.peek = () => ({
      state,
      done,
      gap,
      t: e.t,
      fuel: e.fuel,
      rhythm: e.rhythm,
      hits: e.hits,
      beats: e.beats,
      sips: e.sips,
      offered: e.offered,
      sign: !!e.sign,
      lit: e.lit(),
    });
    const WORDS = {
      ok: 'On the beat!',
      early: 'Too soon!',
      late: 'A bit late',
      miss: 'Missed one!',
      sip: 'Refreshed!',
      nosign: 'No sign yet',
      dry: 'Missed drink!',
      red: 'That was red!',
      held: 'Well held!',
    };
    animate(tm => {
      if (g.over) return false;
      const dt = Math.min(0.1, tm - was);
      was = tm;
      count(tm);
      let pose = 'run',
        v = 1;
      if (state === 'set') {
        left -= dt;
        pose = 'rest';
        v = 0;
        if (left <= 0) {
          state = 'run';
        }
      } else if (state === 'run') {
        v = e.step(dt, gap, done > 0.94);
        done += (dt * v) / L.secs;
        gap = Math.min(L.wait, Math.max(0, gap + (1 - v) * dt * 24));
        const k = Math.floor(e.t / L.beat);
        if (k > beat) {
          beat = k;
          if (!e.resting()) beep([e.red(k) ? 300 : 1040], 'sine', 0.05);
        }
        if (e.sign && !signed) {
          mateSip = e.t + 0.9;
          mateOf = e.sign.gel ? 'gel' : 'water';
          beep([784, 784], 'triangle', 0.1);
          say(e.sign.gel ? 'Drink sign! Press Drink to take a gel.' : 'Drink sign! Press Drink for some water.', 2.2);
        }
        signed = !!e.sign;
        if (!e.fuel && !dryAt) say('Out of energy! Your legs feel heavy. Take the next drink.', 3);
        dryAt = !e.fuel;
        if (e.t > 0.9 && e.t < 1.1) say('Off you go. Press Run on each green light.', 1.8);
        const m = Math.round(markAt(R, done) - 0.06);
        if (m > seen && R.marks[m] && tm > hush) {
          seen = m;
          say(R.marks[m][1], 4);
        } else if (tm > hush) {
          if (gap >= L.wait - 1) say('The group is waiting for you. Press on each green light.', 2.5);
          else if (gap > 14) say('You are dropping back. Find the beat again.', 2.5);
        }
        if (done >= 1) {
          done = 1;
          stop = tm;
          state = 'end';
          e.sign = null;
          say('That is the long run done. Great company, great legs!');
          beep([523, 659, 784]);
          $('lrPad').hidden = $('trStop').hidden = true;
        }
      } else {
        v = Math.exp(-(tm - stop) / 0.8);
        pose = tm - stop > 1.2 ? 'win' : 'run';
        gap *= Math.exp(-dt * 1.6);
        if (tm - stop > 3) {
          g.over = true;
          return (longEnd(g, km), false);
        }
      }
      if (state === 'run') keepPlaying('pop', e.t, L.beat, 4200, 0.6, popBar);
      else if (state === 'end') hushBand(0.7);
      off += dt * v * 190;
      legs += dt * (pose === 'run' ? 7.6 * (0.55 + 0.45 * v) : 0);
      const { c, w } = fit($('trCv')),
        X = Math.min(w * 0.36, 380),
        drinking = e.t - sipAt < 1.7,
        mates = state === 'run' && e.t > mateSip && e.t < mateSip + 1.7;
      lk.sip = drinking && state === 'run' ? sipOf : null;
      lk.mood = !e.fuel && state === 'run' ? 'weary' : null;
      drawRoute(c, w, R, off, tm, done);
      longPack(c, w, X, gap * PX, state === 'end' ? legs : tm * 7.6, lk, legs, pose, mates ? mateOf : null);
      const m = lk.track.mouth.map(z => z / ($('trCv').height / 420)),
        top = 178 + Math.sin(tm * 5) * 3 + Math.min(0, m[1] - 225);
      if (lk.mood) drawSweat(c, m[0], m[1], tm);
      poly(
        c,
        [
          [X - 9, top - 12],
          [X + 9, top - 12],
          [X, top],
        ],
        '#eaff3d',
      );
      c.lineWidth = 2;
      c.strokeStyle = '#24102f';
      c.stroke();
      box(c, w - 142, 12, 130, 62, '#150a1be0', 12);
      c.fillStyle = '#eaff3d';
      c.textAlign = 'center';
      c.font = '800 38px "Barlow Condensed","Arial Narrow",sans-serif';
      c.fillText(mmss((e.t / L.secs) * L.mins * 60), w - 77, 46);
      c.fillStyle = '#fff';
      c.font = '700 14px "Atkinson Hyperlegible",sans-serif';
      c.fillText(`${(done * km).toFixed(1)} of ${km.toFixed(1)} km`, w - 77, 64);
      if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
      if (e.sign) drawDrinkSign(c, Math.min(w - 62, X + 250), 140, (e.sign.until - e.t) / L.stay, e.sign.gel, tm);
      const lit = state === 'run' && e.lit(),
        fresh = e.t - e.at < 1.1 && e.word,
        bad = fresh && !['ok', 'sip', 'held'].includes(e.word),
        halt = state === 'run' && e.stop();
      $('lrLamp').classList.toggle('on', lit);
      $('lrLamp').classList.toggle('red', halt);
      feet.R.classList.toggle('lit', lit);
      feet.L.classList.toggle('lit', !!e.sign);
      feet.L.classList.toggle('due', !!e.sign);
      $('lrWord').textContent =
        state !== 'run' ? 'Get ready' : fresh ? WORDS[e.word] : e.sign ? 'Drink now!' : 'Run on green';
      if (halt) $('lrWord').textContent = 'Red! Do not press';
      $('lrWord').classList.toggle('warn', !!bad || halt);
      $('lrRate').textContent =
        state !== 'run'
          ? 'One press for each flash'
          : `Score ${pct(e.score())}. ${gap < 2 ? 'With the group' : `${Math.round(gap)}m behind`}`;
      $('lrDist').style.width = done * 100 + '%';
      $('lrDistN').textContent = `${(done * km).toFixed(1)} of ${km.toFixed(1)} km`;
      $('lrFuel').style.width = e.fuel * 100 + '%';
      $('lrFuel').className = e.fuel < 0.3 ? 'low' : '';
      $('lrFuelN').textContent = Math.round(e.fuel * 100) + '%';
    });
  };
  const longEnd = (g, km, still) => {
    hushBand();
    const r = S.runners[g.id];
    if (!r) return;
    const e = g.e,
      was = profileOf(r).endurance,
      before = fitness(r),
      share = e.beats ? e.hits / e.beats : 0,
      all = e.sips === e.offered,
      q = still ? null : e.score(),
      got = earned(g, r, q);
    const next = nextRoute(r),
      el = $('trEnd'),
      now = profileOf(r).endurance;
    $('trCard').hidden = $('lrPad').hidden = $('trStop').hidden = true;
    el.innerHTML = `${scoreLine(q)}<h2>${still || q < 0.5 ? 'Long run done!' : q >= 0.95 ? 'A perfectly paced long run!' : q >= 0.8 ? 'A strong, steady long run!' : 'Long run done, and you kept at it!'}</h2><p>${g.route.name}, ${km.toFixed(1)} km with ${CLUB.name}.</p>
    ${still ? '' : `<table><tr><th>Your run</th><th>Result</th></tr><tr><td>Green lights on the beat</td><td class="t">${e.hits} of ${e.beats}</td></tr><tr><td>Drinks and gels taken</td><td class="t">${e.sips} of ${e.offered}</td></tr></table>`}
    ${g.practice ? '<p><b>That was practice, so nothing has changed.</b> To get the training boost, start the long run from the shop.</p>' + boostLine(g, r, q, got) : `${boostLine(g, r, q, got)}<p>Endurance score: ${was} before, <b>${now} now</b>. ${fasterLine(r, before)}</p>${r.train.long < topOf(r.train) ? `<p>Next long run: ${next.name}.</p>` : ''}`}
    ${!still && !all ? '<p class="small">Tip: look for the blue sign. Every drink you take keeps your energy up.</p>' : !still && share < 0.8 ? '<p class="small">Tip: press once on each green light, then wait for the next. Slow and steady is the whole idea.</p>' : ''}
    <div class="row" style="justify-content:center">${g.practice ? '<button class="go" id="trAgain">Try the next route</button><button id="trOut">Back to settings</button>' : '<button class="go" id="trOut">Back to the shop</button>'}</div>`;
    el.style.pointerEvents = 'none';
    setTimeout(() => (el.style.pointerEvents = ''), 1000);
    el.hidden = false;
    beep([523, 659, 784, 1047]);
    $('trShout').textContent = 'Time for a stretch and a snack with the group.';
    el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    if (g.practice)
      $('trAgain').onclick = () => openTrack(true, 'long', ROUTES[(ROUTES.indexOf(g.route) + 1) % ROUTES.length]);
    $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
  };

  /* ---------- the lactate threshold session ----------
   The player keeps an effort marker in the green zone. Push and Ease off move it, tired legs let it sink, and hills change how hard the same pace feels. Too long above the zone fills the legs with lactate. */
  const makeThresh = () => {
    const T = THRESH,
      [lo, hi] = T.zone,
      e = { push: T.start, x: T.start, lac: 0, stuck: 0, marks: 0, time: 0, reps: [], hill: 0 };
    const near = () => Math.max(0, 1 - Math.max(0, lo - e.x, e.x - hi) / T.soft);
    /* the hill at this moment: it builds up and dies away over a second */
    e.slope = (rep, t) =>
      T.hills[rep].reduce((s, [a, b, by]) => s + by * Math.max(0, Math.min(1, t - a, b + 1 - t)), 0);
    e.press = way => {
      if (e.stuck > 0) return false;
      e.push = Math.min(100, Math.max(0, e.push + way * T.press));
      return true;
    };
    e.begin = () => {
      e.push = e.x = T.start;
      e.hill = 0;
      e.stuck = 0;
      e.reps.push([0, 0]);
    };
    e.step = (dt, rep, t) => {
      e.push = Math.max(0, e.push - T.tire * dt);
      if (e.stuck > 0) {
        e.stuck -= dt;
        e.push = 22;
      }
      e.hill = e.slope(rep, t);
      const to = Math.min(100, Math.max(0, e.push + e.hill));
      e.x += (to - e.x) * Math.min(1, dt * 6);
      e.lac = Math.max(0, e.lac + dt * (e.x > hi ? 0.08 + (e.x - hi) / 90 : e.x < lo ? -0.12 : -0.03));
      if (e.lac >= 1) {
        e.lac = 0.55;
        e.stuck = 1.8;
        e.burnt = true;
      }
      if (t > 2.2) {
        const q = e.stuck > 0 ? 0 : near(),
          me = e.reps[rep];
        e.time += dt;
        e.marks += dt * q;
        me[0] += dt * q;
        me[1] += dt;
      }
    };
    e.rest = dt => {
      e.x += (24 - e.x) * Math.min(1, dt * 2);
      e.push = e.x;
      e.hill *= Math.exp(-dt * 3);
      e.lac = Math.max(0, e.lac - dt * 0.14);
      e.stuck = 0;
    };
    e.where = () => (e.stuck > 0 ? 'stuck' : e.x < lo ? 'low' : e.x > hi ? 'high' : 'in');
    e.score = () => (e.time ? e.marks / e.time : 1);
    return e;
  };
  /* the distance of one rep at the runner's own threshold pace, in km */
  const threshKm = r => (THRESH.mins * profileOf(r).lt) / 1000;
  const threshBrief = (g, r) => {
    const T = THRESH,
      km = threshKm(r),
      paid = r.owedLt;
    $('trCv').setAttribute(
      'aria-label',
      'Your runner on the hills of Oxleas Wood with three clubmates in light blue vests',
    );
    $('trH').textContent = g.practice ? 'Threshold run practice' : 'Lactate threshold run';
    $('trWhere').textContent = HILLS.name;
    $('trShout').textContent = 'Your three clubmates are warmed up and ready for the hills.';
    $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
    $('trCard').hidden = false;
    $('trCard').innerHTML =
      `<h2>${T.reps} x ${T.mins} minutes with ${CLUB.name}</h2><p style="margin:6px 0 12px">Your threshold is the fastest pace your body can hold while still clearing lactate from your legs. It should feel comfortably hard. For ${esc(r.name)} that is <b>${paces(r).lt} per km</b>, or about ${km.toFixed(1)} km in each rep. It takes about a minute to play.</p>
    <div class="how"><p><b>Stay in the green.</b> Keep the white marker in the green zone in the middle of the scale.</p>
    <p style="margin-top:10px"><b>Push (right button)</b> when it feels too easy. <b>Ease off (left button)</b> when it feels too hard. Each press moves the marker a little.<span class="byKey"> You can use <kbd>→</kbd> or <kbd>J</kbd> to push, and <kbd>←</kbd> or <kbd>F</kbd> to ease off.</span></p>
    <p style="margin-top:10px"><b>Watch for hills.</b> Uphill feels harder, so ease off. Downhill feels easier, so push. A sign warns you before each one.</p>
    <p style="margin-top:10px"><b>Mind the lactate.</b> It builds up when you run too hard. If it fills up, your legs give way for a moment.</p></div>
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and your fitness and points stay the same. You will get a score for how well you stay in the green zone.' : paid ? 'You have already paid for this session. Finish all three reps to get the training boost. ' + SCORED() : `Finish all three reps to get the training boost. ${SCORED()} It costs ${TRAIN_COST} points. If you stop early, you can run it again without paying twice.`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${g.practice || paid ? 'Start the session' : `Start the session for ${TRAIN_COST} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
    $('trGo').onclick = () => runThresh(g);
    warmUp('lt');
    const lk = { ...look(r), vest: CLUB.vest };
    animate(t => {
      const { c, w } = fit($('trCv')),
        X = Math.min(w * 0.36, 380),
        n = HILLS.marks.length;
      drawRoute(c, w, HILLS, t * 170, t, 0.5 / n + ((t % 50) / 50) * (1 - 1 / n));
      longPack(c, w, X, 0, t * 8.4, lk, t * 8.6, 'run', null);
    });
  };
  const runThresh = g => {
    const r = me(),
      T = THRESH;
    if (g !== session || g.over || g.tap) return;
    if (!payFor(g, r)) return go('shop');
    if (!calm) tapeStart('lt');
    const e = (g.e = makeThresh()),
      km = threshKm(r),
      lk = { ...look(r), vest: CLUB.vest, track: {} },
      feet = { L: $('ltEase'), R: $('ltPush') },
      all = T.reps * T.secs + (T.reps - 1) * T.rest;
    if (calm) {
      g.over = true;
      return threshEnd(g, km, true);
    }
    const early = COUNT_SECS - T.set;
    let state = 'set',
      rep = 0,
      t = -early,
      clock = -early,
      gone = 0,
      gap = 0,
      off = 0,
      legs = 0,
      was = 0,
      tilt = 0,
      said = '',
      hush = 0,
      stop = 0,
      seen = -1,
      warned = -1,
      last = '';
    $('trCard').hidden = true;
    $('ltPad').hidden = $('trStop').hidden = false;
    $('ltPad').focus({ preventScroll: true });
    showPic();
    const say = (words, secs = 0) => {
      if (words !== said) $('trShout').textContent = said = words;
      hush = clock + secs;
    };
    const count = countIn(words => say(words, words === 'Go!' ? 0.9 : 0));
    g.tap = foot => {
      feet[foot].classList.add('down');
      setTimeout(() => feet[foot].classList.remove('down'), 90);
      if (state === 'run' && e.press(foot === 'R' ? 1 : -1)) beep([foot === 'R' ? 260 : 180], 'sine', 0.05);
    };
    g.peek = () => ({ state, rep, t, x: e.x, push: e.push, hill: e.hill, lac: e.lac, where: e.where(), gap, clock });
    const WORDS = {
      in: 'Right on threshold!',
      low: 'Too easy. Push!',
      high: 'Too hard. Ease off!',
      stuck: 'Heavy legs!',
    };
    animate(tm => {
      if (g.over) return false;
      const dt = Math.min(0.1, tm - was);
      was = tm;
      t += dt;
      clock += dt;
      count(tm);
      let pose = 'run',
        v = 1,
        sign = null;
      if (state === 'set') {
        pose = 'rest';
        v = 0;
        if (t >= T.set) {
          state = 'run';
          t -= T.set;
          e.begin();
        }
      } else if (state === 'run') {
        e.step(dt, rep, t);
        gone += dt;
        v = 1 + (e.x - e.hill - 50) * 0.004;
        const at = e.where();
        gap =
          at === 'in'
            ? gap * Math.exp(-dt * 0.9)
            : Math.min(
                30,
                Math.max(-9, gap + dt * (at === 'high' ? -2.4 : 3 + (T.zone[0] - Math.min(T.zone[0], e.x)) * 0.22)),
              );
        T.hills[rep].forEach((h, i) => {
          if (t > h[0] - 1.5 && t < h[0] + 0.8) {
            sign = h[2] > 0;
            if (warned !== rep * 9 + i) {
              warned = rep * 9 + i;
              beep([587, 587], 'triangle', 0.1);
              say(
                sign ? 'Uphill ahead! Ease off to stay in the green.' : 'Downhill ahead! Push on to stay in the green.',
                2.6,
              );
            }
          }
        });
        if (!rep && t > 0.9 && t < 1.1) say('Push until you reach the green zone.', 2);
        if (e.burnt) {
          e.burnt = false;
          beep([300, 240, 190], 'triangle', 0.16);
          say('Too much lactate! Your legs need a moment.', 2.2);
        }
        const m = Math.round(markAt(HILLS, gone / all) - 0.06);
        if (m > seen && HILLS.marks[m] && clock > hush) {
          seen = m;
          say(HILLS.marks[m][1], 3.4);
        } else if (clock > hush && gap > 14) say('The group is getting away. Push back into the green.', 2.4);
        if (t >= T.secs) {
          t -= T.secs;
          e.reps[rep][2] = 1;
          if (++rep === T.reps) {
            state = 'end';
            stop = clock;
            say('That is the session. Strong, steady running!');
            beep([523, 659, 784]);
            $('ltPad').hidden = $('trStop').hidden = true;
          } else {
            state = 'rest';
            beep([784, 988]);
            say(
              `Rep ${rep} done: ${pct(e.reps[rep - 1][0] / e.reps[rep - 1][1])}. Jog easily and let the lactate clear.`,
              3,
            );
          }
        }
      } else if (state === 'rest') {
        e.rest(dt);
        gone += dt;
        v = 0.6;
        gap *= Math.exp(-dt * 1.5);
        if (t >= T.rest) {
          state = 'run';
          t -= T.rest;
          e.begin();
          say(`Rep ${rep + 1} of ${T.reps}. Push back up to the green!`, 2.2);
          beep([660, 880]);
        }
      } else {
        e.rest(dt);
        v = Math.exp(-(clock - stop) / 0.8);
        pose = clock - stop > 1.1 ? 'win' : 'run';
        gap *= Math.exp(-dt * 1.6);
        if (clock - stop > 2.6) {
          g.over = true;
          return (threshEnd(g, km), false);
        }
      }
      if (state === 'end') hushBand(0.6);
      else if (clock >= 0) keepPlaying('drive', clock, T.bar, 8000, 0.5, driveBar);
      off += dt * v * 235;
      legs += dt * (pose === 'run' ? 9 * (0.5 + 0.5 * v) : 0);
      tilt += ((e.hill / 23) * 0.075 - tilt) * Math.min(1, dt * 5);
      lk.mood = e.stuck > 0 || e.lac > 0.8 ? 'weary' : null;
      const { c, w } = fit($('trCv')),
        X = Math.min(w * 0.36, 380);
      c.fillStyle = HILLS.sky[0];
      c.fillRect(0, 0, w, 210);
      c.fillStyle = HILLS.verge;
      c.fillRect(0, 210, w, 210);
      c.save();
      c.transform(1, -tilt, 0, 1, 0, tilt * X);
      drawRoute(c, w, HILLS, off, tm, gone / all);
      longPack(c, w, X, gap * PX, state === 'end' ? legs : tm * 9, lk, legs, pose, null);
      c.restore();
      const m = lk.track.mouth.map(z => z / ($('trCv').height / 420)),
        top = 178 + Math.sin(tm * 5) * 3 + Math.min(0, m[1] - 225);
      if (lk.mood) drawSweat(c, m[0], m[1], tm);
      poly(
        c,
        [
          [X - 9, top - 12],
          [X + 9, top - 12],
          [X, top],
        ],
        '#eaff3d',
      );
      c.lineWidth = 2;
      c.strokeStyle = '#24102f';
      c.stroke();
      const on = state === 'run',
        part = on ? t / T.secs : state === 'set' ? 0 : 1;
      box(c, w - 142, 12, 130, 62, '#150a1be0', 12);
      c.fillStyle = '#eaff3d';
      c.textAlign = 'center';
      c.font = '800 38px "Barlow Condensed","Arial Narrow",sans-serif';
      c.fillText(mmss(part * T.mins * 60), w - 77, 46);
      c.fillStyle = '#fff';
      c.font = '700 14px "Atkinson Hyperlegible",sans-serif';
      c.fillText(state === 'rest' ? 'recovery jog' : `rep ${Math.min(rep + 1, T.reps)} of ${T.reps}`, w - 77, 64);
      if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
      if (sign !== null) drawHillSign(c, Math.min(w - 66, X + 250), 132, sign, tm);
      const at = on ? e.where() : '';
      $('ltNeedle').style.left = Math.min(98, Math.max(2, e.x)) + '%';
      feet.R.classList.toggle('lit', at === 'low');
      feet.L.classList.toggle('lit', at === 'high');
      const word = on ? WORDS[at] : state === 'rest' ? 'Recover' : 'Get ready';
      if (word !== last) {
        $('ltWord').textContent = last = word;
        $('ltWord').classList.toggle('warn', at === 'high' || at === 'stuck');
      }
      $('ltRate').textContent = e.time
        ? `Score ${pct(e.score())}. ${gap > 2 ? `${Math.round(gap)}m behind` : gap < -2 ? `${Math.round(-gap)}m ahead` : 'With the group'}`
        : 'Keep the marker in the green';
      $('ltDist').style.width = part * 100 + '%';
      $('ltDistN').textContent = `${(part * km).toFixed(1)} of ${km.toFixed(1)} km`;
      $('ltLac').style.width = Math.min(1, e.lac) * 100 + '%';
      $('ltLac').className = e.lac > 0.65 ? 'high' : '';
      $('ltLacN').textContent = Math.round(Math.min(1, e.lac) * 100) + '%';
    });
  };
  const threshEnd = (g, km, still) => {
    hushBand();
    const r = S.runners[g.id];
    if (!r) return;
    const e = g.e,
      was = paces(r).lt,
      before = fitness(r),
      q = still ? null : e.score(),
      got = earned(g, r, q),
      el = $('trEnd');
    $('trCard').hidden = $('ltPad').hidden = $('trStop').hidden = true;
    el.innerHTML = `${scoreLine(q)}<h2>${still || q < 0.5 ? 'Threshold session done!' : q >= 0.95 ? 'Perfect threshold running!' : q >= 0.8 ? 'Strong, controlled running!' : 'Session done, and you kept at it!'}</h2><p>${THRESH.reps} x ${THRESH.mins} minutes at ${HILLS.name} with ${CLUB.name}, about ${(km * THRESH.reps).toFixed(1)} km of hard running.</p>
    ${still ? '' : `<table><tr><th>Rep</th><th>Score</th></tr>${e.reps.map((x, i) => `<tr><td>Rep ${i + 1}</td><td class="t">${pct(x[0] / x[1])}</td></tr>`).join('')}</table>`}
    ${g.practice ? '<p><b>That was practice, so nothing has changed.</b> To get the training boost, start the threshold run from the shop.</p>' + boostLine(g, r, q, got) : `${boostLine(g, r, q, got)}<p>Threshold pace: ${was} per km before, <b>${paces(r).lt} now</b>. ${fasterLine(r, before)}</p>`}
    ${!still && q < 0.8 ? '<p class="small">Tip: get ready when you see a hill sign. Uphill, ease off. Downhill, push. Then do the opposite when the hill ends.</p>' : ''}
    <div class="row" style="justify-content:center">${g.practice ? '<button class="go" id="trAgain">Practise again</button><button id="trOut">Back to settings</button>' : '<button class="go" id="trOut">Back to the shop</button>'}</div>`;
    el.style.pointerEvents = 'none';
    setTimeout(() => (el.style.pointerEvents = ''), 1000);
    el.hidden = false;
    beep([523, 659, 784, 1047]);
    $('trShout').textContent = 'High fives all round. Time for a warm-down jog.';
    el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    if (g.practice) $('trAgain').onclick = () => openTrack(true, 'lt');
    $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
  };
  /* ---------- the altitude camp in Kenya ----------
   The same controls as the threshold session, but one run with six marathon runners, and it can be lost. The runner slows down without a push. Too fast for too long in the thin air and the runner is ill. Too slow and the leaders get away. Miss a drink and the runner has to stop. */
  const campOpen = r => r.races.some(x => x.t < GOAL),
    ltWords = w =>
      ['ltLow', 'ltMid', 'ltHigh', 'ltLacL'].forEach((k, i) => {
        $(k).textContent = w[i];
      });
  const HEROES = LEADERS.map((q, i) => ({
    ...q,
    look: {
      vest: q.vest,
      shorts: SHORTS[0],
      tier: 5,
      shoe: SHOE_COLOURS[(i * 5) % 12][0],
      design: DESIGNS[i],
      fit: 1,
      g: 'm',
      style: i % 2 ? 'fade' : 'short',
      hair: '#151015',
      skin: '#5c3a28',
      skinD: '#452a1c',
      h: i ? 'mid' : 'tall',
      shape: 'slim',
      age: 'adult',
      beard: 'none',
      hips: 'slim',
      bust: 'small',
      ...(q.more === 'jake' ? { ...JAKE_LOOK, shorts: PACER_LOOKS.starbarraclough.shorts } : {}),
    },
  }));
  const heroPack = (c, w, X, ahead, ph, me, sip) =>
    [
      ...HEROES.map((q, i) => [
        q.y,
        () => {
          const x = X + Math.min(1, w / 700) * q.dx * PX + ahead * PX;
          if (x < -60 || x > w + 60) return;
          drawRunner(c, x, q.y, 1.24, ph + i * 1.7, sip ? { ...q.look, sip } : q.look);
          c.font = '800 15px "Barlow Condensed","Arial Narrow",sans-serif';
          const k = c.measureText(q.tag).width + 14,
            y = 184 - (i % 2) * 24;
          box(c, x - k / 2, y, k, 20, '#150a1be0', 6);
          c.fillStyle = '#fff';
          c.textAlign = 'center';
          c.fillText(q.tag, x, y + 15);
        },
      ]),
      [367, me],
    ]
      .sort((a, b) => a[0] - b[0])
      .forEach(q => q[1]());
  let campArt = '';
  const campPic = () => {
    if (!campArt) {
      const v = document.createElement('canvas');
      v.width = 840;
      v.height = 420;
      const c = v.getContext('2d');
      c.lineCap = c.lineJoin = 'round';
      drawRoute(c, 840, KENYA, 300, 1, 4.42 / KENYA.marks.length);
      heroPack(c, 840, 190, 0, 0.8, () => {});
      campArt = v.toDataURL('image/jpeg', 0.85);
    }
    return `<img src="${campArt}" alt="" style="height:auto;max-width:440px;margin:0 auto;border-radius:10px">`;
  };
  /* ---------- what each challenge needs ----------
   goals: [what to do, how it is going, share done from 0 to 1]. The same rule is on the picture and in the list under the description. */
  const fastGoal = r => {
    const b = best(r.races),
      ok = campOpen(r);
    return [
      `Break ${minutes(GOAL / 60)} in a 5k parkrun`,
      !b
        ? 'You have not raced yet'
        : ok
          ? `Done. Your best is ${mmss(b.t)}`
          : `Your best is ${mmss(b.t)}. Find ${secs(Math.floor(b.t - GOAL) + 1)} more`,
      ok ? 1 : b ? Math.max(0.03, Math.min(0.97, (START_TIME - b.t) / (START_TIME - GOAL))) : 0,
    ];
  };
  const blockGoals = (r, top = TRAIN_MAX) =>
    TRAINING.map(t => {
      const n = Math.min(top, r.train[t.id]);
      return [
        `${top} blocks of ${t.name.replace('Long', 'long').replace('Lactate', 'lactate')}`,
        n >= top ? 'Done' : `${blk(n)} of ${top} blocks done`,
        n / top,
      ];
    });
  const LOCK =
      '<svg viewBox="0 0 24 26" aria-hidden="true"><path d="M6 12V8a6 6 0 0 1 12 0v4" fill="none" stroke="currentColor" stroke-width="3"/><rect x="3" y="11" width="18" height="13" rx="3" fill="currentColor"/></svg>',
    TICK =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="4"/></svg>';
  /* state: what stands between this runner and the start line */
  const chState = (r, q) =>
    q.did ? 'done' : !q.open ? 'locked' : q.paid ? 'paid' : r.pts < q.cost ? 'short' : 'ready';
  const chPic = (r, q, pic) => {
    const k = chState(r, q),
      [head, line] = {
        locked: [`${LOCK} Locked`, q.rule],
        short: [`${TICK} Unlocked`, `You need ${q.cost - r.pts} more points`],
        ready: [`${TICK} Unlocked`, `Ready to start for ${q.cost} points`],
        paid: [`${TICK} Unlocked`, 'Already paid for. Try again'],
        done: q.pass || [`${TICK} Done`, 'Run it again for free'],
      }[k];
    return `<span class="chPic ${k}">${pic}${q.flat ? '' : saleTag(r, q.id)}<span class="chTag"><b>${head}</b><span>${line}</span></span></span>`;
  };
  /* what a challenge is worth to this runner: the seconds it takes off their 5k, whether or not they have done it yet */
  const chGain = (r, k) => {
    const [a, b] = chPair(r, k);
    return a.T - b.T;
  };
  /* what they already have from it, which for the beach run depends on the shells */
  const chHas = (r, k) => fitness(r, { ...r.train, [k]: 0 }) - fitness(r);
  const BUILDS = [
      ['vo2', 'VO2 max'],
      ['lt', 'Threshold pace'],
      ['base', 'Aerobic base and endurance'],
    ],
    buildsList = k => {
      const l = BUILDS.filter(b => BUILD.of[k][b[0]] >= 0.2)
        .sort((a, b) => BUILD.of[k][b[0]] - BUILD.of[k][a[0]])
        .map(b => (b[0] === 'base' ? 'endurance' : b[0] === 'lt' ? 'threshold pace' : b[1]));
      return l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0];
    };
  const pips = (n, of) =>
    `<span class="dots" aria-hidden="true">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  /* what else there is to win, the most exciting first */
  const chPrizes = {
    steam: () => ['The brass engine whistle', 'An engine driver’s outfit', 'A party at the station'],
    tube: () => ['The golden train ticket', 'A rush hour outfit with a head camera', 'A party on the train'],
    horse: () => [
      me() && !me().train.horse ? `A jackpot of ${horsePot(me())} points` : 'A points jackpot',
      'The golden horseshoe',
      'A racing outfit with horse ears and a mane',
      'A “Feed the Beasts” feast',
    ],
    beach: () => ['Four seashells to collect', 'Free runs for ever, to beat your best'],
    ultra: () => [
      'The Ran to Japan 100 km medal',
      'A samurai outfit with two swords',
      'A “Scran to Japan” feast with Jake',
    ],
    cross: () => ['A European medal', 'The champion’s tracksuit', 'A medal ceremony with the national anthem'],
    camp: () => ['An outfit in the colours of Kenya', 'An altitude camp badge', 'A party with the marathon stars'],
    two: () => ['A trophy badge', 'A pacemaker’s outfit', 'An award ceremony and a party'],
    mile: () => [`Up to ${MILE.points} points`, 'An outfit and a badge', 'A party at the track'],
    oly: () => [
      `${OLY.medals[2]} points for gold, ${OLY.medals[1]} for silver or ${OLY.medals[0]} for bronze`,
      'An Olympic medal and outfit',
      'A medal ceremony with the national anthem',
    ],
  };
  /* the runner's fitness without this challenge and with it. Once some beach shells are won, it is from now to all four. */
  /* every finish time that goes with a saving is worked out here, so that they always agree: a flat course in good weather, wearing the runner's own shoes and kit, like the 5k in the race estimates.
   gain: the seconds saved. done: whether the runner already has them. Gives [seconds in words, time before, time after]. */
  const flatTime = r => Math.round(fitness(r) - kitSaves(r)),
    gainTimes = (r, gain, done) => {
      const n = Math.max(1, Math.round(gain)),
        now = flatTime(r);
      return [secsWord(n), mmss(done ? now + n : now), mmss(done ? now : now - n)];
    };
  const FLAT =
    'On a flat course in good weather, in your shoes and kit. Food, a pacer and good rhythm make you faster still.';
  const chPair = (r, k) => {
    const as = v =>
        profileOf(k === 'beach' ? { ...r, beachTop: v ? 1e6 : 0 } : { ...r, train: { ...r.train, [k]: v } }),
      n = shellsOf(r),
      part = k === 'beach' && n && n < BEACH.shells.length;
    return [part ? profileOf(r) : as(0), as(1)];
  };
  const chWhen = {
    steam: 'Beat the train and you get',
    tube: 'Catch the train and you get',
    horse: 'Beat all three horses and you get',
    cross: 'Finish in the top three and you get',
    oly: 'Win any medal and you get',
    two: 'Break two hours and you get',
    beach: 'Collect all four shells and you get',
  };
  /* the panel that sells a challenge: in the shop, and at the top of the page before the start */
  const chBuilds = (r, k, practice) => {
    const q = BUILD.of[k],
      n = shellsOf(r),
      did = k === 'beach' ? n === BEACH.shells.length : !!r.train[k],
      [a, b] = chPair(r, k),
      [secs, t1, t2] = gainTimes(r, a.T - b.T, did);
    const rows = [
      ['VO2 max', a.vo2.toFixed(1), b.vo2.toFixed(1), 'More oxygen for your legs'],
      ['Threshold pace per km', perKm(a.lt), perKm(b.lt), 'Hold a fast pace for longer'],
      ['Endurance score', a.endurance, b.endurance, 'Stay strong to the finish'],
    ].filter(x => x[1] !== x[2]);
    return `${saleBar(r, k)}<div class="builds"><h3>${did ? 'What this challenge is worth to you' : practice ? 'What you can win in the real challenge' : chWhen[k] || 'Finish it and you get'}</h3><p class="bigWin"><b>${secs} faster</b><span>over 5k, for good: ${t1} <i aria-hidden="true">→</i><span class="sr">to</span> <b>${t2}</b></span></p><p class="small" style="margin:4px 0 10px">${FLAT}</p><ul class="ups">${rows.map(([name, x, y, why]) => `<li><span><b>${name}</b><small>${why}</small></span><span class="up">${x} <i aria-hidden="true">→</i><span class="sr">to</span> <b>${y}</b></span></li>`).join('')}</ul>
  <ul class="wins">${chPrizes[k]()
    .map(x => `<li>${TICK}<span>${x}</span></li>`)
    .join(
      '',
    )}</ul><p>${q.why}</p><p class="hard"><span>How hard it is</span>${pips(q.hard, 5)}<span class="sr">${q.hard} out of 5</span></p></div>`;
  };
  /* the same in a few words, for the suggestion on the Run page */
  const chChips = (r, k) => {
    const [a, b] = chPair(r, k),
      big = k.endsWith('2') && MASTER_CH[k.slice(0, -1)];
    return `<ul class="chips" aria-label="What you can win"><li>${secsWord(a.T - b.T)} faster over 5k</li>${b.vo2 - a.vo2 >= 0.1 ? `<li>VO2 max +${(b.vo2 - a.vo2).toFixed(1)}</li>` : ''}${b.endurance > a.endurance ? `<li>Endurance +${b.endurance - a.endurance}</li>` : ''}<li>${big ? big.trophy : chPrizes[k]()[0]}</li></ul>`;
  };
  /* before and after, for the page at the end of a challenge. p is the profile from before it */
  const chTable = (p, r) => {
    const now = profileOf(r),
      [, t1, t2] = gainTimes(r, p.T - now.T, true);
    return `<table><tr><th>Your fitness</th><th>Before</th><th>Now</th></tr>${[
      ['5k time on a flat course', t1, t2],
      ['VO2 max', p.vo2.toFixed(1), now.vo2.toFixed(1)],
      ['Threshold pace per km', perKm(p.lt), perKm(now.lt)],
      ['Endurance score', p.endurance, now.endurance],
    ]
      .map(
        ([n, a, b]) => `<tr><td>${n}</td><td class="t">${a}</td><td class="t">${a === b ? b : `<b>${b}</b>`}</td></tr>`,
      )
      .join('')}</table>`;
  };
  const chNeeds = (r, q) => {
    const k = chState(r, q);
    if (k === 'done') return '';
    const row = ([what, how, share], i) =>
      `<li class="${share >= 1 ? 'ok' : ''}"><i>${share >= 1 ? TICK : i + 1}</i><span><b>${what}</b><small>${how}</small>${share < 1 ? `<span class="meter"><i style="width:${share * 100}%"></i></span>` : ''}</span></li>`;
    return `<div class="needs"><h3>${k === 'locked' ? 'What you need to unlock it' : 'Unlocked! What you need to start'}</h3><ul>${[...q.goals, [`${q.cost} points to enter${!q.flat && offOf(r, q.id) ? `, ${offOf(r, q.id)}% off${oneDay() ? ' today' : ''}` : ''}`, q.paid ? 'Already paid' : r.pts >= q.cost ? `You have ${r.pts}` : `You have ${r.pts}. Earn ${q.cost - r.pts} more by answering questions`, q.paid ? 1 : Math.min(1, r.pts / q.cost)]].map(row).join('')}</ul></div>`;
  };
  const campShelf = r => {
    const open = campOpen(r),
      did = r.train.camp,
      paid = r.owedCamp,
      q = {
        id: 'camp',
        open,
        did,
        paid,
        cost: CAMP.cost,
        rule: `Break ${minutes(GOAL / 60)} in a 5k to unlock`,
        goals: [fastGoal(r)],
      };
    return `<div class="shelf"><h2>Altitude camp in Kenya</h2><p class="small">A trip to Iten, 2,400 metres above sea level. The air is thin there, so your body learns to carry more oxygen. You run with the last three men to hold the marathon world record, and the runners who were second at the 2025 and 2026 London Marathons.</p>${chBuilds(r, 'camp')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="camp" data-id="kenya" ${open && (did || paid || r.pts >= CAMP.cost) ? '' : 'disabled'}>${chPic(r, q, campPic())}${did ? 'Run it again for fun' : 'Train with the marathon stars'}<small>Stay with them to the finish. Go too fast and you will be ill. Go too slowly and you will be dropped. Miss a drink and you will have to stop.</small><small class="good"><b>${did ? 'Done! Your boost is for good' : `Finish it to boost your fitness for good, and win a badge, a Kenya outfit and a party`}</b></small><small class="${paid && !did ? 'junk' : ''}">${!open ? '' : did ? 'Free' : paid ? '<b>Already paid for. Try again</b>' : CAMP.cost + ' points'}</small></button></div></div>`;
  };
  /* practice is open to everybody and changes nothing. fun: a free run that earns nothing, for practice or once the camp is done. */
  const openCamp = practice => {
    const r = me();
    if (!r || (!practice && (!campOpen(r) || (!r.train.camp && !r.owedCamp && r.pts < CAMP.cost)))) return;
    const g = { practice, kind: 'camp', id: r.id, fun: practice || !!r.train.camp };
    go('home');
    session = g;
    go('track');
  };
  const makeCamp = () => {
    const T = CAMP,
      [lo, hi] = T.zone,
      e = {
        push: T.start,
        x: T.start,
        strain: 0,
        gap: 0,
        at: 0,
        time: 0,
        marks: 0,
        feel: 0,
        tilt: 0,
        end: '',
        signs: [],
        sips: 0,
        sign: null,
        last: -9,
      },
      some = ([a, b]) => a + Math.random() * (b - a);
    for (let t = some(T.drink.first); t < T.secs - T.drink.stay - 1; t += some(T.drink.gap)) e.signs.push(t);
    e.offered = e.signs.length;
    /* true for a good drink. A drink with no sign up wastes time, unless it is a second tap by mistake. */
    e.drink = () => {
      if (e.end) return false;
      if (e.sign) {
        e.sign = null;
        e.sips++;
        e.last = e.at;
        return true;
      }
      if (e.at - e.last > 1.2) {
        e.push = Math.max(0, e.push - T.press);
        e.last = e.at;
        e.early = true;
      }
      return false;
    };
    const sum = (t, f) =>
      T.moves.reduce((s, m) => s + (f(m) ? m[2] * Math.max(0, Math.min(1, t - m[0], m[1] + 1 - t)) : 0), 0);
    e.press = way => {
      if (e.end) return false;
      e.push = Math.min(100, Math.max(0, e.push + way * T.press));
      return true;
    };
    e.step = (dt, t) => {
      if (e.end) return;
      e.at = t;
      if (!e.sign && t >= e.signs[0]) e.sign = { until: e.signs.shift() + T.drink.stay };
      if (e.sign && t > e.sign.until) {
        e.sign = null;
        e.end = 'dry';
        return;
      }
      e.push = Math.max(0, e.push - T.tire * dt);
      e.feel = sum(t, () => true);
      e.tilt = sum(t, m => m[3] !== 'surge');
      e.x += (Math.min(100, Math.max(0, e.push + e.feel)) - e.x) * Math.min(1, dt * 6);
      e.strain = Math.max(0, e.strain + dt * (e.x > hi ? 0.08 + (e.x - hi) / 95 : e.x < lo ? -0.12 : -0.05));
      if (e.strain >= 1) {
        e.strain = 1;
        e.end = 'ill';
        return;
      }
      if (e.x > hi) e.gap = Math.max(-4, e.gap - dt * 2.6);
      else if (e.x >= lo) e.gap *= Math.exp(-dt * 0.4);
      else if (t > T.easy) e.gap += dt * (1.2 + (lo - e.x) * 0.11);
      if (e.gap >= T.drop) {
        e.end = 'dropped';
        return;
      }
      if (t > T.easy) {
        e.time += dt;
        if (e.x >= lo && e.x <= hi) e.marks += dt;
      }
      if (t >= T.secs) e.end = 'done';
    };
    e.where = () => (e.x < lo ? 'low' : e.x > hi ? 'high' : 'in');
    e.score = () => (e.time ? e.marks / e.time : 1);
    return e;
  };
  const campBrief = (g, r) => {
    const T = CAMP,
      free = g.fun || r.owedCamp;
    ltWords(['Too slow', 'With the leaders', 'Too fast', 'Altitude strain']);
    $('trCv').setAttribute('aria-label', 'Your runner on a red dirt road in Kenya with six marathon runners');
    $('trH').textContent = g.practice ? 'Altitude run practice' : 'Altitude camp in Kenya';
    $('trWhere').textContent = `${KENYA.name}, 2,400m above sea level`;
    $('trShout').textContent = 'Karibu! That means welcome in Swahili.';
    $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
    $('trCard').hidden = false;
    $('trCard').innerHTML =
      `<h2>${T.km} km with the marathon stars</h2><p style="margin:6px 0 12px">These are the last three men to hold the marathon world record, the runners who were second at the 2025 and 2026 London Marathons, and Jake Barraclough, the British runner known online as Ran to Japan. Stay with them all the way to the finish. It takes about a minute to play.</p>${chBuilds(r, 'camp', g.practice)}
    <table><tr><th>Runner</th><th>Marathon</th><th>What he did</th></tr>${LEADERS.map(q => `<tr><td>${q.name}<br><small>${q.from}</small></td><td class="t">${q.time}</td><td>${q.did}</td></tr>`).join('')}</table>
    <p class="small" style="margin:8px 0 12px">Kelvin Kiptum died in February 2024, aged 24. He runs here in his memory. This run is make-believe, and none of these runners is connected with the game.</p>
    <div class="how"><p><b>Stay in the green.</b> Keep the white marker in the green zone, the same as in the threshold run.</p>
    <p style="margin-top:10px"><b>Push (right button)</b> to go faster. <b>Ease off (left button)</b> to slow down.<span class="byKey"> You can use <kbd>→</kbd> or <kbd>J</kbd> to push, and <kbd>←</kbd> or <kbd>F</kbd> to ease off.</span></p>
    <p style="margin-top:10px"><b>Keep pushing.</b> Your runner slows down all the time, so you need about one push a second just to stay level.</p>
    <p style="margin-top:10px"><b>Drink when you see the blue sign.</b> It comes at random times. Press <b>Drink</b><span class="byKey"> (<kbd>↑</kbd> or <kbd>D</kbd>)</span> within ${T.drink.stay} seconds. Miss one and you are dehydrated, and have to stop.</p>
    <p style="margin-top:10px"><b>Watch the road signs.</b> Uphill, ease off. Downhill, push. When the leaders speed up, push to go with them.</p>
    <p style="margin-top:10px"><b>Too fast?</b> Altitude strain builds up. If it fills, you are ill and have to stop.</p>
    <p style="margin-top:10px"><b>Too slow?</b> The leaders pull away. If they get ${T.drop} metres ahead, you are dropped.</p></div>
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and your fitness and points stay the same.' : g.fun ? 'You have already finished this camp, so this run is free and just for fun.' : `${r.owedCamp ? 'You have already paid, so this try is free.' : `It costs ${T.cost} points. If you do not make it, you can try again without paying twice.`}`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Start the run' : `Start the run for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
    $('trGo').onclick = () => runCamp(g);
    warmUp('race-kenya');
    if (viaTape() && !S.mute) setTimeout(() => makeTape('race-kenya').then(() => warmUp('race-party')), 500);
    const lk = look(r);
    animate(t => {
      const { c, w } = fit($('trCv')),
        X = Math.min(w * 0.3, 340),
        n = KENYA.marks.length;
      drawRoute(c, w, KENYA, t * 170, t, 0.5 / n + ((t % 60) / 60) * (1 - 1 / n));
      heroPack(c, w, X, 0, t * 9, () => drawRunner(c, X, 367, 1.3, t * 9.2, lk));
    });
  };
  const runCamp = g => {
    const r = me(),
      T = CAMP;
    if (g !== session || g.over || g.tap) return;
    if (!g.fun && !r.owedCamp) {
      if (r.pts < T.cost) return go('shop');
      keepOld(r);
      r.pts -= T.cost;
      r.owedCamp = 1;
      save(r);
    }
    const e = (g.e = makeCamp());
    if (calm) {
      g.over = true;
      e.end = 'done';
      return campEnd(g, true);
    }
    tapeStart('race-kenya');
    const song = PARKSONGS.kenya,
      lk = { ...look(r), track: {} },
      feet = { L: $('ltEase'), R: $('ltPush'), D: $('ltDrink') };
    let sipAt = -9,
      signed = false;
    let state = 'set',
      t = -COUNT_SECS,
      off = 0,
      legs = 0,
      was = 0,
      tilt = 0,
      said = '',
      hush = 0,
      stop = 0,
      stopOff = 0,
      sickX = null,
      seen = -1,
      warned = -1,
      last = '',
      v = 0,
      away = 0;
    $('trCard').hidden = true;
    $('ltPad').hidden = $('trStop').hidden = false;
    $('ltPad').focus({ preventScroll: true });
    showPic();
    const say = (words, secs = 0) => {
      if (words !== said) $('trShout').textContent = said = words;
      hush = t + secs;
    };
    const count = countIn(words => say(words, words === 'Go!' ? 0.9 : 0));
    g.tap = foot => {
      feet[foot].classList.add('down');
      setTimeout(() => feet[foot].classList.remove('down'), 90);
      if (state !== 'run') return;
      if (foot === 'D') {
        if (e.drink()) {
          sipAt = t;
          beep([520, 660], 'sine', 0.08);
          say('A good drink. Keep pushing!', 1.6);
        } else if (e.early) {
          e.early = false;
          beep([200], 'sine', 0.08);
          say('No drink yet. Wait for the blue sign.', 1.4);
        }
        return;
      }
      if (e.press(foot === 'R' ? 1 : -1)) beep([foot === 'R' ? 260 : 180], 'sine', 0.05);
    };
    g.peek = () => ({
      state,
      t,
      x: e.x,
      push: e.push,
      feel: e.feel,
      strain: e.strain,
      gap: e.gap,
      end: e.end,
      sign: !!e.sign,
      sips: e.sips,
      offered: e.offered,
    });
    const WORDS = { in: 'With the leaders!', low: 'Too slow. Push!', high: 'Too fast. Ease off!' };
    const SIGNS = {
      up: 'Uphill ahead! Ease off in the thin air.',
      down: 'Downhill ahead! Push on to stay in the green.',
      surge: 'The leaders are speeding up! Push to go with them.',
    };
    animate(tm => {
      if (g.over) return false;
      const dt = Math.min(0.1, tm - was);
      was = tm;
      t += dt;
      count(tm);
      let sign = '';
      if (state === 'set' && t >= 0) state = 'run';
      if (state === 'run') {
        e.step(dt, t);
        v = 1 + (e.x - e.feel - 50) * 0.003;
        T.moves.forEach((m, i) => {
          if (t > m[0] - 1.6 && t < m[0] + 0.9) {
            sign = m[3];
            if (warned < i) {
              warned = i;
              beep(sign === 'surge' ? [659, 784, 988] : [587, 587], 'triangle', 0.1);
              say(SIGNS[sign], 2.6);
            }
          }
        });
        if (e.sign && !signed) {
          beep([784, 784], 'triangle', 0.1);
          say('Drink sign! Press Drink now.', 2.4);
        }
        signed = !!e.sign;
        const m = Math.round(markAt(KENYA, t / T.secs) - 0.06);
        if (t > 0.9 && t < 1.1) say('Push until you reach the green zone, and keep pushing.', 2);
        else if (t > hush) {
          if (e.strain > 0.6) say('Your head is spinning. Ease off now!', 1.5);
          else if (e.gap > T.drop * 0.5) say('You are losing the leaders. Push!', 1.5);
          else if (m > seen && KENYA.marks[m]) {
            seen = m;
            say(KENYA.marks[m][1], 3.4);
          }
        }
        if (e.end) {
          state = e.end;
          stop = tm;
          stopOff = off;
          $('ltPad').hidden = $('trStop').hidden = true;
          if (state === 'done') {
            say(
              e.score() < (T.pass || 0)
                ? 'You stayed with them, but not for long enough in the green.'
                : 'You did it! You stayed with the marathon stars!',
            );
            beep([523, 659, 784, 1047]);
          } else if (state === 'ill') {
            say(`Oh no! ${r.name} went too fast in the thin air and is ill.`);
            yuck();
          } else if (state === 'dry') {
            say(`${r.name} missed a drink and is dehydrated. Time to stop.`);
            beep([392, 330, 262], 'triangle', 0.2);
          } else {
            say(`The leaders have gone. ${r.name} has been dropped.`);
            beep([392, 330, 262], 'triangle', 0.2);
          }
        }
      }
      const after = stop ? tm - stop : 0;
      if (state === 'done') {
        v = Math.exp(-after / 0.9);
        if (after > 3) {
          g.over = true;
          return (campEnd(g), false);
        }
      } else if (state === 'ill') {
        v *= Math.exp(-dt * 12);
        away += dt * 7;
        if (after > 4) {
          g.over = true;
          return (campEnd(g), false);
        }
      } else if (state === 'dropped' || state === 'dry') {
        v *= Math.exp(-dt * 1.4);
        away += dt * 9;
        if (after > 3.2) {
          g.over = true;
          return (campEnd(g), false);
        }
      }
      if (stop) hushBand(0.6);
      else if (t >= 0) keepPlaying('song', t, songLen(song), 9000, 0.5, songBar('kenya'));
      off += dt * v * 235;
      if (state !== 'set') legs += dt * 9.4 * (state === 'run' ? 1 : v);
      tilt += (((e.tilt * (stop ? 0 : 1)) / 23) * 0.075 - tilt) * Math.min(1, dt * 5);
      const sick = state === 'ill',
        { c, w } = fit($('trCv')),
        X = Math.min(w * 0.3, 340);
      lk.sip = state === 'run' && t - sipAt < 1.5 ? 'water' : null;
      lk.mood = sick ? 'sick' : state === 'dropped' || state === 'dry' || e.strain > 0.55 ? 'weary' : null;
      c.fillStyle = KENYA.sky[0];
      c.fillRect(0, 0, w, 210);
      c.fillStyle = KENYA.verge;
      c.fillRect(0, 210, w, 210);
      c.save();
      c.transform(1, -tilt, 0, 1, 0, tilt * X);
      drawRoute(
        c,
        w,
        KENYA,
        off,
        tm,
        Math.max(0, Math.min(1, (stop ? e.at : t) / T.secs + (stop ? (off - stopOff) / 235 / T.secs : 0))),
      );
      heroPack(
        c,
        w,
        X,
        e.gap + away,
        state === 'set' ? 0.8 : state === 'done' ? legs : tm * 9.4,
        () => {
          c.save();
          if (sick) {
            c.translate(X, 367);
            c.rotate(0.3 * Math.min(1, after * 4));
            c.translate(-X, -367);
          }
          drawRunner(
            c,
            X,
            367,
            1.3,
            sick ? 0.35 : legs,
            lk,
            state === 'set' || (state === 'dry' && after > 1.6)
              ? 'rest'
              : state === 'done' && after > 1
                ? 'win'
                : 'run',
          );
          c.restore();
        },
        state === 'run' && t - sipAt > 0.5 && t - sipAt < 1.9 ? 'water' : null,
      );
      c.restore();
      const m = lk.track.mouth.map(z => z / ($('trCv').height / 420));
      if (sick && after > 0.45) {
        sickX = sickX || m;
        drawSick(c, ...sickX, 374, after - 0.45, 0);
      } else if (lk.mood === 'weary') drawSweat(c, m[0], m[1], tm);
      const top = 178 + Math.sin(tm * 5) * 3 + Math.min(0, m[1] - 225);
      if (!stop) {
        poly(
          c,
          [
            [X - 9, top - 12],
            [X + 9, top - 12],
            [X, top],
          ],
          '#eaff3d',
        );
        c.lineWidth = 2;
        c.strokeStyle = '#24102f';
        c.stroke();
      }
      const part = Math.min(1, Math.max(0, (stop ? e.at : t) / T.secs));
      box(c, w - 142, 12, 130, 62, '#150a1be0', 12);
      c.fillStyle = '#eaff3d';
      c.textAlign = 'center';
      c.font = '800 38px "Barlow Condensed","Arial Narrow",sans-serif';
      c.fillText((part * T.km).toFixed(1) + ' km', w - 77, 46);
      c.fillStyle = '#fff';
      c.font = '700 14px "Atkinson Hyperlegible",sans-serif';
      c.fillText(`of ${T.km} km`, w - 77, 64);
      if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
      if (sign && !stop) {
        const x = Math.min(w - 66, X + 300);
        if (sign === 'surge') drawSurgeSign(c, x, 134, tm);
        else drawHillSign(c, x, 134, sign === 'up', tm);
      }
      if (e.sign && !stop) {
        const road = Math.min(w - 66, X + 300),
          beside = Math.min(w - 50, road + 112);
        drawDrinkSign(c, beside - road > 92 ? beside : road - 112, 132, (e.sign.until - t) / T.drink.stay, false, tm);
      }
      feet.D.classList.toggle('lit', !!e.sign && !stop);
      feet.D.classList.toggle('due', !!e.sign && !stop);
      const on = state === 'run',
        at = on ? e.where() : '';
      $('ltNeedle').style.left = Math.min(98, Math.max(2, e.x)) + '%';
      feet.R.classList.toggle('lit', at === 'low');
      feet.L.classList.toggle('lit', at === 'high');
      const word = on ? (e.sign ? 'Drink now!' : WORDS[at]) : 'Get ready';
      if (word !== last) {
        $('ltWord').textContent = last = word;
        $('ltWord').classList.toggle('warn', at === 'high' || !!e.sign);
      }
      $('ltRate').textContent =
        e.gap > 1.5
          ? `${Math.round(e.gap)}m behind. Dropped at ${T.drop}m`
          : e.gap < -1.5
            ? `${Math.round(-e.gap)}m too far ahead`
            : T.pass
              ? `${pct(e.score())} in the green. You need ${pct(T.pass)}`
              : 'Right with the leaders';
      $('ltDist').style.width = part * 100 + '%';
      $('ltDistN').textContent = `${(part * T.km).toFixed(1)} of ${T.km} km`;
      $('ltLac').style.width = e.strain * 100 + '%';
      $('ltLac').className = e.strain > 0.55 ? 'high' : '';
      $('ltLacN').textContent = Math.round(e.strain * 100) + '%';
    });
  };
  const campEnd = (g, still) => {
    if (g.master) return masterEnd(g, still);
    hushBand();
    const r = S.runners[g.id];
    if (!r) return;
    const e = g.e,
      ok = e.end === 'done',
      p = profileOf(r),
      before = fitness(r),
      el = $('trEnd'),
      won1 = ok && !g.fun && !r.train.camp;
    if (won1) {
      r.train.camp = 1;
      delete r.owedCamp;
      offerKit(r, CAMP_PRIZE);
      save(r);
    }
    if (ok && !g.practice && !still) {
      r.campTop = Math.max(r.campTop || 0, Math.round(e.score() * 100));
      save(r);
    }
    const km = (Math.min(1, e.at / CAMP.secs) * CAMP.km).toFixed(1);
    $('trCard').hidden = $('ltPad').hidden = $('trStop').hidden = true;
    el.innerHTML = ok
      ? `${still ? '' : scoreLine(e.score())}<h2>${still ? 'Altitude camp done!' : 'You stayed with the marathon stars!'}</h2><p>${CAMP.km} km at ${KENYA.name}, 2,400 metres above sea level.${still ? '' : ` Your score is how much of the run you spent in the green zone. You took all ${e.offered} drinks.`}</p>${won1 ? `<div class="big pb">Conditioning boosted!</div>${chTable(p, r)}<p>You are ${secsWord(before - fitness(r))} faster in every race from now on.</p><p><b>You also won the ${CAMP_PRIZE.name} and the ${CAMP_PRIZE.outfit} outfit.</b> The badge is in your awards on the Progress page, and the outfit is under Prizes in the shop.</p>` : `<p><b>${g.practice ? 'That was practice, so nothing has changed.' : 'That one was for fun, so your fitness stays the same.'}</b>${g.practice && !r.train.camp ? ` To get the fitness boost, finish the camp from the shop${campOpen(r) ? '' : `. It unlocks when you break ${GOAL / 60} minutes at a parkrun`}.` : ''}</p>`}`
      : `<h2>${e.end === 'ill' ? 'Too fast! You were ill' : e.end === 'dry' ? 'Dehydrated! You missed a drink' : 'Dropped by the leaders'}</h2><p>You reached <b>${km} of ${CAMP.km} km</b>. ${e.end === 'ill' ? 'The air at 2,400 metres is thin, so going too hard catches you out quickly. Rest, drink some water and try again.' : e.end === 'dry' ? 'It is hot and dry on this road, so missing a drink means you have to stop. Have a rest and plenty of water, then try again.' : 'The leaders got too far ahead, so the training was not finished.'}</p><p>${g.practice ? '' : '<b>No boost this time.</b> '}${g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.'}</p><p class="small">${e.end === 'ill' ? 'Tip: when you see an uphill sign, tap Ease off three or four times.' : e.end === 'dry' ? `Tip: listen for the two beeps and look for the blue sign. You have ${CAMP.drink.stay} seconds to press Drink.` : 'Tip: when the leaders speed up or the road goes downhill, tap Push five or six times.'}</p>`;
    el.innerHTML += `<div class="row" style="justify-content:center">${ok ? `<button class="go" id="trParty">${r.train.camp ? 'Go to the party' : 'See the finish party'}</button>` : ''}${ok && !g.practice ? '' : `<button ${ok ? '' : 'class="go" '}id="trAgain">${ok ? 'Practise again' : 'Try again'}</button>`}<button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    el.style.pointerEvents = 'none';
    setTimeout(() => (el.style.pointerEvents = ''), 1000);
    el.hidden = false;
    if (ok) beep([523, 659, 784, 1047, 1319]);
    $('trShout').textContent = ok
      ? 'High fives with the marathon stars. Asante sana! That means thank you very much.'
      : 'Even champions have bad days. Tomorrow is a new run.';
    el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    if (ok) $('trParty').onclick = party;
    if (won1) {
      party();
      backTo = $('trParty');
    }
    if ($('trAgain')) $('trAgain').onclick = () => openCamp(g.practice);
    $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
  };
  /* ---------- the two-hour marathon at Monza ----------
   The player is one of six pacers in the triangle in front of Eliud Kipchoge. The marker shows how far they are out of their place. Time in place takes seconds off the team's time, and time out of it lets the wind through and adds them.
   There are three shifts of two laps each, with a break between them, as there was in 2017. */
  const twoTime = r => (r.twoTop ? hms(r.twoTop) : '');
  const twoShelf = r => {
    const T = TWO,
      open = campOpen(r),
      did = r.train.two,
      paid = r.owedTwo,
      q = {
        id: 'two',
        open,
        did,
        paid,
        cost: T.cost,
        rule: `Break ${minutes(GOAL / 60)} in a 5k to unlock`,
        goals: [fastGoal(r)],
      };
    return `<div class="shelf"><h2>The two-hour marathon at Monza</h2><p class="small">In May 2017 Eliud Kipchoge tried to run a marathon in under two hours, on a racing circuit in Italy. He missed it by 25 seconds. This time, you are one of his pacemakers.</p>${chBuilds(r, 'two')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="two" data-id="monza" ${open && (did || paid || r.pts >= T.cost) ? '' : 'disabled'}>${chPic(r, q, twoPic())}${did ? 'Pace him again' : 'Join the triangle'}<small>Hold your place in the triangle of six pacers, swap places on the signal, and shield him from the wind.</small><small class="good"><b>${did ? `Done! Your best team time is ${twoTime(r)}` : `Break two hours together to boost your fitness for good, and win a trophy badge, an outfit, an award ceremony and a party`}</b></small><small class="${paid && !did ? 'junk' : ''}">${!open ? '' : did ? 'Free' : paid ? '<b>Already paid for. Try again</b>' : T.cost + ' points'}</small></button></div></div>`;
  };
  const openTwo = practice => {
    const r = me();
    if (!r || (!practice && (!campOpen(r) || (!r.train.two && !r.owedTwo && r.pts < TWO.cost)))) return;
    const g = { practice, kind: 'two', id: r.id, fun: practice || !!r.train.two };
    go('home');
    session = g;
    go('track');
  };
  const makeTwo = () => {
    const T = TWO,
      [lo, hi] = T.zone,
      all = T.shifts.length * (T.secs - T.easy),
      some = ([a, b]) => a + Math.random() * (b - a),
      e = {
        shift: 0,
        u: 0,
        push: T.start,
        x: T.start,
        hole: 0,
        team: T.from,
        time: 0,
        marks: 0,
        feel: 0,
        end: '',
        sign: null,
        swaps: 0,
        asked: 0,
        last: -9,
        slot: 4,
        was: 4,
        side: 0,
        clock: 0,
      };
    e.begin = n => {
      e.shift = n;
      e.u = 0;
      e.push = e.x = T.start;
      e.hole = Math.min(e.hole, 0.2);
      e.sign = null;
      e.calls = T.swap.when.map(some);
    };
    e.begin(0);
    /* a swap goes to a different place: true if the signal was up. A swap with no signal leaves a hole. */
    e.swap = () => {
      if (e.end) return false;
      if (e.sign) {
        e.was = e.slot;
        e.slot = e.sign.to;
        e.sign = null;
        e.swaps++;
        e.last = e.clock;
        return true;
      }
      if (e.clock - e.last > 1) {
        e.hole = Math.min(0.95, e.hole + 0.15);
        e.last = e.clock;
        e.early = true;
      }
      return false;
    };
    e.press = way => {
      if (e.end) return false;
      e.push = Math.min(100, Math.max(0, e.push + way * T.press));
      return true;
    };
    /* bends are longer on the outside of the triangle and shorter on the inside */
    e.pull = (kind, slot = e.slot) =>
      kind === 'bend'
        ? [-12, 20, -20, 24, -12, -24][slot]
        : kind === 'gust'
          ? [-30, -24, -24, -20, -20, -20][slot]
          : kind === 'fast'
            ? -24
            : 22;
    e.step = dt => {
      if (e.end) return;
      e.clock += dt;
      e.u += dt;
      const u = e.u;
      if (!e.sign && u >= e.calls[0]) {
        e.calls.shift();
        let to;
        do to = Math.floor(Math.random() * 6);
        while (to === e.slot);
        e.sign = { until: u + T.swap.stay, to };
        e.asked++;
      }
      if (e.sign && u > e.sign.until) {
        e.sign = null;
        e.missed = true;
        e.hole += T.swap.hole;
        e.team += T.swap.miss;
      }
      const goal = T.shifts[e.shift].moves.reduce(
        (s, m) => s + e.pull(m[2]) * Math.max(0, Math.min(1, u - m[0], m[1] + 1 - u)),
        0,
      );
      e.feel += (goal - e.feel) * Math.min(1, dt * 5);
      e.push = Math.max(0, e.push - T.tire * T.shifts[e.shift].hard * dt);
      e.x += (Math.min(100, Math.max(0, e.push + e.feel)) - e.x) * Math.min(1, dt * 6);
      const ok = e.x >= lo && e.x <= hi,
        far = ok ? 0 : e.x < lo ? lo - e.x : e.x - hi;
      if (u > T.easy) {
        e.time += dt;
        if (ok) e.marks += dt;
        e.team += (dt / all) * (ok ? -T.gain : T.lose);
        e.hole = Math.max(0, e.hole + dt * (ok ? -0.4 : 0.1 + far / 70));
      }
      if (e.hole >= 1) {
        e.hole = 1;
        e.end = 'lost';
        return;
      }
      if (u >= T.secs) {
        if (e.shift === T.shifts.length - 1) e.end = Math.ceil(e.team) < T.goal ? 'done' : 'late';
        else e.off = true;
      }
    };
    e.where = () => (e.x < lo ? 'low' : e.x > hi ? 'high' : 'in');
    e.score = () => (e.time ? e.marks / e.time : 1);
    e.km = () => {
      const q = T.shifts[e.shift].km;
      return q[0] + (q[1] - q[0]) * Math.min(1, e.u / T.secs);
    };
    return e;
  };
  let twoArt = '';
  const twoPic = () => {
    if (!twoArt) {
      const v = document.createElement('canvas');
      v.width = 840;
      v.height = 420;
      const c = v.getContext('2d');
      c.lineCap = c.lineJoin = 'round';
      drawMonza(c, 840, 900, 1, 0.5);
      drawTriangle(c, 840, 0.8, {
        slot: 4,
        from: 4,
        move: 1,
        off: 0,
        legs: 0,
        men: 3,
        gone: 9,
        ok: true,
        clock: '1:59:59',
        rest: true,
      });
      twoArt = v.toDataURL('image/jpeg', 0.85);
    }
    return `<img src="${twoArt}" alt="" style="height:auto;max-width:440px;margin:0 auto;border-radius:10px">`;
  };
  const twoBrief = (g, r) => {
    const T = TWO,
      free = g.fun || r.owedTwo;
    ltWords(['Too far back', 'In your place', 'Too far ahead', 'Shield gap']);
    $('trCv').setAttribute(
      'aria-label',
      'Six pacers in a triangle in front of Eliud Kipchoge, behind a pace car on the Monza racing circuit',
    );
    $('trH').textContent = g.practice ? 'Two-hour marathon practice' : 'The two-hour marathon at Monza';
    $('trWhere').textContent = 'Monza, Italy, 5:45am';
    $('trShout').textContent = 'It is nearly dawn, 12°C, with light rain. The pace car is ready.';
    $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
    $('trCard').hidden = false;
    $('trCard').innerHTML =
      `<h2>Help Eliud Kipchoge break two hours</h2><p style="margin:6px 0 12px">On 6 May 2017 three of the best runners in the world tried to run a marathon in under two hours. Six pacers at a time ran in a triangle in front of them, to keep the wind off. A car showed them the clock and drew green laser lines on the road. Eliud Kipchoge ran <b>2:00:25</b>. You have to find those 25 seconds, and one more.</p>${chBuilds(r, 'two', g.practice)}
    <table><tr><th>Runner</th><th>2017</th><th>What happened</th></tr>${TWO_STARS.map(q => `<tr><td style="overflow-wrap:normal">${q.name}<br><small>${q.from}</small></td><td class="t">${q.time}</td><td>${q.did}</td></tr>`).join('')}</table>
    <p class="small" style="margin:8px 0 12px">Your fellow pacers are ${TWO_PACERS.map(q => q.name)
      .join(', ')
      .replace(
        /, ([^,]+)$/,
        ' and $1',
      )}, who all paced on the real day. This run is make-believe, and none of these runners is connected with the game.</p>
    <div class="how"><p><b>Three shifts of two laps.</b> The real pacers ran two laps, had a 30-minute break, and came back. You run at the start, in the middle and at the finish. It takes about a minute.</p>
    <p style="margin-top:10px"><b>Stay on your green spot.</b> Press <b>Push (right button)</b> to move forward and <b>Ease off (left button)</b> to drop back.<span class="byKey"> You can use <kbd>→</kbd> or <kbd>J</kbd> to push, and <kbd>←</kbd> or <kbd>F</kbd> to ease off.</span> You drift back all the time, and faster in each shift.</p>
    <p style="margin-top:10px"><b>Swap when you see the purple sign.</b> Press <b>Swap</b><span class="byKey"> (<kbd>↑</kbd> or <kbd>D</kbd>)</span> within ${T.swap.stay} seconds to change places in the triangle. Miss it and the team loses ${T.swap.miss} seconds.</p>
    <p style="margin-top:10px"><b>Watch the signs.</b> Gusts push you back, and the car can speed up or slow down. On bends it depends on your place: the outside is further to run, so push, and the inside is shorter, so ease off.</p>
    <p style="margin-top:10px"><b>Mind the shield gap.</b> Out of place, you let the wind through. If the gap fills up, you have fallen out of the triangle.</p>
    <p style="margin-top:10px"><b>Watch the team’s finishing time.</b> It starts at 2:00:25. In your place it comes down, and out of it, it goes up. Get it under 2:00:00.</p></div>
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and your fitness and points stay the same.' : g.fun ? `You have already broken two hours, so this is free. Your best team time is ${twoTime(r)}.` : `${r.owedTwo ? 'You have already paid, so this try is free.' : `It costs ${T.cost} points. If you do not make it, you can try again without paying twice.`}`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Start the attempt' : `Start the attempt for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
    $('trGo').onclick = () => runTwo(g);
    warmUp('race-two');
    if (viaTape() && !S.mute) setTimeout(() => makeTape('race-two').then(() => warmUp('race-twoparty')), 500);
    const lk = { ...look(r), vest: TWO_PACER };
    animate(t => {
      const { c, w } = fit($('trCv'));
      drawMonza(c, w, t * 170, t, 0.1);
      drawTriangle(c, w, t * 0.85, {
        slot: 4,
        from: 4,
        move: 1,
        off: 0,
        legs: t * 8,
        look: lk,
        men: 3,
        gone: 9,
        ok: true,
        clock: '0:00:00',
      });
      drawRain(c, w, t, t * 170);
    });
  };
  const TWO_SAYS = {
    gust: ['GUST', 'A gust of wind! Push to hold the shield.'],
    fast: ['CAR FASTER', 'The car is speeding up! Push to stay on the laser line.'],
    slow: ['CAR SLOWER', 'The car is slowing. Ease off, or you will hit the lights!'],
  };
  const runTwo = g => {
    const r = me(),
      T = TWO;
    if (g !== session || g.over || g.tap) return;
    if (!g.fun && !r.owedTwo) {
      if (!campOpen(r) || r.pts < T.cost) return go('shop');
      keepOld(r);
      r.pts -= T.cost;
      r.owedTwo = 1;
      save(r);
    }
    const e = (g.e = makeTwo());
    if (calm) {
      g.over = true;
      e.end = 'done';
      e.team = T.goal - 1;
      return twoEnd(g, true);
    }
    tapeStart('race-two');
    const song = PARKSONGS.two,
      lk = { ...look(r), vest: TWO_PACER, track: {} },
      feet = { L: $('ltEase'), R: $('ltPush'), D: $('ltDrink') };
    let state = 'set',
      t = -COUNT_SECS,
      off = 0,
      legs = 0,
      was = 0,
      said = '',
      hush = 0,
      stop = 0,
      warned = '',
      last = '',
      move = 1,
      rest = 0,
      signed = false,
      men = 3,
      gone = 9,
      told = '',
      out = 0;
    $('trCard').hidden = true;
    $('ltPad').hidden = $('trStop').hidden = false;
    $('ltPad').focus({ preventScroll: true });
    showPic();
    const say = (words, secs = 0) => {
      if (words !== said) $('trShout').textContent = said = words;
      hush = t + secs;
    };
    const count = countIn(words => say(words, words === 'Go!' ? 0.9 : 0));
    g.tap = foot => {
      feet[foot].classList.add('down');
      setTimeout(() => feet[foot].classList.remove('down'), 90);
      if (state !== 'run') return;
      if (foot === 'D') {
        if (e.swap()) {
          move = 0;
          beep([520, 780], 'square', 0.06);
          say(`Smooth! You are now ${T.places[e.slot]}.`, 1.6);
        } else if (e.early) {
          e.early = false;
          beep([200], 'sine', 0.08);
          say('Not yet! Wait for the purple sign.', 1.4);
        }
        return;
      }
      if (e.press(foot === 'R' ? 1 : -1)) beep([foot === 'R' ? 260 : 180], 'sine', 0.05);
    };
    g.peek = () => ({
      state,
      t,
      shift: e.shift,
      u: e.u,
      x: e.x,
      feel: e.feel,
      hole: e.hole,
      team: e.team,
      end: e.end,
      sign: !!e.sign,
      slot: e.slot,
      swaps: e.swaps,
      asked: e.asked,
    });
    const WORDS = { in: 'In your place!', low: 'Too far back. Push!', high: 'Too far ahead. Ease off!' },
      drop = (n, words) => {
        if (told.includes(n)) return;
        told += n;
        men = n;
        gone = 0;
        say(words, 3);
      };
    animate(tm => {
      if (g.over) return false;
      const dt = Math.min(0.1, tm - was);
      was = tm;
      t += dt;
      count(tm);
      let sign = null;
      move += dt * 1.7;
      gone += dt;
      if (state === 'set') {
        if (t >= 0) {
          state = 'run';
          say('And they are off! Push up to your green spot.', 2.4);
        }
      } else if (state === 'run') {
        e.step(dt);
        T.shifts[e.shift].moves.forEach((m, i) => {
          if (e.u > m[0] - 1.4 && e.u < m[0] + 0.9) {
            const way = e.pull(m[2]) < 0 ? 1 : -1;
            sign =
              m[2] === 'bend'
                ? [
                    way,
                    'BEND',
                    way < 0
                      ? 'A bend, and you are on the inside. Ease off!'
                      : e.slot === 0 || e.slot === 4
                        ? 'A bend! Push a little to hold the middle.'
                        : 'A bend, and you are on the outside. Push!',
                  ]
                : [way, ...TWO_SAYS[m[2]]];
            if (warned !== e.shift + '-' + i) {
              warned = e.shift + '-' + i;
              beep(way > 0 ? [659, 784] : [587, 440], 'triangle', 0.1);
              say(sign[2], 2.2);
            }
          }
        });
        if (e.sign && !signed) {
          beep([988, 1318], 'square', 0.07);
          say(`Swap! Move to ${T.places[e.sign.to].replace(/^(at|on|in) /, '')}.`, 2);
        }
        signed = !!e.sign;
        if (e.missed) {
          e.missed = false;
          beep([240, 200], 'triangle', 0.12);
          say(`Missed the swap! The team loses ${T.swap.miss} seconds.`, 1.8);
        }
        if (e.shift === 1 && e.u > 3 && t > hush)
          drop(1, 'Zersenay Tadese has dropped back. Eliud Kipchoge is on his own now.');
        if (e.shift === 2 && e.u > 7 && t > hush && !told.includes('k')) {
          told += 'k';
          say('Kipchoge is smiling. He always smiles when it hurts!', 2.4);
        }
        if (t > hush) {
          if (e.hole > 0.55) say('The wind is getting through! Back to your green spot!', 1.4);
          else if (e.where() === 'in' && t > hush + 1.2)
            say(
              e.team < T.goal
                ? `On course to break ${g.master ? hms(T.goal) : 'two hours'}. Hold this!`
                : 'Good. The team’s time is coming down.',
              2.2,
            );
        }
        if (e.off) {
          e.off = false;
          state = 'rest';
          rest = 0;
          beep([784, 988]);
          $('ltPad').classList.add('wait');
          say(`Shift ${e.shift + 1} done. Three fresh pacers move in, and you take your 30-minute break.`, 3);
          if (!e.shift) {
            men = 2;
            gone = 0;
            told += 2;
          }
        }
        if (e.end) {
          state = e.end;
          stop = tm;
          $('ltPad').hidden = $('trStop').hidden = true;
          if (state === 'lost') {
            say(`${r.name} has fallen out of the triangle, and the shield is broken.`);
            beep([392, 330, 262], 'triangle', 0.2);
          } else {
            say('The pacers peel away, and Eliud Kipchoge sprints for the line!');
            beep([523, 659, 784]);
          }
        }
      } else if (state === 'rest') {
        rest += dt;
        if (rest > 1.7 && !e.shift && !told.includes('d')) {
          told += 'd';
          say('Lelisa Desisa has dropped back. Two runners are left behind the triangle.', 2.4);
        }
        if (rest >= T.rest) {
          e.begin(e.shift + 1);
          state = 'run';
          $('ltPad').classList.remove('wait');
          say(
            e.shift === T.shifts.length - 1
              ? 'The last two laps! Push up to your spot, and give it everything!'
              : 'You are back in! Push up to your green spot.',
            2,
          );
          beep([660, 880]);
        }
      }
      const after = stop ? tm - stop : 0;
      if (state === 'lost') {
        out -= dt * 34;
        if (after > 3.2) {
          g.over = true;
          return (twoEnd(g), false);
        }
      } else if (stop && after > 5) {
        g.over = true;
        return (twoEnd(g), false);
      }
      if (stop) hushBand(0.6);
      else if (t >= 0) keepPlaying('song', t, songLen(song), 9000, 0.5, songBar('two'));
      const resting = state === 'rest',
        a = T.shifts[e.shift].km[1],
        b = resting ? T.shifts[e.shift + 1].km[0] : a,
        km = resting ? a + (b - a) * Math.min(1, rest / T.rest) : stop && state !== 'lost' ? T.km : e.km(),
        race = Math.max(0, (km / T.km) * e.team),
        fastest = resting ? 3 : 1;
      off += dt * (state === 'set' ? 0 : 250) * fastest * Math.exp(-Math.max(0, after - 1.9) * 2);
      legs += state === 'set' ? 0 : dt * 9.8;
      const { c, w } = fit($('trCv')),
        ok = e.where() === 'in',
        day = Math.min(1, 0.05 + (km / T.km) * 0.95);
      lk.mood = state === 'lost' || e.hole > 0.55 ? 'weary' : null;
      drawMonza(c, w, off, tm, day);
      drawTriangle(c, w, state === 'set' ? 0.8 : tm, {
        slot: e.slot,
        from: e.was,
        move,
        off: stop && state !== 'lost' ? 0 : e.x - 50 + out,
        legs,
        look: lk,
        men,
        gone,
        ok,
        rest: resting,
        sprint: stop && state !== 'lost' ? after : 0,
        clock: hms(race),
      });
      drawRain(c, w, tm, off);
      if (state === 'lost' && after < 0.1) out = 0;
      if (!resting && !stop) drawTwoMap(c, w - 74, 58, e.slot, ok, [hms(Math.ceil(e.team)), 'team’s finish']);
      if (resting) {
        box(c, w / 2 - 150, 104, 300, 62, '#150a1be0', 12);
        c.fillStyle = '#eaff3d';
        c.textAlign = 'center';
        c.font = '800 34px "Barlow Condensed","Arial Narrow",sans-serif';
        c.fillText('30-MINUTE BREAK', w / 2, 137);
        c.fillStyle = '#fff';
        c.font = '700 14px "Atkinson Hyperlegible",sans-serif';
        c.fillText(`The others pace on to ${km.toFixed(1)} km`, w / 2, 156);
      }
      if (stop && state !== 'lost' && after > 1.8) {
        const good = state === 'done';
        box(c, w / 2 - 130, 96, 260, 82, '#0d1f18f0', 12);
        c.fillStyle = good ? '#2bff88' : '#ffb52e';
        c.textAlign = 'center';
        c.font = '800 58px "Barlow Condensed","Arial Narrow",sans-serif';
        c.fillText(hms(Math.ceil(e.team)), w / 2, 148);
        c.fillStyle = '#fff';
        c.font = '700 15px "Atkinson Hyperlegible",sans-serif';
        c.fillText(good ? `${g.master ? hms(T.goal) : 'Two hours'} is broken!` : 'So close!', w / 2, 169);
        if (told.indexOf('f') < 0) {
          told += 'f';
          say(
            good
              ? `They have done it! A marathon in under ${g.master ? hms(T.goal) : 'two hours'}!`
              : `Just outside ${g.master ? hms(T.goal) : 'two hours'}. What a brave attempt!`,
          );
          beep(good ? [523, 659, 784, 1047, 1319] : [523, 494, 440]);
        }
      }
      if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
      if (sign && !stop) drawTwoSign(c, w - 68, 158, sign[0], sign[1], tm);
      if (e.sign && !stop) drawSwapSign(c, w - 184, 152, (e.sign.until - e.u) / T.swap.stay, tm);
      feet.D.classList.toggle('lit', !!e.sign && !stop);
      feet.D.classList.toggle('due', !!e.sign && !stop);
      const on = state === 'run',
        at = on ? e.where() : '';
      $('ltNeedle').style.left = Math.min(98, Math.max(2, e.x)) + '%';
      feet.R.classList.toggle('lit', at === 'low');
      feet.L.classList.toggle('lit', at === 'high');
      const word = on ? (e.sign ? 'Swap now!' : WORDS[at]) : resting ? 'Take a breather' : 'Get ready';
      if (word !== last) {
        $('ltWord').textContent = last = word;
        $('ltWord').classList.toggle('warn', at === 'high' || !!e.sign);
      }
      $('ltRate').textContent =
        `Shift ${e.shift + 1} of ${T.shifts.length}. ${e.team < T.goal ? `Under ${g.master ? hms(T.goal) : 'two hours'}!` : `${Math.max(1, Math.ceil(e.team - T.goal + 0.01))} seconds to find`}`;
      $('ltDist').style.width = (km / T.km) * 100 + '%';
      $('ltDistN').textContent = `${km.toFixed(1)} of ${T.km} km`;
      $('ltLac').style.width = e.hole * 100 + '%';
      $('ltLac').className = e.hole > 0.55 ? 'high' : '';
      $('ltLacN').textContent = Math.round(e.hole * 100) + '%';
    });
  };
  const twoEnd = (g, still) => {
    if (g.master) return masterEnd(g, still);
    hushBand();
    const r = S.runners[g.id];
    if (!r) return;
    const T = TWO,
      e = g.e,
      ok = e.end === 'done',
      time = Math.ceil(e.team),
      p = profileOf(r),
      before = fitness(r),
      el = $('trEnd'),
      won1 = ok && !g.fun && !r.train.two,
      old = r.twoTop || 0;
    if (ok && !g.practice) {
      r.twoTop = old ? Math.min(old, time) : time;
      if (won1) {
        r.train.two = 1;
        delete r.owedTwo;
        offerKit(r, TWO_PRIZE);
      }
      save(r);
    }
    g.time = time;
    $('trCard').hidden = $('ltPad').hidden = $('trStop').hidden = true;
    $('ltPad').classList.remove('wait');
    const how = still
      ? ''
      : `<table><tr><th>How you did</th><th></th></tr><tr><td>Time in your place</td><td class="t">${pct(e.score())}</td></tr><tr><td>Swaps on time</td><td class="t">${e.swaps} of ${e.asked}</td></tr></table>`;
    el.innerHTML =
      e.end === 'lost'
        ? `<h2>You fell out of the triangle</h2><p>The team reached <b>${e.km().toFixed(1)} of ${T.km} km</b> together. With a hole in the shield, the wind got through and the attempt was over.</p>${g.practice ? '' : '<p><b>No prize this time.</b></p>'}<p>${g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.'}</p><p class="small">Tip: tap Push about once a second just to hold your place. When a gust or an outside bend comes, tap it four or five times more.</p>`
        : `<p>Eliud Kipchoge’s time</p><div class="big time">${hms(time)}</div><h2>${ok ? 'Together, you broke two hours!' : `So close! ${secsWord(time - T.goal + 1)} too slow`}</h2>${how}${ok ? `<p>In 2017 he ran 2:00:25 here at Monza. With you in the triangle, he was ${secsWord(T.from - time)} faster.</p>` : `<p>That is still a great run. To break two hours, stay in your place for about ${pct((T.from - T.goal + 1 + T.lose) / (T.gain + T.lose))} of the time and make every swap.</p>`}${won1 ? `<div class="big pb">You won the trophy!</div>${chTable(p, r)}<p>You are ${secsWord(before - fitness(r))} faster in every race from now on. You also won the <b>${TWO_PRIZE.name}</b> and the <b>${TWO_PRIZE.outfit} outfit</b>, which is under Prizes in the shop.</p>` : g.practice ? `<p><b>That was practice, so nothing has changed.</b>${r.train.two || !ok ? '' : campOpen(r) ? ' To win the trophy, do it from the shop.' : ` The real one in the shop unlocks when you break ${GOAL / 60} minutes at a parkrun.`}</p>` : ok ? `<p>${old && time < old ? `A new best team time! It was ${hms(old)}.` : `Your best team time is ${twoTime(r)}.`}</p>` : `<p>${g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.'}</p>`}${ok ? '<p class="small">The true story: in Vienna in October 2019, Eliud Kipchoge tried again with a new team of pacers and ran 1:59:40. In London in April 2026, Sabastian Sawe ran 1:59:30, the first time under two hours that counts as an official record.</p>' : ''}`;
    el.innerHTML += `<div class="row" style="justify-content:center">${ok ? '<button class="go" id="trParty">Go to the award ceremony</button>' : ''}<button ${ok ? '' : 'class="go" '}id="trAgain">${ok ? 'Pace him again' : 'Try again'}</button><button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    el.style.pointerEvents = 'none';
    setTimeout(() => (el.style.pointerEvents = ''), 1000);
    el.hidden = false;
    $('trShout').textContent = ok
      ? 'High fives all round the triangle!'
      : 'Eliud Kipchoge did not give up after 2017, and nor should you.';
    el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    if (ok) $('trParty').onclick = () => twoParty(time);
    if (won1) {
      twoParty(time);
      backTo = $('trParty');
    }
    $('trAgain').onclick = () => openTwo(g.practice);
    $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
  };
  /* ---------- the ultra marathon with Ran to Japan ----------
   100 km from Tokyo to Mount Fuji. Keep an even pace, and look after energy, water, salt and toilet breaks. If something stays empty for too long, the runner flat-lines and the run is over. The run is worked out by makeUltra in ultra.js. */
  const ultraOpen = r => r.train.long >= ULTRA.blocks;
  const ultraTime = r => (r.ultraBest ? hms(r.ultraBest) : '');
  const ultraNeed = r => `${blk(Math.min(ULTRA.blocks, r.train.long))} of ${ULTRA.blocks} blocks done`;
  let ultraArt = '';
  const ultraPic = () => {
    if (!ultraArt) {
      const v = document.createElement('canvas');
      v.width = 840;
      v.height = 420;
      const c = v.getContext('2d');
      c.lineCap = c.lineJoin = 'round';
      drawJapan(c, 840, 94 * UL_PX, 1, 94);
      drawRunner(c, 420, 352, 1.24, 0.9, UL_JAKE);
      drawRunner(c, 270, 374, 1.36, 2.1, { ...look(me()), sip: 'water' });
      drawShout(c, 420, 116, ULTRA.shout, 1, 840);
      ultraArt = v.toDataURL('image/jpeg', 0.85);
    }
    return `<img src="${ultraArt}" alt="" style="height:auto;max-width:440px;margin:0 auto;border-radius:10px">`;
  };
  const ultraShelf = r => {
    const T = ULTRA,
      open = ultraOpen(r),
      did = r.train.ultra,
      paid = r.owedUltra,
      q = {
        id: 'ultra',
        open,
        did,
        paid,
        cost: T.cost,
        rule: `Finish ${T.blocks} long run blocks to unlock`,
        goals: [
          [
            `${T.blocks} blocks of long and easy runs, for a good aerobic base`,
            ultraNeed(r),
            Math.min(1, r.train.long / T.blocks),
          ],
        ],
      };
    return `<div class="shelf"><h2>Ultra marathon with Ran to Japan</h2><p class="small">Run harder, not smarter! Run ${T.km} km from Tokyo to Mount Fuji with Jake Barraclough as your pacer. It takes many hours, so you have to look after yourself all the way. It builds your aerobic base.</p>${chBuilds(r, 'ultra')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="ultra" data-id="fuji" ${open && (did || paid || r.pts >= T.cost) ? '' : 'disabled'}>${chPic(r, q, ultraPic())}${did ? 'Run it again' : `Run ${T.km} km with Jake`}<small>Hold a steady pace, eat, drink, take salt and stop for the toilet. Run out of energy and you flat-line.</small><small class="good"><b>${did ? `Done!${r.ultraBest ? ` Your best time is ${ultraTime(r)}` : ''}` : `Finish it to boost your fitness for good, and win a medal, a samurai outfit with two swords, and a “Scran to Japan” feast`}</b></small><small class="${paid && !did ? 'junk' : ''}">${!open ? '' : did ? 'Free' : paid ? '<b>Already paid for. Try again</b>' : T.cost + ' points'}</small></button></div></div>`;
  };
  const openUltra = practice => {
    const r = me();
    if (!r || (!practice && (!ultraOpen(r) || (!r.train.ultra && !r.owedUltra && r.pts < ULTRA.cost)))) return;
    const g = { practice, kind: 'ultra', id: r.id, fun: practice || !!r.train.ultra };
    go('home');
    session = g;
    go('track');
  };
  const ultraPack = (c, w, look, o) => {
    const X = UL_X(w),
      jx = X + Math.min(118, w * 0.27) + (o.gap || 0);
    if (jx < w + 60)
      drawRunner(c, jx, 350, 1.2, o.jake, o.jakeSip ? { ...UL_JAKE, sip: 'water' } : UL_JAKE, o.jakePose || 'run');
    if (o.cabin) drawCabin(c, X, 374, o.urgent);
    else drawRunner(c, X, 371, 1.3, o.legs, look, o.pose || 'run');
    return jx;
  };
  const ultraBrief = (g, r) => {
    const T = ULTRA,
      free = g.fun || r.owedUltra;
    $('trCv').setAttribute('aria-label', 'Your runner and Jake Barraclough running from Tokyo to Mount Fuji');
    $('trH').textContent = g.practice ? 'Ultra marathon practice' : 'Ultra marathon with Ran to Japan';
    $('trWhere').textContent = 'Tokyo, 7:00am';
    $('trShout').textContent = 'The sun is coming up, and Jake is ready.';
    $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
    $('trCard').hidden = false;
    $('trCard').innerHTML =
      `<h2>Run harder, not smarter: ${T.km} km with Jake</h2><p style="margin:6px 0 12px">Your pacer is Jake Barraclough, the British runner known online as Ran to Japan. He moved to Tokyo to train, and some weeks he runs 300 km. Today you run from Tokyo to Mount Fuji together. It takes about two minutes to play.</p>${chBuilds(r, 'ultra', g.practice)}
    <div class="how"><p><b>Hold a steady pace.</b> Keep the white marker in the green zone. <b>Push (right button)</b> speeds you up, and <b>Ease off (left button)</b> slows you down.<span class="byKey"> You can use <kbd>→</kbd> or <kbd>J</kbd>, and <kbd>←</kbd> or <kbd>F</kbd>.</span> Ease off uphill, and push downhill.</p>
    <p style="margin-top:10px"><b>Look after yourself.</b> Each button has its own meter. When one flashes, press it.</p>
    <ul style="margin:8px 0 0;padding-left:22px;display:grid;gap:6px"><li><b>Water:</b> it runs out fastest, and faster still in the midday sun. Drinking too much washes out your salt.</li><li><b>Food:</b> Jake’s bag has ${T.foods.map(f => `${f.name.toLowerCase().replace('gel', 'a gel').replace('rice', 'a rice').replace('banana', 'a banana')} (${f.does})`).join(', ')}. The button shows which is next. Eat when you are already full and you get a tummy ache.</li><li><b>Salt:</b> you sweat it out. One tablet lasts a long time.</li><li><b>Toilet:</b> this meter fills up. Stop before it is full, or you will have to dash behind a bush, and that takes longer.</li></ul>
    <p style="margin-top:10px"><b>Do not flat-line.</b> If your energy, water or salt is empty for about ${Math.round(T.flat)} seconds, the run is over. Fill it up quickly and you will recover.</p>
    <p style="margin-top:10px"><b>Too fast?</b> You burn more energy and get tired. If the tiredness bar fills, you have to walk for a while.</p></div>
    <p class="small" style="margin:12px 0 0">The race and the route are made up, and Jake Barraclough is not connected with the game. Real ultra runners are adults who train for years. Children should not run this far.</p>
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and your fitness and points stay the same.' : g.fun ? `You have already finished this ultra, so it is free.${r.ultraBest ? ` Your best time is ${ultraTime(r)}. Can you beat it?` : ''}` : `${r.owedUltra ? 'You have already paid, so this try is free.' : `It costs ${T.cost} points. If you do not make it, you can try again without paying twice.`}`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Start the ultra' : `Start the ultra for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
    $('trGo').onclick = () => runUltra(g);
    warmUp('race-ultra');
    songReady('ultra');
    if (viaTape() && !S.mute) setTimeout(() => makeTape('race-ultra').then(() => warmUp('race-ultraparty')), 500);
    const lk = look(r);
    animate(t => {
      const { c, w } = fit($('trCv')),
        km = (t * 1.4) % 98;
      drawJapan(c, w, km * UL_PX, t, km);
      ultraPack(c, w, lk, { legs: t * 7.6, jake: t * 7.8 + 1.4 });
    });
  };
  /* the catchphrases, from voices/jake.json, and what is said on the tube. On iPhones and iPads they play like a song, on their own player, because silent mode cuts off everything else. That player has to be started by a tap first: jakeReady does that. */
  const cry = { el: null, urls: {}, bufs: {} };
  const cryPlay = url => {
    cry.el.src = url;
    const q = cry.el.play();
    if (q && q.catch) q.catch(() => {});
  };
  const jakeReady = () => {
    if (S.mute || calm || !viaTape()) return;
    try {
      if (!cry.el) {
        cry.el = new Audio();
        cry.el.setAttribute('playsinline', '');
        cry.el.preload = 'auto';
      }
      cryPlay(quietClip());
    } catch {}
  };
  const jakeCalls = (k = 'run') => {
    if (S.mute || calm) return;
    const v = [voices.jake, voices.tube].find(v => v && v.clips[k]);
    if (!v) return;
    try {
      if (viaTape()) {
        if (!cry.el) jakeReady();
        return cryPlay((cry.urls[k] = cry.urls[k] || wavOf(voiceSound(v, k), v.rate)));
      }
      wake();
      if (!cry.bufs[k]) {
        const x = voiceSound(v, k);
        cry.bufs[k] = ac.createBuffer(1, x.length, v.rate);
        cry.bufs[k].getChannelData(0).set(x);
      }
      const n = ac.createBufferSource(),
        g = ac.createGain();
      n.buffer = cry.bufs[k];
      g.gain.value = 0.9;
      n.connect(g).connect(ac.destination);
      n.start();
      calling.push(n);
    } catch {}
  };
  const jakeHush = () => {
    hushCount();
    if (cry.el && !cry.el.paused) cry.el.pause();
  };
  const ULTRA_SAYS = {
    water: 'A good drink of water.',
    slosh: 'Too much! Your tummy is sloshing, and it has washed out some salt.',
    ache: 'You were still full. Now you have a tummy ache, so eat a bit later next time.',
    salt: 'Salt tablet taken. No cramps today!',
    salty: 'Too much salt! Now you are thirsty.',
    noneed: 'You do not need to go yet.',
    loo: 'A quick toilet stop. Jake jogs on the spot and waits.',
  };
  const ULTRA_WANTS = {
      water: 'Drink some water!',
      food: 'You need to eat!',
      salt: 'Take some salt!',
      loo: 'You need the toilet!',
    },
    ULTRA_EMPTY = { energy: 'out of energy', water: 'out of water', salt: 'out of salt' };
  const runUltra = g => {
    const r = me(),
      T = ULTRA;
    if (g !== session || g.over || g.tap || (!g.practice && !ultraOpen(r))) return;
    if (!g.fun && !r.owedUltra) {
      if (r.pts < T.cost) return go('shop');
      keepOld(r);
      r.pts -= T.cost;
      r.owedUltra = 1;
      save(r);
    }
    const e = (g.e = makeUltra());
    if (calm) {
      g.over = true;
      e.end = 'done';
      e.km = T.km;
      return ultraEnd(g, true);
    }
    jakeReady();
    tapeStart('race-ultra');
    const lk = { ...look(r), track: {} },
      feet = { L: $('ulEase'), R: $('ulPush'), W: $('ulWater'), E: $('ulFood'), S: $('ulSalt'), T: $('ulLoo') },
      CARE = { W: 'water', E: 'food', S: 'salt', T: 'loo' };
    let state = 'set',
      t = -COUNT_SECS,
      off = 0,
      legs = 0,
      was = 0,
      said = '',
      hush = 0,
      stop = 0,
      last = '',
      wanted = '',
      asked = -9,
      seen = -1,
      calls = 0,
      shoutAt = -9,
      sipAt = -9,
      sipOf = null,
      jakeSip = -9,
      wasFlat = false,
      hill = -1,
      gap = 0,
      where = '';
    $('trCard').hidden = true;
    $('ulPad').hidden = $('trStop').hidden = false;
    $('ulPad').classList.remove('wait');
    $('ulFoodS').textContent = T.foods[0].name;
    $('ulPad').focus({ preventScroll: true });
    showPic();
    const say = (words, secs = 0) => {
      if (words !== said) $('trShout').textContent = said = words;
      hush = t + secs;
    };
    const count = countIn(words => say(words, words === 'Go!' ? 0.9 : 0));
    const shout = () => {
      shoutAt = was;
      say(`Jake shouts: “${T.says}”`, 2.4);
      jakeCalls();
    };
    g.tap = foot => {
      if (!feet[foot]) return;
      feet[foot].classList.add('down');
      setTimeout(() => feet[foot].classList.remove('down'), 90);
      if (state !== 'run') return;
      if (!CARE[foot]) {
        if (e.press(foot === 'R' ? 1 : -1)) beep([foot === 'R' ? 260 : 180], 'sine', 0.05);
        return;
      }
      const got = e.care(CARE[foot]);
      if (!got) return;
      const bad = ['slosh', 'ache', 'salty', 'noneed'].includes(got);
      beep(bad ? [220, 180] : [520, 700], 'sine', 0.07);
      if (got !== 'noneed' && got !== 'loo') {
        sipAt = t;
        sipOf = got === 'food' || got === 'ache' ? 'gel' : 'water';
      }
      say(got === 'food' ? `${e.ate.name}: ${e.ate.does}.` : ULTRA_SAYS[got], bad ? 2.4 : 1.6);
      $('ulFoodS').textContent = e.food().name;
    };
    g.peek = () => ({
      state,
      t,
      km: e.km,
      x: e.x,
      energy: e.energy,
      water: e.water,
      salt: e.salt,
      loo: e.loo,
      flat: e.flat,
      stop: e.stop,
      strain: e.strain,
      end: e.end,
      food: e.food().name,
      wants: e.wants(),
      count: { ...e.count },
    });
    const WORDS = { in: 'Steady pace', low: 'Too slow. Push!', high: 'Too fast. Ease off!' },
      SHOUTS = [2.4, 12, 43.6, 75, 98.6]; /* seconds: the gaps between the words of the song */
    animate(tm => {
      if (g.over) return false;
      const dt = Math.min(0.1, tm - was);
      was = tm;
      t += dt;
      count(tm);
      let sign = 0;
      if (state === 'set') {
        if (t >= 0) {
          state = 'run';
          say('Off you go. Keep the marker in the green.', 1.6);
        }
      } else if (state === 'run') {
        e.step(dt);
        for (const n of e.news.splice(0)) {
          if (n === 'urgent') {
            beep([420, 320, 240], 'triangle', 0.12);
            say('Emergency! You dash behind a bush. That takes longer.', 3);
          }
          if (n === 'back') {
            beep([660, 880]);
            say('Much better! Back on the road.', 1.6);
          }
          if (n === 'walk') {
            beep([330, 262], 'triangle', 0.16);
            say('Too fast for too long. You have to walk until your legs come back.', 3);
          }
        }
        if (calls < SHOUTS.length && t >= SHOUTS[calls]) {
          calls++;
          shout();
        }
        const flat = e.flat > 0 && (!e.energy || !e.water || !e.salt);
        if (flat && !wasFlat) {
          beep([300, 300, 300], 'square', 0.09);
          shout();
          say(
            `You are ${ULTRA_EMPTY[!e.energy ? 'energy' : !e.water ? 'water' : 'salt']} and starting to flat-line! ${ULTRA_WANTS[!e.energy ? 'food' : !e.water ? 'water' : 'salt']}`,
            3,
          );
        }
        wasFlat = flat;
        const want = e.stop ? '' : e.wants();
        if (want && (want !== wanted || t - asked > 5) && t > hush - 1) {
          asked = t;
          beep([740, 740], 'triangle', 0.08);
          say(ULTRA_WANTS[want], 1.4);
        }
        wanted = want;
        T.hills.forEach((m, i) => {
          if (e.km > m[0] - 1.4 && e.km < m[1] - 1) {
            sign = m[2];
            if (hill !== i) {
              hill = i;
              if (t > hush - 0.5) say(m[2] > 0 ? 'A hill! Ease off a little.' : 'Downhill. Push a little.', 1.4);
            }
          }
        });
        const m = UL_MARKS.filter(q => q[0] <= e.km).length - 1;
        if (m > seen && t > hush) {
          seen = m;
          say(UL_MARKS[m][1], 3);
        }
        if (e.end) {
          state = e.end;
          stop = tm;
          $('ulPad').hidden = $('trStop').hidden = true;
          if (state === 'done') {
            say(`100 KILOMETRES! ${r.name} has done it!`);
            beep([523, 659, 784, 1047]);
          } else {
            say(
              `${r.name} is ${ULTRA_EMPTY[e.why]} and has flat-lined. Time to stop, with a blanket and some hot soup.`,
            );
            beep([392, 330, 262], 'triangle', 0.2);
          }
        }
      }
      const after = stop ? tm - stop : 0;
      if (stop && after > (state === 'done' ? 3.6 : 3.8)) {
        g.over = true;
        return (ultraEnd(g), false);
      }
      if (stop) hushBand(0.6);
      else if (t >= 0) playSong('ultra', t);
      const { c, w } = fit($('trCv')),
        v = state === 'run' ? e.v : state === 'done' ? Math.max(0, 1 - after / 1.4) : 0,
        km = e.km + off,
        stopped = e.stop > 0 && state === 'run',
        flat = state === 'flat' ? 1 : e.flat;
      if (state === 'done') off += dt * v * 0.8;
      legs += dt * 7.8 * (v ? 0.5 + 0.5 * v : 0);
      gap += ((stopped ? 0 : v < 0.7 && state === 'run' ? 22 : 0) - gap) * Math.min(1, dt * 2);
      lk.sip = t - sipAt < 1.2 && state === 'run' && !stopped ? sipOf : null;
      lk.mood = state === 'flat' || flat > 0.1 || e.walk || e.ache ? 'weary' : null;
      if (state === 'run' && Math.floor(t / 17) !== jakeSip) jakeSip = Math.floor(t / 17);
      drawJapan(c, w, km * UL_PX, tm, km);
      const jx = ultraPack(c, w, lk, {
        legs,
        gap,
        jake: stopped ? tm * 8 : legs + 1.4,
        jakeSip: t % 17 > 13 && t % 17 < 14.4 && !stopped,
        jakePose: state === 'set' || state === 'flat' ? 'rest' : state === 'done' && after > 1.2 ? 'win' : 'run',
        pose: state === 'set' || state === 'flat' ? 'rest' : state === 'done' && after > 1.2 ? 'win' : 'run',
        cabin: stopped,
        urgent: e.urgent,
      });
      if (!stopped && (lk.mood || (e.km > T.sun[0] && e.km < T.sun[1]))) drawSweat(c, UL_X(w) + 8, 250, tm);
      box(c, w - 142, 12, 130, 62, '#150a1be0', 12);
      c.fillStyle = '#eaff3d';
      c.textAlign = 'center';
      c.font = '800 33px "Barlow Condensed","Arial Narrow",sans-serif';
      c.fillText(hms(e.clock()), w - 77, 44);
      c.fillStyle = '#fff';
      c.font = '700 14px "Atkinson Hyperlegible",sans-serif';
      c.fillText(`${e.km.toFixed(1)} of ${T.km} km`, w - 77, 64);
      drawPulse(c, w - 142, 80, 130, tm, flat);
      {
        const w1 = stop ? '' : songWords('ultra', t);
        if (w1) {
          c.font = '800 25px "Barlow Condensed","Arial Narrow",sans-serif';
          const wide = Math.min(w - 20, c.measureText(w1).width + 40);
          box(c, w / 2 - wide / 2, 376, wide, 34, '#eaff3d', 17);
          c.fillStyle = '#24102f';
          c.textAlign = 'center';
          c.fillText(w1, w / 2, 401, wide - 24);
        }
      }
      if (sign && !stop && !stopped) drawHillSign(c, Math.max(54, UL_X(w) - 150), 176, sign > 0, tm);
      if (tm - shoutAt < 2.8 && !stop) drawShout(c, jx, 96, T.shout, tm - shoutAt, w);
      {
        const m = Math.floor(420 + e.clock() / 60),
          here = `${UL_PLACES.filter(q => q[0] <= e.km).pop()[1]}, ${((Math.floor(m / 60) + 11) % 12) + 1}:${String((m % 60) - (m % 5)).padStart(2, '0')}${m < 720 ? 'am' : 'pm'}`;
        if (here !== where) $('trWhere').textContent = where = here;
      }
      if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
      const on = state === 'run' && !stopped,
        at = on && !e.walk ? e.where() : '';
      $('ulPad').classList.toggle('wait', stopped);
      $('ulNeedle').style.left = Math.min(98, Math.max(2, e.x)) + '%';
      feet.R.classList.toggle('lit', at === 'low');
      feet.L.classList.toggle('lit', at === 'high');
      for (const [k, val, bad] of [
        ['W', e.water, e.water < T.low],
        ['E', e.energy, e.energy < T.low],
        ['S', e.salt, e.salt < T.low],
        ['T', e.loo, e.loo > 1 - T.low],
      ]) {
        const i = $(feet[k].id + 'N');
        i.style.width = val * 100 + '%';
        i.classList.toggle('low', bad);
        feet[k].classList.toggle('due', bad && on);
      }
      const word = stopped
        ? 'Toilet stop'
        : on
          ? flat > 0.05 && wasFlat
            ? 'Flat-lining!'
            : e.walk
              ? 'Walking'
              : wanted
                ? ULTRA_WANTS[wanted]
                : WORDS[at]
          : 'Get ready';
      if (word !== last) {
        $('ulWord').textContent = last = word;
        $('ulWord').classList.toggle('warn', word !== WORDS.in && word !== 'Get ready' && word !== 'Toilet stop');
      }
      $('ulRate').textContent = e.ache
        ? 'Tummy ache. It will pass'
        : on
          ? `${pct(e.score())} of the way at a steady pace${T.pass ? `. You need ${pct(T.pass)}` : ''}`
          : 'Jake is right beside you';
      $('ulDist').style.width = e.km + '%';
      $('ulDistN').textContent = `${e.km.toFixed(1)} km`;
      $('ulTired').style.width = e.strain * 100 + '%';
      $('ulTiredN').textContent = Math.round(e.strain * 100) + '%';
    });
  };
  /* the party beside the lake after the ultra marathon. Without the medal it is a preview. */
  const ultraParty = () => {
    const r = me(),
      t0 = performance.now(),
      a = ULTRA_PRIZE,
      has = !!r.train.ultra,
      len = songLen(PARKSONGS.ultraparty);
    if ($('finale').hidden) backTo = document.activeElement;
    $('finale').hidden = false;
    showFinFace(r);
    $('finale').setAttribute('aria-label', 'Ultra marathon party at Mount Fuji');
    cancelAnimationFrame(finFrame);
    stopMusic();
    hushBand(0.03);
    $('finT').textContent =
      (has
        ? `${r.name} ran ${ULTRA.km} km, and won the ${a.name} and the ${a.outfit} outfit. Time to eat!`
        : `Preview only. Finish the ultra marathon to win the ${a.name} and the ${a.outfit} outfit.`) +
      ' This is a make-believe party for the game.';
    $('finX').textContent = 'Arigato! Goodbye';
    jakeReady();
    let called = -1;
    const lk = {
      ...look(r),
      vest: a.vest,
      shorts: a.kit.short,
      socks: a.kit.sock,
      hat: { style: a.kit.hat.style, c: a.kit.hat.c },
      glasses: { style: a.kit.glass.style, c: a.kit.glass.c },
    };
    if (!calm) tapeStart('race-ultraparty', true);
    const tick = now => {
      if ($('finale').hidden) return;
      const t = calm ? 9 : Math.max(0, now - t0) / 1000;
      if (!calm) {
        if (t < 90) keepPlaying('song', t, len, 9000, 0.5, songBar('ultraparty'));
        else hushBand(0.6);
      }
      {
        const b = t / (len / 4),
          n = Math.floor(b / 16),
          at = b % 16;
        if (!calm && t < 90 && n > called && at > (n % 2 ? 11 : 2)) {
          called = n;
          jakeCalls(n % 2 ? 'run' : 'scran');
        }
      }
      drawUltraParty($('finCv'), t, r.name, lk, len / 4, has);
      if (!calm) finFrame = requestAnimationFrame(tick);
    };
    document.fonts.ready.then(() => {
      cancelAnimationFrame(finFrame);
      finFrame = requestAnimationFrame(tick);
    });
    $('finX').focus();
  };
  const ultraEnd = (g, still) => {
    if (g.master) return masterEnd(g, still);
    hushBand();
    const r = S.runners[g.id];
    if (!r) return;
    const T = ULTRA,
      e = g.e,
      ok = e.end === 'done',
      time = e.clock(),
      before = fitness(r),
      p = profileOf(r),
      el = $('trEnd'),
      won1 = ok && !g.fun && !r.train.ultra,
      old = r.ultraBest || 0,
      n = e.count;
    if (ok && !g.practice) {
      if (!still) r.ultraBest = old ? Math.min(old, time) : time;
      if (won1) {
        r.train.ultra = 1;
        delete r.owedUltra;
        offerKit(r, ULTRA_PRIZE);
      }
      save(r);
    }
    $('trCard').hidden = $('ulPad').hidden = $('trStop').hidden = true;
    const again = g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.',
      tip = {
        energy:
          'eat when the Food button flashes, and start early. It is much easier to stay full than to fill up from empty',
        water:
          'water runs out fastest, and in the midday sun it runs out faster still. Drink as soon as the button flashes',
        salt: 'every drink washes out a little salt, so take a tablet when the Salt meter gets low',
      };
    const how = still
      ? ''
      : `<table><tr><th>How you did</th><th></th></tr><tr><td>Time at a steady pace</td><td class="t">${pct(e.score())}</td></tr><tr><td>Drinks</td><td class="t">${n.water}</td></tr><tr><td>Food from Jake’s bag</td><td class="t">${n.food}</td></tr><tr><td>Salt tablets</td><td class="t">${n.salt}</td></tr><tr><td>Toilet stops</td><td class="t">${n.loo}</td></tr></table>`;
    el.innerHTML = ok
      ? `<div class="olyMedal">${ultraBadge(true)}</div>${still ? '' : `<p>Your time</p><div class="big time">${hms(time)}</div>`}<h2>You ran ${T.km} km to Mount Fuji!</h2>${how}${won1 ? `<div class="big pb">You won the medal!</div>${chTable(p, r)}<p>Your aerobic base is stronger, and you are ${secsWord(before - fitness(r))} faster in every race from now on. You also won the <b>${ULTRA_PRIZE.name}</b> and the <b>${ULTRA_PRIZE.outfit} outfit</b>, with two swords on your back. It is under Prizes in the shop.</p>` : g.practice ? `<p><b>That was practice, so nothing has changed.</b>${r.train.ultra ? '' : ultraOpen(r) ? ' To win the medal, run it from the shop.' : ` The real one in the shop unlocks after ${T.blocks} long run blocks.`}</p>` : still ? '' : `<p>${old && time < old ? `A new best time! It was ${hms(old)}.` : `Your best time is ${ultraTime(r)}.`}</p>`}`
      : `<h2>You flat-lined at ${Math.floor(e.km)}\u00a0km</h2><p>You were ${ULTRA_EMPTY[e.why]} for too long. Jake got you a blanket and some hot soup, and you will be fine.</p>${how}<p><b>${g.practice ? 'This was only practice.' : 'No prize this time.'}</b> ${again}</p><p class="small">Tip: ${tip[e.why]}.</p>`;
    el.innerHTML += `<div class="row" style="justify-content:center">${ok ? '<button class="go" id="trParty">Go to the “Scran to Japan” feast</button>' : ''}<button ${ok ? '' : 'class="go" '}id="trAgain">${ok ? 'Run it again' : 'Try again'}</button><button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    el.style.pointerEvents = 'none';
    setTimeout(() => (el.style.pointerEvents = ''), 1000);
    el.hidden = false;
    $('trShout').textContent = ok ? 'High five with Jake. What a day!' : 'Rest up. You will get there next time.';
    el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    if (ok) $('trParty').onclick = ultraParty;
    if (won1) {
      ultraParty();
      backTo = $('trParty');
    }
    $('trAgain').onclick = () => openUltra(g.practice);
    $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
  };
  /* ---------- Man v Horse ----------
   22 miles over the Welsh hills against three horses. Pick the clear line, get out of the way of the horses, and choose when to surge. The race is worked out by makeHorse in horse.js. Anybody can enter. Until HORSE.from it is only in the practice list on the settings page. */
  const horseTime = r => (r.horseBest ? hms(r.horseBest) : ''),
    horsePot = r => Math.min(HORSE.pot[2], HORSE.pot[0] + HORSE.pot[1] * (r.horseTries || 0));
  const horseShelf = r => {
    const T = HORSE,
      did = r.train.horse,
      paid = r.owedHorse,
      q = {
        id: 'horse',
        open: true,
        did,
        paid,
        cost: T.cost,
        rule: '',
        goals: [],
        pass: [`${TICK} Open to everybody`, 'You only need the points to enter'],
      };
    return `<div class="shelf"><h2>Man v Horse</h2><p class="small">Can a runner beat a horse? You get a 15 minute start in a ${T.miles} mile race over the Welsh hills. Then three horses come after you. It is based on a real race that has been held in Wales since 1980.</p>${chBuilds(r, 'horse')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="horse" data-id="wales" ${did || paid || r.pts >= T.cost ? '' : 'disabled'}>${chPic(r, q, horsePic())}${did ? 'Race the horses again' : 'Race the horses'}<small>Find the best line through bogs, rivers and rocks, get out of the way when you hear hooves, and save your surges for the right moment.</small><small class="good"><b>${did ? `You beat all three horses!${r.horseBest ? ` Your best time is ${horseTime(r)}` : ''}` : `Beat all three horses to boost your fitness for good, and win the golden horseshoe, a racing outfit with horse ears, and a jackpot of ${horsePot(r)} points`}</b></small>${!did && r.horseTop ? `<small>${horseSoFar(r)}</small>` : ''}<small class="${paid && !did ? 'junk' : ''}">${did ? 'Free' : paid ? '<b>Already paid for. Try again</b>' : T.cost + ' points, and then every try is free'}</small></button></div></div>`;
  };
  const horseSoFar = r =>
    r.horseTop === 4 ? 'Best so far: all three horses got away' : `Best so far: beat ${4 - r.horseTop} of the 3 horses`;
  const openHorse = practice => {
    const r = me();
    if (!r || (!practice && (!HORSE_ON || (!r.train.horse && !r.owedHorse && r.pts < HORSE.cost)))) return;
    const g = { practice, kind: 'horse', id: r.id, fun: practice || !!r.train.horse };
    go('home');
    session = g;
    go('track');
  };
  const horseBrief = (g, r) => {
    const T = HORSE,
      free = g.fun || r.owedHorse,
      k = (f, n) =>
        `<span><canvas width="120" height="96" data-ho="${f}" aria-hidden="true"></canvas><em>${n}</em></span>`;
    $('trCv').setAttribute('aria-label', 'Your runner on a hill path in Wales, with horses and riders');
    $('trH').textContent = g.practice ? 'Man v Horse practice' : 'Man v Horse';
    $('trWhere').textContent = 'Llanwrtyd Wells, Wales';
    $('trShout').textContent = 'The square is packed. Behind you, three horses are waiting.';
    $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
    $('trCard').hidden = false;
    $('trCard').innerHTML =
      `<h2>You against three horses</h2><p style="margin:6px 0 12px">You get a <b>15 minute start</b> in a ${T.miles} mile race. Then the horses set off after you. Get home before all three of them to win. It takes about two minutes to play.</p>${chBuilds(r, 'horse', g.practice)}
    <div class="keyTip"><h3>Look ahead and pick your line</h3><p>There are <b>three lines</b> to run on, and one of them is always clear. Move early, before you reach the trouble.</p><p><b>Red HORSE! sign:</b> a horse is coming up behind you <b>on your line</b>. Get out of the way, or it will knock you off your stride.</p></div>
    <div class="how"><p><b>1. Use Up and Down to change lines.</b><span class="byKey"> Keys: <kbd>↑</kbd> and <kbd>↓</kbd>.</span></p><div class="hoKey">${k('rock', 'Trips you')}${k('gorse', 'Trips you')}${k('sheep', 'Trips you')}${k('log', 'Trips you')}</div><p>Bog and deep water halve your speed. In the rivers, stay on the stepping stones.</p>
    <p style="margin-top:10px"><b>2. Press Surge for a burst of speed.</b><span class="byKey"> Key: <kbd>→</kbd> or the space bar.</span> Each surge uses up some of your legs, so do not waste one in a bog. The dots on the button show how many you have left.</p><div class="hoKey">${k('black', '<b>Black bucket:</b> for runners. Fresh legs!')}${k('yellow', '<b>Yellow bucket:</b> for the horses. No use to you')}</div>
    <p style="margin-top:10px"><b>3. Know where a runner can win.</b> Horses are much faster on open ground. You can gain on them in the <b>bogs</b>, in the <b>rivers</b> and on the <b>rocky descent</b>. They also have to stop halfway for a <b>vet check</b>, and that is your big chance.</p></div>
    <h3 style="margin:16px 0 6px">It really happens</h3><p>The race began in 1980, after two men argued in a pub about whether a man could beat a horse over a long distance. No runner won until 2004. Then Huw Lobb beat every horse and won £25,000, because the prize grew by £1,000 every year that nobody did it. Runners have won only a few times since.</p>
    <p style="margin-top:8px"><b>Your jackpot grows too.</b> ${r.train.horse ? 'You have already won it!' : `It stands at <b>${horsePot(r)} points</b>, and goes up by ${T.pot[1]} each time the horses beat you, up to ${T.pot[2]}.`}${g.practice ? ' Practice does not count.' : ''}</p>
    <p class="small" style="margin:12px 0 0">In the real race, each time counts from when that runner or horse sets off. Here it is simpler: the first one home wins. The horses, the riders and the exact course are made up, and the race is not connected with the game. </p>
    <p style="margin:12px 0 0"><b>Song:</b> “Feed the Beasts” by <b>Hakim Mendjeli</b>, made with Suno.</p>
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and nothing you win here is kept.' : g.fun ? `You have already beaten the horses, so this is free.${r.horseBest ? ` Your best time is ${horseTime(r)}. Can you beat it?` : ''}` : r.owedHorse ? 'You have already paid, so this try is free.' : `It costs ${T.cost} points once, and after that every try is free.`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Go to the start line' : `Enter the race for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    $('trCard')
      .querySelectorAll('[data-ho]')
      .forEach(v => {
        const c = v.getContext('2d');
        c.scale(2, 2);
        c.lineCap = c.lineJoin = 'round';
        HO_ART[v.dataset.ho](c, 30, 41, 0.95, 1, 4);
      });
    $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
    $('trGo').onclick = () => runHorse(g);
    warmUp('race-horse');
    songReady('horse');
    const lk = look(r),
      e = makeHorse();
    e.off = true;
    animate(t => {
      const { c, w } = fit($('trCv')),
        d = 500 + ((t * 170) % 16000),
        n = e.cols.filter(q => q.a <= d + 60).pop();
      e.me.d = d;
      e.me.row += ((n ? n.line : 1) - e.me.row) * 0.14;
      e.t = t;
      e.horses.forEach((h, i) => {
        h.d = d + [230, 420, -260][i] + Math.sin(t * 0.5 + i * 2) * 60;
        h.row += ((n ? [0, 2, 1][n.line] : 0) - h.row) * 0.05;
        h.v = 1;
        h.wait = 0;
      });
      drawHorseRace(c, w, hoX(w), e, { legs: t * 8, look: lk, pose: 'run', tm: t });
    });
  };
  const HORSE_SAYS = {
      rock: 'You tripped on a rock!',
      gorse: 'Ouch! Gorse is very prickly.',
      log: 'You tripped over a log!',
      sheep: 'Baa! You ran into a sheep.',
    },
    HORSE_WAY = {
      climb: 'A long climb. Horses love this, so keep a clear line.',
      bog: 'Bog! Keep to the green grass.',
      river: 'A river! Follow the stepping stones.',
      top: 'Halfway! The horses have to stop here for the vet.',
      wood: 'Into the forest. Watch out for logs!',
      down: 'Steep and rocky. This is where you can beat a horse!',
      field: 'The home fields! Give it everything you have left!',
    };
  const runHorse = g => {
    const r = me(),
      T = HORSE;
    if (g !== session || g.over || g.tap || (!g.practice && !HORSE_ON)) return;
    if (!g.fun && !r.owedHorse) {
      if (r.pts < T.cost) return go('shop');
      keepOld(r);
      r.pts -= T.cost;
      r.owedHorse = 1;
      save(r);
    }
    const e = (g.e = makeHorse());
    if (calm) {
      g.over = true;
      return horseEnd(g, true);
    }
    tapeStart('race-horse');
    const lk = { ...look(r), track: {} },
      feet = { U: $('hoUp'), N: $('hoDown'), D: $('hoGo') },
      pips = $('hoPips').children;
    let state = 'set',
      t = -COUNT_SECS,
      legs = 0,
      was = 0,
      said = '',
      hush = 0,
      stop = 0,
      last = '',
      place = 0,
      way = 0,
      told = 0,
      hoof = 0,
      ahead = 1,
      wants = null,
      lastPip = -1;
    $('trCard').hidden = $('trWhere').hidden = true;
    $('hoPad').hidden = $('trStop').hidden = false;
    $('hoPad').focus({ preventScroll: true });
    showPic();
    const say = (words, secs = 0) => {
        if (words !== said) $('trShout').textContent = said = words;
        hush = t + secs;
      },
      count = countIn(words => say(words, words === 'Go!' ? 0.9 : 0));
    g.tap = foot => {
      if (!feet[foot]) return;
      feet[foot].classList.add('down');
      setTimeout(() => feet[foot].classList.remove('down'), 90);
      if (state !== 'run') return;
      if (foot === 'D') {
        const k = e.go();
        if (k === 'surge') beep([392, 523, 784], 'square', 0.05);
        else if (k === 'empty') {
          beep([200, 170], 'sine', 0.08);
          say('Your legs are empty! Look for a black bucket.', 1.4);
        }
      } else if (e.move(foot === 'U' ? -1 : 1)) beep([foot === 'U' ? 420 : 340], 'sine', 0.04);
    };
    g.peek = () => ({
      state,
      t,
      d: e.me.d,
      line: e.line,
      row: e.me.row,
      legs: e.legs,
      on: e.on,
      near: e.near && { line: e.near.line, gap: e.me.d - e.near.d },
      place: e.place(),
      count: { ...e.count },
      way: T.way[hoWay(e.me.d)][1],
    });
    animate(tm => {
      if (g.over) return false;
      const dt = Math.min(0.1, tm - was);
      was = tm;
      t += dt;
      count(tm);
      if (state === 'set' && t >= 0) {
        state = 'run';
        say('Out of the square and into the hills!', 2);
      }
      if (state === 'run') {
        e.step(dt);
        const n = hoWay(e.me.d);
        if (n !== way) {
          way = n;
          beep([523, 659], 'triangle', 0.09);
          say(HORSE_WAY[T.way[n][1]], 2.2);
        }
        for (const q of e.news.splice(0)) {
          const h = e.horses[+q.slice(-1)];
          if (q === 'off') {
            beep([392, 392, 523], 'sawtooth', 0.16);
            say('15 minutes are up. The horses are off!', 2.4);
          } else if (q.startsWith('horse')) {
            beep([880, 880], 'square', 0.07);
            say(`Horse! ${h.name} is coming up behind you!`, 1.8);
          } else if (HORSE_SAYS[q]) {
            beep([220, 160], 'triangle', 0.1);
            say(HORSE_SAYS[q], 1.3);
          } else if (q === 'bump') {
            beep([180, 140, 110], 'sawtooth', 0.08);
            say('You did not get out of the way! That cost you time.', 1.8);
          } else if (q === 'bog') {
            beep([130, 100], 'sine', 0.1);
            if (t > hush) say('You are in the bog! Get back on the grass.', 1);
          } else if (q === 'water') {
            beep([300, 240, 360], 'sine', 0.04);
            if (t > hush) say('Splash! Get back on the stones.', 1);
          } else if (q === 'black') {
            beep([660, 880, 1100], 'sine', 0.05);
            say('A cold sponge. Fresh legs!', 1.2);
          } else if (q === 'yellow') {
            beep([330, 300], 'sine', 0.06);
            if (t > hush) say('That yellow bucket is for the horses!', 1.2);
          } else if (q === 'flow') {
            beep([784, 988, 1175], 'sine', 0.05);
            say(`${e.run} clean in a row! That saves your legs.`, 1.4);
          } else if (q.startsWith('vetted')) say(`${h.name} passes the vet check, and is off again!`, 1.8);
          else if (q.startsWith('vet')) say(`${h.name} stops for the vet check. Go, go, go!`, 2);
        }
        const p = e.place();
        if (e.off && p !== ahead && e.me.d > 200) {
          if (t > hush - 0.6)
            say(
              p < ahead
                ? p === 1
                  ? 'You are in the lead!'
                  : 'You passed a horse!'
                : 'A horse has gone past. Stay with it!',
              1.6,
            );
          ahead = p;
        }
        /* hooves, faster and closer */ const by = Math.min(
          ...e.horses.filter(h => e.off && !h.wait && !h.done).map(h => Math.abs(h.d - e.me.d)),
        );
        if (by < 420 && t > hoof) {
          hoof = t + (by < 200 ? 0.36 : 0.5);
          beep(by < 200 ? [92, 74, 84] : [74, 62], 'triangle', 0.07);
        }
        if (t > hush && t - told > 6) {
          told = t;
          const fr = e.horses.filter(h => !h.done && h.d > e.me.d).length;
          say(
            !e.off
              ? 'Build a lead while you can.'
              : !fr
                ? 'You are in the lead. Keep a clear line!'
                : fr === 3
                  ? 'All three are in front. Bogs and rocks are your chance!'
                  : `${fr === 1 ? 'One horse' : 'Two horses'} in front. You can catch up!`,
            1.6,
          );
        }
        if (e.end) {
          place = e.place();
          state = 'done';
          stop = tm;
          $('hoPad').hidden = $('trStop').hidden = true;
          say(
            place === 1
              ? `INCREDIBLE! ${r.name} has beaten all three horses!`
              : place === 4
                ? 'All three horses got home first this time.'
                : `${r.name} beats ${place === 2 ? 'two horses' : 'one horse'}, but ${place === 2 ? 'one' : 'two'} got home first.`,
          );
          beep(place === 1 ? [523, 659, 784, 1047, 1319] : [523, 494, 440], 'triangle', 0.16);
        }
      }
      const after = stop ? tm - stop : 0;
      if (stop) {
        hushBand(0.6);
        e.after(dt);
        if (after > 3.6) {
          g.over = true;
          return (horseEnd(g), false);
        }
      } else if (t >= 0) playSong('horse', t);
      const { c, w } = fit($('trCv')),
        X = hoX(w);
      if (state !== 'set') legs += dt * (stop ? 8 : 9.4 * Math.max(0.45, e.me.v));
      lk.mood = e.legs < T.surge.cost && state === 'run' ? 'weary' : null;
      drawHorseRace(c, w, X, e, {
        legs,
        look: lk,
        pose: state === 'set' ? 'rest' : stop && after > 0.7 && place === 1 ? 'win' : 'run',
        tm,
      });
      if (lk.mood) drawSweat(c, X + 8, hoRow(e.me.row) - 118, tm);
      const now = stop ? place : e.place();
      drawHorseMap(c, 10, 10, w - 146, e, tm);
      box(c, w - 128, 10, 118, 56, '#150a1be0', 12);
      OLY_TEXT(
        c,
        e.off || stop ? `${olyNth(now)} of 4` : `${Math.max(0, Math.ceil(15 - (e.t / T.late) * 15))} min start`,
        w - 69,
        37,
        27,
        now === 1 ? '#ffd23d' : '#fff',
        106,
      );
      OLY_TEXT(c, hms(e.clock()), w - 69, 59, 19, '#eaff3d');
      {
        const s = stop ? '' : songWords('horse', t);
        if (s) {
          c.font = `800 22px ${HO_FONT}`;
          const wide = Math.min(w - 20, c.measureText(s).width + 32);
          box(c, w / 2 - wide / 2, 74, wide, 30, '#eaff3d', 15);
          OLY_TEXT(c, s, w / 2, 96, 22, '#24102f', wide - 18);
        }
      }
      const h = state === 'run' && e.near,
        gap = h ? e.me.d - h.d : 0;
      if (h && gap > 60) drawHorseCall(c, hoRow(h.line), 1, tm, h.line === e.line);
      if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
      const on = state === 'run',
        full = Math.min(4, Math.floor(e.legs / T.surge.cost + 1e-6)),
        danger = !!(h && h.line === e.line && gap > 60);
      if (full !== lastPip) {
        lastPip = full;
        [...pips].forEach((p, i) => p.classList.toggle('on', i < full));
        $('hoGo').classList.toggle('none', !full);
      }
      feet.U.disabled = e.line === 0 && on;
      feet.N.disabled = e.line === 2 && on;
      feet.U.classList.toggle('due', danger && e.line > 0);
      feet.N.classList.toggle('due', danger && e.line < 2);
      feet.D.classList.toggle('lit', on && e.surge > 0);
      const word = !on
        ? 'Get ready'
        : danger
          ? 'Get out of the way!'
          : e.bump > 0
            ? 'Bumped!'
            : e.trip > 0
              ? 'Tripped!'
              : e.on === 'bog'
                ? 'In the bog!'
                : e.on === 'water'
                  ? 'In the water!'
                  : e.surge > 0
                    ? 'Surging!'
                    : e.run > 7
                      ? `${e.run} clean in a row!`
                      : 'Clear line';
      if (word !== last) {
        $('hoWord').textContent = last = word;
        $('hoWord').classList.toggle('warn', danger || (/!$/.test(word) && !/Surg|clean/.test(word)));
      }
      const front = Math.max(...e.horses.map(q => q.d)),
        diff = Math.max(1, Math.round(((Math.abs(front - e.me.d) / T.speed) * T.clock) / 60));
      const rate = !e.off
        ? 'The horses are waiting'
        : front > e.me.d
          ? `${diff} min behind the first horse`
          : `${diff} min ahead of the horses`;
      if (rate !== wants) $('hoRate').textContent = wants = rate;
      $('hoLegs').style.width = e.legs * 100 + '%';
      $('hoLegsN').textContent = Math.round(e.legs * 100) + '%';
      $('hoDist').style.width = Math.min(100, (e.me.d / hoLong) * 100) + '%';
      $('hoDistN').textContent = `${Math.min(T.miles, e.me.d / T.mile).toFixed(1)} of ${T.miles} miles`;
    });
  };
  const horseParty = () => {
    const r = me(),
      t0 = performance.now(),
      a = HORSE_PRIZE,
      has = !!r.train.horse;
    if ($('finale').hidden) backTo = document.activeElement;
    $('finale').hidden = false;
    showFinFace(r);
    $('finale').setAttribute('aria-label', 'Man v Horse feast in the square');
    cancelAnimationFrame(finFrame);
    stopMusic();
    hushBand(0.03);
    songReady('horseparty');
    $('finT').textContent =
      (has
        ? `${r.name} beat three horses over ${HORSE.miles} miles, and won the golden horseshoe. Now it is time to feed the beasts!`
        : 'Preview only. Beat all three horses in Man v Horse to win the golden horseshoe.') +
      ' This is a make-believe feast for the game. Song: “Feed the Beasts” by Hakim Mendjeli.';
    $('finX').textContent = 'Leave the feast';
    const lk = {
        ...look(r),
        vest: a.vest,
        shorts: a.kit.short,
        socks: a.kit.sock,
        hat: { style: a.kit.hat.style, c: a.kit.hat.c },
        glasses: null,
      },
      beat = 60 / 96.9;
    if (!calm) tapeStart('race-horseparty', true);
    let from = null;
    const tick = now => {
      if ($('finale').hidden) return;
      const f = SONG_FILES.horseparty;
      /* the feast waits a moment for the song */ if (
        from === null &&
        (calm || S.mute || f.buf || viaTape() || now - t0 > 3500)
      )
        from = now;
      const t = calm ? 9 : from === null ? 0 : Math.max(0, now - from) / 1000;
      if (!calm && from !== null) {
        if (t < f.len + 60) playSong('horseparty', t);
        else hushBand(0.6);
      }
      drawHorseParty(
        $('finCv'),
        calm ? 9 : (now - t0) / 1000,
        r.name,
        lk,
        beat,
        has,
        calm ? '' : songWords('horseparty', t),
        calm,
      );
      if (!calm) finFrame = requestAnimationFrame(tick);
    };
    document.fonts.ready.then(() => {
      cancelAnimationFrame(finFrame);
      finFrame = requestAnimationFrame(tick);
    });
    $('finX').focus();
  };
  const horseEnd = (g, still) => {
    if (g.master) return masterEnd(g, still);
    hushBand();
    const r = S.runners[g.id];
    if (!r) return;
    const T = HORSE,
      e = g.e,
      place = still ? 1 : e.place(),
      won = place === 1,
      time = e.clock(),
      p = profileOf(r),
      el = $('trEnd'),
      won1 = won && !g.practice && !r.train.horse,
      pot = horsePot(r),
      old = r.horseBest || 0,
      n = e.count;
    if (!g.practice) {
      r.horseTop = Math.min(r.horseTop || 4, place);
      if (won && !still) r.horseBest = old ? Math.min(old, time) : time;
      if (won1) {
        r.train.horse = 1;
        delete r.owedHorse;
        r.pts += pot;
        r.earned += pot;
        offerKit(r, HORSE_PRIZE);
      } else if (!won && !r.train.horse) r.horseTries = (r.horseTries || 0) + 1;
      save(r);
    }
    $('trCard').hidden = $('hoPad').hidden = $('trStop').hidden = true;
    const table = still ? null : e.table(),
      first = table && table.find(q => !q.me),
      gapS = table ? Math.abs(first.t - table.find(q => q.me).t) : 0;
    const tip =
      n.bumps > 1
        ? 'when the red HORSE! sign shows, change lines straight away. A bump costs you more than a trip'
        : n.trips > 5
          ? `you tripped ${n.trips} times. Look at the right-hand side of the screen, and move as soon as you see something on your line`
          : n.wet > 5
            ? 'you spent a lot of time in bog and deep water. Look for where the grass or the stones go next, and move just as they change'
            : n.surges < 9
              ? `you only used ${plural(n.surges, 'surge')}. Your legs come back slowly all the time, so do not save them for too long`
              : 'you were very close! Surge on the rocky descent and in the home fields, and pick up more black buckets';
    el.innerHTML = `${won ? `<div class="olyMedal">${horseBadge(true)}</div>` : ''}<h2>${won ? 'You beat the horses!' : place === 4 ? 'The horses won this time' : `You beat ${place === 2 ? 'two horses' : 'one horse'}!`}</h2>${still ? '' : `<p>${won ? `${esc(r.name)} got home <b>${mmss(gapS)}</b> before ${HO_LOOKS[first.who].name}, in <b>${hms(time)}</b>.` : `${HO_LOOKS[first.who].name} got home <b>${mmss(gapS)}</b> before you. You need to beat all three to win.`}</p><table class="olyTable"><tr><th>Place</th><th></th><th>Time</th></tr>${table.map((q, i) => `<tr${q.me ? ' class="mine"' : ''}><td>${i + 1}</td><td>${q.me ? esc(r.name) : HO_LOOKS[q.who].name}<br><small>${q.me ? 'Runner' : 'Horse and rider'}</small></td><td class="t">${hms(Math.round(q.t))}</td></tr>`).join('')}</table><table><tr><td>Clean running</td><td class="t">${pct(e.clean())}</td></tr><tr><td>Best clean run</td><td class="t">${e.best} in a row</td></tr><tr><td>Trips and bumps</td><td class="t">${n.trips + n.bumps}</td></tr><tr><td>Surges</td><td class="t">${n.surges}</td></tr><tr><td>Black buckets</td><td class="t">${n.black}</td></tr></table>`}
    ${g.practice ? `<p><b>That was practice, so nothing has changed.</b>${HORSE_ON ? (r.train.horse ? '' : ' The real one is in the shop.') : ` The real race opens on ${new Date(T.from + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.`}</p>` : won1 ? `<div class="big pb">You won the ${pot} point jackpot!</div>${chTable(p, r)}<p>You are ${secsWord(p.T - fitness(r))} faster in every race from now on. You also won the <b>golden horseshoe</b> and a <b>racing outfit with horse ears</b>. It is under Prizes in the shop.</p>` : won ? `<p>${old && time < old ? `A new best time! It was ${hms(old)}.` : `Your best time is ${horseTime(r)}.`}</p>` : r.train.horse ? '' : `<p><b>The jackpot has grown to ${horsePot(r)} points.</b></p>`}${won || still ? '' : `<p><b>What to try next time:</b> ${tip}.</p><p>${g.practice || g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.'}</p>`}
    <div class="row" style="justify-content:center">${won ? '<button class="go" id="trParty">Go to the feast</button>' : ''}<button ${won ? '' : 'class="go" '}id="trAgain">${won ? 'Race again' : 'Try again'}</button><button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    el.style.pointerEvents = 'none';
    setTimeout(() => (el.style.pointerEvents = ''), 1000);
    el.hidden = false;
    $('trShout').textContent = won
      ? 'What a race! The whole town is cheering.'
      : 'A pat on the nose for the horses. You will get them next time.';
    el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    $('trAgain').onclick = () => openHorse(g.practice);
    $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
    if (won) {
      $('trParty').onclick = horseParty;
      if (viaTape() && !S.mute) makeTape('race-horseparty');
      horseParty();
      backTo = $('trParty');
    }
  };
  /* ---------- Race the Tube ----------
   A flat-out sprint from one station to the next, to get back on the same train. Tap Run as fast as you can, shout at people who can hear you, and dodge everything else. The race is worked out by makeTube in tube.js. Anybody can enter. Until TUBE.from it is only in the practice list on the settings page. */
  const tubeSecs = n => `${(n / 10).toFixed(1)} seconds`,
    tubeOpens = () => {
      const d = new Date(TUBE.from);
      return `${d.getHours() === 12 ? 'midday' : d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} on ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}`;
    };
  const tubeShelf = r => {
    const T = TUBE,
      did = r.train.tube,
      paid = r.owedTube,
      q = {
        id: 'tube',
        open: true,
        did,
        paid,
        cost: T.cost,
        rule: '',
        goals: [],
        pass: [`${TICK} Open to everybody`, 'You only need the points to enter'],
      };
    return `<div class="shelf"><h2>Race the Tube</h2><p class="small">Jump off a train at Mansion House, sprint ${T.metres} metres to Cannon Street, and get back on the same train before the doors shut. You have ${T.clock} seconds. It is based on a real race in London.</p>${chBuilds(r, 'tube')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="tube" data-id="london" ${did || paid || r.pts >= T.cost ? '' : 'disabled'}>${chPic(r, q, tubePic())}${did ? 'Race the tube again' : 'Race the tube'}<small>Tap as fast as you can, shout at the tourists, dodge the suitcases, and run down an escalator that is going the wrong way.</small><small class="good"><b>${did ? `You beat the tube!${r.tubeBest ? ` Your best time is ${tubeSecs(r.tubeBest)}` : ''}` : 'Catch the train to boost your fitness for good, and win a golden train ticket, a rush hour outfit with a head camera, and a party on the train'}</b></small><small class="${paid && !did ? 'junk' : ''}">${did ? 'Free' : paid ? '<b>Already paid for. Try again</b>' : T.cost + ' points, and then every try is free'}</small></button></div></div>`;
  };
  const openTube = practice => {
    const r = me();
    if (!r || (!practice && (!TUBE_ON || (!r.train.tube && !r.owedTube && r.pts < TUBE.cost)))) return;
    const g = { practice, kind: 'tube', id: r.id, fun: practice || !!r.train.tube };
    go('home');
    session = g;
    go('track');
  };
  const tubeBrief = (g, r) => {
    const T = TUBE,
      free = g.fun || r.owedTube,
      k = (f, n) =>
        `<span><canvas width="176" height="184" data-tu="${f}" aria-hidden="true"></canvas><em>${n}</em></span>`;
    $('trCv').setAttribute(
      'aria-label',
      'Your runner sprinting along a London street, with a train in the tunnel underneath',
    );
    $('trH').textContent = g.practice ? 'Race the Tube practice' : 'Race the Tube';
    $('trWhere').textContent = 'London';
    $('trShout').textContent = 'Your friend is staying on the train with a camera. You are not.';
    $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
    $('trCard').hidden = false;
    $('trCard').innerHTML =
      `<h2>You against the train</h2><p style="margin:6px 0 12px">The doors open at Mansion House, and you jump off. Get to Cannon Street and back on the <b>same train</b>, through the <b>same doors</b>, in <b>${T.clock} seconds</b>. It takes about 40 seconds to play, flat out.</p>${chBuilds(r, 'tube', g.practice)}
    <div class="keyTip"><h3>Fast thumbs, clear head</h3><p>Hit the two <b>Run</b> buttons as fast as you can, the whole way. But a crash costs you far more than a slow second, so <b>read the signs</b>.</p></div>
    <div class="how"><p><b>1. Tap Run, Run, Run!</b><span class="byKey"> Keys: <kbd>←</kbd> and <kbd>→</kbd>.</span> Use both thumbs. The faster you tap, the faster you go.</p>
    <p style="margin-top:10px"><b>2. Shout at people who can hear you.</b><span class="byKey"> Key: <kbd>↑</kbd>.</span> They leap out of the way.</p><div class="hoKey tuKey">${k('map', 'Shout!')}${k('selfie', 'Shout!')}${k('school', 'Shout!')}</div>
    <p style="margin-top:10px"><b>3. Dodge anything that cannot.</b><span class="byKey"> Key: <kbd>↓</kbd>.</span> Wait until you are close. Shouting does not work on headphones or suitcases!</p><div class="hoKey tuKey">${k('phones', 'Dodge!')}${k('case', 'Dodge!')}${k('wet', 'Dodge!')}</div>
    <p style="margin-top:10px"><b>4. At the gates and at the train, press either one.</b> Both buttons turn into <b>Tap card</b>, and then <b>Jump on!</b></p>
    <p style="margin-top:10px"><b>Clean runs make you faster.</b> Every person and suitcase you get past without a crash adds to your speed. A crash costs you half of it.</p></div>
    <h3 style="margin:16px 0 6px">Somebody really did it</h3><p>In 2014 James Heptonstall got off a Circle line train at Mansion House, while his friend Noel Carroll stayed on board and filmed. He ran ${T.metres} metres, with 75 steps and two sets of ticket gates, and jumped back on at Cannon Street about 80 seconds later. The passengers clapped, and millions of people have watched the film.</p>
    <p class="small" style="margin:12px 0 0"><b>This one is only for the game.</b> Please do not run in stations or on escalators, because you could hurt yourself or somebody else. The stations are simplified, the escalators and the people are made up, and the race is not connected with the real one or with London’s trains.</p>
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and nothing you win here is kept.' : g.fun ? `You have already beaten the tube, so this is free.${r.tubeBest ? ` Your best time is ${tubeSecs(r.tubeBest)}. Can you beat it?` : ''}` : r.owedTube ? 'You have already paid, so this try is free.' : `It costs ${T.cost} points once, and after that every try is free.`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Get ready at the doors' : `Enter the race for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    $('trCard')
      .querySelectorAll('[data-tu]')
      .forEach((v, i) => {
        const c = v.getContext('2d');
        c.scale(1.15, 1.15);
        c.lineCap = c.lineJoin = 'round';
        TU_ART[v.dataset.tu](
          c,
          v.dataset.tu === 'selfie' ? 84 : v.dataset.tu === 'school' ? 56 : 76,
          152,
          1,
          1.4,
          i * 3 + 1,
        );
      });
    $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
    $('trGo').onclick = () => runTube(g);
    warmUp('race-tube');
    if (viaTape() && !S.mute) setTimeout(() => makeTape('race-tube').then(() => warmUp('race-tubeparty')), 500);
    const lk = look(r),
      e = makeTube();
    animate(t => {
      const { c, w } = fit($('trCv')),
        d = 2500 + ((t * 210) % 4600);
      e.d = d;
      e.t = 9 + ((t * 210) % 4600) / 260;
      e.v = 0.95;
      e.things.forEach(n => {
        if (n.x - d < 150 && n.x > d - 40 && !n.done) {
          n.done = 1;
          n.ok = true;
          n.at = e.t;
          if (n.need === 'shout') e.cry = e.t;
          else if (n.need === 'dodge') e.duckAt = t;
        } else if (n.x > d + 500) n.done = 0;
      });
      e.duck = e.duckAt && t - e.duckAt > 0.25 && t - e.duckAt < 0.85 ? 0.85 - (t - e.duckAt) : 0;
      drawTubeWorld(c, w, tuX(w), e, t, { legs: t * 10, look: lk, pose: 'run', words: Math.floor(d / 700) % 4 });
    });
  };
  const TUBE_WAY = {
    up: 'Up the escalator! People are blocking the fast side.',
    hall: 'Ticket gates ahead. Get your card ready!',
    steps: 'Steps! Keep those legs going.',
    street: 'You are out on the street. SPRINT!',
    stairs: 'Cannon Street! Down the steps!',
    wrong: 'It is going UP! Tap like mad or it will carry you back!',
    plat: 'The platform! Find the yellow doors!',
  };
  const runTube = g => {
    const r = me(),
      T = TUBE;
    if (g !== session || g.over || g.tap || (!g.practice && !TUBE_ON)) return;
    if (!g.fun && !r.owedTube) {
      if (r.pts < T.cost) return go('shop');
      keepOld(r);
      r.pts -= T.cost;
      r.owedTube = 1;
      save(r);
    }
    const e = (g.e = makeTube());
    if (calm) {
      g.over = true;
      return tubeEnd(g, true);
    }
    jakeReady();
    tapeStart('race-tube');
    const song = PARKSONGS.tube,
      lk = { ...look(r), track: {} },
      feet = { L: $('tuL'), R: $('tuR'), S: $('tuShout'), D: $('tuDodge') };
    let state = 'set',
      t = -COUNT_SECS,
      legs = 0,
      was = 0,
      said = '',
      hush = 0,
      stop = 0,
      last = '',
      way = 0,
      words = 0,
      ding = 0,
      mode = '',
      ahead = true,
      told = 0,
      rate = '';
    $('trCard').hidden = $('trWhere').hidden = true;
    $('tuPad').hidden = $('trStop').hidden = false;
    $('tuPad').focus({ preventScroll: true });
    showPic();
    const say = (s, secs = 0) => {
        if (s !== said) $('trShout').textContent = said = s;
        hush = t + secs;
      },
      count = countIn(s => say(s, s === 'Go!' ? 0.9 : 0));
    g.tap = foot => {
      if (!feet[foot]) return;
      feet[foot].classList.add('down');
      setTimeout(() => feet[foot].classList.remove('down'), 60);
      if (state !== 'run') return;
      if (foot === 'L' || foot === 'R') return void e.tap();
      const k = e.act(foot === 'S' ? 'shout' : 'dodge');
      if (k === 'shout' || k === 'nobody' || k === 'deaf') {
        words = (words + 1) % 4;
        jakeCalls('abcd'[words]);
      }
      if (k === 'shout') beep([660, 880], 'square', 0.05);
      else if (k === 'nobody') say('Nobody there yet. Wait for the sign!', 1);
      else if (k === 'deaf') {
        beep([220, 180], 'triangle', 0.1);
        say(
          e.next() && e.next().kind === 'phones'
            ? 'Headphones! They cannot hear you. DODGE!'
            : 'That cannot hear you. DODGE!',
          1.2,
        );
      } else if (k === 'dodge') beep([300, 460], 'sine', 0.05);
      else if (k === 'card') {
        beep([1320, 1760], 'square', 0.06);
        say('Beep! The gates fly open.', 1.2);
      } else if (k === 'early') say('Not yet! Wait until you are closer.', 0.8);
    };
    g.peek = () => {
      const n = e.next();
      return {
        state,
        t,
        d: e.d,
        v: e.v,
        cad: e.cad,
        flow: e.flow,
        run: e.run || 0,
        end: e.end,
        next: n && { need: n.need, kind: n.kind, far: n.x - e.d },
        way: T.way[tuWay(e.d)][1],
        count: { ...e.count },
      };
    };
    animate(tm => {
      if (g.over) return false;
      const dt = Math.min(0.1, tm - was);
      was = tm;
      t += dt;
      count(tm);
      if (state === 'set') {
        e.first = Math.max(0, Math.min(1, (t + 0.9) * 1.4));
        if (t >= 0) {
          state = 'run';
          say('GO! GO! GO!', 1.2);
        }
      }
      if (state === 'run') {
        e.step(dt);
        const n = tuWay(e.d);
        if (n !== way) {
          if (T.way[n][1] !== T.way[way][1] || T.way[n][1] !== 'street') {
            say(TUBE_WAY[T.way[n][1]], 1.7);
            beep([523, 659], 'triangle', 0.08);
          }
          way = n;
        }
        for (const q of e.news.splice(0)) {
          if (q === 'bump') {
            beep([200, 150, 110], 'sawtooth', 0.09);
            say('CRASH! You lost half your extra speed.', 1.2);
          } else if (q === 'gate') {
            beep([240, 180], 'sawtooth', 0.1);
            say('Clang! You forgot to tap your card.', 1.3);
          } else if (q === 'dodged') beep([520, 780], 'sine', 0.05);
          else if (q === 'past') say('Too far! Back to the yellow doors, and JUMP ON!', 1.2);
          else if (q === 'off') {
            beep([587, 494], 'triangle', 0.2);
            if (t > hush - 0.6) say('The train is moving! Race it!', 1.4);
          } else if (q === 'in') {
            beep([494, 587], 'triangle', 0.2);
            say('The train is at Cannon Street. The doors are open!', 1.6);
          }
        }
        const lead = e.d > tuTrain(e.t);
        if (lead !== ahead) {
          ahead = lead;
          if (t > 6 && t < T.train[1] && t > hush)
            say(lead ? 'You are in front of the train!' : 'The train is overtaking you, right under your feet!', 1.4);
        }
        if (e.t > T.train[2] - 6 && t > ding) {
          if (!ding) jakeCalls('doors');
          ding = t + (e.t > T.train[2] - 3 ? 0.28 : 0.5);
          beep([1175], 'square', 0.07);
        }
        if (t > hush && t - told > 5) {
          told = t;
          const left = Math.ceil(T.clock - e.clock());
          say(
            e.cad < 240
              ? 'Faster! Use both thumbs!'
              : e.flow >= T.flow[1] - 0.01
                ? 'You are flying! Stay clean!'
                : `${left} seconds until the doors shut!`,
            1.3,
          );
        }
        if (e.end) {
          state = e.end;
          stop = tm;
          $('tuPad').hidden = $('trStop').hidden = true;
          if (state === 'done') {
            say(`${r.name} IS ON THE TRAIN! With ${e.spare().toFixed(1)} seconds to spare!`);
            beep([523, 659, 784, 1047, 1319], 'triangle', 0.13);
          } else {
            say('The doors have shut. The train has gone.');
            beep([392, 330, 262], 'triangle', 0.2);
            jakeCalls('gap');
          }
        }
      }
      const after = stop ? tm - stop : 0;
      if (stop) {
        hushBand(0.5);
        e.t += dt;
        if (after > (state === 'done' ? 3 : 3.4)) {
          g.over = true;
          return (tubeEnd(g), false);
        }
      } else if (t >= 0) keepPlaying('song', t, songLen(song), 9000, 0.5, songBar('tube'));
      const { c, w } = fit($('trCv'));
      if (state === 'run' && t > T.train[0] - 1.2) e.first = Math.max(0, e.first - dt * 1.6);
      e.open = e.t < T.train[1] ? 0 : Math.max(0, Math.min(1, (e.t - T.train[1]) * 1.6, (T.train[2] + 0.25 - e.t) * 3));
      if (state !== 'set')
        legs += dt * (stop ? (state === 'done' ? 9 : 0) : e.v < 0.05 ? 4 : 5 + 8.5 * Math.min(1.2, e.v));
      lk.mood = e.trip > 0 || state === 'gone' ? 'weary' : null;
      drawTubeWorld(c, w, tuX(w), e, tm, {
        legs,
        look: lk,
        pose: state === 'set' ? 'rest' : state === 'gone' && after > 0.5 ? 'rest' : 'run',
        words,
        gone: e.leap && e.open < 0.3 && e.t - e.leap > 0.5,
      });
      const left = stop && state === 'gone' ? 0 : T.clock - e.clock(),
        hot = left < 18 && state === 'run';
      drawTubeMap(c, 10, 10, w - 118, e, tm);
      box(c, w - 100, 10, 90, 56, hot && (tm * 3) % 1 < 0.5 ? '#d3202f' : '#150a1be0', 12);
      OLY_TEXT(
        c,
        (stop && state === 'done' ? e.spare() : Math.max(0, left)).toFixed(left < 10 ? 1 : 0),
        w - 55,
        45,
        38,
        hot ? '#fff' : '#eaff3d',
        80,
      );
      OLY_TEXT(c, stop && state === 'done' ? 'to spare' : 'seconds left', w - 55, 60, 14, '#fff', 82);
      if (e.run > 3 && state === 'run') {
        box(c, 10, 72, 104, 26, '#ff9d2e', 13);
        OLY_TEXT(c, `${e.run} clean!`, 62, 91, 20, '#24102f', 92);
      }
      if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
      const n = state === 'run' ? e.next() : null,
        far = n ? n.x - e.d : 999,
        m = n && (n.need === 'card' || n.need === 'jump') && far < 420 ? n.need : '';
      if (m !== mode) {
        mode = m;
        feet.S.querySelector('b').textContent = m === 'card' ? 'Tap card' : m === 'jump' ? 'Jump on!' : 'Shout';
        feet.D.querySelector('b').textContent = m === 'card' ? 'Tap card' : m === 'jump' ? 'Jump on!' : 'Dodge';
        $('tuPad').classList.toggle('both', !!m);
      }
      const hit = n && (m ? far < T[m][1] : n.need === 'shout' ? far < T.shout[1] : far < 185);
      feet.S.classList.toggle('due', !!hit && (!!m || n.need === 'shout'));
      feet.D.classList.toggle('due', !!hit && (!!m || n.need === 'dodge'));
      const word =
        state !== 'run'
          ? 'Get ready'
          : hit
            ? m === 'card'
              ? 'Tap your card!'
              : m === 'jump'
                ? 'JUMP ON!'
                : n.need === 'shout'
                  ? 'SHOUT!'
                  : 'DODGE!'
            : e.trip > 0
              ? 'Crash!'
              : e.cad > T.need * 0.95
                ? 'Flying!'
                : e.cad > T.need * 0.7
                  ? 'Faster!'
                  : 'Run! Run! Run!';
      if (word !== last) {
        $('tuWord').textContent = last = word;
        $('tuWord').classList.toggle('warn', word === 'Crash!');
      }
      $('tuNeedle').style.left = Math.min(98, Math.max(2, (e.cad / T.need) * 85)) + '%';
      const s = `Extra speed from clean running: ${Math.round(e.flow * 100)}%`;
      if (s !== rate) $('tuRate').textContent = rate = s;
    });
  };
  const tubeParty = () => {
    const r = me(),
      t0 = performance.now(),
      a = TUBE_PRIZE,
      has = !!r.train.tube,
      len = songLen(PARKSONGS.tubeparty);
    if ($('finale').hidden) backTo = document.activeElement;
    $('finale').hidden = false;
    showFinFace(r);
    $('finale').setAttribute('aria-label', 'Party on the train');
    cancelAnimationFrame(finFrame);
    stopMusic();
    hushBand(0.03);
    $('finT').textContent =
      (has
        ? `${r.name} beat the tube, and won the golden train ticket. All the passengers are dancing!`
        : 'Preview only. Catch the train in Race the Tube to win the golden train ticket.') +
      ' This is a make-believe party for the game.';
    $('finX').textContent = 'This is my stop';
    const lk = {
      ...look(r),
      vest: a.vest,
      shorts: a.kit.short,
      socks: a.kit.sock,
      hat: { style: a.kit.hat.style, c: a.kit.hat.c },
      glasses: null,
    };
    if (!calm) tapeStart('race-tubeparty', true);
    const tick = now => {
      if ($('finale').hidden) return;
      const t = calm ? 9 : Math.max(0, now - t0) / 1000;
      if (!calm) {
        if (t < 90) keepPlaying('song', t, len, 9000, 0.55, songBar('tubeparty'));
        else hushBand(0.6);
      }
      drawTubeParty($('finCv'), t, r.name, lk, len / 4, has);
      if (!calm) finFrame = requestAnimationFrame(tick);
    };
    document.fonts.ready.then(() => {
      cancelAnimationFrame(finFrame);
      finFrame = requestAnimationFrame(tick);
    });
    $('finX').focus();
  };
  const tubeEnd = (g, still) => {
    if (g.master) return masterEnd(g, still);
    hushBand();
    const r = S.runners[g.id];
    if (!r) return;
    const T = TUBE,
      e = g.e,
      won = still || e.end === 'done',
      time = still ? 0 : Math.max(1, Math.round((e.leap / T.train[2]) * T.clock * 10)),
      p = profileOf(r),
      el = $('trEnd'),
      won1 = won && !g.practice && !r.train.tube,
      old = r.tubeBest || 0,
      n = e.count;
    if (!g.practice && won) {
      if (!still) r.tubeBest = old ? Math.min(old, time) : time;
      if (won1) {
        r.train.tube = 1;
        delete r.owedTube;
        offerKit(r, TUBE_PRIZE);
      }
      save(r);
    }
    $('trCard').hidden = $('tuPad').hidden = $('trStop').hidden = true;
    const short = Math.max(1, Math.round(((T.door - e.d) / (T.door - 330)) * T.metres)),
      beat = still ? 0 : Math.round((n.taps / Math.max(1, e.leap || T.train[2])) * 60);
    const tip =
      n.wrong > 2
        ? 'read the sign before you press. Yellow means shout, and blue means dodge'
        : n.bumps > 2
          ? 'crashes are slowing you down. Tap a little less wildly, and get past everybody cleanly. That makes you faster and faster'
          : beat < 300
            ? 'your running was clean, so now tap faster. Use both thumbs, one on each Run button, and keep going while you shout'
            : 'you were so close! Shout as soon as the sign shows, so that your thumbs are straight back on the Run buttons';
    el.innerHTML = `${won ? `<div class="olyMedal">${tubeBadge(true)}</div>` : ''}<h2>${won ? 'You beat the tube!' : e.d > 8940 ? 'So close! The doors shut in your face' : 'The train left without you'}</h2>${still ? '' : `<p>${won ? `Back on the same train in <b>${tubeSecs(time)}</b>, with <b>${((T.clock * 10 - time) / 10).toFixed(1)} seconds</b> to spare.` : `You were <b>${short} ${short === 1 ? 'metre' : 'metres'}</b> from the doors.`}</p><table><tr><td>Tapping speed</td><td class="t">${beat} a minute</td></tr><tr><td>Tourists who jumped</td><td class="t">${n.shout}</td></tr><tr><td>Dodges</td><td class="t">${n.dodge}</td></tr><tr><td>Crashes</td><td class="t">${n.bumps}</td></tr><tr><td>Best clean run</td><td class="t">${e.best} in a row</td></tr></table>`}
    ${g.practice ? `<p><b>That was practice, so nothing has changed.</b>${TUBE_ON ? (r.train.tube ? '' : ' The real one is in the shop.') : ` The real race opens at ${tubeOpens()}.`}</p>` : won1 ? `<div class="big pb">You won the golden train ticket!</div>${chTable(p, r)}<p>You are ${secsWord(p.T - fitness(r))} faster in every race from now on. You also won the <b>rush hour outfit</b>, with a head camera. It is under Prizes in the shop.</p>` : won && !still ? `<p>${old && time < old ? `A new best time! It was ${tubeSecs(old)}.` : `Your best time is ${tubeSecs(r.tubeBest)}.`}</p>` : ''}${won ? '' : `<p><b>What to try next time:</b> ${tip}.</p><p>${g.practice || g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.'}</p>`}
    <div class="row" style="justify-content:center">${won ? '<button class="go" id="trParty">Join the party on the train</button>' : ''}<button ${won ? '' : 'class="go" '}id="trAgain">${won ? 'Race again' : 'Try again'}</button><button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    el.style.pointerEvents = 'none';
    setTimeout(() => (el.style.pointerEvents = ''), 1000);
    el.hidden = false;
    $('trShout').textContent = won
      ? 'You collapse on the floor, and the whole carriage claps.'
      : 'Your friend waves from the window. There is always another train!';
    el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    $('trAgain').onclick = () => openTube(g.practice);
    $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
    if (won) {
      $('trParty').onclick = tubeParty;
      tubeParty();
      backTo = $('trParty');
    }
  };
  /* ---------- Beat the Steam Train ----------
   14 miles up a Welsh valley and back, with one button. Hold it to dive down the hills, and let go to climb and fly. The race is worked out by makeSteam in steam.js. It opens to runners who have finished STEAM.done other challenge. Until STEAM.from it is only in the practice list on the settings page. */
  const steamDone = r => CHALLENGES.filter(c => c.id !== 'steam' && c.did(r)).length,
    steamOpen = r => !!r.train.steam || steamDone(r) >= STEAM.done,
    steamTime = r => (r.steamBest ? hms(r.steamBest) : '');
  const steamNeed = r =>
    `Finish any ${STEAM.done === 1 ? 'other challenge' : `${STEAM.done} other challenges`} first${STEAM.done > 1 ? `. ${steamDone(r)} of ${STEAM.done} done` : ''}`;
  const steamShelf = r => {
    const T = STEAM,
      open = steamOpen(r),
      did = r.train.steam,
      paid = r.owedSteam,
      q = {
        id: 'steam',
        open,
        did,
        paid,
        cost: T.cost,
        rule: 'Finish any other challenge to unlock',
        goals: [
          [
            'Finish any other challenge, to show that you are ready',
            steamDone(r) ? 'Done' : 'None finished yet',
            Math.min(1, steamDone(r) / T.done),
          ],
        ],
      };
    return `<div class="shelf"><h2>Beat the Steam Train</h2><p class="small">One of the hardest challenges in the game. Race a little steam train for ${T.miles} miles, up a Welsh valley and all the way back. Dive down the hills, fly off the tops, and get home first. It is based on a real race that started in 1984.</p>${chBuilds(r, 'steam')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="steam" data-id="tywyn" ${open && (did || paid || r.pts >= T.cost) ? '' : 'disabled'}>${chPic(r, q, steamPic())}${did ? 'Race the train again' : 'Race the steam train'}<small>One button, and a lot of skill. Hold it down the hills, let go to fly, and land smoothly to build up steam.</small><small class="good"><b>${did ? `You beat the train!${r.steamBest ? ` Your best time is ${steamTime(r)}` : ''}` : 'Get home first to boost your fitness for good, and win a brass engine whistle, an engine driver’s outfit, and a party at the station'}</b></small><small class="${paid && !did ? 'junk' : ''}">${!open ? '' : did ? 'Free' : paid ? '<b>Already paid for. Try again</b>' : T.cost + ' points, and then every try is free'}</small></button></div></div>`;
  };
  const openSteam = practice => {
    const r = me();
    if (!r || (!practice && (!STEAM_ON || !steamOpen(r) || (!r.train.steam && !r.owedSteam && r.pts < STEAM.cost))))
      return;
    const g = { practice, kind: 'steam', id: r.id, fun: practice || !!r.train.steam };
    go('home');
    session = g;
    go('track');
  };
  /* a runner who plays by itself, for the moving picture before the start */
  const steamSelf = e => {
    e.hold = e.air ? e.vy < 0 && e.slope(e.d + e.vx * 0.3) < -0.1 : e.slope(e.d + e.vx * 0.06) < -0.04;
  };
  const steamView = (e, v, dt, stop) => {
    const s = e.speed(),
      hi = Math.max(0, e.y - e.ground(e.d));
    v.zoom +=
      (Math.max(0.6, Math.min(0.92, 0.92 - Math.max(0, s - 270) / 1500 - Math.max(0, hi - 50) / 600)) - v.zoom) *
      Math.min(1, dt * 1.8);
    v.cam += (Math.max(0, e.y - 165) - v.cam) * Math.min(1, dt * 7);
    const to = e.back ? -1 : 1;
    v.flip = e.turning ? Math.cos(Math.PI * (1 - Math.min(1, e.turning / 0.9))) : to;
    v.dust = Math.max(0, v.dust - dt * 2.4);
    v.bad = Math.max(0, v.bad - dt);
    if (!stop) v.legs += dt * (e.air ? 3 : 5 + Math.min(9, s / 42));
  };
  const steamBrief = (g, r) => {
    const T = STEAM,
      free = g.fun || r.owedSteam;
    $('trCv').setAttribute(
      'aria-label',
      'Your runner on the green hills of a Welsh valley, beside a red steam engine and its carriages',
    );
    $('trH').textContent = g.practice ? 'Beat the Steam Train practice' : 'Beat the Steam Train';
    $('trWhere').textContent = 'Tywyn, Wales';
    $('trShout').textContent = 'The driver is ready. When the whistle blows, run!';
    $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
    $('trCard').hidden = false;
    $('trCard').innerHTML =
      `<h2>One button. ${T.miles} miles. One steam train.</h2><p style="margin:6px 0 12px">Run up the valley to Abergynolwyn, turn round, and get back to Tywyn before the train does. It takes just over a minute, and it is <b>hard</b>. You will need a few tries to get the feel of it.</p>${chBuilds(r, 'steam', g.practice)}
    <div class="keyTip"><h3>Hold down the hills. Let go up them.</h3><p><b>Hold</b> on the bright slopes with the arrows, and you dive down them and speed up.</p><p><b>Let go</b> at the bottom, and all that speed throws you up the next hill and into the air.</p></div>
    <div class="how"><p><b>1. Use the big button,</b> or press anywhere on the picture.<span class="byKey"> Key: hold the space bar.</span> The first few hills tell you what to do.</p>
    <p style="margin-top:10px"><b>2. Land on a downhill slope.</b> In the air, wait until a bright slope is coming up under you, and then hold to drop onto it. A <b>smooth landing</b> makes you faster. Land on an uphill slope and you go <b>thud</b>, and lose some speed.</p><p style="margin-top:10px"><b>Watch the ring.</b> It shows where you are going to land. <b>Green</b> is a good downhill landing. If it is <b>orange</b>, hold to land sooner, or let go to fly further.</p>
    <p style="margin-top:10px"><b>3. Build up steam.</b> Smooth landings and brass whistles fill your boiler. When it is full you get <b>FULL STEAM</b> for a few seconds, and nothing can keep up with you. A thud lets steam out.</p>
    <p style="margin-top:10px"><b>4. Fly over the stone walls.</b> They stand just past the top of some hills. If you are running well you hurdle them. You only have to climb one if you are going very slowly.</p>
    <p style="margin-top:10px"><b>5. Watch the train.</b> It is faster than a runner, but it stops for water at Dolgoch, both ways, and for longer at Abergynolwyn. That is your chance. On the way home <b>everything runs the other way</b>, so be ready!</p></div>
    <h3 style="margin:16px 0 6px">The real race</h3><p>Every August hundreds of runners race a steam train on the Talyllyn Railway in Wales. The first race was in 1984, with about 48 runners. The course is fields, farm tracks and hills beside the line, and the train takes about an hour and three quarters. Only the best runners beat it. The record is just over 1 hour 18 minutes.</p>
    <p class="small" style="margin:12px 0 0">The hills in the game are much bouncier than the real ones. The course is made up, and the race is not connected with the game or with the railway.</p>
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and nothing you win here is kept.' : g.fun ? `You have already beaten the train, so this is free.${r.steamBest ? ` Your best time is ${steamTime(r)}. Can you beat it?` : ''}` : r.owedSteam ? 'You have already paid, so this try is free.' : `It costs ${T.cost} points once, and after that every try is free.`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Go to the start line' : `Enter the race for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
    $('trGo').onclick = () => runSteam(g);
    warmUp('race-steam');
    if (viaTape() && !S.mute) setTimeout(() => makeTape('race-steam').then(() => warmUp('race-steamparty')), 500);
    const lk = look(r),
      v = { zoom: 0.85, cam: 0, flip: 1, dust: 0, bad: 0, legs: 0 };
    let e = makeSteam(),
      was = 0;
    e.d = T.mile * 1.2;
    e.y = e.ground(e.d);
    e.s = 300;
    animate(t => {
      const { c, w } = fit($('trCv')),
        dt = Math.min(0.05, t - was);
      was = t;
      steamSelf(e);
      e.step(dt);
      for (const n of e.news.splice(0))
        if (n === 'smooth') {
          v.dust = 1;
          v.good = true;
        }
      if (e.d > T.mile * 6.4) {
        e = makeSteam();
        e.d = T.mile * 1.2;
        e.y = e.ground(e.d);
        e.s = 300;
      }
      steamView(e, v, dt);
      drawValley(c, w, e, {
        ...v,
        look: lk,
        pose: 'run',
        tm: t,
        train: e.d / T.mile + 0.12 + 0.1 * Math.sin(t * 0.3),
        go: 1,
      });
    });
  };
  const STEAM_PLACES = [
    [1, 'Out of town and into the fields. The hills are getting bigger!'],
    [2.75, 'Into the woods. The viaduct and the waterfall are just ahead.'],
    [4.45, 'Up into the high valley. Big hills, big jumps!'],
    [8, 'Homeward bound! Everything is back to front now.'],
    [11.3, 'Out of the woods. Less than three miles to go!'],
    [13, 'There is the sea! Last mile, give it everything!'],
  ];
  const steamToot = () => {
    beep([740], 'square', 0.16);
    setTimeout(() => beep([740, 988], 'square', 0.3), 230);
  };
  const runSteam = g => {
    const r = me(),
      T = STEAM;
    if (g !== session || g.over || g.tap || (!g.practice && (!STEAM_ON || !steamOpen(r)))) return;
    if (!g.fun && !r.owedSteam) {
      if (r.pts < T.cost) return go('shop');
      keepOld(r);
      r.pts -= T.cost;
      r.owedSteam = 1;
      save(r);
    }
    const e = (g.e = makeSteam());
    if (calm) {
      g.over = true;
      return steamEnd(g, true);
    }
    tapeStart('race-steam');
    const song = PARKSONGS.steam,
      lk = { ...look(r), track: {} },
      v = { zoom: 0.88, cam: 0, flip: 1, dust: 0, bad: 0, legs: 0 };
    let state = 'set',
      t = -COUNT_SECS,
      was = 0,
      said = '',
      hush = 0,
      stop = 0,
      last = '',
      seen = 0,
      ahead = null,
      told = 0,
      rate = '',
      stopAt = -1,
      before = 0;
    $('trCard').hidden = $('trWhere').hidden = true;
    $('stPad').hidden = $('trStop').hidden = false;
    $('stPad').focus({ preventScroll: true });
    showPic();
    const say = (s, secs = 0) => {
        if (s !== said) $('trShout').textContent = said = s;
        hush = t + secs;
      },
      count = countIn(s => say(s, s === 'Go!' ? 0.9 : 0));
    g.tap = () => {};
    g.press = on => {
      $('stHold').classList.toggle('down', on);
      if (state === 'run') e.hold = on;
      g.held = on;
    };
    g.peek = () => ({
      state,
      t,
      d: e.d,
      y: e.y,
      air: e.air,
      vx: e.vx,
      vy: e.vy,
      speed: e.speed(),
      slope: e.slope(e.d),
      steam: e.steam,
      full: e.full,
      back: e.back,
      train: stTrain(e.t),
      end: e.end,
      count: { ...e.count },
    });
    animate(tm => {
      if (g.over) return false;
      const dt = Math.min(0.1, tm - was);
      was = tm;
      t += dt;
      count(tm);
      if (state === 'set' && t >= 0) {
        state = 'run';
        e.hold = !!g.held;
        steamToot();
        say('The whistle blows! Off you go!', 1.6);
      }
      if (state === 'run') {
        e.step(dt);
        const m = e.d / T.mile,
          tr = stTrain(e.t);
        for (const n of e.news.splice(0)) {
          if (n === 'smooth') {
            v.dust = 1;
            v.good = true;
            beep([523 + 60 * Math.min(6, e.run), 784 + 80 * Math.min(6, e.run)], 'sine', 0.06);
            say(e.run > 2 ? `Smooth! ${e.run} in a row!` : 'Smooth landing!', 0.9);
          } else if (n === 'thud') {
            v.dust = 1;
            v.good = false;
            v.bad = 0.7;
            beep([150, 90], 'triangle', 0.1);
            say('Thud! Try to make the ring turn green.', 1.2);
          } else if (n === 'land') {
            v.dust = 0.7;
            v.good = true;
          } else if (n === 'whistle') beep([1318, 1760], 'square', 0.04);
          else if (n === 'wall') {
            v.bad = 0.6;
            beep([200, 160, 120], 'triangle', 0.08);
            say('Too slow to jump the wall! Up and over.', 1.2);
          } else if (n === 'over') {
            beep([660, 880], 'sine', 0.05);
            say('Over the wall!', 0.9);
          } else if (n === 'full') {
            steamToot();
            say('FULL STEAM! Go, go, go!', 2);
          } else if (n === 'turn') {
            beep([523, 659, 784], 'triangle', 0.1);
            say('Abergynolwyn! Round the flag and back again!', 1.6);
          } else if (n === 'home') say('Homeward bound! Everything runs the other way now.', 2);
        }
        while (seen < STEAM_PLACES.length && m > STEAM_PLACES[seen][0]) {
          if (t > hush - 0.4) say(STEAM_PLACES[seen][1], 2.2);
          seen++;
        }
        const k = T.train.findIndex(x => Math.abs(tr - x[0]) < 0.001);
        if (k !== stopAt) {
          if (k >= 0) {
            beep([392, 330], 'triangle', 0.16);
            if (t > hush - 0.6)
              say(
                k === 1
                  ? 'The train has stopped at Abergynolwyn, and the engine is changing ends!'
                  : 'The engine has stopped for water. Now is your chance!',
                1.8,
              );
          } else if (stopAt >= 0) {
            steamToot();
            if (t > hush - 0.6) say('Toot toot! The train is off again.', 1.4);
          }
          stopAt = k;
        }
        const lead = m > tr;
        if (lead !== ahead && t > 4) {
          if (ahead !== null && t > hush - 0.5)
            say(lead ? 'You are past the train! The passengers are cheering!' : 'The train is going past you!', 1.6);
          ahead = lead;
        }
        if (t > hush && t - told > 6) {
          told = t;
          say(
            e.speed() < 215
              ? 'Hold on the bright slopes to build up speed.'
              : lead
                ? 'You are in front. Keep it smooth!'
                : 'The train is in front. Bigger jumps, smoother landings!',
            1.5,
          );
        }
        if (e.end || e.t >= T.home) {
          state = e.end ? 'done' : 'gone';
          e.end = state;
          stop = tm;
          e.hold = false;
          $('stPad').hidden = $('trStop').hidden = true;
          if (state === 'done') {
            say(`${r.name} IS HOME FIRST! The train is beaten!`);
            beep([523, 659, 784, 1047, 1319], 'triangle', 0.15);
            steamToot();
          } else {
            say('Toot toot! The train is home, and you are still out in the hills.');
            beep([392, 330, 262], 'triangle', 0.2);
          }
        }
      }
      const after = stop ? tm - stop : 0;
      if (stop) {
        hushBand(0.6);
        if (state === 'done') {
          e.d += Math.max(0, 1 - after / 2.2) * 260 * dt;
          e.y = 0;
          e.air = false;
          e.s = 200;
        }
        if (after > (state === 'done' ? 3.2 : 3)) {
          g.over = true;
          return (steamEnd(g), false);
        }
      } else if (t >= 0) keepPlaying('song', t, songLen(song), 9000, 0.5, songBar('steam'));
      const { c, w } = fit($('trCv'));
      steamView(e, v, state === 'set' ? 0 : dt, stop && (state === 'gone' || after > 2));
      lk.mood = v.bad > 0 || state === 'gone' ? 'weary' : null;
      const tr = stTrain(Math.max(0, e.t + (stop ? after : 0))),
        go = Math.max(0, Math.min(1, (tr - before) / Math.max(0.001, dt) / 0.15));
      before = tr;
      drawValley(c, w, e, {
        ...v,
        look: lk,
        pose:
          state === 'set'
            ? 'rest'
            : state === 'done' && after > 1
              ? 'win'
              : state === 'gone' && after > 0.4
                ? 'rest'
                : 'run',
        tm,
        train: tr,
        go: state === 'set' ? 0.12 : go,
      });
      drawSteamMap(c, 10, 10, w - 128, e, tr, tm);
      {
        const gap = Math.round(((e.d / T.mile - tr) * 1609) / 10) * 10,
          lead = gap >= 0;
        box(c, w - 110, 10, 100, 56, '#150a1be0', 12);
        OLY_TEXT(
          c,
          stop ? (state === 'done' ? 'WON' : 'LOST') : `${Math.abs(gap)}m`,
          w - 60,
          40,
          30,
          lead ? '#eaff3d' : '#ff9d8a',
          90,
        );
        OLY_TEXT(c, stop ? hms(e.clock()) : lead ? 'in front' : 'behind', w - 60, 59, 16, '#fff', 92);
      }
      drawBoiler(c, 42, 104, 27, e.full ? e.full / T.steam.secs : e.steam, e.full > 0, tm);
      if (e.full > 0 && !stop)
        OLY_TEXT(c, 'FULL STEAM!', w / 2 + 24, 112, 44 + Math.sin(tm * 14) * 2, '#ffd23d', 260, '#24102f');
      if (e.air && e.y - e.ground(e.d) > 95 && !stop)
        OLY_TEXT(c, `${Math.round((e.y - e.ground(e.d)) / 11)}m high!`, w - 70, 96, 24, '#fff', 120, '#24102f');
      if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
      const on = state === 'run' && !e.turning,
        down = e.slope(e.d + e.vx * 0.05) < -0.12,
        hint = on && !e.air && e.d < T.mile * 3 && down && !e.hold;
      $('stHold').classList.toggle('due', hint);
      $('stHold').classList.toggle('hot', e.full > 0);
      $('stHoldB').textContent = e.hold ? 'Let go to fly' : 'HOLD';
      const word = !on
        ? state === 'run'
          ? 'Turn round!'
          : 'Get ready'
        : e.stun > 0
          ? 'Climbing the wall'
          : v.bad > 0
            ? 'Thud!'
            : e.full > 0
              ? 'FULL STEAM!'
              : e.air
                ? e.y - e.ground(e.d) > 60
                  ? 'Flying!'
                  : 'In the air'
                : e.hold
                  ? down
                    ? 'Diving!'
                    : 'Let go!'
                  : down
                    ? 'Hold!'
                    : 'Running';
      if (word !== last) {
        $('stWord').textContent = last = word;
        $('stWord').classList.toggle('warn', ['Thud!', 'Let go!', 'Climbing the wall'].includes(word));
      }
      const s = `${Math.round((e.speed() / 185) * 8)} mph${e.run > 1 ? `, ${e.run} smooth landings in a row` : ''}`;
      if (s !== rate) $('stRate').textContent = rate = s;
    });
  };
  {
    const at = () =>
        view === 'track' && session && session.kind === 'steam' && session.press && !session.over ? session : null,
      set = on => {
        const g = at();
        if (g) g.press(on);
      };
    for (const id of ['stHold', 'trCv']) {
      $(id).addEventListener('pointerdown', e => {
        if (!at() || e.button) return;
        e.preventDefault();
        set(true);
      });
      $(id).addEventListener('contextmenu', e => {
        if (at()) e.preventDefault();
      });
    }
    for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => set(false));
    addEventListener('blur', () => set(false));
    document.addEventListener('visibilitychange', () => set(false));
    const key = e =>
      at() &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      [' ', 'ArrowDown', 'ArrowRight', 'Enter'].includes(e.key) &&
      !(e.target.id === 'trStop');
    addEventListener('keydown', e => {
      if (key(e)) {
        e.preventDefault();
        if (!e.repeat) set(true);
      }
    });
    addEventListener('keyup', e => {
      if (key(e)) {
        e.preventDefault();
        set(false);
      }
    });
  }
  const steamParty = () => {
    const r = me(),
      t0 = performance.now(),
      a = STEAM_PRIZE,
      has = !!r.train.steam,
      len = songLen(PARKSONGS.steamparty);
    if ($('finale').hidden) backTo = document.activeElement;
    $('finale').hidden = false;
    showFinFace(r);
    $('finale').setAttribute('aria-label', 'Party at the station');
    cancelAnimationFrame(finFrame);
    stopMusic();
    hushBand(0.03);
    $('finT').textContent =
      (has
        ? `${r.name} beat the steam train over ${STEAM.miles} miles, and won the brass engine whistle. Tea and cake for everybody!`
        : 'Preview only. Get home first in Beat the Steam Train to win the brass engine whistle.') +
      ' This is a make-believe party for the game.';
    $('finX').textContent = 'All aboard! Goodbye';
    const lk = {
      ...look(r),
      vest: a.vest,
      shorts: a.kit.short,
      socks: a.kit.sock,
      hat: { style: a.kit.hat.style, c: a.kit.hat.c },
      glasses: null,
    };
    if (!calm) tapeStart('race-steamparty', true);
    const tick = now => {
      if ($('finale').hidden) return;
      const t = calm ? 9 : Math.max(0, now - t0) / 1000;
      if (!calm) {
        if (t < 90) keepPlaying('song', t, len, 9000, 0.55, songBar('steamparty'));
        else hushBand(0.6);
      }
      drawSteamParty($('finCv'), t, r.name, lk, len / 4, has);
      if (!calm) finFrame = requestAnimationFrame(tick);
    };
    document.fonts.ready.then(() => {
      cancelAnimationFrame(finFrame);
      finFrame = requestAnimationFrame(tick);
    });
    $('finX').focus();
  };
  const steamEnd = (g, still) => {
    if (g.master) return masterEnd(g, still);
    hushBand();
    const r = S.runners[g.id];
    if (!r) return;
    const T = STEAM,
      e = g.e,
      won = still || e.end === 'done',
      time = still ? 0 : Math.min(T.clock - 1, e.clock()),
      p = profileOf(r),
      el = $('trEnd'),
      won1 = won && !g.practice && !r.train.steam,
      old = r.steamBest || 0,
      n = e.count;
    if (!g.practice && won) {
      if (!still) r.steamBest = old ? Math.min(old, time) : time;
      if (won1) {
        r.train.steam = 1;
        delete r.owedSteam;
        offerKit(r, STEAM_PRIZE);
      }
      save(r);
    }
    $('trCard').hidden = $('stPad').hidden = $('trStop').hidden = true;
    const left = Math.max(0.1, T.miles - e.d / T.mile),
      share = n.land ? n.smooth / n.land : 0;
    const tip =
      n.land < 12
        ? 'you hardly left the ground. Hold all the way down each bright slope, and let go right at the bottom, so that your speed throws you into the air'
        : n.thud > 6
          ? `you had ${n.thud} thuds. In the air, look for the next bright slope. Hold only when it is nearly underneath you, so that you come down on it`
          : n.walls > 4
            ? 'the stone walls cost you a lot of speed. Get a good dive on the hill before each wall, and you will sail over it'
            : share < 0.4
              ? 'you are flying well. Now work on your landings. The closer you come down to the angle of the slope, the smoother it is'
              : 'you were very close! Fill the boiler with smooth landings and whistles, because every burst of full steam gains you a lot of ground';
    el.innerHTML = `${won ? `<div class="olyMedal">${steamBadge(true)}</div>` : ''}<h2>${won ? 'You beat the steam train!' : left < 1 ? 'So close! The train got home first' : 'The train got home first'}</h2>${still ? '' : `<p>${won ? `Home in <b>${hms(time)}</b>, and the train was <b>${mmss(T.clock - time)}</b> behind you.` : `The train was home in <b>${hms(T.clock)}</b>. You had <b>${left.toFixed(1)} ${left.toFixed(1) === '1.0' ? 'mile' : 'miles'}</b> to go.`}</p><table><tr><td>Smooth landings</td><td class="t">${n.smooth} of ${n.land}</td></tr><tr><td>Best run of smooth landings</td><td class="t">${e.best}</td></tr><tr><td>Thuds</td><td class="t">${n.thud}</td></tr><tr><td>Walls climbed</td><td class="t">${n.walls}</td></tr><tr><td>Brass whistles</td><td class="t">${n.whistle}</td></tr><tr><td>Bursts of full steam</td><td class="t">${n.full}</td></tr></table>`}
    ${g.practice ? `<p><b>That was practice, so nothing has changed.</b>${STEAM_ON ? (r.train.steam ? '' : ' The real one is in the shop.') : ` The real race opens ${opensWhen(T).replace(/^./, x => x.toLowerCase())}.`}</p>` : won1 ? `<div class="big pb">You won the brass engine whistle!</div>${chTable(p, r)}<p>You are ${secsWord(p.T - fitness(r))} faster in every race from now on. You also won the <b>engine driver’s outfit</b>. It is under Prizes in the shop.</p>` : won && !still ? `<p>${old && time < old ? `A new best time! It was ${hms(old)}.` : `Your best time is ${steamTime(r)}.`}</p>` : ''}${won ? '' : `<p><b>What to try next time:</b> ${tip}.</p><p>${g.practice || g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.'}</p>`}
    <div class="row" style="justify-content:center">${won ? '<button class="go" id="trParty">Go to the station party</button>' : ''}<button ${won ? '' : 'class="go" '}id="trAgain">${won ? 'Race again' : 'Try again'}</button><button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    el.style.pointerEvents = 'none';
    setTimeout(() => (el.style.pointerEvents = ''), 1000);
    el.hidden = false;
    $('trShout').textContent = won
      ? 'The driver takes off his cap to you!'
      : 'The passengers wave as you come in. Have another go!';
    el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    $('trAgain').onclick = () => openSteam(g.practice);
    $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
    if (won) {
      $('trParty').onclick = steamParty;
      steamParty();
      backTo = $('trParty');
    }
  };
  /* ---------- the world-class 1500m in Oregon, for elite runners ----------
   The camp's controls on a floodlit track, but harder: a narrower green zone, wind, and a kick to answer at random times. It pays points for the score. */
  const mileOpen = r => eliteOpen(r.train);
  const mileShelf = r => {
    const T = MILE,
      open = mileOpen(r),
      did = r.train.mile,
      paid = r.owedMile,
      q = {
        id: 'mile',
        open,
        did,
        paid,
        cost: T.cost,
        rule: `Finish all ${TRAIN_MAX} blocks of all 3 kinds of training to unlock`,
        goals: blockGoals(r),
      };
    return `<div class="shelf"><h2>World-class 1500m in Oregon</h2><p class="small">For elite runners only. Race 1500m under the lights in Eugene, Oregon, with Josh Kerr, Jakob Ingebrigtsen and three more of the fastest 1500m runners in the world. It is harder than the altitude camp.</p>${chBuilds(r, 'mile')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="mile" data-id="oregon" ${open && (did || paid || r.pts >= T.cost) ? '' : 'disabled'}>${chPic(r, q, milePic())}${did ? 'Race them again' : 'Run with the 1500m stars'}<small>Stay in a narrow green zone, handle the wind, and kick the moment the stars do.</small><small class="good"><b>${did ? `Done! Your best is ${r.mileTop || 0} of ${T.points} points, and beating it wins the difference` : `Finish it to boost your fitness for good, win up to ${T.points} points for how well you run, and get a badge, an outfit and a party`}</b></small><small class="${paid && !did ? 'junk' : ''}">${!open ? '' : did ? 'Free' : paid ? '<b>Already paid for. Try again</b>' : T.cost + ' points'}</small></button></div></div>`;
  };
  const openMile = practice => {
    const r = me();
    if (!r || (!practice && (!mileOpen(r) || (!r.train.mile && !r.owedMile && r.pts < MILE.cost)))) return;
    const g = { practice, kind: 'mile', id: r.id, fun: practice || !!r.train.mile };
    go('home');
    session = g;
    go('track');
  };

  const makeMile = () => {
    const T = MILE,
      [lo, hi] = T.zone,
      e = {
        push: T.start,
        x: T.start,
        strain: 0,
        gap: 0,
        at: 0,
        time: 0,
        marks: 0,
        feel: 0,
        end: '',
        signs: [],
        hits: 0,
        sign: null,
        last: -9,
      },
      some = ([a, b]) => a + Math.random() * (b - a);
    for (let t = some(T.kick.first); t < T.secs - T.kick.stay - 0.5; t += some(T.kick.gap)) e.signs.push(t);
    e.offered = e.signs.length;
    /* true for a kick in time. A kick with no sign up wastes energy, unless it is a second tap by mistake. */
    e.kick = () => {
      if (e.end) return false;
      if (e.sign) {
        e.sign = null;
        e.hits++;
        e.last = e.at;
        e.gap = Math.max(-2, e.gap - 2);
        return true;
      }
      if (e.at - e.last > 1) {
        e.strain = Math.min(0.95, e.strain + 0.15);
        e.last = e.at;
        e.early = true;
      }
      return false;
    };
    e.press = way => {
      if (e.end) return false;
      e.push = Math.min(100, Math.max(0, e.push + way * T.press));
      return true;
    };
    e.step = (dt, t) => {
      if (e.end) return;
      e.at = t;
      if (!e.sign && t >= e.signs[0]) e.sign = { until: e.signs.shift() + T.kick.stay };
      if (e.sign && t > e.sign.until) {
        e.sign = null;
        e.gap += T.kick.miss;
        e.missed = true;
      }
      e.push = Math.max(0, e.push - T.tire * dt);
      e.feel = T.moves.reduce((s, m) => s + m[2] * Math.max(0, Math.min(1, t - m[0], m[1] + 1 - t)), 0);
      e.x += (Math.min(100, Math.max(0, e.push + e.feel)) - e.x) * Math.min(1, dt * 6);
      e.strain = Math.max(0, e.strain + dt * (e.x > hi ? 0.1 + (e.x - hi) / 85 : e.x < lo ? -0.12 : -0.05));
      if (e.strain >= 1) {
        e.strain = 1;
        e.end = 'tied';
        return;
      }
      if (e.x > hi) e.gap = Math.max(-4, e.gap - dt * 2.4);
      else if (e.x >= lo) e.gap *= Math.exp(-dt * 0.35);
      else if (t > T.easy) e.gap += dt * (1.3 + (lo - e.x) * 0.12);
      if (e.gap >= T.drop) {
        e.end = 'dropped';
        return;
      }
      if (t > T.easy) {
        e.time += dt;
        if (e.x >= lo && e.x <= hi) e.marks += dt;
      }
      if (t >= T.secs) e.end = 'done';
    };
    e.where = () => (e.x < lo ? 'low' : e.x > hi ? 'high' : 'in');
    e.green = () => (e.time ? e.marks / e.time : 1);
    e.kicks = () => (e.offered ? e.hits / e.offered : 1);
    e.score = () => (1 - T.kick.share) * e.green() + T.kick.share * e.kicks();
    return e;
  };
  const mileScene = (c, w, X, d, tm) =>
    drawTrack(
      c,
      w,
      d * PXM - 24 * Math.max(0, 1 - d / 40),
      tm,
      true,
      mileBend(Math.max(0, d)),
      X,
      MILE_LINES,
      MILE.board,
    );
  const mileBrief = (g, r) => {
    const T = MILE,
      free = g.fun || r.owedMile;
    ltWords(['Too slow', 'With the stars', 'Too fast', 'Lactate']);
    $('trCv').setAttribute(
      'aria-label',
      'Your runner on a floodlit track in Oregon with five of the world’s fastest 1500m runners',
    );
    $('trH').textContent = g.practice ? 'World-class 1500m practice' : 'World-class 1500m in Oregon';
    $('trWhere').textContent = 'Eugene, Oregon, under the lights';
    $('trShout').textContent = 'The stars are doing their strides. This one will be fast!';
    $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
    $('trCard').hidden = false;
    $('trCard').innerHTML =
      `<h2>1500m with the stars</h2><p style="margin:6px 0 12px">Three and three quarter laps with five of the fastest 1500m runners in the world. It takes about a minute to play, and it is the hardest session in the game.</p>${chBuilds(r, 'mile', g.practice)}
    <table><tr><th>Runner</th><th>1500m best</th><th>What he did</th></tr>${MILE_STARS.map(q => `<tr><td style="overflow-wrap:normal">${q.name}<br><small>${q.from}</small></td><td class="t">${q.time}</td><td>${q.did}</td></tr>`).join('')}</table>
    <p class="small" style="margin:8px 0 12px">This squad is make-believe. These runners do not all train together, and none of them is connected with the game.</p>
    <div class="how"><p><b>Stay in the green.</b> <b>Push (right button)</b> to go faster and <b>Ease off (left button)</b> to slow down. The green zone is narrower than in Kenya, and you slow down more quickly.<span class="byKey"> You can use <kbd>→</kbd> or <kbd>J</kbd> to push, and <kbd>←</kbd> or <kbd>F</kbd> to ease off.</span></p>
    <p style="margin-top:10px"><b>Kick when you see the red sign.</b> It comes at random times. Press <b>Kick</b><span class="byKey"> (<kbd>↑</kbd> or <kbd>D</kbd>)</span> within ${T.kick.stay} seconds. Miss one and the stars jump ${T.kick.miss} metres ahead. Kick with no sign and your legs fill with lactate.</p>
    <p style="margin-top:10px"><b>Watch the wind.</b> A headwind makes it feel harder, so ease off. In a tailwind, push. When the stars speed up, push to go with them.</p>
    <p style="margin-top:10px"><b>Too fast?</b> Lactate builds up. If it fills, your legs tie up and you have to stop.</p>
    <p style="margin-top:10px"><b>Too slow?</b> If the stars get ${T.drop} metres ahead, you are dropped.</p>
    <p style="margin-top:10px"><b>Your points:</b> up to ${T.points}. Time in the green zone counts for ${pct(1 - T.kick.share)} and your kicks for ${pct(T.kick.share)}.</p></div>
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and your fitness and points stay the same.' : g.fun ? `You have already finished this one, so it is free. Your best is ${r.mileTop || 0} of ${T.points} points. Beat it and you win the difference.` : `${r.owedMile ? 'You have already paid, so this try is free.' : `It costs ${T.cost} points. If you do not make it, you can try again without paying twice.`}`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Start the run' : `Start the run for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
    $('trGo').onclick = () => runMile(g);
    warmUp('race-mile');
    if (viaTape() && !S.mute) setTimeout(() => makeTape('race-mile').then(() => warmUp('race-mileparty')), 500);
    const lk = look(r);
    animate(t => {
      const { c, w } = fit($('trCv')),
        X = Math.min(w * 0.3, 340),
        d = t * 16;
      mileScene(c, w, X, d + 40, t);
      milePack(c, w, X, 0, t * 8, () => drawRunner(c, X, 367, 1.3, t * 8.2, lk), mileBend(d + 40));
    });
  };
  const runMile = g => {
    const r = me(),
      T = MILE;
    if (g !== session || g.over || g.tap || (!g.practice && !mileOpen(r))) return;
    if (!g.fun && !r.owedMile) {
      if (r.pts < T.cost) return go('shop');
      keepOld(r);
      r.pts -= T.cost;
      r.owedMile = 1;
      save(r);
    }
    const e = (g.e = makeMile());
    if (calm) {
      g.over = true;
      e.end = 'done';
      return mileEnd(g, true);
    }
    tapeStart('race-mile');
    const song = PARKSONGS.mile,
      lk = { ...look(r), track: {} },
      feet = { L: $('ltEase'), R: $('ltPush'), D: $('ltDrink') };
    let kickAt = -9,
      signed = false,
      state = 'set',
      t = -COUNT_SECS,
      d = 0,
      legs = 0,
      was = 0,
      said = '',
      hush = 0,
      stop = 0,
      lap = 0,
      warned = -1,
      last = '',
      v = 0,
      away = 0;
    $('trCard').hidden = true;
    $('ltPad').hidden = $('trStop').hidden = false;
    $('ltPad').focus({ preventScroll: true });
    showPic();
    const say = (words, secs = 0) => {
      if (words !== said) $('trShout').textContent = said = words;
      hush = t + secs;
    };
    const count = countIn(words => say(words, words === 'Go!' ? 0.9 : 0));
    g.tap = foot => {
      feet[foot].classList.add('down');
      setTimeout(() => feet[foot].classList.remove('down'), 90);
      if (state !== 'run') return;
      if (foot === 'D') {
        if (e.kick()) {
          kickAt = t;
          beep([660, 990], 'square', 0.06);
          say('What a kick! You went with them.', 1.4);
        } else if (e.early) {
          e.early = false;
          beep([200], 'sine', 0.08);
          say('Too soon! Wait for the red sign.', 1.4);
        }
        return;
      }
      if (e.press(foot === 'R' ? 1 : -1)) beep([foot === 'R' ? 260 : 180], 'sine', 0.05);
    };
    g.peek = () => ({
      state,
      t,
      x: e.x,
      push: e.push,
      feel: e.feel,
      strain: e.strain,
      gap: e.gap,
      end: e.end,
      sign: !!e.sign,
      hits: e.hits,
      offered: e.offered,
      score: e.score(),
    });
    const WORDS = { in: 'With the stars!', low: 'Too slow. Push!', high: 'Too fast. Ease off!' },
      SIGNS = {
        wind: 'Headwind ahead! Ease off and tuck in.',
        tail: 'Tailwind ahead! Push on to stay in the green.',
        surge: 'The stars are speeding up! Push to go with them.',
      };
    const LAPS = [
      [300, 'Three laps to go. Tuck in behind them.'],
      [700, 'Two laps to go. This is world-class pace!'],
      [1100, 'There is the bell! One lap to go!'],
      [1360, 'Into the last bend. Give it everything!'],
    ];
    animate(tm => {
      if (g.over) return false;
      const dt = Math.min(0.1, tm - was);
      was = tm;
      t += dt;
      count(tm);
      let sign = '';
      if (state === 'set' && t >= 0) state = 'run';
      if (state === 'run') {
        e.step(dt, t);
        v = 1;
        d = (e.at / T.secs) * 1500;
        T.moves.forEach((m, i) => {
          if (t > m[0] - 1.5 && t < m[0] + 0.9) {
            sign = m[3];
            if (warned < i) {
              warned = i;
              beep(sign === 'surge' ? [659, 784, 988] : [587, 587], 'triangle', 0.1);
              say(SIGNS[sign], 2.2);
            }
          }
        });
        if (e.sign && !signed) {
          beep([988, 988], 'square', 0.07);
          say('Kick! Press Kick now.', 2);
        }
        signed = !!e.sign;
        if (e.missed) {
          e.missed = false;
          beep([240, 200], 'triangle', 0.12);
          say(`Missed it! They jumped ${T.kick.miss} metres ahead.`, 1.8);
        }
        if (LAPS[lap] && d >= LAPS[lap][0]) {
          if (lap === 2) beep([1568, 1568, 1568, 1568], 'triangle', 0.12);
          say(LAPS[lap++][1], 2.4);
        } else if (t > 0.9 && t < 1.1) say('Push until you reach the green zone, and keep pushing.', 2);
        else if (t > hush) {
          if (e.strain > 0.6) say('Your legs are filling with lactate. Ease off now!', 1.5);
          else if (e.gap > T.drop * 0.5) say('You are losing the stars. Push!', 1.5);
        }
        if (e.end) {
          state = e.end;
          stop = tm;
          $('ltPad').hidden = $('trStop').hidden = true;
          if (state === 'done') {
            say(
              e.score() < (T.pass || 0)
                ? 'You stayed with them, but you need a few more points.'
                : 'You did it! You stayed with the stars!',
            );
            beep([523, 659, 784, 1047]);
          } else {
            say(
              state === 'tied'
                ? `${r.name} went too fast, and those legs have tied up.`
                : `The stars have gone. ${r.name} has been dropped.`,
            );
            beep([392, 330, 262], 'triangle', 0.2);
          }
        }
      }
      const after = stop ? tm - stop : 0;
      if (state === 'done') {
        v = Math.exp(-after / 0.9);
        if (after > 3) {
          g.over = true;
          return (mileEnd(g), false);
        }
      } else if (stop) {
        v *= Math.exp(-dt * (state === 'tied' ? 2.6 : 1.4));
        away += dt * 9;
        if (after > 3.2) {
          g.over = true;
          return (mileEnd(g), false);
        }
      }
      if (stop) {
        hushBand(0.6);
        d += (dt * v * 1500) / T.secs;
      } else if (t >= 0) keepPlaying('song', t, songLen(song), 9000, 0.5, songBar('mile'));
      if (state !== 'set') legs += dt * 10.4 * v;
      const { c, w } = fit($('trCv')),
        X = Math.min(w * 0.3, 340),
        bend = mileBend(d),
        rest = state === 'set';
      lk.mood = state === 'tied' || state === 'dropped' || e.strain > 0.55 ? 'weary' : null;
      mileScene(c, w, X, d, tm);
      const fresh = t - kickAt;
      if (state === 'run' && fresh < 0.9) {
        c.globalAlpha = 1 - fresh / 0.9;
        for (let i = 0; i < 9; i++) {
          const x = X - 30 - rnd(i) * 60 - fresh * 120;
          limb(c, [x, 262 + i * 11], [x - 50 - rnd(i + 4) * 50, 262 + i * 11], 3, i % 2 ? '#eaff3d' : '#fff');
        }
        c.globalAlpha = 1;
      }
      milePack(
        c,
        w,
        X,
        e.gap + away,
        state === 'done' ? legs : tm * 10.4,
        () =>
          drawRunner(
            c,
            X,
            367,
            1.3,
            legs,
            lk,
            rest || (state === 'tied' && after > 1.4) ? 'rest' : state === 'done' && after > 1 ? 'win' : 'run',
          ),
        bend,
        rest ? 'rest' : state === 'done' && after > 1 ? 'win' : 'run',
      );
      const m = lk.track.mouth.map(z => z / ($('trCv').height / 420));
      if (lk.mood) drawSweat(c, m[0], m[1], tm);
      const top = 178 + Math.sin(tm * 5) * 3 + Math.min(0, m[1] - 225);
      if (!stop) {
        poly(
          c,
          [
            [X - 9, top - 12],
            [X + 9, top - 12],
            [X, top],
          ],
          '#eaff3d',
        );
        c.lineWidth = 2;
        c.strokeStyle = '#24102f';
        c.stroke();
      }
      const part = Math.min(1, Math.max(0, (stop ? e.at : t) / T.secs)),
        run = Math.round(part * 1500),
        togo = Math.ceil((1500 - run) / 400);
      drawMap(c, w - 104, 58, 46, 38, 100 + run, 100 + run + e.gap + away, [
        mmss(part * T.pace),
        togo > 1 ? `${togo} laps left` : 'last lap',
      ]);
      if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
      /* the signs stand below the little map, so neither hides the other */
      if (sign && !stop) {
        const x = Math.min(w - 66, X + 300);
        if (sign === 'surge') drawSurgeSign(c, x, 172, tm);
        else drawWindSign(c, x, 172, sign === 'wind', tm);
      }
      if (e.sign && !stop) {
        const road = Math.min(w - 66, X + 300);
        drawKickSign(c, road - 112, 162, (e.sign.until - t) / T.kick.stay, tm);
      }
      feet.D.classList.toggle('lit', !!e.sign && !stop);
      feet.D.classList.toggle('due', !!e.sign && !stop);
      const on = state === 'run',
        at = on ? e.where() : '';
      $('ltNeedle').style.left = Math.min(98, Math.max(2, e.x)) + '%';
      feet.R.classList.toggle('lit', at === 'low');
      feet.L.classList.toggle('lit', at === 'high');
      const word = on ? (e.sign ? 'Kick now!' : WORDS[at]) : 'Get ready';
      if (word !== last) {
        $('ltWord').textContent = last = word;
        $('ltWord').classList.toggle('warn', at === 'high' || !!e.sign);
      }
      $('ltRate').textContent =
        e.gap > 1.5
          ? `${Math.round(e.gap)}m behind. Dropped at ${T.drop}m`
          : e.gap < -1.5
            ? `${Math.round(-e.gap)}m too far ahead`
            : T.pass
              ? `${Math.round(e.score() * T.points)} points. You need ${Math.round(T.pass * T.points)}`
              : 'Right with the stars';
      $('ltDist').style.width = part * 100 + '%';
      $('ltDistN').textContent = `${run} of 1500m`;
      $('ltLac').style.width = e.strain * 100 + '%';
      $('ltLac').className = e.strain > 0.55 ? 'high' : '';
      $('ltLacN').textContent = Math.round(e.strain * 100) + '%';
    });
  };
  const mileEnd = (g, still) => {
    if (g.master) return masterEnd(g, still);
    hushBand();
    const r = S.runners[g.id];
    if (!r) return;
    const T = MILE,
      e = g.e,
      ok = e.end === 'done',
      p = profileOf(r),
      before = fitness(r),
      el = $('trEnd'),
      won1 = ok && !g.fun && !r.train.mile,
      q = still ? T.still : e.score(),
      pts = ok ? Math.round(q * T.points) : 0,
      old = r.mileTop || 0;
    let got = 0;
    /* points are for beating your own best, so racing again cannot be used to collect them over and over */
    if (ok && !g.practice) {
      got = Math.max(0, pts - old);
      r.mileTop = Math.max(old, pts);
      r.pts += got;
      r.earned += got;
      if (won1) {
        r.train.mile = 1;
        delete r.owedMile;
        offerKit(r, MILE_PRIZE);
      }
      save(r);
    }
    $('trCard').hidden = $('ltPad').hidden = $('trStop').hidden = true;
    const news = g.practice
      ? `<p>In the shop, that score would be worth <b>${pts} points</b>.</p><p><b>That was practice, so nothing has changed.</b>${r.train.mile ? '' : mileOpen(r) ? ' To win the points and the prizes, run it from the shop.' : ` The real one in the shop unlocks when you finish all ${TRAIN_MAX} blocks of each kind of training.`}</p>`
      : `<div class="big pb">${got ? `${got} points won!` : `${pts} of ${T.points} points`}</div>${won1 ? '' : got ? `<p>A new best! You beat your old score of ${old}.</p>` : `<p>Your best is ${r.mileTop}. Beat it to win more points.</p>`}`;
    el.innerHTML = ok
      ? `${still ? '' : scoreLine(q)}<h2>${still ? '1500m done!' : q >= 0.92 ? 'World class! What a race!' : q >= 0.75 ? 'You ran with the best in the world!' : 'You hung on to the stars!'}</h2>${still ? '' : `<table><tr><th>How you did</th><th>Score</th></tr><tr><td>Time in the green zone</td><td class="t">${pct(e.green())}</td></tr><tr><td>Kicks in time</td><td class="t">${e.hits} of ${e.offered}</td></tr></table>`}${news}${won1 ? `${chTable(p, r)}<p>You are ${secsWord(before - fitness(r))} faster in every race from now on.</p><p><b>You also won the ${MILE_PRIZE.name} and the ${MILE_PRIZE.outfit} outfit.</b> It is under Prizes in the shop.</p>` : ''}`
      : `<h2>${e.end === 'tied' ? 'Too fast! Your legs tied up' : 'Dropped by the stars'}</h2><p>You reached <b>${Math.round(Math.min(1, e.at / T.secs) * 1500)}m of 1500m</b>, with ${e.hits} good ${e.hits === 1 ? 'kick' : 'kicks'}. ${e.end === 'tied' ? 'Too much lactate built up, and your legs could not go on.' : 'They got too far ahead, so the race was over.'}</p><p>${g.practice ? '' : `<b>No ${g.fun ? '' : 'boost or '}points this time.</b> `}${g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.'}</p><p class="small">${e.end === 'tied' ? 'Tip: when you see the headwind sign, tap Ease off three or four times.' : 'Tip: when there is a tailwind or the stars speed up, tap Push five times. Every missed kick costs you too.'}</p>`;
    el.innerHTML += `<div class="row" style="justify-content:center">${ok ? '<button class="go" id="trParty">Go to the party</button>' : ''}<button ${ok ? '' : 'class="go" '}id="trAgain">${ok ? 'Race again' : 'Try again'}</button><button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    el.style.pointerEvents = 'none';
    setTimeout(() => (el.style.pointerEvents = ''), 1000);
    el.hidden = false;
    if (ok) beep([523, 659, 784, 1047, 1319]);
    $('trShout').textContent = ok
      ? 'High fives with the 1500m stars!'
      : 'Even champions have bad days. Tomorrow is a new run.';
    el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    if (ok) $('trParty').onclick = mileParty;
    if (won1) {
      mileParty();
      backTo = $('trParty');
    }
    $('trAgain').onclick = () => openMile(g.practice);
    $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
  };

  /* ---------- the Olympic 1500m final, for runners who have finished the Oregon 1500m ----------
   Hold the pace, find a way through the pack, and then sprint. The race is worked out by makeOly in olympic.js. */
  const olyOpen = r => !!r.train.mile,
    olyPlace = r => (r.train.oly ? r.olyTop : 0);
  const olyGoals = r => [
    [
      'Finish the World-class 1500m in Oregon',
      olyOpen(r)
        ? 'Done'
        : mileOpen(r)
          ? 'It is open now. You can find it just above this one'
          : `To open that one, finish all ${TRAIN_MAX} blocks of all 3 kinds of training`,
      olyOpen(r)
        ? 1
        : mileOpen(r)
          ? 0.6
          : (0.6 * TRAINING.reduce((s, t) => s + Math.min(TRAIN_MAX, r.train[t.id]), 0)) / (3 * TRAIN_MAX),
    ],
  ];
  const olyShelf = r => {
    const T = OLY,
      open = olyOpen(r),
      did = r.train.oly,
      paid = r.owedOly,
      q = {
        id: 'oly',
        open,
        did,
        paid,
        cost: T.cost,
        rule: 'Finish the World-class 1500m in Oregon to unlock',
        goals: olyGoals(r),
      };
    return `<div class="shelf"><h2>Olympic 1500m final in London</h2><p class="small">The biggest race of all, in front of 80,000 people. Line up against nine of the best 1500m runners in the world, including Josh Kerr, Jakob Ingebrigtsen and Cole Hocker. Only the first three win a medal. This is the hardest challenge in the game.</p>${chBuilds(r, 'oly')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="oly" data-id="london" ${open && (did || paid || r.pts >= T.cost) ? '' : 'disabled'}>${chPic(r, q, olyPic())}${did ? 'Race the final again' : 'Race for an Olympic medal'}<small>Hold your pace, find a way through the pack, and kick for home at just the right moment.</small><small class="good"><b>${did ? `You have won ${OLY_MEDALS[r.olyTop].name.toLowerCase()}.${r.olyTop > 1 ? ' A better medal wins you more points' : ' You are the Olympic champion'}` : `Win a medal to boost your fitness for good, and get an outfit, a medal ceremony and the national anthem. Gold wins ${T.medals[2]} points, silver ${T.medals[1]} and bronze ${T.medals[0]}`}</b></small>${!did && r.olyTop ? `<small>Your best so far: ${olyNth(r.olyTop)}</small>` : ''}<small class="${paid && !did ? 'junk' : ''}">${!open ? '' : did ? 'Free' : paid ? '<b>Already paid for. Try again</b>' : T.cost + ' points'}</small></button></div></div>`;
  };
  const openOly = practice => {
    const r = me();
    if (!r || (!practice && (!olyOpen(r) || (!r.train.oly && !r.owedOly && r.pts < OLY.cost)))) return;
    const g = { practice, kind: 'oly', id: r.id, fun: practice || !!r.train.oly };
    go('home');
    session = g;
    go('track');
  };
  const olyTime = t => {
    const n = Math.round(t * 100);
    return `${Math.floor(n / 6000)}:${String(Math.floor(n / 100) % 60).padStart(2, '0')}.${String(n % 100).padStart(2, '0')}`;
  };
  const olyBrief = (g, r) => {
    const T = OLY,
      free = g.fun || r.owedOly;
    $('trCv').setAttribute(
      'aria-label',
      'Your runner in the Olympic 1500m final, in a packed stadium in London, with nine of the world’s best 1500m runners',
    );
    $('track').classList.add('mile');
    $('trH').textContent = g.practice ? 'Olympic 1500m final practice' : 'The Olympic 1500m final';
    $('trWhere').textContent = 'London';
    $('trShout').textContent = 'The stadium is full, and the crowd is roaring for the final!';
    $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
    $('trCard').hidden = false;
    $('trCard').innerHTML =
      `<h2>Three medals. Ten runners.</h2><p style="margin:6px 0 12px">Three and three quarter laps, and just over a minute to play. You always reach the finish, but you have to be in the <b>first three</b> to win a medal.</p>${chBuilds(r, 'oly', g.practice)}
    <div class="how"><p><b>1. Hold your pace.</b> Use <b>Push</b> and <b>Ease off</b> to stay in the green. Tuck in behind somebody to save energy. Running in front, out wide or too fast uses it up.<span class="byKey"> Keys: <kbd>→</kbd> and <kbd>←</kbd>.</span></p>
    <p style="margin-top:10px"><b>2. Find your racing line.</b> You cannot run through people. Use <b>Move in</b> and <b>Move out</b> to change lanes.<span class="byKey"> Keys: <kbd>↑</kbd> and <kbd>↓</kbd>.</span> The little map shows everyone from above, with a green box where there is room. The inside lane is the shortest way round, but you can get boxed in there. Find some space before the last lap.</p>
    <p style="margin-top:10px"><b>3. Kick for home.</b> The <b>Kick</b> button opens at the bell, with 400 metres to go.<span class="byKey"> Key: <kbd>K</kbd> or the space bar.</span> You can only kick once. Then tap <b>Left</b> and <b>Right</b> in turn as fast as you can, and keep changing lanes to get past people.</p>
    <p style="margin-top:10px"><b>When should you kick?</b> Kick too early and your energy runs out before the line. Kick too late and there is not enough track left to catch them. The more energy you have saved, the earlier you can go.</p></div>
    <h3 style="margin:16px 0 6px">The other finalists</h3><table><tr><th>Runner</th><th>What he did</th></tr>${OLY_FIELD.map(q => `<tr><td style="overflow-wrap:normal">${q.name}<br><small>${q.from}</small></td><td>${q.did}</td></tr>`).join('')}</table>
    <p class="small" style="margin:8px 0 12px">This race is make-believe. None of these runners is connected with the game, and neither are the Olympic Games.</p>
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and your fitness and points stay the same.' : g.fun ? `You have already won ${OLY_MEDALS[r.olyTop].name.toLowerCase()}, so this is free. ${r.olyTop > 1 ? 'Win a better medal and you get the difference in points.' : 'Can you win it again?'}` : `${r.owedOly ? 'You have already paid, so this try is free.' : `It costs ${T.cost} points. If you do not win a medal, you can try again without paying twice.`}`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Go to the start line' : `Enter the final for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
    $('trGo').onclick = () => runOly(g);
    warmUp('race-oly');
    if (viaTape() && !S.mute) setTimeout(() => makeTape('race-oly').then(() => warmUp('race-olyparty')), 500);
    const lk = look(r),
      e = makeOly();
    animate(t => {
      const { c, w } = fit($('trCv')),
        X = Math.min(w * 0.4, 420),
        d = t * 8 + 30;
      e.me.d = d;
      e.me.lane = e.me.want = 1;
      e.men.forEach((q, i) => {
        q.d = d + [9, 5, 14, -5, -9, 19, -14, 24, -20][i];
        q.lane = [0, 2, 1, 0, 2, 0, 1, 2, 0][i];
        q.v = 0.8;
      });
      drawOlympic(c, w, d * PXM, t, olyBend(d), X);
      drawOlyPack(c, w, X, e, { legs: t * 8, look: lk, pose: 'run', tm: t });
    });
  };
  const runOly = g => {
    const r = me(),
      T = OLY;
    if (g !== session || g.over || g.tap || (!g.practice && !olyOpen(r))) return;
    if (!g.fun && !r.owedOly) {
      if (r.pts < T.cost) return go('shop');
      keepOld(r);
      r.pts -= T.cost;
      r.owedOly = 1;
      save(r);
    }
    const e = (g.e = makeOly());
    if (calm) {
      g.over = true;
      return olyEnd(g, true);
    }
    tapeStart('race-oly');
    const song = PARKSONGS.oly,
      lk = { ...look(r), track: {} },
      feet = { L: $('olEase'), R: $('olPush'), I: $('olIn'), O: $('olOut'), D: $('olKick') },
      label = (f, s) => {
        if (feet[f].firstChild.textContent !== s) feet[f].firstChild.textContent = s;
      };
    let state = 'set',
      t = -COUNT_SECS,
      legs = 0,
      was = 0,
      said = '',
      hush = 0,
      stop = 0,
      lap = 0,
      last = '',
      move = -1,
      going = false,
      tiedSaid = false,
      place = 0,
      boxAt = -9;
    $('trCard').hidden = true;
    $('olPad').hidden = $('trStop').hidden = false;
    $('olPad').classList.remove('sprint');
    label('L', 'Ease off');
    label('R', 'Push');
    label('D', 'Kick');
    $('olPad').focus({ preventScroll: true });
    showPic();
    const say = (words, secs = 0) => {
      if (words !== said) $('trShout').textContent = said = words;
      hush = t + secs;
    };
    const count = countIn(words => say(words, words === 'Go!' ? 0.9 : 0));
    g.tap = foot => {
      feet[foot].classList.add('down');
      setTimeout(() => feet[foot].classList.remove('down'), 90);
      if (state !== 'run') return;
      if (foot === 'D') {
        if (e.kicked) return;
        if (e.kick()) {
          beep([660, 880, 1175], 'square', 0.07);
          say('Sprint! Left, right, left, right!', 2.4);
          $('olPad').classList.add('sprint');
          label('L', 'Left');
          label('R', 'Right');
          label('D', 'Go!');
        } else {
          beep([200], 'sine', 0.08);
          say('Not yet! Kick opens at the bell, with 400 metres to go.', 1.6);
        }
        return;
      }
      if (foot === 'I' || foot === 'O') {
        if (e.steer(foot === 'I' ? -1 : 1)) beep([520], 'sine', 0.04);
        else {
          beep([190], 'sine', 0.07);
          if (t > hush - 0.6)
            say(
              foot === 'I' && e.me.want < 0.5
                ? 'You are already on the inside.'
                : foot === 'O' && e.me.want > T.lanes - 1.5
                  ? 'You are already as wide as you can go.'
                  : 'No room there! Wait for a gap.',
              0.8,
            );
        }
        return;
      }
      if (e.kicked) return void e.tap(foot);
      e.press(foot === 'R' ? 1 : -1);
      beep([foot === 'R' ? 260 : 180], 'sine', 0.05);
    };
    g.peek = () => ({
      state,
      t,
      d: e.me.d,
      x: e.x,
      energy: e.energy,
      kicked: e.kicked,
      box: e.box,
      place: e.place(),
      cad: e.cad,
      lane: e.me.want,
    });
    const LAPS = [
      [300, 'Three laps to go. Settle in, and stay relaxed.'],
      [700, 'Two laps to go. Save your energy.'],
      [940, 'Nearly the last lap. Find some space, so that you are not boxed in!'],
      [1100, 'There is the bell! One lap to go. Pick your moment to kick!'],
    ];
    animate(tm => {
      if (g.over) return false;
      const dt = Math.min(0.1, tm - was);
      was = tm;
      t += dt;
      count(tm);
      if (state === 'set' && t >= 0) state = 'run';
      if (state === 'run') {
        e.step(dt);
        if (LAPS[lap] && e.me.d >= LAPS[lap][0]) {
          if (lap === 3) beep([1568, 1568, 1568, 1568, 1568], 'triangle', 0.12);
          say(LAPS[lap++][1], 2.6);
        }
        const m = e.moves.findIndex(q => e.me.d > q[0] - 6 && e.me.d < q[1]);
        if (m > move) {
          move = m;
          const up = e.moves[m][2] > 0;
          beep(up ? [659, 784] : [587, 494], 'triangle', 0.09);
          say(
            up
              ? 'They are speeding up! Push to go with them.'
              : 'The pace has dropped. Ease off, and do not hit the front.',
            2.2,
          );
        }
        if (!going && e.men.filter(q => q.d > q.kick).length > 1) {
          going = true;
          if (!e.kicked) say('They are kicking for home!', 1.8);
        }
        if (e.tied && !tiedSaid) {
          tiedSaid = true;
          beep([240, 200], 'triangle', 0.12);
          say(e.kicked ? 'Your legs have run out of energy. Hang on!' : 'You have used up all your energy!', 2.4);
        }
        if (e.box === 2 && t - boxAt > 5 && t > hush) {
          boxAt = t;
          say('You are boxed in! Ease off a little, or wait for a gap.', 1.8);
        } else if (e.box === 1 && t - boxAt > 2.4 && (e.kicked || t > hush) && t > 3) {
          boxAt = t;
          say('Somebody is in your way. Move out!', 1.5);
        }
        if (t > 1 && t < 1.2) say('Push until you reach the green, and keep pushing.', 2.2);
        else if (t > hush && !e.kicked) {
          if (e.x > T.zone[1] + 8) say('Too fast! You are burning your energy.', 1.4);
          else if (e.x < T.zone[0] - 10) say('You are dropping back. Push!', 1.4);
          else if (e.me.d > 100 && e.me.d < T.bell)
            say(
              e.tuck
                ? 'Tucked in and saving energy. Lovely running.'
                : 'You are out in the wind. Tuck in behind somebody.',
              1.6,
            );
        }
        if (e.end) {
          place = e.place();
          state = 'done';
          stop = tm;
          $('olPad').hidden = $('trStop').hidden = true;
          say(
            place === 1
              ? `GOLD! ${r.name} is the Olympic champion!`
              : T.first
                ? `${r.name} finishes ${olyNth(place)}. Only gold wins this one.`
                : place < 4
                  ? `${OLY_MEDALS[place].name.toUpperCase()}! ${r.name} has won an Olympic medal!`
                  : `${r.name} finishes ${olyNth(place)} in the Olympic final.`,
          );
          beep(place < 4 ? [523, 659, 784, 1047, 1319] : [523, 494, 440], 'triangle', 0.16);
        }
      }
      const after = stop ? tm - stop : 0;
      if (stop) {
        e.after(dt);
        hushBand(0.6);
        if (after > 3.4) {
          g.over = true;
          return (olyEnd(g), false);
        }
      } else if (t >= 0) keepPlaying('song', t, songLen(song), 9000, 0.5, songBar('oly'));
      if (state !== 'set')
        legs += dt * (e.kicked && !stop ? 10.5 + 4 * Math.min(1, e.cad / T.need) : 10.4) * Math.min(1, e.me.v);
      const { c, w } = fit($('trCv')),
        X = Math.min(w * 0.4, 420),
        d = e.me.d;
      lk.mood = e.tied || (!e.kicked && e.energy < 0.25) ? 'weary' : null;
      drawOlympic(c, w, d * PXM, tm, olyBend(Math.max(0, d)), X);
      if (e.kicked && !stop && !e.tied)
        for (let i = 0; i < 8; i++) {
          const x = X - 34 - ((rnd(i) * 90 + tm * 260) % 130),
            y = olyRow(e.me.lane) - 110 + i * 13;
          limb(c, [x, y], [x - 34, y], 2.4, i % 2 ? '#eaff3dc0' : '#ffffffb0');
        }
      drawOlyPack(c, w, X, e, {
        legs,
        look: lk,
        pose: state === 'set' ? 'rest' : stop && after > 0.5 && place < 4 ? 'win' : 'run',
        tm,
        end: !!stop,
      });
      if (lk.mood && lk.track.mouth) {
        const m = lk.track.mouth.map(z => z / ($('trCv').height / 420));
        drawSweat(c, m[0], m[1], tm);
      }
      /* the race facts, top right, and the view from above */
      const now = stop ? place : e.place(),
        togo = Math.max(0, Math.ceil(T.metres - Math.max(0, d)));
      box(c, w - 130, 10, 120, 62, '#150a1be0', 12);
      OLY_TEXT(c, olyNth(now), w - 70, 42, 36, now < 4 ? '#ffd23d' : '#fff');
      OLY_TEXT(c, stop ? olyTime(e.me.done * T.clock) : `${togo}m to go`, w - 70, 63, 19, '#eaff3d');
      if (!stop) {
        const wide = Math.min(w - 20, 420);
        drawOlyMap(c, w - 10 - wide, 78, wide, e, tm);
      }
      if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
      const on = state === 'run',
        at = on ? e.where() : '';
      $('olNeedle').style.left = e.kicked
        ? Math.min(98, (e.cad / T.need) * 88) + '%'
        : Math.min(98, Math.max(2, e.x)) + '%';
      feet.R.classList.toggle('lit', on && (e.kicked ? true : at === 'low'));
      feet.L.classList.toggle('lit', on && (e.kicked ? true : at === 'high'));
      const open = on && !e.kicked && d >= T.bell;
      feet.D.classList.toggle('lit', open);
      feet.D.classList.toggle('shut', !open);
      [
        ['I', -1],
        ['O', 1],
      ].forEach(([f, z]) => feet[f].classList.toggle('lit', on && e.room(z)));
      const word = !on
        ? 'Get ready'
        : e.kicked
          ? e.tied
            ? 'Hang on!'
            : e.cad > T.need * 0.95
              ? 'Flying!'
              : 'Tap faster!'
          : { in: e.tuck ? 'Tucked in' : 'Good pace', low: 'Too slow. Push!', high: 'Too fast. Ease off!' }[at];
      if (word !== last) {
        $('olWord').textContent = last = word;
        $('olWord').classList.toggle('warn', (at === 'high' && !e.kicked) || e.tied);
      }
      const front = Math.max(...e.men.map(q => q.d)) - d;
      $('olRate').textContent = front > 0.5 ? `${Math.round(front)}m behind the leader` : 'In the lead!';
      $('olDist').style.width = Math.max(0, Math.min(1, d / T.metres)) * 100 + '%';
      $('olDistN').textContent = `${Math.min(T.metres, Math.max(0, Math.round(d)))} of ${T.metres}m`;
      $('olLegs').style.width = e.energy * 100 + '%';
      $('olLegs').className = e.energy < 0.3 ? 'low' : '';
      $('olLegsN').textContent = Math.round(e.energy * 100) + '%';
    });
  };
  /* the podium for the ceremony: the player on their step, and the best two of the others */
  const olyPodium = (r, place, men, a = OLY_PRIZE, field = OLYMPIANS) => {
    const lk = { ...look(r), vest: a.vest, shorts: a.kit.short, socks: a.kit.sock, hat: null, glasses: null },
      others = men.map(i => ({ name: field[i].tag, from: field[i].from, look: field[i].look }));
    others.splice(place - 1, 0, { me: true, name: r.name, from: 'Great Britain', look: lk });
    return others.slice(0, 3);
  };
  const olyParty = (place, men) => {
    const r = me(),
      t0 = performance.now(),
      had = olyPlace(r),
      at = place || had || 1,
      song = PARKSONGS.olyparty,
      len = songLen(song),
      podium = olyPodium(r, at, men || [0, 1]);
    if ($('finale').hidden) backTo = document.activeElement;
    $('finale').hidden = false;
    showFinFace(r);
    $('finale').setAttribute('aria-label', 'Olympic medal ceremony');
    cancelAnimationFrame(finFrame);
    stopMusic();
    hushBand(0.03);
    $('finT').textContent =
      place || had
        ? `${r.name} won ${OLY_MEDALS[at].name.toLowerCase()} in the Olympic 1500m final. This is a make-believe ceremony for the game.`
        : 'Preview only. Finish in the top three of the Olympic 1500m final to win a medal.';
    $('finX').textContent = 'Leave the podium';
    if (!calm) tapeStart('race-olyparty', true);
    const tick = now => {
      if ($('finale').hidden) return;
      const t = calm ? 27 : Math.max(0, now - t0) / 1000;
      if (!calm) {
        if (t < 110) keepPlaying('song', t, len, 9000, 0.55, songBar('olyparty'));
        else hushBand(0.6);
      }
      drawOlyParty($('finCv'), t, r.name, at, podium);
      if (!calm) finFrame = requestAnimationFrame(tick);
    };
    document.fonts.ready.then(() => {
      cancelAnimationFrame(finFrame);
      finFrame = requestAnimationFrame(tick);
    });
    $('finX').focus();
  };
  const olyEnd = (g, still) => {
    if (g.master) return masterEnd(g, still);
    hushBand();
    const r = S.runners[g.id];
    if (!r) return;
    const T = OLY,
      e = g.e,
      table = still ? null : e.table(),
      place = still ? 3 : e.place(),
      won = place < 4,
      worth = p => (p > 0 && p < 4 ? T.medals[3 - p] : 0),
      old = r.olyTop || 0,
      p = profileOf(r),
      before = fitness(r),
      won1 = won && !g.practice && !r.train.oly,
      el = $('trEnd');
    let got = 0;
    /* the others in the order they finished, for the podium */ const men = still
      ? [0, 1]
      : table.filter(q => !q.me).map(q => q.who);
    if (!g.practice) {
      if (!still && e.me.done) r.olyBest = Math.min(r.olyBest || 1e6, Math.round(e.me.done * T.clock * 100));
      got = Math.max(0, worth(place) - worth(old));
      r.olyTop = old ? Math.min(old, place) : place;
      r.pts += got;
      r.earned += got;
      if (won1) {
        r.train.oly = 1;
        delete r.owedOly;
        offerKit(r, OLY_PRIZE);
      }
      save(r);
    }
    const m = OLY_MEDALS[place];
    $('trCard').hidden = $('olPad').hidden = $('trStop').hidden = true;
    const why = still
      ? ''
      : e.tied && e.kicked && e.tiedAt < T.metres - 25
        ? `Your energy ran out with ${Math.round(T.metres - e.tiedAt)} metres to go. Kick a little later next time, or save more energy early on by tucking in.`
        : e.tied
          ? 'You ran out of energy before the sprint. Stay in the green and tuck in behind somebody.'
          : !e.kicked
            ? 'You never kicked! Press Kick in the last lap, then tap left and right as fast as you can.'
            : e.kicked > T.metres - 200
              ? `You kicked with only ${Math.round(T.metres - e.kicked)} metres to go, and still had ${pct(e.energy)} of your energy left. Go a little earlier next time.`
              : e.energy > 0.15
                ? `You still had ${pct(e.energy)} of your energy left at the end. Kick earlier, or tap faster in the sprint.`
                : 'You judged your energy well. Get nearer the front before the bell, and move out early so that nobody can box you in.';
    const news = g.practice
      ? `<p><b>That was practice, so nothing has changed.</b>${won ? ` In the real final, ${m.name.toLowerCase()} is worth ${worth(place)} points.` : ''}${olyOpen(r) ? '' : ' The real one in the shop unlocks when you finish the World-class 1500m in Oregon.'}</p>`
      : got
        ? `<div class="big pb">${got} points won!</div>${won1 ? '' : `<p>A better medal! It was ${OLY_MEDALS[old].name.toLowerCase()} before.</p>`}`
        : won
          ? `<p>Your best is still ${r.olyTop === place ? 'the same medal' : OLY_MEDALS[r.olyTop].name.toLowerCase()}, so there are no extra points this time.</p>`
          : '';
    el.innerHTML = `${won ? `<div class="olyMedal">${olyBadge(place)}</div>` : ''}<h2>${won ? (place === 1 ? 'Olympic champion!' : `${m.name} medal!`) : `${olyNth(place)} in the Olympic final`}</h2>${still ? '' : `<p>${e.men.length + 1} runners, and ${esc(r.name)} finished <b>${olyNth(place)}</b> in <b>${olyTime(e.me.done * T.clock)}</b>.</p>`}${news}${won1 ? `${chTable(p, r)}<p>You are ${secsWord(before - fitness(r))} faster in every race from now on.</p><p><b>You also won the ${OLY_PRIZE.outfit} outfit.</b> It is under Prizes in the shop.</p>` : ''}${won || still ? '' : `<p><b>What to try next time:</b> ${why}</p><p>${g.practice || g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.'}</p>`}${table ? `<table class="olyTable"><tr><th>Place</th><th>Runner</th><th>Time</th></tr>${table.map((q, i) => `<tr${q.me ? ' class="mine"' : ''}><td>${i + 1}</td><td>${q.me ? esc(r.name) : OLY_FIELD[q.who].name}<br><small>${q.me ? 'You' : OLY_FIELD[q.who].from}</small></td><td class="t">${olyTime(q.t)}</td></tr>`).join('')}</table>` : ''}
    <div class="row" style="justify-content:center">${won ? '<button class="go" id="trParty">Watch the medal ceremony</button>' : ''}<button ${won ? '' : 'class="go" '}id="trAgain">${won ? 'Race again' : 'Try again'}</button><button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    el.style.pointerEvents = 'none';
    setTimeout(() => (el.style.pointerEvents = ''), 1000);
    el.hidden = false;
    el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    $('trAgain').onclick = () => openOly(g.practice);
    $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
    if (won) {
      $('trParty').onclick = () => olyParty(place, men);
      olyParty(place, men);
      backTo = $('trParty');
    }
  };

  /* ---------- the European Cross Country Championships, for runners with CROSS.blocks blocks of each kind of training ----------
   Hold the effort over changing ground, jump the obstacles, and then tap as fast as possible from the last hill to the line. The race is worked out by makeCross in cross.js. */
  const crossOpen = r => TRAINING.every(t => r.train[t.id] >= CROSS.blocks),
    crossPlace = r => (r.train.cross ? r.crossTop : 0);
  const crossShelf = r => {
    const T = CROSS,
      open = crossOpen(r),
      did = r.train.cross,
      paid = r.owedCross,
      q = {
        id: 'cross',
        open,
        did,
        paid,
        cost: T.cost,
        rule: `Finish ${T.blocks} blocks of all 3 kinds of training to unlock`,
        goals: blockGoals(r, T.blocks),
      };
    return `<div class="shelf"><h2>European Cross Country Championships</h2><p class="small">Mud, sand, hay bales and a sprint finish in Belgrade. Race against every man who has won an individual senior medal since 2021, including Jakob Ingebrigtsen, Yann Schrub and Emile Cairess.</p>${chBuilds(r, 'cross')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="cross" data-id="belgrade" ${open && (did || paid || r.pts >= T.cost) ? '' : 'disabled'}>${chPic(r, q, crossPic())}${did ? 'Race the championships again' : 'Race for a European medal'}<small>Keep your effort steady over changing ground, jump all ten obstacles cleanly to stay with the leaders, and kick from the last hill to the line.</small><small class="good"><b>${did ? `You have won ${OLY_MEDALS[r.crossTop].name.toLowerCase()}.${r.crossTop > 1 ? ' Can you turn it into gold?' : ' You are the European champion'}` : 'Finish in the top three to boost your fitness for good, and win a medal and a champion’s tracksuit, with a medal ceremony and the national anthem'}</b></small>${!did && r.crossTop ? `<small>Your best so far: ${olyNth(r.crossTop)}</small>` : ''}<small class="${paid && !did ? 'junk' : ''}">${!open ? '' : did ? 'Free' : paid ? '<b>Already paid for. Try again</b>' : T.cost + ' points, and then every try is free'}</small></button></div></div>`;
  };
  const openCross = practice => {
    const r = me();
    if (!r || (!practice && (!crossOpen(r) || (!r.train.cross && !r.owedCross && r.pts < CROSS.cost)))) return;
    const g = { practice, kind: 'cross', id: r.id, fun: practice || !!r.train.cross };
    go('home');
    session = g;
    go('track');
  };
  const crossBrief = (g, r) => {
    const T = CROSS,
      free = g.fun || r.owedCross;
    ltWords(['Too easy', 'Race effort', 'Too hard', 'Tiredness']);
    $('trCv').setAttribute(
      'aria-label',
      'Your runner on a muddy cross country course in a park in Belgrade, with thirteen of Europe’s best cross country runners',
    );
    $('trH').textContent = g.practice ? 'Cross country practice' : 'European Cross Country Championships';
    $('trWhere').textContent = 'Belgrade';
    $('trShout').textContent = 'It is cold, it is muddy, and the crowd is out in force!';
    $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
    $('trCard').hidden = false;
    $('trCard').innerHTML =
      `<h2>Three medals. Fourteen runners.</h2><p style="margin:6px 0 12px">Five laps of the park, and about a minute and a half to play. You need to be in the <b>first three</b> to win a medal.</p>${chBuilds(r, 'cross', g.practice)}
    <div class="keyTip"><h3>Jumping well wins this race</h3><p>There are <b>${2 * T.laps} jumps</b>. Clear at least ${2 * T.laps - 1} of them to stay with the leaders. A missed jump costs you <b>3 to 5 metres</b>, and two or three misses usually cost you a medal.</p><p><b>Orange sign:</b> get ready. <b>Red sign:</b> press Jump straight away.</p></div>
    <div class="how"><p><b>1. Keep your effort steady.</b> Use <b>Push</b> and <b>Ease off</b> to stay in the green, and you will work your way up to the leaders.<span class="byKey"> Keys: <kbd>→</kbd> and <kbd>←</kbd>.</span></p>
    <ul style="margin:8px 0 0 20px"><li><b>Mud and sand</b> make running harder, so ease off. The mud gets worse every lap.</li><li><b>Tight turns</b> slow you down, so push out of them.</li><li><b>Too hard</b> for too long and your legs go. You lose lots of places while they recover.</li></ul>
    <p style="margin-top:10px"><b>2. Jump the obstacles.</b> Press <b>Jump</b><span class="byKey"> (<kbd>↑</kbd>, <kbd>D</kbd> or the space bar)</span> when the sign turns red. Clip the <b>hay bales</b> and you stumble. Jump the <b>barrier</b> and you take a shortcut, but miss it and you have to go the long way round.</p>
    <p style="margin-top:10px"><b>3. Kick from the last hill.</b> When you reach it, both big buttons turn into <b>Kick</b>. Hit them as fast as you can, all the way to the line. It does not matter how tired you are!</p></div>
    <h3 style="margin:16px 0 6px">Who you are racing</h3><table><tr><th>Runner</th><th>European medals</th></tr>${CROSS_FIELD.map(q => `<tr><td style="overflow-wrap:normal">${q.name}<br><small>${q.from}</small></td><td>${q.did}</td></tr>`).join('')}</table>
    <p class="small" style="margin:8px 0 12px">The laps are based on the 2026 course in Friendship Park. The real course is flat, so the last hill is an extra for the game. This race is make-believe, and nobody in it is connected with the game.</p>
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and nothing you win here is kept.' : g.fun ? `You have already won ${OLY_MEDALS[r.crossTop].name.toLowerCase()}, so this is free. ${r.crossTop > 1 ? 'Go for a better medal!' : 'Can you win it again?'}` : `${r.owedCross ? 'You have already paid, so this try is free.' : `It costs ${T.cost} points once, and after that every try is free.`}`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Go to the start line' : `Enter the race for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
    $('trGo').onclick = () => runCross(g);
    warmUp('race-cross');
    if (!viaTape() && !S.mute) setTimeout(() => crowdWarm(22050), 300);
    if (viaTape() && !S.mute) setTimeout(() => makeTape('race-cross').then(() => warmUp('race-crossparty')), 500);
    const lk = look(r),
      e = makeCross();
    animate(t => {
      const { c, w } = fit($('trCv')),
        X = Math.min(w * 0.4, 420),
        d = (t * 8) % 1300;
      e.me.d = d;
      e.men.forEach((q, i) => {
        q.d = d + [11, 6, 15, -5, -9, 21, -14, 26, -19, 33, -24, 38, -30][i];
        q.v = 0.8;
      });
      drawPark(c, w, d, t, X);
      drawCrossPack(c, w, X, e, {
        legs: t * 8,
        look: lk,
        pose: 'run',
        tm: t,
        hop: Math.max(...e.jumps.map(j => crossHop(d - j.d))),
      });
    });
  };
  /* the race music with the crowd in it, for everything that plays it live */
  const crossBar = (out, n, t) => {
    songBar('cross')(out, n, t);
    const L = songLen(PARKSONGS.cross),
      CR = 22050;
    for (const [at, x, v] of crowdPlan(CR))
      if (at >= n * L && at < (n + 1) * L) {
        const b = ac.createBuffer(1, x.length, CR),
          q = ac.createBufferSource(),
          g = ac.createGain();
        b.getChannelData(0).set(x);
        q.buffer = b;
        g.gain.value = v * 0.7;
        q.connect(g).connect(out);
        q.start(t + at - n * L);
      }
  };
  const runCross = g => {
    const r = me(),
      T = CROSS;
    if (g !== session || g.over || g.tap || (!g.practice && !crossOpen(r))) return;
    if (!g.fun && !r.owedCross) {
      if (r.pts < T.cost) return go('shop');
      r.pts -= T.cost;
      r.owedCross = 1;
      save(r);
    }
    const e = (g.e = makeCross());
    if (calm) {
      g.over = true;
      return crossEnd(g, true);
    }
    tapeStart('race-cross');
    const song = PARKSONGS.cross,
      lk = { ...look(r), track: {} },
      feet = { L: $('ltEase'), R: $('ltPush'), D: $('ltDrink') };
    let state = 'set',
      t = -COUNT_SECS,
      legs = 0,
      was = 0,
      said = '',
      hush = 0,
      stop = 0,
      lap = 0,
      last = '',
      place = 0,
      zone = '',
      warned = null,
      told = 0;
    $('trCard').hidden = true;
    $('ltPad').hidden = $('trStop').hidden = false;
    $('ltPad').classList.remove('sprint');
    $('ltPad').focus({ preventScroll: true });
    showPic();
    const say = (words, secs = 0) => {
        if (words !== said) $('trShout').textContent = said = words;
        hush = t + secs;
      },
      count = countIn(words => say(words, words === 'Go!' ? 0.9 : 0));
    g.tap = foot => {
      feet[foot].classList.add('down');
      setTimeout(() => feet[foot].classList.remove('down'), 70);
      if (state !== 'run') return;
      if (e.kicking) return void e.tap();
      if (foot === 'D') {
        const k = e.jump();
        if (k === 'bales') {
          beep([523, 784], 'square', 0.05);
          say('Clean jump! You are staying in contention.', 1.2);
        } else if (k === 'barrier') {
          beep([523, 784, 1047], 'square', 0.05);
          say('Clean jump! You took the short way.', 1.2);
        } else if (k) {
          beep([200], 'sine', 0.08);
          say('Too early! Wait until the sign turns red.', 1.2);
        }
        return;
      }
      e.press(foot === 'R' ? 1 : -1);
      beep([foot === 'R' ? 260 : 180], 'sine', 0.05);
    };
    g.peek = () => ({
      state,
      t,
      d: e.me.d,
      x: e.x,
      tired: e.tired,
      kicking: e.kicking,
      next: e.next() ? e.next().d - e.me.d : null,
      place: e.place(),
      cad: e.cad,
      good: e.good,
    });
    const GROUND = {
      mud: ['Here comes the mud! Ease off a little.', 'Mud again, and it is worse this time. Ease off!'],
      sand: ['Deep sand! Ease off and keep it light.', 'Sand! Ease off.'],
      bend: ['Tight turns! Push to keep your speed.', 'Tight turns! Push!'],
    };
    animate(tm => {
      if (g.over) return false;
      const dt = Math.min(0.1, tm - was);
      was = tm;
      t += dt;
      count(tm);
      if (state === 'set' && t >= 0) state = 'run';
      if (state === 'run') {
        e.step(dt);
        const at = crossAt(e.me.d);
        if (at.lap > lap && !e.kicking) {
          lap = at.lap;
          if (lap === T.laps - 1) beep([1568, 1568, 1568, 1568], 'triangle', 0.12);
          say(
            lap === T.laps - 1
              ? 'There is the bell! Last lap!'
              : `Lap ${lap + 1} of ${T.laps}. ${e.place() < (T.first ? 2 : 4) ? (T.first ? 'You are winning!' : 'You are in a medal place!') : `You are ${olyNth(e.place())}.`}`,
            1.8,
          );
        }
        const on = crossOn(e.me.d + 9);
        if (on !== zone) {
          zone = on;
          if (on && !e.kicking) {
            beep(on === 'bend' ? [587, 740] : [494, 392], 'triangle', 0.08);
            say(GROUND[on][lap ? 1 : 0], 1.6);
          }
        }
        const j = e.next();
        if (j && !j.done && j !== warned && j.d - e.me.d < T.window[1]) {
          warned = j;
          beep([988, 988], 'square', 0.05);
        }
        while (e.news.length) {
          const n = e.news.shift();
          if (n === 'hill') {
            beep([660, 880, 1175, 1568], 'square', 0.07);
            $('ltPad').classList.add('sprint');
            feet.L.querySelector('b').textContent = feet.R.querySelector('b').textContent = 'Kick!';
            say('The last hill! Hit Kick as fast as you can!', 9);
          } else if (n === 'blown') {
            beep([240, 200], 'triangle', 0.14);
            say('Too hard for too long! Your legs have gone. Ease off and recover.', 2.6);
          } else {
            beep([240, 180], 'triangle', 0.1);
            say(
              n === 'bales'
                ? 'Missed jump! That cost you 3 metres.'
                : 'Missed jump! The long way round cost you 5 metres.',
              2,
            );
          }
        }
        if (t > 1 && t < 1.2) say('Push into the green, and jump when the sign turns red!', 2.4);
        else if (t > hush && !e.kicking) {
          if (e.tired > 0.6) say('You are getting tired. Ease off!', 1.4);
          else if (e.x < T.zone[0] - 9) say('Too easy! Push, or they will get away.', 1.4);
          else if (t - told > 7) {
            told = t;
            const p = e.place();
            say(
              p < (T.first ? 2 : 4)
                ? `You are ${T.first ? 'winning' : 'in a medal place'}. Keep it steady!`
                : e.jumps.some(q => q.done && !q.ok)
                  ? 'Clean jumps will get you back to the leaders.'
                  : 'Steady effort and clean jumps. You are moving up!',
              1.8,
            );
          }
        }
        if (e.end) {
          place = e.place();
          state = 'done';
          stop = tm;
          $('ltPad').hidden = $('trStop').hidden = true;
          say(
            place === 1
              ? `GOLD! ${r.name} is the European champion!`
              : T.first
                ? `${r.name} finishes ${olyNth(place)}. Only first place wins this one.`
                : place < 4
                  ? `${OLY_MEDALS[place].name.toUpperCase()}! ${r.name} has won a European medal!`
                  : `${r.name} finishes ${olyNth(place)} in Europe.`,
          );
          beep(place < 4 ? [523, 659, 784, 1047, 1319] : [523, 494, 440], 'triangle', 0.16);
        }
      }
      const after = stop ? tm - stop : 0;
      if (t >= 0 && after < 2.6) keepPlaying('song', t, songLen(song), 9000, 0.5, crossBar);
      else if (stop) hushBand(0.4);
      if (stop) {
        e.after(dt);
        if (after > 3.4) {
          g.over = true;
          return (crossEnd(g), false);
        }
      }
      const { c, w } = fit($('trCv')),
        X = Math.min(w * 0.4, 420),
        d = e.me.d,
        air = e.t - e.air,
        hop = !e.kicking && air < 0.5 ? 34 * Math.sin((air / 0.5) * Math.PI) : 0,
        trip = e.trip && e.t - e.trip < 0.5 ? Math.sin(((e.t - e.trip) / 0.5) * Math.PI) : 0;
      if (state !== 'set' && !hop)
        legs +=
          dt *
          (e.kicking && !stop ? 10.4 + 3.6 * Math.min(1.1, e.cad / T.kick.need) : 10) *
          Math.min(1, Math.max(0.4, e.me.v));
      lk.mood = e.blown || (e.tired > 0.6 && !e.kicking) ? 'weary' : null;
      drawPark(c, w, d, tm, X);
      if (e.kicking && !stop && e.cad > T.kick.need * 0.7)
        for (let i = 0; i < 8; i++) {
          const x = X - 34 - ((rnd(i) * 90 + tm * 260) % 130),
            y = crossRow(2) + crossLift(X, X, d) - 110 + i * 13;
          limb(c, [x, y], [x - 34, y], 2.4, i % 2 ? '#eaff3dc0' : '#ffffffb0');
        }
      drawCrossPack(c, w, X, e, {
        legs,
        look: lk,
        pose: state === 'set' ? 'rest' : stop && after > 0.5 && place < 4 ? 'win' : 'run',
        tm,
        end: !!stop,
        hop,
        trip,
      });
      if (lk.mood) drawSweat(c, X + 8, crossRow(2) + crossLift(X, X, d) - 118, tm);
      const now = stop ? place : e.place();
      box(c, w - 130, 10, 120, 62, '#150a1be0', 12);
      OLY_TEXT(c, olyNth(now), w - 70, 42, 36, now < 4 ? '#ffd23d' : '#fff');
      OLY_TEXT(
        c,
        stop
          ? mmss(e.me.done * T.clock)
          : e.kicking
            ? `${Math.max(0, Math.ceil(((T.finish - d) * T.real) / T.finish))}m to go`
            : lap === T.laps - 1
              ? 'Last lap'
              : `Lap ${lap + 1} of ${T.laps}`,
        w - 70,
        63,
        19,
        '#eaff3d',
      );
      drawJumpCount(c, e.jumps);
      const j = state === 'run' && !e.kicking ? e.next() : null,
        far = j && !j.done ? j.d - d : 99;
      if (far < 27 && far > T.window[0])
        drawJumpNow(
          c,
          Math.min(w - 52, X + 128),
          122,
          far < T.window[1],
          tm,
          j.kind === 'bales' ? 'HAY BALES' : 'BARRIER',
        );
      if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
      const on = state === 'run',
        at = on ? e.where() : '',
        due = on && !e.kicking && far > T.window[0] && far < T.window[1];
      $('ltNeedle').style.left = e.kicking
        ? Math.min(98, (e.cad / T.kick.need) * 85) + '%'
        : Math.min(98, Math.max(2, e.x)) + '%';
      feet.R.classList.toggle('lit', on && (e.kicking || at === 'low'));
      feet.L.classList.toggle('lit', on && (e.kicking || at === 'high'));
      feet.D.classList.toggle('lit', due);
      feet.D.classList.toggle('due', due);
      const word = !on
        ? 'Get ready'
        : e.kicking
          ? e.cad > T.kick.need * 0.9
            ? 'Flying!'
            : 'Faster! Faster!'
          : due
            ? 'Jump now!'
            : e.blown
              ? 'Legs gone!'
              : { in: 'Good effort', low: 'Too easy. Push!', high: 'Too hard. Ease off!' }[at];
      if (word !== last) {
        $('ltWord').textContent = last = word;
        $('ltWord').classList.toggle('warn', (at === 'high' && !e.kicking) || !!e.blown);
      }
      const front = Math.max(...e.men.map(q => q.d)) - d;
      $('ltRate').textContent = front > 0.5 ? `${Math.max(1, Math.round(front))}m behind the leader` : 'In the lead!';
      const part = Math.max(0, Math.min(1, d / T.finish));
      $('ltDist').style.width = part * 100 + '%';
      $('ltDistN').textContent = `${((part * T.real) / 1000).toFixed(1)} of 8 km`;
      $('ltLac').style.width = e.tired * 100 + '%';
      $('ltLac').className = e.tired > 0.55 ? 'high' : '';
      $('ltLacN').textContent = Math.round(e.tired * 100) + '%';
    });
  };
  const crossParty = (place, men) => {
    const r = me(),
      t0 = performance.now(),
      had = crossPlace(r),
      at = place || had || 1,
      len = songLen(PARKSONGS.crossparty),
      podium = olyPodium(r, at, men || [1, 3], CROSS_PRIZE, CROSS_LOOKS);
    if ($('finale').hidden) backTo = document.activeElement;
    $('finale').hidden = false;
    showFinFace(r);
    $('finale').setAttribute('aria-label', 'Cross country medal ceremony');
    cancelAnimationFrame(finFrame);
    stopMusic();
    hushBand(0.03);
    $('finT').textContent =
      place || had
        ? `${r.name} won ${OLY_MEDALS[at].name.toLowerCase()} at the European Cross Country Championships. This is a make-believe ceremony for the game.`
        : 'Preview only. Finish in the top three of the European Cross Country Championships to win a medal.';
    $('finX').textContent = 'Leave the podium';
    if (!calm) tapeStart('race-crossparty', true);
    const tick = now => {
      if ($('finale').hidden) return;
      const t = calm ? 27 : Math.max(0, now - t0) / 1000;
      if (!calm) {
        if (t < 110) keepPlaying('song', t, len, 9000, 0.55, songBar('crossparty'));
        else hushBand(0.6);
      }
      drawOlyParty($('finCv'), t, r.name, at, podium, CROSS_SCENE);
      if (!calm) finFrame = requestAnimationFrame(tick);
    };
    document.fonts.ready.then(() => {
      cancelAnimationFrame(finFrame);
      finFrame = requestAnimationFrame(tick);
    });
    $('finX').focus();
  };
  const crossEnd = (g, still) => {
    if (g.master) return masterEnd(g, still);
    hushBand();
    const r = S.runners[g.id];
    if (!r) return;
    const T = CROSS,
      e = g.e,
      table = still ? null : e.table(),
      place = still ? 3 : e.place(),
      won = place < 4,
      old = r.crossTop || 0,
      won1 = won && !g.practice && !r.train.cross,
      p = profileOf(r),
      el = $('trEnd'),
      men = still ? [1, 3] : table.filter(q => !q.me).map(q => q.who);
    if (!g.practice) {
      if (!still && e.me.done) r.crossBest = Math.min(r.crossBest || 1e6, Math.round(e.me.done * T.clock));
      r.crossTop = old ? Math.min(old, place) : place;
      if (won1) {
        r.train.cross = 1;
        delete r.owedCross;
        offerKit(r, CROSS_PRIZE);
      }
      save(r);
    }
    const m = OLY_MEDALS[place],
      missed = 2 * T.laps - e.good;
    $('trCard').hidden = $('ltPad').hidden = $('trStop').hidden = true;
    $('ltPad').classList.remove('sprint');
    const why = still
      ? ''
      : missed > 1
        ? `You missed ${missed} of the ${2 * T.laps} jumps, and each one cost you 3 to 5 metres. Clear at least ${2 * T.laps - 1} to stay with the leaders. Wait for the sign to turn red, and then press Jump straight away.`
        : e.behind > 9
          ? 'You were too far back when you reached the hill. Stay in the green for longer. Ease off just before the mud and the sand, and push in the tight turns.'
          : 'You were right there at the last hill! Use both thumbs, and hit Kick even faster, all the way to the line.';
    el.innerHTML = `${won ? `<div class="olyMedal">${crossBadge(place)}</div>` : ''}<h2>${won ? (place === 1 ? 'European champion!' : `${m.name} medal!`) : `${olyNth(place)} in Europe`}</h2>${still ? '' : `<p>${e.men.length + 1} runners, and ${esc(r.name)} finished <b>${olyNth(place)}</b> in <b>${mmss(e.me.done * T.clock)}</b>.</p><table><tr><td>Time in the green zone</td><td class="t">${pct(e.green())}</td></tr><tr><td>Obstacles cleared</td><td class="t">${e.good} of ${2 * T.laps}</td></tr></table>`}${g.practice ? `<p><b>That was practice, so nothing has changed.</b>${crossOpen(r) ? '' : ` The real one in the shop unlocks after ${T.blocks} blocks of each kind of training.`}</p>` : won1 ? `${chTable(p, r)}<p>You are ${secsWord(p.T - fitness(r))} faster in every race from now on.</p><p><b>You also won the champion’s tracksuit.</b> It is under Prizes in the shop.</p>` : won ? `<p>${place < old ? `A better medal! It was ${OLY_MEDALS[old].name.toLowerCase()} before.` : r.crossTop === place ? 'That matches your best medal.' : `Your best is still ${OLY_MEDALS[r.crossTop].name.toLowerCase()}.`}</p>` : ''}${won || still ? '' : `<p><b>What to try next time:</b> ${why}</p><p>${g.practice || g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.'}</p>`}${table ? `<table class="olyTable"><tr><th>Place</th><th>Runner</th><th>Time</th></tr>${table.map((q, i) => `<tr${q.me ? ' class="mine"' : ''}><td>${i + 1}</td><td>${q.me ? esc(r.name) : CROSS_FIELD[q.who].name}<br><small>${q.me ? 'You' : CROSS_FIELD[q.who].from}</small></td><td class="t">${mmss(q.t)}</td></tr>`).join('')}</table>` : ''}
    <div class="row" style="justify-content:center">${won ? '<button class="go" id="trParty">Watch the medal ceremony</button>' : ''}<button ${won ? '' : 'class="go" '}id="trAgain">${won ? 'Race again' : 'Try again'}</button><button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
    el.style.pointerEvents = 'none';
    setTimeout(() => (el.style.pointerEvents = ''), 1000);
    el.hidden = false;
    el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    $('trAgain').onclick = () => openCross(g.practice);
    $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
    if (won) {
      $('trParty').onclick = () => crossParty(place, men);
      crossParty(place, men);
      backTo = $('trParty');
    }
  };

  /* ---------- the wobbly beach run, for everybody ----------
   Hold and let go of four buttons to move the legs. The run ends when the body or the head touches the sand. The physics (makeBeach) and the drawing are in beach.js.
   r.beach: 1 once it has been paid for. r.beachTop: the best distance, in centimetres. r.beachRuns: how many tries. */
  const beachM = cm => `${(Math.floor(cm / 10) / 10).toFixed(1)} metres`,
    beachRow = r =>
      BEACH.shells
        .map(([m, name], i) => {
          const on = (r.beachTop || 0) >= m * 100;
          return `<span class="${on ? 'on' : ''}">${beachShell(i, on)}<small>${m}m</small></span>`;
        })
        .join('');
  const beachBoard = (now, id) => {
    const list = Object.values(S.runners)
      .filter(q => q.beachTop && !q.friend)
      .sort((a, b) => b.beachTop - a.beachTop)
      .slice(0, 8);
    return list.length > 1
      ? `<h3 style="margin:16px 0 6px">Furthest on this device</h3><table class="olyTable">${list.map((q, i) => `<tr${q.id === id ? ' class="mine"' : ''}><td>${i + 1}</td><td>${esc(q.name)}</td><td class="t">${(Math.floor(q.beachTop / 10) / 10).toFixed(1)}m</td></tr>`).join('')}</table>`
      : '';
  };
  const beachShelf = r => {
    const T = BEACH,
      did = !!r.beach,
      q = {
        id: 'beach',
        open: true,
        did,
        cost: T.cost,
        rule: '',
        goals: [],
        pass: [`${TICK} Yours`, 'Run as often as you like'],
      };
    return `<div class="shelf"><h2>Wobbly beach run</h2><p class="small">Open to everybody! How far can you run along the beach without falling over? You move each part of the legs yourself, so even one step is harder than it sounds.</p>${chBuilds(r, 'beach')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="beach" data-id="beach" ${did || r.pts >= T.cost ? '' : 'disabled'}>${chPic(r, q, beachPic())}${did ? 'Run on the beach' : 'Try the wobbly beach run'}<small>Your score is how far you get. Each shell makes you a little fitter. Win one at ${T.shells
      .map(x => x[0])
      .join(', ')
      .replace(
        /, (\d+)$/,
        ' and $1',
      )} metres.</small>${r.beachTop ? `<small class="good"><b>Your best: ${beachM(r.beachTop)}</b></small>` : ''}<span class="shells">${beachRow(r)}</span><small>${did ? 'Free' : T.cost + ' points once, and then every run is free'}</small></button></div></div>`;
  };
  const openBeach = practice => {
    const r = me();
    if (!r || (!practice && !r.beach && r.pts < BEACH.cost)) return;
    const g = { practice, kind: 'beach', id: r.id };
    go('home');
    session = g;
    go('track');
  };
  const BEACH_KEYS = { Q: 'beQ', W: 'beW', O: 'beO', P: 'beP' };
  const beachBrief = (g, r) => {
    const T = BEACH;
    $('track').classList.remove('camp', 'mile');
    $('trCv').setAttribute('aria-label', 'Your runner wobbling along a sunny beach');
    $('trH').textContent = g.practice ? 'Wobbly beach run practice' : 'Wobbly beach run';
    $('trWhere').textContent = r.beachTop ? `Best: ${beachM(r.beachTop)}` : 'The seaside';
    $('trShout').textContent = 'The sun is out, the sea is calm, and the sand is very soft to land on.';
    $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
    $('trCard').hidden = false;
    $('trCard').innerHTML =
      `<h2>How far can you get?</h2><p style="margin:6px 0 12px">These legs do nothing by themselves. <b>Hold</b> a button to move part of a leg, and let go to stop. If your body or your head touches the sand, the run is over. It also ends if you stop moving forward for ${T.stall.end} seconds, or go backwards. Your furthest point still counts.</p>${chBuilds(r, 'beach', g.practice)}
    <div class="beHow"><div><kbd>Q</kbd><span><b>Right thigh forward</b><small>and the left one back</small></span></div><div><kbd>W</kbd><span><b>Left thigh forward</b><small>and the right one back</small></span></div><div><kbd>O</kbd><span><b>Bend the right knee</b><small>and straighten the left</small></span></div><div><kbd>P</kbd><span><b>Bend the left knee</b><small>and straighten the right</small></span></div></div>
    <div class="how" style="margin-top:14px"><p><b>The secret of running</b></p><ol style="margin:6px 0 0 20px"><li>Hold <b>W and O together</b>.</li><li>When that foot lands, let go, and hold <b>Q and P together</b>.</li><li>Keep swapping, slowly and steadily. Mashing the buttons makes you fall.</li></ol><p style="margin-top:10px">The music helps: there is one drum beat for each swap.<span class="byKey"> On a keyboard, use the real Q, W, O and P keys.</span></p></div>
    <p style="margin-top:12px"><b>Shells to win:</b> each one gives you a quarter of the boost.</p><div class="shells">${beachRow(r)}</div><p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and your distance is not saved.' : r.beach ? 'Every run is free.' : `It costs ${T.cost} points once, and after that every run is free.`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${g.practice || r.beach ? 'On to the sand' : `On to the sand for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div><p class="small" style="margin-top:14px">The controls are inspired by QWOP, a famous game made by Bennett Foddy in 2008. This version is our own, and he is not connected with it.</p>`;
    $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
    $('trGo').onclick = () => runBeach(g);
    warmUp('race-beach');
    const lk = look(r),
      e = makeBeach();
    animate(t => {
      const { c, w } = fit($('trCv'));
      drawBeach(c, w, (-w * 0.36) / BEACH_PM, t, 0, (r.beachTop || 0) / 100);
      drawBeachRun(c, w, (-w * 0.36) / BEACH_PM, e, lk, t, [], -1);
    });
  };
  const runBeach = g => {
    const r = me(),
      T = BEACH;
    if (g !== session || !r) return;
    if (!g.practice && !g.master && !r.beach) {
      if (r.pts < T.cost) return go('shop');
      r.pts -= T.cost;
      r.beach = 1;
      save(r);
    }
    cancelAnimationFrame(frame);
    const e = (g.e = makeBeach()),
      lk = look(r),
      song = PARKSONGS.beach,
      prints = [],
      best = (g.master ? r.train.beach2s || 0 : r.beachTop || 0) / 100;
    let was = 0,
      t = 0,
      going = false,
      cam = 0,
      fell = -1,
      shell = T.shells.filter(x => best >= x[0]).length,
      passed = best < 1,
      said = '',
      party = -9;
    g.over = false;
    g.live = true;
    const say = s => {
      if (s !== said) $('trShout').textContent = said = s;
    };
    $('trCard').hidden = $('trEnd').hidden = true;
    $('bePad').hidden = $('trStop').hidden = false;
    $('trStop').textContent = 'Stop and keep my distance';
    Object.values(BEACH_KEYS).forEach(id => $(id).classList.remove('down'));
    $('bePad').focus({ preventScroll: true });
    showPic();
    say('Hold W and O together to start.');
    g.hold = (k, on) => {
      if (e.over) return;
      e.keys[k] = on;
      $(BEACH_KEYS[k]).classList.toggle('down', on);
      if (on && !going) {
        going = true;
        tapeStart('race-beach', true);
      }
    };
    g.peek = () => ({ t: e.t, far: e.far, over: e.over, going });
    const tick = now => {
      if (g !== session || g.over) return;
      const dt = was ? Math.min(0.05, (now - was) / 1000) : 0;
      was = now;
      t += dt;
      if (going) e.step(dt);
      while (e.news.length) {
        const [n, x, k] = e.news.shift();
        if (n === 'step') {
          prints.push([x, k]);
          if (prints.length > 60) prints.shift();
          beep([k ? 150 : 130], 'sine', 0.04);
        } else {
          fell = 0;
          e.flop = true;
          e.keys = { Q: false, W: false, O: false, P: false };
          e.joints.forEach(j => {
            j.power *= 0.08;
          });
          Object.values(BEACH_KEYS).forEach(id => $(id).classList.remove('down'));
          hushBand(0.15);
          beep([330, 262, 196, 131], 'triangle', 0.13);
          say(
            { head: 'Face first into the sand!', back: 'Flat out on the beach!', seat: 'Bump! Right on the bottom!' }[
              e.how
            ],
          );
        }
      }
      const far = Math.max(0, e.over ? e.where : e.far);
      if (!e.over) {
        const next = T.shells[shell];
        if (next && far >= next[0]) {
          shell++;
          party = t;
          beep([659, 784, 1047, 1319], 'triangle', 0.12);
          say(
            g.practice
              ? `${next[0]} metres! In the shop, that wins the ${next[1].toLowerCase()}.`
              : `${next[0]} metres! You win the ${next[1].toLowerCase()}!`,
          );
        } else if (!passed && far > best) {
          passed = true;
          party = t;
          beep([784, 1047], 'triangle', 0.12);
          say('A new best! Keep going!');
        } else if (t - party > 2.4 && going)
          say(
            e.t < 3
              ? 'When that foot lands, swap to Q and P.'
              : far > 20
                ? 'Look at you go! Slow and steady.'
                : 'W and O. Then Q and P. Slow and steady.',
          );
      }
      {
        const z = going ? e.stuck() : '';
        if (z === 'warn') {
          if (!said.startsWith('Keep moving')) beep([392, 392], 'triangle', 0.08);
          say('Keep moving forward, or the run will end!');
        } else if (z) {
          g.over = true;
          beep([330, 262], 'triangle', 0.14);
          say(
            z === 'back'
              ? 'You are going backwards! That is the end of the run.'
              : 'You have stopped! That is the end of the run.',
          );
          return beachEnd(g, Math.round(e.best * 100), z);
        }
      }
      if (fell >= 0) {
        fell += dt;
        if (fell > 2.1) {
          g.over = true;
          return beachEnd(g, Math.round(e.where * 100));
        }
      } else if (going) keepPlaying('song', e.t, songLen(song), 9000, 0.5, songBar('beach'));
      const { c, w } = fit($('trCv')),
        goal = Math.max(-0.6, e.far) - (w * 0.36) / BEACH_PM;
      cam = was && cam ? cam + (goal - cam) * Math.min(1, dt * 7) : goal;
      drawBeach(c, w, cam, t, Math.min(1, Math.max(0, far - 60) / 60), best);
      drawBeachRun(c, w, cam, e, lk, t, prints, fell);
      if (t - party < 2.2 && party > 0)
        for (let i = 0; i < 60; i++) {
          const k = t - party,
            y = rnd(i) * 200 - 160 + k * (150 + rnd(i + 3) * 120);
          c.save();
          c.translate(rnd(i + 20) * w, y);
          c.rotate(k * 5 + i);
          box(c, -4, -2, 8, 4, ['#ff4f9a', '#ffd23d', '#5fe0ff', '#eaff3d'][i % 4]);
          c.restore();
        }
      box(c, w - 134, 10, 124, 60, '#150a1be0', 12);
      OLY_TEXT(c, `${far.toFixed(1)}m`, w - 72, 44, 38, passed && far > 1 ? '#ffd23d' : '#fff', 112);
      OLY_TEXT(
        c,
        T.shells[shell]
          ? `${g.master ? 'get to' : 'next shell'} ${T.shells[shell][0]}m`
          : g.master
            ? 'trophy won!'
            : 'all shells won!',
        w - 72,
        62,
        15,
        '#eaff3d',
        112,
      );
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };
  const beachEnd = (g, cm, stopped) => {
    if (g.master) return masterEnd(g, false, cm);
    hushBand();
    g.live = false;
    const r = S.runners[g.id];
    if (!r) return;
    const T = BEACH,
      old = r.beachTop || 0,
      fresh = cm > old,
      won = g.practice ? [] : T.shells.filter(x => cm >= x[0] * 100 && old < x[0] * 100),
      next = T.shells.find(x => Math.max(old, cm) < x[0] * 100),
      p = profileOf(r),
      el = $('trEnd');
    if (!g.practice) {
      r.beachRuns = Math.min(1e6, (r.beachRuns || 0) + 1);
      if (fresh) r.beachTop = cm;
      save(r);
    }
    $('bePad').hidden = $('trStop').hidden = true;
    const tip =
      cm < 300
        ? 'Hold W and O together, and wait. When the foot lands, let go and hold Q and P.'
        : cm < 1500
          ? 'Listen for the drum, and swap legs once on every beat. Always press the two buttons together.'
          : 'You have the rhythm! It gets wobblier the further you go, so keep every swap the same length.';
    el.innerHTML = `<h2>${stopped ? (fresh && old && !g.practice ? 'A new best!' : { still: 'You came to a stop', back: 'You were going backwards!' }[stopped] || 'Still standing!') : cm < 100 ? 'Oops! That was quick' : fresh && old && !g.practice ? 'A new best!' : cm >= 10000 ? 'Incredible! King of the beach!' : cm >= 5000 ? 'What a run!' : cm >= 2000 ? 'Brilliant running!' : cm >= 500 ? 'You are running!' : 'Down you go!'}</h2><p>${esc(r.name)} ran</p><div class="big time">${beachM(cm)}</div><p>${g.practice ? '<b>That was practice, so nothing has been saved.</b>' : `${fresh ? (old ? `That beats your old best of ${beachM(old)}.` : 'That is your first distance on the board.') : `Your best is ${beachM(r.beachTop)}.`} You have had ${plural(r.beachRuns, 'run')}.`}</p>${won.length ? `<div class="rec"><h3>${won.length > 1 ? 'New shells!' : 'A new shell!'}</h3><div class="shells">${won.map(x => `<span class="on">${beachShell(T.shells.indexOf(x), true)}<small>${x[1]}</small></span>`).join('')}</div>${chTable(p, r)}<p>Running on sand has made you ${secsWord(p.T - fitness(r))} faster in every race.</p></div>` : ''}${next ? `<p>Next: the ${next[1].toLowerCase()} at ${next[0]} metres.</p>` : '<p><b>You have won every shell on the beach!</b></p>'}<p><b>Tip:</b> ${tip}</p><div class="row" style="justify-content:center"><button class="go" id="trAgain" style="min-height:54px;font-size:19px">Run again</button><button id="trHow">How to run</button><button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>${beachBoard(cm, r.id)}`;
    el.style.pointerEvents = 'none';
    setTimeout(() => (el.style.pointerEvents = ''), 600);
    el.hidden = false;
    if (!g.practice && ((fresh && old) || won.length)) beep([523, 659, 784, 1047]);
    el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    if (r.beachTop) $('trWhere').textContent = `Best: ${beachM(r.beachTop)}`;
    $('trAgain').onclick = () => runBeach(g);
    $('trHow').onclick = () => openBeach(g.practice);
    $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
  };
  /* the four buttons are held down, not tapped, and any number of fingers can be used at once */
  const beaching = () =>
    view === 'track' && session && session.kind === 'beach' && session.live && !session.over ? session : null;
  for (const [k, id] of Object.entries(BEACH_KEYS)) {
    const b = $(id),
      set = on => {
        const g = beaching();
        if (g) g.hold(k, on);
      };
    b.onpointerdown = e => {
      if (e.button) return;
      e.preventDefault();
      try {
        b.setPointerCapture(e.pointerId);
      } catch {}
      set(true);
    };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => set(false);
    b.oncontextmenu = e => e.preventDefault();
  }
  addEventListener('keydown', e => {
    const g = beaching(),
      k = e.key.toUpperCase();
    if (!g || e.ctrlKey || e.metaKey || e.altKey || !BEACH_KEYS[k]) return;
    e.preventDefault();
    if (!e.repeat) g.hold(k, true);
  });
  addEventListener('keyup', e => {
    const g = beaching(),
      k = e.key.toUpperCase();
    if (g && BEACH_KEYS[k]) g.hold(k, false);
  });
  const letGo = () => {
    const g = beaching();
    if (g)
      Object.keys(BEACH_KEYS).forEach(k => {
        if (g.e.keys[k]) g.hold(k, false);
      });
  };
  addEventListener('blur', letGo);
  document.addEventListener('visibilitychange', letGo);

  $('trStop').onclick = () => {
    const g = session;
    if (beaching() && g.e.t > 0 && !g.e.over) {
      g.over = true;
      return beachEnd(g, Math.round(g.e.best * 100), 'stop');
    }
    if (g) go(g.practice ? 'settings' : 'shop');
  };

  /* the congratulations for beating age group records: full details of the fastest one, then any others */
  const recordNews = (recs, t) => {
    if (!recs.length) return '';
    const x = recs[0],
      nx = nextRecord(t);
    return `<div class="rec"><h3>World record beaten!</h3><p>Congratulations! You ran faster than the 5k world record for <b>${recName(x)}</b>.</p><dl><div><dt>Your time</dt><dd class="big">${mmss(t)}</dd></div><div><dt>The record</dt><dd class="big">${x.time}</dd></div></dl><p><b>${x.name}</b> of ${x.from} set it in ${x.place}, in ${x.date}, aged ${x.age}. You were ${secs(x.t - t)} faster.</p>${
      recs.length > 1
        ? `<p>You also beat the record for ${recs
            .slice(1)
            .map(y => `${recName(y)} (${y.time})`)
            .join(', ')}.</p>`
        : ''
    }${nx ? `<p><b>Next to chase:</b> ${nx.name}’s ${nx.time}, the record for ${recName(nx)}. Find ${secs(Math.floor(t - nx.t) + 1)} more.</p>` : '<p><b>You have beaten every record on the list!</b></p>'}</div>`;
  };
  const showResult = () => {
    const { r, c, t, before, there, award } = running,
      pb = !before || t < before.t,
      cb = there && t < there.t,
      el = $('result'),
      recs = beaten(t).filter(x => !(before && before.t < x.t));
    const msg = !before
      ? 'Your first parkrun is on the board. Now you have a time to beat.'
      : pb
        ? `${mmss(before.t - t)} faster than your old best of ${mmss(before.t)}.`
        : cb
          ? `Your fastest yet at ${c.name}, by ${mmss(there.t - t)}.`
          : `Your personal best is still ${mmss(before.t)}. ${c.hill > 20 ? 'This is a slow course, so that is no surprise.' : 'More training will bring it down.'}`;
    /* when halfway was reached, found by stepping through the pace */
    const { s, swing } = running;
    let h = 0;
    while (s.pace(h) < 0.5) h += 0.001;
    const a = Math.round(t * h),
      b2 = t - a;
    const how =
      swing <= -3
        ? `${s.name} was a smart plan today. It saved you about ${-swing} seconds.`
        : swing >= 3
          ? `${s.name} cost you about ${swing} seconds today. ${s.tip}`
          : `${s.name} made little difference today.`;
    const slow = FUEL.reduce((s, f) => s + (running.fuel[f.id] && f.saves < 0 ? -f.saves : 0), 0);
    const { effort } = running,
      sec = Math.round(Math.abs(effort.adj)),
      tapped = () =>
        effort.sick
          ? `Going much too fast made ${esc(r.name)} sick! Overall, the tapping cost ${sec} seconds.`
          : !effort.count
            ? `Next time, run left, right, left, right to save up to ${RHYTHM.gain} seconds.`
            : effort.adj > 0.5
              ? `Going too fast tired ${esc(r.name)} out and cost ${sec} seconds. Aim for the green zone.`
              : sec
                ? `Your rhythm saved ${sec} ${sec === 1 ? 'second' : 'seconds'}.${sec >= RHYTHM.gain - 1 ? ' Perfect pacing!' : effort.ranOut ? (effort.tank < 1.65 ? ' You ran out of energy. A gel or healthy food gives you more.' : ' You ran out of energy, so try a slightly slower rhythm.') : effort.weary ? ' It would have been more without getting so tired.' : ''}`
                : 'Your tapping made no difference today. Aim for the green zone.';
    el.innerHTML = `<h2>${esc(r.name)} at ${c.name}</h2><div class="big time">${mmss(t)}</div>${pb ? `<div class="big pb">${before ? 'New personal best!' : 'First personal best!'}</div>` : cb ? '<div class="big pb">Course best!</div>' : ''}${recordNews(recs, t)}<p>${msg}</p><p>${how}</p><p class="small">First half ${mmss(a)}, second half ${mmss(b2)}.${Math.abs(a - b2) < 3 ? ' That is an even split.' : a < b2 ? ' That is a positive split: the second half was slower.' : ' That is a negative split: the second half was faster.'}</p>${pacerOf(running.fuel) ? `<p>${pacerOf(running.fuel).name} paced you brilliantly and saved you about ${Math.round(pacerOf(running.fuel).saves + running.spared)} seconds.</p>` : ''}<p>${tapped()}</p>${slow ? `<p class="small">Junk food cost you about ${slow} seconds.</p>` : ''}${award.length ? `<p><b>${t < award[award.length - 1].t ? `You broke ${minutes(award[award.length - 1].n)}!` : `There are new awards in the game, and your best of ${mmss(best(r.races).t)} has already won ${award.length > 1 ? 'some' : 'one'}!`}</b> ${award.length > 1 ? `${award.length} medals and new kit are` : award[0].kit ? `A medal and the whole ${award[0].outfit} outfit are` : 'A medal and a new vest are'} waiting for you.</p>` : ''}${nextAward(r) ? `<p class="small">${mmss(Math.min(t, best(r.races).t) - nextAward(r).t + 1)} to find before the sub ${shortTime(nextAward(r).n)} award.</p>` : ''}<div class="row" style="justify-content:center"><button class="go" id="again">${award.length ? `Collect your ${award.length > 1 ? 'awards' : 'award'}` : `Start round ${r.rounds + 1}`}</button><button id="copyRes">Share with friends</button><button id="toBoard">See the leaderboard</button></div><p id="copyResMsg" role="status" class="small"></p>`;
    /* somebody still tapping at the finish must not press a button by mistake */
    el.style.pointerEvents = 'none';
    setTimeout(() => (el.style.pointerEvents = ''), 1000);
    el.hidden = false;
    beep(pb ? [523, 659, 784, 1047, 1319] : [523, 659]);
    el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    $('again').onclick = () => {
      if (collect()) return;
      go('home');
      $('start').click();
    };
    $('toBoard').onclick = () => go('board');
    $('copyRes').onclick = () => copyCode($('copyResMsg'));
    readyShare();
    /* the award show covers this page, so with a record to read about it waits for the button */
    const mine = running;
    if (award.length && !recs.length)
      setTimeout(() => {
        if (view === 'race' && running === mine) collect();
      }, 3200);
  };

  /* ---------- finale ---------- */
  let finFrame = 0,
    backTo = null,
    waiting = [],
    offer = null;
  /* kit that has just been won never goes on by itself. offerKit remembers it, and askWear shows it and asks, once the celebration is closed. more: how many other awards the same race won. */
  const offerKit = (r, a, more = 0) => {
    offer = { id: r.id, a, more };
  };
  const askWear = () => {
    const { a, more } = offer,
      r = me(),
      lk = { ...look(r), vest: a.vest };
    lk.shorts = lk.shorts || SHORTS[0];
    if (a.kit)
      Object.assign(lk, {
        shorts: a.kit.short,
        socks: a.kit.sock,
        hat: { style: a.kit.hat.style, c: a.kit.hat.c },
        glasses: { style: a.kit.glass.style, c: a.kit.glass.c },
      });
    const v = $('wearPic'),
      c = v.getContext('2d');
    v.width = 560;
    v.height = 840;
    c.scale(2, 2);
    c.lineCap = c.lineJoin = 'round';
    drawRunner(c, 140, 408, 2.5, 0.75, lk, 'run');
    $('wearHead').textContent = `You won ${winsOf(a)}!`;
    $('wearList').innerHTML = a.kit ? PARTS.map(([k]) => `<li>${pieceOf(a, k).name}</li>`).join('') : '';
    $('wearList').hidden = !a.kit;
    $('wearMore').textContent =
      `${more ? `You won kit from ${plural(more, 'other award')} too. ` : ''}It is yours to keep. You can change at any time in the shop, under Prizes.`;
    $('wearAsk').hidden = false;
    $('wearAsk').scrollTop = 0;
    const box = $('wearBox');
    box.style.pointerEvents = 'none';
    setTimeout(() => (box.style.pointerEvents = ''), 600);
    box.focus({
      preventScroll: true,
    }); /* neither button is chosen to begin with, so a key still held down from the show cannot put the kit on */
  };
  const wearDone = yes => {
    const { a, id } = offer,
      r = S.runners[id];
    offer = null;
    $('wearAsk').hidden = true;
    if (yes && r) {
      if (a.kit) wearAll(r, a);
      else r.vest = a.vest.id;
      save(r);
      beep([784, 988, 1175]);
    }
    finaleOver();
  };
  $('wearYes').onclick = () => wearDone(true);
  $('wearNo').onclick = () => wearDone(false);
  /* awards won in one race are given one after another, the slowest first */
  const collect = () => {
    if (!running || !running.award.length) return false;
    waiting = running.award;
    offerKit(me(), waiting[waiting.length - 1], waiting.length - 1);
    running.award = [];
    finale(waiting.shift());
    return true;
  };
  const finale = a => {
    const r = me(),
      t0 = performance.now(),
      x = !a.master && wonBy(r, a),
      lv = a.master ? 9 : AWARDS.indexOf(a) + 1,
      top = a.master && r.train[a.master + '2s'];
    if ($('finale').hidden) backTo = document.activeElement;
    $('finale').hidden = false;
    showFinFace(r);
    $('finale').setAttribute('aria-label', a.name);
    cancelAnimationFrame(finFrame);
    $('finT').textContent =
      (a.master
        ? `${r.name} won the ${a.name} and ${winsOf(a)}, in ${a.title}.`
        : x
          ? `${r.name} ran 5k in ${mmss(x.t)} and won the ${a.medal[0]} medal and ${winsOf(a)}.`
          : `Preview only. Break ${minutes(a.n)} to win the ${a.medal[0]} medal and ${winsOf(a)}.`) +
      ' This is a make-believe award for the game.';
    $('finX').textContent = waiting.length ? `Next award: sub ${shortTime(waiting[0].n)}` : 'Take a bow';
    music(Math.min(5, lv));
    const lk = { ...look(r), vest: a.vest, medal: a };
    lk.shorts = lk.shorts || SHORTS[0];
    if (a.kit)
      Object.assign(lk, {
        shorts: a.kit.short,
        socks: a.kit.sock,
        hat: { style: a.kit.hat.style, c: a.kit.hat.c },
        glasses: { style: a.kit.glass.style, c: a.kit.glass.c },
      });
    const pop = () => performance.now() - t0 < 45000 && bang(Math.min(5, lv)),
      show = t =>
        drawFinale(
          $('finCv'),
          t,
          r.name,
          lk,
          a,
          lv,
          a.master ? (top ? MASTER_CH[a.master].word(top) : '') : x ? mmss(x.t) : '',
          pop,
        );
    const tick = now => {
      if ($('finale').hidden) return;
      show(calm ? 9 : Math.max(0, now - t0) / 1000);
      if (!calm) finFrame = requestAnimationFrame(tick);
    };
    document.fonts.ready.then(() => {
      cancelAnimationFrame(finFrame);
      finFrame = requestAnimationFrame(tick);
    });
    $('finX').focus();
  };
  /* the party after the altitude camp, with its own dance music. Without the badge it is a preview. */
  const party = () => {
    const r = me(),
      t0 = performance.now(),
      a = CAMP_PRIZE,
      has = !!r.train.camp,
      song = PARKSONGS.party,
      len = songLen(song);
    if ($('finale').hidden) backTo = document.activeElement;
    $('finale').hidden = false;
    showFinFace(r);
    $('finale').setAttribute('aria-label', 'Altitude camp party');
    cancelAnimationFrame(finFrame);
    stopMusic();
    hushBand(0.03);
    $('finT').textContent =
      (has
        ? `${r.name} finished the altitude camp, and won the ${a.name} and the ${a.outfit} outfit.`
        : `Preview only. Finish the altitude camp to win the ${a.name} and the ${a.outfit} outfit.`) +
      ' This is a make-believe party for the game.';
    $('finX').textContent = 'Asante sana! Goodbye';
    const lk = {
        ...look(r),
        vest: a.vest,
        shorts: a.kit.short,
        socks: a.kit.sock,
        hat: { style: a.kit.hat.style, c: a.kit.hat.c },
        glasses: { style: a.kit.glass.style, c: a.kit.glass.c },
      },
      stars = HEROES.map(q => [q.tag, q.look]);
    if (!calm) tapeStart('race-party', true);
    /* the music stops after a minute and a half, but the dancing goes on */
    const tick = now => {
      if ($('finale').hidden) return;
      const t = calm ? 9 : Math.max(0, now - t0) / 1000;
      if (!calm) {
        if (t < 90) keepPlaying('song', t, len, 9000, 0.5, songBar('party'));
        else hushBand(0.6);
      }
      drawParty($('finCv'), t, r.name, lk, stars, len / 4, has);
      if (!calm) finFrame = requestAnimationFrame(tick);
    };
    document.fonts.ready.then(() => {
      cancelAnimationFrame(finFrame);
      finFrame = requestAnimationFrame(tick);
    });
    $('finX').focus();
  };
  const corkPop = () => {
    if (S.mute || calm || !ac || ac.state !== 'running') return;
    try {
      const t = ac.currentTime,
        out = ac.destination;
      tone(out, 70, t, 0.07, 0.3, 'sine', 45);
      noise(out, t, 0.06, 0.25, 900);
      noise(out, t + 0.05, 0.9, 0.07, 5000, 'highpass');
    } catch {}
  };
  /* the award ceremony and party after the two-hour marathon. time: the team's time, or nothing for the best so far. */
  const twoParty = time => {
    const r = me(),
      t0 = performance.now(),
      a = TWO_PRIZE,
      has = !!r.train.two,
      song = PARKSONGS.twoparty,
      len = songLen(song),
      clock = hms(time || r.twoTop || TWO.goal - 1);
    if ($('finale').hidden) backTo = document.activeElement;
    $('finale').hidden = false;
    showFinFace(r);
    $('finale').setAttribute('aria-label', 'Two-hour marathon award ceremony and party');
    cancelAnimationFrame(finFrame);
    stopMusic();
    hushBand(0.03);
    $('finT').textContent =
      (has
        ? `${r.name} helped to break two hours, and won the ${a.name} and the ${a.outfit} outfit.`
        : `Preview only. Break two hours at Monza to win the ${a.name} and the ${a.outfit} outfit.`) +
      ' This is a make-believe party for the game.';
    $('finX').textContent = 'Ciao, Monza!';
    const lk = {
      ...look(r),
      vest: a.vest,
      shorts: a.kit.short,
      socks: a.kit.sock,
      hat: { style: a.kit.hat.style, c: a.kit.hat.c },
      glasses: { style: a.kit.glass.style, c: a.kit.glass.c },
    };
    if (!calm) tapeStart('race-twoparty', true);
    let popped = 0;
    const tick = now => {
      if ($('finale').hidden) return;
      const t = calm ? 9 : Math.max(0, now - t0) / 1000;
      if (!calm) {
        if (t < 90) keepPlaying('song', t, len, 9000, 0.5, songBar('twoparty'));
        else hushBand(0.6);
      }
      {
        /* the sound of each cork */ const d = twoDance(t / (len / 4) - Math.ceil(CEREMONY / (len / 4)));
        $('finFace').classList.toggle('off', d.part === 4 && t >= CEREMONY);
        if (d.part !== 4 || t < CEREMONY) popped = 0;
        else if (popped < 5 && d.at >= popAt(popped)) {
          popped++;
          corkPop();
        }
      }
      drawTwoParty($('finCv'), t, r.name, lk, len / 4, has, clock);
      if (!calm) finFrame = requestAnimationFrame(tick);
    };
    document.fonts.ready.then(() => {
      cancelAnimationFrame(finFrame);
      finFrame = requestAnimationFrame(tick);
    });
    $('finX').focus();
  };
  /* the party on the track after the world-class 1500m */
  const mileParty = () => {
    const r = me(),
      t0 = performance.now(),
      a = MILE_PRIZE,
      has = !!r.train.mile,
      song = PARKSONGS.mileparty,
      len = songLen(song);
    if ($('finale').hidden) backTo = document.activeElement;
    $('finale').hidden = false;
    showFinFace(r);
    $('finale').setAttribute('aria-label', 'World-class 1500m party');
    cancelAnimationFrame(finFrame);
    stopMusic();
    hushBand(0.03);
    $('finT').textContent =
      (has
        ? `${r.name} ran with the stars, and won the ${a.name} and the ${a.outfit} outfit.`
        : `Preview only. Finish the world-class 1500m to win the ${a.name} and the ${a.outfit} outfit.`) +
      ' This is a make-believe party for the game.';
    $('finX').textContent = 'Goodbye, Oregon!';
    const lk = {
        ...look(r),
        vest: a.vest,
        shorts: a.kit.short,
        socks: a.kit.sock,
        hat: { style: a.kit.hat.style, c: a.kit.hat.c },
        glasses: { style: a.kit.glass.style, c: a.kit.glass.c },
      },
      stars = MILERS.map(q => [q.tag, q.look]);
    if (!calm) tapeStart('race-mileparty', true);
    const tick = now => {
      if ($('finale').hidden) return;
      const t = calm ? 9 : Math.max(0, now - t0) / 1000;
      if (!calm) {
        if (t < 90) keepPlaying('song', t, len, 9000, 0.5, songBar('mileparty'));
        else hushBand(0.6);
      }
      drawMileParty($('finCv'), t, r.name, lk, stars, len / 4, has);
      if (!calm) finFrame = requestAnimationFrame(tick);
    };
    document.fonts.ready.then(() => {
      cancelAnimationFrame(finFrame);
      finFrame = requestAnimationFrame(tick);
    });
    $('finX').focus();
  };
  /* all ten right first time. preview: from the settings page, where nothing has been won. */
  const perfectTen = preview => {
    const r = me(),
      t0 = performance.now(),
      n = Math.max(1, r.tens || 0),
      lk = look(r),
      size = !preview && last && last.ten ? last.size : 10;
    let lit = 0,
      landed = false;
    backTo = preview ? document.activeElement : $('toShop');
    $('finale').hidden = false;
    showFinFace(r);
    $('finale').setAttribute('aria-label', 'Perfect round');
    cancelAnimationFrame(finFrame);
    stopMusic();
    $('finT').textContent = preview
      ? 'Preview only. Get all ten questions right first time to see this for real.'
      : `${size === 10 ? 'Ten out of ten' : `${size} out of ${size}`}, all right first time! ${n === 1 ? 'That is your first perfect round.' : `That is ${n} perfect rounds so far.`}${last && last.ten && (last.cups || []).length ? ` You won the ${last.cups.map(x => cupName(x).toLowerCase()).join(' and the ')} for your trophy cabinet!` : ''}`;
    $('finX').textContent = preview ? 'Close' : 'Take a bow';
    const tick = now => {
      if ($('finale').hidden) return;
      const t = calm ? 9 : Math.max(0, now - t0) / 1000;
      if (!calm) {
        while (lit < 10 && t >= PERFECT_STAR(lit))
          beep([523 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14, 16][lit++] / 12)], 'triangle', 0.12);
        if (!landed && t >= PERFECT_LAND) {
          landed = true;
          music(4);
          bang(5);
        }
      }
      drawPerfect($('finCv'), t, r.name, lk, setOf(r), preview ? r.tens || 0 : n, size);
      if (!calm) finFrame = requestAnimationFrame(tick);
    };
    document.fonts.ready.then(() => {
      cancelAnimationFrame(finFrame);
      finFrame = requestAnimationFrame(tick);
    });
    $('finX').focus();
  };
  /* the first time a runner plays on a new day: counts the day, then celebrates the streak and any prize */
  let wearIt = null;
  const playDay = () => {
    const r = me(),
      x = r && $('finale').hidden && countDay(r);
    if (!x) return;
    const t0 = performance.now(),
      { n, gift, points } = x,
      next = nextGift(r),
      more = next && next.day - n,
      week = weekOf(r),
      lk = look(r);
    wearIt = gift && gift.slot !== 'colour' && !(gift.slot === 'design' && !r.tier) ? gift : null;
    backTo = view === 'quiz' ? $('pick').firstElementChild : view === 'plan' ? $('toLine') : $('trGo');
    $('finale').hidden = false;
    showFinFace(r);
    $('finale').setAttribute('aria-label', 'Training streak');
    cancelAnimationFrame(finFrame);
    $('finT').textContent =
      (x.back
        ? `Welcome back, ${r.name}! A new streak starts today. You keep everything you have won. `
        : n === 1
          ? `Well done for training today, ${r.name}! `
          : gift
            ? `You won: ${gift.name}! ${gift.slot === 'colour' ? 'Use the new colours in the shop. ' : gift.slot === 'design' && !r.tier ? 'It is ready for when you buy carbon shoes. ' : ''}`
            : `${points} bonus points for training again today! `) +
      (next
        ? more === 1
          ? `Play tomorrow to win: ${next.name}.`
          : `${more} more days in a row to win: ${next.name}.`
        : 'You have won every streak reward!');
    /* the challenge of the day, unless the player is already in a session */
    if (RULES.ask.promo && (view === 'quiz' || view === 'plan')) {
      const c = promoOf(r),
        [, label, quizFirst] = promoWords(r, c);
      $('finTry').hidden = false;
      $('finTry').innerHTML =
        `<span>${c.master ? masterBadge(c.k, c.state === 'done') : c.c.pic()}</span><p>${saleTag(r, c.k) || '<small>Challenge of the day</small>'}<b>${c.c.name}</b>${c.state === 'done' ? '' : `<small class="gain">${secsWord(chGain(r, c.k))} faster over 5k</small>`}</p>${quizFirst ? '' : `<button id="finTryGo">${label}</button>`}`;
      if (!quizFirst)
        $('finTryGo').onclick = () => {
          waiting.length = 0;
          backTo = null;
          closeFinale();
          promoGo(c);
        };
    }
    $('finWear').hidden = !wearIt;
    $('finX').textContent = view === 'quiz' ? 'On to the questions' : 'Carry on';
    music(n > 29 ? 5 : n > 13 ? 4 : n > 6 ? 3 : n > 2 ? 2 : 1);
    const tick = now => {
      if ($('finale').hidden) return;
      drawStreak($('finCv'), calm ? 9 : Math.max(0, now - t0) / 1000, r.name, lk, n, gift, points, week);
      if (!calm) finFrame = requestAnimationFrame(tick);
    };
    document.fonts.ready.then(() => {
      cancelAnimationFrame(finFrame);
      finFrame = requestAnimationFrame(tick);
    });
    $('finX').focus();
  };
  $('finWear').onclick = () => {
    const r = me();
    if (wearIt && r[wearIt.slot] !== wearIt.id) {
      putOn(r, wearIt);
      save(r);
    }
    closeFinale();
  };
  const closeFinale = () => {
    if (waiting.length) return finale(waiting.shift());
    $('finale').hidden = $('finWear').hidden = $('finTry').hidden = true;
    stopMusic();
    hushBand();
    jakeHush();
    cancelAnimationFrame(finFrame);
    if (offer && offer.id === S.active) return askWear();
    offer = null;
    finaleOver();
  };
  const finaleOver = () => {
    if (view === 'race') go('home');
    else if (backTo) backTo.focus();
  };
  $('finX').onclick = closeFinale;
  addEventListener('keydown', e => {
    const ask = !$('wearAsk').hidden;
    if (!ask && $('finale').hidden) return;
    if (e.key === 'Escape') ask ? wearDone(false) : closeFinale();
    if (e.key === 'Tab') {
      e.preventDefault();
      const l = [...$(ask ? 'wearAsk' : 'finale').querySelectorAll('button')].filter(b => b.offsetParent),
        i = l.indexOf(document.activeElement);
      l[(i + (e.shiftKey ? l.length - 1 : 1)) % l.length].focus();
    }
  });

  /* ---------- result codes ----------
   WR1- then the name, runner id and results as base64url, then a dot and a check so that a cut-off code is refused. */
  const makeCode = r => {
    const pick = new Map();
    COURSES.forEach(c => {
      const b = best(r.races, c.id);
      if (b) pick.set(b.id, b);
    });
    r.races.slice(-10).forEach(x => pick.set(x.id, x));
    const data = JSON.stringify([
      r.id,
      r.name,
      [...pick.values()]
        .sort((a, b) => a.at - b.at)
        .map(x => [x.id, COURSES.findIndex(c => c.id === x.c), x.t, Math.round(x.at / 1000)]),
    ]);
    const b = btoa(String.fromCharCode(...new TextEncoder().encode(data)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    return `WR1-${b}.${hash(b)}`;
  };
  /* anything can be pasted, so every value is checked before it is used */
  const readCode = code => {
    try {
      const [b, sum] = code.slice(4).split('.');
      if (hash(b) !== sum) return null;
      const [fid, name, list] = JSON.parse(
        new TextDecoder().decode(Uint8Array.from(atob(b.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))),
      );
      if (
        typeof fid !== 'string' ||
        !/^r[a-z0-9]{6,20}$/.test(fid) ||
        typeof name !== 'string' ||
        !name.trim() ||
        !Array.isArray(list)
      )
        return null;
      const races = list
        .slice(0, 40)
        .filter(
          x =>
            Array.isArray(x) &&
            /^[a-z0-9]{4,20}$/.test(x[0]) &&
            Number.isInteger(x[1]) &&
            COURSES[x[1]] &&
            Number.isInteger(x[2]) &&
            x[2] > TIMES.fast &&
            x[2] < TIMES.slow &&
            x[3] > 1.7e9 &&
            x[3] < Date.now() / 1000 + 172800,
        )
        .map(x => ({ id: x[0], c: COURSES[x[1]].id, t: x[2], at: x[3] * 1000 }));
      return races.length ? { fid, name: name.trim().slice(0, 16), races } : null;
    } catch {
      return null;
    }
  };
  /* One message to share with friends. It says how the runner is doing and shows the leaderboard, so it can be enjoyed without the game.
   Messages from the old version also carried two codes: a runner's whole progress, and everybody's results. addCodes still reads those. */
  const readBoard = async code => {
    try {
      const b = wild(code).slice(8).split('.')[0];
      let u = from64(b.slice(1));
      if (b[0] === 'z') u = await squash(u, DecompressionStream);
      const [v, list] = JSON.parse(new TextDecoder().decode(u));
      return v === 1 && Array.isArray(list)
        ? list
            .slice(0, 200)
            .map(p =>
              Array.isArray(p) && typeof p[0] === 'string' ? readShared(p[0], JSON.stringify(p.slice(1))) : null,
            )
            .filter(Boolean)
        : null;
    } catch {
      return null;
    }
  };
  const shareText = async () => {
    const r = me(),
      last = r.races[r.races.length - 1],
      b = best(r.races),
      top = boardAll()
        .filter(x => !x.real && x.races.length)
        .map(x => [x.name, best(x.races).t])
        .sort((a, c) => a[1] - c[1]);
    return `${last ? `${r.name} ran ${mmss(last.t)} at ${cname(last.c)} parkrun.${b.id === last.id ? ' New personal best!' : ` Best so far: ${mmss(b.t)}.`}` : `${r.name} has started Word Runner!`}\n\nLeaderboard\n${top
      .slice(0, 12)
      .map((x, i) => `${i + 1}. ${x[0]} ${mmss(x[1])}`)
      .join('\n')}\n\nCome and race: ${LINK}`;
  };
  let shareReady = null;
  const readyShare = () => {
    shareReady = null;
    if (me()) shareText().then(t => (shareReady = t));
  };
  /* the field is only seen when the message has to be copied by hand */
  const copyCode = async out => {
    const f = $('codeOut');
    f.value = shareReady || (await shareText());
    f.hidden = true;
    if (
      await sendBackup(f, out, 'Shared.', [], () => {
        if (view !== 'board') go('board');
        return $('copyMsg');
      })
    )
      readyShare();
  };
  const addCodes = async text => {
    const found = [...new Set(text.match(/WR1-[\w-]+\.[a-z0-9]+/g) || []), ...savesIn(text)],
      boards = codesIn(text, 'WRBOARD'),
      said = [];
    if (!found.length && !boards.length) return 'No results found. Paste the whole message, right to the end.';
    for (const code of found) {
      let n = null,
        kept = null;
      if (code.startsWith('WRSAVE-')) {
        const got = await readSave(code);
        if (got.r) {
          n = { fid: got.r.id, name: got.r.name, races: got.r.races };
          if (code.length < 6e4) kept = { code, at: got.at };
        }
      } else n = readCode(code);
      if (!n) {
        said.push('One code is damaged or incomplete. Ask for it to be copied again.');
        continue;
      }
      if (S.runners[n.fid]) {
        said.push(`${n.name} already plays on this device.`);
        continue;
      }
      if (S.hide) delete S.hide[n.fid];
      const old = Object.values(S.friends).find(f => f.fid === n.fid),
        all = {};
      [...(old ? old.races : []), ...n.races].forEach(x => (all[x.id] = x));
      const races = Object.values(all).sort((a, b) => a.at - b.at),
        more = races.length - (old ? old.races.length : 0);
      /* a backup is kept with that person's results, so it can be sent back to them if they lose their progress */
      const newer = kept && !(old && old.backup && old.backup.at >= kept.at);
      if (old && !more && !newer) {
        said.push(`${n.name} is already up to date.`);
        continue;
      }
      /* the saved id is new each time, so a friend who was removed can be added again */
      const f = old || {
        v: 1,
        friend: true,
        id: 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        fid: n.fid,
        rev: 0,
      };
      f.name = n.name;
      f.races = races;
      if (newer) f.backup = kept;
      S.friends[f.id] = f;
      save(f);
      said.push(
        old && !more
          ? `${n.name} is up to date.${newer ? ' Their newest backup is kept here too.' : ''}`
          : `${old ? 'Updated' : 'Added'} ${n.name}: ${more} ${old ? 'new ' : ''}${more === 1 ? 'result' : 'results'}${races.length ? `, best ${mmss(best(races).t)}` : ''}.${newer ? ' Their backup is kept here too.' : ''}`,
      );
    }
    /* everybody else on the sender's leaderboard. Somebody removed from this board only comes back with a message of their own. */
    let add = 0,
      up = 0;
    for (const code of boards)
      for (const p of (await readBoard(code)) || []) {
        if (S.runners[p.fid] || Object.values(S.runners).some(r => r.from === p.fid) || (S.hide && S.hide[p.fid]))
          continue;
        const old = Object.values(S.friends).find(f => f.fid === p.fid),
          has = new Set(old ? old.races.map(x => x.id) : []),
          more = p.races.filter(x => !has.has(x.id));
        if (old && !more.length) continue;
        const f = old || {
          v: 1,
          friend: true,
          id: 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
          fid: p.fid,
          rev: 0,
          name: p.name,
          races: [],
        };
        f.races = [...f.races, ...more].sort((a, b) => a.at - b.at);
        S.friends[f.id] = f;
        save(f);
        old ? up++ : add++;
      }
    if (add + up)
      said.push(
        `Updated the leaderboard: ${[add && `${add} added`, up && `${up} brought up to date`].filter(Boolean).join(', ')}.`,
      );
    else if (boards.length && !found.length) said.push('Your leaderboard is already up to date.');
    return said.join(' ');
  };
  $('copyMine').onclick = () => copyCode($('copyMsg'));
  $('codeForm').onsubmit = async e => {
    e.preventDefault();
    const m = await addCodes($('codeIn').value);
    if (/Added|Updated|up to date/.test(m)) {
      $('codeIn').value = '';
      keepDraft();
      beep([659, 880]);
    }
    board();
    $('codeMsg').textContent = m;
  };
  $('codePaste').hidden = !(navigator.clipboard && navigator.clipboard.readText);
  $('codePaste').onclick = async () => {
    try {
      const t = await navigator.clipboard.readText();
      if (!t.trim()) throw 0;
      $('codeIn').value = t;
      $('codeForm').requestSubmit();
    } catch {
      $('codeIn').focus();
      $('codeMsg').textContent = 'Press and hold in the box, then choose Paste.';
    }
  };
  const keepDraft = () => {
    try {
      sessionStorage.setItem(KEY + '-code', $('codeIn').value);
    } catch {}
  };
  $('codeIn').oninput = keepDraft;
  try {
    $('codeIn').value = sessionStorage.getItem(KEY + '-code') || '';
  } catch {}
  $('friends').onclick = e => {
    const b = e.target.closest('button');
    if (b && b.dataset.k) {
      const p = S.friends[b.dataset.k],
        t = `Word Runner backup for ${p.name}. Open the game at ${LINK} and choose “Played before? Get your runner back”, or go to Settings. Then paste in this whole message.\n\n${tame(p.backup.code)}`;
      navigator.clipboard.writeText(t).then(
        () => {
          $('codeMsg').textContent = `Copied ${p.name}’s backup. Send it back to them.`;
        },
        () => {
          const o = $('codeOut');
          o.hidden = false;
          o.value = t;
          o.focus();
          o.select();
          $('codeMsg').textContent = 'The backup is selected in the box above. Copy it and send it to them.';
        },
      );
      return;
    }
    const f = b && S.friends[b.dataset.f];
    if (!f) return;
    if (!f.real) S.hide = { ...S.hide, [f.fid]: 1 };
    delete S.friends[f.id];
    S.gone[f.id] = 1;
    dirty.add(f.id);
    local();
    queue();
    board();
    $('codeMsg').textContent = `Removed ${f.name}.${f.real ? '' : ' Paste a message of theirs to bring them back.'}`;
  };

  /* ---------- save codes ----------
   One runner's whole progress, for carrying on with another device. WRSAVE- then z (compressed) or p (plain), the record as base64url, a dot and a check.
   Learnt questions are packed into 3 bytes each to keep the code short. */
  const to64 = u => {
    let s = '';
    for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  const from64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const short3 = k => parseInt(k, 36) >>> 8;
  /* sends bytes through the browser's own compression. It stops at 3 MB, so a strange code cannot fill the memory. */
  const squash = async (u, T) => {
    const rd = new Blob([u]).stream().pipeThrough(new T('deflate-raw')).getReader(),
      out = [];
    let n = 0;
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      if ((n += value.length) > 3e6) throw 0;
      out.push(value);
    }
    return new Uint8Array(await new Blob(out).arrayBuffer());
  };
  /* chat apps turn _words_ into italics, so underscores travel as ! */
  const tame = c => c.replace(/_/g, '!'),
    wild = t => t.replace(/!/g, '_');
  const packSave = async r => {
    const seen = Object.keys(r.seen).filter(k => Q[k]),
      u = new Uint8Array(seen.length * 3);
    seen.forEach((k, i) => {
      const h = short3(k);
      u[i * 3] = h >> 16;
      u[i * 3 + 1] = h >> 8;
      u[i * 3 + 2] = h;
    });
    const plain = new TextEncoder().encode(JSON.stringify([1, Date.now(), { ...r, seen: {} }, to64(u)]));
    let b;
    try {
      b = 'z' + to64(await squash(plain, CompressionStream));
    } catch {
      b = 'p' + to64(plain);
    }
    return tame(`WRSAVE-${b}.${hash(b)}`);
  };
  /* a code can be edited by anybody, so only plain values get through, and the runner has to work before it is accepted */
  const PLAIN = /^[\w #.,:()-]{0,60}$/;
  const clean = (v, deep = 0) => {
    if (v === null || typeof v === 'boolean' || Number.isFinite(v)) return v;
    if (typeof v === 'string' && PLAIN.test(v)) return v;
    if (!v || typeof v !== 'object' || deep > 7) throw 0;
    if (Array.isArray(v)) {
      if (v.length > 5000) throw 0;
      return v.map(x => clean(x, deep + 1));
    }
    return Object.fromEntries(
      Object.entries(v).map(([k, x]) => {
        if (!PLAIN.test(k) || ['__proto__', 'constructor', 'prototype'].includes(k)) throw 0;
        return [k, clean(x, deep + 1)];
      }),
    );
  };
  const goodRound = u =>
    u &&
    typeof u === 'object' &&
    Q[u.q] &&
    ['order', 'tried', 'miss', 'topics'].every(k => Array.isArray(u[k])) &&
    u.slots &&
    typeof u.slots === 'object' &&
    u.order.length === 4 &&
    u.order.every(o => Number.isInteger(o) && o >= 0 && o < 4) &&
    (u.size === undefined || (Number.isInteger(u.size) && u.size >= 3 && u.size <= 30)) &&
    [undefined, 1].includes(u.two) &&
    (u.hard === undefined || Array.isArray(u.hard)) &&
    (u.second === undefined || Number.isInteger(u.second)) &&
    ['n', 'ok', 'pts'].every(k => Number.isInteger(u[k]))
      ? u
      : null;
  const tidySave = raw => {
    if (!raw || typeof raw !== 'object' || typeof raw.name !== 'string' || !raw.name.trim()) throw 0;
    const base = newRunner('x'),
      r = { ...base, ...clean({ ...raw, name: '' }), name: raw.name.trim().slice(0, 16) };
    const kind = v => (Array.isArray(v) ? 'list' : typeof v);
    for (const k of Object.keys(base)) if (base[k] !== null && (r[k] === null || kind(r[k]) !== kind(base[k]))) throw 0;
    /* two devices could once join up as a first place with no trophy. It was won, so the trophy goes back. */
    if (r.horseTop === 1 && !r.train.horse) r.train.horse = 1;
    const whole = (n, top) => Number.isInteger(n) && n >= 0 && n <= top;
    if (
      r.v !== 1 ||
      r.friend ||
      !/^r[a-z0-9]{6,20}$/.test(r.id) ||
      !whole(r.rev, 1e9) ||
      !whole(r.pts, 1e7) ||
      !whole(r.earned, 1e7) ||
      !whole(r.rounds, 1e6) ||
      !SHOES[r.tier] ||
      !['vo2', 'lt', 'long'].every(k => r.train[k] >= 0 && r.train[k] <= MASTER.max) ||
      ![undefined, 0, 1].includes(r.train.camp) ||
      ![undefined, 0, 1].includes(r.train.mile) ||
      ![undefined, 0, 1].includes(r.train.two) ||
      ![undefined, 0, 1].includes(r.train.oly) ||
      (r.olyTop !== undefined && !(whole(r.olyTop, 10) && r.olyTop)) ||
      !!r.train.oly !== r.olyTop < 4 ||
      ![undefined, 0, 1].includes(r.train.cross) ||
      ![undefined, 0, 1].includes(r.train.ultra) ||
      ![undefined, 0, 1].includes(r.train.horse) ||
      ![undefined, 0, 1].includes(r.train.tube) ||
      ![undefined, 0, 1].includes(r.train.steam) ||
      (r.horseTop !== undefined && !(whole(r.horseTop, 4) && r.horseTop)) ||
      !!r.train.horse !== (r.horseTop === 1) ||
      (r.crossTop !== undefined && !(whole(r.crossTop, 14) && r.crossTop)) ||
      !!r.train.cross !== r.crossTop < 4 ||
      [
        'tens',
        'nines',
        'beachTop',
        'beachRuns',
        'campTop',
        'olyBest',
        'crossBest',
        'ultraBest',
        'horseBest',
        'horseTries',
        'tubeBest',
        'steamBest',
      ].some(k => r[k] !== undefined && !whole(r[k], 1e6)) ||
      ![undefined, 1].includes(r.beach) ||
      (r.twoTop !== undefined && !(whole(r.twoTop, TWO.goal) && r.twoTop >= TWO.from - TWO.gain)) ||
      (r.mileTop !== undefined && !whole(r.mileTop, MILE.points)) ||
      Object.keys(MASTER_CH).some(
        k =>
          ![undefined, 0, 1].includes(r.train[k + '2']) ||
          (r.train[k + '2s'] !== undefined && !whole(r.train[k + '2s'], 1e6)),
      ) ||
      (r.streak &&
        !(
          whole(r.streak.n, 1e5) &&
          r.streak.n &&
          whole(r.streak.best, 1e5) &&
          r.streak.best >= r.streak.n &&
          whole(r.streak.last, today() + 2)
        ))
    )
      throw 0;
    r.dq = joinDays(r.dq);
    if (r.photoPts !== 1) delete r.photoPts;
    if (!(r.named > 1.7e12 && r.named < Date.now() + 1728e5)) delete r.named;
    if (r.set && !SETS[r.set]) delete r.set;
    r.cur = goodRound(r.cur);
    if (r.side) for (const x of Object.values(r.side)) x.cur = goodRound(x.cur);
    r.races = r.races.filter(
      x =>
        x &&
        /^[a-z0-9]{4,20}$/.test(x.id) &&
        COURSES.some(c => c.id === x.c) &&
        Number.isInteger(x.t) &&
        x.t > TIMES.fast &&
        x.t < TIMES.slow &&
        x.at > 1.7e12 &&
        x.at < Date.now() + 1728e5,
    );
    const c = document.createElement('canvas').getContext('2d');
    drawRunner(c, 100, 300, 1, 1, look(r));
    profileOf(r);
    predict(r, course(r));
    return r;
  };
  /* gives { r, at }, or { bad } with what to tell the player */
  const codesIn = (text, kind) => {
      text = wild(text);
      const out = new Set();
      for (const t of [text, text.replace(/\s+/g, '')])
        for (const m of t.matchAll(new RegExp(kind + '-([zp][\\w-]+)\\.([a-z0-9]+)', 'g')))
          if (m[2].startsWith(hash(m[1]))) out.add(`${kind}-${m[1]}.${hash(m[1])}`);
      return [...out];
    },
    savesIn = text => codesIn(text, 'WRSAVE');
  const readSave = async text => {
    text = wild(text);
    if (text.length > 4e5) return { bad: 'That is too long to be a backup.' };
    let b = null;
    for (const t of [text, text.replace(/\s+/g, '')])
      for (const m of t.matchAll(/WRSAVE-([zp][\w-]+)\.([a-z0-9]+)/g)) if (!b && m[2].startsWith(hash(m[1]))) b = m[1];
    if (!b)
      return {
        bad: /WRSAVE-/.test(text)
          ? 'Part of the backup is missing. Copy the whole message, right to the end, and try again.'
          : /WR1-/.test(text)
            ? 'That is only a results code for the leaderboard. Look for the message that starts “Word Runner backup”.'
            : 'That does not look right. Paste your personal link, or type your code of 12 letters and numbers.',
      };
    if (b[0] === 'z' && !window.DecompressionStream)
      return { bad: 'This browser is too old to open the code. Update it, then try again.' };
    try {
      let u = from64(b.slice(1));
      if (b[0] === 'z') u = await squash(u, DecompressionStream);
      const [v, at, raw, pack] = JSON.parse(new TextDecoder().decode(u));
      if (v !== 1 || !Number.isFinite(at)) throw 0;
      const r = tidySave(raw),
        q = from64(pack),
        has = new Set();
      for (let i = 0; i + 2 < q.length; i += 3) has.add((q[i] << 16) | (q[i + 1] << 8) | q[i + 2]);
      r.seen = Object.fromEntries(
        Object.keys(Q)
          .filter(k => has.has(short3(k)))
          .map(k => [k, 1]),
      );
      return { r, at };
    } catch {
      return { bad: 'This backup could not be opened. Copy the whole message again and try once more.' };
    }
  };
  const sameRunner = n =>
    S.runners[n.id] ||
    Object.values(S.runners).find(x => x.from === n.id || (n.from && (x.id === n.from || x.from === n.from)));
  const progressOf = r =>
    `${r.rounds} ${r.rounds === 1 ? 'round' : 'rounds'}, ${r.races.length} ${r.races.length === 1 ? 'race' : 'races'} and ${r.pts} points to spend`;
  /* puts a loaded runner on this device. Race results and learnt questions from both copies are kept; the rest comes from the code. */
  const putSave = (n, quiet) => {
    const o = sameRunner(n);
    if (o) {
      const all = {};
      [...o.races, ...n.races].forEach(x => (all[x.id] = x));
      n.races = Object.values(all).sort((a, b) => a.at - b.at);
      if ((o.laps || 0) === (n.laps || 0))
        Object.keys(o.seen).forEach(k => {
          if (!n.seen[k]) {
            n.seen[k] = 1;
            if (o.missed[k]) n.missed[k] = o.missed[k];
          }
        });
      n.streak = joinStreak(o.streak, n.streak);
      n.dq = joinDays(o.dq, n.dq);
      Object.assign(n, newName(n, o));
      n = joinWins(n, o);
      n.id = o.id;
      if (o.from) n.from = o.from;
      n.rev = Math.max(o.rev, n.rev);
    } else {
      for (const f of Object.values(S.friends))
        if (!f.real && f.fid === n.id) {
          delete S.friends[f.id];
          S.gone[f.id] = 1;
          dirty.add(f.id);
        }
      if (S.gone[n.id]) {
        n.from = n.id;
        n.id = newRunner('x').id;
      }
    }
    S.runners[n.id] = n;
    if (quiet) return save(n);
    S.active = n.id;
    newcomer = false;
    try {
      sessionStorage.removeItem(KEY + '-name');
    } catch {}
    save(n);
    beep([523, 659, 784]);
    go('home');
    $('homeMsg').hidden = false;
    $('homeMsg').textContent = `${n.name} is loaded: ${progressOf(n)}. Carry on from here.`;
  };
  /* a message with several runners: each one is added, and where a runner is already here the copy that has got further is kept */
  const putAll = async codes => {
    const names = [];
    let lead = null;
    for (const c of codes) {
      const got = await readSave(c);
      if (got.bad) continue;
      const n = got.r,
        o = sameRunner(n);
      names.push(n.name);
      if (o && (o.rounds > n.rounds || (o.rounds === n.rounds && o.rev >= n.rev))) {
        const has = new Set(o.races.map(x => x.id)),
          more = n.races.filter(x => !has.has(x.id)),
          both = joinWins(o, n);
        if (more.length || winList(both) !== winList(o)) {
          S.runners[o.id] = { ...both, races: [...o.races, ...more].sort((a, b) => a.at - b.at) };
          save(S.runners[o.id]);
        }
        lead = lead || o.id;
      } else {
        putSave(n, true);
        lead = lead || n.id;
      }
    }
    if (!lead) return false;
    S.active = lead;
    newcomer = false;
    try {
      sessionStorage.removeItem(KEY + '-name');
    } catch {}
    local();
    beep([523, 659, 784]);
    go('home');
    $('homeMsg').hidden = false;
    $('homeMsg').textContent = `${listed(names)} ${names.length > 1 ? 'are' : 'is'} loaded. Carry on from here.`;
    return true;
  };
  document.querySelectorAll('.loader').forEach((el, i) => {
    const id = 'load' + i;
    el.innerHTML = `<form><label for="${id}">Your personal link or code</label><textarea id="${id}" rows="3" required autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="For example, K7QM-2XPD-9RWT"></textarea><div class="row"><button class="go">Get my runner back</button><button type="button" data-p>Paste for me</button></div></form><p role="status" style="margin-top:10px"></p><div class="row" hidden><button class="go" data-y>Use the backup</button><button data-n>Keep this device’s copy</button></div>`;
    const [form, msg, pick] = el.children,
      box = form.querySelector('textarea');
    let n = null;
    const reset = () => {
      n = null;
      pick.hidden = true;
      msg.textContent = '';
    };
    box.oninput = reset;
    form.onsubmit = async e => {
      e.preventDefault();
      reset();
      const text = box.value,
        keys = findKeys(text);
      if (keys.length) {
        msg.textContent = 'Opening your runner…';
        const bad = await openKeys(keys);
        msg.textContent = bad;
        if (!bad) box.value = '';
        return;
      }
      const codes = savesIn(text);
      if (!codes.length && (codesIn(text, 'WRBOARD').length || /WR1-/.test(text))) {
        msg.textContent = `${await addCodes(text)} That message had results in it, but no backup.`;
        return;
      }
      if (codes.length > 1 && (await loadSaves(codes))) {
        box.value = '';
        return;
      }
      const got = await readSave(text);
      if (box.value !== text) return;
      if (got.bad) {
        msg.textContent = got.bad;
        return;
      }
      const o = sameRunner(got.r);
      if (!o) {
        box.value = '';
        await loadSaves(codes);
        return;
      }
      n = got.r;
      msg.textContent = `${o.name} is already on this device, with ${progressOf(o)}. The backup is from ${new Date(got.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}, with ${progressOf(n)}. Which would you like to carry on with? Race results are kept either way.`;
      pick.hidden = false;
      pick.querySelector('[data-y]').focus();
    };
    const pb = form.querySelector('[data-p]');
    pb.hidden = !(navigator.clipboard && navigator.clipboard.readText);
    pb.onclick = async () => {
      try {
        const t = await navigator.clipboard.readText();
        if (!t.trim()) throw 0;
        box.value = t;
        form.requestSubmit();
      } catch {
        box.focus();
        msg.textContent = 'Press and hold in the box, then choose Paste.';
      }
    };
    pick.querySelector('[data-y]').onclick = () => {
      const r = n;
      if (!r) return;
      reset();
      box.value = '';
      putSave(r);
    };
    /* the other copy's races still count */
    pick.querySelector('[data-n]').onclick = () => {
      const r = n,
        o = r && sameRunner(r);
      if (!o) return;
      const has = new Set(o.races.map(x => x.id)),
        more = r.races.filter(x => !has.has(x.id));
      reset();
      box.value = '';
      if (more.length) {
        o.races = [...o.races, ...more].sort((a, b) => a.at - b.at);
        save(o);
        if (view === 'report') report();
      }
      msg.textContent = `Kept this device’s copy of ${o.name}.${more.length ? ` ${more.length} ${more.length === 1 ? 'race result was' : 'race results were'} added from the code.` : ''}`;
    };
  });
  /* a reminder on the home page for players whose progress is only on this device: after two rounds, then every five */
  let keepJob = 0;
  const keep = async () => {
    const r = me(),
      was = r && (S.backed || {})[r.id],
      job = ++keepJob,
      due =
        r &&
        settled &&
        view === 'home' &&
        (online
          ? was === undefined && r.rounds >= 1
          : noSave || (was === undefined ? r.rounds >= 2 : r.rounds >= was + 5));
    if (!due) {
      if (!$('keepMsg').textContent) $('keepCard').hidden = true;
      return;
    }
    $('keepP').textContent = online
      ? `${r.name}’s progress is saved online. Send yourself your personal link, and you can carry on from any phone, tablet or computer, even if this one is lost.`
      : `${r.name}’s progress is only saved on this device for now. Send yourself a backup, on WhatsApp or by email, and you can always get it back.`;
    $('keepMsg').textContent = '';
    $('keepOut').hidden = true;
    $('keepCopy').disabled = true;
    $('keepLater').hidden = false;
    $('keepCard').hidden = false;
    const text = await ownText();
    if (job !== keepJob) return;
    $('keepOut').value = text;
    $('keepCopy').textContent = sendWord();
    $('keepCopy').disabled = false;
  };
  const backed = (rs = Object.values(S.runners)) => {
    S.backed = { ...S.backed, ...Object.fromEntries(rs.map(r => [r.id, r.rounds])) };
    local();
  };
  /* everybody on this device in one message. It can be pasted whole, here or in a leaderboard. */
  const LINK = HOME,
    listed = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const backedUp = () => {
    const all = Object.values(S.runners),
      some = all.filter(r => r.rounds || r.races.length);
    return some.length ? some : all;
  };
  const backupText = async () => {
    const rs = backedUp(),
      codes = [];
    for (const r of rs) codes.push(await packSave(r));
    return `Word Runner backup for ${listed(rs.map(r => r.name))}, ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}. Keep this message. To get the progress back, open the game at ${LINK} and choose “Played before? Get your runner back”, or go to Settings. Then paste in this whole message.\n\n${codes.join('\n\n')}`;
  };
  /* the phone's own share sheet, where the page is allowed to open it. Otherwise the message is copied. */
  const canSend = () => {
    try {
      const p = document.permissionsPolicy || document.featurePolicy;
      return !!navigator.share && !(p && p.allowsFeature && !p.allowsFeature('web-share'));
    } catch {
      return false;
    }
  };
  const sendBackup = async (f, out, sent = 'Sent. Keep that message safe.', rs, byHand) => {
    if (canSend())
      try {
        await navigator.share({ text: f.value });
        out.textContent = sent;
        backed(rs);
        return true;
      } catch (e) {
        if (e && e.name === 'AbortError') {
          out.textContent = 'Not sent. Tap the button to try again.';
          return false;
        }
      }
    try {
      await navigator.clipboard.writeText(f.value);
      out.textContent = byHand
        ? 'Copied. Now paste it into your WhatsApp group, or send it to a friend.'
        : 'Copied. Now open WhatsApp, an email or a note, and paste it to yourself.';
    } catch {
      if (byHand) out = byHand();
      f.hidden = false;
      f.focus();
      f.select();
      f.setSelectionRange(0, f.value.length);
      out.textContent = 'The message is selected. Copy it, then paste it into WhatsApp or an email.';
    }
    backed(rs);
    return true;
  };
  $('keepCopy').onclick = async () => {
    if (await sendBackup($('keepOut'), $('keepMsg'))) $('keepLater').hidden = true;
  };
  $('keepLater').onclick = () => {
    backed();
    $('keepCard').hidden = true;
  };
  /* the code is made when the page opens, because phones only allow copying straight from a tap */
  let saveJob = 0;
  /* what to keep: the personal link of everybody on this device, or a whole backup while the online save cannot be reached */
  const linked = () => (online ? backedUp().filter(r => (S.vers || {})[r.id] && (S.keys || {})[r.id]) : []);
  const ownText = async () => {
    const rs = linked();
    return rs.length
      ? `Word Runner personal ${rs.length > 1 ? 'links' : 'link'}. Keep this message: tap to carry on from any phone, tablet or computer.\n\n${rs.map(r => `${r.name}: ${HOME}#me=${showKey(S.keys[r.id])}`).join('\n\n')}\n\nAnybody with a personal link can play as that runner, so share it only with people you trust.`
      : backupText();
  };
  const sendWord = () => `${canSend() ? 'Send' : 'Copy'} my ${linked().length ? 'personal link' : 'backup'}`;
  const showSave = async () => {
    const mine = me() && linked().includes(me());
    $('myCode').hidden = !mine;
    if (mine) $('myCodeIs').textContent = showKey(S.keys[S.active]);
    const job = ++saveJob;
    $('saveWho').textContent = listed(backedUp().map(r => r.name));
    const text = await ownText();
    if (job !== saveJob) return;
    $('saveOut').value = text;
    $('saveCopy').textContent = sendWord();
    $('saveCopy').disabled = false;
  };
  $('saveCopy').onclick = () => sendBackup($('saveOut'), $('saveMsg'));

  /* ---------- leaderboard ---------- */
  $('course').innerHTML =
    '<option value="">All parkruns</option>' +
    [...COURSES, ...PLACES].map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  const cname = id => ([...COURSES, ...PLACES].find(c => c.id === id) || { name: 'Parkrun' }).name;
  const who = r => esc(r.name) + (r.real ? ' <span class="small">(real parkrun time)</span>' : '');
  /* real results show the month and year only */
  /* the time of day, such as 4:05pm, on the clock of whoever is looking */
  const clockOf = at => {
    const d = new Date(at),
      h = d.getHours();
    return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}`;
  };
  /* when a race was run, with the time of day under the date. Real athletes only have a month. */
  const when = (r, at) =>
    r.real
      ? new Date(at).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
      : `<span class="when"><span>${day(at).replace(/ (?=\d{4})/, '</span> <span>')}</span><small>${clockOf(at)}</small></span>`;
  /* ---------- somebody's page ----------
   Opened by tapping a name on the leaderboard. Runners on this device are drawn from here; everybody else's trophies and kit come from the online store. */
  let personId = null,
    courseId = null,
    chalId = null,
    trail = []; /* trail: the pages to go back through */
  const setId = (v, id) => {
    if (v === 'person') personId = id;
    if (v === 'courseSec') courseId = id;
    if (v === 'chalSec') chalId = id;
  };
  const visit = (v, id) => {
    if (['person', 'courseSec', 'chalSec'].includes(view))
      trail.push([view, { person: personId, courseSec: courseId, chalSec: chalId }[view]]);
    else trail = [[view, null]];
    setId(v, id);
    go(v);
  };
  const goBack = () => {
    const [v, id] = trail.pop() || ['board', null];
    setId(v, id);
    go(v);
  };
  const CHEV =
    '<svg viewBox="0 0 8 12" aria-hidden="true"><path d="M1.5 1.5L6 6l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const courseTap = id =>
    `<button class="nameTap plain" data-c="${esc(id)}" aria-label="See every result at ${cname(id)}">${cname(id)}</button>`;
  const share100 = (n, of) => (of ? `${Math.round((n / of) * 100)}%` : 'None yet');
  const answersOf = r => Object.values(r.st || {}).reduce((a, s) => [a[0] + s[1], a[1] + s[0]], [0, 0]);
  const nameTap = r =>
    r.real
      ? who(r)
      : `<button class="nameTap" data-p="${esc(r.fid || r.id)}" aria-label="See ${esc(r.name)}’s trophies">${esc(r.name)}${CHEV}</button>`;
  for (const k of [
    'best',
    'latest',
    'quizAll',
    'personPbs',
    'courseAll',
    'courseN',
    'pbs',
    'chalList',
    'chalAll',
    'personChal',
  ])
    $(k).onclick = e => {
      const b = e.target.closest('[data-p],[data-c],[data-h]');
      if (b)
        b.dataset.h
          ? visit('chalSec', b.dataset.h)
          : b.dataset.p
            ? visit('person', b.dataset.p)
            : visit('courseSec', b.dataset.c);
    };
  $('personBack').onclick = $('courseBack').onclick = $('chalBack').onclick = goBack;
  /* ---------- the big challenges ----------
   did: finished it. score: what to show. rank: lower is better. part: a try that did not finish it. open: may start it now. need: what is still to do. */
  const blocksDone = (r, top) => TRAINING.reduce((a, t) => a + Math.min(top, r.train[t.id] || 0), 0),
    medalWord = p => (OLY_MEDALS[p] ? OLY_MEDALS[p].name : olyNth(p));
  const fastNeed = r => {
    const b = best(r.races);
    return `Needs a 5k under ${minutes(GOAL / 60)}${b ? `. Best so far ${mmss(b.t)}` : ''}`;
  };
  const CHALLENGES = [
    ...(STEAM_ON
      ? [
          {
            id: 'steam',
            name: 'Beat the Steam Train',
            about: `Race a steam train ${STEAM.miles} miles up a Welsh valley and back, and get home first. The score is the best time.`,
            pic: r => steamBadge(!r || !!r.train.steam),
            did: r => !!r.train.steam,
            score: r => (r.steamBest ? hms(r.steamBest) : 'Finished'),
            extra: () => '',
            rank: r => r.steamBest || 1e6,
            part: () => '',
            open: r => steamOpen(r),
            need: r => steamNeed(r),
          },
        ]
      : []),
    ...(TUBE_ON
      ? [
          {
            id: 'tube',
            name: 'Race the Tube',
            about: `Get off a train, sprint to the next station, and catch the same train in ${TUBE.clock} seconds. The score is the best time.`,
            pic: r => tubeBadge(!r || !!r.train.tube),
            did: r => !!r.train.tube,
            score: r => (r.tubeBest ? tubeSecs(r.tubeBest) : 'Finished'),
            extra: () => '',
            rank: r => r.tubeBest || 1e6,
            part: () => '',
            open: () => true,
            need: () => '',
          },
        ]
      : []),
    ...(HORSE_ON
      ? [
          {
            id: 'horse',
            name: 'Man v Horse',
            about: `Get home before all three horses over ${HORSE.miles} miles of Welsh hills. The score is the best winning time.`,
            pic: r => horseBadge(!r || !!r.train.horse),
            did: r => !!r.train.horse,
            score: r => (r.horseBest ? hms(r.horseBest) : 'Finished'),
            extra: () => '',
            rank: r => r.horseBest || 1e6,
            part: r => (r.horseTop ? horseSoFar(r) : ''),
            open: () => true,
            need: () => '',
          },
        ]
      : []),
    {
      id: 'oly',
      name: 'Olympic 1500m final',
      about:
        'Finish in the top three in London to win a medal. The score is the best place, with the best time if it was recorded.',
      pic: r => olyBadge(r ? olyPlace(r) : 1),
      did: r => !!r.train.oly,
      score: r => medalWord(r.olyTop) + (r.train.oly ? ' medal' : ''),
      extra: r => (r.olyBest ? olyTime(r.olyBest / 100) : ''),
      rank: r => r.olyTop * 1e6 + (r.olyBest || 999999),
      part: r => (r.olyTop > 3 ? `Best so far: ${olyNth(r.olyTop)}` : ''),
      open: r => olyOpen(r),
      need: () => 'Finish the World-class 1500m in Oregon first',
    },
    {
      id: 'cross',
      name: 'European Cross Country Championships',
      about:
        'Finish in the top three in Belgrade to win a medal. The score is the best place, with the best time if it was recorded.',
      pic: r => crossBadge(r ? crossPlace(r) : 1),
      did: r => !!r.train.cross,
      score: r => medalWord(r.crossTop) + (r.train.cross ? ' medal' : ''),
      extra: r => (r.crossBest ? mmss(r.crossBest) : ''),
      rank: r => r.crossTop * 1e6 + (r.crossBest || 999999),
      part: r => (r.crossTop > 3 ? `Best so far: ${olyNth(r.crossTop)}` : ''),
      open: r => crossOpen(r),
      need: r => `${Math.floor(blocksDone(r, CROSS.blocks) + 1e-6)} of ${CROSS.blocks * 3} training blocks done`,
    },
    {
      id: 'two',
      name: 'Two-hour marathon at Monza',
      about: 'Pace Eliud Kipchoge under two hours. The score is the best team time.',
      pic: r => twoBadge(!r || !!r.train.two),
      did: r => !!r.train.two,
      score: r => (r.twoTop ? hms(r.twoTop) : 'Finished'),
      extra: () => '',
      rank: r => r.twoTop || 1e6,
      part: () => '',
      open: r => campOpen(r),
      need: fastNeed,
    },
    {
      id: 'mile',
      name: 'World-class 1500m in Oregon',
      about: `Race the stars in Eugene. The score is out of ${MILE.points} points.`,
      pic: r => mileBadge(!r || !!r.train.mile),
      did: r => !!r.train.mile,
      score: r => `${r.mileTop || 0} points`,
      extra: () => '',
      rank: r => -(r.mileTop || 0),
      part: () => '',
      open: r => mileOpen(r),
      need: r => `${Math.floor(blocksDone(r, TRAIN_MAX) + 1e-6)} of ${TRAIN_MAX * 3} training blocks done`,
    },
    {
      id: 'ultra',
      name: 'Ultra marathon with Ran to Japan',
      about: `Run ${ULTRA.km} km from Tokyo to Mount Fuji without flat-lining. The score is the best time.`,
      pic: r => ultraBadge(!r || !!r.train.ultra),
      did: r => !!r.train.ultra,
      score: r => (r.ultraBest ? hms(r.ultraBest) : 'Finished'),
      extra: () => '',
      rank: r => r.ultraBest || 1e6,
      part: () => '',
      open: r => ultraOpen(r),
      need: r => `${ultraNeed(r).replace('blocks', 'long run blocks')}`,
    },
    {
      id: 'camp',
      name: 'Altitude camp in Kenya',
      about: 'Stay with the marathon stars at 2,400 metres. The score is how much of the run was in the green zone.',
      pic: r => badgePic(!r || !!r.train.camp),
      did: r => !!r.train.camp,
      score: r => (r.campTop ? `${r.campTop}%` : 'Finished'),
      extra: () => '',
      rank: r => -(r.campTop || 0),
      part: () => '',
      open: r => campOpen(r),
      need: fastNeed,
    },
    {
      id: 'beach',
      name: 'Wobbly beach run',
      about: `Run as far as you can without falling over. Reach ${BEACH.shells[BEACH.shells.length - 1][0]} metres to finish it.`,
      pic: () => beachShell(BEACH.shells.length - 1, true),
      did: r => (r.beachTop || 0) >= BEACH.shells[BEACH.shells.length - 1][0] * 100,
      score: r => beachM(r.beachTop || 0),
      extra: () => '',
      rank: r => -(r.beachTop || 0),
      part: r => (r.beachTop ? beachM(r.beachTop) : ''),
      open: () => true,
      need: () => '',
    },
  ];
  const chalOf = id => CHALLENGES.find(c => c.id === id);
  let chalGot = [],
    chalAt = 0;
  /* only plain numbers from the online store are used */
  const chalRow = x => {
    if (
      !Array.isArray(x) ||
      !FID.test(x[0]) ||
      typeof x[1] !== 'string' ||
      !x[1].trim() ||
      !x[2] ||
      typeof x[2] !== 'object'
    )
      return null;
    const d = x[2],
      t = d.train && typeof d.train === 'object' ? d.train : {},
      r = { id: x[0], fid: x[0], name: x[1].trim().slice(0, 16), train: {}, races: [] };
    for (const k of ['vo2', 'lt', 'long']) r.train[k] = Number.isFinite(t[k]) ? Math.max(0, Math.min(99, t[k])) : 0;
    for (const k of ['camp', 'two', 'mile', 'oly', 'cross', 'ultra', 'horse', 'tube', 'steam'])
      if (t[k] === 1) r.train[k] = 1;
    for (const k of Object.keys(MASTER_CH))
      if (t[k + '2'] === 1) {
        r.train[k + '2'] = 1;
        if (Number.isInteger(t[k + '2s']) && t[k + '2s'] > 0 && t[k + '2s'] <= 1e6) r.train[k + '2s'] = t[k + '2s'];
      }
    for (const k of [
      'campTop',
      'twoTop',
      'mileTop',
      'olyTop',
      'olyBest',
      'crossTop',
      'crossBest',
      'beachTop',
      'ultraBest',
      'horseBest',
      'horseTop',
      'tubeBest',
      'steamBest',
    ])
      if (Number.isInteger(d[k]) && d[k] > 0 && d[k] <= 1e6) r[k] = d[k];
    if (r.train.oly && !(r.olyTop < 4)) delete r.train.oly;
    if (r.train.cross && !(r.crossTop < 4)) delete r.train.cross;
    return r;
  };
  const chalPeople = () => {
    const all = new Map(chalGot.filter(r => !S.gone[r.id]).map(r => [r.id, r])),
      races = Object.fromEntries(
        boardAll()
          .filter(r => !r.real)
          .map(r => [r.fid || r.id, r.races]),
      );
    for (const r of Object.values(S.runners)) if (worth(r)) all.set(r.id, r);
    return [...all.values()].map(r => (S.runners[r.id] ? r : { ...r, races: races[r.id] || [] }));
  };
  /* 0 finished, 1 had a go, 2 can start it, 3 still locked */
  const chalState = (c, r) => (c.did(r) ? 0 : c.part(r) ? 1 : c.open(r) ? 2 : 3),
    chalSort = (c, list) =>
      list
        .map(r => ({ r, s: chalState(c, r) }))
        .sort((a, b) => a.s - b.s || (a.s < 2 ? c.rank(a.r) - c.rank(b.r) : 0) || a.r.name.localeCompare(b.r.name));
  const chalDraw = () => {
    const people = chalPeople();
    $('chalList').innerHTML = CHALLENGES.map(c => {
      const list = chalSort(c, people),
        did = list.filter(x => !x.s),
        top = did[0] || list.find(x => x.s === 1),
        open = list.filter(x => x.s === 2).length;
      return `<button class="chalRow" data-h="${c.id}">${c.pic()}<span><b>${c.name}</b><small>${did.length ? `Finished by ${did.length}` : 'Nobody has finished it yet'}${top ? `. Best: ${esc(top.r.name)}${did.length && c.score(top.r) === 'Finished' ? '' : `, ${top.s ? c.part(top.r).replace('Best so far: ', '') : c.score(top.r)}`}` : open && c.id !== 'beach' ? `. ${open} ready to try` : ''}</small></span>${CHEV}</button>`;
    }).join('');
  };
  const readChal = async () => {
    if (!cloudOn || Date.now() - chalAt < 8000) return false;
    chalAt = Date.now();
    try {
      const got = await rpc('wr_challenges');
      if (!Array.isArray(got)) return false;
      chalGot = got.map(chalRow).filter(Boolean);
      return true;
    } catch {
      chalAt = 0;
      return null;
    }
  };
  const chalTable = () => {
    const c = chalOf(chalId),
      list = chalSort(c, chalPeople()),
      did = list.filter(x => !x.s),
      group = (s, title, cell) => {
        const g = list.filter(x => x.s === s);
        return g.length
          ? `<h3 style="margin:18px 0 4px">${title}</h3><table>${s ? '' : '<tr><th>Place</th><th>Runner</th><th>Score</th></tr>'}${g.map((x, i) => `<tr class="${x.r.id === S.active ? 'me' : ''}">${s ? '' : `<td>${i + 1}</td>`}<td>${faceBit(x.r)}${x.r.races.length ? nameTap(x.r) : esc(x.r.name)}</td><td${s < 2 ? ' class="t"' : ''}>${cell(x.r)}</td></tr>`).join('')}</table>`
          : '';
      };
    $('chalN').innerHTML = [
      [did.length, did.length === 1 ? 'runner has finished it' : 'runners have finished it'],
      [list.filter(x => x.s === 1).length, 'had a go, not finished yet'],
      [list.filter(x => x.s === 2).length, 'ready to try it'],
      [list.filter(x => x.s === 3).length, 'still to unlock it'],
    ]
      .filter((x, i) => c.id !== 'beach' || i < 3)
      .map(([a, l]) => `<div><span class="big">${a}</span>${l}</div>`)
      .join('');
    $('chalAll').innerHTML =
      masterTable(c) +
        group(0, 'Finished', r => `${c.score(r)}${c.extra(r) ? `<small class="pbTag">${c.extra(r)}</small>` : ''}`) +
        group(1, 'Had a go', r => c.part(r)) +
        group(2, c.id === 'beach' ? 'Not tried yet' : 'Unlocked and ready to try', () =>
          c.id === 'beach' ? 'Open to everybody' : 'Ready to go',
        ) +
        group(3, 'Still to unlock', r => c.need(r)) || '<p>Nobody is here yet.</p>';
  };
  const chalPage = async () => {
    const c = chalOf(chalId);
    $('chalH').textContent = c.name;
    $('chalPic').innerHTML = c.pic();
    $('chalPick').value = c.id;
    $('chalMsg').textContent = c.about;
    chalTable();
    const got = await readChal();
    if (view !== 'chalSec' || chalId !== c.id) return;
    if (got === null) $('chalMsg').textContent = `${c.about} Some scores could not be fetched just now.`;
    chalTable();
  };
  $('chalPick').innerHTML = CHALLENGES.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  $('chalPick').onchange = () => {
    chalId = $('chalPick').value;
    chalPage();
  };
  /* the same challenges on somebody's own page */
  const chalMine = r =>
    CHALLENGES.map(c => {
      const s = chalState(c, r);
      return `<button class="chalRow${s ? ' off' : ''}" data-h="${c.id}">${c.id === 'beach' ? beachShell(BEACH.shells.length - 1, !s) : c.pic(r)}<span><b>${c.name}</b><small>${s === 0 ? `Finished${c.score(r) === 'Finished' ? '' : `: ${c.score(r)}`}${c.extra(r) ? `, ${c.extra(r)}` : ''}` : s === 1 ? (c.id === 'beach' ? `Best so far: ${c.part(r)}` : c.part(r)) : s === 2 ? (c.id === 'beach' ? 'Not tried yet' : 'Unlocked and ready to try') : c.need(r)}</small>${r.train[c.id + '2'] ? `<small class="mDone">${MASTER_STAR}Master level won${masterWord(r, c.id) ? `: ${masterWord(r, c.id)}` : ''}</small>` : ''}</span>${CHEV}</button>`;
    }).join('');
  /* ---------- one parkrun ---------- every result there, from everybody. What this device knows is shown at once, then the online results are added. */
  let courseBy = 'fast',
    courseGot = {};
  const courseRows = id => {
    const rows = new Map();
    for (const r of boardAll())
      for (const x of r.races) if (x.c === id) rows.set((r.real ? r.id : '') + x.id, { r, t: x.t, at: x.at });
    const people = Object.fromEntries(boardAll().map(r => [r.fid || r.id, r]));
    for (const x of courseGot[id] || [])
      if (!rows.has(x.rid) && !S.gone[x.fid])
        rows.set(x.rid, {
          r: people[x.fid] || { id: 's' + x.fid, fid: x.fid, name: x.name, races: [] },
          t: x.t,
          at: x.at,
        });
    return [...rows.values()];
  };
  const courseDraw = () => {
    const id = courseId,
      rows = courseRows(id).sort((a, b) => (courseBy === 'fast' ? a.t - b.t || a.at - b.at : b.at - a.at)),
      top = [...rows].sort((a, b) => a.t - b.t || a.at - b.at),
      nice = top.filter(x => !x.r.real),
      who1 = new Set(rows.map(x => (x.r.real ? x.r.id : x.r.fid || x.r.id)));
    $('courseN').innerHTML = [
      [rows.length, rows.length === 1 ? 'result' : 'results'],
      [who1.size, who1.size === 1 ? 'runner' : 'runners'],
      [nice[0] ? mmss(nice[0].t) : 'None yet', nice[0] ? `course record, by ${esc(nice[0].r.name)}` : 'course record'],
      [nice.length ? mmss(Math.round(nice.reduce((a, x) => a + x.t, 0) / nice.length)) : 'None yet', 'average time'],
    ]
      .map(([a, l]) => `<div><span class="big">${a}</span>${l}</div>`)
      .join('');
    $('courseFast').setAttribute('aria-pressed', courseBy === 'fast');
    $('courseNew').setAttribute('aria-pressed', courseBy === 'new');
    const many = rows.length > 200,
      best1 = new Set();
    const pb = new Set(
      top.filter(x => {
        const k = x.r.real ? x.r.id : x.r.fid || x.r.id;
        return best1.has(k) ? false : best1.add(k);
      }),
    );
    $('courseAll').innerHTML = rows.length
      ? `<table><tr><th>${courseBy === 'fast' ? 'Place' : 'Rank'}</th><th>Runner</th><th>Time</th><th>When</th></tr>${rows
          .slice(0, 200)
          .map(
            x =>
              `<tr class="${me() && x.r.id === S.active ? 'me' : ''}"><td>${top.indexOf(x) + 1}</td><td>${faceBit(x.r)}${nameTap(x.r)}</td><td class="t">${mmss(x.t)}${pb.has(x) ? '<small class="pbTag">Best</small>' : ''}</td><td>${when(x.r, x.at)}</td></tr>`,
          )
          .join(
            '',
          )}</table>${many ? `<p class="small" style="margin-top:8px">Showing the first 200 of ${rows.length} results.</p>` : ''}`
      : '<p>Nobody has raced here yet.</p>';
  };
  const coursePage = async () => {
    const id = courseId,
      c = COURSES.find(x => x.id === id);
    $('courseH').textContent = `${cname(id)} parkrun`;
    $('coursePick').value = id;
    $('coursePic').hidden = !c;
    if (c && me()) jog($('courseCv'), me(), id);
    else $('coursePic').hidden = true;
    $('courseMsg').textContent = 'Fetching every result…';
    courseDraw();
    let bad = false;
    try {
      const got = cloudOn ? await rpc('wr_course', { p_course: id }) : [];
      courseGot[id] = got
        .filter(
          x =>
            Array.isArray(x) &&
            FID.test(x[0]) &&
            typeof x[1] === 'string' &&
            x[1].trim() &&
            /^[a-z0-9]{4,20}$/.test(x[2]) &&
            Number.isInteger(x[3]) &&
            x[3] > TIMES.fast &&
            x[3] < TIMES.slow &&
            x[4] > 1.7e12 &&
            x[4] < Date.now() + 1728e5,
        )
        .map(x => ({ fid: x[0], name: x[1].trim().slice(0, 16), rid: x[2], t: x[3], at: x[4] }));
    } catch {
      bad = true;
    }
    if (view !== 'courseSec' || courseId !== id) return;
    $('courseMsg').textContent = bad
      ? 'Some results could not be fetched just now, so this list may be missing a few.'
      : 'Every result from everybody on the leaderboard.';
    courseDraw();
  };
  $('courseFast').onclick = () => {
    courseBy = 'fast';
    courseDraw();
  };
  $('courseNew').onclick = () => {
    courseBy = 'new';
    courseDraw();
  };
  $('coursePick').innerHTML = [...COURSES, ...PLACES].map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  $('coursePick').onchange = () => {
    courseId = $('coursePick').value;
    coursePage();
  };
  /* ---------- questions ---------- how many everybody has answered, and how many were right first time */
  let quizGot = [],
    quizAt = 0;
  const quizDraw = () => {
    const all = new Map(quizGot.map(x => [x[0], { id: x[0], name: x[1], n: x[2], ok: x[3] }]));
    for (const r of Object.values(S.runners)) {
      const [n, ok] = answersOf(r);
      if (n) all.set(r.id, { id: r.id, name: r.name, n, ok });
    }
    const rows = [...all.values()].sort((a, b) => b.n - a.n || b.ok - a.ok),
      known = new Set(
        boardAll()
          .filter(r => !r.real && r.races.length)
          .map(r => r.fid || r.id),
      );
    $('quizAll').innerHTML = rows.length
      ? `<table><tr><th>Runner</th><th>Answered</th><th>Right first time</th></tr>${rows.map(x => `<tr class="${x.id === S.active ? 'me' : ''}"><td>${faceBit(x)}${known.has(x.id) ? nameTap({ id: x.id, name: x.name }) : esc(x.name)}</td><td class="t">${x.n}</td><td class="t">${share100(x.ok, x.n)}<small class="pbTag">${x.ok} right</small></td></tr>`).join('')}</table>`
      : '<p>Answer some questions to appear here.</p>';
  };
  const readQuiz = async () => {
    quizDraw();
    if (!cloudOn || Date.now() - quizAt < 8000) return;
    quizAt = Date.now();
    try {
      const got = await rpc('wr_quiz');
      quizGot = got.filter(
        x =>
          Array.isArray(x) &&
          FID.test(x[0]) &&
          typeof x[1] === 'string' &&
          [2, 3].every(i => Number.isInteger(x[i]) && x[i] >= 0) &&
          x[3] <= x[2],
      );
      if (view === 'board') quizDraw();
    } catch {
      quizAt = 0;
    }
  };
  /* ---------- the daily quiz race ----------
   Who has got the most questions right first time today. Everybody's counts come from the online store (wr_days), and runners on this device are counted at once.
   dayGot: runner id -> { name, days: { day: [right, answered] } } */
  let dayGot = {},
    dayAt = 0;
  const DAY_WAYS = [
      ['0', 'Today'],
      ['1', 'Yesterday'],
      ['7', 'Last 7 days'],
    ],
    dayTabs = makeTabs(
      'dayTabs',
      'dtab',
      DAY_WAYS,
      () => 'dayList',
      () => {
        dayPicked = true;
        dayDraw();
      },
      'dayCard',
    );
  const dayRows = way => {
    const t = today(),
      days = way === '7' ? [0, 1, 2, 3, 4, 5, 6].map(i => t - i) : [t - +way],
      all = new Map(Object.entries(dayGot).map(([id, x]) => [id, x]));
    for (const r of Object.values(S.runners)) {
      if (r.hide && r.id !== S.active) all.delete(r.id);
      else all.set(r.id, { name: r.name, days: joinDays(r.dq, (dayGot[r.id] || {}).days) });
    }
    return [...all]
      .map(([id, x]) => {
        const [ok, n] = days.reduce(
          (a, d) => {
            const v = x.days[d] || [0, 0];
            return [a[0] + v[0], a[1] + v[1]];
          },
          [0, 0],
        );
        return { id, name: x.name, ok, n };
      })
      .filter(x => x.n)
      .sort((a, b) => b.ok - a.ok || a.n - b.n || a.name.localeCompare(b.name))
      .map((x, i, l) => ({ ...x, place: 1 + l.filter(y => y.ok > x.ok).length }));
  };
  const dayMine = r => dayRows('0').find(x => x.id === r.id) || { ok: 0, n: 0, place: 0 };
  /* how this runner is doing, and what to aim for next */
  const dayWords = r => {
    const rows = dayRows('0'),
      x = dayMine(r),
      others = rows.filter(y => y.id !== r.id),
      up = others.filter(y => y.ok > x.ok).pop(),
      level = others.filter(y => y.ok === x.ok),
      down = others.find(y => y.ok < x.ok);
    if (!x.ok)
      return up
        ? `${esc(up.name)} is next above you, with ${up.ok} right. Answer ${plural(up.ok + 1, 'question')} right first time to go past.`
        : 'Nobody has a question right yet today. Be the first!';
    const you = `<b>You have ${x.ok} right today.</b> `;
    if (up) return `${you}You are ${olyNth(x.place)}. Get ${up.ok - x.ok + 1} more to pass ${esc(up.name)}!`;
    if (level.length)
      return `${you}You share the lead with ${esc(listed(level.map(y => y.name)))}. One more puts you in front!`;
    return `${you}${down ? `You are in the lead, ${x.ok - down.ok} ahead of ${esc(down.name)}!` : 'You are in the lead. Share it to get others to join in!'}`;
  };
  const dayList = (rows, top) => {
    const most = Math.max(1, ...rows.map(x => x.ok)),
      pages = new Set(
        boardAll()
          .filter(r => !r.real && r.races.length)
          .map(r => r.fid || r.id),
      );
    return `<ol class="race">${rows
      .slice(0, top)
      .map(
        x =>
          `<li class="${x.id === S.active ? 'me' : ''}"><i class="p${x.place}">${x.place}</i>${faceBit(x)}<span><b>${pages.has(x.id) ? nameTap({ id: x.id, name: x.name }) : esc(x.name)}</b><span class="meter"><i style="width:${(x.ok / most) * 100}%"></i></span></span><span class="n"><b>${x.ok}</b><small>of ${x.n}</small></span></li>`,
      )
      .join('')}</ol>`;
  };
  const dayDraw = () => {
    dayTabs.draw();
    const way = dayTabs.open,
      rows = dayRows(way),
      r = me();
    $('dayMe').innerHTML =
      way !== '0'
        ? rows.length
          ? (l =>
              `<b>${esc(listed(l.map(x => x.name)))} ${l.length > 1 ? 'shared the win' : way === '1' ? 'won yesterday' : 'leads the last 7 days'}, with ${rows[0].ok} right!</b>`)(
              rows.filter(x => x.place === 1),
            )
          : ''
        : r
          ? dayWords(r)
          : 'Who can get the most questions right today?';
    $('dayList').innerHTML = rows.length
      ? dayList(rows, 100)
      : `<p>${way === '1' ? 'Nobody answered any questions yesterday.' : 'Nobody has started yet. Answer some questions to go first!'}</p>`;
    $('dayGo').textContent = r ? toQuiz(r) : 'Join in';
    $('dayNew').hidden = !!r;
    $('dayShare').textContent = way === '0' ? 'Share today’s race' : 'Share these results';
  };
  const dayCard = r => {
    const rows = dayRows('0'),
      y = dayRows('1').filter(x => x.place === 1 && x.ok);
    $('homeDay').innerHTML =
      `<h2>Today’s quiz race</h2><p>${dayWords(r)}</p>${rows.length ? dayList(rows, 3) : ''}${y.length ? `<p class="small">Yesterday’s winner: <b>${esc(listed(y.map(x => x.name)))}</b>, with ${y[0].ok} right.</p>` : ''}<div class="row"><button id="homeDayGo">See everybody</button><button id="homeDayShare">Share it</button></div><p role="status" class="small" id="homeDayMsg"></p>`;
    $('homeDayGo').onclick = openDay;
    $('homeDayShare').onclick = () => shareDay($('homeDayMsg'));
  };
  const openDay = () => {
    if (!RULES.board.race) return go('board');
    dayTabs.open = '0';
    dayPicked = true;
    if (view !== 'board') go('board');
    else dayDraw();
    $('dayCard').scrollIntoView();
    $('dayCard').focus({ preventScroll: true });
  };
  const readDays = async () => {
    if (!cloudOn || Date.now() - dayAt < 8000) return;
    dayAt = Date.now();
    try {
      const got = await rpc('wr_days', { p_day: today() });
      if (!Array.isArray(got)) return;
      dayGot = Object.fromEntries(
        got
          .filter(x => Array.isArray(x) && FID.test(x[0]) && typeof x[1] === 'string' && x[1].trim())
          .map(x => [x[0], { name: x[1].trim().slice(0, 16), days: joinDays(x[2]) }]),
      );
      /* the store may know about more of today than this device: questions answered before the race began, or on another device */
      for (const r of Object.values(S.runners))
        if (dayGot[r.id] && !dirty.has(r.id)) {
          const all = joinDays(r.dq, dayGot[r.id].days);
          if (JSON.stringify(all) !== JSON.stringify(joinDays(r.dq))) {
            r.dq = all;
            local();
          }
        }
      if (view === 'board') dayDraw();
      if (view === 'home' && me()) dayCard(me());
      if (view === 'sum' && me()) $('sumDay').querySelector('p').innerHTML = dayWords(me());
    } catch {
      dayAt = 0;
    }
  };
  /* a message for the family group. The link opens the live race. */
  const dayText = way => {
    const rows = dayRows(way),
      t = today() - (way === '1' ? 1 : 0),
      date = new Date(t * 864e5).toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        timeZone: 'UTC',
      }),
      r = me(),
      x = way === '0' && r && rows.find(y => y.id === r.id),
      lead = rows[0];
    return `${way === '7' ? 'Word Runner quiz race: the last 7 days' : `Word Runner quiz race: ${date}`}\nQuestions right first time\n\n${
      rows.length
        ? rows
            .slice(0, 15)
            .map(y => `${['🥇', '🥈', '🥉'][y.place - 1] || `${y.place}.`} ${y.name}: ${y.ok}`)
            .join('\n')
        : 'Nobody has started yet!'
    }\n\n${way === '1' && lead ? 'A new race has started today. Can you win it?' : x && x.place > 1 ? `${r.name} needs ${plural(lead.ok - x.ok + 1, 'more right answer')} to take the lead!` : lead ? `Can anybody catch ${lead.name}?` : 'Can you go first?'}\nSee it live: ${LINK}#today`;
  };
  const shareDay = async (out, way = '0') => {
    const f = $('dayOut');
    f.value = dayText(way);
    f.hidden = true;
    await sendBackup(f, out, 'Shared.', [], () => {
      if (view !== 'board') openDay();
      return $('dayMsg');
    });
  };
  $('dayShare').onclick = () => shareDay($('dayMsg'), dayTabs.open);
  $('dayGo').onclick = goQuiz;
  const person = async () => {
    const id = personId,
      own = S.runners[id],
      seen = boardAll().find(x => !x.real && (x.fid || x.id) === id);
    if (!own && !seen) return go('board');
    if (own) return personShow(own, own.races.length);
    $('personFace').innerHTML = faceBit(seen).replace('tiny', 'mid1');
    $('personH').textContent = seen.name;
    $('personMsg').textContent = `Fetching ${seen.name}’s trophies…`;
    $('personAll').hidden = true;
    const quizJob = readQuiz();
    let card = null,
      failed = false;
    try {
      card = cloudOn ? await rpc('wr_card', { p_id: id }) : null;
    } catch {
      failed = true;
    }
    await quizJob;
    if (view !== 'person' || personId !== id) return;
    let r = null;
    if (card)
      try {
        const { results, parkruns, seen_at, topics, scores, ...rest } = card,
          got = readShared(id, JSON.stringify([card.name, results]));
        r = tidySave({ ...newRunner(card.name), ...rest, races: got ? got.races : [] });
        r.last = seen_at;
      } catch {
        r = null;
      }
    if (r)
      return personShow(
        r,
        card.parkruns,
        (quizGot.find(x => x[0] === id) || []).slice(2),
        card.scores && typeof card.scores === 'object' ? card.scores : {},
      );
    $('personMsg').textContent = failed
      ? 'The trophies could not be fetched just now. Check your connection and try again.'
      : `${seen.name} has not moved to this website yet, so only race times are shown.`;
    personTimes(seen);
    $('personAll').hidden = false;
    $('personTop').hidden = true;
  };
  const personTimes = r => {
    $('personPbs').innerHTML = `<table><tr><th>Parkrun</th><th>Best</th></tr>${
      [...COURSES, ...PLACES]
        .map(c => [c, best(r.races, c.id)])
        .filter(x => x[1])
        .map(([c, x]) => `<tr><td>${courseTap(c.id)}</td><td class="t">${mmss(x.t)}</td></tr>`)
        .join('') || '<tr><td colspan="2">No races yet</td></tr>'
    }</table>`;
  };
  /* how somebody is doing in each topic. A full bar means every question was right first time. Topics with the most answers come first. seen: topic to [right, answered] */
  const topicsShow = (r, seen) => {
    const fair = v =>
        Array.isArray(v) && Number.isInteger(v[0]) && Number.isInteger(v[1]) && v[1] > 0 && v[0] >= 0 && v[0] <= v[1],
      sets = Object.keys(SETS)
        .map(k => {
          const list = KEYS[k]
            .filter(t => fair(seen[t]))
            .map(t => [TOPIC[t].name, seen[t][0], seen[t][1]])
            .sort((a, b) => b[2] - a[2]);
          return { k, list, ok: list.reduce((a, x) => a + x[1], 0), n: list.reduce((a, x) => a + x[2], 0) };
        })
        .filter(x => x.n)
        .sort((a, b) => b.n - a.n);
    return sets.length
      ? `<p class="small" style="margin:4px 0 6px">Each bar shows how many were right first time. A full bar means all of them.</p><p style="margin:0 0 12px">Working on now: <b>${SETS[setOf(r)].name}</b></p>${sets.map((x, i) => `<details class="topicSet"${i ? '' : ' open'}><summary><b>${SETS[x.k].name}</b> <span><b>${share100(x.ok, x.n)}</b> of ${x.n}</span></summary>${x.list.map(([name, ok, n]) => `<div class="bar"><div><span>${name}</span><span><b>${share100(ok, n)}</b> (${ok} of ${n})</span></div><span class="meter"><i style="width:${(ok / n) * 100}%"></i></span></div>`).join('')}</details>`).join('')}`
      : '<p style="margin-top:4px">No questions answered yet.</p>';
  };
  const personShow = (r, parkruns, quiz = answersOf(r), topics = r.st || {}) => {
    $('personTopics').innerHTML = topicsShow(r, topics);
    $('personChal').innerHTML = chalMine(r);
    const b = best(r.races),
      rank =
        boardAll()
          .filter(x => !x.real && x.races.length)
          .map(x => [x.fid || x.id, best(x.races).t])
          .sort((a, c) => a[1] - c[1])
          .findIndex(x => x[0] === personId) + 1,
      blocks = sessions(r),
      cups = cupsWon(r).length,
      medals =
        won(r).length +
        [
          'camp',
          'two',
          'mile',
          'oly',
          'cross',
          'ultra',
          'horse',
          'tube',
          'steam',
          ...Object.keys(MASTER_CH).map(k => k + '2'),
        ].filter(k => r.train[k]).length +
        (shellsOf(r) === BEACH.shells.length ? 1 : 0);
    $('personFace').innerHTML = faceBit(r).replace('tiny', 'mid1');
    $('personH').textContent = r.name;
    $('personMsg').textContent =
      `${rank ? `Number ${rank} on the leaderboard. ` : ''}${STAGES.filter(x => blocks >= x[0]).pop()[1]}.`;
    $('personAll').hidden = $('personTop').hidden = false;
    $('personN').innerHTML = [
      [b ? mmss(b.t) : 'None yet', '5k personal best'],
      [medals, medals === 1 ? 'medal or badge' : 'medals and badges'],
      [cups, cups === 1 ? 'trophy' : 'trophies'],
      [Number.isInteger(parkruns) ? parkruns : r.races.length, 'parkruns'],
      [Math.floor(blocks + 1e-6), 'training blocks'],
      [r.streak ? r.streak.best : 0, 'day best streak'],
      [quiz[0] || 0, quiz[0] === 1 ? 'question answered' : 'questions answered'],
      [share100(quiz[1], quiz[0]), 'right first time'],
    ]
      .map(([a, l]) => `<div><span class="big">${a}</span>${l}</div>`)
      .join('');
    $('personCups').innerHTML = cabinetShow(r).replace(/<p>.*?<\/p>/g, '');
    $('personMedals').innerHTML = medalsShow(r, 'Not yet');
    personTimes(r);
    jog($('personCv'), r, b ? r.races[r.races.length - 1].c : 'peninsula');
  };
  $('courseOpen').onclick = () => visit('courseSec', $('course').value);
  const askPic = () => {
    const r = me(),
      show =
        r &&
        cloudOn &&
        picsKnown &&
        worth(r) &&
        !r.hide &&
        faceOf(r.id) &&
        !pics[r.id] &&
        !(S.picWait || {})[r.id] &&
        (S.picWant || {})[r.id] !== false &&
        !(S.picAsk || {})[r.id];
    if (!show) {
      if (!$('picAskMsg').textContent) $('picAsk').hidden = true;
      return;
    }
    $('picAsk').hidden = false;
    $('picAskRow').hidden = false;
    $('picAskMsg').textContent = '';
    $('picAskFace').innerHTML = facePic(r);
    $('picAskP').textContent =
      `Would you like to show ${r.name}’s photo on everybody’s leaderboard? Anyone who opens the website could see it. If you are under 18, ask a parent first.`;
  };
  const asked = id => {
    S.picAsk = { ...S.picAsk, [id]: 1 };
    local();
  };
  $('picYes').onclick = async () => {
    const id = S.active;
    $('picYes').disabled = true;
    $('picAskMsg').textContent = 'Saving…';
    const ok = await sharePic(id, true);
    $('picYes').disabled = false;
    if (ok) {
      asked(id);
      $('picAskRow').hidden = true;
    }
    $('picAskMsg').textContent = ok
      ? 'Done! You can change this at any time on your Profile page.'
      : 'That could not be saved just now. Check your connection and try again.';
    if (ok && view === 'board') board();
  };
  $('picNo').onclick = () => {
    asked(S.active);
    mark('picWant', S.active, false);
    $('picAsk').hidden = true;
  };
  const board = () => {
    const f = $('course').value,
      rs = boardAll(),
      top = rs
        .map(r => ({ r, b: best(r.races, f) }))
        .filter(x => x.b)
        .sort((a, b) => a.b.t - b.b.t);
    note();
    dayDraw();
    readDays();
    readBoardOnline();
    readQuiz();
    chalDraw();
    readChal().then(got => {
      if (got && view === 'board') chalDraw();
    });
    readPics().then(() => {
      if (view === 'board') askPic();
    });
    askPic();
    $('courseOpen').hidden = !f;
    if (f) $('courseOpen').textContent = `See every result at ${cname(f)}`;
    $('copyMine').hidden = !me();
    readyShare();
    $('friends').innerHTML = Object.values(S.friends)
      .map(
        f =>
          `${f.backup ? `<button data-k="${esc(f.id)}">Copy ${esc(f.name)}’s backup (${day(f.backup.at)})</button>` : ''}<button data-f="${esc(f.id)}">Remove ${esc(f.name)}${f.real ? '’s real times' : ''}</button>`,
      )
      .join('');
    $('best').innerHTML = top.length
      ? `<table><tr><th>Place</th><th>Runner</th><th>Time</th><th>${f ? 'When' : 'Parkrun'}</th></tr>${top.map((x, i) => `<tr class="${x.r.id === S.active ? 'me' : ''}"><td>${i + 1}</td><td>${faceFor(x.r) ? facePic(faceFor(x.r), 'tiny hop') : ''}${nameTap(x.r)}</td><td class="t">${mmss(x.b.t)}</td><td>${f ? when(x.r, x.b.at) : `${courseTap(x.b.c)}<small class="ranOn">${x.r.real ? when(x.r, x.b.at) : `${day(x.b.at)}, ${clockOf(x.b.at)}`}</small>`}</td></tr>`).join('')}</table>`
      : '<p>No times here yet. Finish a round and run the race to set one.</p>';
    /* everybody on this device who has a photo runs in a lane. The fastest time on the board is nearest the finish. */
    const lanes = top
      .map((x, i) => ({ ...x, place: i + 1 }))
      .map(x => ({ ...x, own: faceFor(x.r) }))
      .filter((x, i, all) => x.own && faceOf(x.own.id) && all.findIndex(y => y.own && y.own.id === x.own.id) === i)
      .slice(0, 5);
    $('faceRace').hidden = !lanes.length;
    $('faceRace').innerHTML = lanes
      .map(
        (x, i) =>
          `<div class="lane${x.own.id === S.active ? ' mine' : ''}" style="--to:${Math.round(34 + 58 * Math.max(0, Math.min(1, (top[0].b.t / x.b.t - 0.6) / 0.4)))}%;--wait:${i * 0.18}s"><span class="who1"><b>${x.place}</b> ${esc(x.r.name)}</span><span class="dash"><i></i><i></i><i></i>${facePic(x.own)}${x.place === 1 ? '<svg class="crown" viewBox="0 0 40 24" aria-hidden="true"><path d="M3 22L1 5l10 7 9-11 9 11 10-7-2 17z" fill="#ffd23d" stroke="#24102f" stroke-width="2"/></svg>' : ''}</span><span class="tm">${mmss(x.b.t)}</span></div>`,
      )
      .join('');
    const mb = me() && best(me().races),
      n = mb ? beaten(mb.t).length : 0,
      nx = nextRecord(mb ? mb.t : Infinity);
    $('recSum').innerHTML = !me()
      ? 'Add a runner to start chasing them.'
      : `${esc(me().name)} has beaten <b>${n} of ${RECORDS.length}</b>.${nx ? ` Next to chase: ${nx.name}’s ${nx.time}, for ${recName(nx)}.` : ' That is every one!'}`;
    for (const k of ['W', 'M'])
      $('rec' + k).innerHTML = `<table><tr><th>Age</th><th>Record</th><th>Held by</th><th>You</th></tr>${RECORDS.filter(
        x => x.sex === k,
      )
        .map(x => {
          const on = mb && mb.t < x.t;
          return `<tr class="${on ? 'me' : ''}"><td>${x.ages}</td><td class="t">${x.time}</td><td><b>${x.name}</b>, ${x.from}<br><small>Aged ${x.age}, ${x.date}, ${x.place}</small></td><td>${on ? '<b>Beaten</b>' : mb ? `${mmss(Math.floor(mb.t - x.t) + 1)} to find` : 'To beat'}</td></tr>`;
        })
        .join('')}</table>`;
    const all = rs
      .flatMap(r => r.races.map((x, i) => ({ r, x, pb: !r.races.slice(0, i).some(y => y.t <= x.t) })))
      .sort((a, b) => b.x.at - a.x.at)
      .slice(0, 15);
    $('latest').innerHTML = all.length
      ? `<table><tr><th>When</th><th>Runner</th><th>Parkrun</th><th>Time</th></tr>${all.map(({ r, x, pb }) => `<tr><td>${when(r, x.at)}</td><td>${faceFor(r) ? facePic(faceFor(r), 'tiny') : ''}${nameTap(r)}</td><td>${courseTap(x.c)}</td><td class="t">${mmss(x.t)}${pb ? '<small class="pbTag">PB</small>' : ''}</td></tr>`).join('')}</table>`
      : '<p>Results will appear here after the first race.</p>';
  };
  $('course').onchange = () => board();
  $('toRecs').onclick = () => {
    $('recs').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
    $('recs').focus({ preventScroll: true });
  };

  /* ---------- progress ---------- */
  const report = () => {
    const r = me(),
      b = best(r.races),
      tot = Object.values(r.st).reduce((a, s) => [a[0] + s[0], a[1] + s[1]], [0, 0]);
    $('repH').textContent = `${r.name}’s progress`;
    $('repN').innerHTML = [
      [b ? mmss(b.t) : 'None yet', '5k personal best'],
      [r.races.length, 'parkruns'],
      [tot[1], 'questions answered'],
      [tot[1] ? Math.round((tot[0] / tot[1]) * 100) + '%' : 'None yet', 'right first time'],
    ]
      .map(([a, l]) => `<div><span class="big">${a}</span>${l}</div>`)
      .join('');
    const set = setOf(r),
      ALL = BANK[set],
      laps = lapsOf(r)[set];
    $('topicSet').textContent = $('missSet').textContent = SETS[set].name;
    $('bars').innerHTML = KEYS[set]
      .map(k => {
        const [a, n] = r.st[k] || [0, 0];
        return `<div class="bar"><div><span>${TOPIC[k].name}</span><span>${n ? `${a} of ${n}` : 'Not tried yet'}</span></div><span class="meter"><i style="width:${n ? (a / n) * 100 : 0}%"></i></span></div>`;
      })
      .join('');
    $('pbs').innerHTML = `<table><tr><th>Parkrun</th><th>Best</th><th>Runs</th></tr>${COURSES.map(c => {
      const x = best(r.races, c.id);
      return `<tr><td>${courseTap(c.id)}</td><td class="t">${x ? mmss(x.t) : 'Not run'}</td><td>${r.races.filter(y => y.c === c.id).length}</td></tr>`;
    }).join('')}</table>`;
    const left = missedOf(r).length,
      learnt = laps
        ? ALL.length
        : ALL.filter(q => r.seen[q.id] && !r.missed[q.id] && !(r.cur && r.cur.q === q.id && !r.cur.done)).length;
    $('learnt').textContent =
      `${learnt} of ${ALL.length} questions learnt${left ? `, ${left} to recap` : ''}.${learnt === ALL.length ? ' You have learnt them all, so they now come round again.' : ''}`;
    $('tens').textContent = r.tens
      ? `${plural(r.tens, 'perfect round')}, and ${plural(topRounds(r), 'round')} of 9 or 10 out of 10.`
      : topRounds(r)
        ? `${plural(topRounds(r), 'round')} of 9 out of 10. Get all ten right first time to see the celebration!`
        : 'No perfect rounds yet. Get all ten right first time to see the celebration!';
    $('learntBar').style.width = (learnt / ALL.length) * 100 + '%';
    $('missed').innerHTML = learn(missedOf(r)) || '<p>Nothing to revisit yet.</p>';
    $('cheer').textContent = cheer(r);
    $('trophies').innerHTML = cabinetShow(r);
    $('cabinet').innerHTML =
      AWARDS.map((a, i) => {
        const x = wonBy(r, a);
        return `<div class="cup">${medalSvg(a, x)}<div><b>${a.name}</b><br><small>${x ? `Won with ${mmss(x.t)} on ${day(x.at)}` : `Break ${minutes(a.n)} to win the ${a.medal[0]} medal and ${winsOf(a)}`}</small></div>${x ? `<button data-a="${i}" aria-label="Watch the ${a.name}">Watch</button>` : ''}</div>`;
      }).join('') +
      `<div class="cup beachCup"><div><b>Wobbly beach run</b><br><small>${r.beachTop ? `Best run: ${beachM(r.beachTop)}` : 'See how far you can get along the beach without falling over. It is open to everybody in the shop'}</small><div class="shells">${beachRow(r)}</div></div></div>` +
      (STEAM_ON || r.train.steam
        ? `<div class="cup">${steamBadge(r.train.steam)}<div><b>${STEAM_PRIZE.name}</b><br><small>${r.train.steam ? `Won by racing a steam train ${STEAM.miles} miles through the Welsh hills.${r.steamBest ? ` Your best time is ${steamTime(r)}` : ''}` : `Get home first in Beat the Steam Train to win this and the ${STEAM_PRIZE.outfit} outfit. It unlocks when you have finished any other challenge`}</small></div>${r.train.steam ? '<button data-a="steam" aria-label="Watch the party at the station">Watch</button>' : ''}</div>`
        : '') +
      (TUBE_ON || r.train.tube
        ? `<div class="cup">${tubeBadge(r.train.tube)}<div><b>${TUBE_PRIZE.name}</b><br><small>${r.train.tube ? `Won by racing a train from Mansion House to Cannon Street.${r.tubeBest ? ` Your best time is ${tubeSecs(r.tubeBest)}` : ''}` : `Catch the train in Race the Tube to win this and the ${TUBE_PRIZE.outfit} outfit. It is open to everybody in the shop`}</small></div>${r.train.tube ? '<button data-a="tube" aria-label="Watch the party on the train">Watch</button>' : ''}</div>`
        : '') +
      (HORSE_ON || r.train.horse
        ? `<div class="cup">${horseBadge(r.train.horse)}<div><b>${HORSE_PRIZE.name}</b><br><small>${r.train.horse ? `Won by beating three horses over ${HORSE.miles} miles in Wales.${r.horseBest ? ` Your best time is ${horseTime(r)}` : ''}` : `Beat all three horses in Man v Horse to win this and the ${HORSE_PRIZE.outfit} outfit. It is open to everybody in the shop${r.horseTop ? `. ${horseSoFar(r)}` : ''}`}</small></div>${r.train.horse ? '<button data-a="horse" aria-label="Watch the Man v Horse feast">Watch</button>' : ''}</div>`
        : '') +
      `<div class="cup">${ultraBadge(!!r.train.ultra)}<div><b>${ULTRA_PRIZE.name}</b><br><small>${r.train.ultra ? `Won by running ${ULTRA.km} km from Tokyo to Mount Fuji with Jake Barraclough.${r.ultraBest ? ` Your best time is ${ultraTime(r)}` : ''}` : `Finish the ultra marathon to win this medal and the ${ULTRA_PRIZE.outfit} outfit. It unlocks after ${ULTRA.blocks} long run blocks`}</small></div>${r.train.ultra ? '<button data-a="ultra" aria-label="Watch the ultra marathon party">Watch</button>' : ''}</div>` +
      `<div class="cup">${crossBadge(crossPlace(r))}<div><b>${CROSS_PRIZE.name}</b><br><small>${r.train.cross ? `${OLY_MEDALS[r.crossTop].name}, won at the European Cross Country Championships in Belgrade` : `Finish in the top three at the European Cross Country Championships to win a medal and the ${CROSS_PRIZE.outfit.toLowerCase()}. It unlocks after ${CROSS.blocks} blocks of each kind of training${r.crossTop ? `. Your best so far is ${olyNth(r.crossTop)}` : ''}`}</small></div>${r.train.cross ? '<button data-a="cross" aria-label="Watch the cross country medal ceremony">Watch</button>' : ''}</div>` +
      `<div class="cup">${badgePic(!!r.train.camp)}<div><b>${CAMP_PRIZE.name}</b><br><small>${r.train.camp ? 'Won by finishing the altitude camp in Kenya with the marathon stars' : `Finish the altitude camp in Kenya to win this badge and the ${CAMP_PRIZE.outfit} outfit. The camp unlocks when you break ${GOAL / 60} minutes`}</small></div>${r.train.camp ? '<button data-a="camp" aria-label="Watch the altitude camp party">Watch</button>' : ''}</div>` +
      `<div class="cup">${twoBadge(!!r.train.two)}<div><b>${TWO_PRIZE.name}</b><br><small>${r.train.two ? `Won by pacing Eliud Kipchoge under two hours at Monza. Your best team time is ${twoTime(r)}` : `Break two hours as a pacer at Monza to win this trophy and the ${TWO_PRIZE.outfit} outfit. It unlocks when you break ${GOAL / 60} minutes`}</small></div>${r.train.two ? '<button data-a="two" aria-label="Watch the two-hour marathon ceremony">Watch</button>' : ''}</div>` +
      `<div class="cup">${mileBadge(!!r.train.mile)}<div><b>${MILE_PRIZE.name}</b><br><small>${r.train.mile ? `Won by racing the 1500m stars in Oregon. Your best is ${r.mileTop || 0} of ${MILE.points} points` : `Finish the world-class 1500m in Oregon to win this badge and the ${MILE_PRIZE.outfit} outfit. It is for elite runners, who have finished all ${TRAIN_MAX} blocks of each kind of training`}</small></div>${r.train.mile ? '<button data-a="mile" aria-label="Watch the 1500m party">Watch</button>' : ''}</div>` +
      `<div class="cup">${olyBadge(olyPlace(r))}<div><b>${OLY_PRIZE.name}</b><br><small>${r.train.oly ? `${OLY_MEDALS[r.olyTop].name}, won in the Olympic 1500m final in London` : `Finish in the top three of the Olympic 1500m final to win a medal and the ${OLY_PRIZE.outfit} outfit. It unlocks when you finish the world-class 1500m in Oregon${r.olyTop ? `. Your best so far is ${olyNth(r.olyTop)}` : ''}`}</small></div>${r.train.oly ? '<button data-a="oly" aria-label="Watch the Olympic medal ceremony">Watch</button>' : ''}</div>` +
      masterCups(r);
    repTabs.draw();
    ['learn', 'races', 'fitness', 'training', 'awards'].forEach(k => {
      $('rep-' + k).hidden = k !== repTabs.open;
    });
    if (repTabs.open === 'races') {
      chart(r);
      estimates(r);
    }
    if (repTabs.open === 'fitness') fitnessTab(r);
    if (repTabs.open === 'training') trainingTab(r);
  };
  const chart = r => {
    const el = $('chart'),
      R = r.races;
    $('read').textContent = R.length > 1 ? 'Move over the chart to see each race.' : '';
    if (!R.length) {
      el.innerHTML = '<p style="margin-top:10px">Your times will be plotted here after the first race.</p>';
      return;
    }
    const goal = (nextAward(r) || AWARDS[AWARDS.length - 1]).t,
      W = Math.max(260, el.clientWidth),
      H = 230,
      l = 46,
      rt = 14,
      t = 14,
      b = 30,
      hi = Math.ceil(Math.max(...R.map(x => x.t), goal) / 120) * 120,
      lo = Math.min(goal - 60, Math.floor(Math.min(...R.map(x => x.t)) / 120) * 120),
      y = v => t + ((hi - v) / (hi - lo)) * (H - t - b),
      x = i => (R.length < 2 ? (l + W - rt) / 2 : l + 8 + (i / (R.length - 1)) * (W - rt - l - 16));
    let s = '';
    const step = hi - lo > 480 ? 240 : 120;
    for (let v = hi; v > lo; v -= step)
      if (Math.abs(y(v) - y(goal)) > 16)
        s += `<path d="M${l} ${y(v)}H${W - rt}" stroke="#e6dbe2"/><text x="${l - 6}" y="${y(v) + 5}" text-anchor="end" fill="#5f4d69">${v / 60}:00</text>`;
    s += `<path d="M${l} ${y(goal)}H${W - rt}" stroke="#5f4d69" stroke-dasharray="5 5"/><text x="${l - 6}" y="${y(goal) + 5}" text-anchor="end" fill="#24102f" font-weight="700">${mmss(goal)}</text><text x="${l + 4}" y="${y(goal) + 17}" fill="#24102f">${nextAward(r) ? 'next award' : 'award time'}</text>`;
    s +=
      `<path d="${R.map((q, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(q.t)).join('')}" fill="none" stroke="#c4381d" stroke-width="2"/>` +
      (R.length < 40
        ? R.map(
            (q, i) => `<circle cx="${x(i)}" cy="${y(q.t)}" r="4.5" fill="#c4381d" stroke="#fff" stroke-width="2"/>`,
          ).join('')
        : '');
    s += `<text x="${x(0)}" y="${H - 8}" fill="#5f4d69" text-anchor="${R.length < 2 ? 'middle' : 'start'}">Race 1</text>${R.length > 1 ? `<text x="${W - rt}" y="${H - 8}" fill="#5f4d69" text-anchor="end">Race ${R.length}</text>` : ''}<circle id="dot" r="7" fill="none" stroke="#24102f" stroke-width="2.5" visibility="hidden"/>`;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Finish time in each race, from ${mmss(R[0].t)} to ${mmss(R[R.length - 1].t)}">${s}</svg>`;
    el.firstChild.onpointermove = e => {
      const q = e.currentTarget.getBoundingClientRect(),
        px = ((e.clientX - q.left) / q.width) * W;
      let i = R.reduce((m, _, k) => (Math.abs(x(k) - px) < Math.abs(x(m) - px) ? k : m), 0);
      $('dot').setAttribute('cx', x(i));
      $('dot').setAttribute('cy', y(R[i].t));
      $('dot').setAttribute('visibility', 'visible');
      $('read').textContent = `Race ${i + 1}: ${mmss(R[i].t)} at ${cname(R[i].c)}, ${day(R[i].at)}`;
    };
  };
  $('previews').onclick = $('cabinet').onclick = e => {
    const b = e.target.closest('button');
    if (b)
      (b.dataset.a || '').startsWith('m:')
        ? finale(masterPrize(b.dataset.a.slice(2)))
        : b.dataset.a === 'camp'
          ? party()
          : b.dataset.a === 'mile'
            ? mileParty()
            : b.dataset.a === 'oly'
              ? olyParty()
              : b.dataset.a === 'cross'
                ? crossParty()
                : b.dataset.a === 'ultra'
                  ? ultraParty()
                  : b.dataset.a === 'horse'
                    ? horseParty()
                    : b.dataset.a === 'tube'
                      ? tubeParty()
                      : b.dataset.a === 'steam'
                        ? steamParty()
                        : b.dataset.a === 'two'
                          ? twoParty()
                          : b.dataset.a === 'ten'
                            ? perfectTen(true)
                            : finale(AWARDS[b.dataset.a]);
  };

  /* ---------- runner profile ---------- */
  const band = (list, v) => list.filter(b => v >= b[0]).pop()[1];
  /* a half-circle dial with a tick at the start of each band */
  const dial = (v, lo, hi, list, text, label) => {
    const at = (x, q) => {
      const a = Math.PI * (1 - Math.min(1, Math.max(0, (x - lo) / (hi - lo))));
      return `${(110 + q * Math.cos(a)).toFixed(1)} ${(108 - q * Math.sin(a)).toFixed(1)}`;
    };
    return `<svg class="dial" viewBox="0 0 220 122" role="img" aria-label="${label}: ${text}, ${band(list, v)}"><path d="M${at(lo, 88)}A88 88 0 0 1 ${at(hi, 88)}" stroke="#e6d8e0"/><path d="M${at(lo, 88)}A88 88 0 0 1 ${at(v, 88)}" stroke="#c4381d"/>${list
      .slice(1)
      .map(b => `<path d="M${at(b[0], 79)}L${at(b[0], 97)}" style="stroke:#fff;stroke-width:3"/>`)
      .join(
        '',
      )}<text x="110" y="92" text-anchor="middle">${text}</text><text x="110" y="114" text-anchor="middle" class="b">${band(list, v)}</text></svg>`;
  };
  const hms = s => {
    s = Math.round(s);
    const h = Math.floor(s / 3600);
    return h
      ? `${h}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
      : mmss(s);
  };
  /* how training has changed the runner, for the progress page */
  const trainingTab = r => {
    const n = sessions(r),
      t = r.train;
    const top = TRAINING.filter(x => t[x.id] < topOf(t)).sort((a, c) => nextSaves(r, c.id) - nextSaves(r, a.id))[0],
      thin = ['lt', 'vo2'].filter(k => spare(t, k) > 0);
    $('proSys').innerHTML =
      stageLine(r) +
      TRAINING.map(x => {
        const wait = roadWait(t, x.id);
        return `<div class="bar"><div><span>${x.sys}</span><span>${blk(t[x.id])} of ${MASTER.max} blocks${thin.includes(x.id) ? ', held back' : ''}</span></div>${roadBar(t[x.id])}${wait ? `<small class="wait">${LOCK}${wait}</small>` : ''}</div>`;
      }).join('') +
      (Object.keys(BUILD.of).some(k => doneOf(r)[k])
        ? `<h3 style="margin:16px 0 6px">Built by challenges</h3><table><tr><th>Challenge</th><th>Off your 5k</th></tr>${CHALLENGES.filter(
            c => doneOf(r)[c.id],
          )
            .map(c => {
              const have = doneOf(r)[c.id];
              return `<tr><td>${c.name}<br><small>${have < 1 ? `${shellsOf(r)} of ${BEACH.shells.length} shells. ` : ''}Builds ${buildsList(c.id)}</small></td><td class="t">${secsWord(chHas(r, c.id))}</td></tr>${t[c.id + '2'] ? `<tr><td>${MASTER_STAR}Master level: ${MASTER_CH[c.id].title}</td><td class="t">${secsWord(chHas(r, c.id + '2'))}</td></tr>` : ''}`;
            })
            .join('')}</table>`
        : '') +
      `<p style="margin-top:14px"><b>Coach’s advice:</b> ${!top ? (!t.camp && campOpen(r) ? 'Every system is fully trained. Your next step is the altitude camp in Kenya!' : !t.two && campOpen(r) ? 'Every system is fully trained. Your next step is the two-hour marathon at Monza!' : !t.cross ? 'Every system is fully trained. Your next step is the European cross country!' : !t.ultra ? 'Every system is fully trained. Your next step is the ultra marathon!' : !t.steam && STEAM_ON ? 'Every system is fully trained. Your next step is Beat the Steam Train!' : !t.tube && TUBE_ON ? 'Every system is fully trained. Your next step is Race the Tube!' : !t.horse && HORSE_ON ? 'Every system is fully trained. Your next step is Man v Horse!' : !t.mile ? 'Every system is fully trained. Your next step is the world-class 1500m in Oregon!' : !t.oly ? 'Every system is fully trained. Your next step is the Olympic 1500m final in London!' : (x => (x ? `Every system is fully trained. Your next step is the master level: ${x.c.name}!` : 'You have mastered everything in the game. Now go and race!'))(promoMaster(r).find(x => ['paid', 'ready', 'short'].includes(x.state)))) : `${thin.length ? 'Some hard training is held back because the base underneath is too small. ' : ''}${(n => (n >= 1 ? `${top.name} would help most next, saving about ${secsWord(n)}.` : `${top.name} are nearly finished. You only need ${blk(topOf(t) - t[top.id])} of a block to reach ${topOf(t)}.`))(Math.round(nextSaves(r, top.id)))}`}</p>`;
    const steps = [
        ['Build the base', 'Long and easy runs come first', t.long >= 4],
        ['Raise the threshold', 'Hold a faster pace for longer', t.long >= 4 && t.lt >= 4],
        ['Sharpen VO2 max', 'Add hard intervals on top', Math.min(t.long, t.lt, t.vo2) >= 4],
        ['Develop all three', '9 blocks of each', Math.min(t.long, t.lt, t.vo2) >= 9],
        ['Reach your peak', `${TRAIN_MAX} blocks of each`, Math.min(t.long, t.lt, t.vo2) >= TRAIN_MAX],
        ['Join the elite', `${ELITE.max} blocks of each`, Math.min(t.long, t.lt, t.vo2) >= ELITE.max],
        [
          'Become a master',
          `${MASTER.max} blocks of each, in master sessions`,
          Math.min(t.long, t.lt, t.vo2) >= MASTER.max,
        ],
      ],
      now = steps.findIndex(s => !s[2]);
    $('proSteps').innerHTML = steps
      .map(
        (s, i) =>
          `<li${i === now ? ' class="now"' : ''}><b>${s[0]}</b> <span>${s[2] ? 'Done' : i === now ? 'You are here' : 'To come'}</span><br><small>${s[1]}</small></li>`,
      )
      .join('');
    const log = r.log || [],
      rounds = [...new Set(log.map(x => x[1]))].slice(-6).reverse();
    $('proLog').innerHTML =
      `<p>${n ? `${blk(n)} ${blk(n) === 1 ? 'block' : 'blocks'}, or about ${Math.round(n * BLOCK_WEEKS)} weeks of training.` : 'No training yet. Buy your first block in the shop.'}</p>${
        rounds.length
          ? `<table><tr><th>After round</th><th>Training added</th></tr>${rounds
              .map(
                q =>
                  `<tr><td>${q}</td><td>${TRAINING.map(x => [x, log.filter(l => l[1] === q && l[0] === x.id)])
                    .filter(a => a[1].length)
                    .map(a => {
                      const got = a[1].filter(l => l[2] != null).map(l => l[2] + '%');
                      return `${a[0].sys}${a[1].length > 1 ? ' x ' + a[1].length : ''}${got.length ? ` (score ${got.join(', ')})` : ''}`;
                    })
                    .join(', ')}</td></tr>`,
              )
              .join('')}</table>`
          : ''
      }`;
  };
  /* the runner's fitness now, and how the VO2 max has changed */
  const fitnessTab = r => {
    const p = profileOf(r);
    $('proVo2').innerHTML = dial(p.vo2, 32, 76, VO2_BANDS, p.vo2.toFixed(1), 'VO2 max');
    $('proEnd').innerHTML = dial(p.endurance, 3400, 10400, END_BANDS, String(p.endurance), 'Endurance score');
    $('proLt').innerHTML =
      `<div class="big">${perKm(p.lt)} per km</div><p>${perKm(p.lt / 1.609344)} per mile. It uses about ${Math.round(p.share * 100)}% of ${esc(r.name)}’s VO2 max.</p>`;
    $('proZones').innerHTML =
      `<table><tr><th>Zone</th><th>Pace per km</th></tr>${ZONES.map((z, i) => `<tr><td><i class="z z${i + 1}">${i + 1}</i><b>${z.name}</b><br><small>${z.use}</small></td><td class="t">${!z.from ? `Slower than ${perKm(p.lt * z.to)}` : z.to > 2 ? `Faster than ${perKm(p.lt * z.from)}` : `${perKm(p.lt * z.to)} to ${perKm(p.lt * z.from)}`}</td></tr>`).join('')}</table>`;
    const V = r.races.filter(x => x.vo2),
      el = $('proTrend');
    if (V.length < 2) {
      el.innerHTML = '<p>Your VO2 max will be plotted here once you have run two more races.</p>'.replace(
        'two more races',
        V.length ? 'one more race' : 'two more races',
      );
      return;
    }
    const W = Math.max(250, el.clientWidth),
      H = 190,
      lo = Math.floor(Math.min(...V.map(x => x.vo2)) / 5) * 5,
      hi = Math.ceil((Math.max(...V.map(x => x.vo2)) + 0.1) / 5) * 5,
      x = i => 36 + (i / (V.length - 1)) * (W - 56),
      y = v => 14 + ((hi - v) / (hi - lo)) * (H - 44);
    let s = '';
    for (let v = lo; v <= hi; v += 5)
      s += `<path d="M30 ${y(v)}H${W - 8}" stroke="#e6dbe2"/><text x="24" y="${y(v) + 5}" text-anchor="end" fill="#5f4d69">${v}</text>`;
    s +=
      `<path d="${V.map((q, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(q.vo2)).join('')}" fill="none" stroke="#c4381d" stroke-width="2"/>` +
      V.map(
        (q, i) =>
          `<circle cx="${x(i)}" cy="${y(q.vo2)}" r="${V.length < 40 ? 4.5 : 2}" fill="#c4381d" stroke="#fff" stroke-width="${V.length < 40 ? 2 : 0}"><title>${q.vo2.toFixed(1)} at ${cname(q.c)}</title></circle>`,
      ).join('');
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="VO2 max at each race, from ${V[0].vo2} to ${V[V.length - 1].vo2}">${s}<text x="36" y="${H - 6}" fill="#5f4d69">Older races</text><text x="${W - 8}" y="${H - 6}" text-anchor="end" fill="#5f4d69">Latest</text></svg>`;
  };
  /* what the runner could run at each distance, beside the real results */
  const estimates = r => {
    const p = profileOf(r),
      b = best(r.races);
    $('proRaces').innerHTML =
      `<table><tr><th>Distance</th><th>Time</th><th>Per km</th></tr>${p.races.map(([a, d, s]) => `<tr${d === 5000 ? ' class="me"' : ''}><td>${a}</td><td class="t">${hms(s)}</td><td class="t">${mmss(Math.round((s / d) * 1000))}</td></tr>`).join('')}</table><p class="small" style="margin-top:10px">${b ? `Personal best so far: ${mmss(b.t)} for 5k. ` : ''}These are for a flat course on a calm day, in your current shoes and kit.</p>`;
  };
  const profile = () => {
    const r = me(),
      p = profileOf(r),
      five = p.races[2][2];
    $('proH').textContent = `${r.name}’s runner profile`;
    faceCard();
    jog($('proCv'), r, course(r).id, 2, won(r).pop());
    $('proN').innerHTML = [
      [p.vo2.toFixed(1), 'VO2 max'],
      [perKm(p.lt), 'threshold pace per km'],
      [p.endurance, 'endurance score'],
      [mmss(Math.round(five)), 'flat 5k estimate'],
    ]
      .map(([a, l]) => `<div><span class="big">${a}</span>${l}</div>`)
      .join('');
    {
      const now = streakNow(r),
        done = r.streak && r.streak.last >= today(),
        top = bestStreak(r),
        next = nextGift(r),
        more = next && next.day - now,
        skin = look(r).skin || '#e8b48c';
      $('proStreak').innerHTML =
        `<h2>Training streak</h2><div class="top2"><div class="count"><svg viewBox="0 0 58 74" aria-hidden="true"><path d="M29 72C6 72 4 48 17 32c1 6 4 8 7 8C21 24 28 10 40 3c-2 14 15 24 14 44-1 15-11 25-25 25z" fill="${now ? '#ff5a1f' : '#cfc4d4'}"/><path d="M29 72c-13 0-15-14-6-24 1 4 3 5 5 5 0-9 4-15 9-19 0 9 8 14 7 24-1 8-7 14-15 14z" fill="${now ? '#ffd23d' : '#f2e9ef'}"/></svg><b id="streakN">${now}</b><span>${now === 1 ? 'day' : 'days'} in a row<br><small>Longest: ${plural(top, 'day')}</small></span></div>
      <ol class="week" aria-label="The last seven days">${weekOf(r)
        .map(
          ([d, on], i) =>
            `<li class="${on ? 'on' : ''}${i === 6 ? ' now' : ''}"><i>${on ? '✓' : ''}</i><span aria-hidden="true">${i === 6 ? 'Today' : d}</span><span class="sr">${i === 6 ? 'Today' : plural(6 - i, 'day') + ' ago'}: ${on ? 'played' : 'not played'}</span></li>`,
        )
        .join('')}</ol></div>
      <p style="margin-top:12px">${done ? 'You have played today. Come back tomorrow to keep your streak going.' : now ? `Play today to make it ${now + 1} days!` : 'Start a round, a training session or a race today to begin a streak.'}</p>
      ${next ? `<div class="next">${streakPic(next, skin)}<p><b>Next reward: ${next.name}</b><br>${plural(more, 'more day')} in a row to win it.</p></div>` : '<p style="margin-top:12px"><b>You have won every streak reward!</b></p>'}<button id="proGifts" style="margin-top:14px">See all streak rewards</button>`;
      $('proFit').onclick = () => {
        repTabs.open = 'fitness';
        go('report');
      };
      $('proGifts').onclick = () => {
        shopTabs.open = 'prizes';
        go('shop');
        $('shopCard').scrollIntoView();
      };
    }
  };
  /* ---------- settings ----------
   S.show holds the switches for this device: practice and previews. Both start off. */
  const settings = () => {
    const r = me(),
      on = S.show || {};
    note();
    showSave(r);
    muteLabel();
    $('setPractice').checked = !!on.practice;
    $('setPreviews').checked = !!on.previews;
    $('setPracBox').hidden = !on.practice;
    $('setPrevBox').hidden = !on.previews;
    $('previews').innerHTML = [
      ['ten', 'Perfect round'],
      ...AWARDS.map((a, i) => [i, `Sub ${shortTime(a.n)} award`]),
      ['camp', 'Kenya party'],
      ['two', 'Two-hour marathon ceremony'],
      ['mile', '1500m party'],
      ['oly', 'Olympic medal ceremony'],
      ['cross', 'Cross country medal ceremony'],
      ['ultra', 'Ultra marathon party'],
      ['horse', 'Man v Horse feast'],
      ['tube', 'Party on the train'],
      ['steam', 'Party at the station'],
    ]
      .map(([k, n]) => `<button data-a="${k}">${n}</button>`)
      .join('');
    $('setShow').checked = !r.hide;
    $('setShowN').textContent = `Show ${r.name} on the leaderboard`;
    $('resetOne').textContent = `Reset ${r.name}`;
    $('sure').hidden = true;
  };
  [
    ['setPractice', 'practice', 'setPracBox'],
    ['setPreviews', 'previews', 'setPrevBox'],
  ].forEach(([id, k, box]) => {
    $(id).onchange = () => {
      S.show = { ...S.show, [k]: $(id).checked };
      $(box).hidden = !$(id).checked;
      local();
    };
  });
  $('setShow').onchange = () => {
    const r = me();
    r.hide = !$('setShow').checked;
    save(r);
  };
  let wipe = [],
    keepName = null;
  const ask = (ids, text, name = null) => {
    wipe = ids;
    keepName = name;
    $('sureP').textContent = text;
    $('sure').hidden = false;
    $('no').focus();
  };
  $('resetOne').onclick = () => ask([S.active], `Clear everything for ${me().name}? This cannot be undone.`, me().name);
  $('resetAll').onclick = () =>
    ask(
      [
        ...Object.keys(S.runners),
        ...Object.values(S.friends)
          .filter(f => !f.real)
          .map(f => f.id),
      ],
      'Clear every runner and every friend’s results? Real parkrun results stay. This cannot be undone.',
    );
  $('no').onclick = () => {
    $('sure').hidden = true;
  };
  /* a reset runner starts again with a new id, so old copies on other devices cannot bring the results back */
  $('yes').onclick = () => {
    const one = keepName,
      was = one && S.runners[wipe[0]],
      body = was && was.body;
    const photo = one && faceOf(wipe[0]);
    wipe.forEach(id => {
      setFace(id, null);
      delete S.runners[id];
      delete S.friends[id];
      S.gone[id] = 1;
      dirty.add(id);
    });
    S.active = null;
    if (one) {
      const r = newRunner(one);
      if (body) r.body = body;
      if (was.set) r.set = was.set;
      S.runners[r.id] = r;
      S.active = r.id;
      if (photo) {
        setFace(r.id, photo);
        r.photoPts = 1;
      }
      save(r);
    } else S.active = Object.keys(S.runners)[0] || null;
    local();
    queue();
    go('home');
  };

  let rz = 0;
  addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      if (view === 'report') report();
      if (view === 'profile') profile();
    }, 150);
  });
  if (!me()) S.active = Object.keys(S.runners)[0] || null;
  {
    let kept = null;
    try {
      kept = localStorage.getItem(RULES_KEY);
    } catch {}
    setRules(kept || 'null');
    dayTabs.open = RULES.board.open;
  }
  opened();
  muteLabel();
  go('home');
  /* the voices come last, when the page is up and the phone has caught its breath */
  const voicesLater = () => setTimeout(() => S.mute || fetchVoices(), 1000);
  if (document.readyState === 'complete') voicesLater();
  else addEventListener('load', voicesLater, { once: true });
  readRules();
  if (cloudOn) {
    setTimeout(settle, 10000);
    arrive().then(pull).then(readPics).then(findCopies);
  } else {
    settle();
    arrive();
  }
  /* used by the tests */
  /* used by the tests: plays some bars into a silent recording and hands back the samples */
  const recordBars = async (kind, bars, rep = 0) => {
    const live = ac,
      step = 60 / TRACK.need[rep],
      len = kind === 'pop' ? LONG.beat : step * 8,
      rate = 22050;
    hiss = null;
    ac = new OfflineAudioContext(1, Math.ceil((bars * len + 0.5) * rate), rate);
    let job;
    try {
      const out = bandOut(...(kind === 'pop' ? [4200, 0.6] : kind === 'dance' ? [9000, 0.5] : [3000, 0.55])),
        play = kind === 'pop' ? popBar : (kind === 'dance' ? danceBar : floatBar)(step, rep);
      for (let n = 0; n < bars; n++) play(out, n, n * len);
      job = ac.startRendering();
    } finally {
      ac = live;
      hiss = null;
    }
    return { len, rate, data: (await job).getChannelData(0) };
  };
  window.WR = {
    trackPlan,
    openMaster,
    masterEnd,
    chalOf,
    tidySave,
    makeSteam,
    openSteam,
    steamParty,
    makeTube,
    openTube,
    tubeParty,
    makeHorse,
    openHorse,
    horseParty,
    makeUltra,
    openUltra,
    ultraParty,
    makeBeach,
    openBeach,
    makeCross,
    openCross,
    crossParty,
    makeOly,
    openOly,
    olyParty,
    playDay,
    today,
    weekOf,
    party,
    twoParty,
    makeTwo,
    openTwo,
    mileParty,
    makeMile,
    openMile,
    makeCamp,
    openCamp,
    songBar,
    songLen,
    bandOut,
    recordBars,
    makeThresh,
    jam: () => jam,
    tape,
    makeTape,
    countClip,
    voices,
    songs: SONG_FILES,
    fetchVoices,
    jakeCalls,
    boostFor,
    makeLong,
    longKm,
    nextRoute,
    makeSession,
    repTime,
    openTrack,
    session: () => session,
    makeEffort,
    raceEnergy,
    running: () => running,
    sound: () => [ac, player],
    finale,
    won,
    look,
    runRace,
    profileOf,
    fitness,
    trained,
    nextSaves,
    Q,
    BANK,
    useSet,
    setOf,
    predict,
    sky,
    weatherCost,
    newRunner,
    course,
    S: () => S,
    answer,
    go,
    makeCode,
    readCode,
    addCodes,
    packSave,
    readSave,
  };
}

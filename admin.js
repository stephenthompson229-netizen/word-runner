/* The control room: the owner's page for changing the game while it is live. The password is checked in the database (supabase/12_admin.sql), so nothing here is secret.
   What it saves is read by "the owner's settings" in game.js. */
{
  const $ = id => document.getElementById(id),
    KEEP = 'word-runner-owner';
  const CH = [
    ['steam', 'Beat the Steam Train', STEAM],
    ['tube', 'Race the Tube', TUBE],
    ['horse', 'Man v Horse', HORSE],
    ['ultra', 'Ultra marathon with Ran to Japan', ULTRA],
    ['cross', 'European Cross Country Championships', CROSS],
    ['beach', 'Wobbly beach run', BEACH],
    ['camp', 'Altitude camp in Kenya', CAMP],
    ['two', 'Two-hour marathon at Monza', TWO],
    ['mile', 'World-class 1500m in Oregon', MILE],
    ['oly', 'Olympic 1500m final', OLY],
  ];
  const PARTS = [
    ['fast', 'Fastest runners'],
    ['latest', 'Latest results'],
    ['chal', 'Challenges'],
    ['quiz', 'Questions answered'],
    ['recs', 'Age group world records'],
  ];
  let token = '',
    code = '',
    ver = 0,
    D = null,
    was = '',
    people = [],
    day = '',
    busy = false;
  try {
    token = localStorage.getItem(KEEP) || '';
  } catch {}
  const keepToken = t => {
    token = t;
    try {
      t ? localStorage.setItem(KEEP, t) : localStorage.removeItem(KEEP);
    } catch {}
  };
  const rpc = async (name, args) => {
    const stop = new AbortController(),
      t = setTimeout(() => stop.abort(), 15000);
    try {
      const a = await fetch(`${CLOUD.url}/rest/v1/rpc/${name}`, {
        method: 'POST',
        headers: { apikey: CLOUD.key, 'content-type': 'application/json' },
        body: JSON.stringify(args),
        signal: stop.signal,
      });
      if (!a.ok) throw new Error('cloud ' + a.status);
      return await a.json();
    } finally {
      clearTimeout(t);
    }
  };
  const el = (tag, props = {}, ...kids) => {
    const e = Object.assign(document.createElement(tag), props);
    e.append(...kids);
    return e;
  };
  const fill = (sel, list, v) => {
    if (!list.some(x => String(x[0]) === String(v))) list = [...list, [v, String(v)]];
    sel.replaceChildren(...list.map(([k, t]) => el('option', { value: k, textContent: t })));
    sel.value = String(v);
  };
  /* dates are the calendar day on this phone, like in the game */
  const iso = n => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const say = (d, long) =>
    new Date(d + 'T12:00').toLocaleDateString(
      'en-GB',
      long ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' },
    );
  const blank = () => ({ name: '', all: 0, off: {}, star: '' }),
    obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
  /* fills in whatever a saved copy does not have, and keeps anything this page does not know about */
  const full = a => {
    a = { ...obj(a) };
    const days = {};
    for (const [d, p] of Object.entries(obj(a.days))) days[d] = { ...blank(), ...obj(p), off: { ...obj(obj(p).off) } };
    return {
      ...a,
      v: 1,
      days,
      every: { ...blank(), ...obj(a.every), off: { ...obj(obj(a.every).off) } },
      ask: {
        photo: true,
        photoEach: 2,
        photoPts: 50,
        change: true,
        changeAfter: 5,
        streak: true,
        promo: true,
        ...obj(a.ask),
      },
      note: { on: false, head: '', text: '', until: '', ...obj(a.note) },
      board: { race: true, raceHome: true, open: '0', off: [], ...obj(a.board) },
      abuse: { on: false, size: 5, two: false, from: 0, to: 0, early: false, ...obj(a.abuse) },
      hide: Array.isArray(a.hide) ? a.hide : [],
    };
  };
  const dirty = () => D && JSON.stringify(D) !== was;
  const show = id => ['wait', 'door', 'room'].forEach(x => ($(x).hidden = x !== id));

  /* ---------- the door ---------- */
  const door = msg => {
    D = null;
    show('door');
    $('out').hidden = $('bar').hidden = true;
    const fresh = !!code;
    $('doorH').textContent = fresh ? 'Choose your password' : 'Sign in';
    $('doorP').textContent = fresh
      ? 'Use at least 10 characters. Three or four words together work well. Nobody else can see it, and this set-up link stops working as soon as you have chosen.'
      : 'Only the owner of the game can come in here.';
    $('againBox').hidden = !fresh;
    $('pass').autocomplete = fresh ? 'new-password' : 'current-password';
    $('doorGo').textContent = fresh ? 'Save my password' : 'Sign in';
    $('doorMsg').textContent = msg || '';
  };
  $('peek').onchange = () => ($('pass').type = $('again').type = $('peek').checked ? 'text' : 'password');
  $('doorForm').onsubmit = async e => {
    e.preventDefault();
    if (busy) return;
    const p = $('pass').value,
      no = t => {
        $('doorMsg').textContent = t;
      };
    if (code && p.length < 10) return no('Please use at least 10 characters.');
    if (new TextEncoder().encode(p).length > 72) return no('That is a little too long.');
    if (code && p !== $('again').value) return no('The two passwords are different. Try typing them again.');
    busy = true;
    $('doorGo').disabled = true;
    no('');
    try {
      const got = await (code
        ? rpc('wr_admin_setup', { p_code: code, p_pass: p })
        : rpc('wr_admin_open', { p_pass: p }));
      if (got.token) {
        code = '';
        $('pass').value = $('again').value = '';
        keepToken(got.token);
        await load();
      } else
        no(
          {
            wrong: 'That password is not right.',
            wait: 'Too many tries. Please wait 15 minutes.',
            code: 'This set-up link has been used or is too old. If you have already chosen a password, open the page without the link and sign in.',
            password: 'Please choose a longer password.',
          }[got.error] || 'That did not work. Please try again.',
        );
    } catch {
      no('Could not reach the game’s database. Check your connection and try again.');
    }
    busy = false;
    $('doorGo').disabled = false;
  };
  $('out').onclick = async () => {
    if (dirty() && !confirm('Leave without saving your changes?')) return;
    const t = token;
    keepToken('');
    door();
    try {
      await rpc('wr_admin_close', { p_token: t, p_all: false });
    } catch {}
  };
  const load = async () => {
    show('wait');
    $('waitP').textContent = 'Opening…';
    let got;
    try {
      got = await rpc('wr_admin_get', { p_token: token });
    } catch {
      $('waitP').textContent = 'Could not reach the game’s database. Check your connection and open this page again.';
      return;
    }
    if (got.error) {
      keepToken('');
      return door();
    }
    ver = got.ver;
    D = full(got.data);
    was = JSON.stringify(D);
    people = got.people;
    day = iso(0);
    show('room');
    $('out').hidden = false;
    tab('chal');
    draw();
  };

  /* ---------- saving ---------- */
  const bar = msg => {
    const d = dirty();
    $('bar').hidden = !d && !msg;
    $('save').hidden = !d;
    $('barP').textContent = msg || 'You have changes to save';
  };
  $('save').onclick = async () => {
    if (busy || !D) return;
    if (D.abuse.on && JSON.stringify(D.abuse) !== JSON.stringify(JSON.parse(was).abuse) && abuseBad()) {
      tab('abuse');
      return bar('Admin abuse: ' + abuseBad());
    }
    busy = true;
    $('save').disabled = true;
    bar('Saving…');
    const tidy = JSON.parse(JSON.stringify(D));
    for (const d of Object.keys(tidy.days)) if (d < iso(-30)) delete tidy.days[d];
    let msg = 'Could not save just now. Check your connection and try again.';
    try {
      const got = await rpc('wr_admin_save', { p_token: token, p_ver: ver, p_data: tidy });
      if (got.ok) {
        ver = got.ver;
        D.days = Object.fromEntries(Object.entries(D.days).filter(([d]) => d in tidy.days));
        was = JSON.stringify(tidy);
        msg = 'Saved! Players get it the next time they open the game or come back to it.';
      } else if (got.error === 'changed')
        msg = 'These settings were changed somewhere else. Reload this page to see them, then make your change again.';
      else if (got.error === 'out') {
        busy = false;
        $('save').disabled = false;
        keepToken('');
        return door('You have been signed out, so your last change was not saved.');
      } else msg = 'That could not be saved.';
    } catch {}
    busy = false;
    $('save').disabled = false;
    draw();
    bar(msg);
  };
  addEventListener('beforeunload', e => {
    if (dirty()) e.preventDefault();
  });

  /* ---------- the tabs ---------- */
  const TABS = ['chal', 'ask', 'board', 'abuse'],
    tab = k =>
      TABS.forEach(x => {
        const on = x === k;
        $('t-' + x).setAttribute('aria-selected', on);
        $('t-' + x).tabIndex = on ? 0 : -1;
        $('p-' + x).hidden = !on;
      });
  TABS.forEach((k, i) => {
    $('t-' + k).onclick = () => {
      tab(k);
      scrollTo(0, 0);
    };
    $('t-' + k).onkeydown = e => {
      const n = { ArrowRight: 1, ArrowLeft: 3 }[e.key];
      if (n) {
        const x = TABS[(i + n) % 4];
        tab(x);
        $('t-' + x).focus();
      }
    };
  });

  /* ---------- challenges ---------- */
  const plan = () => (day === 'every' ? D.every : D.days[day]),
    offOf = (p, k) => p.off[k] ?? p.all,
    price = (p, k, T) => Math.ceil((T.cost * (100 - offOf(p, k))) / 100);
  const PCT = Array.from({ length: 19 }, (_, i) => i * 5),
    pct = n => (n ? `${n}% off` : 'No discount');
  const starOf = p =>
    p.star ||
    CH.map(c => c[0])
      .filter(k => offOf(p, k) > p.all)
      .sort((a, b) => offOf(p, b) - offOf(p, a))[0] ||
    '';
  const drawDays = () => {
    const list = [
      ['every', 'Every other day', 'the usual plan'],
      ...[0, 1, 2, 3, 4, 5, 6].map(n => [iso(n), n ? (n > 1 ? say(iso(n)) : 'Tomorrow') : 'Today']),
      ...Object.keys(D.days)
        .filter(d => d > iso(6))
        .sort()
        .map(d => [d, say(d)]),
    ];
    if (day !== 'every' && !list.some(x => x[0] === day)) list.push([day, say(day)]);
    const at = $('days').scrollLeft;
    $('days').replaceChildren(
      ...list.map(([k, t, sub]) => {
        const b = el(
          'button',
          { type: 'button' },
          t,
          el('small', { textContent: sub || (D.days[k] ? 'has a plan' : 'usual') }),
        );
        b.dataset.k = k;
        b.setAttribute('aria-pressed', k === day);
        b.onclick = () => {
          day = k;
          draw();
          $('days').querySelector('[aria-pressed=true]').focus();
        };
        return b;
      }),
    );
    $('days').scrollLeft = at;
    $('pickDay').min = iso(0);
    $('pickDay').value = day === 'every' ? '' : day;
  };
  const drawPlan = () => {
    const p = plan(),
      every = day === 'every';
    $('planH').textContent = every ? 'Every other day' : say(day, true);
    $('planP').textContent = every
      ? 'Used on any day that does not have its own plan.'
      : p
        ? 'This plan starts and ends at midnight on each player’s own phone.'
        : 'No plan of its own, so the usual plan is used.';
    $('planNo').hidden = !!p;
    $('planYes').hidden = !p;
    $('planCut').hidden = every;
    if (!p) return;
    fill($('star'), [['', 'Let the game choose'], ...CH.map(c => [c[0], c[1]])], p.star);
    fill(
      $('all'),
      PCT.map(n => [n, pct(n)]),
      p.all,
    );
    if ($('saleName').value !== p.name) $('saleName').value = p.name;
    $('chs').replaceChildren(
      ...CH.map(([k, name, T]) => {
        const s = el('select', { id: 'off-' + k }),
          n = offOf(p, k),
          line = el('span', { className: 'small' });
        if (n)
          line.append(
            el('s', { textContent: T.cost }),
            ` ${price(p, k, T)} points `,
            el('span', { className: 'sale', textContent: `${n}% off` }),
          );
        else line.append(`${T.cost} points`);
        fill(s, [['', `Same (${p.all ? p.all + '%' : 'none'})`], ...PCT.map(x => [x, pct(x)])], p.off[k] ?? '');
        s.onchange = () => {
          if (s.value === '') delete p.off[k];
          else p.off[k] = +s.value;
          draw();
          $('off-' + k).focus();
        };
        return el(
          'div',
          { className: 'ch' },
          el('div', {}, el('label', { htmlFor: 'off-' + k, textContent: name }), line),
          s,
        );
      }),
    );
    const k = starOf(p),
      cut = CH.filter(c => offOf(p, c[0])),
      nameOf = x => CH.find(c => c[0] === x)[1];
    $('see').textContent =
      `${k ? `The challenge of the day is the ${nameOf(k)}${offOf(p, k) ? `, at ${offOf(p, k)}% off` : ''}.` : 'Each player gets a challenge of the day that suits them.'} ${!cut.length ? 'Nothing is on sale.' : cut.length === CH.length && !Object.keys(p.off).length ? `Everything is ${p.all}% off.` : `On sale: ${cut.map(c => `${c[1]} (${price(p, c[0], c[2])} points)`).join(', ')}.`}${cut.length && p.name ? ` The sale is called “${p.name}”.` : p.name && !cut.length ? ' The name only shows when something is on sale.' : ''}`;
  };
  $('pickDay').onchange = () => {
    const d = $('pickDay').value;
    if (!/^\d{4}-\d\d-\d\d$/.test(d) || d < iso(0)) return drawDays();
    day = d;
    draw();
  };
  $('planAdd').onclick = () => {
    D.days[day] = JSON.parse(JSON.stringify(D.every));
    draw();
    $('star').focus();
  };
  $('planCut').onclick = () => {
    delete D.days[day];
    draw();
  };
  $('star').onchange = () => {
    plan().star = $('star').value;
    draw();
  };
  $('all').onchange = () => {
    plan().all = +$('all').value;
    draw();
  };
  $('saleName').oninput = () => {
    plan().name = $('saleName').value;
    drawPlan();
    bar();
  };

  /* ---------- reminders and leaderboards ---------- */
  const tick = (id, o, k, more) => {
    $(id).onchange = () => {
      o()[k] = $(id).checked;
      draw();
    };
    return () => {
      $(id).checked = !!o()[k];
      if (more) $(more).hidden = !o()[k];
    };
  };
  const pick = (id, o, k, list, num) => {
    $(id).onchange = () => {
      o()[k] = num ? +$(id).value : $(id).value;
      draw();
    };
    return () => fill($(id), list, o()[k]);
  };
  const type = (id, o, k) => {
    $(id).oninput = () => {
      o()[k] = $(id).value;
      bar();
    };
    return () => {
      if ($(id).value !== o()[k]) $(id).value = o()[k];
    };
  };
  const ask = () => D.ask,
    note = () => D.note,
    board = () => D.board;
  const LINKS = [
    tick('noteOn', note, 'on'),
    type('noteHead', note, 'head'),
    type('noteText', note, 'text'),
    type('noteUntil', note, 'until'),
    tick('promo', ask, 'promo'),
    tick('streak', ask, 'streak'),
    tick('photo', ask, 'photo', 'photoMore'),
    tick('change', ask, 'change', 'changeMore'),
    pick(
      'photoEach',
      ask,
      'photoEach',
      [
        [1, 'Every visit'],
        [2, 'Every second visit of the day'],
        [3, 'Every third visit of the day'],
        [5, 'Every fifth visit of the day'],
      ],
      true,
    ),
    pick(
      'photoPts',
      ask,
      'photoPts',
      [10, 25, 50, 75, 100, 150, 200].map(n => [n, `${n} points`]),
      true,
    ),
    pick(
      'changeAfter',
      ask,
      'changeAfter',
      [2, 3, 5, 8, 10, 15].map(n => [n, `Every ${n} rounds of one set`]),
      true,
    ),
    tick('race', board, 'race', 'raceMore'),
    tick('raceHome', board, 'raceHome'),
    pick('open', board, 'open', [
      ['0', 'Today'],
      ['1', 'Yesterday'],
      ['7', 'Last 7 days'],
    ]),
  ];
  const toggle = (id, name, sub, on, set) => {
    const b = el('input', { type: 'checkbox', id, checked: on });
    b.setAttribute('role', 'switch');
    b.onchange = () => {
      set(b.checked);
      bar();
    };
    return el(
      'label',
      { className: 'sw', htmlFor: id },
      el('span', {}, name, ...(sub ? [el('small', { textContent: sub })] : [])),
      b,
    );
  };
  const flip = (list, x, on) => (on ? list.filter(y => y !== x) : [...new Set([...list, x])]);
  const drawLists = () => {
    $('parts').replaceChildren(
      ...PARTS.map(([k, t]) =>
        toggle('part-' + k, t, '', !D.board.off.includes(k), on => {
          D.board.off = flip(D.board.off, k, on);
        }),
      ),
    );
    $('people').replaceChildren(
      ...(people.length
        ? people.map(([id, name, hid, at]) =>
            toggle(
              'who-' + id,
              name,
              hid
                ? 'Chose to stay off the leaderboards'
                : `Last played ${new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`,
              !D.hide.includes(id),
              on => {
                D.hide = flip(D.hide, id, on);
              },
            ),
          )
        : [el('p', { textContent: 'Nobody has played yet.' })]),
    );
  };

  /* ---------- admin abuse ---------- */
  const at = n => {
      if (!n) return '';
      const d = new Date(n),
        z = x => String(x).padStart(2, '0');
      return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`;
    },
    HOUR = 36e5;
  const startFor = ms => {
    const a = D.abuse,
      now = Math.floor(Date.now() / 6e4) * 6e4;
    a.from = now;
    a.to = ms ? now + ms : new Date(new Date().setHours(24, 0, 0, 0)).getTime();
  };
  const abuseBad = () => {
    const a = D.abuse;
    return !a.on
      ? ''
      : a.size === ROUND && !a.two
        ? 'Nothing is different yet. Change the number of questions or turn on two tries.'
        : !a.from || !a.to
          ? 'Choose when it starts and ends.'
          : a.to <= a.from
            ? 'It has to end after it starts.'
            : a.to <= Date.now()
              ? 'That time has already passed. Choose a new one, or turn admin abuse off.'
              : '';
  };
  const drawAbuse = () => {
    const a = D.abuse,
      bad = abuseBad();
    $('abOn').checked = a.on;
    $('abMore').hidden = !a.on;
    fill(
      $('abSize'),
      Array.from({ length: 28 }, (_, i) => i + 3).map(n => [n, `${n} questions${n === ROUND ? ', as usual' : ''}`]),
      a.size,
    );
    $('abFrom').value = at(a.from);
    $('abTo').value = at(a.to);
    $('abEarly').checked = a.early;
    $('abTwo').checked = a.two;
    $('abErr').textContent = bad;
    $('abSee').hidden = !!bad;
    if (a.on && !bad) {
      const w = abuseSay(a, Math.max(Date.now(), a.from));
      $('abH').textContent = w.head;
      $('abWhat').textContent = w.what;
      $('abWhen').textContent = w.when;
    }
  };
  $('abQuick').append(
    ...[
      ['30 minutes', HOUR / 2],
      ['1 hour', HOUR],
      ['3 hours', 3 * HOUR],
      ['The rest of today', 0],
    ].map(([t, ms]) =>
      el('button', {
        type: 'button',
        textContent: t,
        onclick: () => {
          startFor(ms);
          draw();
        },
      }),
    ),
  );
  $('abOn').onchange = () => {
    const a = D.abuse;
    a.on = $('abOn').checked;
    if (a.on && a.to <= Date.now()) startFor(HOUR);
    draw();
  };
  $('abSize').onchange = () => {
    D.abuse.size = +$('abSize').value;
    draw();
  };
  $('abTwo').onchange = () => {
    D.abuse.two = $('abTwo').checked;
    draw();
  };
  $('abEarly').onchange = () => {
    D.abuse.early = $('abEarly').checked;
    draw();
  };
  for (const [id, k] of [
    ['abFrom', 'from'],
    ['abTo', 'to'],
  ])
    $(id).onchange = () => {
      D.abuse[k] = $(id).value ? new Date($(id).value).getTime() : 0;
      draw();
    };
  const draw = () => {
    drawDays();
    drawPlan();
    LINKS.forEach(f => f());
    drawLists();
    drawAbuse();
    bar();
  };

  const start = () => {
    const m = location.hash.match(/^#setup=([\w-]{8,80})$/);
    if (m) {
      code = m[1];
      history.replaceState(null, '', location.pathname);
      return door();
    }
    token ? load() : door();
  };
  addEventListener('hashchange', start);
  start();
}

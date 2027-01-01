/* CATCH THE SCHOOL BUS: how the morning works. Nothing is drawn here: the pictures are in house.js and street.js, the buttons and pages in page.js, and the settings in settings.js (BUS).
   The morning is a list of jobs, one after another. Each has a kind:
   teeth: tap left and right, but not too fast.    pick: three things, and one is right. In `bag` nobody says so if it is wrong, and it has to be fetched at the end.    list: what goes in the bag today, shown for a few seconds.
   box: a little brother hides a shoe in one of three boxes and swaps them round. Only at master level.    feet: which foot does this shoe go on?    door: what has been forgotten?    run: to the bus stop.
   There are three buttons: 0, 1 and 2. What they do depends on the job. */
/* what each thing is called. The pictures have the same names, in house.js. */
export const BUS_WORDS = {
  jumper: 'School jumper',
  pyjama: 'Pyjama top',
  cape: 'Hero cape',
  football: 'Football top',
  trousers: 'Grey trousers',
  pyjamaLegs: 'Pyjama legs',
  tutu: 'Tutu',
  swim: 'Swim shorts',
  socks: 'Grey socks',
  flippers: 'Flippers',
  slippers: 'Slippers',
  skates: 'Roller skates',
  kit: 'PE kit',
  book: 'Reading book',
  water: 'Water bottle',
  lunch: 'Lunch box',
  recorder: 'Recorder',
  homework: 'Homework',
  pencils: 'Pencil case',
  apron: 'Art apron',
  boots: 'Football boots',
  letter: 'Trip letter',
  ruler: 'Ruler',
  teddy: 'Teddy',
  rain: 'Raincoat',
  cold: 'Woolly coat',
  sun: 'Sun hat',
};
const CLOTHES = [
    ['jumper', 'pyjama', 'cape', 'football'],
    ['trousers', 'pyjamaLegs', 'tutu', 'swim'],
    ['socks', 'flippers', 'slippers', 'skates'],
  ],
  SCHOOL = [
    'kit',
    'book',
    'water',
    'lunch',
    'recorder',
    'homework',
    'pencils',
    'apron',
    'boots',
    'letter',
    'ruler',
    'teddy',
  ],
  COATS = ['rain', 'cold', 'sun'];
/* what gets you past each thing on the way: 0 is jump, 1 is stop and look, and 2 is duck */
export const BUS_MOVE = { puddle: 0, bin: 0, dog: 0, branch: 2, ladder: 2, road: 1 };
const LENGTH = { puddle: 62, bin: 40, dog: 46, branch: 44, ladder: 40, road: 150 };

const mixer = dice => {
  const any = l => l[Math.floor(dice() * l.length)];
  const mixed = l => {
    const a = [...l];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(dice() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  return { any, mixed };
};
const makeJobs = dice => {
  const T = BUS,
    { any, mixed } = mixer(dice),
    pick = (what, right, wrong, more) => {
      const of = mixed([right, ...wrong]);
      return { kind: 'pick', what, of, right: of.indexOf(right), ...more };
    },
    today = mixed(SCHOOL).slice(0, T.list.n),
    others = mixed(SCHOOL.filter(k => !today.includes(k))),
    sky = any(COATS),
    jobs = [{ kind: 'teeth', done: 0 }];
  for (const [right, ...wrong] of CLOTHES) jobs.push(pick('dress', right, mixed(wrong).slice(0, 2)));
  jobs.push({ kind: 'list', of: today, day: any(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']) });
  mixed(today).forEach((k, i) => {
    const n = others.length;
    jobs.push(pick('bag', k, [others[(i * 2) % n], others[(i * 2 + 1) % n]]));
  });
  jobs.push(
    pick(
      'coat',
      sky,
      COATS.filter(k => k !== sky),
      { sky },
    ),
  );
  if (T.hide.swaps) {
    const at = Math.floor(dice() * 3),
      swaps = Array.from({ length: T.hide.swaps }, () =>
        any([
          [0, 1],
          [1, 2],
          [0, 2],
        ]),
      );
    jobs.push({ kind: 'box', at, swaps, right: swaps.reduce((n, [a, b]) => (n === a ? b : n === b ? a : n), at) });
  }
  jobs.push({ kind: 'feet', right: dice() < 0.5 ? 0 : 2 }, { kind: 'door' }, { kind: 'run' });
  return { jobs, sky, today };
};
/* everything on the way to the bus stop. The roads come at even distances, with other things in between. */
const makeWay = dice => {
  const { long, gap, roads } = BUS.run,
    { mixed } = mixer(dice),
    way = [],
    at = Array.from({ length: roads }, (_, i) => ((i + 1) * long) / (roads + 1));
  let kinds = [],
    was = '';
  for (let x = 430; x < long - 260;) {
    const road = at[0] && x + gap[0] > at[0];
    if (road) at.shift();
    if (!kinds.length) kinds = mixed(['puddle', 'branch', 'bin', 'ladder', 'dog', 'branch']);
    if (kinds[0] === was && !road) kinds.push(kinds.shift());
    const kind = road ? 'road' : kinds.shift();
    was = kind;
    way.push({ kind, x, len: LENGTH[kind], id: way.length });
    x += LENGTH[kind] + gap[0] + dice() * (gap[1] - gap[0]);
  }
  return way;
};

export const makeBus = (dice = Math.random) => {
  const T = BUS,
    { jobs, sky, today } = makeJobs(dice),
    e = {
      jobs,
      sky, // the weather: rain, cold or sun
      today, // what should be in the bag
      bag: [], // what is in it
      forgot: [],
      n: 0, // the job that is being done
      at: 0, // seconds since it began
      t: 0,
      lock: 0, // seconds until the buttons work again
      why: '', // why they do not
      last: null, // the last thing that was chosen: [button, was it right]
      no: [], // the wrong ones that have been tried in this job
      way: makeWay(dice),
      me: { d: 0, v: 0, air: 0, low: 0, stuck: 0, wait: 0 },
      run: 0, // things passed in a row without touching one
      end: '',
      news: [],
      count: { teeth: 0, froth: 0, wrong: 0, hits: 0, clean: 0, looked: 0, best: 0 },
    };
  let stroke = -1,
    struck = -9,
    going = false;
  e.job = () => jobs[e.n];
  const next = () => {
    e.n++;
    e.at = 0;
    e.no = [];
    e.last = null;
    e.lock = T.gap;
    e.why = '';
    going = false;
    const q = e.job();
    e.news.push(q.kind);
    if (q.kind === 'door') {
      e.forgot = today.filter(k => !e.bag.includes(k));
      e.lock = 0.5 + e.forgot.length * T.forgot;
      e.why = e.forgot.length ? 'forgot' : '';
      if (e.forgot.length) e.news.push('forgot');
    }
    if (q.kind === 'box') e.lock = T.hide.show + q.swaps.length * T.hide.secs;
  };
  /* this job is done, and the next one begins in a moment */
  const done = () => {
    going = true;
    e.lock = T.gap;
    e.why = '';
  };
  const wrong = why => {
    e.lock = T.wrong;
    e.why = why;
    e.count.wrong++;
    e.news.push('wrong');
  };
  const brush = i => {
    if (i === 1 || i === stroke) return '';
    const quick = e.t - struck < T.teeth.least;
    stroke = i;
    struck = e.t;
    const q = e.job();
    if (quick) {
      e.count.froth++;
      e.lock = T.teeth.froth;
      e.why = 'froth';
      e.news.push('froth');
      return 'froth';
    }
    q.done++;
    e.count.teeth++;
    if (q.done >= T.teeth.strokes) done();
    return 'brush';
  };
  const choose = (q, i) => {
    if (q.kind === 'feet' && i === 1) return '';
    if (e.no.includes(i)) return '';
    const ok = i === q.right;
    e.last = [i, ok];
    if (q.what === 'bag') {
      e.bag.push(q.of[i]);
      if (!ok) e.count.wrong++;
      e.news.push('packed');
      done();
    } else if (ok) {
      e.news.push('right');
      done();
    } else {
      e.no.push(i);
      wrong(q.kind);
    }
    return ok ? 'right' : 'wrong';
  };
  const move = i => {
    const m = e.me;
    if (m.stuck > 0 || m.wait > 0 || m.air > 0 || m.low > 0) return '';
    if (i === 0) return ((m.air = T.run.air), 'jump');
    if (i === 2) return ((m.low = T.run.low), 'duck');
    const road = e.way.find(o => o.kind === 'road' && !o.by && o.x > m.d && o.x - m.d < T.look.far);
    if (!road) return 'no';
    road.by = 'looked';
    m.wait = T.look.secs;
    m.kerb = road.x;
    e.count.looked++;
    e.news.push('look');
    return 'look';
  };
  /* presses a button, and gives what it did */
  e.press = i => {
    const q = e.job();
    if (e.end || going || e.lock > 0) return '';
    if (q.kind === 'teeth') return brush(i);
    if (q.kind === 'pick' || q.kind === 'box' || q.kind === 'feet') return choose(q, i);
    if (q.kind === 'list' && e.at > T.list.least) return (done(), 'ready');
    return q.kind === 'run' ? move(i) : '';
  };
  const dash = dt => {
    const m = e.me,
      R = T.run,
      was = m.d;
    for (const k of ['air', 'low', 'stuck']) m[k] = Math.max(0, m[k] - dt);
    let v = 1 + Math.min(R.flow[1], e.run * R.flow[0]);
    if (m.stuck > 0) v = R.slow;
    if (m.wait > 0) {
      /* runs up to the kerb, and then looks both ways before crossing */
      const near = m.kerb - 16 - m.d;
      v = Math.min(1, Math.max(0, near / 40));
      if (near < 4) {
        v = 0;
        m.wait = Math.max(0, m.wait - dt);
      }
    }
    m.v += (v - m.v) * Math.min(1, dt * 9);
    m.d += (m.wait > 0 ? v : m.v) * R.speed * dt;
    for (const o of e.way) {
      if (o.by && o.by !== 'looked') continue;
      if (o.kind === 'road') {
        if (!o.by && m.d > o.x - 18) {
          /* nobody ever runs into the road. The lollipop lady puts out an arm, and that takes longer than stopping to look. */
          o.by = 'looked';
          o.late = true;
          m.d = o.x - 18;
          m.kerb = o.x;
          m.wait = T.look.late;
          e.run = 0;
          e.count.hits++;
          e.news.push('road');
        } else if (o.by && m.d > o.x + o.len) {
          o.by = 'past';
          if (!o.late) passed();
        }
        continue;
      }
      if (m.d < o.x - R.body) break;
      if (m.d > o.x + o.len + R.body) {
        o.by = 'past';
        passed();
      } else if (!m.stuck && !(BUS_MOVE[o.kind] ? m.low : m.air)) {
        o.by = 'hit';
        m.stuck = R.stuck;
        e.run = 0;
        e.count.hits++;
        e.news.push(o.kind);
      }
    }
    if (m.d >= R.long) {
      e.done = e.t - dt + (dt * (R.long - was)) / (m.d - was);
      if (e.done < T.leave) e.end = 'done';
    }
  };
  const passed = () => {
    e.run++;
    e.count.clean++;
    e.count.best = Math.max(e.count.best, e.run);
    if (e.run % 5 === 0) e.news.push('flow');
  };
  const step = dt => {
    e.t += dt;
    e.at += dt;
    e.lock = Math.max(0, e.lock - dt);
    if (!e.lock) e.why = '';
    const q = e.job();
    if (q.kind === 'run') dash(dt);
    else if (going || q.kind === 'door') {
      if (!e.lock) next();
    } else if (q.kind === 'list' && e.at > T.list.secs) next();
    if (!e.end && e.t >= T.leave) e.end = 'gone';
  };
  e.step = dt => {
    while (dt > 1e-6 && !e.end) {
      const k = Math.min(dt, 1 / 60);
      step(k);
      dt -= k;
    }
  };
  /* where the three boxes are in the swapping: how many swaps are done, and how far through the next one it is */
  e.swapping = () => {
    const k = (e.at - T.hide.show) / T.hide.secs;
    return k < 0 ? [0, 0] : [Math.min(T.hide.swaps, Math.floor(k)), k >= T.hide.swaps ? 0 : k % 1];
  };
  /* seconds of the morning since it began, and until the bus leaves */
  e.clock = () => Math.max(1, Math.round((e.done || e.t) * T.clock));
  e.left = () => Math.max(0, (T.leave - e.t) * T.clock);
  return e;
};

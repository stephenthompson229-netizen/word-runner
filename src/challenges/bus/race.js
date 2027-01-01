/* CATCH THE SCHOOL BUS: how the morning works. Nothing is drawn here: the pictures are in house.js and street.js, the buttons and pages in page.js, and the settings in settings.js (BUS).
   The morning is a list of jobs, one after another. Each has a kind:
   teeth: tap left and right, but not too fast.    pick: three things, and one is right. In `bag` nobody says so if it is wrong, and it has to be fetched at the end.    list: what goes in the bag today, shown for a few seconds.
   mess: something has gone wrong this morning. One of MESSES, and a different one each time.    route: along the street, or through the park.
   box: a little brother hides a shoe in one of three boxes and swaps them round. Only at master level.    feet: which foot does this shoe go on?    door: what has been forgotten?    run: to the bus stop.
   There are three buttons: 0, 1 and 2. What they do depends on the job. */
import { makeBrother } from './brother.js';

/* what each thing is called. The pictures have the same names, in house.js. */
export const BUS_WORDS = {
  blazer: 'School blazer',
  pyjama: 'Pyjama top',
  cape: 'Hero cape',
  football: 'Football top',
  shorts: 'Grey shorts',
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
  cold: 'Winter coat',
  sun: 'Sun hat',
  tieNeck: 'Round my neck',
  tieHead: 'On my head',
  tieKnee: 'On my knee',
  sockGrey: 'Grey sock',
  sockSpot: 'Spotty sock',
  sockHole: 'Holey sock',
  banana: 'Banana',
  cinder: 'Burnt toast',
  dogFood: 'Dog food',
  bagMine: 'School bag',
  bagDino: 'Dino bag',
  bagShop: 'Shopping bag',
};
/* WHAT GOES WRONG IN THE MORNING. before: the job that it comes before, which is a kind or a `what`. taps: how many times to press left and right to put it right. of: three things, and the first is right. */
export const MESSES = {
  loo: { before: 'teeth', taps: 9 },
  cat: { before: 'dress', taps: 9 },
  sock: { before: 'list', of: ['sockGrey', 'sockSpot', 'sockHole'] },
  tie: { before: 'list', of: ['tieNeck', 'tieHead', 'tieKnee'] },
  toast: { before: 'list', of: ['banana', 'cinder', 'dogFood'] },
  zip: { before: 'coat', taps: 9 },
  bags: { before: 'coat', of: ['bagMine', 'bagDino', 'bagShop'] },
  dog: { before: 'feet', taps: 9 },
};
const CLOTHES = [
    ['blazer', 'pyjama', 'cape', 'football'],
    ['shorts', 'pyjamaLegs', 'tutu', 'swim'],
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
/* things that are easy to mix up. The wrong answers come from the same group as the right one when they can. */
const ALIKE = [
  ['kit', 'boots', 'apron'],
  ['book', 'homework', 'letter'],
  ['water', 'lunch', 'teddy'],
  ['pencils', 'ruler', 'recorder'],
];
/* what gets you past each thing on the way: 0 is jump, 1 is stop and look, 2 is duck, and -1 is to touch nothing and slide */
export const BUS_MOVE = { puddle: 0, bin: 0, dog: 0, branch: 2, ladder: 2, road: 1, ice: -1, mud: 0, ball: 2, gull: 2 };
const LENGTH = {
    puddle: 62,
    bin: 40,
    dog: 46,
    branch: 44,
    ladder: 40,
    road: 150,
    ice: 170,
    mud: 84,
    ball: 40,
    gull: 50,
  },
  /* what gets on the uniform. Touch none of these, and you are still smart at the school gate. */
  MUCKY = ['puddle', 'mud', 'bin', 'ice', 'dog'],
  /* the weather changes the street: wide puddles in the rain, ice in the snow, and long branches that swing in the wind when it is sunny */
  SKIES = {
    rain: { kinds: ['puddle', 'branch', 'puddle', 'bin', 'puddle', 'ladder', 'dog'], puddle: 100 },
    cold: { kinds: ['ice', 'branch', 'bin', 'ice', 'ladder', 'dog'] },
    sun: { kinds: ['branch', 'puddle', 'branch', 'bin', 'branch', 'ladder', 'dog'], branch: 90 },
  };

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
    const like = others.filter(o => ALIKE.some(l => l.includes(k) && l.includes(o))),
      rest = others.filter(o => !like.includes(o));
    jobs.push(pick('bag', k, [...like, rest[i % rest.length], rest[(i + 1) % rest.length]].slice(0, 2)));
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
  jobs.push({ kind: 'feet', right: dice() < 0.5 ? 0 : 2 }, { kind: 'door' }, { kind: 'route' }, { kind: 'run' });
  const mess = any(Object.keys(MESSES)),
    { before, taps, of } = MESSES[mess],
    what = of ? pick('mess', of[0], of.slice(1)) : { taps, done: 0 };
  jobs.splice(
    jobs.findIndex(q => q.kind === before || q.what === before),
    0,
    { ...what, kind: 'mess', what: '', id: mess },
  );
  return { jobs, sky, today, mess };
};
/* everything on the way to the bus stop. It starts gently. In the middle, things come in quick pairs. Then they come steadily, and the last part is empty, for the sprint.
   The roads come at even distances. Twice, a seagull comes for your breakfast. park: the short way, where things are closer together. */
const makeWay = (dice, sky, park) => {
  const { long, sprint, gaps, roads } = BUS.run,
    { head } = BUS.park,
    { any, mixed } = mixer(dice),
    day = park ? { kinds: ['mud', 'branch', 'dog', 'mud', 'ball', sky === 'cold' ? 'ice' : 'mud'] } : SKIES[sky],
    end = long - sprint,
    way = [],
    at = Array.from({ length: roads }, (_, i) => ((i + 1) * end) / (roads + 1)).filter(x => !park || x > end / 2),
    gulls = [0.38, 0.6].map(k => k * end);
  let kinds = [],
    was = '',
    pair = false;
  for (let x = 430 + (park ? head : 0); x < end - 260;) {
    const road = at[0] && x + gaps.calm[0] > at[0];
    if (road) at.shift();
    /* the second of a pair needs the other button, and nothing comes twice in a row */
    const fits = k => k !== was && (!pair || (k !== 'ice' && BUS_MOVE[k] !== BUS_MOVE[was]));
    if (!kinds.some(fits)) kinds.push(...mixed(day.kinds));
    const gull = !road && !pair && x > gulls[0];
    if (gull) gulls.shift();
    const kind = road ? 'road' : gull ? 'gull' : kinds.splice(kinds.findIndex(fits), 1)[0];
    const len = day[kind] || LENGTH[kind];
    way.push({ kind, x, len, id: way.length });
    const part = x / end;
    pair = !pair && kind !== 'road' && kind !== 'ice' && part > 0.3 && part < 0.72;
    const [a, b] = pair ? gaps.pair : part < 0.3 && !park ? gaps.calm : part < 0.72 ? gaps.rest : gaps.steady;
    was = kind;
    x += len + a + any([0, 0.25, 0.5, 0.75, 1]) * (b - a);
  }
  return way;
};

export const makeBus = (dice = Math.random) => {
  const T = BUS,
    { jobs, sky, today, mess } = makeJobs(dice),
    e = {
      jobs,
      sky, // the weather: rain, cold or sun
      mess, // what goes wrong
      today, // what should be in the bag
      bag: [], // what is in it
      forgot: [],
      back: 0, // how far there still is to run to fetch what was forgotten. T.forgot.far for each thing
      n: 0, // the job that is being done
      at: 0, // seconds since it began
      t: 0,
      lock: 0, // seconds until the buttons work again
      why: '', // why they do not
      last: null, // the last thing that was chosen: [button, was it right]
      no: [], // the wrong ones that have been tried in this job
      way: makeWay(dice, sky),
      me: { d: 0, v: 0, air: 0, low: 0, stuck: 0, wait: 0, kick: 0 },
      run: 0, // things passed in a row without touching one
      zip: 0, // quick right answers at home. They give a faster start outside, until the first bump
      bus: -1, // the bus on its way past: from 0 to 1 when it is at the stop, and -1 before it comes
      held: false, // a friend is holding the doors
      wait: 0, // seconds that the driver waits, for somebody who has missed it a few times
      turned: -1, // which way was chosen: 0 for the street and 1 for the park
      park: false, // this is the way through the park
      snack: mess === 'toast' ? 'banana' : 'toast', // breakfast, to eat on the way
      bro: null, // your little brother, at the harder level
      dirt: 0, // how many times the uniform has got dirty
      end: '',
      news: [],
      count: { teeth: 0, froth: 0, wrong: 0, hits: 0, clean: 0, looked: 0, best: 0, quick: 0, ate: 0 },
    };
  if (T.bro.on) e.bro = makeBrother(dice, e.way);
  let stroke = -1,
    struck = -9,
    foot = -1,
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
      e.lock = 0.4;
      e.back = e.forgot.length * T.forgot.far;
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
  /* left and right, to put right something that has gone wrong */
  const shove = (q, i) => {
    if (i === 1 || i === stroke) return '';
    stroke = i;
    q.done++;
    if (q.done >= q.taps) {
      e.news.push('right');
      done();
    }
    return 'shove';
  };
  /* the park is a short cut, so you begin further along */
  const turn = i => {
    if (i === 1) return '';
    if (i === 2) {
      e.park = true;
      e.way = makeWay(dice, sky, true);
      e.me.d = T.park.head;
      e.bro?.move(e.me.d, e.way);
    }
    e.turned = i / 2;
    done();
    return i ? 'park' : 'street';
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
      if (!e.no.length && e.at - T.gap < T.quick) {
        e.zip++;
        e.count.quick++;
        e.news.push('quick');
      }
      done();
    } else {
      e.no.push(i);
      wrong(q.kind);
    }
    return ok ? 'right' : 'wrong';
  };
  /* the end of the way, where left, right, left, right makes you sprint */
  e.sprints = () => e.job().kind === 'run' && e.me.d >= T.run.long - T.run.sprint;
  const stride = i => {
    if (i === 1 || i === foot) return '';
    foot = i;
    e.me.kick = Math.min(1, e.me.kick + T.kick.tap);
    return 'stride';
  };
  const bump = o => {
    o.by = 'hit';
    e.me.stuck = e.park ? T.park.stuck : T.run.stuck;
    e.run = e.zip = 0;
    e.count.hits++;
    if (MUCKY.includes(o.kind)) e.dirt++;
    if (o.kind === 'gull') e.snack = '';
    e.news.push(o.kind);
  };
  /* once both seagulls are behind you, there is time to eat */
  const eat = () => {
    if (!e.snack || e.way.some(o => o.kind === 'gull' && o.by !== 'past')) return;
    e.snack = '';
    e.count.ate = 1;
    e.zip += T.snack;
    e.news.push('eaten');
  };
  const iced = () => e.way.find(o => o.kind === 'ice' && !o.by && e.me.d > o.x && e.me.d < o.x + o.len);
  const move = i => {
    const m = e.me;
    if (e.sprints()) return stride(i);
    if (i === 1 && e.bro?.stop) return e.bro.call();
    if (m.stuck > 0 || m.wait > 0 || m.air > 0 || m.low > 0) return '';
    const ice = iced();
    if (ice) return (bump(ice), 'slip');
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
    if (q.taps) return shove(q, i);
    if (q.kind === 'mess') return choose(q, i);
    if (q.kind === 'route') return turn(i);
    if (q.kind === 'pick' || q.kind === 'box' || q.kind === 'feet') return choose(q, i);
    if (q.kind === 'list' && e.at > T.list.least) return (done(), 'ready');
    if (q.kind === 'door') return e.back > 0 ? stride(i) : '';
    return q.kind === 'run' ? move(i) : '';
  };
  /* when the bus goes. The driver may wait, and a friend holds the doors for a moment if you are nearly there. */
  const goes = () => T.leave + e.wait + (e.me.d > T.run.long - T.hold.far ? T.hold.secs : 0);
  const dash = dt => {
    const m = e.me,
      R = T.run,
      was = m.d;
    for (const k of ['air', 'low', 'stuck']) m[k] = Math.max(0, m[k] - dt);
    const find = e.bro?.step(dt, m.d, e.sprints());
    if (find) e.news.push(find);
    /* you never stop in the air, or on top of something */
    const over =
      m.air > 0 || m.low > 0 || e.way.some(o => o.kind !== 'road' && m.d > o.x - 60 && m.d < o.x + o.len + 20);
    const alone = m.alone;
    m.alone = !!e.bro && !over && e.bro.holds(m.d);
    if (m.alone && !alone) {
      e.run = e.zip = 0;
      e.news.push('alone');
    }
    let v = 1 + Math.min(R.flow[1], (e.run + e.zip) * R.flow[0]);
    if (e.sprints()) {
      v *= R.dash[0] + R.dash[1] * m.kick;
      if (e.bus < 0) e.news.push('bus');
      e.bus = Math.min(1, Math.max(0, e.bus) + dt / R.pass);
    } else if (iced()) v *= R.slide;
    if (m.stuck > 0) v = R.slow;
    if (m.alone) v = 0;
    if (m.wait > 0) {
      /* runs up to the kerb, and then looks both ways before crossing */
      const near = m.kerb - 16 - m.d;
      v = Math.min(1, Math.max(0, near / 40));
      if (near < 4) {
        v = 0;
        /* and holds hands first */
        if (!e.bro || m.d - e.bro.d < T.bro.back + 8) m.wait = Math.max(0, m.wait - dt);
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
          e.run = e.zip = 0;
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
        eat();
      } else if (!m.stuck && o.kind !== 'ice' && !(BUS_MOVE[o.kind] ? m.low : m.air)) bump(o);
    }
    if (m.d >= R.long) {
      e.done = e.t - dt + (dt * (R.long - was)) / (m.d - was);
      if (e.done < goes()) e.end = 'done';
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
    e.me.kick -= e.me.kick * T.kick.fade * dt;
    const q = e.job();
    if (q.kind === 'run') dash(dt);
    else if (e.back > 0) {
      const { far, pace } = T.forgot,
        things = Math.ceil(e.back / far);
      if (!e.lock) e.back = Math.max(0, e.back - (pace[0] + pace[1] * e.me.kick) * dt);
      if (Math.ceil(e.back / far) < things) e.news.push('fetched');
      if (!e.back) e.me.kick = 0;
    } else if (going || q.kind === 'door') {
      if (!e.lock) next();
    } else if (q.kind === 'list' && e.at > T.list.secs) next();
    if (!e.end && e.t >= T.leave) {
      if (e.t >= goes()) e.end = 'gone';
      else if (!e.held && e.me.d > T.run.long - T.hold.far) {
        e.held = true;
        e.news.push('held');
      } else if (!e.waits && e.wait) {
        e.waits = true;
        e.news.push('waits');
      }
    }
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
  e.clock = () => Math.max(1, Math.round(Math.min(T.leave, e.done || e.t) * T.clock));
  /* one for being on time, one for forgetting nothing, and one for being clean */
  e.stars = () => (e.end === 'done' ? [true, !e.forgot.length, !e.dirt].filter(Boolean).length : 0);
  e.left = () => Math.max(0, (T.leave - e.t) * T.clock);
  return e;
};

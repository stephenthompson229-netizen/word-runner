/* THE NEW YEAR'S SWIM: how the race works. Nothing is drawn here: the pictures are in sea.js, the buttons and pages in page.js, and the settings in settings.js (SWIM).
   There are four lanes of sea. 0 is next to the beach and 3 is furthest out. d is how far along the swimmer is, in drawing units.
   things: everything in the water. Each has a lane, where it starts (x), how long it is, and how fast it moves (v, and minus is towards the swimmer). Nets and boats have to be swum round. The swimmer can dive under a sail, a wing or a kite.
   There is always one lane that is clear, and it never moves by more than one at a time. */
const SAILS = { surf: 1, foil: 1, kite: 1 };
export const swimLong = () => SWIM.metres * SWIM.metre,
  swimWay = d => {
    const m = d / SWIM.metre;
    let i = 0;
    while (SWIM.way[i + 1] && SWIM.way[i + 1][0] <= m) i++;
    return i;
  };

const makeSea = dice => {
  const T = SWIM,
    things = [],
    cols = [],
    flows = [],
    any = l => l[Math.floor(dice() * l.length)],
    end = swimLong();
  /* the current: in each stretch, one lane helps and another one holds the swimmer back */
  let last = -1;
  for (let x = 0; x < end + T.stretch * 3; x += T.stretch) {
    const q = [0, 0, 0, 0],
      good = any([0, 1, 2, 3].filter(k => k !== last));
    last = good;
    if (x > 0) {
      q[good] = 1;
      q[any([0, 1, 2, 3].filter(k => k !== good))] = -1;
      if (dice() < 0.5) q[any([0, 1, 2, 3].filter(k => !q[k]))] = -1;
    }
    flows.push(q);
  }
  let line = 1,
    n = 0;
  for (let x = 620; x < end - 300;) {
    const [, , , gap, many, kinds] = T.way[swimWay(x)],
      was = line;
    n++;
    if (dice() < 0.6) line = Math.max(0, Math.min(3, line + (dice() < 0.5 ? 1 : -1)));
    cols.push({ x, line });
    const rest = [0, 1, 2, 3].filter(k => k !== line).sort(() => dice() - 0.5);
    /* the lane that was clear before is often the one that closes, so nobody can stay where they are */
    if (was !== line && dice() < 0.7) rest.sort((a, b) => (b === was) - (a === was));
    const shut = rest.slice(0, many + (dice() < 0.35 ? 1 : 0));
    for (const lane of shut) {
      const kind = any(kinds);
      /* some of the nets are left out, and that lane is open water */
      if (kind === 'net' && dice() >= T.nets) continue;
      if (kind === 'net') things.push({ kind, lane, x: x - 20, len: 70 + dice() * 60, v: 0 });
      else if (kind === 'boat') things.push({ kind, lane, x: x + 60, len: 84, v: -T.move.boat });
      else if (kind === 'surf') things.push({ kind, lane, x, len: 30, v: -T.move.surf });
      else {
        /* a kite surfer starts in one lane, and swerves into the next one */
        const from = lane === 0 ? 1 : lane === 3 ? 2 : lane + (dice() < 0.5 ? 1 : -1);
        things.push({ kind: 'kite', lane: from, to: lane, x, len: 30, v: -T.move.kite });
      }
    }
    /* a pearl, usually one lane away from the easy way through, in open water between two rows */
    if (n % 3 === 0) {
      const side = dice() < 0.4 ? line : line === 0 ? 1 : line === 3 ? 2 : line + (dice() < 0.5 ? 1 : -1);
      things.push({ kind: 'pearl', lane: side, x: x + gap * 0.62, len: 0, v: 0 });
    }
    x += gap;
  }
  /* things that move set off early, so that they get there when a swimmer at the plain speed does */
  for (const q of things) {
    q.id = things.indexOf(q);
    q.row = q.lane;
    q.at = q.x - T.see;
    if (q.v) q.x += (-q.v / T.speed) * T.see;
  }
  return { things: things.sort((a, b) => a.at - b.at), cols, flows };
};

export const makeSwim = (dice = Math.random) => {
  const T = SWIM,
    long = swimLong(),
    sea = makeSea(dice),
    me = { d: 0, v: 0, row: 1 },
    e = {
      me,
      line: 1,
      t: 0,
      breath: 1,
      under: 0, // seconds of the dive that are left
      fast: 0, // seconds of pearl power that are left
      stuck: 0,
      why: '',
      run: 0, // rows passed without touching anything
      end: '',
      news: [],
      near: [], // what is in the water around the swimmer
      gust: null,
      foil: null,
      count: { net: 0, boat: 0, surf: 0, kite: 0, foil: 0, pearl: 0, dives: 0, blown: 0, best: 0 },
      cols: sea.cols,
      flows: sea.flows,
    };
  /* so many seconds from now, moved to the nearest beat of the song. beat: seconds between the beats to choose from. lead: what happens on the beat comes this long after. */
  const onBeat = (secs, beat, lead = 0) => Math.round((e.t + secs + lead) / beat) * beat - lead - e.t;
  let next = 0,
    col = 0,
    safe = 0,
    windy = onBeat(T.gust.first, T.bar, T.gust.warn),
    wing = onBeat(T.foil.first, T.bar / 4),
    ids = sea.things.length;
  /* how the current runs in one lane at one place: 1 helps, -1 holds the swimmer back, and 0 is still water */
  e.flowAt = (d, lane) => (e.flows[Math.floor(d / T.stretch)] || [])[lane] || 0;
  e.move = way => {
    if (e.end || e.stuck > 0) return false;
    const to = Math.max(0, Math.min(3, e.line + way));
    if (to === e.line) return false;
    e.line = to;
    return true;
  };
  e.dive = () => {
    if (e.end || e.stuck > 0 || e.under > 0) return '';
    if (e.breath < T.dive.cost) return 'empty';
    e.breath -= T.dive.cost;
    e.under = T.dive.secs;
    e.count.dives++;
    return 'dive';
  };
  const hit = q => {
    q.hit = e.t;
    e.count[q.kind]++;
    e.why = q.kind;
    e.stuck = T.hit[q.kind];
    e.fast = 0;
    e.run = 0;
    safe = T.hit[q.kind] + 0.9;
    e.news.push(q.kind);
  };
  const wind = dt => {
    const g = e.gust;
    if (!g) {
      windy -= dt;
      /* it never starts next to the finish */
      if (windy <= 0 && me.d < long - 700) {
        e.gust = { way: e.line === 0 ? 1 : e.line === 3 ? -1 : dice() < 0.5 ? 1 : -1, t: -T.gust.warn };
        e.news.push('wind');
      }
      return;
    }
    const was = g.t;
    g.t += dt;
    if (was < 0 && g.t >= 0) {
      if (e.under > 0) e.news.push('ducked');
      else if (!e.stuck && e.move(g.way)) {
        g.blew = true;
        e.count.blown++;
        e.news.push('blown');
      } else e.news.push('held');
    }
    if (g.t > T.gust.secs) {
      e.gust = null;
      windy = onBeat(T.gust.gap[0] + dice() * (T.gust.gap[1] - T.gust.gap[0]), T.bar, T.gust.warn);
    }
  };
  /* a wing foiler comes up from behind, in the swimmer's lane */
  const wings = dt => {
    wing -= dt;
    if (wing > 0 || me.d > long - 800) return;
    wing = onBeat(T.foil.gap[0] + dice() * (T.foil.gap[1] - T.foil.gap[0]), T.bar / 4);
    const q = { kind: 'foil', id: ids++, lane: e.line, row: e.line, x: me.d - T.foil.back, len: 34, v: T.move.foil };
    e.near.push(q);
    e.foil = q;
    e.news.push('behind');
  };
  const step = dt => {
    const was = me.d;
    e.t += dt;
    e.breath = Math.min(1, e.breath + T.rest * dt);
    e.under = Math.max(0, e.under - dt);
    e.fast = Math.max(0, e.fast - dt);
    e.stuck = Math.max(0, e.stuck - dt);
    safe = Math.max(0, safe - dt);
    wind(dt);
    wings(dt);
    me.row += Math.sign(e.line - me.row) * Math.min(Math.abs(e.line - me.row), dt / T.swap);
    e.flow = e.flowAt(me.d, Math.round(me.row));
    let v = 1 + e.flow * (e.flow > 0 ? T.current[0] : T.current[1]) + Math.min(T.flow[1], e.run * T.flow[0]);
    if (e.fast > 0) v += T.pearl.plus;
    if (e.stuck > 0) v = T.slow;
    me.v += (v - me.v) * Math.min(1, dt * 7);
    me.d += me.v * T.speed * dt;
    while (sea.things[next] && sea.things[next].at <= me.d) e.near.push(sea.things[next++]);
    for (const q of e.near) {
      q.x += q.v * dt;
      if (q.kind === 'kite' && q.lane !== q.to && q.x - me.d < T.swerve) {
        q.lane = q.to;
        q.swerved = true;
      }
      q.row += Math.sign(q.lane - q.row) * Math.min(Math.abs(q.lane - q.row), dt * 2.6);
      if (q.hit || Math.abs(q.row - me.row) > 0.55 || me.d < q.x - T.body || me.d > q.x + q.len) continue;
      if (q.kind === 'pearl') {
        q.hit = e.t;
        e.count.pearl++;
        e.fast = T.pearl.secs;
        e.breath = Math.min(1, e.breath + T.pearl.breath);
        e.news.push('pearl');
      } else if (!safe && !(SAILS[q.kind] && e.under > 0)) hit(q);
    }
    e.near = e.near.filter(q => q.x + q.len > me.d - 700 && q.x < me.d + 1800);
    if (e.foil && (e.foil.hit || e.foil.x > me.d + 60)) e.foil = null;
    while (e.cols[col] && e.cols[col].x + 90 < me.d) {
      col++;
      if (!safe) {
        e.run++;
        e.count.best = Math.max(e.count.best, e.run);
        if (e.run % 8 === 0) e.news.push('flow');
      }
    }
    if (me.d >= long) {
      me.done = e.t - dt + (dt * (long - was)) / (me.d - was);
      if (me.done < T.shut) e.end = 'done';
    }
    if (!e.end && e.t >= T.shut) e.end = 'shut';
  };
  e.step = dt => {
    while (dt > 1e-6 && !e.end) {
      const k = Math.min(dt, 1 / 60);
      step(k);
      dt -= k;
    }
  };
  /* race seconds since the start, and until the pub shuts */
  e.clock = () => Math.max(1, Math.round((me.done || e.t) * T.clock));
  e.left = () => Math.max(0, (T.shut - e.t) * T.clock);
  /* how many seconds behind (or ahead, below 0) the swimmer is of somebody who gets there just in time */
  e.behind = () => (e.t - (me.d / long) * T.shut) * T.clock;
  return e;
};

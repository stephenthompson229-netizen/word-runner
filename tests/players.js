/* SIMULATED PLAYERS, one for each session and challenge. This file runs inside the page.
   Each one sees what a person sees, a little late, and presses the same buttons. They are a guide and not a real person: check them against real players, and make them better when they are wrong.
   That was done in January 2027. Most real players do about as well as `average`, and the best of them are a little over half way from there to where `good` used to be. So that is where `good` is now.

   They are used in two ways, and think in the same way in both:
     many()  plays the race engine alone, without drawing it. It is quick, so it can have hundreds of goes. See hardness.spec.js.
     sit()   plays the whole game as it is on the screen, by pressing the real buttons. See the sessions folder.

   lag: seconds to react. jit: how uneven the hands are, in seconds. lapse: the chance of missing something. taps: taps a minute.
   ahead, surge: Man v Horse, seconds they read ahead, and how well they time a surge.
   vo2: the track. Real players find it harder than these players did with their usual hands. So they find it harder to keep to the group: lag is the seconds to find a new pace.
   hills: the steam train, how much of the shape of a hill they expect.
   current: the New Year's Swim, how well they use it. ahead is the same as for the horses.
   bus: Catch the School Bus. look: seconds to choose one thing out of three. know: the chance of remembering each thing on a list of four. brush: seconds for one stroke. watch: the chance of following the right box.
   away: the tube, seconds a thumb is off the Run button for another press. sprint: taps a minute in the tube, where thumbs are busy. */
window.PLAYERS = (() => {
  const SKILL = {
    beginner: {
      lag: 0.32,
      jit: 0.11,
      lapse: 0.12,
      taps: 330,
      vo2: { lag: 1.2, jit: 0.26, lapse: 0.45 },
      horse: { lag: 0.45, jit: 0.14, lapse: 0.16, ahead: 0.8, surge: 0.35 },
      swim: { lag: 0.5, jit: 0.15, lapse: 0.15, ahead: 1.1, current: 0.2 },
      bus: { lag: 0.5, jit: 0.16, lapse: 0.13, look: 1.6, know: 0.72, brush: 0.33, watch: 0.5, taps: 300 },
      steam: { lag: 0.36, jit: 0.12, lapse: 0.14, hills: 0.2, taps: 300 },
      tube: { lag: 0.55, jit: 0.16, lapse: 0.12, sprint: 300, away: 0.45 },
    },
    average: {
      lag: 0.24,
      jit: 0.07,
      lapse: 0.06,
      taps: 390,
      vo2: { lag: 0.85, jit: 0.2, lapse: 0.32 },
      horse: { lag: 0.33, jit: 0.09, lapse: 0.08, ahead: 1.1, surge: 0.6 },
      swim: { lag: 0.37, jit: 0.1, lapse: 0.08, ahead: 1.6, current: 0.5 },
      bus: { lag: 0.37, jit: 0.11, lapse: 0.07, look: 1.2, know: 0.84, brush: 0.27, watch: 0.7, taps: 350 },
      steam: { lag: 0.29, jit: 0.08, lapse: 0.07, hills: 0.45, taps: 350 },
      tube: { lag: 0.42, jit: 0.1, lapse: 0.06, sprint: 350, away: 0.35 },
    },
    good: {
      lag: 0.198,
      jit: 0.055,
      lapse: 0.042,
      taps: 417,
      vo2: { lag: 0.45, jit: 0.12, lapse: 0.15 },
      horse: { lag: 0.282, jit: 0.072, lapse: 0.056, ahead: 1.34, surge: 0.75 },
      swim: { lag: 0.316, jit: 0.079, lapse: 0.056, ahead: 1.9, current: 0.68 },
      bus: { lag: 0.316, jit: 0.085, lapse: 0.05, look: 1, know: 0.91, brush: 0.24, watch: 0.82, taps: 374 },
      /* as quick as the real people who have beaten the train */
      steam: { lag: 0.215, jit: 0.045, lapse: 0.03, hills: 0.75, taps: 374 },
      tube: { lag: 0.36, jit: 0.082, lapse: 0.039, sprint: 374, away: 0.296 },
    },
    expert: {
      lag: 0.1,
      jit: 0.025,
      lapse: 0.01,
      taps: 480,
      vo2: { lag: 0.1, jit: 0.025, lapse: 0.01 },
      horse: { lag: 0.2, jit: 0.035, lapse: 0.012, ahead: 2, surge: 1 },
      swim: { lag: 0.2, jit: 0.04, lapse: 0.012, ahead: 2.6, current: 1 },
      bus: { lag: 0.2, jit: 0.045, lapse: 0.012, look: 0.7, know: 0.985, brush: 0.19, watch: 0.97, taps: 460 },
      steam: { lag: 0.18, jit: 0.03, lapse: 0.01, hills: 0.9, taps: 460 },
      tube: { lag: 0.25, jit: 0.045, lapse: 0.008, sprint: 460, away: 0.18 },
    },
  };
  /* somebody as quick as a good player, who never looks at the list in the School Bus */
  SKILL.guesser = { ...SKILL.good, bus: { ...SKILL.good.bus, know: 0 } };
  const dt = 1 / 60;
  const rnd = () => Math.random();
  const nz = () => (rnd() + rnd() + rnd() - 1.5) * 1.13;
  /* the same numbers every time, so that a result only changes when the game does */
  const seed = text => {
    let a = 7;
    for (const c of text) a = Math.imul(a ^ c.charCodeAt(0), 2654435761) >>> 0;
    Math.random = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /* keeps the marker near `mid`: sees it late, and presses at a human rate */
  const steer = (q, mid, press) => {
    const seen = [];
    let next = 0;
    return (t, x) => {
      seen.push(x);
      const late = Math.round(q.lag / dt);
      const a = seen[Math.max(0, seen.length - 1 - late)];
      const b = seen[Math.max(0, seen.length - 9 - late)];
      const v = (a - b) / 8 / dt;
      if (t < next) return;
      const err = mid() - (a + v * q.lag * 0.4) + nz() * q.jit * 25;
      if (Math.abs(err) > 2.8 && rnd() > q.lapse) {
        press(err > 0 ? 1 : -1);
        next = t + 0.13 + q.jit;
      } else next = t + 0.06 + (rnd() < q.lapse ? 0.4 : 0);
    };
  };
  /* answers a sign after a delay, and sometimes forgets it for a while */
  const answer = q => {
    let at = 0;
    let on = null;
    return (t, sign, act) => {
      if (!sign) {
        on = null;
        at = 0;
        return;
      }
      if (on !== sign) {
        on = sign;
        at = t + q.lag + 0.4 + Math.abs(nz()) * q.jit * 3 + (rnd() < q.lapse ? 1.3 : 0);
      }
      if (at && t >= at) {
        at = 0;
        act();
      }
    };
  };

  /* HOW EACH ONE THINKS. Given the engine and a skill, each gives a function to call 60 times a second with the time so far.
     It looks at the engine and presses things on it. On the screen, the engine it is given has the real buttons in place of those presses. */
  const greenAnd = act => (e, q) => {
    const z = steer(
      q,
      () => 50,
      w => e.press(w),
    );
    const s = answer(q);
    return t => {
      z(t, e.x);
      s(t, e.sign, () => e[act]());
    };
  };
  const think = {
    camp: greenAnd('drink'),
    mile: greenAnd('kick'),
    two: (e, q) => {
      const s = answer(q);
      const fresh = () =>
        steer(
          q,
          () => 50,
          w => e.press(w),
        );
      let z = fresh();
      let shift = e.shift;
      return t => {
        if (e.shift !== shift) {
          shift = e.shift;
          z = fresh();
        }
        z(t, e.x);
        s(t, e.sign, () => e.swap());
      };
    },
    ultra: (e, q) => {
      const z = steer(
        q,
        () => 50,
        w => e.press(w),
      );
      let act = 0;
      let what = '';
      return t => {
        z(t, e.x);
        if (!act) {
          const w = e.wants() || (rnd() < 0.02 && e.energy < 0.5 ? 'food' : '');
          if (w) {
            what = w;
            act = t + q.lag + 0.5 + Math.abs(nz()) * q.jit * 4 + (rnd() < q.lapse ? 1.5 : 0);
          }
        } else if (t >= act) {
          e.care(what);
          act = 0;
        }
      };
    },
    oly: (e, q) => {
      const mid = () => (e.me.d < 100 ? 52 : e.ahead(9) ? 49 : e.men.filter(m => m.d > e.me.d).length > 4 ? 54 : 49);
      const z = steer(q, mid, w => e.press(w));
      let next = 0;
      let foot = 'L';
      return t => {
        if (!e.kicked) {
          z(t, e.x);
          if (e.me.d > 820 && e.me.want < 2 && rnd() < 0.05) e.steer(1);
          if (OLY.metres - e.me.d < Math.min(300, e.energy * 22 * OLY.speed) && e.box < 1 && rnd() < 0.02 / q.lag)
            e.kick();
        } else {
          if (t >= next) {
            e.tap(foot);
            foot = foot === 'L' ? 'R' : 'L';
            next = t + (60 / (q.taps * 0.72)) * (1 + nz() * 0.15);
          }
          if (e.box && rnd() < 0.03) e.steer(e.room(1) ? 1 : -1);
        }
      };
    },
    cross: (e, q) => {
      const z = steer(
        q,
        () => 50,
        w => e.press(w),
      );
      let next = 0;
      let jump = null;
      let err = 0;
      return t => {
        if (!e.kicking) {
          z(t, e.x);
          const n = e.next();
          if (n && n !== jump && n.d - e.me.d < 30) {
            jump = n;
            err = nz() * q.jit * 70 + (rnd() < q.lapse ? 9 : 0);
          }
          if (jump && !jump.done && jump.d - e.me.d < 4.5 - err) {
            e.jump();
            if (!jump.done) err = -99;
          }
        } else if (t >= next) {
          e.tap();
          next = t + (60 / q.taps) * (1 + nz() * 0.15);
        }
      };
    },
    /* reads the three lines ahead and takes the cheapest way through, around rocks, bogs and horses */
    horse: (e, { horse: q }) => {
      const U = 24;
      const K = Math.round((q.ahead * HORSE.speed) / U);
      let to = 1;
      let plan = 0;
      let look = 0;
      let go = 0;
      let gi = 0;
      /* what each stretch of each line would cost */
      const costs = () => {
        const d = e.me.d;
        const C = Array.from({ length: K }, () => [0, 0, 0]);
        while (e.ground[gi] && e.ground[gi].b < d - 20) gi++;
        for (let i = gi; i < e.ground.length; i++) {
          const g = e.ground[i];
          if (g.a > d + K * U) break;
          if (g.b < d || (g.a < d - 4 && g.a === g.b)) continue;
          const last = Math.min(K - 1, Math.floor((g.b - d + 16) / U));
          for (let k = Math.max(0, Math.floor((g.a - d - 16) / U)); k <= last; k++)
            C[k][g.line] +=
              g.kind === 'bog' || g.kind === 'water'
                ? 0.28
                : g.kind === 'black'
                  ? -0.5 * (1.15 - e.legs)
                  : g.kind === 'yellow'
                    ? 0
                    : 1.6;
        }
        for (const h of e.horses) {
          const gap = d - h.d;
          if (!e.off || h.wait) continue;
          if (gap > 0 && gap < 350 && h.v > e.me.v)
            for (let k = Math.max(0, Math.floor((gap - 160) / U)); k < K; k++) C[k][h.line] += 0.35;
          else if (gap <= 0 && gap > -260 && h.v < e.me.v) for (let k = 0; k < K; k++) C[k][h.line] += 0.06;
        }
        return C;
      };
      /* the line to be on next, working back from the furthest stretch */
      const bestLine = C => {
        let best = [0, 0, 0];
        let step = [];
        for (let k = K - 1; k >= 0; k--) {
          const nb = [];
          const st = [];
          for (let l = 0; l < 3; l++) {
            nb[l] = 1e9;
            for (const n of [l, l - 1, l + 1])
              if (n >= 0 && n < 3) {
                const v = (n === l ? C[k][l] : 0.1 + C[k][l] * 0.7 + C[k][n] * 0.6) + best[n];
                if (v < nb[l] - 1e-9) {
                  nb[l] = v;
                  st[l] = n;
                }
              }
          }
          best = nb;
          step = st;
        }
        return step[e.line];
      };
      return t => {
        if (t >= look) {
          look = t + 0.05;
          const line = bestLine(costs());
          if (line !== e.line && !plan) {
            to = line;
            plan = t + Math.max(0, q.lag * 0.35 + nz() * q.jit) + (rnd() < q.lapse ? 0.45 : 0);
          }
        }
        if (plan && t >= plan) {
          if (e.line !== to) e.move(Math.sign(to - e.line));
          plan = 0;
          look = t + 0.12;
        }
        if (t >= go) {
          go = t + 0.25;
          const near = e.near && e.me.d - e.near.d < 400;
          const left = (HORSE.miles * HORSE.mile - e.me.d) / HORSE.speed;
          const wise = !e.on && (e.legs > 0.8 || (near && e.legs > 0.45) || left < 8);
          if ((rnd() > q.surge ? rnd() < 0.12 : wise) && e.legs >= 0.3) e.go();
        }
      };
    },
    /* reads the four lanes ahead and takes the cheapest way through, dives when a sail is close, and gets ready for the wind */
    swim: (e, { swim: q }) => {
      const U = 26;
      const K = Math.round((q.ahead * SWIM.speed) / U);
      let to = 1;
      let plan = 0;
      let look = 0;
      let dive = 0;
      /* what each stretch of each lane would cost. A thing that moves is put where they will meet. */
      const costs = () => {
        const d = e.me.d;
        const C = Array.from({ length: K }, () => [0, 0, 0, 0]);
        for (const g of e.near) {
          if (g.hit || g.x > d + 520) continue;
          let a, b;
          if (g.kind === 'foil') {
            if (g.x > d) continue;
            const s = (d - g.x) / (g.v - SWIM.speed * Math.max(0.5, e.me.v));
            a = d + (s - 0.35) * SWIM.speed;
            b = d + (s + 0.35) * SWIM.speed;
          } else {
            if (g.x + g.len < d) continue;
            const closing = 1 - g.v / SWIM.speed;
            a = d + (g.x - SWIM.body - d) / closing;
            b = d + (g.x + g.len - d) / closing;
          }
          const cost = g.kind === 'pearl' ? -0.4 : g.kind === 'net' || g.kind === 'boat' ? 1.7 : 1.4;
          const last = Math.min(K - 1, Math.floor((b - d + 10) / U));
          for (let k = Math.max(0, Math.floor((a - d - 14) / U)); k <= last; k++) C[k][g.lane] += cost;
        }
        for (let k = 0; k < K; k++) for (let l = 0; l < 4; l++) C[k][l] -= e.flowAt(d + k * U, l) * 0.045 * q.current;
        return C;
      };
      /* the lane to be in next, working back from the furthest stretch */
      const bestLane = C => {
        let best = [0, 0, 0, 0];
        let step = [];
        for (let k = K - 1; k >= 0; k--) {
          const nb = [];
          const st = [];
          for (let l = 0; l < 4; l++) {
            nb[l] = 1e9;
            for (const n of [l, l - 1, l + 1])
              if (n >= 0 && n < 4) {
                const v = (n === l ? C[k][l] : 0.09 + C[k][l] * 0.7 + C[k][n] * 0.6) + best[n];
                if (v < nb[l] - 1e-9) {
                  nb[l] = v;
                  st[l] = n;
                }
              }
          }
          best = nb;
          step = st;
        }
        return step[e.line];
      };
      const close = s =>
        s.kind === 'foil'
          ? s.x < e.me.d && (e.me.d - s.x) / (s.v - SWIM.speed) < 0.75
          : s.x > e.me.d && (s.x - e.me.d) / (SWIM.speed - s.v) < 0.5;
      return t => {
        if (t >= look) {
          look = t + 0.05;
          const C = costs();
          const lane = bestLane(C);
          if (lane !== e.line && !plan) {
            to = lane;
            plan = t + Math.max(0, q.lag * 0.5 + nz() * q.jit) + (rnd() < q.lapse ? 0.5 : 0);
          }
          if (!dive && !e.under) {
            const sail = e.near.some(
              s => !s.hit && ['surf', 'kite', 'foil'].includes(s.kind) && s.lane === e.line && close(s),
            );
            const g = e.gust;
            const n = e.line + (g ? g.way : 0);
            const blow = g && g.t < 0 && g.t > -0.6 && n >= 0 && n < 4 && C.slice(3, 12).some(c => c[n] > 1);
            if (sail || blow) dive = t + Math.max(0.02, q.lag * 0.6 + nz() * q.jit) + (rnd() < q.lapse * 2 ? 0.5 : 0);
          }
        }
        if (dive && t >= dive) {
          e.dive();
          dive = 0;
        }
        if (plan && t >= plan) {
          if (e.line !== to) e.move(Math.sign(to - e.line));
          plan = 0;
          look = t + 0.12;
        }
      };
    },
    /* does each job in turn, and forgets some of the list. Outside, it tries to jump or duck in the middle of the time when that works. */
    bus: (e, { bus: q }) => {
      const knows = new Set(e.today.filter(() => rnd() < q.know ** (e.today.length / 4)));
      let job = -1;
      let at = 0; // when to press next
      let foot = 0;
      let plan = null;
      const late = (secs, t) => t + Math.max(0.05, secs + nz() * q.jit * 2);
      const free = () => [0, 1, 2].filter(i => !e.no.includes(i));
      const any = l => l[Math.floor(rnd() * l.length)];
      const choice = j => {
        if (j.kind === 'feet') return rnd() < q.lapse * 2 && !e.no.length ? 2 - j.right : j.right;
        if (j.kind === 'box') return rnd() < q.watch ? j.right : any(free());
        if (j.kind === 'route') return q.way ?? (rnd() < 0.5 ? 0 : 2);
        if (j.what === 'bag' && !knows.has(j.of[j.right])) return any(free());
        return rnd() < q.lapse ? any(free()) : j.right;
      };
      const tap = t => {
        if (t < at) return;
        e.press((foot = foot ? 0 : 2));
        at = t + (60 / q.taps) * (1 + nz() * 0.2);
      };
      let call = 0;
      const out = t => {
        if (e.sprints()) return tap(t);
        at = 0;
        /* the little brother has stopped. Some people only see that when they cannot go on. */
        if (!e.bro?.stop) call = 0;
        else if (!call) call = late(q.lag * 1.7 + (rnd() < q.lapse * 3 ? 1.6 : 0), t);
        else if (t >= call) {
          e.press(1);
          call = 0;
        }
        /* some people cannot help pressing something on the ice */
        const ice = e.way.find(x => x.kind === 'ice' && !x.by && e.me.d > x.x + 40 && e.me.d < x.x + x.len);
        if (ice && !ice.seen) {
          ice.seen = true;
          if (rnd() < q.lapse * 2) e.press(0);
        }
        const o = e.way.find(x => !x.by && x.x > e.me.d);
        if (!o) return;
        if (!plan || plan.o !== o) plan = { o, err: nz() * q.jit * 1.6, miss: rnd() < q.lapse, seen: 0 };
        if (o.kind === 'ice') {
          return;
        }
        if (plan.miss) return;
        const v = Math.max(0.5, e.me.v) * BUS.run.speed;
        if (o.kind === 'road') {
          if (!plan.seen && o.x - e.me.d < BUS.look.far) plan.seen = late(q.lag + 0.1, t);
          if (plan.seen && t >= plan.seen) e.press(1);
          return;
        }
        const body = BUS.run.body;
        const last = o.x - body;
        const first = o.x + o.len + body - BUS.run.air * v;
        if (e.me.d >= (first + last) / 2 + plan.err * v) {
          e.press(['branch', 'ladder', 'ball', 'gull'].includes(o.kind) ? 2 : 0);
          plan.miss = !!(e.me.air || e.me.low);
        }
      };
      return t => {
        const j = e.job();
        if (j.kind === 'run') return out(t);
        if (e.back > 0) return tap(t);
        if (j.taps) {
          if (job !== e.n) at = t + q.look * 0.8;
          job = e.n;
          return e.lock > 0 ? undefined : tap(t);
        }
        if (e.lock > 0) {
          at = 0;
          return;
        }
        if (!at || job !== e.n) {
          const fresh = job !== e.n;
          job = e.n;
          at = late(
            j.kind === 'teeth'
              ? fresh
                ? 0.5
                : q.brush
              : j.kind === 'list'
                ? q.know
                  ? 0.9 * j.of.length * q.look
                  : BUS.list.least + 0.2
                : q.look *
                  (j.kind === 'box' ? 0.5 : j.kind === 'feet' ? 0.8 : j.what === 'bag' ? 1.15 : e.no.length ? 0.6 : 1),
            t,
          );
          return;
        }
        if (t < at) return;
        at = 0;
        if (j.kind === 'teeth') {
          e.press(foot);
          foot = 2 - foot;
          at = t + Math.max(0.05, q.brush + nz() * q.jit * 0.6);
        } else if (j.kind === 'list') e.press(1);
        else if (j.kind !== 'door') e.press(choice(j));
      };
    },
    /* holds on the way down, lets go on the way up, and trusts the landing ring */
    steam: (e, { steam: q }) => {
      const plan = [];
      const ex = q.lag * q.hills;
      let want = false;
      let miss = 0;
      let turned = 0;
      return t => {
        /* along the platform they tap as fast as they can */
        if (e.sprint()) {
          e.hold = Math.floor((t * q.taps) / 30) % 2 === 0;
          return;
        }
        let w = want;
        if (e.air) {
          const fall = e.vy < 30;
          const over = e.slope(e.d + e.vx * (0.22 + ex)) < -0.12;
          const aim = e.smoke > 0.5 ? null : e.aim; // nobody can see the ring through smoke
          const ring = aim && aim.good;
          if (e.airT < 0.06) w = false;
          else if (aim && aim.smooth && q.hills > 0.3) w = e.hold;
          else if (fall && over) w = true;
          else if (e.hold && aim && !ring && t - turned > 0.3) w = false;
          else if (!e.hold && aim && !ring && fall && t - turned > 0.3 && e.slope(e.d + e.vx * 0.35) < 0) w = true;
        } else w = e.slope(e.d + e.vx * (0.04 + ex)) < -0.05;
        /* they can see a wall. On the ground they hold, and let go just before it. In the air they try not to dive into it. */
        const wall = e.next();
        const away = wall ? (wall.d - e.d) / Math.max(80, e.vx) : 9;
        const low = !e.air || e.y - e.ground(e.d) < 12;
        if (wall && wall.kind === 'bog') {
          if (away < 0.17 + ex) w = false;
        } else if (low && away < 0.75) w = away > 0.17 + ex;
        else if (!low && away < 0.2 + ex) w = false;
        if (w !== want) {
          want = w;
          turned = t;
          if (rnd() < q.lapse) miss = t + 0.4;
          plan.push([t + Math.max(0.02, q.lag + nz() * q.jit), w]);
        }
        while (plan.length && plan[0][0] <= t) {
          const x = plan.shift()[1];
          if (t > miss) e.hold = x;
        }
      };
    },
    tube: (e, { tube: q }) => {
      const rate = q.sprint * (1 + nz() * 0.12);
      let next = 0;
      let act = 0;
      let on = null;
      let wrong = false;
      let seen = 0;
      let busy = 0;
      return t => {
        if (t >= next) {
          e.tap();
          next = t + (((t < busy ? 1.5 : 1) * 60) / rate) * (1 + nz() * 0.25);
        }
        const n = e.next();
        const far = n ? n.x - e.d : 999;
        if (n && n !== on && far < (n.need === 'dodge' ? 150 : n.need === 'shout' ? 330 : 140)) {
          on = n;
          wrong = rnd() < q.lapse;
          act = t + (n.need === 'dodge' ? q.lag * 0.4 : q.lag) + Math.abs(nz()) * q.jit * 1.6;
        }
        if (n && n === on && !act && t - seen > 0.45 && ['jump', 'card'].includes(n.need) && far < 130) act = t + 0.01;
        if (act && t >= act) {
          act = 0;
          seen = t;
          const w = on.need === 'dodge' ? 'dodge' : 'shout';
          if (wrong) {
            wrong = false;
            e.act(w === 'dodge' ? 'shout' : 'dodge');
            act = t + q.lag * 1.1;
          } else if (['early', 'nobody'].includes(e.act(w))) act = t + 0.15;
          busy = t + q.away;
        }
      };
    },
    /* swaps legs just after each foot lands. Only steady hands are played here: with uneven ones this player falls over far sooner than a person does. */
    beach: e => {
      let right = false;
      let down = [1, 1];
      let last = 0;
      let at = 0;
      const swap = t => {
        at = 0;
        last = t;
        right = !right;
        for (const k of ['W', 'O']) e.key(k, !right);
        for (const k of ['Q', 'P']) e.key(k, right);
      };
      return t => {
        if (!last) {
          right = true;
          return swap(t);
        }
        const foot = right ? 0 : 1;
        if (e.feet[foot] && !down[foot] && t - last > 0.18 && !at) at = t + 0.2 + nz() * 0.02;
        down = [...e.feet];
        if ((at && t >= at) || t - last > 1.2) swap(t);
      };
    },
    /* steps on the beat of the group, and is a little late with a new one, although the sign counts down to it. Breathes with the ring. look() gives what is on the screen. */
    vo2: (e, { vo2: q }, look) => {
      let next = 0;
      let left = true;
      let pace = 0;
      let change = 0;
      let off = 1;
      let aim = null;
      return t => {
        const now = look();
        if (now.state === 'rest') {
          pace = 0;
          const b = e.breaths.find(b => b.ok === null);
          if (!b) return;
          if (!aim || aim.b !== b) aim = { b, t: b.t + nz() * (q.jit * 0.8 + 0.03), skip: rnd() < q.lapse };
          if (!aim.skip && now.walk >= aim.t) e.breathe(now.walk);
        } else if (now.state === 'run') {
          const need = now.plan.need;
          if (!pace) pace = need;
          if (need === pace) change = 0;
          else if (!change) change = t + q.lag;
          else if (t >= change) {
            pace = need;
            off = 1 + nz() * q.jit * 0.9;
          }
          if (t < next) return;
          e.tap(left ? 'L' : 'R');
          left = !left;
          next = t + (60 / (pace * off)) * (1 + nz() * q.jit) + (rnd() < q.lapse * 0.05 ? 0.3 : 0);
        }
      };
    },
    /* one press for each green light, in time with the beat, and none for a red one */
    long: (e, q) => {
      const time = k => k * LONG.beat + 0.06 + nz() * q.jit * 2.2 + (rnd() < q.lapse ? 0.5 : 0);
      let k = 1;
      let at = time(k);
      let drink = 0;
      return t => {
        if (e.t >= at) {
          const red = e.red(k) && rnd() > q.lapse * 2;
          if (!e.sign && !red && rnd() > q.lapse * 0.5) e.run();
          at = time(++k);
        }
        if (!e.sign) drink = 0;
        else if (!drink) drink = t + q.lag + 0.4 + Math.abs(nz()) * q.jit * 4 + (rnd() < q.lapse ? 1.3 : 0);
        else if (t >= drink) e.drink();
      };
    },
    lt: (e, q) => {
      const z = steer(
        q,
        () => 50,
        w => e.press(w),
      );
      return t => z(t, e.x);
    },
  };

  /* THE QUICK WAY: the engine alone. most: seconds before giving up. result: [won, a number worth looking at]. */
  const pass = (e, T) => e.end === 'done' && e.score() >= (T.pass || 0);
  const engine = {
    camp: { make: () => WR.makeCamp(), most: 90, late: true, result: e => [pass(e, CAMP), e.score() * 100] },
    mile: { make: () => WR.makeMile(), most: 90, late: true, result: e => [pass(e, MILE), e.score() * 100] },
    two: { make: () => WR.makeTwo(), most: 200, result: e => [e.end === 'done', e.team] },
    ultra: { make: () => WR.makeUltra(), most: 300, result: e => [pass(e, ULTRA), e.score() * 100] },
    oly: { make: () => WR.makeOly(), most: 200, result: e => [e.place() <= (OLY.first ? 1 : 3), e.place()] },
    cross: { make: () => WR.makeCross(), most: 200, result: e => [e.place() <= (CROSS.first ? 1 : 3), e.place()] },
    horse: { make: () => WR.makeHorse(), most: 200, result: e => [e.place() === 1, e.me.done || 200] },
    steam: { make: () => WR.makeSteam(), most: 200, result: e => [e.tt < e.home, e.t] },
    bus: { make: () => WR.makeBus(), most: 120, result: e => [e.end === 'done', e.t] },
    swim: { make: () => WR.makeSwim(), most: 90, result: e => [e.end === 'done', e.t] },
    tube: { make: () => WR.makeTube(), most: 90, result: e => [e.end === 'done', e.leap || 99] },
    beach: {
      make: () => {
        const e = WR.makeBeach();
        e.key = (k, on) => (e.keys[k] = on);
        return e;
      },
      most: 120,
      over: e => e.over || ['still', 'back'].includes(e.stuck()),
      result: e => [e.best >= (BEACH.need || 50), e.best],
    },
  };
  const play = (kind, q) => {
    const { make, most, late, over = e => e.end, result } = engine[kind];
    const e = make();
    const brain = think[kind](e, q);
    for (let t = late ? 0 : dt; !over(e) && t < most + (late ? 0 : dt); t += dt) {
      brain(t);
      e.step(dt, t);
      if (kind === 'two' && e.off) {
        e.off = false;
        e.begin(e.shift + 1);
        t = 0;
      }
    }
    return result(e);
  };
  /* n goes at one challenge. Gives the share won, from 0 to 100, and the middle score. */
  const many = (kind, master, who, n) => {
    seed(kind + master + who);
    WR.setLevel(master ? kind : '');
    try {
      const l = Array.from({ length: n }, () => play(kind, SKILL[who]));
      const mid = l.map(x => x[1]).sort((a, b) => a - b)[n >> 1];
      return [Math.round((l.filter(x => x[0]).length / n) * 100), Math.round(mid * 10) / 10];
    } finally {
      WR.setLevel('');
    }
  };

  /* THE TRAINING SESSIONS, the quick way. Each one goes through a whole session and gives its score, from 0 to 1. */
  const SITTING = {
    lt: q => {
      const e = WR.makeThresh();
      for (let rep = 0; rep < THRESH.reps; rep++) {
        e.begin();
        const brain = think.lt(e, q);
        for (let t = 0; t < THRESH.secs; t += dt) {
          brain(t);
          e.step(dt, rep, t);
        }
        for (let t = 0; t < THRESH.rest; t += dt) e.rest(dt);
      }
      return e.score();
    },
    long: q => {
      const e = WR.makeLong();
      const brain = think.long(e, q);
      let behind = 0;
      for (let done = 0; done < 1;) {
        const v = e.step(dt, behind, done > 0.94);
        done += (dt * v) / LONG.secs;
        behind = Math.min(LONG.wait, Math.max(0, behind + (1 - v) * dt * 24));
        brain(e.t);
      }
      return e.score();
    },
    vo2: q => {
      const T = TRACK;
      const secs = 20;
      const e = WR.makeSession();
      const now = { state: 'run', plan: null, walk: 0 };
      let clock = 0;
      const hands = { ...e, tap: f => e.tap(clock, f) };
      const brain = think.vo2(Object.defineProperty(hands, 'breaths', { get: () => e.breaths }), q, () => now);
      for (let rep = 0; rep < T.reps; rep++) {
        const plan = WR.trackPlan(rep, secs);
        now.state = 'run';
        for (let mine = 0, group = 0, t = 0; mine < 800 && t < 60; t += dt, clock += dt) {
          const p = (now.plan = plan.at(Math.min(t, secs - 0.01)));
          brain(clock);
          e.run(dt, clock, rep, group - mine, p);
          e.grade(dt, p);
          mine += (dt * e.v * p.speed * 800) / secs;
          group = Math.min(800, group + ((dt * p.speed * 800) / secs) * Math.min(1, 0.4 + t * 0.4));
        }
        if (rep === T.reps - 1) break;
        now.state = 'rest';
        e.recover(T.rest - 1.6);
        for (now.walk = 0; now.walk < T.rest - 1.6; now.walk += dt, clock += dt) {
          brain(clock);
          e.rest(dt, now.walk);
        }
      }
      return e.score();
    },
  };
  /* n sessions at one level of training. Gives the average score out of 100. */
  const train = (kind, level, notch, who, n) => {
    seed(kind + who);
    WR.useLevel(kind, level, notch);
    try {
      let all = 0;
      for (let i = 0; i < n; i++) all += SITTING[kind](SKILL[who]);
      return (all / n) * 100;
    } finally {
      WR.setLevel('');
    }
  };
  /* one kind of training from the first block to the last, at the levels the game gives. score: the average. low: the lowest average of any five sessions in a row. */
  const career = (kind, who) => {
    seed(`career ${kind} ${who}`);
    const r = { train: { vo2: 0, long: 0, lt: 0 }, log: [] };
    const all = [];
    while (r.train[kind] < MASTER.max && all.length < 200) {
      const level = WR.levelOfTraining(r, kind);
      WR.useLevel(kind, level, WR.notchOf(r, kind));
      const q = SITTING[kind](SKILL[who]);
      r.train[kind] += WR.boostFor(q);
      r.log.push([kind, 0, Math.round(q * 100), level]);
      all.push(q * 100);
    }
    WR.setLevel('');
    const mean = l => Math.round(l.reduce((a, b) => a + b) / l.length);
    const fives = all.slice(4).map((_, i) => mean(all.slice(i, i + 5)));
    return { n: all.length, score: mean(all), low: Math.min(...fives) };
  };

  /* ON THE SCREEN: what each press is, as a button on the page */
  const button = (id, type) =>
    document
      .getElementById(id)
      .dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1 }));
  const click = id => {
    button(id, 'pointerdown');
    button(id, 'pointerup');
  };
  const pushOrEase = (push, ease) => w => click(w > 0 ? push : ease);
  const lt = { press: pushOrEase('ltPush', 'ltEase') };
  let thumb = false;
  const HANDS = {
    vo2: { tap: f => click(f === 'L' ? 'trL' : 'trR'), breathe: () => click('trL') },
    long: { run: () => click('lrRun'), drink: () => click('lrDrink') },
    lt,
    camp: { ...lt, drink: () => click('ltDrink') },
    mile: { ...lt, kick: () => click('ltDrink') },
    two: { ...lt, swap: () => click('ltDrink') },
    cross: { ...lt, jump: () => click('ltDrink'), tap: () => click('ltPush') },
    ultra: {
      press: pushOrEase('ulPush', 'ulEase'),
      care: w => click({ water: 'ulWater', food: 'ulFood', salt: 'ulSalt', loo: 'ulLoo' }[w]),
    },
    oly: {
      press: pushOrEase('olPush', 'olEase'),
      steer: pushOrEase('olOut', 'olIn'),
      kick: () => click('olKick'),
      tap: f => click(f === 'L' ? 'olEase' : 'olPush'),
    },
    horse: { move: pushOrEase('hoDown', 'hoUp'), go: () => click('hoGo') },
    bus: { press: i => click(['buA', 'buB', 'buC'][i]) },
    swim: { move: pushOrEase('swDown', 'swUp'), dive: () => click('swDive') },
    tube: {
      tap: () => {
        thumb = !thumb;
        click(thumb ? 'tuL' : 'tuR');
      },
      act: w => click(w === 'dodge' ? 'tuDodge' : 'tuShout'),
    },
    steam: { hold: on => button('stHold', on ? 'pointerdown' : 'pointerup') },
    beach: { key: (k, on) => button({ Q: 'beQ', W: 'beW', O: 'beO', P: 'beP' }[k], on ? 'pointerdown' : 'pointerup') },
  };
  /* the engine as a player on the screen knows it: they can see everything, but can only press buttons. Gives back what the last press did. */
  const onScreen = (kind, e) => {
    const hands = HANDS[kind];
    const did = {};
    for (const k of Object.keys(hands))
      if (typeof e[k] === 'function') {
        const real = e[k];
        e[k] = (...a) => (did[k] = real(...a));
      }
    return new Proxy(e, {
      get: (_, k) =>
        k in hands && typeof e[k] !== 'boolean'
          ? (...a) => {
              did[k] = undefined;
              hands[k](...a);
              return did[k];
            }
          : e[k],
      set: (_, k, v) => {
        hands[k](v);
        return true;
      },
    });
  };
  /* plays the session that is on the page. Call it before Start is pressed. text: any words, and different words give a different go. */
  const sit = (kind, who, text) => {
    seed(text);
    const g = WR.session();
    let brain = null;
    let t = 0;
    let shift = 0;
    const frame = () => {
      if (g.over || WR.session() !== g) return;
      requestAnimationFrame(frame);
      if (!g.e || !g.peek) return;
      const now = g.peek();
      if (!brain) {
        seed(text);
        brain = think[kind](onScreen(kind, g.e), SKILL[who], g.peek);
      }
      if (now.state === 'set') return;
      if (kind === 'two' && now.shift !== shift) {
        shift = now.shift;
        t = 0;
      }
      t += dt;
      brain(t);
    };
    requestAnimationFrame(frame);
  };
  return { many, train, career, sit };
})();

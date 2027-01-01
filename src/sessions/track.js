/* THE VO2 MAX SESSION: 3 x 800m with the training group */
import { $, mmss, secsWord } from '../core/tools.js';
import { S, me } from '../core/save.js';
import { fitness, profileOf } from '../core/fitness.js';
import { look } from '../core/looks.js';
import {
  calm,
  drawBreath,
  drawFlow,
  drawMap,
  drawPaceSign,
  drawRunner,
  drawSweat,
  drawTrack,
  fit,
  people,
  poly,
  sag,
} from '../drawing/art.js';
import { beep } from '../sound/sound.js';
import { buildBar, danceBar, floatBar, hushBand, keepPlaying } from '../sound/bands.js';
import { tapeStart } from '../sound/voices.js';
import { COUNT_SECS, countIn, drawCount } from '../sound/countdown.js';
import { animate, go, pct, session } from '../pages/moving.js';
import { stride, tapRate } from '../pages/race.js';
import { CREW } from './crew.js';
import { PX, boostLine, earned, fasterLine, openTrack, payFor, scoreLine, showPic } from './session.js';

/* the group does not run at one speed. A plan is a list of [seconds, what the group does], different every time. speedAt gives the group's speed, where 1 is its average, so a rep always takes the same time. */
export const trackPlan = (rep, secs) => {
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
    )[rep]
      .map(([p, k]) => [p * secs, k === 'steady' || TRACK.does.includes(k) ? k : 'steady'])
      .filter(([, k], n, all) => !n || k !== all[n - 1][1]);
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
export const makeSession = () => {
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
  /* the score has three parts: the rhythm of the group, leaving out a moment for each change of pace, smooth steps, and breathing when there is any */
  e.grade = (dt, now) => {
    easy = now.since < (now.n ? T.grace : 1.5);
    if (easy) return;
    const off = Math.abs(e.cad / now.need - 1);
    e.time += dt;
    e.marks += dt * Math.min(1, Math.max(0, 1 - (off - T.zone) / T.soft));
  };
  e.parts = () => ({
    rhythm: e.time ? e.marks / e.time : 1,
    smooth: e.steps ? Math.min(1, e.smooth / e.steps / 0.9) : 1,
    air: e.done ? e.air / e.done : 1,
  });
  e.score = () => {
    const p = e.parts(),
      [a, b, c] = T.share;
    return T.breath.on ? p.rhythm * a + p.smooth * b + p.air * c : (p.rhythm * a + p.smooth * b) / (a + b);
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
    if (!T.breath.on) return;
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

/* the runner's own VO2 max pace, the same one the shop and profile show, in seconds for one rep */
export const repTime = r => (TRACK.metres / (profileOf(r).lt * 1.09)) * 60;

export const runTrack = g => {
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
      if (group < 800) group = Math.min(800, group + ((dt * plan.speed * 800) / secs) * Math.min(1, 0.4 + spent * 0.4));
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
              ? `${mmss(times[rep - 1])}. You stayed with the group! ${T.breath.on ? 'Now breathe.' : 'Now rest.'}`
              : `${mmss(times[rep - 1])}. That was ${secsWord(d)} behind the group. ${T.breath.on ? 'Now breathe!' : 'Now rest.'}`,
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
              ? T.breath.on
                ? 'Breathe! Tap each time the ring fills the circle.'
                : 'Shake out your legs and get your breath back.'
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
    if (state === 'rest' && T.breath.on) drawBreath(c, w, e.breaths, walk, tm - puff, puffOk);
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
            : T.breath.on
              ? 'Breathe with the ring'
              : 'Have a rest'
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
      k.toggle('flat', state !== 'run' && !(state === 'rest' && T.breath.on));
      k.toggle('bad', state === 'run' && e.maxed);
      k.toggle('due', state === 'run' && oops && f === next);
      k.toggle('dim', state === 'run' && !e.maxed && !oops);
      k.toggle('lit', state === 'run' && !e.maxed && f === next && Math.floor(beat) > hitAt && beat % 1 < 0.5);
      k.toggle('air', state === 'rest' && T.breath.on);
      feet[f].querySelector('b').textContent =
        state === 'rest' && T.breath.on ? 'Breathe' : f === 'L' ? 'Left' : 'Right';
    }
  });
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
    ${p ? `<table class="parts"><tr><th>Skill</th><th>How you did</th></tr><tr><td>Rhythm of the group</td><td><b>${pct(p.rhythm)}</b></td></tr><tr><td>Smooth steps</td><td><b>${pct(p.smooth)}</b>, best run of ${g.e.best}</td></tr>${g.e.airs ? `<tr><td>Breathing</td><td><b>${g.e.air} of ${g.e.airs}</b> on time</td></tr>` : ''}</table><p class="small">Tip: ${g.e.burst ? `your effort hit the maximum. Slow ${TRACK.does.includes('float') ? 'right down when the group eases off' : 'your feet as soon as a surge is over'}, and save something for the ${TRACK.does.includes('float') ? 'surges' : 'next one'}.` : p.air < Math.min(p.rhythm, p.smooth) ? 'in the recovery, tap just as the ring reaches the edge of the circle.' : p.smooth < p.rhythm ? 'tap evenly, as if you were drumming. Let the lights on the feet set the beat.' : p.rhythm < 0.9 ? 'the signs tell you what is next. Change your rhythm as soon as the group does.' : 'that was superb running. Can you build an even longer flow?'}</p>` : ''}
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

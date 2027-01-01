/* THE RACE */
import { $, mmss } from '../core/tools.js';
import { S, me, save } from '../core/save.js';
import { best, course, pacerOf, predict, profileOf, raceTune, sky, strat, weatherCost } from '../core/fitness.js';
import { shownTo, won } from '../core/awards.js';
import { look } from '../core/looks.js';
import {
  box,
  calm,
  drawFinish,
  drawKm,
  drawRunner,
  drawScene,
  drawSick,
  drawSweat,
  drawWeather,
  fit,
  people,
  rnd,
} from '../drawing/art.js';
import { ac, beep, noise, tone } from '../sound/sound.js';
import { hushBand } from '../sound/bands.js';
import { playSong } from '../sound/songs.js';
import { tapeStart } from '../sound/voices.js';
import { COUNT_SECS, countIn, drawCount, hushCount } from '../sound/countdown.js';
import { animate, go, running, session, setRunning, view } from './moving.js';
import { showResult } from '../challenges/beach/page.js';

/* how the taps change the race. adj is seconds gained or lost so far; step returns how fast the runner is moving on screen, where 1 is normal. */
export const raceEnergy = fuel => 100 + FUEL.reduce((s, f) => s + ((fuel[f.id] && f.energy) || 0), 0);
/* steps a minute from the times of the last few taps */
export const tapRate = (taps, now) => {
  while (taps.length && now - taps[0] > 2.4) taps.shift();
  const n = taps.length,
    last = taps[n - 1];
  return n < 2 || now - last > 1.1 ? 0 : 60 / Math.max((last - taps[0]) / (n - 1), now - last, 0.05);
};
/* how far the legs turn in dt. They keep turning at the runner's cadence, and are nudged so that a left tap swings the left leg forward and a right tap the right leg */
export const stride = (e, legs, dt, ago, free) => {
  let turn = (dt * Math.PI * e.legs) / 60;
  if (free && e.cad > 40 && ago < 0.8) {
    const off = (e.foot === 'R' ? 0.5 : 1.5) * Math.PI + ((Math.PI * e.cad) / 60) * ago - legs - turn;
    turn = Math.max(0, turn + Math.atan2(Math.sin(off), Math.cos(off)) * Math.min(1, dt * 6));
  }
  return turn;
};
export const makeEffort = (lt, full = 100) => {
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
export const yuck = () => {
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
export const runRace = () => {
  const r = me();
  if (!r.ready) return go('home');
  const c = course(r),
    tune = raceTune(r),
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
  const race = setRunning({ r, c, tune, t, before, there, award: [], fuel, w, s, swing, spared, effort });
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
  tapeStart('race-' + tune);
  const count = countIn(words => {
    $('shout').textContent = words;
  });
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
      if (p < 1) playSong(tune, tm - READY);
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
  ['buA', 'A'],
  ['buB', 'B'],
  ['buC', 'C'],
  ['swUp', 'U'],
  ['swDown', 'N'],
  ['swDive', 'D'],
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
const footOf = e => ((CHALLENGE[tapping().kind] || {}).keys || FEET)[e.key.toLowerCase()];
const tapKey = e =>
  tapping() &&
  !e.ctrlKey &&
  !e.metaKey &&
  !e.altKey &&
  (footOf(e) || (e.key === ' ' && !(e.target.closest && e.target.closest('button'))));
export const runKeys = e => {
  if (!tapKey(e)) return;
  e.preventDefault();
  const foot = footOf(e);
  if (foot && !e.repeat) tapping().tap(foot);
};
export const runKeysUp = e => {
  if (tapKey(e)) e.preventDefault();
};
$('skip').onclick = () => running && running.skip();

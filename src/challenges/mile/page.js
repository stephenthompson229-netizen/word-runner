/* THE WORLD-CLASS 1500M IN OREGON, for elite runners
   The camp's controls on a floodlit track, but harder: a narrower green zone, wind, and a kick to answer at random times. It pays points for the score. */
import { $, mmss, secsWord } from '../../core/tools.js';
import { S, me, save } from '../../core/save.js';
import { eliteOpen, fitness, keepOld, profileOf } from '../../core/fitness.js';
import { look } from '../../core/looks.js';
import { calm, drawMap, drawRunner, drawSweat, drawTrack, fit, limb, poly, rnd } from '../../drawing/art.js';
import { drawSurgeSign } from '../../drawing/routes.js';
import { beep } from '../../sound/sound.js';
import { hushBand, keepPlaying, songBar, songLen } from '../../sound/bands.js';
import { makeTape } from '../../sound/songs.js';
import { tapeStart, viaTape, warmUp } from '../../sound/voices.js';
import { COUNT_SECS, countIn, drawCount } from '../../sound/countdown.js';
import { PARKSONGS } from '../../sound/tunes.js';
import { animate, go, pct, session, setSession } from '../../pages/moving.js';
import { mileParty, offerKit, setBackTo } from '../../pages/finale.js';
import { scoreLine, showPic } from '../../sessions/session.js';
import { masterEnd } from '../master/page.js';
import { ltWords } from '../camp/page.js';
import { blockGoals, chBuilds, chNeeds, chPic, chTable } from '../needs.js';
import { MILE_LINES, drawKickSign, drawWindSign, mileBend, milePack, milePic } from './show.js';

export const mileOpen = r => eliteOpen(r.train);
export const mileShelf = r => {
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
export const openMile = practice => {
  const r = me();
  if (!r || (!practice && (!mileOpen(r) || (!r.train.mile && !r.owedMile && r.pts < MILE.cost)))) return;
  const g = { practice, kind: 'mile', id: r.id, fun: practice || !!r.train.mile };
  go('home');
  setSession(g);
  go('track');
};

export const makeMile = () => {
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
export const mileBrief = (g, r) => {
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
    setBackTo($('trParty'));
  }
  $('trAgain').onclick = () => openMile(g.practice);
  $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
};

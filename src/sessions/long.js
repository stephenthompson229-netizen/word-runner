/* THE LONG RUN: hold a steady rhythm and drink on time, with three clubmates */
import { $, esc, mmss } from '../core/tools.js';
import { S, me } from '../core/save.js';
import { fitness, profileOf, topOf } from '../core/fitness.js';
import { look } from '../core/looks.js';
import { ROUTES, drawDrinkSign, drawRoute, markAt } from '../drawing/routes.js';
import { box, calm, drawRunner, drawSweat, fit, poly } from '../drawing/art.js';
import { beep } from '../sound/sound.js';
import { hushBand, keepPlaying, popBar } from '../sound/bands.js';
import { tapeStart, warmUp } from '../sound/voices.js';
import { COUNT_SECS, countIn, drawCount } from '../sound/countdown.js';
import { animate, go, nextRoute, pct, session } from '../pages/moving.js';
import { CREW } from './crew.js';
import { PX, SCORED, boostLine, earned, fasterLine, openTrack, payFor, scoreLine, showPic } from './session.js';

/* one light every LONG.beat seconds. rhythm runs from 0 to 1 and sets the speed, where v = 1 is the group's pace. */
export const makeLong = () => {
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
  /* from the second level of training: some lights are red, and those have to be left alone. They are never the first few, and never two in a row. */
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
export const longKm = r => (LONG.mins * profileOf(r).lt * 0.83) / 1000;
const MATES = [
  [CREW[0], 104, 349],
  [CREW[3], 50, 386],
  [CREW[5], -78, 351],
].map(([q, dx, y]) => ({ dx, y, look: q.look }));
export const longBrief = (g, r) => {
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
export const longPack = (c, w, X, ahead, ph, lk, legs, pose, sip) =>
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

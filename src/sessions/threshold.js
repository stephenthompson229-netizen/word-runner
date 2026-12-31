/* THE LACTATE THRESHOLD SESSION
   The player keeps an effort marker in the green zone. Push and Ease off move it, tired legs let it sink, and hills change how hard the same pace feels. Too long above the zone fills the legs with lactate. */
import { $, esc, mmss } from '../core/tools.js';
import { S, me } from '../core/save.js';
import { fitness, paces, profileOf } from '../core/fitness.js';
import { look } from '../core/looks.js';
import { HILLS, drawHillSign, drawRoute, markAt } from '../drawing/routes.js';
import { box, calm, drawSweat, fit, poly } from '../drawing/art.js';
import { beep } from '../sound/sound.js';
import { driveBar, hushBand, keepPlaying } from '../sound/bands.js';
import { tapeStart, warmUp } from '../sound/voices.js';
import { COUNT_SECS, countIn, drawCount } from '../sound/countdown.js';
import { animate, go, pct, session } from '../pages/moving.js';
import { PX, SCORED, boostLine, earned, fasterLine, openTrack, payFor, scoreLine, showPic } from './session.js';
import { longPack } from './long.js';

export const makeThresh = () => {
  const T = THRESH,
    [lo, hi] = T.zone,
    e = { push: T.start, x: T.start, lac: 0, stuck: 0, marks: 0, time: 0, reps: [], hill: 0 };
  const near = () => Math.max(0, 1 - Math.max(0, lo - e.x, e.x - hi) / T.soft);
  /* the hill at this moment: it builds up and dies away over a second */
  e.slope = (rep, t) => T.hills[rep].reduce((s, [a, b, by]) => s + by * Math.max(0, Math.min(1, t - a, b + 1 - t)), 0);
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
export const threshBrief = (g, r) => {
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

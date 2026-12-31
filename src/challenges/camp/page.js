/* THE ALTITUDE CAMP IN KENYA
   The same controls as the threshold session, but one run with six marathon runners, and it can be lost. The runner slows down without a push. Too fast for too long in the thin air and the runner is ill. Too slow and the leaders get away. Miss a drink and the runner has to stop. */
import { $, secsWord } from '../../core/tools.js';
import { S, me, save } from '../../core/save.js';
import { fitness, keepOld, profileOf } from '../../core/fitness.js';
import { look } from '../../core/looks.js';
import { box, calm, drawRunner, drawSick, drawSweat, fit, poly } from '../../drawing/art.js';
import { KENYA, drawDrinkSign, drawHillSign, drawRoute, drawSurgeSign, markAt } from '../../drawing/routes.js';
import { beep } from '../../sound/sound.js';
import { hushBand, keepPlaying, songBar, songLen } from '../../sound/bands.js';
import { makeTape } from '../../sound/songs.js';
import { tapeStart, viaTape, warmUp } from '../../sound/voices.js';
import { COUNT_SECS, countIn, drawCount } from '../../sound/countdown.js';
import { PARKSONGS } from '../../sound/tunes.js';
import { animate, go, pct, session, setSession } from '../../pages/moving.js';
import { offerKit, party, setBackTo } from '../../pages/finale.js';
import { yuck } from '../../pages/race.js';
import { PX, scoreLine, showPic } from '../../sessions/session.js';
import { masterEnd } from '../master/page.js';
import { chBuilds, chNeeds, chPic, chTable, fastGoal } from '../needs.js';

export const campOpen = r => r.races.some(x => x.t < GOAL),
  ltWords = w =>
    ['ltLow', 'ltMid', 'ltHigh', 'ltLacL'].forEach((k, i) => {
      $(k).textContent = w[i];
    });
export const HEROES = LEADERS.map((q, i) => ({
  ...q,
  look: {
    vest: q.vest,
    shorts: SHORTS[0],
    tier: 5,
    shoe: SHOE_COLOURS[(i * 5) % 12][0],
    design: DESIGNS[i],
    fit: 1,
    g: 'm',
    style: i % 2 ? 'fade' : 'short',
    hair: '#151015',
    skin: '#5c3a28',
    skinD: '#452a1c',
    h: i ? 'mid' : 'tall',
    shape: 'slim',
    age: 'adult',
    beard: 'none',
    hips: 'slim',
    bust: 'small',
    ...(q.more === 'jake' ? { ...JAKE_LOOK, shorts: PACER_LOOKS.starbarraclough.shorts } : {}),
  },
}));
const heroPack = (c, w, X, ahead, ph, me, sip) =>
  [
    ...HEROES.map((q, i) => [
      q.y,
      () => {
        const x = X + Math.min(1, w / 700) * q.dx * PX + ahead * PX;
        if (x < -60 || x > w + 60) return;
        drawRunner(c, x, q.y, 1.24, ph + i * 1.7, sip ? { ...q.look, sip } : q.look);
        c.font = '800 15px "Barlow Condensed","Arial Narrow",sans-serif';
        const k = c.measureText(q.tag).width + 14,
          y = 184 - (i % 2) * 24;
        box(c, x - k / 2, y, k, 20, '#150a1be0', 6);
        c.fillStyle = '#fff';
        c.textAlign = 'center';
        c.fillText(q.tag, x, y + 15);
      },
    ]),
    [367, me],
  ]
    .sort((a, b) => a[0] - b[0])
    .forEach(q => q[1]());
let campArt = '';
export const campPic = () => {
  if (!campArt) {
    const v = document.createElement('canvas');
    v.width = 840;
    v.height = 420;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    drawRoute(c, 840, KENYA, 300, 1, 4.42 / KENYA.marks.length);
    heroPack(c, 840, 190, 0, 0.8, () => {});
    campArt = v.toDataURL('image/jpeg', 0.85);
  }
  return `<img src="${campArt}" alt="" style="height:auto;max-width:440px;margin:0 auto;border-radius:10px">`;
};

export const campShelf = r => {
  const open = campOpen(r),
    did = r.train.camp,
    paid = r.owedCamp,
    q = {
      id: 'camp',
      open,
      did,
      paid,
      cost: CAMP.cost,
      rule: `Break ${minutes(GOAL / 60)} in a 5k to unlock`,
      goals: [fastGoal(r)],
    };
  return `<div class="shelf"><h2>Altitude camp in Kenya</h2><p class="small">A trip to Iten, 2,400 metres above sea level. The air is thin there, so your body learns to carry more oxygen. You run with the last three men to hold the marathon world record, and the runners who were second at the 2025 and 2026 London Marathons.</p>${chBuilds(r, 'camp')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="camp" data-id="kenya" ${open && (did || paid || r.pts >= CAMP.cost) ? '' : 'disabled'}>${chPic(r, q, campPic())}${did ? 'Run it again for fun' : 'Train with the marathon stars'}<small>Stay with them to the finish. Go too fast and you will be ill. Go too slowly and you will be dropped. Miss a drink and you will have to stop.</small><small class="good"><b>${did ? 'Done! Your boost is for good' : `Finish it to boost your fitness for good, and win a badge, a Kenya outfit and a party`}</b></small><small class="${paid && !did ? 'junk' : ''}">${!open ? '' : did ? 'Free' : paid ? '<b>Already paid for. Try again</b>' : CAMP.cost + ' points'}</small></button></div></div>`;
};
/* practice is open to everybody and changes nothing. fun: a free run that earns nothing, for practice or once the camp is done. */
export const openCamp = practice => {
  const r = me();
  if (!r || (!practice && (!campOpen(r) || (!r.train.camp && !r.owedCamp && r.pts < CAMP.cost)))) return;
  const g = { practice, kind: 'camp', id: r.id, fun: practice || !!r.train.camp };
  go('home');
  setSession(g);
  go('track');
};
export const makeCamp = () => {
  const T = CAMP,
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
      tilt: 0,
      end: '',
      signs: [],
      sips: 0,
      sign: null,
      last: -9,
    },
    some = ([a, b]) => a + Math.random() * (b - a);
  for (let t = some(T.drink.first); t < T.secs - T.drink.stay - 1; t += some(T.drink.gap)) e.signs.push(t);
  e.offered = e.signs.length;
  /* true for a good drink. A drink with no sign up wastes time, unless it is a second tap by mistake. */
  e.drink = () => {
    if (e.end) return false;
    if (e.sign) {
      e.sign = null;
      e.sips++;
      e.last = e.at;
      return true;
    }
    if (e.at - e.last > 1.2) {
      e.push = Math.max(0, e.push - T.press);
      e.last = e.at;
      e.early = true;
    }
    return false;
  };
  const sum = (t, f) =>
    T.moves.reduce((s, m) => s + (f(m) ? m[2] * Math.max(0, Math.min(1, t - m[0], m[1] + 1 - t)) : 0), 0);
  e.press = way => {
    if (e.end) return false;
    e.push = Math.min(100, Math.max(0, e.push + way * T.press));
    return true;
  };
  e.step = (dt, t) => {
    if (e.end) return;
    e.at = t;
    if (!e.sign && t >= e.signs[0]) e.sign = { until: e.signs.shift() + T.drink.stay };
    if (e.sign && t > e.sign.until) {
      e.sign = null;
      e.end = 'dry';
      return;
    }
    e.push = Math.max(0, e.push - T.tire * dt);
    e.feel = sum(t, () => true);
    e.tilt = sum(t, m => m[3] !== 'surge');
    e.x += (Math.min(100, Math.max(0, e.push + e.feel)) - e.x) * Math.min(1, dt * 6);
    e.strain = Math.max(0, e.strain + dt * (e.x > hi ? 0.08 + (e.x - hi) / 95 : e.x < lo ? -0.12 : -0.05));
    if (e.strain >= 1) {
      e.strain = 1;
      e.end = 'ill';
      return;
    }
    if (e.x > hi) e.gap = Math.max(-4, e.gap - dt * 2.6);
    else if (e.x >= lo) e.gap *= Math.exp(-dt * 0.4);
    else if (t > T.easy) e.gap += dt * (1.2 + (lo - e.x) * 0.11);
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
  e.score = () => (e.time ? e.marks / e.time : 1);
  return e;
};
export const campBrief = (g, r) => {
  const T = CAMP,
    free = g.fun || r.owedCamp;
  ltWords(['Too slow', 'With the leaders', 'Too fast', 'Altitude strain']);
  $('trCv').setAttribute('aria-label', 'Your runner on a red dirt road in Kenya with six marathon runners');
  $('trH').textContent = g.practice ? 'Altitude run practice' : 'Altitude camp in Kenya';
  $('trWhere').textContent = `${KENYA.name}, 2,400m above sea level`;
  $('trShout').textContent = 'Karibu! That means welcome in Swahili.';
  $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
  $('trCard').hidden = false;
  $('trCard').innerHTML =
    `<h2>${T.km} km with the marathon stars</h2><p style="margin:6px 0 12px">These are the last three men to hold the marathon world record, the runners who were second at the 2025 and 2026 London Marathons, and Jake Barraclough, the British runner known online as Ran to Japan. Stay with them all the way to the finish. It takes about a minute to play.</p>${chBuilds(r, 'camp', g.practice)}
    <table><tr><th>Runner</th><th>Marathon</th><th>What he did</th></tr>${LEADERS.map(q => `<tr><td>${q.name}<br><small>${q.from}</small></td><td class="t">${q.time}</td><td>${q.did}</td></tr>`).join('')}</table>
    <p class="small" style="margin:8px 0 12px">Kelvin Kiptum died in February 2024, aged 24. He runs here in his memory. This run is make-believe, and none of these runners is connected with the game.</p>
    <div class="how"><p><b>Stay in the green.</b> Keep the white marker in the green zone, the same as in the threshold run.</p>
    <p style="margin-top:10px"><b>Push (right button)</b> to go faster. <b>Ease off (left button)</b> to slow down.<span class="byKey"> You can use <kbd>→</kbd> or <kbd>J</kbd> to push, and <kbd>←</kbd> or <kbd>F</kbd> to ease off.</span></p>
    <p style="margin-top:10px"><b>Keep pushing.</b> Your runner slows down all the time, so you need about one push a second just to stay level.</p>
    <p style="margin-top:10px"><b>Drink when you see the blue sign.</b> It comes at random times. Press <b>Drink</b><span class="byKey"> (<kbd>↑</kbd> or <kbd>D</kbd>)</span> within ${T.drink.stay} seconds. Miss one and you are dehydrated, and have to stop.</p>
    <p style="margin-top:10px"><b>Watch the road signs.</b> Uphill, ease off. Downhill, push. When the leaders speed up, push to go with them.</p>
    <p style="margin-top:10px"><b>Too fast?</b> Altitude strain builds up. If it fills, you are ill and have to stop.</p>
    <p style="margin-top:10px"><b>Too slow?</b> The leaders pull away. If they get ${T.drop} metres ahead, you are dropped.</p></div>
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and your fitness and points stay the same.' : g.fun ? 'You have already finished this camp, so this run is free and just for fun.' : `${r.owedCamp ? 'You have already paid, so this try is free.' : `It costs ${T.cost} points. If you do not make it, you can try again without paying twice.`}`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Start the run' : `Start the run for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
  $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
  $('trGo').onclick = () => runCamp(g);
  warmUp('race-kenya');
  if (viaTape() && !S.mute) setTimeout(() => makeTape('race-kenya').then(() => warmUp('race-party')), 500);
  const lk = look(r);
  animate(t => {
    const { c, w } = fit($('trCv')),
      X = Math.min(w * 0.3, 340),
      n = KENYA.marks.length;
    drawRoute(c, w, KENYA, t * 170, t, 0.5 / n + ((t % 60) / 60) * (1 - 1 / n));
    heroPack(c, w, X, 0, t * 9, () => drawRunner(c, X, 367, 1.3, t * 9.2, lk));
  });
};
const runCamp = g => {
  const r = me(),
    T = CAMP;
  if (g !== session || g.over || g.tap) return;
  if (!g.fun && !r.owedCamp) {
    if (r.pts < T.cost) return go('shop');
    keepOld(r);
    r.pts -= T.cost;
    r.owedCamp = 1;
    save(r);
  }
  const e = (g.e = makeCamp());
  if (calm) {
    g.over = true;
    e.end = 'done';
    return campEnd(g, true);
  }
  tapeStart('race-kenya');
  const song = PARKSONGS.kenya,
    lk = { ...look(r), track: {} },
    feet = { L: $('ltEase'), R: $('ltPush'), D: $('ltDrink') };
  let sipAt = -9,
    signed = false;
  let state = 'set',
    t = -COUNT_SECS,
    off = 0,
    legs = 0,
    was = 0,
    tilt = 0,
    said = '',
    hush = 0,
    stop = 0,
    stopOff = 0,
    sickX = null,
    seen = -1,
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
      if (e.drink()) {
        sipAt = t;
        beep([520, 660], 'sine', 0.08);
        say('A good drink. Keep pushing!', 1.6);
      } else if (e.early) {
        e.early = false;
        beep([200], 'sine', 0.08);
        say('No drink yet. Wait for the blue sign.', 1.4);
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
    sips: e.sips,
    offered: e.offered,
  });
  const WORDS = { in: 'With the leaders!', low: 'Too slow. Push!', high: 'Too fast. Ease off!' };
  const SIGNS = {
    up: 'Uphill ahead! Ease off in the thin air.',
    down: 'Downhill ahead! Push on to stay in the green.',
    surge: 'The leaders are speeding up! Push to go with them.',
  };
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
      v = 1 + (e.x - e.feel - 50) * 0.003;
      T.moves.forEach((m, i) => {
        if (t > m[0] - 1.6 && t < m[0] + 0.9) {
          sign = m[3];
          if (warned < i) {
            warned = i;
            beep(sign === 'surge' ? [659, 784, 988] : [587, 587], 'triangle', 0.1);
            say(SIGNS[sign], 2.6);
          }
        }
      });
      if (e.sign && !signed) {
        beep([784, 784], 'triangle', 0.1);
        say('Drink sign! Press Drink now.', 2.4);
      }
      signed = !!e.sign;
      const m = Math.round(markAt(KENYA, t / T.secs) - 0.06);
      if (t > 0.9 && t < 1.1) say('Push until you reach the green zone, and keep pushing.', 2);
      else if (t > hush) {
        if (e.strain > 0.6) say('Your head is spinning. Ease off now!', 1.5);
        else if (e.gap > T.drop * 0.5) say('You are losing the leaders. Push!', 1.5);
        else if (m > seen && KENYA.marks[m]) {
          seen = m;
          say(KENYA.marks[m][1], 3.4);
        }
      }
      if (e.end) {
        state = e.end;
        stop = tm;
        stopOff = off;
        $('ltPad').hidden = $('trStop').hidden = true;
        if (state === 'done') {
          say(
            e.score() < (T.pass || 0)
              ? 'You stayed with them, but not for long enough in the green.'
              : 'You did it! You stayed with the marathon stars!',
          );
          beep([523, 659, 784, 1047]);
        } else if (state === 'ill') {
          say(`Oh no! ${r.name} went too fast in the thin air and is ill.`);
          yuck();
        } else if (state === 'dry') {
          say(`${r.name} missed a drink and is dehydrated. Time to stop.`);
          beep([392, 330, 262], 'triangle', 0.2);
        } else {
          say(`The leaders have gone. ${r.name} has been dropped.`);
          beep([392, 330, 262], 'triangle', 0.2);
        }
      }
    }
    const after = stop ? tm - stop : 0;
    if (state === 'done') {
      v = Math.exp(-after / 0.9);
      if (after > 3) {
        g.over = true;
        return (campEnd(g), false);
      }
    } else if (state === 'ill') {
      v *= Math.exp(-dt * 12);
      away += dt * 7;
      if (after > 4) {
        g.over = true;
        return (campEnd(g), false);
      }
    } else if (state === 'dropped' || state === 'dry') {
      v *= Math.exp(-dt * 1.4);
      away += dt * 9;
      if (after > 3.2) {
        g.over = true;
        return (campEnd(g), false);
      }
    }
    if (stop) hushBand(0.6);
    else if (t >= 0) keepPlaying('song', t, songLen(song), 9000, 0.5, songBar('kenya'));
    off += dt * v * 235;
    if (state !== 'set') legs += dt * 9.4 * (state === 'run' ? 1 : v);
    tilt += (((e.tilt * (stop ? 0 : 1)) / 23) * 0.075 - tilt) * Math.min(1, dt * 5);
    const sick = state === 'ill',
      { c, w } = fit($('trCv')),
      X = Math.min(w * 0.3, 340);
    lk.sip = state === 'run' && t - sipAt < 1.5 ? 'water' : null;
    lk.mood = sick ? 'sick' : state === 'dropped' || state === 'dry' || e.strain > 0.55 ? 'weary' : null;
    c.fillStyle = KENYA.sky[0];
    c.fillRect(0, 0, w, 210);
    c.fillStyle = KENYA.verge;
    c.fillRect(0, 210, w, 210);
    c.save();
    c.transform(1, -tilt, 0, 1, 0, tilt * X);
    drawRoute(
      c,
      w,
      KENYA,
      off,
      tm,
      Math.max(0, Math.min(1, (stop ? e.at : t) / T.secs + (stop ? (off - stopOff) / 235 / T.secs : 0))),
    );
    heroPack(
      c,
      w,
      X,
      e.gap + away,
      state === 'set' ? 0.8 : state === 'done' ? legs : tm * 9.4,
      () => {
        c.save();
        if (sick) {
          c.translate(X, 367);
          c.rotate(0.3 * Math.min(1, after * 4));
          c.translate(-X, -367);
        }
        drawRunner(
          c,
          X,
          367,
          1.3,
          sick ? 0.35 : legs,
          lk,
          state === 'set' || (state === 'dry' && after > 1.6) ? 'rest' : state === 'done' && after > 1 ? 'win' : 'run',
        );
        c.restore();
      },
      state === 'run' && t - sipAt > 0.5 && t - sipAt < 1.9 ? 'water' : null,
    );
    c.restore();
    const m = lk.track.mouth.map(z => z / ($('trCv').height / 420));
    if (sick && after > 0.45) {
      sickX = sickX || m;
      drawSick(c, ...sickX, 374, after - 0.45, 0);
    } else if (lk.mood === 'weary') drawSweat(c, m[0], m[1], tm);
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
    const part = Math.min(1, Math.max(0, (stop ? e.at : t) / T.secs));
    box(c, w - 142, 12, 130, 62, '#150a1be0', 12);
    c.fillStyle = '#eaff3d';
    c.textAlign = 'center';
    c.font = '800 38px "Barlow Condensed","Arial Narrow",sans-serif';
    c.fillText((part * T.km).toFixed(1) + ' km', w - 77, 46);
    c.fillStyle = '#fff';
    c.font = '700 14px "Atkinson Hyperlegible",sans-serif';
    c.fillText(`of ${T.km} km`, w - 77, 64);
    if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
    if (sign && !stop) {
      const x = Math.min(w - 66, X + 300);
      if (sign === 'surge') drawSurgeSign(c, x, 134, tm);
      else drawHillSign(c, x, 134, sign === 'up', tm);
    }
    if (e.sign && !stop) {
      const road = Math.min(w - 66, X + 300),
        beside = Math.min(w - 50, road + 112);
      drawDrinkSign(c, beside - road > 92 ? beside : road - 112, 132, (e.sign.until - t) / T.drink.stay, false, tm);
    }
    feet.D.classList.toggle('lit', !!e.sign && !stop);
    feet.D.classList.toggle('due', !!e.sign && !stop);
    const on = state === 'run',
      at = on ? e.where() : '';
    $('ltNeedle').style.left = Math.min(98, Math.max(2, e.x)) + '%';
    feet.R.classList.toggle('lit', at === 'low');
    feet.L.classList.toggle('lit', at === 'high');
    const word = on ? (e.sign ? 'Drink now!' : WORDS[at]) : 'Get ready';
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
            ? `${pct(e.score())} in the green. You need ${pct(T.pass)}`
            : 'Right with the leaders';
    $('ltDist').style.width = part * 100 + '%';
    $('ltDistN').textContent = `${(part * T.km).toFixed(1)} of ${T.km} km`;
    $('ltLac').style.width = e.strain * 100 + '%';
    $('ltLac').className = e.strain > 0.55 ? 'high' : '';
    $('ltLacN').textContent = Math.round(e.strain * 100) + '%';
  });
};
const campEnd = (g, still) => {
  if (g.master) return masterEnd(g, still);
  hushBand();
  const r = S.runners[g.id];
  if (!r) return;
  const e = g.e,
    ok = e.end === 'done',
    p = profileOf(r),
    before = fitness(r),
    el = $('trEnd'),
    won1 = ok && !g.fun && !r.train.camp;
  if (won1) {
    r.train.camp = 1;
    delete r.owedCamp;
    offerKit(r, CAMP_PRIZE);
    save(r);
  }
  if (ok && !g.practice && !still) {
    r.campTop = Math.max(r.campTop || 0, Math.round(e.score() * 100));
    save(r);
  }
  const km = (Math.min(1, e.at / CAMP.secs) * CAMP.km).toFixed(1);
  $('trCard').hidden = $('ltPad').hidden = $('trStop').hidden = true;
  el.innerHTML = ok
    ? `${still ? '' : scoreLine(e.score())}<h2>${still ? 'Altitude camp done!' : 'You stayed with the marathon stars!'}</h2><p>${CAMP.km} km at ${KENYA.name}, 2,400 metres above sea level.${still ? '' : ` Your score is how much of the run you spent in the green zone. You took all ${e.offered} drinks.`}</p>${won1 ? `<div class="big pb">Conditioning boosted!</div>${chTable(p, r)}<p>You are ${secsWord(before - fitness(r))} faster in every race from now on.</p><p><b>You also won the ${CAMP_PRIZE.name} and the ${CAMP_PRIZE.outfit} outfit.</b> The badge is in your awards on the Progress page, and the outfit is under Prizes in the shop.</p>` : `<p><b>${g.practice ? 'That was practice, so nothing has changed.' : 'That one was for fun, so your fitness stays the same.'}</b>${g.practice && !r.train.camp ? ` To get the fitness boost, finish the camp from the shop${campOpen(r) ? '' : `. It unlocks when you break ${GOAL / 60} minutes at a parkrun`}.` : ''}</p>`}`
    : `<h2>${e.end === 'ill' ? 'Too fast! You were ill' : e.end === 'dry' ? 'Dehydrated! You missed a drink' : 'Dropped by the leaders'}</h2><p>You reached <b>${km} of ${CAMP.km} km</b>. ${e.end === 'ill' ? 'The air at 2,400 metres is thin, so going too hard catches you out quickly. Rest, drink some water and try again.' : e.end === 'dry' ? 'It is hot and dry on this road, so missing a drink means you have to stop. Have a rest and plenty of water, then try again.' : 'The leaders got too far ahead, so the training was not finished.'}</p><p>${g.practice ? '' : '<b>No boost this time.</b> '}${g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.'}</p><p class="small">${e.end === 'ill' ? 'Tip: when you see an uphill sign, tap Ease off three or four times.' : e.end === 'dry' ? `Tip: listen for the two beeps and look for the blue sign. You have ${CAMP.drink.stay} seconds to press Drink.` : 'Tip: when the leaders speed up or the road goes downhill, tap Push five or six times.'}</p>`;
  el.innerHTML += `<div class="row" style="justify-content:center">${ok ? `<button class="go" id="trParty">${r.train.camp ? 'Go to the party' : 'See the finish party'}</button>` : ''}${ok && !g.practice ? '' : `<button ${ok ? '' : 'class="go" '}id="trAgain">${ok ? 'Practise again' : 'Try again'}</button>`}<button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
  el.style.pointerEvents = 'none';
  setTimeout(() => (el.style.pointerEvents = ''), 1000);
  el.hidden = false;
  if (ok) beep([523, 659, 784, 1047, 1319]);
  $('trShout').textContent = ok
    ? 'High fives with the marathon stars. Asante sana! That means thank you very much.'
    : 'Even champions have bad days. Tomorrow is a new run.';
  el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  if (ok) $('trParty').onclick = party;
  if (won1) {
    party();
    setBackTo($('trParty'));
  }
  if ($('trAgain')) $('trAgain').onclick = () => openCamp(g.practice);
  $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
};

/* THE TWO-HOUR MARATHON AT MONZA
   The player is one of six pacers in the triangle in front of Eliud Kipchoge. The marker shows how far they are out of their place. Time in place takes seconds off the team's time, and time out of it lets the wind through and adds them.
   There are three shifts of two laps each, with a break between them, as there was in 2017. */
import { $, secsWord } from '../../core/tools.js';
import { S, me, save } from '../../core/save.js';
import { fitness, keepOld, profileOf } from '../../core/fitness.js';
import { look } from '../../core/looks.js';
import { box, calm, fit } from '../../drawing/art.js';
import { beep } from '../../sound/sound.js';
import { hushBand, keepPlaying, songBar, songLen } from '../../sound/bands.js';
import { makeTape } from '../../sound/songs.js';
import { tapeStart, viaTape, warmUp } from '../../sound/voices.js';
import { COUNT_SECS, countIn, drawCount } from '../../sound/countdown.js';
import { PARKSONGS } from '../../sound/tunes.js';
import { animate, go, pct, session, setSession } from '../../pages/moving.js';
import { hms } from '../../pages/profile.js';
import { offerKit, setBackTo, twoParty } from '../../pages/finale.js';
import { showPic } from '../../sessions/session.js';
import { masterEnd } from '../master/page.js';
import { campOpen, ltWords } from '../camp/page.js';
import { chBuilds, chNeeds, chPic, chTable, fastGoal } from '../needs.js';
import { drawMonza, drawRain, drawSwapSign, drawTriangle, drawTwoMap, drawTwoSign } from './show.js';

export const twoTime = r => (r.twoTop ? hms(r.twoTop) : '');
export const twoShelf = r => {
  const T = TWO,
    open = campOpen(r),
    did = r.train.two,
    paid = r.owedTwo,
    q = {
      id: 'two',
      open,
      did,
      paid,
      cost: T.cost,
      rule: `Break ${minutes(GOAL / 60)} in a 5k to unlock`,
      goals: [fastGoal(r)],
    };
  return `<div class="shelf"><h2>The two-hour marathon at Monza</h2><p class="small">In May 2017 Eliud Kipchoge tried to run a marathon in under two hours, on a racing circuit in Italy. He missed it by 25 seconds. This time, you are one of his pacemakers.</p>${chBuilds(r, 'two')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="two" data-id="monza" ${open && (did || paid || r.pts >= T.cost) ? '' : 'disabled'}>${chPic(r, q, twoPic())}${did ? 'Pace him again' : 'Join the triangle'}<small>Hold your place in the triangle of six pacers, swap places on the signal, and shield him from the wind.</small><small class="good"><b>${did ? `Done! Your best team time is ${twoTime(r)}` : `Break two hours together to boost your fitness for good, and win a trophy badge, an outfit, an award ceremony and a party`}</b></small><small class="${paid && !did ? 'junk' : ''}">${!open ? '' : did ? 'Free' : paid ? '<b>Already paid for. Try again</b>' : T.cost + ' points'}</small></button></div></div>`;
};
export const openTwo = practice => {
  const r = me();
  if (!r || (!practice && (!campOpen(r) || (!r.train.two && !r.owedTwo && r.pts < TWO.cost)))) return;
  const g = { practice, kind: 'two', id: r.id, fun: practice || !!r.train.two };
  go('home');
  setSession(g);
  go('track');
};
export const makeTwo = () => {
  const T = TWO,
    [lo, hi] = T.zone,
    all = T.shifts.length * (T.secs - T.easy),
    some = ([a, b]) => a + Math.random() * (b - a),
    e = {
      shift: 0,
      u: 0,
      push: T.start,
      x: T.start,
      hole: 0,
      team: T.from,
      time: 0,
      marks: 0,
      feel: 0,
      end: '',
      sign: null,
      swaps: 0,
      asked: 0,
      last: -9,
      slot: 4,
      was: 4,
      side: 0,
      clock: 0,
    };
  e.begin = n => {
    e.shift = n;
    e.u = 0;
    e.push = e.x = T.start;
    e.hole = Math.min(e.hole, 0.2);
    e.sign = null;
    e.calls = T.swap.when.map(some);
  };
  e.begin(0);
  /* a swap goes to a different place: true if the signal was up. A swap with no signal leaves a hole. */
  e.swap = () => {
    if (e.end) return false;
    if (e.sign) {
      e.was = e.slot;
      e.slot = e.sign.to;
      e.sign = null;
      e.swaps++;
      e.last = e.clock;
      return true;
    }
    if (e.clock - e.last > 1) {
      e.hole = Math.min(0.95, e.hole + 0.15);
      e.last = e.clock;
      e.early = true;
    }
    return false;
  };
  e.press = way => {
    if (e.end) return false;
    e.push = Math.min(100, Math.max(0, e.push + way * T.press));
    return true;
  };
  /* bends are longer on the outside of the triangle and shorter on the inside */
  e.pull = (kind, slot = e.slot) =>
    kind === 'bend'
      ? [-12, 20, -20, 24, -12, -24][slot]
      : kind === 'gust'
        ? [-30, -24, -24, -20, -20, -20][slot]
        : kind === 'fast'
          ? -24
          : 22;
  e.step = dt => {
    if (e.end) return;
    e.clock += dt;
    e.u += dt;
    const u = e.u;
    if (!e.sign && u >= e.calls[0]) {
      e.calls.shift();
      let to;
      do to = Math.floor(Math.random() * 6);
      while (to === e.slot);
      e.sign = { until: u + T.swap.stay, to };
      e.asked++;
    }
    if (e.sign && u > e.sign.until) {
      e.sign = null;
      e.missed = true;
      e.hole += T.swap.hole;
      e.team += T.swap.miss;
    }
    const goal = T.shifts[e.shift].moves.reduce(
      (s, m) => s + e.pull(m[2]) * Math.max(0, Math.min(1, u - m[0], m[1] + 1 - u)),
      0,
    );
    e.feel += (goal - e.feel) * Math.min(1, dt * 5);
    e.push = Math.max(0, e.push - T.tire * T.shifts[e.shift].hard * dt);
    e.x += (Math.min(100, Math.max(0, e.push + e.feel)) - e.x) * Math.min(1, dt * 6);
    const ok = e.x >= lo && e.x <= hi,
      far = ok ? 0 : e.x < lo ? lo - e.x : e.x - hi;
    if (u > T.easy) {
      e.time += dt;
      if (ok) e.marks += dt;
      e.team += (dt / all) * (ok ? -T.gain : T.lose);
      e.hole = Math.max(0, e.hole + dt * (ok ? -0.4 : 0.1 + far / 70));
    }
    if (e.hole >= 1) {
      e.hole = 1;
      e.end = 'lost';
      return;
    }
    if (u >= T.secs) {
      if (e.shift === T.shifts.length - 1) e.end = Math.ceil(e.team) < T.goal ? 'done' : 'late';
      else e.off = true;
    }
  };
  e.where = () => (e.x < lo ? 'low' : e.x > hi ? 'high' : 'in');
  e.score = () => (e.time ? e.marks / e.time : 1);
  e.km = () => {
    const q = T.shifts[e.shift].km;
    return q[0] + (q[1] - q[0]) * Math.min(1, e.u / T.secs);
  };
  return e;
};
let twoArt = '';
export const twoPic = () => {
  if (!twoArt) {
    const v = document.createElement('canvas');
    v.width = 840;
    v.height = 420;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    drawMonza(c, 840, 900, 1, 0.5);
    drawTriangle(c, 840, 0.8, {
      slot: 4,
      from: 4,
      move: 1,
      off: 0,
      legs: 0,
      men: 3,
      gone: 9,
      ok: true,
      clock: '1:59:59',
      rest: true,
    });
    twoArt = v.toDataURL('image/jpeg', 0.85);
  }
  return `<img src="${twoArt}" alt="" style="height:auto;max-width:440px;margin:0 auto;border-radius:10px">`;
};
export const twoBrief = (g, r) => {
  const T = TWO,
    free = g.fun || r.owedTwo;
  ltWords(['Too far back', 'In your place', 'Too far ahead', 'Shield gap']);
  $('trCv').setAttribute(
    'aria-label',
    'Six pacers in a triangle in front of Eliud Kipchoge, behind a pace car on the Monza racing circuit',
  );
  $('trH').textContent = g.practice ? 'Two-hour marathon practice' : 'The two-hour marathon at Monza';
  $('trWhere').textContent = 'Monza, Italy, 5:45am';
  $('trShout').textContent = 'It is nearly dawn, 12°C, with light rain. The pace car is ready.';
  $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
  $('trCard').hidden = false;
  $('trCard').innerHTML =
    `<h2>Help Eliud Kipchoge break two hours</h2><p style="margin:6px 0 12px">On 6 May 2017 three of the best runners in the world tried to run a marathon in under two hours. Six pacers at a time ran in a triangle in front of them, to keep the wind off. A car showed them the clock and drew green laser lines on the road. Eliud Kipchoge ran <b>2:00:25</b>. You have to find those 25 seconds, and one more.</p>${chBuilds(r, 'two', g.practice)}
    <table><tr><th>Runner</th><th>2017</th><th>What happened</th></tr>${TWO_STARS.map(q => `<tr><td style="overflow-wrap:normal">${q.name}<br><small>${q.from}</small></td><td class="t">${q.time}</td><td>${q.did}</td></tr>`).join('')}</table>
    <p class="small" style="margin:8px 0 12px">Your fellow pacers are ${TWO_PACERS.map(q => q.name)
      .join(', ')
      .replace(
        /, ([^,]+)$/,
        ' and $1',
      )}, who all paced on the real day. This run is make-believe, and none of these runners is connected with the game.</p>
    <div class="how"><p><b>Three shifts of two laps.</b> The real pacers ran two laps, had a 30-minute break, and came back. You run at the start, in the middle and at the finish. It takes about a minute.</p>
    <p style="margin-top:10px"><b>Stay on your green spot.</b> Press <b>Push (right button)</b> to move forward and <b>Ease off (left button)</b> to drop back.<span class="byKey"> You can use <kbd>→</kbd> or <kbd>J</kbd> to push, and <kbd>←</kbd> or <kbd>F</kbd> to ease off.</span> You drift back all the time, and faster in each shift.</p>
    <p style="margin-top:10px"><b>Swap when you see the purple sign.</b> Press <b>Swap</b><span class="byKey"> (<kbd>↑</kbd> or <kbd>D</kbd>)</span> within ${T.swap.stay} seconds to change places in the triangle. Miss it and the team loses ${T.swap.miss} seconds.</p>
    <p style="margin-top:10px"><b>Watch the signs.</b> Gusts push you back, and the car can speed up or slow down. On bends it depends on your place: the outside is further to run, so push, and the inside is shorter, so ease off.</p>
    <p style="margin-top:10px"><b>Mind the shield gap.</b> Out of place, you let the wind through. If the gap fills up, you have fallen out of the triangle.</p>
    <p style="margin-top:10px"><b>Watch the team’s finishing time.</b> It starts at 2:00:25. In your place it comes down, and out of it, it goes up. Get it under 2:00:00.</p></div>
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and your fitness and points stay the same.' : g.fun ? `You have already broken two hours, so this is free. Your best team time is ${twoTime(r)}.` : `${r.owedTwo ? 'You have already paid, so this try is free.' : `It costs ${T.cost} points. If you do not make it, you can try again without paying twice.`}`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Start the attempt' : `Start the attempt for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
  $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
  $('trGo').onclick = () => runTwo(g);
  warmUp('race-two');
  if (viaTape() && !S.mute) setTimeout(() => makeTape('race-two').then(() => warmUp('race-twoparty')), 500);
  const lk = { ...look(r), vest: TWO_PACER };
  animate(t => {
    const { c, w } = fit($('trCv'));
    drawMonza(c, w, t * 170, t, 0.1);
    drawTriangle(c, w, t * 0.85, {
      slot: 4,
      from: 4,
      move: 1,
      off: 0,
      legs: t * 8,
      look: lk,
      men: 3,
      gone: 9,
      ok: true,
      clock: '0:00:00',
    });
    drawRain(c, w, t, t * 170);
  });
};
const TWO_SAYS = {
  gust: ['GUST', 'A gust of wind! Push to hold the shield.'],
  fast: ['CAR FASTER', 'The car is speeding up! Push to stay on the laser line.'],
  slow: ['CAR SLOWER', 'The car is slowing. Ease off, or you will hit the lights!'],
};
const runTwo = g => {
  const r = me(),
    T = TWO;
  if (g !== session || g.over || g.tap) return;
  if (!g.fun && !r.owedTwo) {
    if (!campOpen(r) || r.pts < T.cost) return go('shop');
    keepOld(r);
    r.pts -= T.cost;
    r.owedTwo = 1;
    save(r);
  }
  const e = (g.e = makeTwo());
  if (calm) {
    g.over = true;
    e.end = 'done';
    e.team = T.goal - 1;
    return twoEnd(g, true);
  }
  tapeStart('race-two');
  const song = PARKSONGS.two,
    lk = { ...look(r), vest: TWO_PACER, track: {} },
    feet = { L: $('ltEase'), R: $('ltPush'), D: $('ltDrink') };
  let state = 'set',
    t = -COUNT_SECS,
    off = 0,
    legs = 0,
    was = 0,
    said = '',
    hush = 0,
    stop = 0,
    warned = '',
    last = '',
    move = 1,
    rest = 0,
    signed = false,
    men = 3,
    gone = 9,
    told = '',
    out = 0;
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
      if (e.swap()) {
        move = 0;
        beep([520, 780], 'square', 0.06);
        say(`Smooth! You are now ${T.places[e.slot]}.`, 1.6);
      } else if (e.early) {
        e.early = false;
        beep([200], 'sine', 0.08);
        say('Not yet! Wait for the purple sign.', 1.4);
      }
      return;
    }
    if (e.press(foot === 'R' ? 1 : -1)) beep([foot === 'R' ? 260 : 180], 'sine', 0.05);
  };
  g.peek = () => ({
    state,
    t,
    shift: e.shift,
    u: e.u,
    x: e.x,
    feel: e.feel,
    hole: e.hole,
    team: e.team,
    end: e.end,
    sign: !!e.sign,
    slot: e.slot,
    swaps: e.swaps,
    asked: e.asked,
  });
  const WORDS = { in: 'In your place!', low: 'Too far back. Push!', high: 'Too far ahead. Ease off!' },
    drop = (n, words) => {
      if (told.includes(n)) return;
      told += n;
      men = n;
      gone = 0;
      say(words, 3);
    };
  animate(tm => {
    if (g.over) return false;
    const dt = Math.min(0.1, tm - was);
    was = tm;
    t += dt;
    count(tm);
    let sign = null;
    move += dt * 1.7;
    gone += dt;
    if (state === 'set') {
      if (t >= 0) {
        state = 'run';
        say('And they are off! Push up to your green spot.', 2.4);
      }
    } else if (state === 'run') {
      e.step(dt);
      T.shifts[e.shift].moves.forEach((m, i) => {
        if (e.u > m[0] - 1.4 && e.u < m[0] + 0.9) {
          const way = e.pull(m[2]) < 0 ? 1 : -1;
          sign =
            m[2] === 'bend'
              ? [
                  way,
                  'BEND',
                  way < 0
                    ? 'A bend, and you are on the inside. Ease off!'
                    : e.slot === 0 || e.slot === 4
                      ? 'A bend! Push a little to hold the middle.'
                      : 'A bend, and you are on the outside. Push!',
                ]
              : [way, ...TWO_SAYS[m[2]]];
          if (warned !== e.shift + '-' + i) {
            warned = e.shift + '-' + i;
            beep(way > 0 ? [659, 784] : [587, 440], 'triangle', 0.1);
            say(sign[2], 2.2);
          }
        }
      });
      if (e.sign && !signed) {
        beep([988, 1318], 'square', 0.07);
        say(`Swap! Move to ${T.places[e.sign.to].replace(/^(at|on|in) /, '')}.`, 2);
      }
      signed = !!e.sign;
      if (e.missed) {
        e.missed = false;
        beep([240, 200], 'triangle', 0.12);
        say(`Missed the swap! The team loses ${T.swap.miss} seconds.`, 1.8);
      }
      if (e.shift === 1 && e.u > 3 && t > hush)
        drop(1, 'Zersenay Tadese has dropped back. Eliud Kipchoge is on his own now.');
      if (e.shift === 2 && e.u > 7 && t > hush && !told.includes('k')) {
        told += 'k';
        say('Kipchoge is smiling. He always smiles when it hurts!', 2.4);
      }
      if (t > hush) {
        if (e.hole > 0.55) say('The wind is getting through! Back to your green spot!', 1.4);
        else if (e.where() === 'in' && t > hush + 1.2)
          say(
            e.team < T.goal
              ? `On course to break ${g.master ? hms(T.goal) : 'two hours'}. Hold this!`
              : 'Good. The team’s time is coming down.',
            2.2,
          );
      }
      if (e.off) {
        e.off = false;
        state = 'rest';
        rest = 0;
        beep([784, 988]);
        $('ltPad').classList.add('wait');
        say(`Shift ${e.shift + 1} done. Three fresh pacers move in, and you take your 30-minute break.`, 3);
        if (!e.shift) {
          men = 2;
          gone = 0;
          told += 2;
        }
      }
      if (e.end) {
        state = e.end;
        stop = tm;
        $('ltPad').hidden = $('trStop').hidden = true;
        if (state === 'lost') {
          say(`${r.name} has fallen out of the triangle, and the shield is broken.`);
          beep([392, 330, 262], 'triangle', 0.2);
        } else {
          say('The pacers peel away, and Eliud Kipchoge sprints for the line!');
          beep([523, 659, 784]);
        }
      }
    } else if (state === 'rest') {
      rest += dt;
      if (rest > 1.7 && !e.shift && !told.includes('d')) {
        told += 'd';
        say('Lelisa Desisa has dropped back. Two runners are left behind the triangle.', 2.4);
      }
      if (rest >= T.rest) {
        e.begin(e.shift + 1);
        state = 'run';
        $('ltPad').classList.remove('wait');
        say(
          e.shift === T.shifts.length - 1
            ? 'The last two laps! Push up to your spot, and give it everything!'
            : 'You are back in! Push up to your green spot.',
          2,
        );
        beep([660, 880]);
      }
    }
    const after = stop ? tm - stop : 0;
    if (state === 'lost') {
      out -= dt * 34;
      if (after > 3.2) {
        g.over = true;
        return (twoEnd(g), false);
      }
    } else if (stop && after > 5) {
      g.over = true;
      return (twoEnd(g), false);
    }
    if (stop) hushBand(0.6);
    else if (t >= 0) keepPlaying('song', t, songLen(song), 9000, 0.5, songBar('two'));
    const resting = state === 'rest',
      a = T.shifts[e.shift].km[1],
      b = resting ? T.shifts[e.shift + 1].km[0] : a,
      km = resting ? a + (b - a) * Math.min(1, rest / T.rest) : stop && state !== 'lost' ? T.km : e.km(),
      race = Math.max(0, (km / T.km) * e.team),
      fastest = resting ? 3 : 1;
    off += dt * (state === 'set' ? 0 : 250) * fastest * Math.exp(-Math.max(0, after - 1.9) * 2);
    legs += state === 'set' ? 0 : dt * 9.8;
    const { c, w } = fit($('trCv')),
      ok = e.where() === 'in',
      day = Math.min(1, 0.05 + (km / T.km) * 0.95);
    lk.mood = state === 'lost' || e.hole > 0.55 ? 'weary' : null;
    drawMonza(c, w, off, tm, day);
    drawTriangle(c, w, state === 'set' ? 0.8 : tm, {
      slot: e.slot,
      from: e.was,
      move,
      off: stop && state !== 'lost' ? 0 : e.x - 50 + out,
      legs,
      look: lk,
      men,
      gone,
      ok,
      rest: resting,
      sprint: stop && state !== 'lost' ? after : 0,
      clock: hms(race),
    });
    drawRain(c, w, tm, off);
    if (state === 'lost' && after < 0.1) out = 0;
    if (!resting && !stop) drawTwoMap(c, w - 74, 58, e.slot, ok, [hms(Math.ceil(e.team)), 'team’s finish']);
    if (resting) {
      box(c, w / 2 - 150, 104, 300, 62, '#150a1be0', 12);
      c.fillStyle = '#eaff3d';
      c.textAlign = 'center';
      c.font = '800 34px "Barlow Condensed","Arial Narrow",sans-serif';
      c.fillText('30-MINUTE BREAK', w / 2, 137);
      c.fillStyle = '#fff';
      c.font = '700 14px "Atkinson Hyperlegible",sans-serif';
      c.fillText(`The others pace on to ${km.toFixed(1)} km`, w / 2, 156);
    }
    if (stop && state !== 'lost' && after > 1.8) {
      const good = state === 'done';
      box(c, w / 2 - 130, 96, 260, 82, '#0d1f18f0', 12);
      c.fillStyle = good ? '#2bff88' : '#ffb52e';
      c.textAlign = 'center';
      c.font = '800 58px "Barlow Condensed","Arial Narrow",sans-serif';
      c.fillText(hms(Math.ceil(e.team)), w / 2, 148);
      c.fillStyle = '#fff';
      c.font = '700 15px "Atkinson Hyperlegible",sans-serif';
      c.fillText(good ? `${g.master ? hms(T.goal) : 'Two hours'} is broken!` : 'So close!', w / 2, 169);
      if (told.indexOf('f') < 0) {
        told += 'f';
        say(
          good
            ? `They have done it! A marathon in under ${g.master ? hms(T.goal) : 'two hours'}!`
            : `Just outside ${g.master ? hms(T.goal) : 'two hours'}. What a brave attempt!`,
        );
        beep(good ? [523, 659, 784, 1047, 1319] : [523, 494, 440]);
      }
    }
    if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
    if (sign && !stop) drawTwoSign(c, w - 68, 158, sign[0], sign[1], tm);
    if (e.sign && !stop) drawSwapSign(c, w - 184, 152, (e.sign.until - e.u) / T.swap.stay, tm);
    feet.D.classList.toggle('lit', !!e.sign && !stop);
    feet.D.classList.toggle('due', !!e.sign && !stop);
    const on = state === 'run',
      at = on ? e.where() : '';
    $('ltNeedle').style.left = Math.min(98, Math.max(2, e.x)) + '%';
    feet.R.classList.toggle('lit', at === 'low');
    feet.L.classList.toggle('lit', at === 'high');
    const word = on ? (e.sign ? 'Swap now!' : WORDS[at]) : resting ? 'Take a breather' : 'Get ready';
    if (word !== last) {
      $('ltWord').textContent = last = word;
      $('ltWord').classList.toggle('warn', at === 'high' || !!e.sign);
    }
    $('ltRate').textContent =
      `Shift ${e.shift + 1} of ${T.shifts.length}. ${e.team < T.goal ? `Under ${g.master ? hms(T.goal) : 'two hours'}!` : `${Math.max(1, Math.ceil(e.team - T.goal + 0.01))} seconds to find`}`;
    $('ltDist').style.width = (km / T.km) * 100 + '%';
    $('ltDistN').textContent = `${km.toFixed(1)} of ${T.km} km`;
    $('ltLac').style.width = e.hole * 100 + '%';
    $('ltLac').className = e.hole > 0.55 ? 'high' : '';
    $('ltLacN').textContent = Math.round(e.hole * 100) + '%';
  });
};
const twoEnd = (g, still) => {
  if (g.master) return masterEnd(g, still);
  hushBand();
  const r = S.runners[g.id];
  if (!r) return;
  const T = TWO,
    e = g.e,
    ok = e.end === 'done',
    time = Math.ceil(e.team),
    p = profileOf(r),
    before = fitness(r),
    el = $('trEnd'),
    won1 = ok && !g.fun && !r.train.two,
    old = r.twoTop || 0;
  if (ok && !g.practice) {
    r.twoTop = old ? Math.min(old, time) : time;
    if (won1) {
      r.train.two = 1;
      delete r.owedTwo;
      offerKit(r, TWO_PRIZE);
    }
    save(r);
  }
  g.time = time;
  $('trCard').hidden = $('ltPad').hidden = $('trStop').hidden = true;
  $('ltPad').classList.remove('wait');
  const how = still
    ? ''
    : `<table><tr><th>How you did</th><th></th></tr><tr><td>Time in your place</td><td class="t">${pct(e.score())}</td></tr><tr><td>Swaps on time</td><td class="t">${e.swaps} of ${e.asked}</td></tr></table>`;
  el.innerHTML =
    e.end === 'lost'
      ? `<h2>You fell out of the triangle</h2><p>The team reached <b>${e.km().toFixed(1)} of ${T.km} km</b> together. With a hole in the shield, the wind got through and the attempt was over.</p>${g.practice ? '' : '<p><b>No prize this time.</b></p>'}<p>${g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.'}</p><p class="small">Tip: tap Push about once a second just to hold your place. When a gust or an outside bend comes, tap it four or five times more.</p>`
      : `<p>Eliud Kipchoge’s time</p><div class="big time">${hms(time)}</div><h2>${ok ? 'Together, you broke two hours!' : `So close! ${secsWord(time - T.goal + 1)} too slow`}</h2>${how}${ok ? `<p>In 2017 he ran 2:00:25 here at Monza. With you in the triangle, he was ${secsWord(T.from - time)} faster.</p>` : `<p>That is still a great run. To break two hours, stay in your place for about ${pct((T.from - T.goal + 1 + T.lose) / (T.gain + T.lose))} of the time and make every swap.</p>`}${won1 ? `<div class="big pb">You won the trophy!</div>${chTable(p, r)}<p>You are ${secsWord(before - fitness(r))} faster in every race from now on. You also won the <b>${TWO_PRIZE.name}</b> and the <b>${TWO_PRIZE.outfit} outfit</b>, which is under Prizes in the shop.</p>` : g.practice ? `<p><b>That was practice, so nothing has changed.</b>${r.train.two || !ok ? '' : campOpen(r) ? ' To win the trophy, do it from the shop.' : ` The real one in the shop unlocks when you break ${GOAL / 60} minutes at a parkrun.`}</p>` : ok ? `<p>${old && time < old ? `A new best team time! It was ${hms(old)}.` : `Your best team time is ${twoTime(r)}.`}</p>` : `<p>${g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.'}</p>`}${ok ? '<p class="small">The true story: in Vienna in October 2019, Eliud Kipchoge tried again with a new team of pacers and ran 1:59:40. In London in April 2026, Sabastian Sawe ran 1:59:30, the first time under two hours that counts as an official record.</p>' : ''}`;
  el.innerHTML += `<div class="row" style="justify-content:center">${ok ? '<button class="go" id="trParty">Go to the award ceremony</button>' : ''}<button ${ok ? '' : 'class="go" '}id="trAgain">${ok ? 'Pace him again' : 'Try again'}</button><button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
  el.style.pointerEvents = 'none';
  setTimeout(() => (el.style.pointerEvents = ''), 1000);
  el.hidden = false;
  $('trShout').textContent = ok
    ? 'High fives all round the triangle!'
    : 'Eliud Kipchoge did not give up after 2017, and nor should you.';
  el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  if (ok) $('trParty').onclick = () => twoParty(time);
  if (won1) {
    twoParty(time);
    setBackTo($('trParty'));
  }
  $('trAgain').onclick = () => openTwo(g.practice);
  $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
};

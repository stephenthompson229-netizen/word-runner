/* CATCH THE SCHOOL BUS
   Get up at ten past eight, get ready, and be on the bus when it goes at half past. The morning is worked out by makeBus in race.js. Anybody can enter. Until BUS.from it is only in the practice list on the settings page. */
import { $, dayTime, esc, mmss, plural, secsWord } from '../../core/tools.js';
import { me, save } from '../../core/save.js';
import { fitness, profileOf } from '../../core/fitness.js';
import { IS_OPEN } from '../../core/opening.js';
import { look } from '../../core/looks.js';
import { box, fit } from '../../drawing/art.js';
import { beep } from '../../sound/sound.js';
import { hushBand, keepPlaying, songBar, songLen } from '../../sound/bands.js';
import { COUNT_SECS, drawCount } from '../../sound/countdown.js';
import { PARKSONGS } from '../../sound/tunes.js';
import { animate } from '../../pages/moving.js';
import { opensWhen } from '../../pages/soon.js';
import { prizeLook, startParty } from '../../pages/stage.js';
import { levelOf } from '../master/rules.js';
import { chBuilds, chTable } from '../needs.js';
import { OLY_TEXT } from '../olympic/race.js';
import { briefPage, endPage, lineUp, pressed, raceOver, shelfOf, startRace, winPrize } from '../steps.js';
import { cardAt, drawHouse, drawThing } from './house.js';
import { drawBusParty } from './party.js';
import { FIND_SAYS } from './along.js';
import { EXCUSES, broughtWords, excuseBook, gatePic, gateWords, starRow } from './gate.js';
import { MESS_SAYS } from './mess.js';
import { BUS_MOVE, BUS_WORDS, makeBus } from './race.js';
import { busBadge, busX, drawBus, drawBusGone, drawBusMap, drawJobs, drawStreet } from './street.js';

const goes = () => dayTime(BUS.start, BUS.leave * BUS.clock);
export const busTime = r => (r.busBest ? mmss(r.busBest) : '');
export const busShelf = r =>
  shelfOf(r, 'bus', {
    about: `It is the first day back at school! You get up at ${dayTime(BUS.start, 0)}, and the bus goes at ${goes()}. Brush your teeth, get dressed, pack your bag, and run to the bus stop.`,
    place: 'town',
    start: ['Get out of bed', 'Get up again'],
    how: 'Look at the list, remember what goes in your bag, and find it all. Then jump, duck, and stop at the roads on the way to the bus.',
    win: r.train.bus
      ? `You caught the bus!${r.busBest ? ` Your quickest morning is ${busTime(r)}` : ''}${r.busStars ? `. Most stars: ${r.busStars} of 3` : ''}`
      : 'Get there in time to win a golden bus pass and a school uniform. You also get faster for good',
  }) + excuseBook(Math.min(EXCUSES.length, r.busLines || 0));

const PYJAMAS = { id: 'bup', c: '#8a6fd0', d: '#ffe27a', e: '#ffffff', style: 'dots', long: true },
  COATS = {
    rain: { id: 'bur', c: '#24407e', d: '#4c6bb0', style: 'plain', long: true },
    cold: { id: 'buw', c: '#1f2d54', d: '#3a4a7c', style: 'plain', long: true },
  };
/* the runner as they are dressed by now: in pyjamas at first, then in the uniform, and then in a coat */
const dressed = (e, lk) => {
  const on = new Set();
  e.jobs.forEach((q, i) => {
    if (i < e.n || (i === e.n && e.last && e.last[1])) on.add(q.kind === 'feet' ? 'feet' : q.of && q.of[q.right]);
  });
  const { kit } = BUS_PRIZE;
  return {
    ...lk,
    vest: on.has(e.sky) && COATS[e.sky] ? COATS[e.sky] : on.has('blazer') ? BUS_PRIZE.vest : PYJAMAS,
    shorts: on.has('shorts') ? kit.short : { ...PYJAMAS, id: 'buq' },
    socks: on.has('socks') ? kit.sock : null,
    shoe: on.has('feet') ? '#17131f' : on.has('socks') ? '#7b8191' : '#ff9acb',
    hat: !on.has(e.sky)
      ? null
      : e.sky === 'sun'
        ? { style: 'sun', c: '#ffe6a8' }
        : e.sky === 'cold'
          ? { style: 'beanie', c: '#18223f' }
          : null,
  };
};
export const busBrief = (g, r) => {
  const k = (f, n) =>
    `<span><canvas width="152" height="152" data-bu="${f}" aria-hidden="true"></canvas><em>${n}</em></span>`;
  briefPage(g, r, {
    title: 'Catch the School Bus',
    practice: 'School bus practice',
    sees: 'Your runner with a school bag, running along a street of houses to a red double-decker bus',
    where: 'First day back',
    shout: 'The alarm did not go off. Up, up, up!',
    card: `<h2>Be on the bus when it goes</h2><p style="margin:6px 0 12px">You get up at <b>${dayTime(BUS.start, 0)}</b>, and the bus goes at <b>${goes()}</b>. It takes about a minute to play.</p>${chBuilds(r, 'bus', g.practice)}
    <div class="keyTip"><h3>Remember the list!</h3><p>You see what goes in your bag today for only <b>a few seconds</b>. Two of the three things look right, so know <b>exactly</b> what you need. Anything you forget, you have to run back for.</p></div>
    <div class="how"><p><b>1. Brush your teeth.</b><span class="byKey"> Keys: <kbd>←</kbd> and <kbd>→</kbd>.</span> Press left, right, left, right. Too fast, and there is toothpaste everywhere.</p>
    <p style="margin-top:10px"><b>2. Get dressed and pack your bag.</b><span class="byKey"> Keys: <kbd>←</kbd> <kbd>↓</kbd> <kbd>→</kbd>.</span> Tap the right thing out of three. A quick right answer gives you a faster start outside.</p><div class="hoKey buKey">${k('blazer', 'Yes')}${k('pyjama', 'No!')}${k('kit', 'Is it on the list?')}</div>
    <p style="margin-top:10px"><b>3. Coat and shoes.</b> Look out of the window to choose a coat, and put each shoe on the right foot.</p>
    <p style="margin-top:10px"><b>4. Choose your way, and run.</b><span class="byKey"> Keys: <kbd>↑</kbd> to jump, <kbd>↓</kbd> to duck, and the space bar to stop.</span> The park is shorter, but mud holds you up. <b>Jump</b> over puddles, bins and the dog. <b>Duck</b> under branches, ladders and the seagulls, who want your toast. Keep it, and it gives you energy. On <b>ice</b>, touch nothing and slide. At every road, <b>stop and look</b> both ways.</p>
    <p style="margin-top:10px"><b>5. Sprint!</b><span class="byKey"> Keys: <kbd>←</kbd> and <kbd>→</kbd>.</span> When the bus goes past you, press left, right, left, right until you are on it.</p>
    <p style="margin-top:10px"><b>Three stars:</b> be on time, forget nothing, and keep your uniform clean. And be ready for a surprise. Something goes wrong every morning!</p></div>
    <p class="small" style="margin:12px 0 0"><b>On a real road,</b> always stop, look and listen before you cross, and never run out to catch a bus. There will be another one.</p>`,
    won: () =>
      `You have already caught the bus.${r.busBest ? ` Your quickest morning is ${busTime(r)}. Can you beat it?` : ''}`,
    start: ['Get out of bed', 'Get out of bed'],
    run: runBus,
  });
  $('trCard')
    .querySelectorAll('[data-bu]')
    .forEach(v => {
      const c = v.getContext('2d');
      c.lineCap = c.lineJoin = 'round';
      drawThing(c, v.dataset.bu, 76, 78, 1.6);
    });
  const e = makeBus(),
    lk = dressed({ ...e, n: e.jobs.length }, look(r));
  e.bus = undefined; // it is already at the stop
  animate(t => {
    const { c, w } = fit($('trCv')),
      m = e.me,
      was = m.d;
    m.d = (t * 150) % (BUS.run.long - 300);
    if (e.bro) Object.assign(e.bro, { d: m.d - BUS.bro.back, v: 1, finds: [] });
    if (m.d < was) m.air = m.low = 0;
    const o = e.way.find(q => q.kind !== 'road' && q.x + q.len > m.d - 20),
      near = o ? (m.d - o.x + 60) / (o.len + 120) : 0,
      on = near > 0 && near < 1;
    m.air = on && BUS_MOVE[o.kind] === 0 ? BUS.run.air * (1 - near) : 0;
    m.low = on && BUS_MOVE[o.kind] === 2 ? BUS.run.low * (1 - near) : 0;
    drawStreet(c, w, busX(w), e, { look: lk, legs: t * 11, tm: t });
  });
};

/* what is said as each job begins, what its buttons are called, and the words next to them */
const TO_DO = {
    teeth: ['Brush your teeth! Left, right, left, right.', 'Teeth'],
    dress: ['Get dressed! What do you wear to school?', 'Dress'],
    list: ['Quick, look at the list! What do you need today?', 'Bag'],
    bag: ['Pack your bag! Which one was on the list?', 'Bag'],
    coat: ['Look out of the window. Which one do you need?', 'Coat'],
    box: ['Your little brother has hidden your shoe! Watch the boxes.', 'Shoes'],
    feet: ['Which foot does this shoe go on?', 'Shoes'],
    door: ['Have you got everything?', ''],
    route: ['Which way? The park is shorter, but it is very muddy.', ''],
    run: ['Run for the bus!', ''],
  },
  BUS_SAYS = {
    puddle: 'SPLASH! Jump over the puddles.',
    bin: 'Crash! Jump over the bins.',
    dog: 'Woof! The dog wants to play. Jump next time.',
    branch: 'Ouch! Duck under the branches.',
    ladder: 'Clang! Duck under the ladder.',
    mud: 'SPLAT! Jump over the mud.',
    ball: 'Bonk! Duck under the football.',
    gull: 'SQUAWK! The seagull has your breakfast! Duck next time.',
    ice: 'Whoops! On ice, touch nothing.',
    road: 'STOP! The lollipop lady saves you. Always stop and look.',
  },
  NOT_THAT = {
    dress: 'You cannot wear that to school!',
    coat: 'Look at the weather again!',
    mess: 'Not that one! Try again.',
    box: 'Not in there! Your brother is laughing.',
    feet: 'Wrong foot! The buckle goes on the outside.',
  };
const nameOf = q => q.what || q.kind,
  asks = q => (q.kind === 'mess' ? MESS_SAYS[q.id][1] : TO_DO[nameOf(q)][0]);
/* three words for the three buttons. An empty one does nothing in this job. tap: left and right make the runner go faster now. */
const buttons = (q, tap, bro) =>
  tap || q.kind === 'teeth' || q.taps
    ? ['Left', '', 'Right']
    : q.of && q.kind !== 'list'
      ? q.of.map(k => BUS_WORDS[k])
      : q.kind === 'list'
        ? ['', 'Got it!', '']
        : q.kind === 'box'
          ? ['Left box', 'Middle box', 'Right box']
          : q.kind === 'route'
            ? ['Street', '', 'Park']
            : q.kind === 'feet'
              ? ['Left foot', '', 'Right foot']
              : q.kind === 'run'
                ? ['Jump', bro?.stop ? 'Call him!' : bro ? 'Look, hold hands' : 'Stop and look', 'Duck']
                : ['', '', ''];
const runBus = g => {
  const e = startRace(g, makeBus, busEnd);
  if (!e) return;
  const r = me();
  if (!g.practice && !levelOf && r.busMiss >= BUS.kind.from)
    e.wait = Math.min(BUS.kind.most, BUS.kind.secs * (r.busMiss - BUS.kind.from + 1));
  const T = BUS,
    lk = look(r),
    song = PARKSONGS.bus,
    feet = [$('buA'), $('buB'), $('buC')],
    cv = $('trCv');
  let state = 'set',
    t = -COUNT_SECS,
    was = 0,
    legs = 0,
    stop = 0,
    side = -1,
    brush = -1,
    job = -1,
    told = 0,
    shown = '',
    quick = -9, // when `pop` was shown
    pop = '',
    rate = '',
    last = '',
    shift = 0, // how far the picture has moved, so that a little brother who has stopped stays in it
    wide = 400;
  $('trWhere').hidden = true;
  const { say, quiet, count } = lineUp(g, () => t);
  const start = () => {
    job = e.n;
    say(asks(e.job()), 1.6);
  };
  /* i: which button */
  const press = i => {
    if (state !== 'run') return;
    const q = e.job(),
      did = e.press(i);
    if (!did) return;
    if (did === 'shove') {
      side = i - 1;
      beep([i ? 262 : 220], 'triangle', 0.05);
    } else if (did === 'brush') {
      side = i - 1;
      beep([i ? 520 : 440], 'sine', 0.03);
    } else if (did === 'stride') beep([i ? 330 : 294], 'triangle', 0.03);
    else if (did === 'froth') {
      side = i - 1;
      beep([200, 160], 'sine', 0.08);
      say('Splat! Too fast. Toothpaste everywhere!', 1);
    } else if (did === 'jump') beep([380, 560], 'sine', 0.05);
    else if (did === 'duck') beep([420, 280], 'sine', 0.05);
    else if (did === 'look') {
      beep([660, 660], 'sine', 0.09);
      say(`Stop. ${e.bro ? 'Hold his hand. ' : ''}Look left, look right. All clear!`, 1.4);
    } else if (did === 'call') {
      beep([523, 659, 784], 'triangle', 0.07);
      say('“Come ON!” Here he comes.', 1);
    } else if (did === 'no') say('There is no road here. Keep running!', 0.8);
    else if (did === 'slip') return;
    else if (did === 'wrong' && q.what !== 'bag') {
      beep([220, 160], 'triangle', 0.1);
      say(NOT_THAT[nameOf(q)], 1.4);
    } else beep([660, 880], 'sine', 0.05);
  };
  g.tap = foot => {
    const out = e.job().kind === 'run',
      i = { A: 0, B: 1, C: 2, U: out ? 0 : 1, N: out ? 2 : 1 }[foot];
    if (i === undefined) return;
    pressed(feet[i]);
    press(i);
  };
  /* the pictures can be tapped too */
  cv.onpointerdown = ev => {
    const q = e.job();
    if (g.over || !['pick', 'mess', 'box', 'feet', 'route'].includes(q.kind) || ev.button) return;
    const at = cv.getBoundingClientRect(),
      x = ((ev.clientX - at.left) / at.width) * wide;
    const i =
      q.taps || q.kind === 'feet' || q.kind === 'route'
        ? x < wide / 2
          ? 0
          : 2
        : [0, 1, 2].find(n => Math.abs(x - cardAt(wide, n)[0]) < cardAt(wide, n)[1] / 2 + 5);
    if (i !== undefined) press(i);
  };
  g.peek = () => ({
    state,
    t,
    n: e.n,
    job: e.job().kind,
    what: e.job().what,
    right: e.job().right,
    lock: e.lock,
    d: e.me.d,
    end: e.end,
    forgot: [...e.forgot],
    back: e.back,
    sprint: e.sprints(),
    held: e.held,
    mess: e.mess,
    park: e.park,
    snack: e.snack,
    dirt: e.dirt,
    stars: e.stars(),
    bro: e.bro && { stop: !!e.bro.stop, got: [...e.bro.got], ...e.bro.count },
    count: { ...e.count },
  });
  const ROWS = ['Teeth', 'Dress', 'Bag', 'Coat', 'Shoes'],
    rowOf = n => ROWS.indexOf(TO_DO[nameOf(e.jobs[e.jobs[n].kind === 'mess' ? n + 1 : n])][1]);
  animate(tm => {
    if (g.over) return false;
    const dt = Math.min(0.1, tm - was);
    was = tm;
    t += dt;
    count(tm);
    if (state === 'set' && t >= 0) {
      state = 'run';
      start();
    }
    if (state === 'run') {
      e.step(dt);
      if (e.n !== job && !e.end) start();
      for (const q of e.news.splice(0)) {
        const was = e.jobs[e.n];
        if (q === 'right' && was.kind === 'mess') {
          quick = tm + 0.5;
          pop = MESS_SAYS[was.id][2];
          beep([523, 784], 'triangle', 0.08);
        }
        if (FIND_SAYS[q]) {
          beep([587, 494], 'triangle', 0.1);
          say(FIND_SAYS[q][1], 1.6);
        } else if (q === 'alone') {
          beep([262, 220], 'triangle', 0.1);
          say('You cannot leave him! Call him.', 1.4);
        } else if (BUS_SAYS[q]) {
          beep([220, 160, 120], 'triangle', 0.09);
          say(BUS_SAYS[q], 1.4);
        } else if (q === 'forgot') {
          beep([330, 262, 220], 'triangle', 0.12);
          say(
            `Oh no! Back for the ${BUS_WORDS[e.forgot[0]].toLowerCase()}${e.forgot.length > 1 ? ' and more' : ''}. Left, right, left, right!`,
            2,
          );
        } else if (q === 'fetched') {
          const got = e.forgot.length - Math.ceil(e.back / T.forgot.far);
          beep([660, 880], 'sine', 0.06);
          say(`Got the ${BUS_WORDS[e.forgot[got - 1]].toLowerCase()}! ${e.back ? 'And again!' : 'Now go!'}`, 1.1);
        } else if (q === 'quick') {
          quick = tm;
          pop = 'QUICK!';
          beep([880, 1175], 'sine', 0.05);
        } else if (q === 'bus') {
          beep([392, 392], 'square', 0.12);
          say('Beep beep! There is the bus! Left, right, left, right!', 2);
        } else if (q === 'eaten') {
          beep([392, 330, 392], 'triangle', 0.06);
          say(`Munch, munch! That ${e.mess === 'toast' ? 'banana' : 'toast'} gives you energy.`, 1.4);
        } else if (q === 'waits') {
          beep([523, 659], 'square', 0.1);
          say('The driver has seen you running, and is waiting!', 2);
        } else if (q === 'held') {
          beep([523, 659], 'square', 0.1);
          say('Your friend is holding the doors! GO, GO, GO!', 2);
        } else if (q === 'flow') {
          beep([784, 988, 1175], 'sine', 0.05);
          say(`${e.run} clean in a row! You are flying.`, 1.2);
        }
      }
      if (T.leave - e.t < 10 && Math.floor(t * 2) > Math.floor((t - dt) * 2)) beep([880], 'square', 0.05);
      if (e.job().kind === 'run' && quiet() && !e.sprints() && t - told > 5) {
        told = t;
        const left = Math.max(1, Math.round(e.left() / 60));
        say(`${plural(left, 'minute')} until the bus goes!`, 1.2);
      }
      if (e.end) {
        state = e.end;
        stop = tm;
        $('buPad').hidden = $('trStop').hidden = true;
        if (state === 'done') {
          say(
            e.held
              ? `${r.name} squeezed through the doors. WHAT A FINISH!`
              : `${r.name} CAUGHT THE BUS, at ${dayTime(T.start, e.clock())}!`,
          );
          beep([523, 659, 784, 1047, 1319], 'triangle', 0.13);
        } else {
          say('There goes the bus! You will have to walk.');
          beep([392, 330, 262], 'triangle', 0.2);
        }
      }
    }
    const after = stop ? tm - stop : 0,
      gone = state === 'gone';
    if (stop) {
      hushBand(0.5);
      if (after > (gone ? 4.4 : 2.4)) {
        g.over = true;
        cv.onpointerdown = null;
        return (busEnd(g), false);
      }
    } else if (t >= 0) keepPlaying('song', t, songLen(song), 9000, 0.5, songBar('bus'));
    const { c, w } = fit(cv),
      q = e.job(),
      out = q.kind === 'run',
      tap = state === 'run' && (e.back > 0 || e.sprints()),
      on = state === 'run';
    wide = w;
    const lk2 = dressed(e, lk);
    if (gone && after > 0.5) return drawBusGone(c, w, after - 0.5, lk2, e.sky, e.bro);
    brush += (side - brush) * Math.min(1, dt * 18);
    if (out && !stop) legs += dt * (4 + e.me.v * (tap ? 11 : 8));
    if (!out) {
      drawHouse(c, w, e, { look: lk2, tm, side: brush });
      const now = rowOf(e.n);
      drawJobs(
        c,
        10,
        10,
        w - 118,
        ROWS.map((name, i) => [name, ['door', 'route'].includes(q.kind) || i < now ? 2 : i === now ? 1 : 0]),
      );
    } else if (state === 'done' && after > 0.8) {
      /* on the bus, and away */
      const go = after - 0.8;
      drawStreet(
        c,
        w,
        -400,
        { ...e, me: { ...e.me, d: T.run.long - 300 }, way: [], away: true },
        { look: lk2, legs, tm, still: true },
      );
      drawBus(c, busX(w) - 32 + go * go * 300, 396, 1.42, tm, { go: 1, open: 0 });
    } else {
      if (e.bro) {
        const to = 22 + Math.min(80, Math.max(0, e.me.d - e.bro.d - T.bro.back) * 0.6);
        shift += (to - shift) * Math.min(1, dt * 8);
      }
      drawStreet(c, w, busX(w) + shift, e, { look: lk2, legs, tm, still: !!stop });
      drawBusMap(c, 10, 10, w - 118, e);
    }
    if (tm - quick < 0.7 && !out) {
      const k = (tm - quick) / 0.7;
      c.globalAlpha = Math.min(1, 3 - k * 3);
      /* the words for something put right go on the floor, because the next pictures are already there */
      const short = pop === 'QUICK!';
      OLY_TEXT(c, pop, w / 2, short ? 272 - k * 26 : 408, short ? 44 : 30, '#eaff3d', w - 24, '#24102f');
      c.globalAlpha = 1;
    }
    const hot = on && T.leave - e.t < 10;
    box(c, w - 100, 10, 90, 56, hot && (t * 2) % 1 < 0.5 ? '#d3202f' : '#0b2440d8', 12);
    OLY_TEXT(c, dayTime(T.start, state === 'set' ? 0 : e.clock()), w - 55, 42, 34, hot ? '#fff' : '#eaff3d', 80);
    OLY_TEXT(c, `bus ${goes()}`, w - 55, 59, 16, '#fff', 82);
    if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
    /* the buttons change with the job */
    const words = state === 'set' ? buttons(e.jobs[0]) : buttons(q, tap, e.bro),
      held = !out && !tap && on && e.lock > 0,
      next = `${words}|${held}|${e.no}|${out}|${tap}`;
    if (next !== shown) {
      shown = next;
      feet.forEach((b, i) => {
        b.querySelector('b').textContent = words[i];
        b.querySelector('kbd').textContent = (out && !tap ? ['↑', 'space', '↓'] : ['←', '↓', '→'])[i];
        b.classList.toggle('off', !words[i]);
        b.classList.toggle('wait', held);
        b.setAttribute('aria-disabled', !words[i] || held || (e.no.includes(i) && !out));
        b.classList.toggle('none', !out && e.no.includes(i));
      });
      $('buPad').classList.toggle('out', out && !tap);
    }
    /* something that has to be answered now */
    const m = e.me,
      o = on && out && !tap && !m.stuck && !m.wait && e.way.find(x => !x.by && x.x + x.len > m.d - T.run.body),
      far = o ? o.x - m.d : 999,
      calls = on && out && !tap && !!e.bro?.stop,
      due = o && !m.air && !m.low && far < (o.kind === 'road' ? T.look.far : 78) ? BUS_MOVE[o.kind] : -1;
    feet.forEach((b, i) => b.classList.toggle('due', i === due || (i === 1 && calls)));
    const word = !on
      ? 'Get ready'
      : out
        ? tap
          ? 'Sprint! Left, right!'
          : m.stuck
            ? 'Ouch!'
            : m.wait
              ? 'Look both ways'
              : o && o.kind === 'ice' && far < 110
                ? 'Touch nothing!'
                : due >= 0
                  ? ['Jump!', 'Stop and look!', 'Duck!'][due]
                  : calls
                    ? 'Call your brother!'
                    : m.alone
                      ? 'Wait for him!'
                      : 'Run!'
        : tap
          ? 'Run! Left, right!'
          : e.why === 'froth'
            ? 'Wipe it up!'
            : e.why
              ? 'Try again'
              : q.taps
                ? `Left, right! ${Math.max(0, q.taps - q.done)} to go`
                : q.kind === 'teeth'
                  ? `${Math.max(0, T.teeth.strokes - q.done)} to go`
                  : q.kind === 'list'
                    ? 'Remember it all'
                    : q.what === 'bag'
                      ? `${e.bag.length} of ${e.today.length} packed`
                      : q.kind === 'door'
                        ? 'Off you go!'
                        : 'Choose one';
    if (word !== last) {
      $('buWord').textContent = last = word;
      $('buWord').classList.toggle('warn', due >= 0 || calls || !!e.why || m.stuck > 0 || word === 'Touch nothing!');
    }
    const s = `${mmss(Math.ceil(e.left()))} until the bus goes`;
    if (s !== rate) $('buRate').textContent = rate = s;
    $('buTime').style.width = Math.max(0, 1 - e.t / T.leave) * 100 + '%';
  });
};
/* the harder level has pages of its own. These are the parts that are only for the bus. */
export const busMore = {
  brief: () =>
    `<div class="keyTip" style="margin-top:14px"><h3>Bring your little brother!</h3><p>He runs behind you, and stops when he sees something interesting. Then the middle button says <b>Call him!</b> Press it quickly, because you cannot go on without him. At every road, stop, look, and hold his hand.</p></div>`,
  end: (e, r, ok) => {
    const { got, count } = e.bro;
    if (!ok) return `<p><b>Your excuse:</b> “${EXCUSES[Math.floor(Math.random() * EXCUSES.length)]}”</p>`;
    const lost = [e.forgot.length && 'forgetting nothing', e.dirt && 'a clean uniform'].filter(Boolean);
    return `<p class="buRow">${starRow(e.stars())}</p>${lost.length ? `<p>You can still get a star for ${lost.join(', and one for ')}.</p>` : ''}${gatePic(e, prizeLook(r, BUS_PRIZE))}<p>“${gateWords(e)}”</p>${
      got.length
        ? `<p>Your brother has brought <b>${broughtWords(e)}</b>. ${count.waits ? `You had to wait for him ${count.waits > 1 ? 'twice' : 'once'}.` : 'He came every time, as soon as you called.'}</p>`
        : ''
    }`;
  },
};
export const busParty = () => {
  const r = me(),
    has = !!r.train.bus,
    lk = prizeLook(r, BUS_PRIZE);
  startParty({
    label: 'Party on the top deck of the school bus',
    words: has
      ? `“All aboard!” says the driver. ${r.name} made it, and there is a seat for you at the front of the top deck. The golden bus pass is yours!`
      : 'Preview only. Catch the school bus to win the golden bus pass.',
    leave: 'Get off the bus',
    tune: 'busparty',
    draw: (t, beat) => drawBusParty($('finCv'), t, r.name, lk, beat, has),
  });
};
const busEnd = (g, still) => {
  const r = raceOver(g, still);
  if (!r) return;
  const T = BUS,
    e = g.e,
    won = still || e.end === 'done',
    time = e.clock(),
    p = profileOf(r),
    old = r.busBest || 0,
    n = e.count,
    spare = T.leave * T.clock - time;
  const won1 = won && winPrize(g, r);
  const stars = e.stars(),
    lines = Math.min(EXCUSES.length, r.busLines || 0),
    fresh = !won && !g.practice && lines < EXCUSES.length,
    excuse = EXCUSES[fresh ? lines : Math.floor(Math.random() * EXCUSES.length)];
  if (!g.practice && !still) {
    if (won) {
      r.busBest = old ? Math.min(old, time) : time;
      r.busStars = Math.max(r.busStars || 0, stars);
      r.busMiss = 0;
    } else {
      r.busMiss = (r.busMiss || 0) + 1;
      if (fresh) r.busLines = lines + 1;
    }
    save(r);
  }
  const home = e.job().kind !== 'run',
    short = 1 - e.me.d / T.run.long;
  const tip = e.forgot.length
    ? 'say the list out loud while you can see it. Every thing that you forget costs you a run back home'
    : n.froth > 1
      ? 'brush at a steady speed. Too fast, and you have to wipe up the toothpaste'
      : n.wrong > 2
        ? 'look at all three things before you choose. A wrong one costs more time than a good look'
        : home
          ? 'start each job as soon as the last one is done. You can tap the pictures too'
          : n.hits > 3
            ? 'watch the right-hand side of the picture, and jump or duck when the button turns red. On ice, touch nothing'
            : 'you were very close! Put the list away as soon as you know it, and do not wait between jobs';
  endPage(g, {
    won,
    tried: still ? null : { busBest: time },
    html: `${won ? `<div class="olyMedal">${busBadge(true)}</div>` : ''}<h2>${won ? 'You caught the bus!' : !home && short < 0.12 ? 'So close! You missed it by a whisker' : 'You missed the bus'}</h2>${still ? '' : `<p>${won ? (e.held ? `The doors were closing, but a friend held them open. ${esc(r.name)} jumped on with <b>no time to spare</b>!` : `${esc(r.name)} was ready and on the bus in <b>${mmss(time)}</b>, with <b>${spare < 60 ? secsWord(Math.max(1, spare)) : plural(Math.round(spare / 60), 'minute')}</b> to spare.`) : home ? 'It went before you were out of the door.' : `You had <b>${Math.max(1, Math.round(short * 100))}%</b> of the way to go. It is a long walk to school.`}</p>${won ? `<p class="buRow">${starRow(stars)}</p>${gatePic(e, prizeLook(r, BUS_PRIZE))}<p>“${gateWords(e)}”</p>` : ''}<table><tr><td>On time</td><td class="t">${won ? '★' : 'No'}</td></tr><tr><td>Nothing forgotten</td><td class="t">${e.forgot.length ? `${e.forgot.length} forgotten` : home && !won ? 'Not there yet' : '★'}</td></tr><tr><td>Uniform</td><td class="t">${e.dirt ? 'Muddy' : home && !won ? 'Not there yet' : 'Clean ★'}</td></tr><tr><td>Quick answers</td><td class="t">${n.quick}</td></tr><tr><td>Bumps on the way</td><td class="t">${n.hits}</td></tr><tr><td>Breakfast</td><td class="t">${n.ate ? 'Eaten' : e.snack ? 'Not eaten yet' : 'A seagull had it'}</td></tr></table>${e.forgot.length ? `<p>You ran back for: <b>${e.forgot.map(k => BUS_WORDS[k].toLowerCase()).join(', ')}</b>.</p>` : ''}`}
    ${g.practice ? `<p><b>That was practice, so nothing has changed.</b>${IS_OPEN.bus ? (r.train.bus ? '' : ' The real one is in the shop.') : ` The real bus comes soon: ${opensWhen(T).toLowerCase()}.`}</p>` : won1 ? `<div class="big pb">You won the golden bus pass!</div>${chTable(p, r)}<p>You are ${secsWord(p.T - fitness(r))} faster in every race from now on. You also won the <b>${BUS_PRIZE.outfit} outfit</b>, with a striped tie. It is under Prizes in the shop.</p>` : won && !still ? `<p>${old && time < old ? `Your quickest morning yet! It was ${mmss(old)}.` : `Your quickest morning is ${busTime(r)}.`}</p>` : ''}${won ? '' : `<p><b>${fresh ? `Excuse ${lines + 1} of ${EXCUSES.length} for your book` : 'Your excuse'}:</b> “${excuse}”</p>${!g.practice && !levelOf && r.busMiss >= T.kind.from ? '<p>The driver has noticed how hard you are trying, and will <b>wait a little longer</b> for you next time.</p>' : ''}<p><b>What to try next time:</b> ${tip}.</p>`}`,
    shout: won ? 'The doors shut behind you. Phew!' : 'Never mind. There is another bus tomorrow!',
    again: won ? 'Play again' : 'Try again',
    party: busParty,
    toParty: 'Go up to the top deck',
  });
};

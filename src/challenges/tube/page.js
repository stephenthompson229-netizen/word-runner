/* RACE THE TUBE
   A flat-out sprint from one station to the next, to get back on the same train. Tap Run as fast as you can, shout at people who can hear you, and dodge everything else. The race is worked out by makeTube in tube.js. Anybody can enter. Until TUBE.from it is only in the practice list on the settings page. */
import { $, secsWord } from '../../core/tools.js';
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
import { TICK, chBuilds, chTable } from '../needs.js';
import { jakeCalls } from '../ultra/page.js';
import { TU_ART, drawTubeMap, drawTubeParty, drawTubeWorld, makeTube, tuTrain, tuWay, tuX, tubeBadge } from './race.js';
import { OLY_TEXT } from '../olympic/race.js';
import { prizeLook, startParty } from '../../pages/stage.js';
import { briefPage, endPage, freeAgain, lineUp, pressed, raceOver, shelfOf, startRace, winPrize } from '../steps.js';

export const tubeSecs = n => `${(n / 10).toFixed(1)} seconds`,
  tubeOpens = () => {
    const d = new Date(TUBE.from);
    return `${d.getHours() === 12 ? 'midday' : d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} on ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}`;
  };
export const tubeShelf = r => {
  const did = r.train.tube,
    T = TUBE;
  return shelfOf(r, 'tube', {
    about: `Jump off a train at Mansion House, sprint ${T.metres} metres to Cannon Street, and get back on the same train before the doors shut. You have ${T.clock} seconds. It is based on a real race in London.`,
    place: 'london',
    pass: [`${TICK} Open to everybody`, 'You only need the points to enter'],
    start: ['Race the tube', 'Race the tube again'],
    how: 'Tap as fast as you can, shout at the tourists, dodge the suitcases, and run down an escalator that is going the wrong way.',
    win: did
      ? `You beat the tube!${r.tubeBest ? ` Your best time is ${tubeSecs(r.tubeBest)}` : ''}`
      : 'Catch the train to boost your fitness for good, and win a golden train ticket, a rush hour outfit with a head camera, and a party on the train',
  });
};
export const tubeBrief = (g, r) => {
  const T = TUBE,
    k = (f, n) =>
      `<span><canvas width="176" height="184" data-tu="${f}" aria-hidden="true"></canvas><em>${n}</em></span>`;
  briefPage(g, r, {
    title: 'Race the Tube',
    practice: 'Race the Tube practice',
    sees: 'Your runner sprinting along a London street, with a train in the tunnel underneath',
    where: 'London',
    shout: 'Your friend is staying on the train with a camera. You are not.',
    card: `<h2>You against the train</h2><p style="margin:6px 0 12px">The doors open at Mansion House, and you jump off. Get to Cannon Street and back on the <b>same train</b>, through the <b>same doors</b>, in <b>${T.clock} seconds</b>. It takes about 40 seconds to play, flat out.</p>${chBuilds(r, 'tube', g.practice)}
    <div class="keyTip"><h3>Fast thumbs, clear head</h3><p>Hit the two <b>Run</b> buttons as fast as you can, the whole way. But a crash costs you far more than a slow second, so <b>read the signs</b>.</p></div>
    <div class="how"><p><b>1. Tap Run, Run, Run!</b><span class="byKey"> Keys: <kbd>←</kbd> and <kbd>→</kbd>.</span> Use both thumbs. The faster you tap, the faster you go.</p>
    <p style="margin-top:10px"><b>2. Shout at people who can hear you.</b><span class="byKey"> Key: <kbd>↑</kbd>.</span> They leap out of the way.</p><div class="hoKey tuKey">${k('map', 'Shout!')}${k('selfie', 'Shout!')}${k('school', 'Shout!')}</div>
    <p style="margin-top:10px"><b>3. Dodge anything that cannot.</b><span class="byKey"> Key: <kbd>↓</kbd>.</span> Wait until you are close. Shouting does not work on headphones or suitcases!</p><div class="hoKey tuKey">${k('phones', 'Dodge!')}${k('case', 'Dodge!')}${k('wet', 'Dodge!')}</div>
    <p style="margin-top:10px"><b>4. At the gates and at the train, press either one.</b> Both buttons turn into <b>Tap card</b>, and then <b>Jump on!</b></p>
    <p style="margin-top:10px"><b>Clean runs make you faster.</b> Every person and suitcase you get past without a crash adds to your speed. A crash costs you half of it.</p></div>
    <h3 style="margin:16px 0 6px">Somebody really did it</h3><p>In 2014 James Heptonstall got off a Circle line train at Mansion House, while his friend Noel Carroll stayed on board and filmed. He ran ${T.metres} metres, with 75 steps and two sets of ticket gates, and jumped back on at Cannon Street about 80 seconds later. The passengers clapped, and millions of people have watched the film.</p>
    <p class="small" style="margin:12px 0 0"><b>This one is only for the game.</b> Please do not run in stations or on escalators, because you could hurt yourself or somebody else. The stations are simplified, the escalators and the people are made up, and the race is not connected with the real one or with London’s trains.</p>
    `,
    free: () =>
      `You have already beaten the tube, so this is free.${r.tubeBest ? ` Your best time is ${tubeSecs(r.tubeBest)}. Can you beat it?` : ''}`,
    start: ['Get ready at the doors', 'Enter the race'],
    run: runTube,
  });
  $('trCard')
    .querySelectorAll('[data-tu]')
    .forEach((v, i) => {
      const c = v.getContext('2d');
      c.scale(1.15, 1.15);
      c.lineCap = c.lineJoin = 'round';
      TU_ART[v.dataset.tu](
        c,
        v.dataset.tu === 'selfie' ? 84 : v.dataset.tu === 'school' ? 56 : 76,
        152,
        1,
        1.4,
        i * 3 + 1,
      );
    });
  const lk = look(r),
    e = makeTube();
  animate(t => {
    const { c, w } = fit($('trCv')),
      d = 2500 + ((t * 210) % 4600);
    e.d = d;
    e.t = 9 + ((t * 210) % 4600) / 260;
    e.v = 0.95;
    e.things.forEach(n => {
      if (n.x - d < 150 && n.x > d - 40 && !n.done) {
        n.done = 1;
        n.ok = true;
        n.at = e.t;
        if (n.need === 'shout') e.cry = e.t;
        else if (n.need === 'dodge') e.duckAt = t;
      } else if (n.x > d + 500) n.done = 0;
    });
    e.duck = e.duckAt && t - e.duckAt > 0.25 && t - e.duckAt < 0.85 ? 0.85 - (t - e.duckAt) : 0;
    drawTubeWorld(c, w, tuX(w), e, t, { legs: t * 10, look: lk, pose: 'run', words: Math.floor(d / 700) % 4 });
  });
};
const TUBE_WAY = {
  up: 'Up the escalator! People are blocking the fast side.',
  hall: 'Ticket gates ahead. Get your card ready!',
  steps: 'Steps! Keep those legs going.',
  street: 'You are out on the street. SPRINT!',
  stairs: 'Cannon Street! Down the steps!',
  wrong: 'It is going UP! Tap like mad or it will carry you back!',
  plat: 'The platform! Find the yellow doors!',
};
const runTube = g => {
  const e = startRace(g, makeTube, tubeEnd);
  if (!e) return;
  const r = me(),
    T = TUBE;
  const song = PARKSONGS.tube,
    lk = { ...look(r), track: {} },
    feet = { L: $('tuL'), R: $('tuR'), S: $('tuShout'), D: $('tuDodge') };
  let state = 'set',
    t = -COUNT_SECS,
    legs = 0,
    was = 0,
    stop = 0,
    last = '',
    way = 0,
    words = 0,
    ding = 0,
    mode = '',
    ahead = true,
    told = 0,
    rate = '';
  $('trWhere').hidden = true;
  const { say, quiet, count } = lineUp(g, () => t);
  g.tap = foot => {
    if (!feet[foot]) return;
    pressed(feet[foot], 60);
    if (state !== 'run') return;
    if (foot === 'L' || foot === 'R') return void e.tap();
    const k = e.act(foot === 'S' ? 'shout' : 'dodge');
    if (k === 'shout' || k === 'nobody' || k === 'deaf') {
      words = (words + 1) % 4;
      jakeCalls('abcd'[words]);
    }
    if (k === 'shout') beep([660, 880], 'square', 0.05);
    else if (k === 'nobody') say('Nobody there yet. Wait for the sign!', 1);
    else if (k === 'deaf') {
      beep([220, 180], 'triangle', 0.1);
      say(
        e.next() && e.next().kind === 'phones'
          ? 'Headphones! They cannot hear you. DODGE!'
          : 'That cannot hear you. DODGE!',
        1.2,
      );
    } else if (k === 'dodge') beep([300, 460], 'sine', 0.05);
    else if (k === 'card') {
      beep([1320, 1760], 'square', 0.06);
      say('Beep! The gates fly open.', 1.2);
    } else if (k === 'early') say('Not yet! Wait until you are closer.', 0.8);
  };
  g.peek = () => {
    const n = e.next();
    return {
      state,
      t,
      d: e.d,
      v: e.v,
      cad: e.cad,
      flow: e.flow,
      run: e.run || 0,
      end: e.end,
      next: n && { need: n.need, kind: n.kind, far: n.x - e.d },
      way: T.way[tuWay(e.d)][1],
      count: { ...e.count },
    };
  };
  animate(tm => {
    if (g.over) return false;
    const dt = Math.min(0.1, tm - was);
    was = tm;
    t += dt;
    count(tm);
    if (state === 'set') {
      e.first = Math.max(0, Math.min(1, (t + 0.9) * 1.4));
      if (t >= 0) {
        state = 'run';
        say('GO! GO! GO!', 1.2);
      }
    }
    if (state === 'run') {
      e.step(dt);
      const n = tuWay(e.d);
      if (n !== way) {
        if (T.way[n][1] !== T.way[way][1] || T.way[n][1] !== 'street') {
          say(TUBE_WAY[T.way[n][1]], 1.7);
          beep([523, 659], 'triangle', 0.08);
        }
        way = n;
      }
      for (const q of e.news.splice(0)) {
        if (q === 'bump') {
          beep([200, 150, 110], 'sawtooth', 0.09);
          say('CRASH! You lost half your extra speed.', 1.2);
        } else if (q === 'gate') {
          beep([240, 180], 'sawtooth', 0.1);
          say('Clang! You forgot to tap your card.', 1.3);
        } else if (q === 'dodged') beep([520, 780], 'sine', 0.05);
        else if (q === 'past') say('Too far! Back to the yellow doors, and JUMP ON!', 1.2);
        else if (q === 'off') {
          beep([587, 494], 'triangle', 0.2);
          if (quiet(0.6)) say('The train is moving! Race it!', 1.4);
        } else if (q === 'in') {
          beep([494, 587], 'triangle', 0.2);
          say('The train is at Cannon Street. The doors are open!', 1.6);
        }
      }
      const lead = e.d > tuTrain(e.t);
      if (lead !== ahead) {
        ahead = lead;
        if (t > 6 && t < T.train[1] && quiet())
          say(lead ? 'You are in front of the train!' : 'The train is overtaking you, right under your feet!', 1.4);
      }
      if (e.t > T.train[2] - 6 && t > ding) {
        if (!ding) jakeCalls('doors');
        ding = t + (e.t > T.train[2] - 3 ? 0.28 : 0.5);
        beep([1175], 'square', 0.07);
      }
      if (quiet() && t - told > 5) {
        told = t;
        const left = Math.ceil(T.clock - e.clock());
        say(
          e.cad < 240
            ? 'Faster! Use both thumbs!'
            : e.flow >= T.flow[1] - 0.01
              ? 'You are flying! Stay clean!'
              : `${left} seconds until the doors shut!`,
          1.3,
        );
      }
      if (e.end) {
        state = e.end;
        stop = tm;
        $('tuPad').hidden = $('trStop').hidden = true;
        if (state === 'done') {
          say(`${r.name} IS ON THE TRAIN! With ${e.spare().toFixed(1)} seconds to spare!`);
          beep([523, 659, 784, 1047, 1319], 'triangle', 0.13);
        } else {
          say('The doors have shut. The train has gone.');
          beep([392, 330, 262], 'triangle', 0.2);
          jakeCalls('gap');
        }
      }
    }
    const after = stop ? tm - stop : 0;
    if (stop) {
      hushBand(0.5);
      e.t += dt;
      if (after > (state === 'done' ? 3 : 3.4)) {
        g.over = true;
        return (tubeEnd(g), false);
      }
    } else if (t >= 0) keepPlaying('song', t, songLen(song), 9000, 0.5, songBar('tube'));
    const { c, w } = fit($('trCv'));
    if (state === 'run' && t > T.train[0] - 1.2) e.first = Math.max(0, e.first - dt * 1.6);
    e.open = e.t < T.train[1] ? 0 : Math.max(0, Math.min(1, (e.t - T.train[1]) * 1.6, (T.train[2] + 0.25 - e.t) * 3));
    if (state !== 'set')
      legs += dt * (stop ? (state === 'done' ? 9 : 0) : e.v < 0.05 ? 4 : 5 + 8.5 * Math.min(1.2, e.v));
    lk.mood = e.trip > 0 || state === 'gone' ? 'weary' : null;
    drawTubeWorld(c, w, tuX(w), e, tm, {
      legs,
      look: lk,
      pose: state === 'set' ? 'rest' : state === 'gone' && after > 0.5 ? 'rest' : 'run',
      words,
      gone: e.leap && e.open < 0.3 && e.t - e.leap > 0.5,
    });
    const left = stop && state === 'gone' ? 0 : T.clock - e.clock(),
      hot = left < 18 && state === 'run';
    drawTubeMap(c, 10, 10, w - 118, e, tm);
    box(c, w - 100, 10, 90, 56, hot && (tm * 3) % 1 < 0.5 ? '#d3202f' : '#150a1be0', 12);
    OLY_TEXT(
      c,
      (stop && state === 'done' ? e.spare() : Math.max(0, left)).toFixed(left < 10 ? 1 : 0),
      w - 55,
      45,
      38,
      hot ? '#fff' : '#eaff3d',
      80,
    );
    OLY_TEXT(c, stop && state === 'done' ? 'to spare' : 'seconds left', w - 55, 60, 14, '#fff', 82);
    if (e.run > 3 && state === 'run') {
      box(c, 10, 72, 104, 26, '#ff9d2e', 13);
      OLY_TEXT(c, `${e.run} clean!`, 62, 91, 20, '#24102f', 92);
    }
    if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
    const n = state === 'run' ? e.next() : null,
      far = n ? n.x - e.d : 999,
      m = n && (n.need === 'card' || n.need === 'jump') && far < 420 ? n.need : '';
    if (m !== mode) {
      mode = m;
      feet.S.querySelector('b').textContent = m === 'card' ? 'Tap card' : m === 'jump' ? 'Jump on!' : 'Shout';
      feet.D.querySelector('b').textContent = m === 'card' ? 'Tap card' : m === 'jump' ? 'Jump on!' : 'Dodge';
      $('tuPad').classList.toggle('both', !!m);
    }
    const hit = n && (m ? far < T[m][1] : n.need === 'shout' ? far < T.shout[1] : far < 185);
    feet.S.classList.toggle('due', !!hit && (!!m || n.need === 'shout'));
    feet.D.classList.toggle('due', !!hit && (!!m || n.need === 'dodge'));
    const word =
      state !== 'run'
        ? 'Get ready'
        : hit
          ? m === 'card'
            ? 'Tap your card!'
            : m === 'jump'
              ? 'JUMP ON!'
              : n.need === 'shout'
                ? 'SHOUT!'
                : 'DODGE!'
          : e.trip > 0
            ? 'Crash!'
            : e.cad > T.need * 0.95
              ? 'Flying!'
              : e.cad > T.need * 0.7
                ? 'Faster!'
                : 'Run! Run! Run!';
    if (word !== last) {
      $('tuWord').textContent = last = word;
      $('tuWord').classList.toggle('warn', word === 'Crash!');
    }
    $('tuNeedle').style.left = Math.min(98, Math.max(2, (e.cad / T.need) * 85)) + '%';
    const s = `Extra speed from clean running: ${Math.round(e.flow * 100)}%`;
    if (s !== rate) $('tuRate').textContent = rate = s;
  });
};
export const tubeParty = () => {
  const r = me(),
    a = TUBE_PRIZE,
    has = !!r.train.tube;
  const lk = { ...prizeLook(r, a), glasses: null };
  startParty({
    label: 'Party on the train',
    words:
      (has
        ? `${r.name} beat the tube, and won the golden train ticket. All the passengers are dancing!`
        : 'Preview only. Catch the train in Race the Tube to win the golden train ticket.') +
      ' This is a make-believe party for the game.',
    leave: 'This is my stop',
    tune: 'tubeparty',
    loud: 0.55,
    draw: (t, beat) => drawTubeParty($('finCv'), t, r.name, lk, beat, has),
  });
};
const tubeEnd = (g, still) => {
  const r = raceOver(g, still);
  if (!r) return;
  const T = TUBE,
    e = g.e,
    won = still || e.end === 'done',
    time = still ? 0 : Math.max(1, Math.round((e.leap / T.train[2]) * T.clock * 10)),
    p = profileOf(r),
    old = r.tubeBest || 0,
    n = e.count;
  const won1 = won && winPrize(g, r);
  if (!g.practice && won) {
    if (!still) r.tubeBest = old ? Math.min(old, time) : time;
    save(r);
  }
  const short = Math.max(1, Math.round(((T.door - e.d) / (T.door - 330)) * T.metres)),
    beat = still ? 0 : Math.round((n.taps / Math.max(1, e.leap || T.train[2])) * 60);
  const tip =
    n.wrong > 2
      ? 'read the sign before you press. Yellow means shout, and blue means dodge'
      : n.bumps > 2
        ? 'crashes are slowing you down. Tap a little less wildly, and get past everybody cleanly. That makes you faster and faster'
        : beat < 300
          ? 'your running was clean, so now tap faster. Use both thumbs, one on each Run button, and keep going while you shout'
          : 'you were so close! Shout as soon as the sign shows, so that your thumbs are straight back on the Run buttons';
  endPage(g, {
    won,
    html: `${won ? `<div class="olyMedal">${tubeBadge(true)}</div>` : ''}<h2>${won ? 'You beat the tube!' : e.d > 8940 ? 'So close! The doors shut in your face' : 'The train left without you'}</h2>${still ? '' : `<p>${won ? `Back on the same train in <b>${tubeSecs(time)}</b>, with <b>${((T.clock * 10 - time) / 10).toFixed(1)} seconds</b> to spare.` : `You were <b>${short} ${short === 1 ? 'metre' : 'metres'}</b> from the doors.`}</p><table><tr><td>Tapping speed</td><td class="t">${beat} a minute</td></tr><tr><td>Tourists who jumped</td><td class="t">${n.shout}</td></tr><tr><td>Dodges</td><td class="t">${n.dodge}</td></tr><tr><td>Crashes</td><td class="t">${n.bumps}</td></tr><tr><td>Best clean run</td><td class="t">${e.best} in a row</td></tr></table>`}
    ${g.practice ? `<p><b>That was practice, so nothing has changed.</b>${IS_OPEN.tube ? (r.train.tube ? '' : ' The real one is in the shop.') : ` The real race opens at ${tubeOpens()}.`}</p>` : won1 ? `<div class="big pb">You won the golden train ticket!</div>${chTable(p, r)}<p>You are ${secsWord(p.T - fitness(r))} faster in every race from now on. You also won the <b>rush hour outfit</b>, with a head camera. It is under Prizes in the shop.</p>` : won && !still ? `<p>${old && time < old ? `A new best time! It was ${tubeSecs(old)}.` : `Your best time is ${tubeSecs(r.tubeBest)}.`}</p>` : ''}${won ? '' : `<p><b>What to try next time:</b> ${tip}.</p><p>${freeAgain(g)}</p>`}
    `,
    shout: won
      ? 'You collapse on the floor, and the whole carriage claps.'
      : 'Your friend waves from the window. There is always another train!',
    again: won ? 'Race again' : 'Try again',
    party: tubeParty,
    toParty: 'Join the party on the train',
  });
};

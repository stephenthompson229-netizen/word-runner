/* THE NEW YEAR'S SWIM
   From Seasalter to the Old Neptune, a pub on the beach in Whitstable, before it shuts. Change lanes to get round the nets and the boats, dive under the sails, and use the current. The race is worked out by makeSwim in race.js. Anybody can enter. Until SWIM.from it is only in the practice list on the settings page. */
import { $, esc, mmss, plural, secsWord } from '../../core/tools.js';
import { S, me, save } from '../../core/save.js';
import { fitness, profileOf } from '../../core/fitness.js';
import { IS_OPEN } from '../../core/opening.js';
import { look } from '../../core/looks.js';
import { box, fit } from '../../drawing/art.js';
import { beep } from '../../sound/sound.js';
import { hushBand } from '../../sound/bands.js';
import { COUNT_SECS, drawCount } from '../../sound/countdown.js';
import { partySong, playSong, songReady, songWords } from '../../sound/songs.js';
import { animate } from '../../pages/moving.js';
import { opensWhen } from '../../pages/soon.js';
import { prizeLook, startParty } from '../../pages/stage.js';
import { chBuilds, chTable } from '../needs.js';
import { OLY_TEXT } from '../olympic/race.js';
import { briefPage, endPage, lineUp, pressed, raceOver, shelfOf, startRace, winPrize } from '../steps.js';
import { drawSwimParty, drawSwimShut, swimDrink } from './party.js';
import { makeSwim, swimLong, swimWay } from './race.js';
import { SEA_ART, drawNote, drawSung, drawSwim, drawSwimMap, swimBadge, swimX } from './sea.js';

/* the time of day, so many race seconds after the start: 2:41 */
const dayTime = n => {
  const m = Math.floor(SWIM.start + n / 60 + 1e-6);
  return `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')}`;
};
const shutTime = () => dayTime(SWIM.shut * SWIM.clock);
/* what the landlord brings */
const drinkWords = r => (swimDrink(look(r)) === 'ale' ? 'a pint of ale' : 'a big glass of ginger beer');
export const swimTime = r => (r.swimBest ? mmss(r.swimBest) : '');
export const swimShelf = r => {
  const did = r.train.swim;
  return shelfOf(r, 'swim', {
    about: `Swim ${SWIM.metres / 1000} kilometres along the coast, from Seasalter to Whitstable. The Old Neptune is a famous pub right on the beach, and it shuts at ${shutTime()}. It is a lovely sunny day, but the wind is wild.`,
    place: 'coast',
    start: ['Dive in', 'Swim it again'],
    how: 'Swim round the oyster nets and the boats, dive under the windsurfers and the kites, find the lanes where the current helps you, and watch out for the wind.',
    win: did
      ? `You made it to the Neptune in time!${r.swimBest ? ` Your best time is ${swimTime(r)}` : ''}`
      : `Get there in time and the landlord brings you ${drinkWords(r)}. You also boost your endurance for good, and win Neptune’s pearl and a stripy seaside outfit`,
  });
};
export const swimBrief = (g, r) => {
  const k = (f, n) =>
    `<span><canvas width="190" height="190" data-sw="${f}" aria-hidden="true"></canvas><em>${n}</em></span>`;
  briefPage(g, r, {
    title: 'The New Year’s Swim',
    practice: 'New Year’s Swim practice',
    sees: 'Your runner swimming along a sunny beach with colourful huts, past boats and kite surfers',
    where: 'Seasalter, Kent',
    shout: 'The sun is out, the wind is up, and the Neptune is a long way off.',
    card: `<h2>Get to the pub before it shuts</h2><p style="margin:6px 0 12px">Swim from Seasalter to the Old Neptune in Whitstable. You start at <b>${dayTime(0)}</b>, and it shuts at <b>${shutTime()}</b>. In time, and the landlord brings you ${drinkWords(r)}. Too late, and all you get is a glass of water on a bench outside. It takes about a minute to play.</p>${chBuilds(r, 'swim', g.practice)}
    <div class="keyTip"><h3>Look ahead and pick your lane</h3><p>There are <b>four lanes</b> of sea, and there is always a way through. Red arrows on the right show that something fast is coming.</p></div>
    <div class="how"><p><b>1. Swim round nets and boats.</b><span class="byKey"> Keys: <kbd>↑</kbd> and <kbd>↓</kbd>.</span> Press Up to go nearer the beach, and Down to go further out.</p><div class="hoKey swKey">${k('net', 'Oyster net: go round')}${k('boat', 'Sailing boat: go round')}</div>
    <p style="margin-top:10px"><b>2. Dive under anything with a sail, a wing or a kite.</b><span class="byKey"> Key: <kbd>→</kbd> or the space bar.</span> You can go round them too. Diving uses up your breath, and it comes back slowly.</p><div class="hoKey swKey">${k('surf', 'Windsurfer: dive')}${k('kite', 'Kite surfer: changes lane!')}${k('foil', 'Wing foiler: comes from behind!')}</div>
    <p style="margin-top:10px"><b>3. Use the current.</b> In a light lane with yellow arrows it carries you along. In a dark lane with red arrows it holds you back.</p>
    <p style="margin-top:10px"><b>4. Watch the wind.</b> A WIND sign shows which way it is about to push you. Move first, or dive under it.</p>
    <p style="margin-top:10px"><b>5. Grab the pearls.</b> Each one gives you a burst of speed and some breath.</p><div class="hoKey swKey">${k('pearl', 'Pearl: go faster')}</div></div>
    <h3 style="margin:16px 0 6px">It is a real place</h3><img class="realPic" src="old-neptune.jpg?v=1" width="1120" height="630" loading="lazy" alt="The Old Neptune: a white wooden pub with two pointed roofs and dark blue windows, next to the sea"><p class="small" style="margin:0 0 10px">A photo of the real Old Neptune</p><p>The Old Neptune stands right on the beach at Whitstable, in Kent. The sea has knocked it down before: a great storm wrecked it in 1897, and it was put up again with some of the old wood. The town has been famous for its oysters since Roman times.</p>
    <p class="small" style="margin:12px 0 0"><b>This swim is only for the game.</b> Never swim in the sea alone, in strong wind, or after drinking alcohol. The landlord, the race and the opening times are made up, and it is not connected with the real pub. Song: “iPad Eyes” by Hakim Mendjeli.</p>
    `,
    won: () =>
      `You have already made it to the Neptune.${r.swimBest ? ` Your best time is ${swimTime(r)}. Can you beat it?` : ''}`,
    start: ['Go down to the water', 'Enter the swim'],
    run: runSwim,
  });
  $('trCard')
    .querySelectorAll('[data-sw]')
    .forEach((v, i) => {
      const c = v.getContext('2d'),
        f = v.dataset.sw,
        z = { net: 1.3, pearl: 2.8 }[f] || 1.5;
      c.lineCap = c.lineJoin = 'round';
      c.translate(f === 'kite' ? 118 : 95, f === 'net' || f === 'pearl' ? 112 : 165);
      c.scale(z, z);
      SEA_ART[f](c, 1.3, i);
    });
  songReady('swim');
  const lk = look(r),
    e = makeSwim();
  animate(t => {
    const { c, w } = fit($('trCv')),
      d = 900 + ((t * 130) % (swimLong() - 1000)),
      n = e.cols.filter(q => q.x <= d + 150).pop();
    e.me.d = d;
    e.me.row += ((n ? n.line : 1) - e.me.row) * 0.05;
    drawSwim(c, w, swimX(w), e, { look: lk, legs: t * 6, tm: t, still: true });
  });
};
const SWIM_WAY = {
    oysters: 'The oyster beds! There are nets everywhere.',
    huts: 'The beach huts! Here come the windsurfers. DIVE!',
    club: 'The sailing club! Go round the boats.',
    kites: 'Kite corner! Watch which lane they swerve into.',
    town: 'Whitstable! You can see the Neptune. SWIM!',
  },
  SWIM_SAYS = {
    net: 'You are tangled in an oyster net!',
    boat: 'Bump! You swam into a boat.',
    surf: 'A windsurfer ran into you! Dive next time.',
    kite: 'The kite surfer got you! Dive next time.',
    foil: 'The wing foiler caught you from behind!',
  };
const runSwim = g => {
  const e = startRace(g, makeSwim, swimEnd);
  if (!e) return;
  const r = me(),
    T = SWIM,
    BEAT = T.bar / 4,
    lk = { ...look(r) },
    feet = { U: $('swUp'), N: $('swDown'), D: $('swDive') };
  let state = 'set',
    t = -COUNT_SECS,
    legs = 0,
    was = 0,
    stop = 0,
    last = '',
    way = 0,
    told = 0,
    bell = false,
    lead = true,
    rate = '',
    inTime = 0, // moves in time with the song, one after another
    note = -9;
  $('trWhere').hidden = true;
  const { say, quiet, count } = lineUp(g, () => t);
  /* A move on the beat gets a musical note. It is only for fun, and nobody swims faster for it. A finger is usually a little late, and never very early. */
  const moved = () => {
    if (S.mute) return;
    const off = t - Math.round((t - 0.03) / BEAT) * BEAT;
    g.moves++;
    if (Math.abs(off - 0.03) > 0.1) return (inTime = 0);
    g.notes++;
    note = t;
    if (++inTime % 4 === 0 && quiet()) say(`${inTime} moves in time with the music!`, 1.1);
  };
  g.moves = g.notes = 0;
  g.tap = foot => {
    if (!feet[foot]) return;
    pressed(feet[foot]);
    if (state !== 'run') return;
    if (foot === 'D') {
      const k = e.dive();
      if (k === 'dive') {
        moved();
        beep([520, 360, 240], 'sine', 0.06);
      } else if (k === 'empty') {
        beep([200, 170], 'sine', 0.08);
        say('Out of breath! It comes back slowly.', 1.2);
      }
    } else if (e.move(foot === 'U' ? -1 : 1)) {
      moved();
      beep([foot === 'U' ? 420 : 340], 'sine', 0.04);
    }
  };
  g.peek = () => ({
    state,
    t,
    d: e.me.d,
    line: e.line,
    breath: e.breath,
    under: e.under,
    flow: e.flow,
    end: e.end,
    way: T.way[swimWay(e.me.d)][1],
    count: { ...e.count },
  });
  animate(tm => {
    if (g.over) return false;
    const dt = Math.min(0.1, tm - was);
    was = tm;
    t += dt;
    count(tm);
    if (state === 'set' && t >= 0) {
      state = 'run';
      say('SPLASH! It is freezing! Swim!', 1.8);
    }
    if (state === 'run') {
      e.step(dt);
      const n = swimWay(e.me.d);
      if (n !== way) {
        way = n;
        beep([523, 659], 'triangle', 0.09);
        say(SWIM_WAY[T.way[n][1]], 2);
      }
      for (const q of e.news.splice(0)) {
        if (SWIM_SAYS[q]) {
          beep([220, 160, 120], 'triangle', 0.09);
          say(SWIM_SAYS[q], 1.3);
        } else if (q === 'pearl') {
          beep([784, 988, 1319], 'sine', 0.05);
          if (quiet(0.4)) say('A pearl! Go, go, go!', 0.9);
        } else if (q === 'wind') {
          beep([300, 380, 300], 'sine', 0.1);
          say(`Here comes the wind! It will push you ${e.gust.way > 0 ? 'out to sea' : 'towards the beach'}.`, 1.4);
        } else if (q === 'blown') say('Whoosh! The wind pushed you over a lane.', 1.1);
        else if (q === 'ducked') say('You dived under the wind. Clever!', 1.1);
        else if (q === 'behind') {
          beep([880, 880], 'square', 0.07);
          say('A wing foiler is right behind you! Move or dive!', 1.5);
        } else if (q === 'flow') {
          beep([784, 988, 1175], 'sine', 0.05);
          say(`${e.run} clean in a row! You are gliding along.`, 1.3);
        }
      }
      const front = e.behind() < 0;
      if (front !== lead) {
        lead = front;
        if (t > 8 && quiet()) say(front ? 'You are ahead of the clock!' : 'You are falling behind the clock!', 1.4);
      }
      /* the bell for last orders, in time with the song */
      const ring = BEAT * (T.shut - e.t < 5 ? 1 : 2);
      if (T.shut - e.t < 10 && Math.floor(t / ring) > Math.floor((t - dt) / ring)) {
        if (!bell) say('Ding, ding! LAST ORDERS!', 1.6);
        bell = true;
        beep([1175, 1568], 'triangle', 0.09);
      }
      if (quiet() && t - told > 5) {
        told = t;
        const left = Math.ceil(e.left() / 60);
        say(
          e.flow < 0
            ? 'The current is against you here. Try another lane!'
            : `${left} ${left === 1 ? 'minute' : 'minutes'} until the Neptune shuts!`,
          1.3,
        );
      }
      if (e.end) {
        state = e.end;
        stop = tm;
        $('swPad').hidden = $('trStop').hidden = true;
        if (state === 'done') {
          say(`${r.name} MADE IT, with ${plural(Math.max(1, Math.round(e.left() / 60)), 'minute')} to spare!`);
          beep([523, 659, 784, 1047, 1319], 'triangle', 0.13);
        } else {
          say('The Neptune has shut. It is water on the bench for you!');
          beep([392, 330, 262], 'triangle', 0.2);
        }
      }
    }
    const after = stop ? tm - stop : 0,
      late = state === 'shut';
    if (stop) {
      hushBand(0.5);
      if (after > (late ? 5 : 2.4)) {
        g.over = true;
        return (swimEnd(g), false);
      }
    } else if (t >= 0) playSong('swim', t);
    const { c, w } = fit($('trCv'));
    if (late && after > 0.7) return drawSwimShut(c, w, after, lk);
    /* one arm goes in on each beat, and twice as often with the power of a pearl */
    if (state !== 'set') {
      const pace = (Math.PI / BEAT) * (e.fast > 0 ? 2 : 1),
        turn = Math.PI,
        off = pace * t - legs;
      if (e.stuck > 0 && !stop) legs += dt * 11;
      else legs += dt * pace + (off - Math.round(off / turn) * turn) * Math.min(1, dt * 5);
    }
    drawSwim(c, w, swimX(w), e, { look: lk, legs, tm, still: !!stop });
    drawSwimMap(c, 10, 10, w - 118, e, tm);
    if (t - note < 0.7) drawNote(c, w, e, (t - note) / 0.7);
    if (!stop) drawSung(c, w, 74, songWords('swim', t), 22);
    const hot = T.shut - e.t < 10 && state === 'run';
    box(c, w - 100, 10, 90, 56, hot && (t / BEAT) % 1 < 0.5 ? '#d3202f' : '#0b2440d8', 12);
    OLY_TEXT(c, dayTime(e.clock()), w - 55, 42, 34, hot ? '#fff' : '#eaff3d', 80);
    OLY_TEXT(c, `shuts ${shutTime()}`, w - 55, 59, 16, '#fff', 82);
    if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
    const on = state === 'run',
      d = e.me.d,
      /* something that has to be answered now */
      sail =
        on &&
        !e.under &&
        e.near.some(
          q =>
            !q.hit &&
            q.lane === e.line &&
            (q.kind === 'foil' ? q.x < d : q.v < 0 && q.kind !== 'boat' && q.x > d && q.x - d < 260),
        ),
      block =
        on &&
        e.near.some(
          q => !q.hit && q.lane === e.line && (q.kind === 'net' || q.kind === 'boat') && q.x > d - 10 && q.x - d < 210,
        );
    feet.U.disabled = on && e.line === 0;
    feet.N.disabled = on && e.line === 3;
    feet.D.classList.toggle('none', e.breath < T.dive.cost);
    feet.D.classList.toggle('due', sail && e.breath >= T.dive.cost);
    feet.D.classList.toggle('lit', e.under > 0);
    const word = !on
      ? 'Get ready'
      : e.stuck > 0
        ? { net: 'Tangled up!' }[e.why] || 'Ouch!'
        : e.under > 0
          ? 'Under water'
          : sail
            ? 'Dive or move!'
            : block
              ? 'Go round it!'
              : e.fast > 0
                ? 'Pearl power!'
                : e.flow > 0
                  ? 'The current helps'
                  : e.flow < 0
                    ? 'Against the current'
                    : 'Clear water';
    if (word !== last) {
      $('swWord').textContent = last = word;
      $('swWord').classList.toggle('warn', sail || block || e.stuck > 0);
    }
    const gap = Math.max(1, Math.round(Math.abs(e.behind()) / 60)),
      s = !on
        ? `The Neptune shuts at ${shutTime()}`
        : `${plural(gap, 'minute')} ${e.behind() < 0 ? 'ahead of' : 'behind'} the clock`;
    if (s !== rate) $('swRate').textContent = rate = s;
    $('swBreath').style.width = e.breath * 100 + '%';
    $('swBreathN').textContent = Math.round(e.breath * 100) + '%';
    $('swDist').style.width = Math.min(100, (d / swimLong()) * 100) + '%';
    $('swDistN').textContent = `${Math.min(T.metres, Math.floor(d / T.metre / 10) * 10)} of ${T.metres} m`;
  });
};
export const swimParty = () => {
  const r = me(),
    has = !!r.train.swim,
    lk = prizeLook(r, SWIM_PRIZE),
    song = partySong('swimparty');
  startParty({
    label: 'Party at the Old Neptune',
    words:
      (has
        ? `“Happy New Year!” says the landlord, and hands ${r.name} ${drinkWords(r)}. Neptune’s pearl is yours!`
        : 'Preview only. Get to the Neptune before it shuts to win Neptune’s pearl.') +
      ' This is a make-believe party for the game. Song: “iPad Eyes” by Hakim Mendjeli.',
    leave: 'Leave the pub',
    tune: 'swimparty',
    ready: song.ready,
    music: song.music,
    draw: t => drawSwimParty($('finCv'), t, r.name, lk, (song.time() * 4) / SWIM.bar, has, song.words()),
  });
};
const swimEnd = (g, still) => {
  const r = raceOver(g, still);
  if (!r) return;
  const T = SWIM,
    e = g.e,
    won = still || e.end === 'done',
    time = e.clock(),
    p = profileOf(r),
    old = r.swimBest || 0,
    n = e.count,
    hits = n.net + n.boat + n.surf + n.kite + n.foil;
  const won1 = won && winPrize(g, r);
  if (!g.practice && won) {
    if (!still) r.swimBest = old ? Math.min(old, time) : time;
    save(r);
  }
  const short = Math.max(10, Math.ceil((swimLong() - e.me.d) / T.metre / 10) * 10),
    spare = Math.max(1, Math.round(e.left() / 60));
  const tip =
    n.net + n.boat > 5
      ? 'you ran into a lot of nets and boats. Look at the right-hand side of the picture, and move as soon as you see one in your lane'
      : n.surf + n.kite + n.foil > 2
        ? 'dive when a sail, a wing or a kite is close. Save enough breath for the next one'
        : n.blown > 3
          ? 'when the WIND sign shows, dive, or move so that it blows you into clear water'
          : n.pearl < 9
            ? 'go for more pearls. Each one gives you a burst of speed'
            : 'you were very close! Stay in the lanes with yellow arrows, where the current carries you along';
  endPage(g, {
    won,
    tried: still ? null : { swimBest: time },
    html: `${won ? `<div class="olyMedal">${swimBadge(true)}</div>` : ''}<h2>${won ? 'You made it to the Neptune!' : short < 200 ? 'So close! The Neptune has just shut' : 'The Neptune has shut'}</h2>${still ? '' : `<p>${won ? `${esc(r.name)} got there in <b>${mmss(time)}</b>, at ${dayTime(time)}, with <b>${plural(spare, 'minute')}</b> to spare.` : `You had <b>${short} metres</b> to go. All you can have is a glass of water on a bench outside.`}</p><table><tr><td>Pearls</td><td class="t">${n.pearl}</td></tr><tr><td>Dives</td><td class="t">${n.dives}</td></tr><tr><td>Times you hit something</td><td class="t">${hits}</td></tr><tr><td>Blown off course</td><td class="t">${n.blown}</td></tr><tr><td>Longest clean swim</td><td class="t">${n.best} in a row</td></tr>${g.moves ? `<tr><td>Moves in time with the music</td><td class="t">${g.notes} of ${g.moves}</td></tr>` : ''}</table>`}
    ${g.practice ? `<p><b>That was practice, so nothing has changed.</b>${IS_OPEN.swim ? (r.train.swim ? '' : ' The real one is in the shop.') : ` The real swim opens soon: ${opensWhen(T).toLowerCase()}.`}</p>` : won1 ? `<div class="big pb">You won Neptune’s pearl!</div>${chTable(p, r)}<p>You are ${secsWord(p.T - fitness(r))} faster in every race from now on. You also won the <b>stripy seaside outfit</b>, with a swimming cap and goggles. It is under Prizes in the shop.</p>` : won && !still ? `<p>${old && time < old ? `A new best time! It was ${mmss(old)}.` : `Your best time is ${swimTime(r)}.`}</p>` : ''}${won ? '' : `<p><b>What to try next time:</b> ${tip}.</p>`}
    `,
    shout: won
      ? 'Dripping wet, you walk up the beach to the door.'
      : 'The lights go out. But the sea will be there tomorrow!',
    again: won ? 'Swim again' : 'Try again',
    party: swimParty,
    toParty: 'Go into the Neptune',
  });
};

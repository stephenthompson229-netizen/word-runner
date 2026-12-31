/* THE OLYMPIC 1500M FINAL, for runners who have finished the Oregon 1500m
   Hold the pace, find a way through the pack, and then sprint. The race is worked out by makeOly in olympic.js. */
import { $, esc, secsWord } from '../../core/tools.js';
import { S, me, save } from '../../core/save.js';
import { fitness, keepOld, profileOf } from '../../core/fitness.js';
import { look } from '../../core/looks.js';
import { box, calm, drawSweat, fit, limb, rnd } from '../../drawing/art.js';
import { beep, stopMusic } from '../../sound/sound.js';
import { hushBand, keepPlaying, songBar, songLen } from '../../sound/bands.js';
import { makeTape } from '../../sound/songs.js';
import { tapeStart, viaTape, warmUp } from '../../sound/voices.js';
import { COUNT_SECS, countIn, drawCount } from '../../sound/countdown.js';
import { PARKSONGS } from '../../sound/tunes.js';
import { animate, go, pct, session, setSession } from '../../pages/moving.js';
import { finFrame, offerKit, setBackTo, setFinFrame, showFinFace } from '../../pages/finale.js';
import { showPic } from '../../sessions/session.js';
import { masterEnd } from '../master/page.js';
import { chBuilds, chNeeds, chPic, chTable } from '../needs.js';
import { mileOpen } from '../mile/page.js';
import {
  OLYMPIANS,
  OLY_FIELD,
  OLY_TEXT,
  drawOlyMap,
  drawOlyPack,
  drawOlyParty,
  drawOlympic,
  makeOly,
  olyBadge,
  olyBend,
  olyNth,
  olyPic,
  olyRow,
} from './race.js';

export const olyOpen = r => !!r.train.mile,
  olyPlace = r => (r.train.oly ? r.olyTop : 0);
const olyGoals = r => [
  [
    'Finish the World-class 1500m in Oregon',
    olyOpen(r)
      ? 'Done'
      : mileOpen(r)
        ? 'It is open now. You can find it just above this one'
        : `To open that one, finish all ${TRAIN_MAX} blocks of all 3 kinds of training`,
    olyOpen(r)
      ? 1
      : mileOpen(r)
        ? 0.6
        : (0.6 * TRAINING.reduce((s, t) => s + Math.min(TRAIN_MAX, r.train[t.id]), 0)) / (3 * TRAIN_MAX),
  ],
];
export const olyShelf = r => {
  const T = OLY,
    open = olyOpen(r),
    did = r.train.oly,
    paid = r.owedOly,
    q = {
      id: 'oly',
      open,
      did,
      paid,
      cost: T.cost,
      rule: 'Finish the World-class 1500m in Oregon to unlock',
      goals: olyGoals(r),
    };
  return `<div class="shelf"><h2>Olympic 1500m final in London</h2><p class="small">The biggest race of all, in front of 80,000 people. Line up against nine of the best 1500m runners in the world, including Josh Kerr, Jakob Ingebrigtsen and Cole Hocker. Only the first three win a medal. This is the hardest challenge in the game.</p>${chBuilds(r, 'oly')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="oly" data-id="london" ${open && (did || paid || r.pts >= T.cost) ? '' : 'disabled'}>${chPic(r, q, olyPic())}${did ? 'Race the final again' : 'Race for an Olympic medal'}<small>Hold your pace, find a way through the pack, and kick for home at just the right moment.</small><small class="good"><b>${did ? `You have won ${OLY_MEDALS[r.olyTop].name.toLowerCase()}.${r.olyTop > 1 ? ' A better medal wins you more points' : ' You are the Olympic champion'}` : `Win a medal to boost your fitness for good, and get an outfit, a medal ceremony and the national anthem. Gold wins ${T.medals[2]} points, silver ${T.medals[1]} and bronze ${T.medals[0]}`}</b></small>${!did && r.olyTop ? `<small>Your best so far: ${olyNth(r.olyTop)}</small>` : ''}<small class="${paid && !did ? 'junk' : ''}">${!open ? '' : did ? 'Free' : paid ? '<b>Already paid for. Try again</b>' : T.cost + ' points'}</small></button></div></div>`;
};
export const openOly = practice => {
  const r = me();
  if (!r || (!practice && (!olyOpen(r) || (!r.train.oly && !r.owedOly && r.pts < OLY.cost)))) return;
  const g = { practice, kind: 'oly', id: r.id, fun: practice || !!r.train.oly };
  go('home');
  setSession(g);
  go('track');
};
export const olyTime = t => {
  const n = Math.round(t * 100);
  return `${Math.floor(n / 6000)}:${String(Math.floor(n / 100) % 60).padStart(2, '0')}.${String(n % 100).padStart(2, '0')}`;
};
export const olyBrief = (g, r) => {
  const T = OLY,
    free = g.fun || r.owedOly;
  $('trCv').setAttribute(
    'aria-label',
    'Your runner in the Olympic 1500m final, in a packed stadium in London, with nine of the world’s best 1500m runners',
  );
  $('trH').textContent = g.practice ? 'Olympic 1500m final practice' : 'The Olympic 1500m final';
  $('trWhere').textContent = 'London';
  $('trShout').textContent = 'The stadium is full, and the crowd is roaring for the final!';
  $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
  $('trCard').hidden = false;
  $('trCard').innerHTML =
    `<h2>Three medals. Ten runners.</h2><p style="margin:6px 0 12px">Three and three quarter laps, and just over a minute to play. You always reach the finish, but you have to be in the <b>first three</b> to win a medal.</p>${chBuilds(r, 'oly', g.practice)}
    <div class="how"><p><b>1. Hold your pace.</b> Use <b>Push</b> and <b>Ease off</b> to stay in the green. Tuck in behind somebody to save energy. Running in front, out wide or too fast uses it up.<span class="byKey"> Keys: <kbd>→</kbd> and <kbd>←</kbd>.</span></p>
    <p style="margin-top:10px"><b>2. Find your racing line.</b> You cannot run through people. Use <b>Move in</b> and <b>Move out</b> to change lanes.<span class="byKey"> Keys: <kbd>↑</kbd> and <kbd>↓</kbd>.</span> The little map shows everyone from above, with a green box where there is room. The inside lane is the shortest way round, but you can get boxed in there. Find some space before the last lap.</p>
    <p style="margin-top:10px"><b>3. Kick for home.</b> The <b>Kick</b> button opens at the bell, with 400 metres to go.<span class="byKey"> Key: <kbd>K</kbd> or the space bar.</span> You can only kick once. Then tap <b>Left</b> and <b>Right</b> in turn as fast as you can, and keep changing lanes to get past people.</p>
    <p style="margin-top:10px"><b>When should you kick?</b> Kick too early and your energy runs out before the line. Kick too late and there is not enough track left to catch them. The more energy you have saved, the earlier you can go.</p></div>
    <h3 style="margin:16px 0 6px">The other finalists</h3><table><tr><th>Runner</th><th>What he did</th></tr>${OLY_FIELD.map(q => `<tr><td style="overflow-wrap:normal">${q.name}<br><small>${q.from}</small></td><td>${q.did}</td></tr>`).join('')}</table>
    <p class="small" style="margin:8px 0 12px">This race is make-believe. None of these runners is connected with the game, and neither are the Olympic Games.</p>
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and your fitness and points stay the same.' : g.fun ? `You have already won ${OLY_MEDALS[r.olyTop].name.toLowerCase()}, so this is free. ${r.olyTop > 1 ? 'Win a better medal and you get the difference in points.' : 'Can you win it again?'}` : `${r.owedOly ? 'You have already paid, so this try is free.' : `It costs ${T.cost} points. If you do not win a medal, you can try again without paying twice.`}`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Go to the start line' : `Enter the final for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
  $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
  $('trGo').onclick = () => runOly(g);
  warmUp('race-oly');
  if (viaTape() && !S.mute) setTimeout(() => makeTape('race-oly').then(() => warmUp('race-olyparty')), 500);
  const lk = look(r),
    e = makeOly();
  animate(t => {
    const { c, w } = fit($('trCv')),
      X = Math.min(w * 0.4, 420),
      d = t * 8 + 30;
    e.me.d = d;
    e.me.lane = e.me.want = 1;
    e.men.forEach((q, i) => {
      q.d = d + [9, 5, 14, -5, -9, 19, -14, 24, -20][i];
      q.lane = [0, 2, 1, 0, 2, 0, 1, 2, 0][i];
      q.v = 0.8;
    });
    drawOlympic(c, w, d * PXM, t, olyBend(d), X);
    drawOlyPack(c, w, X, e, { legs: t * 8, look: lk, pose: 'run', tm: t });
  });
};
const runOly = g => {
  const r = me(),
    T = OLY;
  if (g !== session || g.over || g.tap || (!g.practice && !olyOpen(r))) return;
  if (!g.fun && !r.owedOly) {
    if (r.pts < T.cost) return go('shop');
    keepOld(r);
    r.pts -= T.cost;
    r.owedOly = 1;
    save(r);
  }
  const e = (g.e = makeOly());
  if (calm) {
    g.over = true;
    return olyEnd(g, true);
  }
  tapeStart('race-oly');
  const song = PARKSONGS.oly,
    lk = { ...look(r), track: {} },
    feet = { L: $('olEase'), R: $('olPush'), I: $('olIn'), O: $('olOut'), D: $('olKick') },
    label = (f, s) => {
      if (feet[f].firstChild.textContent !== s) feet[f].firstChild.textContent = s;
    };
  let state = 'set',
    t = -COUNT_SECS,
    legs = 0,
    was = 0,
    said = '',
    hush = 0,
    stop = 0,
    lap = 0,
    last = '',
    move = -1,
    going = false,
    tiedSaid = false,
    place = 0,
    boxAt = -9;
  $('trCard').hidden = true;
  $('olPad').hidden = $('trStop').hidden = false;
  $('olPad').classList.remove('sprint');
  label('L', 'Ease off');
  label('R', 'Push');
  label('D', 'Kick');
  $('olPad').focus({ preventScroll: true });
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
      if (e.kicked) return;
      if (e.kick()) {
        beep([660, 880, 1175], 'square', 0.07);
        say('Sprint! Left, right, left, right!', 2.4);
        $('olPad').classList.add('sprint');
        label('L', 'Left');
        label('R', 'Right');
        label('D', 'Go!');
      } else {
        beep([200], 'sine', 0.08);
        say('Not yet! Kick opens at the bell, with 400 metres to go.', 1.6);
      }
      return;
    }
    if (foot === 'I' || foot === 'O') {
      if (e.steer(foot === 'I' ? -1 : 1)) beep([520], 'sine', 0.04);
      else {
        beep([190], 'sine', 0.07);
        if (t > hush - 0.6)
          say(
            foot === 'I' && e.me.want < 0.5
              ? 'You are already on the inside.'
              : foot === 'O' && e.me.want > T.lanes - 1.5
                ? 'You are already as wide as you can go.'
                : 'No room there! Wait for a gap.',
            0.8,
          );
      }
      return;
    }
    if (e.kicked) return void e.tap(foot);
    e.press(foot === 'R' ? 1 : -1);
    beep([foot === 'R' ? 260 : 180], 'sine', 0.05);
  };
  g.peek = () => ({
    state,
    t,
    d: e.me.d,
    x: e.x,
    energy: e.energy,
    kicked: e.kicked,
    box: e.box,
    place: e.place(),
    cad: e.cad,
    lane: e.me.want,
  });
  const LAPS = [
    [300, 'Three laps to go. Settle in, and stay relaxed.'],
    [700, 'Two laps to go. Save your energy.'],
    [940, 'Nearly the last lap. Find some space, so that you are not boxed in!'],
    [1100, 'There is the bell! One lap to go. Pick your moment to kick!'],
  ];
  animate(tm => {
    if (g.over) return false;
    const dt = Math.min(0.1, tm - was);
    was = tm;
    t += dt;
    count(tm);
    if (state === 'set' && t >= 0) state = 'run';
    if (state === 'run') {
      e.step(dt);
      if (LAPS[lap] && e.me.d >= LAPS[lap][0]) {
        if (lap === 3) beep([1568, 1568, 1568, 1568, 1568], 'triangle', 0.12);
        say(LAPS[lap++][1], 2.6);
      }
      const m = e.moves.findIndex(q => e.me.d > q[0] - 6 && e.me.d < q[1]);
      if (m > move) {
        move = m;
        const up = e.moves[m][2] > 0;
        beep(up ? [659, 784] : [587, 494], 'triangle', 0.09);
        say(
          up
            ? 'They are speeding up! Push to go with them.'
            : 'The pace has dropped. Ease off, and do not hit the front.',
          2.2,
        );
      }
      if (!going && e.men.filter(q => q.d > q.kick).length > 1) {
        going = true;
        if (!e.kicked) say('They are kicking for home!', 1.8);
      }
      if (e.tied && !tiedSaid) {
        tiedSaid = true;
        beep([240, 200], 'triangle', 0.12);
        say(e.kicked ? 'Your legs have run out of energy. Hang on!' : 'You have used up all your energy!', 2.4);
      }
      if (e.box === 2 && t - boxAt > 5 && t > hush) {
        boxAt = t;
        say('You are boxed in! Ease off a little, or wait for a gap.', 1.8);
      } else if (e.box === 1 && t - boxAt > 2.4 && (e.kicked || t > hush) && t > 3) {
        boxAt = t;
        say('Somebody is in your way. Move out!', 1.5);
      }
      if (t > 1 && t < 1.2) say('Push until you reach the green, and keep pushing.', 2.2);
      else if (t > hush && !e.kicked) {
        if (e.x > T.zone[1] + 8) say('Too fast! You are burning your energy.', 1.4);
        else if (e.x < T.zone[0] - 10) say('You are dropping back. Push!', 1.4);
        else if (e.me.d > 100 && e.me.d < T.bell)
          say(
            e.tuck
              ? 'Tucked in and saving energy. Lovely running.'
              : 'You are out in the wind. Tuck in behind somebody.',
            1.6,
          );
      }
      if (e.end) {
        place = e.place();
        state = 'done';
        stop = tm;
        $('olPad').hidden = $('trStop').hidden = true;
        say(
          place === 1
            ? `GOLD! ${r.name} is the Olympic champion!`
            : T.first
              ? `${r.name} finishes ${olyNth(place)}. Only gold wins this one.`
              : place < 4
                ? `${OLY_MEDALS[place].name.toUpperCase()}! ${r.name} has won an Olympic medal!`
                : `${r.name} finishes ${olyNth(place)} in the Olympic final.`,
        );
        beep(place < 4 ? [523, 659, 784, 1047, 1319] : [523, 494, 440], 'triangle', 0.16);
      }
    }
    const after = stop ? tm - stop : 0;
    if (stop) {
      e.after(dt);
      hushBand(0.6);
      if (after > 3.4) {
        g.over = true;
        return (olyEnd(g), false);
      }
    } else if (t >= 0) keepPlaying('song', t, songLen(song), 9000, 0.5, songBar('oly'));
    if (state !== 'set')
      legs += dt * (e.kicked && !stop ? 10.5 + 4 * Math.min(1, e.cad / T.need) : 10.4) * Math.min(1, e.me.v);
    const { c, w } = fit($('trCv')),
      X = Math.min(w * 0.4, 420),
      d = e.me.d;
    lk.mood = e.tied || (!e.kicked && e.energy < 0.25) ? 'weary' : null;
    drawOlympic(c, w, d * PXM, tm, olyBend(Math.max(0, d)), X);
    if (e.kicked && !stop && !e.tied)
      for (let i = 0; i < 8; i++) {
        const x = X - 34 - ((rnd(i) * 90 + tm * 260) % 130),
          y = olyRow(e.me.lane) - 110 + i * 13;
        limb(c, [x, y], [x - 34, y], 2.4, i % 2 ? '#eaff3dc0' : '#ffffffb0');
      }
    drawOlyPack(c, w, X, e, {
      legs,
      look: lk,
      pose: state === 'set' ? 'rest' : stop && after > 0.5 && place < 4 ? 'win' : 'run',
      tm,
      end: !!stop,
    });
    if (lk.mood && lk.track.mouth) {
      const m = lk.track.mouth.map(z => z / ($('trCv').height / 420));
      drawSweat(c, m[0], m[1], tm);
    }
    /* the race facts, top right, and the view from above */
    const now = stop ? place : e.place(),
      togo = Math.max(0, Math.ceil(T.metres - Math.max(0, d)));
    box(c, w - 130, 10, 120, 62, '#150a1be0', 12);
    OLY_TEXT(c, olyNth(now), w - 70, 42, 36, now < 4 ? '#ffd23d' : '#fff');
    OLY_TEXT(c, stop ? olyTime(e.me.done * T.clock) : `${togo}m to go`, w - 70, 63, 19, '#eaff3d');
    if (!stop) {
      const wide = Math.min(w - 20, 420);
      drawOlyMap(c, w - 10 - wide, 78, wide, e, tm);
    }
    if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
    const on = state === 'run',
      at = on ? e.where() : '';
    $('olNeedle').style.left = e.kicked
      ? Math.min(98, (e.cad / T.need) * 88) + '%'
      : Math.min(98, Math.max(2, e.x)) + '%';
    feet.R.classList.toggle('lit', on && (e.kicked ? true : at === 'low'));
    feet.L.classList.toggle('lit', on && (e.kicked ? true : at === 'high'));
    const open = on && !e.kicked && d >= T.bell;
    feet.D.classList.toggle('lit', open);
    feet.D.classList.toggle('shut', !open);
    [
      ['I', -1],
      ['O', 1],
    ].forEach(([f, z]) => feet[f].classList.toggle('lit', on && e.room(z)));
    const word = !on
      ? 'Get ready'
      : e.kicked
        ? e.tied
          ? 'Hang on!'
          : e.cad > T.need * 0.95
            ? 'Flying!'
            : 'Tap faster!'
        : { in: e.tuck ? 'Tucked in' : 'Good pace', low: 'Too slow. Push!', high: 'Too fast. Ease off!' }[at];
    if (word !== last) {
      $('olWord').textContent = last = word;
      $('olWord').classList.toggle('warn', (at === 'high' && !e.kicked) || e.tied);
    }
    const front = Math.max(...e.men.map(q => q.d)) - d;
    $('olRate').textContent = front > 0.5 ? `${Math.round(front)}m behind the leader` : 'In the lead!';
    $('olDist').style.width = Math.max(0, Math.min(1, d / T.metres)) * 100 + '%';
    $('olDistN').textContent = `${Math.min(T.metres, Math.max(0, Math.round(d)))} of ${T.metres}m`;
    $('olLegs').style.width = e.energy * 100 + '%';
    $('olLegs').className = e.energy < 0.3 ? 'low' : '';
    $('olLegsN').textContent = Math.round(e.energy * 100) + '%';
  });
};
/* the podium for the ceremony: the player on their step, and the best two of the others */
export const olyPodium = (r, place, men, a = OLY_PRIZE, field = OLYMPIANS) => {
  const lk = { ...look(r), vest: a.vest, shorts: a.kit.short, socks: a.kit.sock, hat: null, glasses: null },
    others = men.map(i => ({ name: field[i].tag, from: field[i].from, look: field[i].look }));
  others.splice(place - 1, 0, { me: true, name: r.name, from: 'Great Britain', look: lk });
  return others.slice(0, 3);
};
export const olyParty = (place, men) => {
  const r = me(),
    t0 = performance.now(),
    had = olyPlace(r),
    at = place || had || 1,
    song = PARKSONGS.olyparty,
    len = songLen(song),
    podium = olyPodium(r, at, men || [0, 1]);
  if ($('finale').hidden) setBackTo(document.activeElement);
  $('finale').hidden = false;
  showFinFace(r);
  $('finale').setAttribute('aria-label', 'Olympic medal ceremony');
  cancelAnimationFrame(finFrame);
  stopMusic();
  hushBand(0.03);
  $('finT').textContent =
    place || had
      ? `${r.name} won ${OLY_MEDALS[at].name.toLowerCase()} in the Olympic 1500m final. This is a make-believe ceremony for the game.`
      : 'Preview only. Finish in the top three of the Olympic 1500m final to win a medal.';
  $('finX').textContent = 'Leave the podium';
  if (!calm) tapeStart('race-olyparty', true);
  const tick = now => {
    if ($('finale').hidden) return;
    const t = calm ? 27 : Math.max(0, now - t0) / 1000;
    if (!calm) {
      if (t < 110) keepPlaying('song', t, len, 9000, 0.55, songBar('olyparty'));
      else hushBand(0.6);
    }
    drawOlyParty($('finCv'), t, r.name, at, podium);
    if (!calm) setFinFrame(requestAnimationFrame(tick));
  };
  document.fonts.ready.then(() => {
    cancelAnimationFrame(finFrame);
    setFinFrame(requestAnimationFrame(tick));
  });
  $('finX').focus();
};
const olyEnd = (g, still) => {
  if (g.master) return masterEnd(g, still);
  hushBand();
  const r = S.runners[g.id];
  if (!r) return;
  const T = OLY,
    e = g.e,
    table = still ? null : e.table(),
    place = still ? 3 : e.place(),
    won = place < 4,
    worth = p => (p > 0 && p < 4 ? T.medals[3 - p] : 0),
    old = r.olyTop || 0,
    p = profileOf(r),
    before = fitness(r),
    won1 = won && !g.practice && !r.train.oly,
    el = $('trEnd');
  let got = 0;
  /* the others in the order they finished, for the podium */ const men = still
    ? [0, 1]
    : table.filter(q => !q.me).map(q => q.who);
  if (!g.practice) {
    if (!still && e.me.done) r.olyBest = Math.min(r.olyBest || 1e6, Math.round(e.me.done * T.clock * 100));
    got = Math.max(0, worth(place) - worth(old));
    r.olyTop = old ? Math.min(old, place) : place;
    r.pts += got;
    r.earned += got;
    if (won1) {
      r.train.oly = 1;
      delete r.owedOly;
      offerKit(r, OLY_PRIZE);
    }
    save(r);
  }
  const m = OLY_MEDALS[place];
  $('trCard').hidden = $('olPad').hidden = $('trStop').hidden = true;
  const why = still
    ? ''
    : e.tied && e.kicked && e.tiedAt < T.metres - 25
      ? `Your energy ran out with ${Math.round(T.metres - e.tiedAt)} metres to go. Kick a little later next time, or save more energy early on by tucking in.`
      : e.tied
        ? 'You ran out of energy before the sprint. Stay in the green and tuck in behind somebody.'
        : !e.kicked
          ? 'You never kicked! Press Kick in the last lap, then tap left and right as fast as you can.'
          : e.kicked > T.metres - 200
            ? `You kicked with only ${Math.round(T.metres - e.kicked)} metres to go, and still had ${pct(e.energy)} of your energy left. Go a little earlier next time.`
            : e.energy > 0.15
              ? `You still had ${pct(e.energy)} of your energy left at the end. Kick earlier, or tap faster in the sprint.`
              : 'You judged your energy well. Get nearer the front before the bell, and move out early so that nobody can box you in.';
  const news = g.practice
    ? `<p><b>That was practice, so nothing has changed.</b>${won ? ` In the real final, ${m.name.toLowerCase()} is worth ${worth(place)} points.` : ''}${olyOpen(r) ? '' : ' The real one in the shop unlocks when you finish the World-class 1500m in Oregon.'}</p>`
    : got
      ? `<div class="big pb">${got} points won!</div>${won1 ? '' : `<p>A better medal! It was ${OLY_MEDALS[old].name.toLowerCase()} before.</p>`}`
      : won
        ? `<p>Your best is still ${r.olyTop === place ? 'the same medal' : OLY_MEDALS[r.olyTop].name.toLowerCase()}, so there are no extra points this time.</p>`
        : '';
  el.innerHTML = `${won ? `<div class="olyMedal">${olyBadge(place)}</div>` : ''}<h2>${won ? (place === 1 ? 'Olympic champion!' : `${m.name} medal!`) : `${olyNth(place)} in the Olympic final`}</h2>${still ? '' : `<p>${e.men.length + 1} runners, and ${esc(r.name)} finished <b>${olyNth(place)}</b> in <b>${olyTime(e.me.done * T.clock)}</b>.</p>`}${news}${won1 ? `${chTable(p, r)}<p>You are ${secsWord(before - fitness(r))} faster in every race from now on.</p><p><b>You also won the ${OLY_PRIZE.outfit} outfit.</b> It is under Prizes in the shop.</p>` : ''}${won || still ? '' : `<p><b>What to try next time:</b> ${why}</p><p>${g.practice || g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.'}</p>`}${table ? `<table class="olyTable"><tr><th>Place</th><th>Runner</th><th>Time</th></tr>${table.map((q, i) => `<tr${q.me ? ' class="mine"' : ''}><td>${i + 1}</td><td>${q.me ? esc(r.name) : OLY_FIELD[q.who].name}<br><small>${q.me ? 'You' : OLY_FIELD[q.who].from}</small></td><td class="t">${olyTime(q.t)}</td></tr>`).join('')}</table>` : ''}
    <div class="row" style="justify-content:center">${won ? '<button class="go" id="trParty">Watch the medal ceremony</button>' : ''}<button ${won ? '' : 'class="go" '}id="trAgain">${won ? 'Race again' : 'Try again'}</button><button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
  el.style.pointerEvents = 'none';
  setTimeout(() => (el.style.pointerEvents = ''), 1000);
  el.hidden = false;
  el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  $('trAgain').onclick = () => openOly(g.practice);
  $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
  if (won) {
    $('trParty').onclick = () => olyParty(place, men);
    olyParty(place, men);
    setBackTo($('trParty'));
  }
};

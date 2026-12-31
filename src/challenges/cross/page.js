/* THE EUROPEAN CROSS COUNTRY CHAMPIONSHIPS, for runners with CROSS.blocks blocks of each kind of training
   Hold the effort over changing ground, jump the obstacles, and then tap as fast as possible from the last hill to the line. The race is worked out by makeCross in cross.js. */
import { $, esc, mmss, secsWord } from '../../core/tools.js';
import { S, me, save } from '../../core/save.js';
import { fitness, profileOf } from '../../core/fitness.js';
import { look } from '../../core/looks.js';
import { box, calm, drawSweat, fit, limb, rnd } from '../../drawing/art.js';
import { ac, beep, stopMusic } from '../../sound/sound.js';
import { hushBand, keepPlaying, songBar, songLen } from '../../sound/bands.js';
import { makeTape } from '../../sound/songs.js';
import { tapeStart, viaTape, warmUp } from '../../sound/voices.js';
import { COUNT_SECS, countIn, drawCount } from '../../sound/countdown.js';
import { PARKSONGS } from '../../sound/tunes.js';
import { animate, go, pct, session, setSession } from '../../pages/moving.js';
import { finFrame, offerKit, setBackTo, setFinFrame, showFinFace } from '../../pages/finale.js';
import { showPic } from '../../sessions/session.js';
import { masterEnd } from '../master/page.js';
import { ltWords } from '../camp/page.js';
import { blockGoals, chBuilds, chNeeds, chPic, chTable } from '../needs.js';
import { olyPodium } from '../olympic/page.js';
import {
  CROSS_LOOKS,
  CROSS_SCENE,
  crossAt,
  crossBadge,
  crossHop,
  crossLift,
  crossOn,
  crossPic,
  crossRow,
  crowdPlan,
  crowdWarm,
  drawCrossPack,
  drawJumpCount,
  drawJumpNow,
  drawPark,
  makeCross,
} from './race.js';
import { OLY_TEXT, drawOlyParty, olyNth } from '../olympic/race.js';

export const crossOpen = r => TRAINING.every(t => r.train[t.id] >= CROSS.blocks),
  crossPlace = r => (r.train.cross ? r.crossTop : 0);
export const crossShelf = r => {
  const T = CROSS,
    open = crossOpen(r),
    did = r.train.cross,
    paid = r.owedCross,
    q = {
      id: 'cross',
      open,
      did,
      paid,
      cost: T.cost,
      rule: `Finish ${T.blocks} blocks of all 3 kinds of training to unlock`,
      goals: blockGoals(r, T.blocks),
    };
  return `<div class="shelf"><h2>European Cross Country Championships</h2><p class="small">Mud, sand, hay bales and a sprint finish in Belgrade. Race against every man who has won an individual senior medal since 2021, including Jakob Ingebrigtsen, Yann Schrub and Emile Cairess.</p>${chBuilds(r, 'cross')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="cross" data-id="belgrade" ${open && (did || paid || r.pts >= T.cost) ? '' : 'disabled'}>${chPic(r, q, crossPic())}${did ? 'Race the championships again' : 'Race for a European medal'}<small>Keep your effort steady over changing ground, jump all ten obstacles cleanly to stay with the leaders, and kick from the last hill to the line.</small><small class="good"><b>${did ? `You have won ${OLY_MEDALS[r.crossTop].name.toLowerCase()}.${r.crossTop > 1 ? ' Can you turn it into gold?' : ' You are the European champion'}` : 'Finish in the top three to boost your fitness for good, and win a medal and a champion’s tracksuit, with a medal ceremony and the national anthem'}</b></small>${!did && r.crossTop ? `<small>Your best so far: ${olyNth(r.crossTop)}</small>` : ''}<small class="${paid && !did ? 'junk' : ''}">${!open ? '' : did ? 'Free' : paid ? '<b>Already paid for. Try again</b>' : T.cost + ' points, and then every try is free'}</small></button></div></div>`;
};
export const openCross = practice => {
  const r = me();
  if (!r || (!practice && (!crossOpen(r) || (!r.train.cross && !r.owedCross && r.pts < CROSS.cost)))) return;
  const g = { practice, kind: 'cross', id: r.id, fun: practice || !!r.train.cross };
  go('home');
  setSession(g);
  go('track');
};
export const crossBrief = (g, r) => {
  const T = CROSS,
    free = g.fun || r.owedCross;
  ltWords(['Too easy', 'Race effort', 'Too hard', 'Tiredness']);
  $('trCv').setAttribute(
    'aria-label',
    'Your runner on a muddy cross country course in a park in Belgrade, with thirteen of Europe’s best cross country runners',
  );
  $('trH').textContent = g.practice ? 'Cross country practice' : 'European Cross Country Championships';
  $('trWhere').textContent = 'Belgrade';
  $('trShout').textContent = 'It is cold, it is muddy, and the crowd is out in force!';
  $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
  $('trCard').hidden = false;
  $('trCard').innerHTML =
    `<h2>Three medals. Fourteen runners.</h2><p style="margin:6px 0 12px">Five laps of the park, and about a minute and a half to play. You need to be in the <b>first three</b> to win a medal.</p>${chBuilds(r, 'cross', g.practice)}
    <div class="keyTip"><h3>Jumping well wins this race</h3><p>There are <b>${2 * T.laps} jumps</b>. Clear at least ${2 * T.laps - 1} of them to stay with the leaders. A missed jump costs you <b>3 to 5 metres</b>, and two or three misses usually cost you a medal.</p><p><b>Orange sign:</b> get ready. <b>Red sign:</b> press Jump straight away.</p></div>
    <div class="how"><p><b>1. Keep your effort steady.</b> Use <b>Push</b> and <b>Ease off</b> to stay in the green, and you will work your way up to the leaders.<span class="byKey"> Keys: <kbd>→</kbd> and <kbd>←</kbd>.</span></p>
    <ul style="margin:8px 0 0 20px"><li><b>Mud and sand</b> make running harder, so ease off. The mud gets worse every lap.</li><li><b>Tight turns</b> slow you down, so push out of them.</li><li><b>Too hard</b> for too long and your legs go. You lose lots of places while they recover.</li></ul>
    <p style="margin-top:10px"><b>2. Jump the obstacles.</b> Press <b>Jump</b><span class="byKey"> (<kbd>↑</kbd>, <kbd>D</kbd> or the space bar)</span> when the sign turns red. Clip the <b>hay bales</b> and you stumble. Jump the <b>barrier</b> and you take a shortcut, but miss it and you have to go the long way round.</p>
    <p style="margin-top:10px"><b>3. Kick from the last hill.</b> When you reach it, both big buttons turn into <b>Kick</b>. Hit them as fast as you can, all the way to the line. It does not matter how tired you are!</p></div>
    <h3 style="margin:16px 0 6px">Who you are racing</h3><table><tr><th>Runner</th><th>European medals</th></tr>${CROSS_FIELD.map(q => `<tr><td style="overflow-wrap:normal">${q.name}<br><small>${q.from}</small></td><td>${q.did}</td></tr>`).join('')}</table>
    <p class="small" style="margin:8px 0 12px">The laps are based on the 2026 course in Friendship Park. The real course is flat, so the last hill is an extra for the game. This race is make-believe, and nobody in it is connected with the game.</p>
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and nothing you win here is kept.' : g.fun ? `You have already won ${OLY_MEDALS[r.crossTop].name.toLowerCase()}, so this is free. ${r.crossTop > 1 ? 'Go for a better medal!' : 'Can you win it again?'}` : `${r.owedCross ? 'You have already paid, so this try is free.' : `It costs ${T.cost} points once, and after that every try is free.`}`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Go to the start line' : `Enter the race for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
  $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
  $('trGo').onclick = () => runCross(g);
  warmUp('race-cross');
  if (!viaTape() && !S.mute) setTimeout(() => crowdWarm(22050), 300);
  if (viaTape() && !S.mute) setTimeout(() => makeTape('race-cross').then(() => warmUp('race-crossparty')), 500);
  const lk = look(r),
    e = makeCross();
  animate(t => {
    const { c, w } = fit($('trCv')),
      X = Math.min(w * 0.4, 420),
      d = (t * 8) % 1300;
    e.me.d = d;
    e.men.forEach((q, i) => {
      q.d = d + [11, 6, 15, -5, -9, 21, -14, 26, -19, 33, -24, 38, -30][i];
      q.v = 0.8;
    });
    drawPark(c, w, d, t, X);
    drawCrossPack(c, w, X, e, {
      legs: t * 8,
      look: lk,
      pose: 'run',
      tm: t,
      hop: Math.max(...e.jumps.map(j => crossHop(d - j.d))),
    });
  });
};
/* the race music with the crowd in it, for everything that plays it live */
const crossBar = (out, n, t) => {
  songBar('cross')(out, n, t);
  const L = songLen(PARKSONGS.cross),
    CR = 22050;
  for (const [at, x, v] of crowdPlan(CR))
    if (at >= n * L && at < (n + 1) * L) {
      const b = ac.createBuffer(1, x.length, CR),
        q = ac.createBufferSource(),
        g = ac.createGain();
      b.getChannelData(0).set(x);
      q.buffer = b;
      g.gain.value = v * 0.7;
      q.connect(g).connect(out);
      q.start(t + at - n * L);
    }
};
const runCross = g => {
  const r = me(),
    T = CROSS;
  if (g !== session || g.over || g.tap || (!g.practice && !crossOpen(r))) return;
  if (!g.fun && !r.owedCross) {
    if (r.pts < T.cost) return go('shop');
    r.pts -= T.cost;
    r.owedCross = 1;
    save(r);
  }
  const e = (g.e = makeCross());
  if (calm) {
    g.over = true;
    return crossEnd(g, true);
  }
  tapeStart('race-cross');
  const song = PARKSONGS.cross,
    lk = { ...look(r), track: {} },
    feet = { L: $('ltEase'), R: $('ltPush'), D: $('ltDrink') };
  let state = 'set',
    t = -COUNT_SECS,
    legs = 0,
    was = 0,
    said = '',
    hush = 0,
    stop = 0,
    lap = 0,
    last = '',
    place = 0,
    zone = '',
    warned = null,
    told = 0;
  $('trCard').hidden = true;
  $('ltPad').hidden = $('trStop').hidden = false;
  $('ltPad').classList.remove('sprint');
  $('ltPad').focus({ preventScroll: true });
  showPic();
  const say = (words, secs = 0) => {
      if (words !== said) $('trShout').textContent = said = words;
      hush = t + secs;
    },
    count = countIn(words => say(words, words === 'Go!' ? 0.9 : 0));
  g.tap = foot => {
    feet[foot].classList.add('down');
    setTimeout(() => feet[foot].classList.remove('down'), 70);
    if (state !== 'run') return;
    if (e.kicking) return void e.tap();
    if (foot === 'D') {
      const k = e.jump();
      if (k === 'bales') {
        beep([523, 784], 'square', 0.05);
        say('Clean jump! You are staying in contention.', 1.2);
      } else if (k === 'barrier') {
        beep([523, 784, 1047], 'square', 0.05);
        say('Clean jump! You took the short way.', 1.2);
      } else if (k) {
        beep([200], 'sine', 0.08);
        say('Too early! Wait until the sign turns red.', 1.2);
      }
      return;
    }
    e.press(foot === 'R' ? 1 : -1);
    beep([foot === 'R' ? 260 : 180], 'sine', 0.05);
  };
  g.peek = () => ({
    state,
    t,
    d: e.me.d,
    x: e.x,
    tired: e.tired,
    kicking: e.kicking,
    next: e.next() ? e.next().d - e.me.d : null,
    place: e.place(),
    cad: e.cad,
    good: e.good,
  });
  const GROUND = {
    mud: ['Here comes the mud! Ease off a little.', 'Mud again, and it is worse this time. Ease off!'],
    sand: ['Deep sand! Ease off and keep it light.', 'Sand! Ease off.'],
    bend: ['Tight turns! Push to keep your speed.', 'Tight turns! Push!'],
  };
  animate(tm => {
    if (g.over) return false;
    const dt = Math.min(0.1, tm - was);
    was = tm;
    t += dt;
    count(tm);
    if (state === 'set' && t >= 0) state = 'run';
    if (state === 'run') {
      e.step(dt);
      const at = crossAt(e.me.d);
      if (at.lap > lap && !e.kicking) {
        lap = at.lap;
        if (lap === T.laps - 1) beep([1568, 1568, 1568, 1568], 'triangle', 0.12);
        say(
          lap === T.laps - 1
            ? 'There is the bell! Last lap!'
            : `Lap ${lap + 1} of ${T.laps}. ${e.place() < (T.first ? 2 : 4) ? (T.first ? 'You are winning!' : 'You are in a medal place!') : `You are ${olyNth(e.place())}.`}`,
          1.8,
        );
      }
      const on = crossOn(e.me.d + 9);
      if (on !== zone) {
        zone = on;
        if (on && !e.kicking) {
          beep(on === 'bend' ? [587, 740] : [494, 392], 'triangle', 0.08);
          say(GROUND[on][lap ? 1 : 0], 1.6);
        }
      }
      const j = e.next();
      if (j && !j.done && j !== warned && j.d - e.me.d < T.window[1]) {
        warned = j;
        beep([988, 988], 'square', 0.05);
      }
      while (e.news.length) {
        const n = e.news.shift();
        if (n === 'hill') {
          beep([660, 880, 1175, 1568], 'square', 0.07);
          $('ltPad').classList.add('sprint');
          feet.L.querySelector('b').textContent = feet.R.querySelector('b').textContent = 'Kick!';
          say('The last hill! Hit Kick as fast as you can!', 9);
        } else if (n === 'blown') {
          beep([240, 200], 'triangle', 0.14);
          say('Too hard for too long! Your legs have gone. Ease off and recover.', 2.6);
        } else {
          beep([240, 180], 'triangle', 0.1);
          say(
            n === 'bales'
              ? 'Missed jump! That cost you 3 metres.'
              : 'Missed jump! The long way round cost you 5 metres.',
            2,
          );
        }
      }
      if (t > 1 && t < 1.2) say('Push into the green, and jump when the sign turns red!', 2.4);
      else if (t > hush && !e.kicking) {
        if (e.tired > 0.6) say('You are getting tired. Ease off!', 1.4);
        else if (e.x < T.zone[0] - 9) say('Too easy! Push, or they will get away.', 1.4);
        else if (t - told > 7) {
          told = t;
          const p = e.place();
          say(
            p < (T.first ? 2 : 4)
              ? `You are ${T.first ? 'winning' : 'in a medal place'}. Keep it steady!`
              : e.jumps.some(q => q.done && !q.ok)
                ? 'Clean jumps will get you back to the leaders.'
                : 'Steady effort and clean jumps. You are moving up!',
            1.8,
          );
        }
      }
      if (e.end) {
        place = e.place();
        state = 'done';
        stop = tm;
        $('ltPad').hidden = $('trStop').hidden = true;
        say(
          place === 1
            ? `GOLD! ${r.name} is the European champion!`
            : T.first
              ? `${r.name} finishes ${olyNth(place)}. Only first place wins this one.`
              : place < 4
                ? `${OLY_MEDALS[place].name.toUpperCase()}! ${r.name} has won a European medal!`
                : `${r.name} finishes ${olyNth(place)} in Europe.`,
        );
        beep(place < 4 ? [523, 659, 784, 1047, 1319] : [523, 494, 440], 'triangle', 0.16);
      }
    }
    const after = stop ? tm - stop : 0;
    if (t >= 0 && after < 2.6) keepPlaying('song', t, songLen(song), 9000, 0.5, crossBar);
    else if (stop) hushBand(0.4);
    if (stop) {
      e.after(dt);
      if (after > 3.4) {
        g.over = true;
        return (crossEnd(g), false);
      }
    }
    const { c, w } = fit($('trCv')),
      X = Math.min(w * 0.4, 420),
      d = e.me.d,
      air = e.t - e.air,
      hop = !e.kicking && air < 0.5 ? 34 * Math.sin((air / 0.5) * Math.PI) : 0,
      trip = e.trip && e.t - e.trip < 0.5 ? Math.sin(((e.t - e.trip) / 0.5) * Math.PI) : 0;
    if (state !== 'set' && !hop)
      legs +=
        dt *
        (e.kicking && !stop ? 10.4 + 3.6 * Math.min(1.1, e.cad / T.kick.need) : 10) *
        Math.min(1, Math.max(0.4, e.me.v));
    lk.mood = e.blown || (e.tired > 0.6 && !e.kicking) ? 'weary' : null;
    drawPark(c, w, d, tm, X);
    if (e.kicking && !stop && e.cad > T.kick.need * 0.7)
      for (let i = 0; i < 8; i++) {
        const x = X - 34 - ((rnd(i) * 90 + tm * 260) % 130),
          y = crossRow(2) + crossLift(X, X, d) - 110 + i * 13;
        limb(c, [x, y], [x - 34, y], 2.4, i % 2 ? '#eaff3dc0' : '#ffffffb0');
      }
    drawCrossPack(c, w, X, e, {
      legs,
      look: lk,
      pose: state === 'set' ? 'rest' : stop && after > 0.5 && place < 4 ? 'win' : 'run',
      tm,
      end: !!stop,
      hop,
      trip,
    });
    if (lk.mood) drawSweat(c, X + 8, crossRow(2) + crossLift(X, X, d) - 118, tm);
    const now = stop ? place : e.place();
    box(c, w - 130, 10, 120, 62, '#150a1be0', 12);
    OLY_TEXT(c, olyNth(now), w - 70, 42, 36, now < 4 ? '#ffd23d' : '#fff');
    OLY_TEXT(
      c,
      stop
        ? mmss(e.me.done * T.clock)
        : e.kicking
          ? `${Math.max(0, Math.ceil(((T.finish - d) * T.real) / T.finish))}m to go`
          : lap === T.laps - 1
            ? 'Last lap'
            : `Lap ${lap + 1} of ${T.laps}`,
      w - 70,
      63,
      19,
      '#eaff3d',
    );
    drawJumpCount(c, e.jumps);
    const j = state === 'run' && !e.kicking ? e.next() : null,
      far = j && !j.done ? j.d - d : 99;
    if (far < 27 && far > T.window[0])
      drawJumpNow(
        c,
        Math.min(w - 52, X + 128),
        122,
        far < T.window[1],
        tm,
        j.kind === 'bales' ? 'HAY BALES' : 'BARRIER',
      );
    if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
    const on = state === 'run',
      at = on ? e.where() : '',
      due = on && !e.kicking && far > T.window[0] && far < T.window[1];
    $('ltNeedle').style.left = e.kicking
      ? Math.min(98, (e.cad / T.kick.need) * 85) + '%'
      : Math.min(98, Math.max(2, e.x)) + '%';
    feet.R.classList.toggle('lit', on && (e.kicking || at === 'low'));
    feet.L.classList.toggle('lit', on && (e.kicking || at === 'high'));
    feet.D.classList.toggle('lit', due);
    feet.D.classList.toggle('due', due);
    const word = !on
      ? 'Get ready'
      : e.kicking
        ? e.cad > T.kick.need * 0.9
          ? 'Flying!'
          : 'Faster! Faster!'
        : due
          ? 'Jump now!'
          : e.blown
            ? 'Legs gone!'
            : { in: 'Good effort', low: 'Too easy. Push!', high: 'Too hard. Ease off!' }[at];
    if (word !== last) {
      $('ltWord').textContent = last = word;
      $('ltWord').classList.toggle('warn', (at === 'high' && !e.kicking) || !!e.blown);
    }
    const front = Math.max(...e.men.map(q => q.d)) - d;
    $('ltRate').textContent = front > 0.5 ? `${Math.max(1, Math.round(front))}m behind the leader` : 'In the lead!';
    const part = Math.max(0, Math.min(1, d / T.finish));
    $('ltDist').style.width = part * 100 + '%';
    $('ltDistN').textContent = `${((part * T.real) / 1000).toFixed(1)} of 8 km`;
    $('ltLac').style.width = e.tired * 100 + '%';
    $('ltLac').className = e.tired > 0.55 ? 'high' : '';
    $('ltLacN').textContent = Math.round(e.tired * 100) + '%';
  });
};
export const crossParty = (place, men) => {
  const r = me(),
    t0 = performance.now(),
    had = crossPlace(r),
    at = place || had || 1,
    len = songLen(PARKSONGS.crossparty),
    podium = olyPodium(r, at, men || [1, 3], CROSS_PRIZE, CROSS_LOOKS);
  if ($('finale').hidden) setBackTo(document.activeElement);
  $('finale').hidden = false;
  showFinFace(r);
  $('finale').setAttribute('aria-label', 'Cross country medal ceremony');
  cancelAnimationFrame(finFrame);
  stopMusic();
  hushBand(0.03);
  $('finT').textContent =
    place || had
      ? `${r.name} won ${OLY_MEDALS[at].name.toLowerCase()} at the European Cross Country Championships. This is a make-believe ceremony for the game.`
      : 'Preview only. Finish in the top three of the European Cross Country Championships to win a medal.';
  $('finX').textContent = 'Leave the podium';
  if (!calm) tapeStart('race-crossparty', true);
  const tick = now => {
    if ($('finale').hidden) return;
    const t = calm ? 27 : Math.max(0, now - t0) / 1000;
    if (!calm) {
      if (t < 110) keepPlaying('song', t, len, 9000, 0.55, songBar('crossparty'));
      else hushBand(0.6);
    }
    drawOlyParty($('finCv'), t, r.name, at, podium, CROSS_SCENE);
    if (!calm) setFinFrame(requestAnimationFrame(tick));
  };
  document.fonts.ready.then(() => {
    cancelAnimationFrame(finFrame);
    setFinFrame(requestAnimationFrame(tick));
  });
  $('finX').focus();
};
const crossEnd = (g, still) => {
  if (g.master) return masterEnd(g, still);
  hushBand();
  const r = S.runners[g.id];
  if (!r) return;
  const T = CROSS,
    e = g.e,
    table = still ? null : e.table(),
    place = still ? 3 : e.place(),
    won = place < 4,
    old = r.crossTop || 0,
    won1 = won && !g.practice && !r.train.cross,
    p = profileOf(r),
    el = $('trEnd'),
    men = still ? [1, 3] : table.filter(q => !q.me).map(q => q.who);
  if (!g.practice) {
    if (!still && e.me.done) r.crossBest = Math.min(r.crossBest || 1e6, Math.round(e.me.done * T.clock));
    r.crossTop = old ? Math.min(old, place) : place;
    if (won1) {
      r.train.cross = 1;
      delete r.owedCross;
      offerKit(r, CROSS_PRIZE);
    }
    save(r);
  }
  const m = OLY_MEDALS[place],
    missed = 2 * T.laps - e.good;
  $('trCard').hidden = $('ltPad').hidden = $('trStop').hidden = true;
  $('ltPad').classList.remove('sprint');
  const why = still
    ? ''
    : missed > 1
      ? `You missed ${missed} of the ${2 * T.laps} jumps, and each one cost you 3 to 5 metres. Clear at least ${2 * T.laps - 1} to stay with the leaders. Wait for the sign to turn red, and then press Jump straight away.`
      : e.behind > 9
        ? 'You were too far back when you reached the hill. Stay in the green for longer. Ease off just before the mud and the sand, and push in the tight turns.'
        : 'You were right there at the last hill! Use both thumbs, and hit Kick even faster, all the way to the line.';
  el.innerHTML = `${won ? `<div class="olyMedal">${crossBadge(place)}</div>` : ''}<h2>${won ? (place === 1 ? 'European champion!' : `${m.name} medal!`) : `${olyNth(place)} in Europe`}</h2>${still ? '' : `<p>${e.men.length + 1} runners, and ${esc(r.name)} finished <b>${olyNth(place)}</b> in <b>${mmss(e.me.done * T.clock)}</b>.</p><table><tr><td>Time in the green zone</td><td class="t">${pct(e.green())}</td></tr><tr><td>Obstacles cleared</td><td class="t">${e.good} of ${2 * T.laps}</td></tr></table>`}${g.practice ? `<p><b>That was practice, so nothing has changed.</b>${crossOpen(r) ? '' : ` The real one in the shop unlocks after ${T.blocks} blocks of each kind of training.`}</p>` : won1 ? `${chTable(p, r)}<p>You are ${secsWord(p.T - fitness(r))} faster in every race from now on.</p><p><b>You also won the champion’s tracksuit.</b> It is under Prizes in the shop.</p>` : won ? `<p>${place < old ? `A better medal! It was ${OLY_MEDALS[old].name.toLowerCase()} before.` : r.crossTop === place ? 'That matches your best medal.' : `Your best is still ${OLY_MEDALS[r.crossTop].name.toLowerCase()}.`}</p>` : ''}${won || still ? '' : `<p><b>What to try next time:</b> ${why}</p><p>${g.practice || g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.'}</p>`}${table ? `<table class="olyTable"><tr><th>Place</th><th>Runner</th><th>Time</th></tr>${table.map((q, i) => `<tr${q.me ? ' class="mine"' : ''}><td>${i + 1}</td><td>${q.me ? esc(r.name) : CROSS_FIELD[q.who].name}<br><small>${q.me ? 'You' : CROSS_FIELD[q.who].from}</small></td><td class="t">${mmss(q.t)}</td></tr>`).join('')}</table>` : ''}
    <div class="row" style="justify-content:center">${won ? '<button class="go" id="trParty">Watch the medal ceremony</button>' : ''}<button ${won ? '' : 'class="go" '}id="trAgain">${won ? 'Race again' : 'Try again'}</button><button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
  el.style.pointerEvents = 'none';
  setTimeout(() => (el.style.pointerEvents = ''), 1000);
  el.hidden = false;
  el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  $('trAgain').onclick = () => openCross(g.practice);
  $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
  if (won) {
    $('trParty').onclick = () => crossParty(place, men);
    crossParty(place, men);
    setBackTo($('trParty'));
  }
};

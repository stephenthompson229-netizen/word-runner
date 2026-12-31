/* BEAT THE STEAM TRAIN
   14 miles up a Welsh valley and back, with one button. Hold it to dive down the hills, and let go to climb and fly. The race is worked out by makeSteam in steam.js. It opens to runners who have finished STEAM.done other challenge. Until STEAM.from it is only in the practice list on the settings page. */
import { $, mmss, secsWord } from '../../core/tools.js';
import { S, me, save } from '../../core/save.js';
import { fitness, keepOld, profileOf } from '../../core/fitness.js';
import { IS_OPEN } from '../../core/opening.js';
import { look } from '../../core/looks.js';
import { box, calm, fit } from '../../drawing/art.js';
import { beep, stopMusic } from '../../sound/sound.js';
import { hushBand, keepPlaying, songBar, songLen } from '../../sound/bands.js';
import { makeTape } from '../../sound/songs.js';
import { tapeStart, viaTape, warmUp } from '../../sound/voices.js';
import { COUNT_SECS, countIn, drawCount } from '../../sound/countdown.js';
import { PARKSONGS } from '../../sound/tunes.js';
import { animate, go, session, setSession, view } from '../../pages/moving.js';
import { hms } from '../../pages/profile.js';
import { finFrame, offerKit, setBackTo, setFinFrame, showFinFace } from '../../pages/finale.js';
import { opensWhen } from '../../pages/soon.js';
import { showPic } from '../../sessions/session.js';
import { masterEnd } from '../master/page.js';
import { chBuilds, chNeeds, chPic, chTable } from '../needs.js';
import { CHALLENGES } from '../play.js';
import {
  drawBoiler,
  drawSteamMap,
  drawSteamParty,
  drawValley,
  makeSteam,
  stTrain,
  steamBadge,
  steamPic,
} from './race.js';
import { OLY_TEXT } from '../olympic/race.js';

export const steamDone = r => CHALLENGES.filter(c => c.id !== 'steam' && c.did(r)).length,
  steamOpen = r => !!r.train.steam || steamDone(r) >= STEAM.done,
  steamTime = r => (r.steamBest ? hms(r.steamBest) : '');
export const steamNeed = r =>
  `Finish any ${STEAM.done === 1 ? 'other challenge' : `${STEAM.done} other challenges`} first${STEAM.done > 1 ? `. ${steamDone(r)} of ${STEAM.done} done` : ''}`;
export const steamShelf = r => {
  const T = STEAM,
    open = steamOpen(r),
    did = r.train.steam,
    paid = r.owedSteam,
    q = {
      id: 'steam',
      open,
      did,
      paid,
      cost: T.cost,
      rule: 'Finish any other challenge to unlock',
      goals: [
        [
          'Finish any other challenge, to show that you are ready',
          steamDone(r) ? 'Done' : 'None finished yet',
          Math.min(1, steamDone(r) / T.done),
        ],
      ],
    };
  return `<div class="shelf"><h2>Beat the Steam Train</h2><p class="small">One of the hardest challenges in the game. Race a little steam train for ${T.miles} miles, up a Welsh valley and all the way back. Dive down the hills, fly off the tops, and get home first. It is based on a real race that started in 1984.</p>${chBuilds(r, 'steam')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="steam" data-id="tywyn" ${open && (did || paid || r.pts >= T.cost) ? '' : 'disabled'}>${chPic(r, q, steamPic())}${did ? 'Race the train again' : 'Race the steam train'}<small>One button, and a lot of skill. Hold it down the hills, let go to fly, and land smoothly to build up steam.</small><small class="good"><b>${did ? `You beat the train!${r.steamBest ? ` Your best time is ${steamTime(r)}` : ''}` : 'Get home first to boost your fitness for good, and win a brass engine whistle, an engine driver’s outfit, and a party at the station'}</b></small><small class="${paid && !did ? 'junk' : ''}">${!open ? '' : did ? 'Free' : paid ? '<b>Already paid for. Try again</b>' : T.cost + ' points, and then every try is free'}</small></button></div></div>`;
};
export const openSteam = practice => {
  const r = me();
  if (!r || (!practice && (!IS_OPEN.steam || !steamOpen(r) || (!r.train.steam && !r.owedSteam && r.pts < STEAM.cost))))
    return;
  const g = { practice, kind: 'steam', id: r.id, fun: practice || !!r.train.steam };
  go('home');
  setSession(g);
  go('track');
};
/* a runner who plays by itself, for the moving picture before the start */
const steamSelf = e => {
  e.hold = e.air ? e.vy < 0 && e.slope(e.d + e.vx * 0.3) < -0.1 : e.slope(e.d + e.vx * 0.06) < -0.04;
};
const steamView = (e, v, dt, stop) => {
  const s = e.speed(),
    hi = Math.max(0, e.y - e.ground(e.d));
  v.zoom +=
    (Math.max(0.6, Math.min(0.92, 0.92 - Math.max(0, s - 270) / 1500 - Math.max(0, hi - 50) / 600)) - v.zoom) *
    Math.min(1, dt * 1.8);
  v.cam += (Math.max(0, e.y - 165) - v.cam) * Math.min(1, dt * 7);
  const to = e.back ? -1 : 1;
  v.flip = e.turning ? Math.cos(Math.PI * (1 - Math.min(1, e.turning / 0.9))) : to;
  v.dust = Math.max(0, v.dust - dt * 2.4);
  v.bad = Math.max(0, v.bad - dt);
  if (!stop) v.legs += dt * (e.air ? 3 : 5 + Math.min(9, s / 42));
};
export const steamBrief = (g, r) => {
  const T = STEAM,
    free = g.fun || r.owedSteam;
  $('trCv').setAttribute(
    'aria-label',
    'Your runner on the green hills of a Welsh valley, beside a red steam engine and its carriages',
  );
  $('trH').textContent = g.practice ? 'Beat the Steam Train practice' : 'Beat the Steam Train';
  $('trWhere').textContent = 'Tywyn, Wales';
  $('trShout').textContent = 'The driver is ready. When the whistle blows, run!';
  $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
  $('trCard').hidden = false;
  $('trCard').innerHTML =
    `<h2>One button. ${T.miles} miles. One steam train.</h2><p style="margin:6px 0 12px">Run up the valley to Abergynolwyn, turn round, and get back to Tywyn before the train does. It takes just over a minute, and it is <b>hard</b>. You will need a few tries to get the feel of it.</p>${chBuilds(r, 'steam', g.practice)}
    <div class="keyTip"><h3>Hold down the hills. Let go up them.</h3><p><b>Hold</b> on the bright slopes with the arrows, and you dive down them and speed up.</p><p><b>Let go</b> at the bottom, and all that speed throws you up the next hill and into the air.</p></div>
    <div class="how"><p><b>1. Use the big button,</b> or press anywhere on the picture.<span class="byKey"> Key: hold the space bar.</span> The first few hills tell you what to do.</p>
    <p style="margin-top:10px"><b>2. Land on a downhill slope.</b> In the air, wait until a bright slope is coming up under you, and then hold to drop onto it. A <b>smooth landing</b> makes you faster. Land on an uphill slope and you go <b>thud</b>, and lose some speed.</p><p style="margin-top:10px"><b>Watch the ring.</b> It shows where you are going to land. <b>Green</b> is a good downhill landing. If it is <b>orange</b>, hold to land sooner, or let go to fly further.</p>
    <p style="margin-top:10px"><b>3. Build up steam.</b> Smooth landings and brass whistles fill your boiler. When it is full you get <b>FULL STEAM</b> for a few seconds, and nothing can keep up with you. A thud lets steam out.</p>
    <p style="margin-top:10px"><b>4. Fly over the stone walls.</b> They stand just past the top of some hills. If you are running well you hurdle them. You only have to climb one if you are going very slowly.</p>
    <p style="margin-top:10px"><b>5. Watch the train.</b> It is faster than a runner, but it stops for water at Dolgoch, both ways, and for longer at Abergynolwyn. That is your chance. On the way home <b>everything runs the other way</b>, so be ready!</p></div>
    <h3 style="margin:16px 0 6px">The real race</h3><p>Every August hundreds of runners race a steam train on the Talyllyn Railway in Wales. The first race was in 1984, with about 48 runners. The course is fields, farm tracks and hills beside the line, and the train takes about an hour and three quarters. Only the best runners beat it. The record is just over 1 hour 18 minutes.</p>
    <p class="small" style="margin:12px 0 0">The hills in the game are much bouncier than the real ones. The course is made up, and the race is not connected with the game or with the railway.</p>
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and nothing you win here is kept.' : g.fun ? `You have already beaten the train, so this is free.${r.steamBest ? ` Your best time is ${steamTime(r)}. Can you beat it?` : ''}` : r.owedSteam ? 'You have already paid, so this try is free.' : `It costs ${T.cost} points once, and after that every try is free.`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Go to the start line' : `Enter the race for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
  $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
  $('trGo').onclick = () => runSteam(g);
  warmUp('race-steam');
  if (viaTape() && !S.mute) setTimeout(() => makeTape('race-steam').then(() => warmUp('race-steamparty')), 500);
  const lk = look(r),
    v = { zoom: 0.85, cam: 0, flip: 1, dust: 0, bad: 0, legs: 0 };
  let e = makeSteam(),
    was = 0;
  e.d = T.mile * 1.2;
  e.y = e.ground(e.d);
  e.s = 300;
  animate(t => {
    const { c, w } = fit($('trCv')),
      dt = Math.min(0.05, t - was);
    was = t;
    steamSelf(e);
    e.step(dt);
    for (const n of e.news.splice(0))
      if (n === 'smooth') {
        v.dust = 1;
        v.good = true;
      }
    if (e.d > T.mile * 6.4) {
      e = makeSteam();
      e.d = T.mile * 1.2;
      e.y = e.ground(e.d);
      e.s = 300;
    }
    steamView(e, v, dt);
    drawValley(c, w, e, {
      ...v,
      look: lk,
      pose: 'run',
      tm: t,
      train: e.d / T.mile + 0.12 + 0.1 * Math.sin(t * 0.3),
      go: 1,
    });
  });
};
const STEAM_PLACES = [
  [1, 'Out of town and into the fields. The hills are getting bigger!'],
  [2.75, 'Into the woods. The viaduct and the waterfall are just ahead.'],
  [4.45, 'Up into the high valley. Big hills, big jumps!'],
  [8, 'Homeward bound! Everything is back to front now.'],
  [11.3, 'Out of the woods. Less than three miles to go!'],
  [13, 'There is the sea! Last mile, give it everything!'],
];
const steamToot = () => {
  beep([740], 'square', 0.16);
  setTimeout(() => beep([740, 988], 'square', 0.3), 230);
};
const runSteam = g => {
  const r = me(),
    T = STEAM;
  if (g !== session || g.over || g.tap || (!g.practice && (!IS_OPEN.steam || !steamOpen(r)))) return;
  if (!g.fun && !r.owedSteam) {
    if (r.pts < T.cost) return go('shop');
    keepOld(r);
    r.pts -= T.cost;
    r.owedSteam = 1;
    save(r);
  }
  const e = (g.e = makeSteam());
  if (calm) {
    g.over = true;
    return steamEnd(g, true);
  }
  tapeStart('race-steam');
  const song = PARKSONGS.steam,
    lk = { ...look(r), track: {} },
    v = { zoom: 0.88, cam: 0, flip: 1, dust: 0, bad: 0, legs: 0 };
  let state = 'set',
    t = -COUNT_SECS,
    was = 0,
    said = '',
    hush = 0,
    stop = 0,
    last = '',
    seen = 0,
    ahead = null,
    told = 0,
    rate = '',
    stopAt = -1,
    before = 0;
  $('trCard').hidden = $('trWhere').hidden = true;
  $('stPad').hidden = $('trStop').hidden = false;
  $('stPad').focus({ preventScroll: true });
  showPic();
  const say = (s, secs = 0) => {
      if (s !== said) $('trShout').textContent = said = s;
      hush = t + secs;
    },
    count = countIn(s => say(s, s === 'Go!' ? 0.9 : 0));
  g.tap = () => {};
  g.press = on => {
    $('stHold').classList.toggle('down', on);
    if (state === 'run') e.hold = on;
    g.held = on;
  };
  g.peek = () => ({
    state,
    t,
    d: e.d,
    y: e.y,
    air: e.air,
    vx: e.vx,
    vy: e.vy,
    speed: e.speed(),
    slope: e.slope(e.d),
    steam: e.steam,
    full: e.full,
    back: e.back,
    train: stTrain(e.t),
    end: e.end,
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
      e.hold = !!g.held;
      steamToot();
      say('The whistle blows! Off you go!', 1.6);
    }
    if (state === 'run') {
      e.step(dt);
      const m = e.d / T.mile,
        tr = stTrain(e.t);
      for (const n of e.news.splice(0)) {
        if (n === 'smooth') {
          v.dust = 1;
          v.good = true;
          beep([523 + 60 * Math.min(6, e.run), 784 + 80 * Math.min(6, e.run)], 'sine', 0.06);
          say(e.run > 2 ? `Smooth! ${e.run} in a row!` : 'Smooth landing!', 0.9);
        } else if (n === 'thud') {
          v.dust = 1;
          v.good = false;
          v.bad = 0.7;
          beep([150, 90], 'triangle', 0.1);
          say('Thud! Try to make the ring turn green.', 1.2);
        } else if (n === 'land') {
          v.dust = 0.7;
          v.good = true;
        } else if (n === 'whistle') beep([1318, 1760], 'square', 0.04);
        else if (n === 'wall') {
          v.bad = 0.6;
          beep([200, 160, 120], 'triangle', 0.08);
          say('Too slow to jump the wall! Up and over.', 1.2);
        } else if (n === 'over') {
          beep([660, 880], 'sine', 0.05);
          say('Over the wall!', 0.9);
        } else if (n === 'full') {
          steamToot();
          say('FULL STEAM! Go, go, go!', 2);
        } else if (n === 'turn') {
          beep([523, 659, 784], 'triangle', 0.1);
          say('Abergynolwyn! Round the flag and back again!', 1.6);
        } else if (n === 'home') say('Homeward bound! Everything runs the other way now.', 2);
      }
      while (seen < STEAM_PLACES.length && m > STEAM_PLACES[seen][0]) {
        if (t > hush - 0.4) say(STEAM_PLACES[seen][1], 2.2);
        seen++;
      }
      const k = T.train.findIndex(x => Math.abs(tr - x[0]) < 0.001);
      if (k !== stopAt) {
        if (k >= 0) {
          beep([392, 330], 'triangle', 0.16);
          if (t > hush - 0.6)
            say(
              k === 1
                ? 'The train has stopped at Abergynolwyn, and the engine is changing ends!'
                : 'The engine has stopped for water. Now is your chance!',
              1.8,
            );
        } else if (stopAt >= 0) {
          steamToot();
          if (t > hush - 0.6) say('Toot toot! The train is off again.', 1.4);
        }
        stopAt = k;
      }
      const lead = m > tr;
      if (lead !== ahead && t > 4) {
        if (ahead !== null && t > hush - 0.5)
          say(lead ? 'You are past the train! The passengers are cheering!' : 'The train is going past you!', 1.6);
        ahead = lead;
      }
      if (t > hush && t - told > 6) {
        told = t;
        say(
          e.speed() < 215
            ? 'Hold on the bright slopes to build up speed.'
            : lead
              ? 'You are in front. Keep it smooth!'
              : 'The train is in front. Bigger jumps, smoother landings!',
          1.5,
        );
      }
      if (e.end || e.t >= T.home) {
        state = e.end ? 'done' : 'gone';
        e.end = state;
        stop = tm;
        e.hold = false;
        $('stPad').hidden = $('trStop').hidden = true;
        if (state === 'done') {
          say(`${r.name} IS HOME FIRST! The train is beaten!`);
          beep([523, 659, 784, 1047, 1319], 'triangle', 0.15);
          steamToot();
        } else {
          say('Toot toot! The train is home, and you are still out in the hills.');
          beep([392, 330, 262], 'triangle', 0.2);
        }
      }
    }
    const after = stop ? tm - stop : 0;
    if (stop) {
      hushBand(0.6);
      if (state === 'done') {
        e.d += Math.max(0, 1 - after / 2.2) * 260 * dt;
        e.y = 0;
        e.air = false;
        e.s = 200;
      }
      if (after > (state === 'done' ? 3.2 : 3)) {
        g.over = true;
        return (steamEnd(g), false);
      }
    } else if (t >= 0) keepPlaying('song', t, songLen(song), 9000, 0.5, songBar('steam'));
    const { c, w } = fit($('trCv'));
    steamView(e, v, state === 'set' ? 0 : dt, stop && (state === 'gone' || after > 2));
    lk.mood = v.bad > 0 || state === 'gone' ? 'weary' : null;
    const tr = stTrain(Math.max(0, e.t + (stop ? after : 0))),
      go = Math.max(0, Math.min(1, (tr - before) / Math.max(0.001, dt) / 0.15));
    before = tr;
    drawValley(c, w, e, {
      ...v,
      look: lk,
      pose:
        state === 'set'
          ? 'rest'
          : state === 'done' && after > 1
            ? 'win'
            : state === 'gone' && after > 0.4
              ? 'rest'
              : 'run',
      tm,
      train: tr,
      go: state === 'set' ? 0.12 : go,
    });
    drawSteamMap(c, 10, 10, w - 128, e, tr, tm);
    {
      const gap = Math.round(((e.d / T.mile - tr) * 1609) / 10) * 10,
        lead = gap >= 0;
      box(c, w - 110, 10, 100, 56, '#150a1be0', 12);
      OLY_TEXT(
        c,
        stop ? (state === 'done' ? 'WON' : 'LOST') : `${Math.abs(gap)}m`,
        w - 60,
        40,
        30,
        lead ? '#eaff3d' : '#ff9d8a',
        90,
      );
      OLY_TEXT(c, stop ? hms(e.clock()) : lead ? 'in front' : 'behind', w - 60, 59, 16, '#fff', 92);
    }
    drawBoiler(c, 42, 104, 27, e.full ? e.full / T.steam.secs : e.steam, e.full > 0, tm);
    if (e.full > 0 && !stop)
      OLY_TEXT(c, 'FULL STEAM!', w / 2 + 24, 112, 44 + Math.sin(tm * 14) * 2, '#ffd23d', 260, '#24102f');
    if (e.air && e.y - e.ground(e.d) > 95 && !stop)
      OLY_TEXT(c, `${Math.round((e.y - e.ground(e.d)) / 11)}m high!`, w - 70, 96, 24, '#fff', 120, '#24102f');
    if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
    const on = state === 'run' && !e.turning,
      down = e.slope(e.d + e.vx * 0.05) < -0.12,
      hint = on && !e.air && e.d < T.mile * 3 && down && !e.hold;
    $('stHold').classList.toggle('due', hint);
    $('stHold').classList.toggle('hot', e.full > 0);
    $('stHoldB').textContent = e.hold ? 'Let go to fly' : 'HOLD';
    const word = !on
      ? state === 'run'
        ? 'Turn round!'
        : 'Get ready'
      : e.stun > 0
        ? 'Climbing the wall'
        : v.bad > 0
          ? 'Thud!'
          : e.full > 0
            ? 'FULL STEAM!'
            : e.air
              ? e.y - e.ground(e.d) > 60
                ? 'Flying!'
                : 'In the air'
              : e.hold
                ? down
                  ? 'Diving!'
                  : 'Let go!'
                : down
                  ? 'Hold!'
                  : 'Running';
    if (word !== last) {
      $('stWord').textContent = last = word;
      $('stWord').classList.toggle('warn', ['Thud!', 'Let go!', 'Climbing the wall'].includes(word));
    }
    const s = `${Math.round((e.speed() / 185) * 8)} mph${e.run > 1 ? `, ${e.run} smooth landings in a row` : ''}`;
    if (s !== rate) $('stRate').textContent = rate = s;
  });
};
const steaming = () =>
    view === 'track' && session && session.kind === 'steam' && session.press && !session.over ? session : null,
  steamHold = on => {
    const g = steaming();
    if (g) g.press(on);
  };
for (const id of ['stHold', 'trCv']) {
  $(id).addEventListener('pointerdown', e => {
    if (!steaming() || e.button) return;
    e.preventDefault();
    steamHold(true);
  });
  $(id).addEventListener('contextmenu', e => {
    if (steaming()) e.preventDefault();
  });
}
export const steamLetGo = () => steamHold(false);
const steamKey = e =>
  steaming() &&
  !e.ctrlKey &&
  !e.metaKey &&
  !e.altKey &&
  [' ', 'ArrowDown', 'ArrowRight', 'Enter'].includes(e.key) &&
  !(e.target.id === 'trStop');
export const steamKeys = e => {
  if (!steamKey(e)) return;
  e.preventDefault();
  if (!e.repeat) steamHold(true);
};
export const steamKeysUp = e => {
  if (!steamKey(e)) return;
  e.preventDefault();
  steamHold(false);
};

export const steamParty = () => {
  const r = me(),
    t0 = performance.now(),
    a = STEAM_PRIZE,
    has = !!r.train.steam,
    len = songLen(PARKSONGS.steamparty);
  if ($('finale').hidden) setBackTo(document.activeElement);
  $('finale').hidden = false;
  showFinFace(r);
  $('finale').setAttribute('aria-label', 'Party at the station');
  cancelAnimationFrame(finFrame);
  stopMusic();
  hushBand(0.03);
  $('finT').textContent =
    (has
      ? `${r.name} beat the steam train over ${STEAM.miles} miles, and won the brass engine whistle. Tea and cake for everybody!`
      : 'Preview only. Get home first in Beat the Steam Train to win the brass engine whistle.') +
    ' This is a make-believe party for the game.';
  $('finX').textContent = 'All aboard! Goodbye';
  const lk = {
    ...look(r),
    vest: a.vest,
    shorts: a.kit.short,
    socks: a.kit.sock,
    hat: { style: a.kit.hat.style, c: a.kit.hat.c },
    glasses: null,
  };
  if (!calm) tapeStart('race-steamparty', true);
  const tick = now => {
    if ($('finale').hidden) return;
    const t = calm ? 9 : Math.max(0, now - t0) / 1000;
    if (!calm) {
      if (t < 90) keepPlaying('song', t, len, 9000, 0.55, songBar('steamparty'));
      else hushBand(0.6);
    }
    drawSteamParty($('finCv'), t, r.name, lk, len / 4, has);
    if (!calm) setFinFrame(requestAnimationFrame(tick));
  };
  document.fonts.ready.then(() => {
    cancelAnimationFrame(finFrame);
    setFinFrame(requestAnimationFrame(tick));
  });
  $('finX').focus();
};
const steamEnd = (g, still) => {
  if (g.master) return masterEnd(g, still);
  hushBand();
  const r = S.runners[g.id];
  if (!r) return;
  const T = STEAM,
    e = g.e,
    won = still || e.end === 'done',
    time = still ? 0 : Math.min(T.clock - 1, e.clock()),
    p = profileOf(r),
    el = $('trEnd'),
    won1 = won && !g.practice && !r.train.steam,
    old = r.steamBest || 0,
    n = e.count;
  if (!g.practice && won) {
    if (!still) r.steamBest = old ? Math.min(old, time) : time;
    if (won1) {
      r.train.steam = 1;
      delete r.owedSteam;
      offerKit(r, STEAM_PRIZE);
    }
    save(r);
  }
  $('trCard').hidden = $('stPad').hidden = $('trStop').hidden = true;
  const left = Math.max(0.1, T.miles - e.d / T.mile),
    share = n.land ? n.smooth / n.land : 0;
  const tip =
    n.land < 12
      ? 'you hardly left the ground. Hold all the way down each bright slope, and let go right at the bottom, so that your speed throws you into the air'
      : n.thud > 6
        ? `you had ${n.thud} thuds. In the air, look for the next bright slope. Hold only when it is nearly underneath you, so that you come down on it`
        : n.walls > 4
          ? 'the stone walls cost you a lot of speed. Get a good dive on the hill before each wall, and you will sail over it'
          : share < 0.4
            ? 'you are flying well. Now work on your landings. The closer you come down to the angle of the slope, the smoother it is'
            : 'you were very close! Fill the boiler with smooth landings and whistles, because every burst of full steam gains you a lot of ground';
  el.innerHTML = `${won ? `<div class="olyMedal">${steamBadge(true)}</div>` : ''}<h2>${won ? 'You beat the steam train!' : left < 1 ? 'So close! The train got home first' : 'The train got home first'}</h2>${still ? '' : `<p>${won ? `Home in <b>${hms(time)}</b>, and the train was <b>${mmss(T.clock - time)}</b> behind you.` : `The train was home in <b>${hms(T.clock)}</b>. You had <b>${left.toFixed(1)} ${left.toFixed(1) === '1.0' ? 'mile' : 'miles'}</b> to go.`}</p><table><tr><td>Smooth landings</td><td class="t">${n.smooth} of ${n.land}</td></tr><tr><td>Best run of smooth landings</td><td class="t">${e.best}</td></tr><tr><td>Thuds</td><td class="t">${n.thud}</td></tr><tr><td>Walls climbed</td><td class="t">${n.walls}</td></tr><tr><td>Brass whistles</td><td class="t">${n.whistle}</td></tr><tr><td>Bursts of full steam</td><td class="t">${n.full}</td></tr></table>`}
    ${g.practice ? `<p><b>That was practice, so nothing has changed.</b>${IS_OPEN.steam ? (r.train.steam ? '' : ' The real one is in the shop.') : ` The real race opens ${opensWhen(T).replace(/^./, x => x.toLowerCase())}.`}</p>` : won1 ? `<div class="big pb">You won the brass engine whistle!</div>${chTable(p, r)}<p>You are ${secsWord(p.T - fitness(r))} faster in every race from now on. You also won the <b>engine driver’s outfit</b>. It is under Prizes in the shop.</p>` : won && !still ? `<p>${old && time < old ? `A new best time! It was ${hms(old)}.` : `Your best time is ${steamTime(r)}.`}</p>` : ''}${won ? '' : `<p><b>What to try next time:</b> ${tip}.</p><p>${g.practice || g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.'}</p>`}
    <div class="row" style="justify-content:center">${won ? '<button class="go" id="trParty">Go to the station party</button>' : ''}<button ${won ? '' : 'class="go" '}id="trAgain">${won ? 'Race again' : 'Try again'}</button><button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
  el.style.pointerEvents = 'none';
  setTimeout(() => (el.style.pointerEvents = ''), 1000);
  el.hidden = false;
  $('trShout').textContent = won
    ? 'The driver takes off his cap to you!'
    : 'The passengers wave as you come in. Have another go!';
  el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  $('trAgain').onclick = () => openSteam(g.practice);
  $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
  if (won) {
    $('trParty').onclick = steamParty;
    steamParty();
    setBackTo($('trParty'));
  }
};

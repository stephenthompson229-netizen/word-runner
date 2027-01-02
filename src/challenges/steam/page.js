/* BEAT THE STEAM TRAIN
   14 miles up a Welsh valley and back, with one button. Hold it to dive down the hills, and let go to climb and fly. The race is worked out by makeSteam in steam.js. It opens to runners who have finished STEAM.done other challenge. Until STEAM.from it is only in the practice list on the settings page. */
import { $, mmss, secsWord } from '../../core/tools.js';
import { me, save } from '../../core/save.js';
import { fitness, profileOf } from '../../core/fitness.js';
import { IS_OPEN } from '../../core/opening.js';
import { look } from '../../core/looks.js';
import { box, fit } from '../../drawing/art.js';
import { beep } from '../../sound/sound.js';
import { hushBand, keepPlaying, songBar, songLen } from '../../sound/bands.js';
import { COUNT_SECS, drawCount } from '../../sound/countdown.js';
import { PARKSONGS } from '../../sound/tunes.js';
import { animate, session, view } from '../../pages/moving.js';
import { hms } from '../../pages/profile.js';
import { opensWhen } from '../../pages/soon.js';
import { chBuilds, chTable } from '../needs.js';
import { CHALLENGES } from '../play.js';
import { drawBoiler, drawSteamMap, drawSteamParty, drawValley, makeSteam, steamBadge, steamHome } from './race.js';
import { drawShout, makeDriver } from './driver.js';
import { OLY_TEXT } from '../olympic/race.js';
import { prizeLook, startParty } from '../../pages/stage.js';
import { briefPage, endPage, lineUp, raceOver, shelfOf, startRace, winPrize } from '../steps.js';

export const steamDone = r => CHALLENGES.filter(c => c.id !== 'steam' && c.did(r)).length,
  steamOpen = r => !!r.train.steam || steamDone(r) >= STEAM.done,
  steamTime = r => (r.steamBest ? hms(r.steamBest) : ''),
  /* how often they have beaten the train. Somebody who won before this was counted has won at least once. */
  steamWins = r => r.steamWins || (r.train.steam ? 1 : 0);
/* when the train gets home, on the clock of the race */
const trainClock = home => Math.round((home / STEAM.home) * STEAM.clock),
  coalWords = r => {
    const n = steamWins(r),
      T = STEAM;
    return n
      ? ` ${n < T.coal.most ? 'Every time you win, the driver puts more coal on the fire.' : 'The fire is as hot as it will go.'} The next train is due home in <b>${hms(trainClock(steamHome(n)))}</b>.`
      : r.steamMiss >= T.tea.from
        ? ` The driver is stopping for a longer cup of tea, so the next train is due home in <b>${hms(trainClock(steamHome(0, r.steamMiss)))}</b>.`
        : '';
  };
export const steamNeed = r =>
  `Finish any ${STEAM.done === 1 ? 'other challenge' : `${STEAM.done} other challenges`} first${STEAM.done > 1 ? `. ${steamDone(r)} of ${STEAM.done} done` : ''}`;
export const steamShelf = r => {
  const did = r.train.steam,
    T = STEAM;
  return shelfOf(r, 'steam', {
    about: `One of the hardest challenges in the game. Race a little steam train for ${T.miles} miles, up a Welsh valley and all the way back. Dive down the hills, fly off the tops, and get home first. It is based on a real race that started in 1984.`,
    place: 'tywyn',
    rule: 'Finish any other challenge to unlock',
    goals: [
      [
        'Finish any other challenge, to show that you are ready',
        steamDone(r) ? 'Done' : 'None finished yet',
        Math.min(1, steamDone(r) / T.done),
      ],
    ],
    start: ['Race the steam train', 'Race the train again'],
    how: `One button, and a lot of skill. Hold it down the hills, let go to fly, and land smoothly to build up steam.${coalWords(r)}`,
    win: did
      ? `You beat the train!${r.steamBest ? ` Your best time is ${steamTime(r)}` : ''}`
      : 'Get home first to boost your fitness for good, and win a brass engine whistle, an engine driver’s outfit, and a party at the station',
  });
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
  const T = STEAM;
  briefPage(g, r, {
    title: 'Beat the Steam Train',
    practice: 'Beat the Steam Train practice',
    sees: 'Your runner on the green hills of a Welsh valley, beside a red steam engine and its carriages',
    where: 'Tywyn, Wales',
    shout: 'The driver is ready. When the whistle blows, run!',
    card: `<h2>One button. ${T.miles} miles. One steam train.</h2><p style="margin:6px 0 12px">Run up the valley to Abergynolwyn, turn round, and get back to Tywyn before the train does. It takes just over a minute, and it is <b>hard</b>. You will need a few tries to get the feel of it.${r.train.steam ? '' : coalWords(r)}</p>${chBuilds(r, 'steam', g.practice)}
    <div class="keyTip"><h3>Hold down the hills. Let go up them.</h3><p><b>Hold</b> on the bright slopes with the arrows, and you dive down them and speed up.</p><p><b>Let go</b> at the bottom, and all that speed throws you up the next hill and into the air.</p></div>
    <div class="how"><p><b>1. Use the big button,</b> or press anywhere on the picture.<span class="byKey"> Key: hold the space bar.</span> The first few hills tell you what to do.</p>
    <p style="margin-top:10px"><b>2. Land on a downhill slope.</b> In the air, wait until a bright slope is coming up under you, and then hold to drop onto it. A <b>smooth landing</b> makes you faster, and every one in a row is worth more. Land on an uphill slope and you go <b>thud</b>, and lose some speed.</p><p style="margin-top:10px"><b>Watch the ring.</b> It shows where you are going to land. <b>Green</b> is a good downhill landing. <b>Gold</b> is a smooth one. If it is <b>orange</b>, hold to land sooner, or let go to fly further.</p>
    <p style="margin-top:10px"><b>3. Build up steam.</b> Smooth landings and brass whistles fill your boiler. When it is full you get <b>FULL STEAM</b>: a big push, and a few seconds when nothing slows you down. A thud lets steam out.</p>
    <p style="margin-top:10px"><b>4. Leap what is in the way:</b> walls, sheep, bogs and gates. <b>Hold</b> as you run up to one, and <b>let go just before it</b>. Run into it, and it slows you down.</p>
    <p style="margin-top:10px"><b>5. Race the train.</b> Run beside the <b>carriages</b> and the air pulls you along. The <b>smoke</b> behind the engine hides the ring. Go past, and the driver chases you! At a <b>shut gate</b> you leap, or wait. The train stops for water at Dolgoch, both ways, and at Abergynolwyn. On the way home <b>everything runs the other way</b>, so be ready!</p><p style="margin-top:10px"><b>6. High or low?</b> <b>Golden whistles</b> hang high up, and fill a third of the boiler. Fly high with the wind behind you, and stay low when it is in your face. Then <b>tap as fast as you can</b> along the platform!</p></div>
    <h3 style="margin:16px 0 6px">The real race</h3><p>Every August hundreds of runners race a steam train on the Talyllyn Railway in Wales. The first race was in 1984, with about 48 runners. The course is fields, farm tracks and hills beside the line, and the train takes about an hour and three quarters. Only the best runners beat it. The record is just over 1 hour 18 minutes.</p>
    <p class="small" style="margin:12px 0 0">The hills in the game are much bouncier than the real ones. The course is made up, and the race is not connected with the game or with the railway.</p>
    `,
    won: () =>
      `You have already beaten the train.${r.steamBest ? ` Your best time is ${steamTime(r)}. Can you beat it?` : ''}${coalWords(r)}`,
    start: ['Go to the start line', 'Enter the race'],
    run: runSteam,
  });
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
  /* practice and the master level always have the same train */
  const real = !g.practice && !g.master,
    coal = real ? Math.min(STEAM.coal.most, steamWins(me())) : 0,
    e = startRace(g, () => makeSteam(Math.random, coal, real ? me().steamMiss : 0), steamEnd);
  if (!e) return;
  const r = me(),
    T = STEAM;
  const song = PARKSONGS.steam,
    lk = { ...look(r), track: {} },
    v = { zoom: 0.88, cam: 0, flip: 1, dust: 0, bad: 0, legs: 0 };
  let state = 'set',
    t = -COUNT_SECS,
    was = 0,
    stop = 0,
    last = '',
    seen = 0,
    told = 0,
    rate = '',
    stopAt = -1,
    before = 0;
  const driver = makeDriver();
  let wind = 0,
    sprint = false,
    rain = 0;
  $('trWhere').hidden = true;
  const { say, quiet, count } = lineUp(g, () => t);
  g.tap = () => {};
  g.press = on => {
    $('stHold').classList.toggle('down', on);
    if (state === 'run') {
      e.hold = on;
      if (on) e.tapped = true;
    }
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
    train: e.train(),
    home: e.home,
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
      say(coal ? 'The driver puts on more coal! Off you go!' : 'The whistle blows! Off you go!', 1.6);
    }
    if (state === 'run') {
      e.step(dt);
      const m = e.d / T.mile,
        tr = e.train();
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
          say('Oof! Let go just before the wall to leap it.', 1.4);
        } else if (n === 'bog') {
          v.bad = 0.6;
          beep([180, 120, 90], 'triangle', 0.09);
          say('Squelch! Let go just before a bog to leap it.', 1.4);
        } else if (n === 'sheep') {
          v.bad = 0.5;
          beep([330, 290, 330, 290], 'sawtooth', 0.05);
          say('Baaaa! Let go just before a sheep to leap it.', 1.4);
        } else if (n === 'gold') {
          beep([1046, 1318, 1568, 2093], 'square', 0.05);
          say('A golden whistle!', 1);
        } else if (n === 'over') {
          beep([660, 880], 'sine', 0.05);
          say('Up and over!', 0.9);
        } else if (n === 'leap') {
          v.dust = 1;
          v.good = true;
          beep([392, 587], 'triangle', 0.06);
        } else if (n === 'pass') {
          steamToot();
          driver.shout('pass', tm);
          say(e.hurry ? 'You are past the train! The driver speeds up!' : 'You are past the train!', 1.6);
        } else if (n === 'chase') {
          steamToot();
          driver.shout('chase', tm);
          if (quiet(0.5)) say('You are getting away, so the driver is chasing you!', 1.6);
        } else if (n === 'behind') {
          driver.shout('behind', tm);
          say('The train is going past you! Stay beside it.', 1.6);
        } else if (n === 'slip') {
          beep([440, 554], 'sine', 0.05);
          if (!driver.now(tm)) driver.shout('people', tm);
          if (quiet(0.5)) say('Slipstream! The carriages are pulling you along.', 1.4);
        } else if (n === 'gate') {
          v.bad = 0.7;
          beep([200, 160, 120], 'triangle', 0.08);
          driver.shout('gate', tm);
          say('The gates are shut! Wait for the train.', 1.5);
        } else if (n === 'open') {
          if (quiet(0.4)) say('The gates are open. Straight through!', 1.1);
        } else if (n === 'full') {
          steamToot();
          say('FULL STEAM! Go, go, go!', 2);
        } else if (n === 'turn') {
          beep([523, 659, 784], 'triangle', 0.1);
          say('Abergynolwyn! Round the flag and back again!', 1.6);
        } else if (n === 'home') say('Homeward bound! Everything runs the other way now.', 2);
      }
      while (seen < STEAM_PLACES.length && m > STEAM_PLACES[seen][0]) {
        if (quiet(0.4)) say(STEAM_PLACES[seen][1], 2.2);
        seen++;
      }
      const k = T.train.findIndex(x => Math.abs(tr - x[0]) < 0.001);
      if (k !== stopAt) {
        if (k >= 0) {
          beep([392, 330], 'triangle', 0.16);
          if (quiet(0.6))
            say(
              k === 1
                ? 'The train has stopped at Abergynolwyn, and the engine is changing ends!'
                : 'The engine has stopped for water. Now is your chance!',
              1.8,
            );
        } else if (stopAt >= 0) {
          steamToot();
          if (quiet(0.6)) say('Toot toot! The train is off again.', 1.4);
        }
        stopAt = k;
      }
      const lead = m > tr;
      if (quiet() && t - told > 6) {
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
      if (e.wind() !== wind) {
        wind = e.wind();
        if (wind) say(wind > 0 ? 'The wind is behind you. Fly high!' : 'The wind is in your face. Stay low!', 1.8);
      }
      if (e.sprint() && !sprint) {
        sprint = true;
        say('The platform! Tap, tap, tap as fast as you can!', 3);
      }
      const gate = e.next();
      if (gate?.gate && !gate.rung && gate.d - e.d < 420) {
        gate.rung = true;
        beep([880, 660, 880, 660], 'sine', 0.09);
        say('Ding ding! Leap the crossing gates!', 1.5);
      }
      if (e.end || e.tt >= e.home) {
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
    rain += ((state !== 'set' && e.rain() ? 1 : 0) - rain) * Math.min(1, dt * 1.5);
    lk.mood = v.bad > 0 || state === 'gone' ? 'weary' : null;
    if (stop) e.tt += dt;
    const tr = e.train(),
      go = Math.max(0, Math.min(1, (tr - before) / Math.max(0.001, dt) / 0.15));
    before = tr;
    const engine = drawValley(c, w, e, {
      ...v,
      look: lk,
      pose:
        state === 'set' || e.wait > 0
          ? 'rest'
          : state === 'done' && after > 1
            ? 'win'
            : state === 'gone' && after > 0.4
              ? 'rest'
              : 'run',
      tm,
      train: tr,
      go: state === 'set' ? 0.12 : go,
      coal,
      rain,
    });
    const [words, people] = (!stop && driver.now(tm)) || [];
    if (words)
      drawShout(
        c,
        w,
        engine.x + (people ? (v.flip < 0 ? 230 : -230) * v.zoom : 0),
        Math.max(150, engine.y),
        words,
        v.flip < 0 ? -1 : 1,
      );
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
    else if (e.pull && !stop) OLY_TEXT(c, 'SLIPSTREAM', w / 2 + 24, 112, 34, '#bdf3ff', 230, '#24102f');
    if (e.air && e.y - e.ground(e.d) > 95 && !stop)
      OLY_TEXT(c, `${Math.round((e.y - e.ground(e.d)) / 11)}m high!`, w - 70, 96, 24, '#fff', 120, '#24102f');
    if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
    const on = state === 'run' && !e.turning,
      down = e.slope(e.d + e.vx * 0.05) < -0.12,
      hint = on && !e.air && e.d < T.mile * 3 && down && !e.hold;
    $('stHold').classList.toggle('due', hint);
    $('stHold').classList.toggle('hot', e.full > 0);
    $('stHoldB').textContent = on && e.sprint() ? 'TAP!' : e.crouch ? 'Let go!' : e.hold ? 'Let go to fly' : 'HOLD';
    const word = !on
      ? state === 'run'
        ? 'Turn round!'
        : 'Get ready'
      : e.sprint()
        ? 'Sprint! Tap, tap!'
        : e.wait > 0
          ? 'Waiting at the gates'
          : v.bad > 0
            ? 'Thud!'
            : e.full > 0
              ? 'FULL STEAM!'
              : e.air
                ? e.y - e.ground(e.d) > 60
                  ? 'Flying!'
                  : 'In the air'
                : e.crouch
                  ? 'Ready to leap'
                  : e.hold
                    ? down
                      ? 'Diving!'
                      : 'Let go!'
                    : down
                      ? 'Hold!'
                      : 'Running';
    if (word !== last) {
      $('stWord').textContent = last = word;
      $('stWord').classList.toggle('warn', ['Thud!', 'Let go!', 'Waiting at the gates'].includes(word));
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
    a = STEAM_PRIZE,
    has = !!r.train.steam;
  const lk = { ...prizeLook(r, a), glasses: null };
  startParty({
    label: 'Party at the station',
    words:
      (has
        ? `${r.name} beat the steam train over ${STEAM.miles} miles, and won the brass engine whistle. Tea and cake for everybody!`
        : 'Preview only. Get home first in Beat the Steam Train to win the brass engine whistle.') +
      ' This is a make-believe party for the game.',
    leave: 'All aboard! Goodbye',
    tune: 'steamparty',
    loud: 0.55,
    draw: (t, beat) => drawSteamParty($('finCv'), t, r.name, lk, beat, has),
  });
};
const steamEnd = (g, still) => {
  const r = raceOver(g, still);
  if (!r) return;
  const T = STEAM,
    e = g.e,
    won = still || e.end === 'done',
    /* when the train got home, or would have, now that the driver has been in a hurry */
    home = still ? T.clock : trainClock(e.t + Math.max(0, e.home - e.tt)),
    time = still ? 0 : Math.min(home - 1, e.clock()),
    p = profileOf(r),
    old = r.steamBest || 0,
    n = e.count,
    hits = n.walls + n.gates + n.bogs + n.sheep;
  const before = steamWins(r),
    won1 = won && winPrize(g, r);
  if (!g.practice && !won && !before) {
    r.steamMiss = (r.steamMiss || 0) + 1;
    save(r);
  }
  if (!g.practice && won) {
    if (!still) {
      r.steamBest = old ? Math.min(old, time) : time;
      r.steamWins = before + 1;
    }
    save(r);
  }
  const left = Math.max(0.1, T.miles - e.d / T.mile),
    share = n.land ? n.smooth / n.land : 0;
  const tip =
    n.land < 12
      ? 'you hardly left the ground. Hold all the way down each bright slope, and let go right at the bottom, so that your speed throws you into the air'
      : n.thud > 6
        ? `you had ${n.thud} thuds. In the air, look for the next bright slope. Hold only when it is nearly underneath you, so that you come down on it`
        : hits > 4
          ? 'the things in the way cost you a lot of speed. Hold as you run up to a wall, a sheep, a bog or a gate, and let go just before it'
          : share < 0.4
            ? 'you are flying well. Now work on your landings. The closer you come down to the angle of the slope, the smoother it is'
            : 'you were very close! Fill the boiler with smooth landings and whistles, because every burst of full steam gains you a lot of ground';
  const coal = !still && !g.practice && (won || !before) ? `<p>${coalWords(r).trim()}</p>` : '';
  endPage(g, {
    won,
    tried: still ? null : { steamBest: time },
    html: `${won ? `<div class="olyMedal">${steamBadge(true)}</div>` : ''}<h2>${won ? 'You beat the steam train!' : left < 1 ? 'So close! The train got home first' : 'The train got home first'}</h2>${still ? '' : `<p>${won ? `Home in <b>${hms(time)}</b>, and the train was <b>${mmss(home - time)}</b> behind you.` : `The train was home in <b>${hms(home)}</b>. You had <b>${left.toFixed(1)} ${left.toFixed(1) === '1.0' ? 'mile' : 'miles'}</b> to go.`}</p><table><tr><td>Smooth landings</td><td class="t">${n.smooth} of ${n.land}</td></tr><tr><td>Best run of smooth landings</td><td class="t">${e.best}</td></tr><tr><td>Thuds</td><td class="t">${n.thud}</td></tr><tr><td>Good leaps</td><td class="t">${n.leaps}</td></tr><tr><td>Things you ran into</td><td class="t">${hits}</td></tr><tr><td>Times you passed the train</td><td class="t">${e.passed}</td></tr><tr><td>Brass whistles</td><td class="t">${n.whistle}${n.gold ? `, and ${n.gold} gold` : ''}</td></tr><tr><td>Bursts of full steam</td><td class="t">${n.full}</td></tr></table>`}
    ${coal}${g.practice ? `<p><b>That was practice, so nothing has changed.</b>${IS_OPEN.steam ? (r.train.steam ? '' : ' The real one is in the shop.') : ` The real race opens ${opensWhen(T).replace(/^./, x => x.toLowerCase())}.`}</p>` : won1 ? `<div class="big pb">You won the brass engine whistle!</div>${chTable(p, r)}<p>You are ${secsWord(p.T - fitness(r))} faster in every race from now on. You also won the <b>engine driver’s outfit</b>. It is under Prizes in the shop.</p>` : won && !still ? `<p>${old && time < old ? `A new best time! It was ${hms(old)}.` : `Your best time is ${steamTime(r)}.`}</p>` : ''}${won ? '' : `<p><b>What to try next time:</b> ${tip}.</p>`}
    `,
    shout: won ? 'The driver takes off his cap to you!' : 'The passengers wave as you come in. Have another go!',
    again: won ? 'Race again' : 'Try again',
    party: steamParty,
    toParty: 'Go to the station party',
  });
};

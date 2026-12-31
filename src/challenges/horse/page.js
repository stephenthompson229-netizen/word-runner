/* MAN V HORSE
   22 miles over the Welsh hills against three horses. Pick the clear line, get out of the way of the horses, and choose when to surge. The race is worked out by makeHorse in horse.js. Anybody can enter. Until HORSE.from it is only in the practice list on the settings page. */
import { $, esc, mmss, plural, secsWord } from '../../core/tools.js';
import { S, me, save } from '../../core/save.js';
import { fitness, keepOld, profileOf } from '../../core/fitness.js';
import { IS_OPEN } from '../../core/opening.js';
import { look } from '../../core/looks.js';
import { box, calm, drawSweat, fit } from '../../drawing/art.js';
import { beep, stopMusic } from '../../sound/sound.js';
import { hushBand } from '../../sound/bands.js';
import { SONG_FILES, makeTape, playSong, songReady, songWords } from '../../sound/songs.js';
import { tapeStart, viaTape, warmUp } from '../../sound/voices.js';
import { COUNT_SECS, countIn, drawCount } from '../../sound/countdown.js';
import { animate, go, pct, session, setSession } from '../../pages/moving.js';
import { hms } from '../../pages/profile.js';
import { finFrame, offerKit, setBackTo, setFinFrame, showFinFace } from '../../pages/finale.js';
import { showPic } from '../../sessions/session.js';
import { masterEnd } from '../master/page.js';
import { TICK, chBuilds, chNeeds, chPic, chTable } from '../needs.js';
import {
  HO_ART,
  HO_FONT,
  HO_LOOKS,
  drawHorseCall,
  drawHorseMap,
  drawHorseParty,
  drawHorseRace,
  hoLong,
  hoRow,
  hoWay,
  hoX,
  horseBadge,
  horsePic,
  makeHorse,
} from './race.js';
import { OLY_TEXT, olyNth } from '../olympic/race.js';

export const horseTime = r => (r.horseBest ? hms(r.horseBest) : '');
export const horseShelf = r => {
  const T = HORSE,
    did = r.train.horse,
    paid = r.owedHorse,
    q = {
      id: 'horse',
      open: true,
      did,
      paid,
      cost: T.cost,
      rule: '',
      goals: [],
      pass: [`${TICK} Open to everybody`, 'You only need the points to enter'],
    };
  return `<div class="shelf"><h2>Man v Horse</h2><p class="small">Can a runner beat a horse? You get a 15 minute start in a ${T.miles} mile race over the Welsh hills. Then three horses come after you. It is based on a real race that has been held in Wales since 1980.</p>${chBuilds(r, 'horse')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="horse" data-id="wales" ${did || paid || r.pts >= T.cost ? '' : 'disabled'}>${chPic(r, q, horsePic())}${did ? 'Race the horses again' : 'Race the horses'}<small>Find the best line through bogs, rivers and rocks, get out of the way when you hear hooves, and save your surges for the right moment.</small><small class="good"><b>${did ? `You beat all three horses!${r.horseBest ? ` Your best time is ${horseTime(r)}` : ''}` : `Beat all three horses to boost your fitness for good, and win the golden horseshoe, a racing outfit with horse ears, and a jackpot of ${horsePot(r)} points`}</b></small>${!did && r.horseTop ? `<small>${horseSoFar(r)}</small>` : ''}<small class="${paid && !did ? 'junk' : ''}">${did ? 'Free' : paid ? '<b>Already paid for. Try again</b>' : T.cost + ' points, and then every try is free'}</small></button></div></div>`;
};
export const horseSoFar = r =>
  r.horseTop === 4 ? 'Best so far: all three horses got away' : `Best so far: beat ${4 - r.horseTop} of the 3 horses`;
export const openHorse = practice => {
  const r = me();
  if (!r || (!practice && (!IS_OPEN.horse || (!r.train.horse && !r.owedHorse && r.pts < HORSE.cost)))) return;
  const g = { practice, kind: 'horse', id: r.id, fun: practice || !!r.train.horse };
  go('home');
  setSession(g);
  go('track');
};
export const horseBrief = (g, r) => {
  const T = HORSE,
    free = g.fun || r.owedHorse,
    k = (f, n) =>
      `<span><canvas width="120" height="96" data-ho="${f}" aria-hidden="true"></canvas><em>${n}</em></span>`;
  $('trCv').setAttribute('aria-label', 'Your runner on a hill path in Wales, with horses and riders');
  $('trH').textContent = g.practice ? 'Man v Horse practice' : 'Man v Horse';
  $('trWhere').textContent = 'Llanwrtyd Wells, Wales';
  $('trShout').textContent = 'The square is packed. Behind you, three horses are waiting.';
  $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
  $('trCard').hidden = false;
  $('trCard').innerHTML =
    `<h2>You against three horses</h2><p style="margin:6px 0 12px">You get a <b>15 minute start</b> in a ${T.miles} mile race. Then the horses set off after you. Get home before all three of them to win. It takes about two minutes to play.</p>${chBuilds(r, 'horse', g.practice)}
    <div class="keyTip"><h3>Look ahead and pick your line</h3><p>There are <b>three lines</b> to run on, and one of them is always clear. Move early, before you reach the trouble.</p><p><b>Red HORSE! sign:</b> a horse is coming up behind you <b>on your line</b>. Get out of the way, or it will knock you off your stride.</p></div>
    <div class="how"><p><b>1. Use Up and Down to change lines.</b><span class="byKey"> Keys: <kbd>↑</kbd> and <kbd>↓</kbd>.</span></p><div class="hoKey">${k('rock', 'Trips you')}${k('gorse', 'Trips you')}${k('sheep', 'Trips you')}${k('log', 'Trips you')}</div><p>Bog and deep water halve your speed. In the rivers, stay on the stepping stones.</p>
    <p style="margin-top:10px"><b>2. Press Surge for a burst of speed.</b><span class="byKey"> Key: <kbd>→</kbd> or the space bar.</span> Each surge uses up some of your legs, so do not waste one in a bog. The dots on the button show how many you have left.</p><div class="hoKey">${k('black', '<b>Black bucket:</b> for runners. Fresh legs!')}${k('yellow', '<b>Yellow bucket:</b> for the horses. No use to you')}</div>
    <p style="margin-top:10px"><b>3. Know where a runner can win.</b> Horses are much faster on open ground. You can gain on them in the <b>bogs</b>, in the <b>rivers</b> and on the <b>rocky descent</b>. They also have to stop halfway for a <b>vet check</b>, and that is your big chance.</p></div>
    <h3 style="margin:16px 0 6px">It really happens</h3><p>The race began in 1980, after two men argued in a pub about whether a man could beat a horse over a long distance. No runner won until 2004. Then Huw Lobb beat every horse and won £25,000, because the prize grew by £1,000 every year that nobody did it. Runners have won only a few times since.</p>
    <p style="margin-top:8px"><b>Your jackpot grows too.</b> ${r.train.horse ? 'You have already won it!' : `It stands at <b>${horsePot(r)} points</b>, and goes up by ${T.pot[1]} each time the horses beat you, up to ${T.pot[2]}.`}${g.practice ? ' Practice does not count.' : ''}</p>
    <p class="small" style="margin:12px 0 0">In the real race, each time counts from when that runner or horse sets off. Here it is simpler: the first one home wins. The horses, the riders and the exact course are made up, and the race is not connected with the game. </p>
    <p style="margin:12px 0 0"><b>Song:</b> “Feed the Beasts” by <b>Hakim Mendjeli</b>, made with Suno.</p>
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and nothing you win here is kept.' : g.fun ? `You have already beaten the horses, so this is free.${r.horseBest ? ` Your best time is ${horseTime(r)}. Can you beat it?` : ''}` : r.owedHorse ? 'You have already paid, so this try is free.' : `It costs ${T.cost} points once, and after that every try is free.`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Go to the start line' : `Enter the race for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
  $('trCard')
    .querySelectorAll('[data-ho]')
    .forEach(v => {
      const c = v.getContext('2d');
      c.scale(2, 2);
      c.lineCap = c.lineJoin = 'round';
      HO_ART[v.dataset.ho](c, 30, 41, 0.95, 1, 4);
    });
  $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
  $('trGo').onclick = () => runHorse(g);
  warmUp('race-horse');
  songReady('horse');
  const lk = look(r),
    e = makeHorse();
  e.off = true;
  animate(t => {
    const { c, w } = fit($('trCv')),
      d = 500 + ((t * 170) % 16000),
      n = e.cols.filter(q => q.a <= d + 60).pop();
    e.me.d = d;
    e.me.row += ((n ? n.line : 1) - e.me.row) * 0.14;
    e.t = t;
    e.horses.forEach((h, i) => {
      h.d = d + [230, 420, -260][i] + Math.sin(t * 0.5 + i * 2) * 60;
      h.row += ((n ? [0, 2, 1][n.line] : 0) - h.row) * 0.05;
      h.v = 1;
      h.wait = 0;
    });
    drawHorseRace(c, w, hoX(w), e, { legs: t * 8, look: lk, pose: 'run', tm: t });
  });
};
const HORSE_SAYS = {
    rock: 'You tripped on a rock!',
    gorse: 'Ouch! Gorse is very prickly.',
    log: 'You tripped over a log!',
    sheep: 'Baa! You ran into a sheep.',
  },
  HORSE_WAY = {
    climb: 'A long climb. Horses love this, so keep a clear line.',
    bog: 'Bog! Keep to the green grass.',
    river: 'A river! Follow the stepping stones.',
    top: 'Halfway! The horses have to stop here for the vet.',
    wood: 'Into the forest. Watch out for logs!',
    down: 'Steep and rocky. This is where you can beat a horse!',
    field: 'The home fields! Give it everything you have left!',
  };
const runHorse = g => {
  const r = me(),
    T = HORSE;
  if (g !== session || g.over || g.tap || (!g.practice && !IS_OPEN.horse)) return;
  if (!g.fun && !r.owedHorse) {
    if (r.pts < T.cost) return go('shop');
    keepOld(r);
    r.pts -= T.cost;
    r.owedHorse = 1;
    save(r);
  }
  const e = (g.e = makeHorse());
  if (calm) {
    g.over = true;
    return horseEnd(g, true);
  }
  tapeStart('race-horse');
  const lk = { ...look(r), track: {} },
    feet = { U: $('hoUp'), N: $('hoDown'), D: $('hoGo') },
    pips = $('hoPips').children;
  let state = 'set',
    t = -COUNT_SECS,
    legs = 0,
    was = 0,
    said = '',
    hush = 0,
    stop = 0,
    last = '',
    place = 0,
    way = 0,
    told = 0,
    hoof = 0,
    ahead = 1,
    wants = null,
    lastPip = -1;
  $('trCard').hidden = $('trWhere').hidden = true;
  $('hoPad').hidden = $('trStop').hidden = false;
  $('hoPad').focus({ preventScroll: true });
  showPic();
  const say = (words, secs = 0) => {
      if (words !== said) $('trShout').textContent = said = words;
      hush = t + secs;
    },
    count = countIn(words => say(words, words === 'Go!' ? 0.9 : 0));
  g.tap = foot => {
    if (!feet[foot]) return;
    feet[foot].classList.add('down');
    setTimeout(() => feet[foot].classList.remove('down'), 90);
    if (state !== 'run') return;
    if (foot === 'D') {
      const k = e.go();
      if (k === 'surge') beep([392, 523, 784], 'square', 0.05);
      else if (k === 'empty') {
        beep([200, 170], 'sine', 0.08);
        say('Your legs are empty! Look for a black bucket.', 1.4);
      }
    } else if (e.move(foot === 'U' ? -1 : 1)) beep([foot === 'U' ? 420 : 340], 'sine', 0.04);
  };
  g.peek = () => ({
    state,
    t,
    d: e.me.d,
    line: e.line,
    row: e.me.row,
    legs: e.legs,
    on: e.on,
    near: e.near && { line: e.near.line, gap: e.me.d - e.near.d },
    place: e.place(),
    count: { ...e.count },
    way: T.way[hoWay(e.me.d)][1],
  });
  animate(tm => {
    if (g.over) return false;
    const dt = Math.min(0.1, tm - was);
    was = tm;
    t += dt;
    count(tm);
    if (state === 'set' && t >= 0) {
      state = 'run';
      say('Out of the square and into the hills!', 2);
    }
    if (state === 'run') {
      e.step(dt);
      const n = hoWay(e.me.d);
      if (n !== way) {
        way = n;
        beep([523, 659], 'triangle', 0.09);
        say(HORSE_WAY[T.way[n][1]], 2.2);
      }
      for (const q of e.news.splice(0)) {
        const h = e.horses[+q.slice(-1)];
        if (q === 'off') {
          beep([392, 392, 523], 'sawtooth', 0.16);
          say('15 minutes are up. The horses are off!', 2.4);
        } else if (q.startsWith('horse')) {
          beep([880, 880], 'square', 0.07);
          say(`Horse! ${h.name} is coming up behind you!`, 1.8);
        } else if (HORSE_SAYS[q]) {
          beep([220, 160], 'triangle', 0.1);
          say(HORSE_SAYS[q], 1.3);
        } else if (q === 'bump') {
          beep([180, 140, 110], 'sawtooth', 0.08);
          say('You did not get out of the way! That cost you time.', 1.8);
        } else if (q === 'bog') {
          beep([130, 100], 'sine', 0.1);
          if (t > hush) say('You are in the bog! Get back on the grass.', 1);
        } else if (q === 'water') {
          beep([300, 240, 360], 'sine', 0.04);
          if (t > hush) say('Splash! Get back on the stones.', 1);
        } else if (q === 'black') {
          beep([660, 880, 1100], 'sine', 0.05);
          say('A cold sponge. Fresh legs!', 1.2);
        } else if (q === 'yellow') {
          beep([330, 300], 'sine', 0.06);
          if (t > hush) say('That yellow bucket is for the horses!', 1.2);
        } else if (q === 'flow') {
          beep([784, 988, 1175], 'sine', 0.05);
          say(`${e.run} clean in a row! That saves your legs.`, 1.4);
        } else if (q.startsWith('vetted')) say(`${h.name} passes the vet check, and is off again!`, 1.8);
        else if (q.startsWith('vet')) say(`${h.name} stops for the vet check. Go, go, go!`, 2);
      }
      const p = e.place();
      if (e.off && p !== ahead && e.me.d > 200) {
        if (t > hush - 0.6)
          say(
            p < ahead
              ? p === 1
                ? 'You are in the lead!'
                : 'You passed a horse!'
              : 'A horse has gone past. Stay with it!',
            1.6,
          );
        ahead = p;
      }
      /* hooves, faster and closer */ const by = Math.min(
        ...e.horses.filter(h => e.off && !h.wait && !h.done).map(h => Math.abs(h.d - e.me.d)),
      );
      if (by < 420 && t > hoof) {
        hoof = t + (by < 200 ? 0.36 : 0.5);
        beep(by < 200 ? [92, 74, 84] : [74, 62], 'triangle', 0.07);
      }
      if (t > hush && t - told > 6) {
        told = t;
        const fr = e.horses.filter(h => !h.done && h.d > e.me.d).length;
        say(
          !e.off
            ? 'Build a lead while you can.'
            : !fr
              ? 'You are in the lead. Keep a clear line!'
              : fr === 3
                ? 'All three are in front. Bogs and rocks are your chance!'
                : `${fr === 1 ? 'One horse' : 'Two horses'} in front. You can catch up!`,
          1.6,
        );
      }
      if (e.end) {
        place = e.place();
        state = 'done';
        stop = tm;
        $('hoPad').hidden = $('trStop').hidden = true;
        say(
          place === 1
            ? `INCREDIBLE! ${r.name} has beaten all three horses!`
            : place === 4
              ? 'All three horses got home first this time.'
              : `${r.name} beats ${place === 2 ? 'two horses' : 'one horse'}, but ${place === 2 ? 'one' : 'two'} got home first.`,
        );
        beep(place === 1 ? [523, 659, 784, 1047, 1319] : [523, 494, 440], 'triangle', 0.16);
      }
    }
    const after = stop ? tm - stop : 0;
    if (stop) {
      hushBand(0.6);
      e.after(dt);
      if (after > 3.6) {
        g.over = true;
        return (horseEnd(g), false);
      }
    } else if (t >= 0) playSong('horse', t);
    const { c, w } = fit($('trCv')),
      X = hoX(w);
    if (state !== 'set') legs += dt * (stop ? 8 : 9.4 * Math.max(0.45, e.me.v));
    lk.mood = e.legs < T.surge.cost && state === 'run' ? 'weary' : null;
    drawHorseRace(c, w, X, e, {
      legs,
      look: lk,
      pose: state === 'set' ? 'rest' : stop && after > 0.7 && place === 1 ? 'win' : 'run',
      tm,
    });
    if (lk.mood) drawSweat(c, X + 8, hoRow(e.me.row) - 118, tm);
    const now = stop ? place : e.place();
    drawHorseMap(c, 10, 10, w - 146, e, tm);
    box(c, w - 128, 10, 118, 56, '#150a1be0', 12);
    OLY_TEXT(
      c,
      e.off || stop ? `${olyNth(now)} of 4` : `${Math.max(0, Math.ceil(15 - (e.t / T.late) * 15))} min start`,
      w - 69,
      37,
      27,
      now === 1 ? '#ffd23d' : '#fff',
      106,
    );
    OLY_TEXT(c, hms(e.clock()), w - 69, 59, 19, '#eaff3d');
    {
      const s = stop ? '' : songWords('horse', t);
      if (s) {
        c.font = `800 22px ${HO_FONT}`;
        const wide = Math.min(w - 20, c.measureText(s).width + 32);
        box(c, w / 2 - wide / 2, 74, wide, 30, '#eaff3d', 15);
        OLY_TEXT(c, s, w / 2, 96, 22, '#24102f', wide - 18);
      }
    }
    const h = state === 'run' && e.near,
      gap = h ? e.me.d - h.d : 0;
    if (h && gap > 60) drawHorseCall(c, hoRow(h.line), 1, tm, h.line === e.line);
    if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
    const on = state === 'run',
      full = Math.min(4, Math.floor(e.legs / T.surge.cost + 1e-6)),
      danger = !!(h && h.line === e.line && gap > 60);
    if (full !== lastPip) {
      lastPip = full;
      [...pips].forEach((p, i) => p.classList.toggle('on', i < full));
      $('hoGo').classList.toggle('none', !full);
    }
    feet.U.disabled = e.line === 0 && on;
    feet.N.disabled = e.line === 2 && on;
    feet.U.classList.toggle('due', danger && e.line > 0);
    feet.N.classList.toggle('due', danger && e.line < 2);
    feet.D.classList.toggle('lit', on && e.surge > 0);
    const word = !on
      ? 'Get ready'
      : danger
        ? 'Get out of the way!'
        : e.bump > 0
          ? 'Bumped!'
          : e.trip > 0
            ? 'Tripped!'
            : e.on === 'bog'
              ? 'In the bog!'
              : e.on === 'water'
                ? 'In the water!'
                : e.surge > 0
                  ? 'Surging!'
                  : e.run > 7
                    ? `${e.run} clean in a row!`
                    : 'Clear line';
    if (word !== last) {
      $('hoWord').textContent = last = word;
      $('hoWord').classList.toggle('warn', danger || (/!$/.test(word) && !/Surg|clean/.test(word)));
    }
    const front = Math.max(...e.horses.map(q => q.d)),
      diff = Math.max(1, Math.round(((Math.abs(front - e.me.d) / T.speed) * T.clock) / 60));
    const rate = !e.off
      ? 'The horses are waiting'
      : front > e.me.d
        ? `${diff} min behind the first horse`
        : `${diff} min ahead of the horses`;
    if (rate !== wants) $('hoRate').textContent = wants = rate;
    $('hoLegs').style.width = e.legs * 100 + '%';
    $('hoLegsN').textContent = Math.round(e.legs * 100) + '%';
    $('hoDist').style.width = Math.min(100, (e.me.d / hoLong) * 100) + '%';
    $('hoDistN').textContent = `${Math.min(T.miles, e.me.d / T.mile).toFixed(1)} of ${T.miles} miles`;
  });
};
export const horseParty = () => {
  const r = me(),
    t0 = performance.now(),
    a = HORSE_PRIZE,
    has = !!r.train.horse;
  if ($('finale').hidden) setBackTo(document.activeElement);
  $('finale').hidden = false;
  showFinFace(r);
  $('finale').setAttribute('aria-label', 'Man v Horse feast in the square');
  cancelAnimationFrame(finFrame);
  stopMusic();
  hushBand(0.03);
  songReady('horseparty');
  $('finT').textContent =
    (has
      ? `${r.name} beat three horses over ${HORSE.miles} miles, and won the golden horseshoe. Now it is time to feed the beasts!`
      : 'Preview only. Beat all three horses in Man v Horse to win the golden horseshoe.') +
    ' This is a make-believe feast for the game. Song: “Feed the Beasts” by Hakim Mendjeli.';
  $('finX').textContent = 'Leave the feast';
  const lk = {
      ...look(r),
      vest: a.vest,
      shorts: a.kit.short,
      socks: a.kit.sock,
      hat: { style: a.kit.hat.style, c: a.kit.hat.c },
      glasses: null,
    },
    beat = 60 / 96.9;
  if (!calm) tapeStart('race-horseparty', true);
  let from = null;
  const tick = now => {
    if ($('finale').hidden) return;
    const f = SONG_FILES.horseparty;
    /* the feast waits a moment for the song */ if (
      from === null &&
      (calm || S.mute || f.buf || viaTape() || now - t0 > 3500)
    )
      from = now;
    const t = calm ? 9 : from === null ? 0 : Math.max(0, now - from) / 1000;
    if (!calm && from !== null) {
      if (t < f.len + 60) playSong('horseparty', t);
      else hushBand(0.6);
    }
    drawHorseParty(
      $('finCv'),
      calm ? 9 : (now - t0) / 1000,
      r.name,
      lk,
      beat,
      has,
      calm ? '' : songWords('horseparty', t),
      calm,
    );
    if (!calm) setFinFrame(requestAnimationFrame(tick));
  };
  document.fonts.ready.then(() => {
    cancelAnimationFrame(finFrame);
    setFinFrame(requestAnimationFrame(tick));
  });
  $('finX').focus();
};
const horseEnd = (g, still) => {
  if (g.master) return masterEnd(g, still);
  hushBand();
  const r = S.runners[g.id];
  if (!r) return;
  const T = HORSE,
    e = g.e,
    place = still ? 1 : e.place(),
    won = place === 1,
    time = e.clock(),
    p = profileOf(r),
    el = $('trEnd'),
    won1 = won && !g.practice && !r.train.horse,
    pot = horsePot(r),
    old = r.horseBest || 0,
    n = e.count;
  if (!g.practice) {
    r.horseTop = Math.min(r.horseTop || 4, place);
    if (won && !still) r.horseBest = old ? Math.min(old, time) : time;
    if (won1) {
      r.train.horse = 1;
      delete r.owedHorse;
      r.pts += pot;
      r.earned += pot;
      offerKit(r, HORSE_PRIZE);
    } else if (!won && !r.train.horse) r.horseTries = (r.horseTries || 0) + 1;
    save(r);
  }
  $('trCard').hidden = $('hoPad').hidden = $('trStop').hidden = true;
  const table = still ? null : e.table(),
    first = table && table.find(q => !q.me),
    gapS = table ? Math.abs(first.t - table.find(q => q.me).t) : 0;
  const tip =
    n.bumps > 1
      ? 'when the red HORSE! sign shows, change lines straight away. A bump costs you more than a trip'
      : n.trips > 5
        ? `you tripped ${n.trips} times. Look at the right-hand side of the screen, and move as soon as you see something on your line`
        : n.wet > 5
          ? 'you spent a lot of time in bog and deep water. Look for where the grass or the stones go next, and move just as they change'
          : n.surges < 9
            ? `you only used ${plural(n.surges, 'surge')}. Your legs come back slowly all the time, so do not save them for too long`
            : 'you were very close! Surge on the rocky descent and in the home fields, and pick up more black buckets';
  el.innerHTML = `${won ? `<div class="olyMedal">${horseBadge(true)}</div>` : ''}<h2>${won ? 'You beat the horses!' : place === 4 ? 'The horses won this time' : `You beat ${place === 2 ? 'two horses' : 'one horse'}!`}</h2>${still ? '' : `<p>${won ? `${esc(r.name)} got home <b>${mmss(gapS)}</b> before ${HO_LOOKS[first.who].name}, in <b>${hms(time)}</b>.` : `${HO_LOOKS[first.who].name} got home <b>${mmss(gapS)}</b> before you. You need to beat all three to win.`}</p><table class="olyTable"><tr><th>Place</th><th></th><th>Time</th></tr>${table.map((q, i) => `<tr${q.me ? ' class="mine"' : ''}><td>${i + 1}</td><td>${q.me ? esc(r.name) : HO_LOOKS[q.who].name}<br><small>${q.me ? 'Runner' : 'Horse and rider'}</small></td><td class="t">${hms(Math.round(q.t))}</td></tr>`).join('')}</table><table><tr><td>Clean running</td><td class="t">${pct(e.clean())}</td></tr><tr><td>Best clean run</td><td class="t">${e.best} in a row</td></tr><tr><td>Trips and bumps</td><td class="t">${n.trips + n.bumps}</td></tr><tr><td>Surges</td><td class="t">${n.surges}</td></tr><tr><td>Black buckets</td><td class="t">${n.black}</td></tr></table>`}
    ${g.practice ? `<p><b>That was practice, so nothing has changed.</b>${IS_OPEN.horse ? (r.train.horse ? '' : ' The real one is in the shop.') : ` The real race opens on ${new Date(T.from + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.`}</p>` : won1 ? `<div class="big pb">You won the ${pot} point jackpot!</div>${chTable(p, r)}<p>You are ${secsWord(p.T - fitness(r))} faster in every race from now on. You also won the <b>golden horseshoe</b> and a <b>racing outfit with horse ears</b>. It is under Prizes in the shop.</p>` : won ? `<p>${old && time < old ? `A new best time! It was ${hms(old)}.` : `Your best time is ${horseTime(r)}.`}</p>` : r.train.horse ? '' : `<p><b>The jackpot has grown to ${horsePot(r)} points.</b></p>`}${won || still ? '' : `<p><b>What to try next time:</b> ${tip}.</p><p>${g.practice || g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.'}</p>`}
    <div class="row" style="justify-content:center">${won ? '<button class="go" id="trParty">Go to the feast</button>' : ''}<button ${won ? '' : 'class="go" '}id="trAgain">${won ? 'Race again' : 'Try again'}</button><button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
  el.style.pointerEvents = 'none';
  setTimeout(() => (el.style.pointerEvents = ''), 1000);
  el.hidden = false;
  $('trShout').textContent = won
    ? 'What a race! The whole town is cheering.'
    : 'A pat on the nose for the horses. You will get them next time.';
  el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  $('trAgain').onclick = () => openHorse(g.practice);
  $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
  if (won) {
    $('trParty').onclick = horseParty;
    if (viaTape() && !S.mute) makeTape('race-horseparty');
    horseParty();
    setBackTo($('trParty'));
  }
};

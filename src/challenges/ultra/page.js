/* THE ULTRA MARATHON WITH RAN TO JAPAN
   100 km from Tokyo to Mount Fuji. Keep an even pace, and look after energy, water, salt and toilet breaks. If something stays empty for too long, the runner flat-lines and the run is over. The run is worked out by makeUltra in ultra.js. */
import { $, secsWord } from '../../core/tools.js';
import { S, me, save } from '../../core/save.js';
import { fitness, keepOld, profileOf } from '../../core/fitness.js';
import { look } from '../../core/looks.js';
import { box, calm, drawRunner, drawSweat, fit } from '../../drawing/art.js';
import { drawHillSign } from '../../drawing/routes.js';
import { ac, beep, stopMusic, wake } from '../../sound/sound.js';
import { hushBand, keepPlaying, songBar, songLen } from '../../sound/bands.js';
import { wavOf } from '../../sound/tape.js';
import { makeTape, playSong, songReady, songWords } from '../../sound/songs.js';
import { quietClip, tapeStart, viaTape, voiceSound, voices, warmUp } from '../../sound/voices.js';
import { COUNT_SECS, calling, countIn, drawCount, hushCount } from '../../sound/countdown.js';
import { PARKSONGS } from '../../sound/tunes.js';
import { animate, blk, go, pct, session, setSession } from '../../pages/moving.js';
import { hms } from '../../pages/profile.js';
import { finFrame, offerKit, setBackTo, setFinFrame, showFinFace } from '../../pages/finale.js';
import { showPic } from '../../sessions/session.js';
import { masterEnd } from '../master/page.js';
import { chBuilds, chNeeds, chPic, chTable } from '../needs.js';
import {
  UL_JAKE,
  UL_MARKS,
  UL_PLACES,
  UL_PX,
  UL_X,
  drawCabin,
  drawJapan,
  drawPulse,
  drawShout,
  drawUltraParty,
  makeUltra,
  ultraBadge,
} from './race.js';

export const ultraOpen = r => r.train.long >= ULTRA.blocks;
export const ultraTime = r => (r.ultraBest ? hms(r.ultraBest) : '');
export const ultraNeed = r => `${blk(Math.min(ULTRA.blocks, r.train.long))} of ${ULTRA.blocks} blocks done`;
let ultraArt = '';
export const ultraPic = () => {
  if (!ultraArt) {
    const v = document.createElement('canvas');
    v.width = 840;
    v.height = 420;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    drawJapan(c, 840, 94 * UL_PX, 1, 94);
    drawRunner(c, 420, 352, 1.24, 0.9, UL_JAKE);
    drawRunner(c, 270, 374, 1.36, 2.1, { ...look(me()), sip: 'water' });
    drawShout(c, 420, 116, ULTRA.shout, 1, 840);
    ultraArt = v.toDataURL('image/jpeg', 0.85);
  }
  return `<img src="${ultraArt}" alt="" style="height:auto;max-width:440px;margin:0 auto;border-radius:10px">`;
};
export const ultraShelf = r => {
  const T = ULTRA,
    open = ultraOpen(r),
    did = r.train.ultra,
    paid = r.owedUltra,
    q = {
      id: 'ultra',
      open,
      did,
      paid,
      cost: T.cost,
      rule: `Finish ${T.blocks} long run blocks to unlock`,
      goals: [
        [
          `${T.blocks} blocks of long and easy runs, for a good aerobic base`,
          ultraNeed(r),
          Math.min(1, r.train.long / T.blocks),
        ],
      ],
    };
  return `<div class="shelf"><h2>Ultra marathon with Ran to Japan</h2><p class="small">Run harder, not smarter! Run ${T.km} km from Tokyo to Mount Fuji with Jake Barraclough as your pacer. It takes many hours, so you have to look after yourself all the way. It builds your aerobic base.</p>${chBuilds(r, 'ultra')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="ultra" data-id="fuji" ${open && (did || paid || r.pts >= T.cost) ? '' : 'disabled'}>${chPic(r, q, ultraPic())}${did ? 'Run it again' : `Run ${T.km} km with Jake`}<small>Hold a steady pace, eat, drink, take salt and stop for the toilet. Run out of energy and you flat-line.</small><small class="good"><b>${did ? `Done!${r.ultraBest ? ` Your best time is ${ultraTime(r)}` : ''}` : `Finish it to boost your fitness for good, and win a medal, a samurai outfit with two swords, and a “Scran to Japan” feast`}</b></small><small class="${paid && !did ? 'junk' : ''}">${!open ? '' : did ? 'Free' : paid ? '<b>Already paid for. Try again</b>' : T.cost + ' points'}</small></button></div></div>`;
};
export const openUltra = practice => {
  const r = me();
  if (!r || (!practice && (!ultraOpen(r) || (!r.train.ultra && !r.owedUltra && r.pts < ULTRA.cost)))) return;
  const g = { practice, kind: 'ultra', id: r.id, fun: practice || !!r.train.ultra };
  go('home');
  setSession(g);
  go('track');
};
const ultraPack = (c, w, look, o) => {
  const X = UL_X(w),
    jx = X + Math.min(118, w * 0.27) + (o.gap || 0);
  if (jx < w + 60)
    drawRunner(c, jx, 350, 1.2, o.jake, o.jakeSip ? { ...UL_JAKE, sip: 'water' } : UL_JAKE, o.jakePose || 'run');
  if (o.cabin) drawCabin(c, X, 374, o.urgent);
  else drawRunner(c, X, 371, 1.3, o.legs, look, o.pose || 'run');
  return jx;
};
export const ultraBrief = (g, r) => {
  const T = ULTRA,
    free = g.fun || r.owedUltra;
  $('trCv').setAttribute('aria-label', 'Your runner and Jake Barraclough running from Tokyo to Mount Fuji');
  $('trH').textContent = g.practice ? 'Ultra marathon practice' : 'Ultra marathon with Ran to Japan';
  $('trWhere').textContent = 'Tokyo, 7:00am';
  $('trShout').textContent = 'The sun is coming up, and Jake is ready.';
  $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
  $('trCard').hidden = false;
  $('trCard').innerHTML =
    `<h2>Run harder, not smarter: ${T.km} km with Jake</h2><p style="margin:6px 0 12px">Your pacer is Jake Barraclough, the British runner known online as Ran to Japan. He moved to Tokyo to train, and some weeks he runs 300 km. Today you run from Tokyo to Mount Fuji together. It takes about two minutes to play.</p>${chBuilds(r, 'ultra', g.practice)}
    <div class="how"><p><b>Hold a steady pace.</b> Keep the white marker in the green zone. <b>Push (right button)</b> speeds you up, and <b>Ease off (left button)</b> slows you down.<span class="byKey"> You can use <kbd>→</kbd> or <kbd>J</kbd>, and <kbd>←</kbd> or <kbd>F</kbd>.</span> Ease off uphill, and push downhill.</p>
    <p style="margin-top:10px"><b>Look after yourself.</b> Each button has its own meter. When one flashes, press it.</p>
    <ul style="margin:8px 0 0;padding-left:22px;display:grid;gap:6px"><li><b>Water:</b> it runs out fastest, and faster still in the midday sun. Drinking too much washes out your salt.</li><li><b>Food:</b> Jake’s bag has ${T.foods.map(f => `${f.name.toLowerCase().replace('gel', 'a gel').replace('rice', 'a rice').replace('banana', 'a banana')} (${f.does})`).join(', ')}. The button shows which is next. Eat when you are already full and you get a tummy ache.</li><li><b>Salt:</b> you sweat it out. One tablet lasts a long time.</li><li><b>Toilet:</b> this meter fills up. Stop before it is full, or you will have to dash behind a bush, and that takes longer.</li></ul>
    <p style="margin-top:10px"><b>Do not flat-line.</b> If your energy, water or salt is empty for about ${Math.round(T.flat)} seconds, the run is over. Fill it up quickly and you will recover.</p>
    <p style="margin-top:10px"><b>Too fast?</b> You burn more energy and get tired. If the tiredness bar fills, you have to walk for a while.</p></div>
    <p class="small" style="margin:12px 0 0">The race and the route are made up, and Jake Barraclough is not connected with the game. Real ultra runners are adults who train for years. Children should not run this far.</p>
    <p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and your fitness and points stay the same.' : g.fun ? `You have already finished this ultra, so it is free.${r.ultraBest ? ` Your best time is ${ultraTime(r)}. Can you beat it?` : ''}` : `${r.owedUltra ? 'You have already paid, so this try is free.' : `It costs ${T.cost} points. If you do not make it, you can try again without paying twice.`}`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Start the ultra' : `Start the ultra for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
  $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
  $('trGo').onclick = () => runUltra(g);
  warmUp('race-ultra');
  songReady('ultra');
  if (viaTape() && !S.mute) setTimeout(() => makeTape('race-ultra').then(() => warmUp('race-ultraparty')), 500);
  const lk = look(r);
  animate(t => {
    const { c, w } = fit($('trCv')),
      km = (t * 1.4) % 98;
    drawJapan(c, w, km * UL_PX, t, km);
    ultraPack(c, w, lk, { legs: t * 7.6, jake: t * 7.8 + 1.4 });
  });
};
/* the catchphrases, from voices/jake.json, and what is said on the tube. On iPhones and iPads they play like a song, on their own player, because silent mode cuts off everything else. That player has to be started by a tap first: jakeReady does that. */
const cry = { el: null, urls: {}, bufs: {} };
const cryPlay = url => {
  cry.el.src = url;
  const q = cry.el.play();
  if (q && q.catch) q.catch(() => {});
};
export const jakeReady = () => {
  if (S.mute || calm || !viaTape()) return;
  try {
    if (!cry.el) {
      cry.el = new Audio();
      cry.el.setAttribute('playsinline', '');
      cry.el.preload = 'auto';
    }
    cryPlay(quietClip());
  } catch {}
};
export const jakeCalls = (k = 'run') => {
  if (S.mute || calm) return;
  const v = [voices.jake, voices.tube].find(v => v && v.clips[k]);
  if (!v) return;
  try {
    if (viaTape()) {
      if (!cry.el) jakeReady();
      return cryPlay((cry.urls[k] = cry.urls[k] || wavOf(voiceSound(v, k), v.rate)));
    }
    wake();
    if (!cry.bufs[k]) {
      const x = voiceSound(v, k);
      cry.bufs[k] = ac.createBuffer(1, x.length, v.rate);
      cry.bufs[k].getChannelData(0).set(x);
    }
    const n = ac.createBufferSource(),
      g = ac.createGain();
    n.buffer = cry.bufs[k];
    g.gain.value = 0.9;
    n.connect(g).connect(ac.destination);
    n.start();
    calling.push(n);
  } catch {}
};
export const jakeHush = () => {
  hushCount();
  if (cry.el && !cry.el.paused) cry.el.pause();
};
const ULTRA_SAYS = {
  water: 'A good drink of water.',
  slosh: 'Too much! Your tummy is sloshing, and it has washed out some salt.',
  ache: 'You were still full. Now you have a tummy ache, so eat a bit later next time.',
  salt: 'Salt tablet taken. No cramps today!',
  salty: 'Too much salt! Now you are thirsty.',
  noneed: 'You do not need to go yet.',
  loo: 'A quick toilet stop. Jake jogs on the spot and waits.',
};
const ULTRA_WANTS = {
    water: 'Drink some water!',
    food: 'You need to eat!',
    salt: 'Take some salt!',
    loo: 'You need the toilet!',
  },
  ULTRA_EMPTY = { energy: 'out of energy', water: 'out of water', salt: 'out of salt' };
const runUltra = g => {
  const r = me(),
    T = ULTRA;
  if (g !== session || g.over || g.tap || (!g.practice && !ultraOpen(r))) return;
  if (!g.fun && !r.owedUltra) {
    if (r.pts < T.cost) return go('shop');
    keepOld(r);
    r.pts -= T.cost;
    r.owedUltra = 1;
    save(r);
  }
  const e = (g.e = makeUltra());
  if (calm) {
    g.over = true;
    e.end = 'done';
    e.km = T.km;
    return ultraEnd(g, true);
  }
  jakeReady();
  tapeStart('race-ultra');
  const lk = { ...look(r), track: {} },
    feet = { L: $('ulEase'), R: $('ulPush'), W: $('ulWater'), E: $('ulFood'), S: $('ulSalt'), T: $('ulLoo') },
    CARE = { W: 'water', E: 'food', S: 'salt', T: 'loo' };
  let state = 'set',
    t = -COUNT_SECS,
    off = 0,
    legs = 0,
    was = 0,
    said = '',
    hush = 0,
    stop = 0,
    last = '',
    wanted = '',
    asked = -9,
    seen = -1,
    calls = 0,
    shoutAt = -9,
    sipAt = -9,
    sipOf = null,
    jakeSip = -9,
    wasFlat = false,
    hill = -1,
    gap = 0,
    where = '';
  $('trCard').hidden = true;
  $('ulPad').hidden = $('trStop').hidden = false;
  $('ulPad').classList.remove('wait');
  $('ulFoodS').textContent = T.foods[0].name;
  $('ulPad').focus({ preventScroll: true });
  showPic();
  const say = (words, secs = 0) => {
    if (words !== said) $('trShout').textContent = said = words;
    hush = t + secs;
  };
  const count = countIn(words => say(words, words === 'Go!' ? 0.9 : 0));
  const shout = () => {
    shoutAt = was;
    say(`Jake shouts: “${T.says}”`, 2.4);
    jakeCalls();
  };
  g.tap = foot => {
    if (!feet[foot]) return;
    feet[foot].classList.add('down');
    setTimeout(() => feet[foot].classList.remove('down'), 90);
    if (state !== 'run') return;
    if (!CARE[foot]) {
      if (e.press(foot === 'R' ? 1 : -1)) beep([foot === 'R' ? 260 : 180], 'sine', 0.05);
      return;
    }
    const got = e.care(CARE[foot]);
    if (!got) return;
    const bad = ['slosh', 'ache', 'salty', 'noneed'].includes(got);
    beep(bad ? [220, 180] : [520, 700], 'sine', 0.07);
    if (got !== 'noneed' && got !== 'loo') {
      sipAt = t;
      sipOf = got === 'food' || got === 'ache' ? 'gel' : 'water';
    }
    say(got === 'food' ? `${e.ate.name}: ${e.ate.does}.` : ULTRA_SAYS[got], bad ? 2.4 : 1.6);
    $('ulFoodS').textContent = e.food().name;
  };
  g.peek = () => ({
    state,
    t,
    km: e.km,
    x: e.x,
    energy: e.energy,
    water: e.water,
    salt: e.salt,
    loo: e.loo,
    flat: e.flat,
    stop: e.stop,
    strain: e.strain,
    end: e.end,
    food: e.food().name,
    wants: e.wants(),
    count: { ...e.count },
  });
  const WORDS = { in: 'Steady pace', low: 'Too slow. Push!', high: 'Too fast. Ease off!' },
    SHOUTS = [2.4, 12, 43.6, 75, 98.6]; /* seconds: the gaps between the words of the song */
  animate(tm => {
    if (g.over) return false;
    const dt = Math.min(0.1, tm - was);
    was = tm;
    t += dt;
    count(tm);
    let sign = 0;
    if (state === 'set') {
      if (t >= 0) {
        state = 'run';
        say('Off you go. Keep the marker in the green.', 1.6);
      }
    } else if (state === 'run') {
      e.step(dt);
      for (const n of e.news.splice(0)) {
        if (n === 'urgent') {
          beep([420, 320, 240], 'triangle', 0.12);
          say('Emergency! You dash behind a bush. That takes longer.', 3);
        }
        if (n === 'back') {
          beep([660, 880]);
          say('Much better! Back on the road.', 1.6);
        }
        if (n === 'walk') {
          beep([330, 262], 'triangle', 0.16);
          say('Too fast for too long. You have to walk until your legs come back.', 3);
        }
      }
      if (calls < SHOUTS.length && t >= SHOUTS[calls]) {
        calls++;
        shout();
      }
      const flat = e.flat > 0 && (!e.energy || !e.water || !e.salt);
      if (flat && !wasFlat) {
        beep([300, 300, 300], 'square', 0.09);
        shout();
        say(
          `You are ${ULTRA_EMPTY[!e.energy ? 'energy' : !e.water ? 'water' : 'salt']} and starting to flat-line! ${ULTRA_WANTS[!e.energy ? 'food' : !e.water ? 'water' : 'salt']}`,
          3,
        );
      }
      wasFlat = flat;
      const want = e.stop ? '' : e.wants();
      if (want && (want !== wanted || t - asked > 5) && t > hush - 1) {
        asked = t;
        beep([740, 740], 'triangle', 0.08);
        say(ULTRA_WANTS[want], 1.4);
      }
      wanted = want;
      T.hills.forEach((m, i) => {
        if (e.km > m[0] - 1.4 && e.km < m[1] - 1) {
          sign = m[2];
          if (hill !== i) {
            hill = i;
            if (t > hush - 0.5) say(m[2] > 0 ? 'A hill! Ease off a little.' : 'Downhill. Push a little.', 1.4);
          }
        }
      });
      const m = UL_MARKS.filter(q => q[0] <= e.km).length - 1;
      if (m > seen && t > hush) {
        seen = m;
        say(UL_MARKS[m][1], 3);
      }
      if (e.end) {
        state = e.end;
        stop = tm;
        $('ulPad').hidden = $('trStop').hidden = true;
        if (state === 'done') {
          say(`100 KILOMETRES! ${r.name} has done it!`);
          beep([523, 659, 784, 1047]);
        } else {
          say(`${r.name} is ${ULTRA_EMPTY[e.why]} and has flat-lined. Time to stop, with a blanket and some hot soup.`);
          beep([392, 330, 262], 'triangle', 0.2);
        }
      }
    }
    const after = stop ? tm - stop : 0;
    if (stop && after > (state === 'done' ? 3.6 : 3.8)) {
      g.over = true;
      return (ultraEnd(g), false);
    }
    if (stop) hushBand(0.6);
    else if (t >= 0) playSong('ultra', t);
    const { c, w } = fit($('trCv')),
      v = state === 'run' ? e.v : state === 'done' ? Math.max(0, 1 - after / 1.4) : 0,
      km = e.km + off,
      stopped = e.stop > 0 && state === 'run',
      flat = state === 'flat' ? 1 : e.flat;
    if (state === 'done') off += dt * v * 0.8;
    legs += dt * 7.8 * (v ? 0.5 + 0.5 * v : 0);
    gap += ((stopped ? 0 : v < 0.7 && state === 'run' ? 22 : 0) - gap) * Math.min(1, dt * 2);
    lk.sip = t - sipAt < 1.2 && state === 'run' && !stopped ? sipOf : null;
    lk.mood = state === 'flat' || flat > 0.1 || e.walk || e.ache ? 'weary' : null;
    if (state === 'run' && Math.floor(t / 17) !== jakeSip) jakeSip = Math.floor(t / 17);
    drawJapan(c, w, km * UL_PX, tm, km);
    const jx = ultraPack(c, w, lk, {
      legs,
      gap,
      jake: stopped ? tm * 8 : legs + 1.4,
      jakeSip: t % 17 > 13 && t % 17 < 14.4 && !stopped,
      jakePose: state === 'set' || state === 'flat' ? 'rest' : state === 'done' && after > 1.2 ? 'win' : 'run',
      pose: state === 'set' || state === 'flat' ? 'rest' : state === 'done' && after > 1.2 ? 'win' : 'run',
      cabin: stopped,
      urgent: e.urgent,
    });
    if (!stopped && (lk.mood || (e.km > T.sun[0] && e.km < T.sun[1]))) drawSweat(c, UL_X(w) + 8, 250, tm);
    box(c, w - 142, 12, 130, 62, '#150a1be0', 12);
    c.fillStyle = '#eaff3d';
    c.textAlign = 'center';
    c.font = '800 33px "Barlow Condensed","Arial Narrow",sans-serif';
    c.fillText(hms(e.clock()), w - 77, 44);
    c.fillStyle = '#fff';
    c.font = '700 14px "Atkinson Hyperlegible",sans-serif';
    c.fillText(`${e.km.toFixed(1)} of ${T.km} km`, w - 77, 64);
    drawPulse(c, w - 142, 80, 130, tm, flat);
    {
      const w1 = stop ? '' : songWords('ultra', t);
      if (w1) {
        c.font = '800 25px "Barlow Condensed","Arial Narrow",sans-serif';
        const wide = Math.min(w - 20, c.measureText(w1).width + 40);
        box(c, w / 2 - wide / 2, 376, wide, 34, '#eaff3d', 17);
        c.fillStyle = '#24102f';
        c.textAlign = 'center';
        c.fillText(w1, w / 2, 401, wide - 24);
      }
    }
    if (sign && !stop && !stopped) drawHillSign(c, Math.max(54, UL_X(w) - 150), 176, sign > 0, tm);
    if (tm - shoutAt < 2.8 && !stop) drawShout(c, jx, 96, T.shout, tm - shoutAt, w);
    {
      const m = Math.floor(420 + e.clock() / 60),
        here = `${UL_PLACES.filter(q => q[0] <= e.km).pop()[1]}, ${((Math.floor(m / 60) + 11) % 12) + 1}:${String((m % 60) - (m % 5)).padStart(2, '0')}${m < 720 ? 'am' : 'pm'}`;
      if (here !== where) $('trWhere').textContent = where = here;
    }
    if (tm < COUNT_SECS + 0.9) drawCount(c, w, tm);
    const on = state === 'run' && !stopped,
      at = on && !e.walk ? e.where() : '';
    $('ulPad').classList.toggle('wait', stopped);
    $('ulNeedle').style.left = Math.min(98, Math.max(2, e.x)) + '%';
    feet.R.classList.toggle('lit', at === 'low');
    feet.L.classList.toggle('lit', at === 'high');
    for (const [k, val, bad] of [
      ['W', e.water, e.water < T.low],
      ['E', e.energy, e.energy < T.low],
      ['S', e.salt, e.salt < T.low],
      ['T', e.loo, e.loo > 1 - T.low],
    ]) {
      const i = $(feet[k].id + 'N');
      i.style.width = val * 100 + '%';
      i.classList.toggle('low', bad);
      feet[k].classList.toggle('due', bad && on);
    }
    const word = stopped
      ? 'Toilet stop'
      : on
        ? flat > 0.05 && wasFlat
          ? 'Flat-lining!'
          : e.walk
            ? 'Walking'
            : wanted
              ? ULTRA_WANTS[wanted]
              : WORDS[at]
        : 'Get ready';
    if (word !== last) {
      $('ulWord').textContent = last = word;
      $('ulWord').classList.toggle('warn', word !== WORDS.in && word !== 'Get ready' && word !== 'Toilet stop');
    }
    $('ulRate').textContent = e.ache
      ? 'Tummy ache. It will pass'
      : on
        ? `${pct(e.score())} of the way at a steady pace${T.pass ? `. You need ${pct(T.pass)}` : ''}`
        : 'Jake is right beside you';
    $('ulDist').style.width = e.km + '%';
    $('ulDistN').textContent = `${e.km.toFixed(1)} km`;
    $('ulTired').style.width = e.strain * 100 + '%';
    $('ulTiredN').textContent = Math.round(e.strain * 100) + '%';
  });
};
/* the party beside the lake after the ultra marathon. Without the medal it is a preview. */
export const ultraParty = () => {
  const r = me(),
    t0 = performance.now(),
    a = ULTRA_PRIZE,
    has = !!r.train.ultra,
    len = songLen(PARKSONGS.ultraparty);
  if ($('finale').hidden) setBackTo(document.activeElement);
  $('finale').hidden = false;
  showFinFace(r);
  $('finale').setAttribute('aria-label', 'Ultra marathon party at Mount Fuji');
  cancelAnimationFrame(finFrame);
  stopMusic();
  hushBand(0.03);
  $('finT').textContent =
    (has
      ? `${r.name} ran ${ULTRA.km} km, and won the ${a.name} and the ${a.outfit} outfit. Time to eat!`
      : `Preview only. Finish the ultra marathon to win the ${a.name} and the ${a.outfit} outfit.`) +
    ' This is a make-believe party for the game.';
  $('finX').textContent = 'Arigato! Goodbye';
  jakeReady();
  let called = -1;
  const lk = {
    ...look(r),
    vest: a.vest,
    shorts: a.kit.short,
    socks: a.kit.sock,
    hat: { style: a.kit.hat.style, c: a.kit.hat.c },
    glasses: { style: a.kit.glass.style, c: a.kit.glass.c },
  };
  if (!calm) tapeStart('race-ultraparty', true);
  const tick = now => {
    if ($('finale').hidden) return;
    const t = calm ? 9 : Math.max(0, now - t0) / 1000;
    if (!calm) {
      if (t < 90) keepPlaying('song', t, len, 9000, 0.5, songBar('ultraparty'));
      else hushBand(0.6);
    }
    {
      const b = t / (len / 4),
        n = Math.floor(b / 16),
        at = b % 16;
      if (!calm && t < 90 && n > called && at > (n % 2 ? 11 : 2)) {
        called = n;
        jakeCalls(n % 2 ? 'run' : 'scran');
      }
    }
    drawUltraParty($('finCv'), t, r.name, lk, len / 4, has);
    if (!calm) setFinFrame(requestAnimationFrame(tick));
  };
  document.fonts.ready.then(() => {
    cancelAnimationFrame(finFrame);
    setFinFrame(requestAnimationFrame(tick));
  });
  $('finX').focus();
};
const ultraEnd = (g, still) => {
  if (g.master) return masterEnd(g, still);
  hushBand();
  const r = S.runners[g.id];
  if (!r) return;
  const T = ULTRA,
    e = g.e,
    ok = e.end === 'done',
    time = e.clock(),
    before = fitness(r),
    p = profileOf(r),
    el = $('trEnd'),
    won1 = ok && !g.fun && !r.train.ultra,
    old = r.ultraBest || 0,
    n = e.count;
  if (ok && !g.practice) {
    if (!still) r.ultraBest = old ? Math.min(old, time) : time;
    if (won1) {
      r.train.ultra = 1;
      delete r.owedUltra;
      offerKit(r, ULTRA_PRIZE);
    }
    save(r);
  }
  $('trCard').hidden = $('ulPad').hidden = $('trStop').hidden = true;
  const again = g.fun ? 'You can try again for free.' : 'You have already paid, so you can try again for free.',
    tip = {
      energy:
        'eat when the Food button flashes, and start early. It is much easier to stay full than to fill up from empty',
      water:
        'water runs out fastest, and in the midday sun it runs out faster still. Drink as soon as the button flashes',
      salt: 'every drink washes out a little salt, so take a tablet when the Salt meter gets low',
    };
  const how = still
    ? ''
    : `<table><tr><th>How you did</th><th></th></tr><tr><td>Time at a steady pace</td><td class="t">${pct(e.score())}</td></tr><tr><td>Drinks</td><td class="t">${n.water}</td></tr><tr><td>Food from Jake’s bag</td><td class="t">${n.food}</td></tr><tr><td>Salt tablets</td><td class="t">${n.salt}</td></tr><tr><td>Toilet stops</td><td class="t">${n.loo}</td></tr></table>`;
  el.innerHTML = ok
    ? `<div class="olyMedal">${ultraBadge(true)}</div>${still ? '' : `<p>Your time</p><div class="big time">${hms(time)}</div>`}<h2>You ran ${T.km} km to Mount Fuji!</h2>${how}${won1 ? `<div class="big pb">You won the medal!</div>${chTable(p, r)}<p>Your aerobic base is stronger, and you are ${secsWord(before - fitness(r))} faster in every race from now on. You also won the <b>${ULTRA_PRIZE.name}</b> and the <b>${ULTRA_PRIZE.outfit} outfit</b>, with two swords on your back. It is under Prizes in the shop.</p>` : g.practice ? `<p><b>That was practice, so nothing has changed.</b>${r.train.ultra ? '' : ultraOpen(r) ? ' To win the medal, run it from the shop.' : ` The real one in the shop unlocks after ${T.blocks} long run blocks.`}</p>` : still ? '' : `<p>${old && time < old ? `A new best time! It was ${hms(old)}.` : `Your best time is ${ultraTime(r)}.`}</p>`}`
    : `<h2>You flat-lined at ${Math.floor(e.km)}\u00a0km</h2><p>You were ${ULTRA_EMPTY[e.why]} for too long. Jake got you a blanket and some hot soup, and you will be fine.</p>${how}<p><b>${g.practice ? 'This was only practice.' : 'No prize this time.'}</b> ${again}</p><p class="small">Tip: ${tip[e.why]}.</p>`;
  el.innerHTML += `<div class="row" style="justify-content:center">${ok ? '<button class="go" id="trParty">Go to the “Scran to Japan” feast</button>' : ''}<button ${ok ? '' : 'class="go" '}id="trAgain">${ok ? 'Run it again' : 'Try again'}</button><button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
  el.style.pointerEvents = 'none';
  setTimeout(() => (el.style.pointerEvents = ''), 1000);
  el.hidden = false;
  $('trShout').textContent = ok ? 'High five with Jake. What a day!' : 'Rest up. You will get there next time.';
  el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  if (ok) $('trParty').onclick = ultraParty;
  if (won1) {
    ultraParty();
    setBackTo($('trParty'));
  }
  $('trAgain').onclick = () => openUltra(g.practice);
  $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
};

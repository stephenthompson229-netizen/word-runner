/* FINALE */
import { $, esc, mmss, plural, secsWord } from '../core/tools.js';
import { S, countDay, me, save } from '../core/save.js';
import { nextGift, weekOf, wonBy } from '../core/awards.js';
import { PARTS, look, pieceOf, wearAll, winsOf } from '../core/looks.js';
import { calm, drawFinale, drawRunner } from '../drawing/art.js';
import { ac, bang, beep, music, noise, stopMusic, tone } from '../sound/sound.js';
import { hushBand, keepPlaying, songBar, songLen } from '../sound/bands.js';
import { tapeStart } from '../sound/voices.js';
import { PARKSONGS } from '../sound/tunes.js';
import { setOf } from '../questions/bank.js';
import { last } from '../questions/round.js';
import { faceOf } from '../online/photos.js';
import { RULES } from '../online/rules.js';
import { go, running, view } from './moving.js';
import { hms } from './profile.js';
import { promoGo, promoOf, promoWords, saleTag } from './today.js';
import { cupName } from './cabinet.js';
import { putOn } from './shop.js';
import { HEROES } from '../challenges/camp/page.js';
import { chGain } from '../challenges/needs.js';
import { jakeHush } from '../challenges/ultra/page.js';
import { masterBadge } from '../challenges/master/rules.js';
import { drawParty } from '../challenges/camp/party.js';
import { CEREMONY, drawTwoParty, popAt, twoDance } from '../challenges/two/show.js';
import { MILERS, drawMileParty } from '../challenges/mile/show.js';
import { PERFECT_LAND, PERFECT_STAR, drawPerfect } from '../shows/perfect.js';
import { drawStreak } from '../shows/streak.js';
import { MASTER_CH } from '../core/master.js';

/* the photo in the award nights and parties, in a gold frame with stars going round it. Nothing shows for a runner with no photo. */
export const showFinFace = r => {
  const u = faceOf(r.id),
    el = $('finFace');
  el.hidden = true;
  el.classList.remove('off');
  el.innerHTML = u
    ? `<i class="rays"></i><i class="ring"></i><img src="${u}" alt="Photo of ${esc(r.name)}">${[0, 1, 2, 3, 4, 5].map(i => `<b style="--a:${i * 60}deg"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L10 15.2l-5.6 3.1 1.2-6.3L1 7.6l6.300-.8z"/></svg></b>`).join('')}`
    : '';
  void el.offsetWidth;
  el.hidden = !u;
};

export let finFrame = 0,
  backTo = null,
  waiting = [],
  offer = null;
export const setFinFrame = v => (finFrame = v);
export const setBackTo = v => (backTo = v);
/* kit that has just been won never goes on by itself. offerKit remembers it, and askWear shows it and asks, once the celebration is closed. more: how many other awards the same race won. */
export const offerKit = (r, a, more = 0) => {
  offer = { id: r.id, a, more };
};
const askWear = () => {
  const { a, more } = offer,
    r = me(),
    lk = { ...look(r), vest: a.vest };
  lk.shorts = lk.shorts || SHORTS[0];
  if (a.kit)
    Object.assign(lk, {
      shorts: a.kit.short,
      socks: a.kit.sock,
      hat: { style: a.kit.hat.style, c: a.kit.hat.c },
      glasses: { style: a.kit.glass.style, c: a.kit.glass.c },
    });
  const v = $('wearPic'),
    c = v.getContext('2d');
  v.width = 560;
  v.height = 840;
  c.scale(2, 2);
  c.lineCap = c.lineJoin = 'round';
  drawRunner(c, 140, 408, 2.5, 0.75, lk, 'run');
  $('wearHead').textContent = `You won ${winsOf(a)}!`;
  $('wearList').innerHTML = a.kit ? PARTS.map(([k]) => `<li>${pieceOf(a, k).name}</li>`).join('') : '';
  $('wearList').hidden = !a.kit;
  $('wearMore').textContent =
    `${more ? `You won kit from ${plural(more, 'other award')} too. ` : ''}It is yours to keep. You can change at any time in the shop, under Prizes.`;
  $('wearAsk').hidden = false;
  $('wearAsk').scrollTop = 0;
  const box = $('wearBox');
  box.style.pointerEvents = 'none';
  setTimeout(() => (box.style.pointerEvents = ''), 600);
  box.focus({
    preventScroll: true,
  }); /* neither button is chosen to begin with, so a key still held down from the show cannot put the kit on */
};
const wearDone = yes => {
  const { a, id } = offer,
    r = S.runners[id];
  offer = null;
  $('wearAsk').hidden = true;
  if (yes && r) {
    if (a.kit) wearAll(r, a);
    else r.vest = a.vest.id;
    save(r);
    beep([784, 988, 1175]);
  }
  finaleOver();
};
$('wearYes').onclick = () => wearDone(true);
$('wearNo').onclick = () => wearDone(false);
/* awards won in one race are given one after another, the slowest first */
export const collect = () => {
  if (!running || !running.award.length) return false;
  waiting = running.award;
  offerKit(me(), waiting[waiting.length - 1], waiting.length - 1);
  running.award = [];
  finale(waiting.shift());
  return true;
};
export const finale = a => {
  const r = me(),
    t0 = performance.now(),
    x = !a.master && wonBy(r, a),
    lv = a.master ? 9 : AWARDS.indexOf(a) + 1,
    top = a.master && r.train[a.master + '2s'];
  if ($('finale').hidden) backTo = document.activeElement;
  $('finale').hidden = false;
  showFinFace(r);
  $('finale').setAttribute('aria-label', a.name);
  cancelAnimationFrame(finFrame);
  $('finT').textContent =
    (a.master
      ? `${r.name} won the ${a.name} and ${winsOf(a)}, in ${a.title}.`
      : x
        ? `${r.name} ran 5k in ${mmss(x.t)} and won the ${a.medal[0]} medal and ${winsOf(a)}.`
        : `Preview only. Break ${minutes(a.n)} to win the ${a.medal[0]} medal and ${winsOf(a)}.`) +
    ' This is a make-believe award for the game.';
  $('finX').textContent = waiting.length ? `Next award: sub ${shortTime(waiting[0].n)}` : 'Take a bow';
  music(Math.min(5, lv));
  const lk = { ...look(r), vest: a.vest, medal: a };
  lk.shorts = lk.shorts || SHORTS[0];
  if (a.kit)
    Object.assign(lk, {
      shorts: a.kit.short,
      socks: a.kit.sock,
      hat: { style: a.kit.hat.style, c: a.kit.hat.c },
      glasses: { style: a.kit.glass.style, c: a.kit.glass.c },
    });
  const pop = () => performance.now() - t0 < 45000 && bang(Math.min(5, lv)),
    show = t =>
      drawFinale(
        $('finCv'),
        t,
        r.name,
        lk,
        a,
        lv,
        a.master ? (top ? MASTER_CH[a.master].word(top) : '') : x ? mmss(x.t) : '',
        pop,
      );
  const tick = now => {
    if ($('finale').hidden) return;
    show(calm ? 9 : Math.max(0, now - t0) / 1000);
    if (!calm) finFrame = requestAnimationFrame(tick);
  };
  document.fonts.ready.then(() => {
    cancelAnimationFrame(finFrame);
    finFrame = requestAnimationFrame(tick);
  });
  $('finX').focus();
};
/* the party after the altitude camp, with its own dance music. Without the badge it is a preview. */
export const party = () => {
  const r = me(),
    t0 = performance.now(),
    a = CAMP_PRIZE,
    has = !!r.train.camp,
    song = PARKSONGS.party,
    len = songLen(song);
  if ($('finale').hidden) backTo = document.activeElement;
  $('finale').hidden = false;
  showFinFace(r);
  $('finale').setAttribute('aria-label', 'Altitude camp party');
  cancelAnimationFrame(finFrame);
  stopMusic();
  hushBand(0.03);
  $('finT').textContent =
    (has
      ? `${r.name} finished the altitude camp, and won the ${a.name} and the ${a.outfit} outfit.`
      : `Preview only. Finish the altitude camp to win the ${a.name} and the ${a.outfit} outfit.`) +
    ' This is a make-believe party for the game.';
  $('finX').textContent = 'Asante sana! Goodbye';
  const lk = {
      ...look(r),
      vest: a.vest,
      shorts: a.kit.short,
      socks: a.kit.sock,
      hat: { style: a.kit.hat.style, c: a.kit.hat.c },
      glasses: { style: a.kit.glass.style, c: a.kit.glass.c },
    },
    stars = HEROES.map(q => [q.tag, q.look]);
  if (!calm) tapeStart('race-party', true);
  /* the music stops after a minute and a half, but the dancing goes on */
  const tick = now => {
    if ($('finale').hidden) return;
    const t = calm ? 9 : Math.max(0, now - t0) / 1000;
    if (!calm) {
      if (t < 90) keepPlaying('song', t, len, 9000, 0.5, songBar('party'));
      else hushBand(0.6);
    }
    drawParty($('finCv'), t, r.name, lk, stars, len / 4, has);
    if (!calm) finFrame = requestAnimationFrame(tick);
  };
  document.fonts.ready.then(() => {
    cancelAnimationFrame(finFrame);
    finFrame = requestAnimationFrame(tick);
  });
  $('finX').focus();
};
const corkPop = () => {
  if (S.mute || calm || !ac || ac.state !== 'running') return;
  try {
    const t = ac.currentTime,
      out = ac.destination;
    tone(out, 70, t, 0.07, 0.3, 'sine', 45);
    noise(out, t, 0.06, 0.25, 900);
    noise(out, t + 0.05, 0.9, 0.07, 5000, 'highpass');
  } catch {}
};
/* the award ceremony and party after the two-hour marathon. time: the team's time, or nothing for the best so far. */
export const twoParty = time => {
  const r = me(),
    t0 = performance.now(),
    a = TWO_PRIZE,
    has = !!r.train.two,
    song = PARKSONGS.twoparty,
    len = songLen(song),
    clock = hms(time || r.twoTop || TWO.goal - 1);
  if ($('finale').hidden) backTo = document.activeElement;
  $('finale').hidden = false;
  showFinFace(r);
  $('finale').setAttribute('aria-label', 'Two-hour marathon award ceremony and party');
  cancelAnimationFrame(finFrame);
  stopMusic();
  hushBand(0.03);
  $('finT').textContent =
    (has
      ? `${r.name} helped to break two hours, and won the ${a.name} and the ${a.outfit} outfit.`
      : `Preview only. Break two hours at Monza to win the ${a.name} and the ${a.outfit} outfit.`) +
    ' This is a make-believe party for the game.';
  $('finX').textContent = 'Ciao, Monza!';
  const lk = {
    ...look(r),
    vest: a.vest,
    shorts: a.kit.short,
    socks: a.kit.sock,
    hat: { style: a.kit.hat.style, c: a.kit.hat.c },
    glasses: { style: a.kit.glass.style, c: a.kit.glass.c },
  };
  if (!calm) tapeStart('race-twoparty', true);
  let popped = 0;
  const tick = now => {
    if ($('finale').hidden) return;
    const t = calm ? 9 : Math.max(0, now - t0) / 1000;
    if (!calm) {
      if (t < 90) keepPlaying('song', t, len, 9000, 0.5, songBar('twoparty'));
      else hushBand(0.6);
    }
    {
      /* the sound of each cork */ const d = twoDance(t / (len / 4) - Math.ceil(CEREMONY / (len / 4)));
      $('finFace').classList.toggle('off', d.part === 4 && t >= CEREMONY);
      if (d.part !== 4 || t < CEREMONY) popped = 0;
      else if (popped < 5 && d.at >= popAt(popped)) {
        popped++;
        corkPop();
      }
    }
    drawTwoParty($('finCv'), t, r.name, lk, len / 4, has, clock);
    if (!calm) finFrame = requestAnimationFrame(tick);
  };
  document.fonts.ready.then(() => {
    cancelAnimationFrame(finFrame);
    finFrame = requestAnimationFrame(tick);
  });
  $('finX').focus();
};
/* the party on the track after the world-class 1500m */
export const mileParty = () => {
  const r = me(),
    t0 = performance.now(),
    a = MILE_PRIZE,
    has = !!r.train.mile,
    song = PARKSONGS.mileparty,
    len = songLen(song);
  if ($('finale').hidden) backTo = document.activeElement;
  $('finale').hidden = false;
  showFinFace(r);
  $('finale').setAttribute('aria-label', 'World-class 1500m party');
  cancelAnimationFrame(finFrame);
  stopMusic();
  hushBand(0.03);
  $('finT').textContent =
    (has
      ? `${r.name} ran with the stars, and won the ${a.name} and the ${a.outfit} outfit.`
      : `Preview only. Finish the world-class 1500m to win the ${a.name} and the ${a.outfit} outfit.`) +
    ' This is a make-believe party for the game.';
  $('finX').textContent = 'Goodbye, Oregon!';
  const lk = {
      ...look(r),
      vest: a.vest,
      shorts: a.kit.short,
      socks: a.kit.sock,
      hat: { style: a.kit.hat.style, c: a.kit.hat.c },
      glasses: { style: a.kit.glass.style, c: a.kit.glass.c },
    },
    stars = MILERS.map(q => [q.tag, q.look]);
  if (!calm) tapeStart('race-mileparty', true);
  const tick = now => {
    if ($('finale').hidden) return;
    const t = calm ? 9 : Math.max(0, now - t0) / 1000;
    if (!calm) {
      if (t < 90) keepPlaying('song', t, len, 9000, 0.5, songBar('mileparty'));
      else hushBand(0.6);
    }
    drawMileParty($('finCv'), t, r.name, lk, stars, len / 4, has);
    if (!calm) finFrame = requestAnimationFrame(tick);
  };
  document.fonts.ready.then(() => {
    cancelAnimationFrame(finFrame);
    finFrame = requestAnimationFrame(tick);
  });
  $('finX').focus();
};
/* all ten right first time. preview: from the settings page, where nothing has been won. */
export const perfectTen = preview => {
  const r = me(),
    t0 = performance.now(),
    n = Math.max(1, r.tens || 0),
    lk = look(r),
    size = !preview && last && last.ten ? last.size : 10;
  let lit = 0,
    landed = false;
  backTo = preview ? document.activeElement : $('toShop');
  $('finale').hidden = false;
  showFinFace(r);
  $('finale').setAttribute('aria-label', 'Perfect round');
  cancelAnimationFrame(finFrame);
  stopMusic();
  $('finT').textContent = preview
    ? 'Preview only. Get all ten questions right first time to see this for real.'
    : `${size === 10 ? 'Ten out of ten' : `${size} out of ${size}`}, all right first time! ${n === 1 ? 'That is your first perfect round.' : `That is ${n} perfect rounds so far.`}${last && last.ten && (last.cups || []).length ? ` You won the ${last.cups.map(x => cupName(x).toLowerCase()).join(' and the ')} for your trophy cabinet!` : ''}`;
  $('finX').textContent = preview ? 'Close' : 'Take a bow';
  const tick = now => {
    if ($('finale').hidden) return;
    const t = calm ? 9 : Math.max(0, now - t0) / 1000;
    if (!calm) {
      while (lit < 10 && t >= PERFECT_STAR(lit))
        beep([523 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14, 16][lit++] / 12)], 'triangle', 0.12);
      if (!landed && t >= PERFECT_LAND) {
        landed = true;
        music(4);
        bang(5);
      }
    }
    drawPerfect($('finCv'), t, r.name, lk, setOf(r), preview ? r.tens || 0 : n, size);
    if (!calm) finFrame = requestAnimationFrame(tick);
  };
  document.fonts.ready.then(() => {
    cancelAnimationFrame(finFrame);
    finFrame = requestAnimationFrame(tick);
  });
  $('finX').focus();
};
/* the first time a runner plays on a new day: counts the day, then celebrates the streak and any prize */
let wearIt = null;
export const playDay = () => {
  const r = me(),
    x = r && $('finale').hidden && countDay(r);
  if (!x) return;
  const t0 = performance.now(),
    { n, gift, points } = x,
    next = nextGift(r),
    more = next && next.day - n,
    week = weekOf(r),
    lk = look(r);
  wearIt = gift && gift.slot !== 'colour' && !(gift.slot === 'design' && !r.tier) ? gift : null;
  backTo = view === 'quiz' ? $('pick').firstElementChild : view === 'plan' ? $('toLine') : $('trGo');
  $('finale').hidden = false;
  showFinFace(r);
  $('finale').setAttribute('aria-label', 'Training streak');
  cancelAnimationFrame(finFrame);
  $('finT').textContent =
    (x.back
      ? `Welcome back, ${r.name}! A new streak starts today. You keep everything you have won. `
      : n === 1
        ? `Well done for training today, ${r.name}! `
        : gift
          ? `You won: ${gift.name}! ${gift.slot === 'colour' ? 'Use the new colours in the shop. ' : gift.slot === 'design' && !r.tier ? 'It is ready for when you buy carbon shoes. ' : ''}`
          : `${points} bonus points for training again today! `) +
    (next
      ? more === 1
        ? `Play tomorrow to win: ${next.name}.`
        : `${more} more days in a row to win: ${next.name}.`
      : 'You have won every streak reward!');
  /* the challenge of the day, unless the player is already in a session */
  if (RULES.ask.promo && (view === 'quiz' || view === 'plan')) {
    const c = promoOf(r),
      [, label, quizFirst] = promoWords(r, c);
    $('finTry').hidden = false;
    $('finTry').innerHTML =
      `<span>${c.master ? masterBadge(c.k, c.state === 'done') : c.c.pic()}</span><p>${saleTag(r, c.k) || '<small>Challenge of the day</small>'}<b>${c.c.name}</b>${c.state === 'done' ? '' : `<small class="gain">${secsWord(chGain(r, c.k))} faster over 5k</small>`}</p>${quizFirst ? '' : `<button id="finTryGo">${label}</button>`}`;
    if (!quizFirst)
      $('finTryGo').onclick = () => {
        waiting.length = 0;
        backTo = null;
        closeFinale();
        promoGo(c);
      };
  }
  $('finWear').hidden = !wearIt;
  $('finX').textContent = view === 'quiz' ? 'On to the questions' : 'Carry on';
  music(n > 29 ? 5 : n > 13 ? 4 : n > 6 ? 3 : n > 2 ? 2 : 1);
  const tick = now => {
    if ($('finale').hidden) return;
    drawStreak($('finCv'), calm ? 9 : Math.max(0, now - t0) / 1000, r.name, lk, n, gift, points, week);
    if (!calm) finFrame = requestAnimationFrame(tick);
  };
  document.fonts.ready.then(() => {
    cancelAnimationFrame(finFrame);
    finFrame = requestAnimationFrame(tick);
  });
  $('finX').focus();
};
$('finWear').onclick = () => {
  const r = me();
  if (wearIt && r[wearIt.slot] !== wearIt.id) {
    putOn(r, wearIt);
    save(r);
  }
  closeFinale();
};
const closeFinale = () => {
  if (waiting.length) return finale(waiting.shift());
  $('finale').hidden = $('finWear').hidden = $('finTry').hidden = true;
  stopMusic();
  hushBand();
  jakeHush();
  cancelAnimationFrame(finFrame);
  if (offer && offer.id === S.active) return askWear();
  offer = null;
  finaleOver();
};
const finaleOver = () => {
  if (view === 'race') go('home');
  else if (backTo) backTo.focus();
};
$('finX').onclick = closeFinale;
export const showKeys = e => {
  const ask = !$('wearAsk').hidden;
  if (!ask && $('finale').hidden) return;
  if (e.key === 'Escape') ask ? wearDone(false) : closeFinale();
  if (e.key === 'Tab') {
    e.preventDefault();
    const l = [...$(ask ? 'wearAsk' : 'finale').querySelectorAll('button')].filter(b => b.offsetParent),
      i = l.indexOf(document.activeElement);
    l[(i + (e.shiftKey ? l.length - 1 : 1)) % l.length].focus();
  }
};

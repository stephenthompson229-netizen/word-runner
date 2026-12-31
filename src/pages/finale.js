/* FINALE */
import { $, mmss, plural, secsWord } from '../core/tools.js';
import { S, countDay, me, save } from '../core/save.js';
import { nextGift, weekOf, wonBy } from '../core/awards.js';
import { PARTS, look, pieceOf, wearAll, winsOf } from '../core/looks.js';
import { calm, drawFinale, drawRunner } from '../drawing/art.js';
import { bang, beep, music, stopMusic } from '../sound/sound.js';
import { hushBand } from '../sound/bands.js';
import { setOf } from '../questions/bank.js';
import { last } from '../questions/round.js';
import { RULES } from '../online/rules.js';
import { go, running, view } from './moving.js';
import { promoGo, promoOf, promoWords, saleTag } from './today.js';
import { cupName } from './cabinet.js';
import { putOn } from './shop.js';
import { chGain } from '../challenges/needs.js';
import { jakeHush } from '../challenges/ultra/page.js';
import { masterBadge } from '../challenges/master/rules.js';
import { PERFECT_LAND, PERFECT_STAR, drawPerfect } from '../shows/perfect.js';
import { drawStreak } from '../shows/streak.js';
import { MASTER_CH } from '../core/master.js';
import { backTo, openStage, prizeLook, setBackTo, startShow, stopShow } from './stage.js';

let waiting = [],
  offer = null;
/* kit that has just been won never goes on by itself. offerKit remembers it, and askWear shows it and asks, once the celebration is closed. more: how many other awards the same race won. */
export const offerKit = (r, a, more = 0) => {
  offer = { id: r.id, a, more };
};
const askWear = () => {
  const { a, more } = offer,
    r = me(),
    lk = prizeLook(r, a);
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
  openStage(
    a.name,
    (a.master
      ? `${r.name} won the ${a.name} and ${winsOf(a)}, in ${a.title}.`
      : x
        ? `${r.name} ran 5k in ${mmss(x.t)} and won the ${a.medal[0]} medal and ${winsOf(a)}.`
        : `Preview only. Break ${minutes(a.n)} to win the ${a.medal[0]} medal and ${winsOf(a)}.`) +
      ' This is a make-believe award for the game.',
    waiting.length ? `Next award: sub ${shortTime(waiting[0].n)}` : 'Take a bow',
  );
  music(Math.min(5, lv));
  const lk = { ...prizeLook(r, a), medal: a };
  const pop = () => performance.now() - t0 < 45000 && bang(Math.min(5, lv));
  startShow(t =>
    drawFinale(
      $('finCv'),
      t,
      r.name,
      lk,
      a,
      lv,
      a.master ? (top ? MASTER_CH[a.master].word(top) : '') : x ? mmss(x.t) : '',
      pop,
    ),
  );
};
/* all ten right first time. preview: from the settings page, where nothing has been won. */
export const perfectTen = preview => {
  const r = me(),
    n = Math.max(1, r.tens || 0),
    lk = look(r),
    size = !preview && last && last.ten ? last.size : 10;
  let lit = 0,
    landed = false;
  openStage(
    'Perfect round',
    preview
      ? 'Preview only. Get all ten questions right first time to see this for real.'
      : `${size === 10 ? 'Ten out of ten' : `${size} out of ${size}`}, all right first time! ${n === 1 ? 'That is your first perfect round.' : `That is ${n} perfect rounds so far.`}${last && last.ten && (last.cups || []).length ? ` You won the ${last.cups.map(x => cupName(x).toLowerCase()).join(' and the ')} for your trophy cabinet!` : ''}`,
    preview ? 'Close' : 'Take a bow',
  );
  if (!preview) setBackTo($('toShop'));
  stopMusic();
  startShow(t => {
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
  });
};
/* the first time a runner plays on a new day: counts the day, then celebrates the streak and any prize */
let wearIt = null;
export const playDay = () => {
  const r = me(),
    x = r && $('finale').hidden && countDay(r);
  if (!x) return;
  const { n, gift, points } = x,
    next = nextGift(r),
    more = next && next.day - n,
    week = weekOf(r),
    lk = look(r);
  wearIt = gift && gift.slot !== 'colour' && !(gift.slot === 'design' && !r.tier) ? gift : null;
  openStage(
    'Training streak',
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
        : 'You have won every streak reward!'),
    view === 'quiz' ? 'On to the questions' : 'Carry on',
  );
  setBackTo(view === 'quiz' ? $('pick').firstElementChild : view === 'plan' ? $('toLine') : $('trGo'));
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
        setBackTo(null);
        closeFinale();
        promoGo(c);
      };
  }
  $('finWear').hidden = !wearIt;
  music(n > 29 ? 5 : n > 13 ? 4 : n > 6 ? 3 : n > 2 ? 2 : 1);
  startShow(t => {
    drawStreak($('finCv'), t, r.name, lk, n, gift, points, week);
  });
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
  stopShow();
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

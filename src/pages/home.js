/* HOME */
import { $, esc, mmss, plural } from '../core/tools.js';
import { S, holdOn, local, me } from '../core/save.js';
import { best, course, sessions, sky, stage } from '../core/fitness.js';
import { medalSvg, nextAward, streakNow, won, wonBy } from '../core/awards.js';
import { IS_OPEN, hiddenYet } from '../core/opening.js';
import { today } from '../core/saves.js';
import { SETS, setOf } from '../questions/bank.js';
import { facePic } from '../online/photos.js';
import { abuseCard, freshen, noteCard, readRules, sized } from '../online/rules.js';
import { keep } from '../online/backup.js';
import { blk, go, jog } from './moving.js';
import { editLook } from './design.js';
import { photoAsk } from './photo.js';
import { primeCard, primeMedal, primeTap } from './prime.js';
import { newCard } from './today.js';
import { newDay, promoCard, soonCard } from './soon.js';
import { didIn } from './change.js';
import { topRounds } from './cabinet.js';
import { dayCard, readDays } from './daily.js';
import { masterQ } from '../challenges/master/page.js';
import { chState } from '../challenges/needs.js';
import { PLAY } from '../challenges/play.js';
import { MASTER_STAR, masterBadge } from '../challenges/master/rules.js';
import { MASTER_CH } from '../core/master.js';

/* a place for the master trophy of each challenge, in the same order as the first badges. It is always there, so everybody can see what comes next. Your own ones say Locked until the master level opens. */
const masterMedals = (r, none) => {
  const all = inOrder('medals').filter(k => r.train[k + '2'] || !hiddenYet(k)),
    n = all.filter(k => r.train[k + '2']).length,
    mine = none === 'To win';
  return `<h3 class="mHead">${MASTER_STAR}Master level</h3><p class="small" style="margin:0">${n} of ${all.length} won. These are for the harder version of each challenge.</p><div class="medals">${all
    .map(k => {
      const has = r.train[k + '2'];
      return `<div>${masterBadge(k, has)}<b>${MASTER_CH[k].short || CHALLENGE[k].short}</b><small>${has ? 'Won' : mine && chState(r, masterQ(r, k)) === 'locked' ? 'Locked' : none}</small></div>`;
    })
    .join('')}</div>`;
};
/* every medal and badge in a grid. none: what to write under one that has not been won */
export const medalsShow = (r, none = 'To win') =>
  `<div class="medals">${AWARDS.map(a => {
    const on = wonBy(r, a);
    return `<div>${medalSvg(a, on)}<b>${a.n % 1 ? '' : 'Sub '}${shortTime(a.n)}</b><small>${on ? 'Won' : none}</small></div>`;
  }).join('')}${inOrder('medals')
    .filter(k => IS_OPEN[k] || r.train[k])
    .map(k => `<div>${PLAY[k].pic(r)}<b>${CHALLENGE[k].short}</b><small>${PLAY[k].medal(r) || none}</small></div>`)
    .join('')}${primeMedal(r, none === 'To win')}</div>${masterMedals(r, none)}`;
export const home = () => {
  $('keepMsg').textContent = '';
  keep();
  if (me() && me().rounds) holdOn();
  const r = me(),
    c = course(r),
    b = best(r.races),
    last = r.races[r.races.length - 1];
  $('hi').textContent = b
    ? b.t < GOAL
      ? `${r.name}, you broke ${shortTime(won(r).pop().n)}!`
      : `Ready to run, ${r.name}?`
    : `Welcome, ${r.name}`;
  $('hiFace').innerHTML = facePic(r);
  $('intro').textContent = r.ready
    ? `Your points are in. Next stop: ${c.name} parkrun. The forecast is ${sky(r).name.toLowerCase()}.`
    : r.cur
      ? `You stopped at question ${r.cur.n + 1}. Finish the round to earn your place on the start line.`
      : `${sized(SETS[setOf(r)].ask)} to earn points and a place at ${c.name} parkrun. ${last ? '' : 'Beat 25 minutes to win your first medal.'}`;
  {
    const n = streakNow(r),
      done = r.streak && r.streak.last >= today();
    $('streakLine').textContent = n
      ? `Training streak: ${plural(n, 'day')}. ${done ? 'Come back tomorrow to keep it going.' : `Play today to make it ${n + 1}!`}`
      : 'Play today to start a training streak and win new kit.';
  }
  $('start').textContent = r.ready
    ? 'Get race ready'
    : r.cur
      ? `Carry on with question ${r.cur.n + 1}`
      : `Start round ${r.rounds + 1}`;
  $('nums').innerHTML = [
    [b ? mmss(b.t) : 'None yet', '5k personal best'],
    [r.pts, 'points to spend'],
    [blk(sessions(r)), 'training blocks'],
    [stage(r), 'fitness'],
  ]
    .map(([a, l]) => `<div><span class="big">${a}</span>${l}</div>`)
    .join('');
  $('homeBankN').textContent = SETS[setOf(r)].name;
  abuseCard();
  photoAsk();
  noteCard();
  dayCard(r);
  readDays();
  soonCard();
  primeCard(r);
  newCard(r);
  promoCard(r);
  readRules();
  freshen();
  newDay();
  const next = nextAward(r);
  $('homeCab').innerHTML =
    `<b>${r.tens || 0}</b> perfect ${r.tens === 1 ? 'round' : 'rounds'} and <b>${topRounds(r)}</b> of 9 or 10 out of 10`;
  $('medals').innerHTML =
    `${medalsShow(r)}<p>${!next ? 'You have broken every 5k time. What a runner!' : `Next medal: break ${minutes(next.n)}.${b ? ` That is ${mmss(b.t - next.t + 1)} faster than your best.` : ''}`}</p>`;
  const others = Object.values(S.runners).filter(x => x.id !== r.id);
  $('who').innerHTML =
    others.map(x => `<button data-r="${esc(x.id)}">${facePic(x, 'tiny')}Switch to ${esc(x.name)}</button>`).join('') +
    '<button data-look>Change my look</button><button data-new>Add a runner</button><button data-move>Play on another device</button>';
  jog($('homeCv'), r, c.id, 1.75, won(r).pop());
};
primeTap(() => home());
$('who').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.r) {
    S.active = b.dataset.r;
    local();
    go('home');
  } else if ('look' in b.dataset) editLook('home');
  else if ('move' in b.dataset) {
    go('settings');
    $('moveCard').scrollIntoView();
    $('moveCard').focus({ preventScroll: true });
  } else {
    go('hello');
    $('name').focus();
  }
};
/* the round in progress and the level are put away with the old set and come back with it. A question still on the screen is not counted as learnt. */
/* a set that is new to a runner starts part of the way up from the best level they have reached in another set, so good runners do not go back to the beginning */
export const useSet = (r, k) => {
  const old = setOf(r),
    best = Math.max(r.lvl || 0, ...Object.values(r.side || {}).map(x => (x && x.lvl) || 0));
  if (!SETS[k] || k === old) return;
  if (r.cur && !r.cur.done && !r.cur.tried.length) delete r.seen[r.cur.q];
  const back = (r.side || {})[k] || {};
  r.side = { ...r.side, [old]: { cur: r.cur, lvl: r.lvl } };
  delete r.side[k];
  r.set = k;
  r.cur = back.cur || null;
  r.lvl = didIn(r, k) < 20 ? Math.max(back.lvl || 0, Math.min(1.5, best * 0.6)) : back.lvl || 0;
};

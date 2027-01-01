/* THE CHALLENGES TAB
   First a short list, with a row for each challenge: its picture, its name, what it is worth and what it costs. A tap on one opens its own page, which has all the rest. */
import { secsWord } from '../core/tools.js';
import { hiddenYet } from '../core/opening.js';
import { offOf } from '../pages/today.js';
import { MASTER_CH } from '../core/master.js';
import { masterFirst, masterQ, masterShelf } from './master/page.js';
import { MASTER_STAR, masterBadge } from './master/rules.js';
import { COMPLETE, LOCK, chGain, chState, ratingOf } from './needs.js';
import { PLAY, chalOf } from './play.js';
import { triesShort } from './tries.js';

/* the challenge whose own page is open, or '' for the list */
export let chosen = '';
export const choose = k => (chosen = k);

/* one line about the master level, once it can be played */
const masterLine = (r, k) => {
  const q = masterQ(r, k),
    s = chState(r, q);
  if (s === 'locked') return '';
  const now = s === 'done' || s === 'paid' ? triesShort(r, k + '2') : `${q.cost} points`;
  return `<small class="mDone">${MASTER_STAR}Master level: ${now}${s === 'done' ? ` ${COMPLETE}` : ''}</small>`;
};
const row = (r, k) => {
  const { T, name, wins } = CHALLENGE[k],
    c = chalOf(k),
    did = c.did(r),
    open = c.open(r),
    price = PLAY[k].paid(r) ? triesShort(r, k) : `${T.cost} points${T.cost < T.full ? ` <s>${T.full}</s>` : ''}`;
  return `<button class="chRow ${open ? '' : 'locked'}" data-k="chal" data-id="${k}"><span class="chThumb">${PLAY[k].scene()}${open ? '' : LOCK}${did ? `<span class="chWon">${c.pic(r)}${r.train[k + '2'] ? masterBadge(k, true) : ''}</span>` : ''}</span><span class="chWords"><b>${name}</b><small class="good">${secsWord(chGain(r, k))} faster over 5k</small>${did ? '' : `<small>${wins(r)[0]}</small>`}<span class="chCost">${did ? COMPLETE : ''}<b>${open ? '' : 'Locked. '}${price}</b>${offOf(r, k) ? `<b class="sale">${offOf(r, k)}% off</b>` : ''}</span>${masterLine(r, k)}</span><span class="chHard"><span class="sr">How hard it is: </span>${ratingOf(k)}</span></button>`;
};
/* the ones that can be played come first, and the easiest of those at the top */
const easyFirst = (r, keys) => {
  const at = k => (chalOf(k).open(r) ? 0 : 10) + CHALLENGE[k].rating[0];
  return [...keys].sort((a, b) => at(a) - at(b));
};
/* top: one that is on sale today, which goes above the rest */
export const chalList = (r, all, top) => {
  const keys = [
    ...(top ? [top] : []),
    ...easyFirst(
      r,
      all.filter(k => k !== top),
    ),
  ];
  const one = keys.filter(k => masterFirst(r, k)).length,
    two = keys.filter(k => r.train[k + '2']).length;
  return `<div class="shelf"><h2>Choose a challenge</h2><p class="small">The easiest are first. Tap one to see all about it. You have won <b>${one} of ${keys.length}</b> first trophies, and <b>${two} of ${keys.length}</b> master trophies.</p><div class="chList">${keys.map(k => row(r, k)).join('')}</div></div>`;
};
const back = '<button class="chBack" data-k="chalBack"><span aria-hidden="true">←</span> All challenges</button>';
export const chalDetails = (r, k) =>
  `<div id="ch-${k}" tabindex="-1">${back}${PLAY[k].shelf(r)}${MASTER_CH[k] && !hiddenYet(k) ? masterShelf(r, k) : ''}${back}</div>`;

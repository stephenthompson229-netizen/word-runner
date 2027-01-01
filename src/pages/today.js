/* THE CHALLENGE OF THE DAY
   One challenge is suggested on the Run page, and again after the daily streak. If the runner can start three or more now, it is one of those, a different one each day. With one or two, every other day is one they are close to. When everything is done, it is their own records to beat. */
import { $, esc, plural } from '../core/tools.js';
import { me } from '../core/save.js';
import { LAUNCHES, hiddenYet } from '../core/opening.js';
import { owedOf, today } from '../core/saves.js';
import { triesLeft } from '../core/tries.js';
import { RULES, dateNow, roundSize, tidyPlan } from '../online/rules.js';
import { listed } from '../online/backup.js';
import { go, session, view } from './moving.js';
import { openMaster, promoMaster } from '../challenges/master/page.js';
import { chChips } from '../challenges/needs.js';
import { CHALLENGES, PLAY } from '../challenges/play.js';
import { triesLine } from '../challenges/tries.js';

/* sale days (SALES in settings.js). Every price in the game reads T.cost, so the discount is taken off here once. A price that is on the screen before the start stays the same past midnight. */
export const saleDay = () => {
    if (RULES.days) return RULES.days[dateNow()] || RULES.every;
    const { name, all, star, ...off } = SALES[dateNow()] || {};
    return tidyPlan({ name, all, star, off });
  },
  oneDay = () => !RULES.days || !!RULES.days[dateNow()];
/* the challenges that players can see today */
export const promoKeys = () => inOrder('shop').filter(k => !hiddenYet(k));
/* some challenges cost less for their first hours, unless the owner has set a price for the day */
const introOff = k => {
  const T = CHALLENGE[k].T,
    q = T.intro ? Date.now() - Date.parse(T.from) : -1;
  return q >= 0 && q < T.intro.hours * 36e5 ? T.intro.off : null;
};
const offNow = k => (hiddenYet(k) ? 0 : (saleDay().off[k] ?? introOff(k) ?? saleDay().all));
/* the challenge to push: the one the owner chose, or else the one with a bigger discount than the rest */
export const saleNow = () => {
  const d = saleDay(),
    keys = promoKeys();
  return (
    (keys.includes(d.star) && d.star) ||
    keys.filter(k => offNow(k) > d.all).sort((a, b) => offNow(b) - offNow(a))[0] ||
    ''
  );
};
for (const [k, { T }] of Object.entries(CHALLENGE)) {
  const full = T.cost,
    now = () => Math.ceil((full * (100 - offNow(k))) / 100);
  T.full = full;
  Object.defineProperty(T, 'cost', {
    get: () => (view === 'track' && session && session.kind === k ? (session.price ??= now()) : now()),
  });
}
export const paidFor = (r, k) => (k === 'beach' ? !!r.beach : !!(r.train[k] || r[owedOf(k)])),
  offOf = (r, k) => {
    const T = CHALLENGE[k].T;
    return paidFor(r, k) ? 0 : Math.round((1 - T.cost / T.full) * 100);
  },
  saleTag = (r, k) => (offOf(r, k) ? `<b class="sale">${offOf(r, k)}% off${oneDay() ? ' today' : ''}</b>` : '');
export const saleBar = (r, k) => {
  const T = CHALLENGE[k].T,
    tag = saleTag(r, k);
  return tag && `<p class="saleBar">${tag}<span>Only <b>${T.cost} points</b> instead of <s>${T.full}</s></span></p>`;
};
/* the sale in one sentence, when it has a name */
export const saleNews = () => {
  const d = saleDay(),
    by = {};
  if (!d.name) return '';
  for (const k of promoKeys()) if (offNow(k) !== d.all && offNow(k)) (by[offNow(k)] ||= []).push(k);
  const some = Object.keys(d.off)
      .filter(k => promoKeys().includes(k))
      .some(k => offNow(k) < d.all),
    parts = [
      ...(d.all ? [`${d.all}% off ${some ? 'most challenges' : 'every challenge'}`] : []),
      ...Object.entries(by)
        .sort((a, b) => b[0] - a[0])
        .map(
          ([n, l]) =>
            `${n}% off ${CHALLENGE[l[0]].the === false ? '' : 'the '}${listed(l.map(k => CHALLENGE[k].name))}`,
        ),
    ];
  return parts.length
    ? `<p class="saleNews"><b>${esc(d.name)}${oneDay() ? ', today only' : ''}!</b> ${parts.length > 1 ? `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}` : parts[0]}.</p>`
    : '';
};
/* how near a locked challenge is, from 0 to 1 */

const promoAll = r =>
  CHALLENGES.map(c => {
    const k = c.id,
      T = CHALLENGE[k].T,
      open = c.open(r),
      paid = !!(k === 'beach' ? r.beach : r[owedOf(k)]),
      did = c.did(r);
    return { c, k, T, state: did ? 'done' : !open ? 'locked' : paid ? 'paid' : r.pts >= T.cost ? 'ready' : 'short' };
  });
export const promoOf = r => {
  const day = today(),
    deal = saleNow(),
    turn = l => l[((day % l.length) + l.length) % l.length],
    all = [...promoAll(r), ...promoMaster(r)],
    pick = f => all.filter(x => f.includes(x.state));
  if (deal) return all.find(x => x.k === deal && !x.master);
  const now = pick(['paid', 'ready']),
    soon = [
      ...pick(['short']),
      ...pick(['locked'])
        .sort((a, b) => (b.near ?? PLAY[b.k].near(r)) - (a.near ?? PLAY[a.k].near(r)))
        .slice(0, 2),
    ];
  if (now.length > 2) return turn(now);
  if (now.length) return soon.length && day % 2 ? soon[(day >> 1) % soon.length] : now[(day >> 1) % now.length];
  return turn(soon.length ? soon : pick(['done']));
};
/* a challenge that cannot be started yet sends the runner to the questions, to earn the points for it */
export const toQuiz = r =>
    r.ready ? 'Run my parkrun, then answer more' : r.cur ? 'Carry on answering' : `Answer ${roundSize()} questions`,
  goQuiz = () => {
    const r = me();
    if (r && r.ready) return go('plan');
    go('home');
    if (r) $('start').click();
  };
export const promoWords = (r, x) => {
  const { k, T, state } = x,
    key = k + (x.master ? '2' : ''),
    half =
      !x.master && offOf(r, k)
        ? `${oneDay() ? 'Today only: ' : 'Special price: '}${T.cost} points instead of ${T.full}. `
        : '';
  /* somebody who has used every try needs the points for more */
  if ((state === 'done' || state === 'paid') && !triesLeft(r, key))
    return r.pts < TRIES.cost
      ? [`${triesLine(r, key)}. Every question you get right earns points!`, toQuiz(r), true]
      : [`${triesLine(r, key)}.`, `Try it for ${TRIES.cost} points`, false];
  return state === 'done'
    ? [`You have already done this one. Can you beat your best? ${x.c.score(r)}.`, 'Beat my best', false]
    : state === 'paid'
      ? [`You have already paid. ${triesLine(r, key)}.`, 'Try it now', false]
      : state === 'ready'
        ? [half ? `${half}You have enough points.` : `You have enough points: it costs ${T.cost}.`, 'Try it now', false]
        : state === 'short'
          ? [
              `${half}You need ${plural(T.cost - r.pts, 'more point')} to enter. Every question you get right earns points!`,
              toQuiz(r),
              true,
            ]
          : [
              `${half}To unlock it: ${x.c.need(r).replace(/^./, q => q.toLowerCase())}. Answer questions to earn the points you need!`,
              toQuiz(r),
              true,
            ];
};
export const promoGo = x => {
  if (promoWords(me(), x)[2]) goQuiz();
  else if (x.master) openMaster(x.k);
  else PLAY[x.k].start(false);
  scrollTo(0, 0);
};
/* a challenge that has just opened has its own card above the challenge of the day, for its first few days and until it is won */
const newOff = {};

$('newCards').innerHTML = LAUNCHES.map(k => `<div class="card promo" id="new-${k}" hidden></div>`).join('');
export const newCard = r => {
  for (const k of LAUNCHES) {
    const { T, invite } = CHALLENGE[k],
      el = $('new-' + k),
      days = (Date.parse(dateNow()) - Date.parse(T.from.slice(0, 10))) / 864e5;
    if (hiddenYet(k) || newOff[k] || days >= T.fresh || r.train[k]) {
      el.hidden = true;
      continue;
    }
    const x = promoAll(r).find(q => q.k === k),
      [words, label] = promoWords(r, x);
    el.hidden = false;
    el.innerHTML = `<div class="promoPic">${PLAY[k].scene()}<span>${days ? 'New' : 'New today'}</span>${saleTag(r, k)}</div><div class="promoIn"><h2>${x.c.name}</h2><p><b>${invite}</b></p>${chChips(r, k)}<p>${words}</p><div class="row"><button class="go">${label}</button><button>Not now</button></div></div>`;
    const [a, b] = el.querySelectorAll('button');
    a.onclick = () => promoGo(x);
    b.onclick = () => {
      newOff[k] = true;
      el.hidden = true;
      $('start').focus();
    };
  }
};

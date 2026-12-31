/* COMING SOON
   Challenges that have not opened yet, with a clock counting down to each one. The card goes by itself when the last one has opened. */
import { $ } from '../core/tools.js';
import { LAUNCHES, hiddenYet, isDue, opensAt } from '../core/opening.js';
import { today } from '../core/saves.js';
import { flush } from '../online/saving.js';
import { RULES } from '../online/rules.js';
import { go, view } from './moving.js';
import { choose } from '../challenges/list.js';
import { promoGo, promoOf, promoWords, saleNews, saleTag } from './today.js';
import { shopTabs } from './shop.js';
import { chChips } from '../challenges/needs.js';
import { PLAY } from '../challenges/play.js';
import { MASTER_CH } from '../core/master.js';

const SOON = [...LAUNCHES].sort((a, b) => opensAt(CHALLENGE[a].T) - opensAt(CHALLENGE[b].T));
export const opensWhen = T => {
  const d = new Date(opensAt(T)),
    n = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 - today()),
    h = d.getHours(),
    m = d.getMinutes();
  if (!h && !m)
    return n === 1
      ? 'Tonight at midnight'
      : `Midnight, ${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}`;
  return `${n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} at ${h === 12 && !m ? 'midday' : `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''}${h < 12 ? 'am' : 'pm'}`}`;
};
/* the discount on the day it opens */
const opensOff = (k, T) => {
  const d = new Date(opensAt(T)),
    day = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10),
    p = RULES.days && RULES.days[day];
  return p && p.off[k] !== undefined ? p.off[k] : T.intro ? T.intro.off : p ? p.all : 0;
};
const soonList = () => SOON.filter(k => !isDue(CHALLENGE[k].T)),
  soonLeft = T => {
    const s = Math.max(0, Math.ceil((opensAt(T) - Date.now()) / 1000));
    return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60];
  };
export const soonCard = () => {
  const el = $('soon'),
    list = soonList();
  el.hidden = !list.length;
  if (!list.length) return (el.innerHTML = '');
  const key = list.join() + today() + list.map(k => opensOff(k, CHALLENGE[k].T)).join();
  if (el.dataset.key !== key || !el.innerHTML) {
    el.dataset.key = key;
    el.innerHTML = `<h2>Coming soon!</h2><p>${list.length > 1 ? `${list.length > 2 ? 'Three' : 'Two'} brand new challenges are nearly here.` : 'A brand new challenge is nearly here.'} Earn your points now, and be ready at the start line.</p>${list
      .map(k => {
        const { T, name, launch } = CHALLENGE[k],
          off = opensOff(k, T);
        return `<div class="soonOne"><div class="promoPic">${PLAY[k].scene()}<span>${opensWhen(T)}</span>${off ? `<b class="sale">${off}% off at launch</b>` : ''}</div><div class="soonIn"><h3>${name}</h3><p>${launch.soon}</p><div class="soonClock" role="timer" aria-live="off" data-soon="${k}">${['hours', 'mins', 'secs'].map(u => `<span><b>00</b>${u}</span>`).join('')}</div></div></div>`;
      })
      .join('')}`;
  }
  soonTick();
};
const soonTick = () => {
  for (const q of $('soon').querySelectorAll('[data-soon]')) {
    const t = soonLeft(CHALLENGE[q.dataset.soon].T);
    q.querySelectorAll('b').forEach((b, i) => {
      const s = String(t[i]).padStart(2, '0');
      if (b.textContent !== s) b.textContent = s;
    });
  }
};
export const soonAgain = () => {
  if (view !== 'home' || document.hidden || $('soon').hidden) return;
  if (soonList().length !== $('soon').querySelectorAll('[data-soon]').length) {
    soonCard();
    newDay();
  } else soonTick();
};
/* from the Run page straight to the list of challenges */
const allChallenges = () => {
  choose('');
  shopTabs.open = 'goals';
  go('shop');
  $('shopCard').scrollIntoView();
};
$('homeGoals').onclick = allChallenges;
/* the page is opened again when the day comes, if somebody has left it open */
export const newDay = () => {
  if (
    LAUNCHES.some(k => hiddenYet(k) && isDue(CHALLENGE[k].T)) &&
    view === 'home' &&
    $('finale').hidden &&
    !document.hidden &&
    !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))
  )
    flush().then(() => location.reload());
};

let promoOff = -1;
export const promoCard = r => {
  const el = $('promo');
  if (promoOff === today() || !RULES.ask.promo) return (el.hidden = true);
  const x = promoOf(r),
    [words, label] = promoWords(r, x);
  if (LAUNCHES.includes(x.k)) $('new-' + x.k).hidden = true;
  el.hidden = false;
  el.innerHTML = `<div class="promoPic">${PLAY[x.k].scene()}<span>Challenge of the day</span>${x.master ? '' : saleTag(r, x.k)}</div>${saleNews()}<div class="promoIn"><h2>${x.c.name}</h2><p><b>${x.master ? `${MASTER_CH[x.k].goal}.` : CHALLENGE[x.k].invite}</b></p>${x.state === 'done' ? '' : chChips(r, x.master ? x.k + '2' : x.k)}<p>${words}</p><div class="row"><button class="go" id="promoGo">${label}</button><button id="promoAll">See all challenges</button><button id="promoNo">Not today</button></div></div>`;
  $('promoGo').onclick = () => promoGo(x);
  $('promoAll').onclick = allChallenges;
  $('promoNo').onclick = () => {
    promoOff = today();
    el.hidden = true;
    $('start').focus();
  };
};

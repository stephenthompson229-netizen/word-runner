/* FANCY A CHANGE?
   After every RULES.ask.changeAfter rounds with one question set, the page after the round suggests three others. Sets the runner has never tried come first, in an order that suits the one they are on. */
import { $ } from '../core/tools.js';
import { KEYS, SETS, setOf } from '../questions/bank.js';
import { save } from '../core/save.js';
import { beep } from '../sound/sound.js';
import { RULES } from '../online/rules.js';
import { useSet } from './home.js';
import { bankNow } from './bank.js';
import { last } from '../questions/round.js';
import { listed } from '../online/backup.js';

const CHANGE_TO = {
  en: ['y6m', 'sn', 'es', 'gk'],
  y6m: ['en', 'sn', 'es', 'gk'],
  acc: ['fr', 'geo', 'es', 'sn', 'y9m'],
  y9m: ['es', 'geo', 'sn', 'acc'],
  gk: ['sn', 'geo', 'es', 'y9m'],
  sn: ['geo', 'gk', 'es', 'y6m'],
  es: ['fr', 'geo', 'sn', 'gk', 'y9m'],
  geo: ['es', 'sn', 'y9m', 'gk'],
  fr: ['acc', 'gk', 'geo', 'es'],
};
export const didIn = (r, k) => KEYS[k].reduce((n, t) => n + ((r.st[t] || [0, 0])[1] || 0), 0),
  roundsIn = (r, k) => Math.floor(didIn(r, k) / 10);
const changeTo = r => {
  const now = setOf(r),
    first = CHANGE_TO[now] || [];
  return Object.keys(SETS)
    .filter(k => k !== now)
    .map(k => [k, roundsIn(r, k), first.includes(k) ? first.indexOf(k) : 9])
    .sort((a, b) => a[1] - b[1] || a[2] - b[2])
    .map(x => x[0]);
};
export const changeCard = r => {
  const el = $('sumTry'),
    now = setOf(r),
    n = roundsIn(r, now),
    list = changeTo(r);
  el.hidden =
    !RULES.ask.change ||
    Math.floor(didIn(r, now) / 10 / RULES.ask.changeAfter) ===
      Math.floor((didIn(r, now) - (last ? last.size : 10)) / 10 / RULES.ask.changeAfter) ||
    !list.length;
  if (el.hidden) return;
  const rest = list.slice(3).map(k => SETS[k].name);
  el.innerHTML = `<h2>Fancy a change?</h2><p>Great work! You have done <b>${n} rounds of ${SETS[now].name}</b>. Why not try something different next?</p><ul class="tryList">${list
    .slice(0, 3)
    .map(
      k =>
        `<li><b>${SETS[k].name}${roundsIn(r, k) ? '' : ' <span>New to you</span>'}</b><p>${SETS[k].about}</p><button data-try="${k}">Try ${SETS[k].name}</button></li>`,
    )
    .join(
      '',
    )}</ul>${rest.length ? `<p class="small">There ${rest.length > 1 ? 'are' : 'is'} also ${listed(rest)}. You can switch at any time on the Questions page, and your place in ${SETS[now].name} is always kept.</p>` : ''}<p id="tryMsg" role="status" style="font-weight:700"></p>`;
  el.querySelectorAll('[data-try]').forEach(
    b =>
      (b.onclick = () => {
        const k = b.dataset.try;
        bankNow(r);
        if (k !== setOf(r)) {
          useSet(r, k);
          save(r);
          beep([523, 784]);
        }
        el.querySelectorAll('[data-try]').forEach(x => {
          const on = x === b;
          x.setAttribute('aria-pressed', on);
          x.textContent = on ? 'Chosen' : `Try ${SETS[x.dataset.try].name}`;
        });
        $('tryMsg').textContent = `Great choice! Your next round will be ${SETS[k].name}.`;
      }),
  );
};

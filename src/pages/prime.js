/* THE PRIME QUESTION
   One question on the Run page, for one day only. Every wrong answer gives a hint, and the runner can try again. The right one wins a badge and points, once. r.prime is 1 when it is won. */
import { $, esc } from '../core/tools.js';
import { me, save } from '../core/save.js';
import { look } from '../core/looks.js';
import { beep, music } from '../sound/sound.js';
import { drawPrimeShow, primeBadge } from '../shows/prime.js';
import { openStage, setBackTo, startShow } from './stage.js';
import { view } from './moving.js';

const primeOn = () => Date.now() >= Date.parse(PRIME.from) && Date.now() < Date.parse(PRIME.till);
/* its place among the medals. Nobody can win it after the day, so then only the people who have it see one. asked: these are the runner's own medals. */
export const primeMedal = (r, asked) =>
  r.prime || (asked && primeOn())
    ? `<div>${primeBadge(!!r.prime)}<b>${PRIME.short}</b><small>${r.prime ? 'Won' : 'Today only'}</small></div>`
    : '';
/* the answers that this runner has got wrong, and the last one. It is not kept: another day there is no question. */
let tries = { id: '', wrong: [] };
const primeShow = r => {
  openStage(PRIME.name, `${PRIME.name} You won the badge and ${PRIME.pts} bonus points.`, 'Take a bow');
  setBackTo($('start'));
  music(3);
  startShow(t => drawPrimeShow($('finCv'), t, r.name, look(r)));
};
export const primeCard = r => {
  const el = $('prime');
  el.hidden = !primeOn();
  if (el.hidden) return;
  if (tries.id !== r.id) tries = { id: r.id, wrong: [] };
  const { wrong } = tries,
    hint = wrong.length && PRIME.answers[wrong[wrong.length - 1]][1];
  el.innerHTML = r.prime
    ? `<div class="primeHead">${primeBadge(true)}<div><h2>${PRIME.name}</h2><p>You won this badge and ${PRIME.pts} bonus points.</p></div></div><p>${PRIME.why}</p>`
    : `<div class="primeHead">${primeBadge(false)}<div><p class="small"><b>Today only: win ${PRIME.pts} points and a badge</b></p><h2>${PRIME.ask}</h2></div></div><div class="primePick">${PRIME.answers
        .map(
          ([words], i) =>
            `<button data-i="${i}" ${wrong.includes(i) ? 'disabled class="no"' : ''}>${words}${wrong.includes(i) ? ' <b>(not this one)</b>' : ''}</button>`,
        )
        .join(
          '',
        )}</div><p role="status" tabindex="-1" class="primeHint" ${hint ? '' : 'hidden'}>${hint ? `<b>Not quite, ${esc(r.name)}.</b> ${hint} Try again!` : ''}</p>`;
};
/* again: draws the Run page again, with the new points and the badge */
export const primeTap = again => {
  $('prime').onclick = e => {
    const b = e.target.closest('button[data-i]'),
      r = me();
    if (!b || b.disabled || !r || r.prime || view !== 'home') return;
    if (!primeOn()) return again();
    const i = +b.dataset.i;
    if (PRIME.answers[i][1]) {
      tries.wrong.push(i);
      beep([220, 180], 'sine');
      primeCard(r);
      $('prime').querySelector('.primeHint').focus({ preventScroll: true });
      return;
    }
    r.prime = 1;
    r.pts += PRIME.pts;
    r.earned += PRIME.pts;
    save(r);
    beep([660, 880, 1320]);
    again();
    primeShow(r);
  };
};

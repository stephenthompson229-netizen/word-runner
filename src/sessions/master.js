/* MASTER LEVEL. The rules, prizes and pictures are in master.js. */
import { $ } from '../core/tools.js';
import { me } from '../core/save.js';
import { session } from '../pages/moving.js';
import { track } from './session.js';
import { asMaster, masterBrief } from '../challenges/master/page.js';
import { MASTER_NOTES, MASTER_RULES, MASTER_STAR, setLevel } from '../challenges/master/rules.js';
import { MASTER_CH } from '../core/master.js';

export const masterNote = (k, head) =>
  `<div class="masterNote"><h2>${MASTER_STAR}${head}</h2><ul>${MASTER_NOTES[k]()
    .map(x => `<li>${x}</li>`)
    .join('')}</ul></div>`;
/* the page for every session and challenge */
export const trackPage = () => {
  const g = session;
  if (g && asMaster) g.master = true;
  const on = g && g.master && MASTER_RULES[g.kind] ? g.kind : '';
  setLevel(on);
  track();
  if (!g || session !== g) return setLevel('');
  const el = $('track');
  el.classList.toggle('master', !!on);
  if (!on) return;
  const T = MASTER_RULES[on][0]();
  if (T.zone && T.zone.length) {
    el.style.setProperty('--lo', T.zone[0] + '%');
    el.style.setProperty('--hi', T.zone[1] + '%');
  }
  if (MASTER_CH[on]) return masterBrief(g, me());
  $('trH').textContent =
    'Master level: ' + $('trH').textContent.replace(/^(Track|Threshold|Long|Lactate)/, x => x.toLowerCase());
  $('trCard').insertAdjacentHTML('afterbegin', masterNote(on, 'Master session'));
};

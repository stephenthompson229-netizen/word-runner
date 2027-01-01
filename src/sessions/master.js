/* MASTER LEVEL. The rules, prizes and pictures are in master.js. */
import { $ } from '../core/tools.js';
import { me } from '../core/save.js';
import { session } from '../pages/moving.js';
import { track } from './session.js';
import { asMaster, masterBrief } from '../challenges/master/page.js';
import { MASTER_NOTES, MASTER_RULES, MASTER_STAR, setLevel } from '../challenges/master/rules.js';
import { levelNote, settingsOf, useLevel } from './levels.js';

export const masterNote = (k, head) =>
  `<div class="masterNote"><h2>${MASTER_STAR}${head}</h2><ul>${MASTER_NOTES[k]()
    .map(x => `<li>${x}</li>`)
    .join('')}</ul></div>`;
/* the page for every session and challenge */
export const trackPage = () => {
  const g = session;
  if (g && asMaster) g.master = true;
  const on = g && g.master ? g.kind : '';
  if (g && g.level) useLevel(g.kind, g.level, g.notch);
  else setLevel(on);
  track();
  if (!g || session !== g) return setLevel('');
  const el = $('track');
  const T = g.level ? settingsOf(g.kind) : on && MASTER_RULES[on][0]();
  const zoned = !!T && Array.isArray(T.zone);
  el.classList.toggle('zoned', zoned);
  if (zoned) {
    el.style.setProperty('--lo', T.zone[0] + '%');
    el.style.setProperty('--hi', T.zone[1] + '%');
  }
  if (on) masterBrief(g, me());
  else if (g.level) $('trCard').insertAdjacentHTML('afterbegin', levelNote(g, me()));
};

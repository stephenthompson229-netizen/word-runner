/* WHICH CHALLENGES HAVE OPENED */
import { TROPHIES } from './saves.js';

/* when a challenge opens: a date alone means midnight on this phone */
export const opensAt = T =>
  T.from.length > 10
    ? Date.parse(T.from)
    : new Date(...T.from.split('-').map((x, i) => (i === 1 ? x - 1 : +x))).getTime();
export const isDue = T => Date.now() >= opensAt(T);
/* the challenges that had opened when the page did, and nothing changes until it is opened again */
export const IS_OPEN = Object.fromEntries(Object.entries(CHALLENGE).map(([k, C]) => [k, !C.launch || isDue(C.T)])),
  hiddenYet = k => IS_OPEN[k] === false;
export const trophyOf = a => TROPHIES.find(k => CHALLENGE[k].prize === a);

export const LAUNCHES = inOrder('shop').filter(k => CHALLENGE[k].launch);

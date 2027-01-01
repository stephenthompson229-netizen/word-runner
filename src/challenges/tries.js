/* PAYING FOR TRIES, AND SAYING HOW MANY ARE LEFT. The counting is in src/core/tries.js.
   key: the challenge, such as camp, or camp2 for its master level. */
import { plural } from '../core/tools.js';
import { S, save } from '../core/save.js';
import { keepOld } from '../core/fitness.js';
import { giveTries, triesLeft, tryPrice, useTry } from '../core/tries.js';
import { calm } from '../drawing/art.js';
import { goQuiz, toQuiz } from '../pages/today.js';

const triesWord = n => `${n} ${n === 1 ? 'try' : 'tries'}`;
export const forTries = cost => `${cost} points for ${triesWord(TRIES.n)}`;
/* short, for a list */
export const triesShort = (r, key) =>
  triesLeft(r, key) ? `${triesWord(triesLeft(r, key))} left` : `${TRIES.cost} points for ${TRIES.n} more tries`;
/* in full, for somebody who has already paid to enter */
export const triesLine = (r, key) => {
  const n = triesLeft(r, key),
    need = TRIES.cost - r.pts;
  return n
    ? `You have ${triesWord(n)} left`
    : need > 0
      ? `You have no tries left. You need ${plural(need, 'more point')} to buy ${TRIES.n} more`
      : `You have no tries left. ${TRIES.n} more cost ${TRIES.cost} points`;
};
/* takes what the next try costs, and counts it. enter: marks the challenge as paid for. False if there are not enough points. With reduced motion nothing is played, so nothing is counted. */
export const payTry = (r, key, paid, cost, enter) => {
  const price = tryPrice(r, key, paid, cost);
  if (r.pts < price) return false;
  if (price) {
    keepOld(r);
    r.pts -= price;
    if (!triesLeft(r, key)) giveTries(r, key);
  }
  if (!paid) enter(r);
  if (!calm) useTry(r, key);
  save(r);
  return true;
};
/* the button for another go at the end, as [its words, what it does]. Somebody without the points for it goes to the questions, to earn them. */
export const keyOf = g => g.kind + (g.master ? '2' : '');
export const againButton = (g, words, again) => {
  const r = S.runners[g.id];
  if (g.practice || triesLeft(r, keyOf(g))) return [words, again];
  return r.pts < TRIES.cost ? [toQuiz(r), goQuiz] : [`${words} for ${TRIES.cost} points`, again];
};

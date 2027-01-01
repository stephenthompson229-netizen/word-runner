/* WHAT EACH LEVEL OF TRAINING CHANGES
   Each level adds one thing to the levels before it, so a runner only ever has one new thing to learn. says: what is new, for the page before the start. rules: the settings that change, which are explained beside TRACK, LONG and THRESH in settings.js. The first level is those settings as they are.
   Two settings are only used here. more: more changes of pace in each rep. red: some lights are red, [fewest lights from one to the next, how many more there may be].
   Which level a runner is at, and how strict it is for them, is worked out in src/core/level.js. How hard each one is for different players is checked in tests/hardness.spec.js. */
import { isNewLevel, levelOfTraining, notchOf, TOP_LEVEL } from '../core/level.js';
import { topOf } from '../core/fitness.js';
import { calm } from '../drawing/art.js';
import { MASTER_STAR, useRules } from '../challenges/master/rules.js';

const STEPS = {
  /* the fifth is how every track session was before there were levels. Real players found that hard at first. */
  vo2: [
    {
      says: 'Now and then the group eases off. Slow your feet with them, and save your legs for the surges.',
      rules: { does: ['surge', 'float'] },
    },
    {
      says: 'In the last rep the group kicks for the line. Go with them!',
      rules: { does: ['surge', 'float', 'kick'] },
    },
    {
      says: 'Breathing. Between the reps, tap each time the ring fills the circle, and you start the next rep fresher.',
      rules: { breath: { on: true }, zone: 0.1, soft: 0.3 },
    },
    {
      says: 'The surges are faster, the easy parts are slower, and the green zone is narrower.',
      rules: {
        pace: { float: [0.93, 0.87, -0.3], surge: [1.07, 1.13, 0.13], kick: [1.11, 1.2, 0.12] },
        zone: 0.085,
        soft: 0.28,
        grace: 1.1,
        even: 0.2,
        breath: { on: true, near: 0.28 },
      },
    },
    { says: 'The group changes pace much more often.', rules: { more: true } },
    {
      says: 'The changes of pace are bigger, the green zone is at its narrowest, and each breath needs better timing.',
      rules: {
        zone: 0.07,
        grace: 1,
        even: 0.17,
        flow: 14,
        pace: { float: [0.91, 0.84, -0.3], surge: [1.08, 1.15, 0.14], kick: [1.12, 1.22, 0.13] },
        breath: { on: true, near: 0.23 },
      },
    },
  ],
  long: [
    {
      says: '<b>Some lights are red.</b> The lamp turns red early to warn you. Let that one go by without pressing.',
      rules: { red: [5, 4] },
    },
    { says: 'Press closer to the light. There is less time each side of it.', rules: { late: 0.55, full: 0.35 } },
    { says: 'The drink signs go away sooner.', rules: { stay: 3 } },
    { says: 'There is less time to press for each light.', rules: { early: 0.28, late: 0.48, full: 0.3 } },
    { says: 'There are more red lights, and more drinks.', rules: { red: [4, 3], every: 10 } },
    {
      says: 'There are even more red lights and drinks, and less time for both.',
      rules: { early: 0.25, late: 0.45, full: 0.28, red: [3, 3], every: 8, stay: 2.6, sip: 0.2, lose: 0.3 },
    },
  ],
  lt: [
    { says: 'The green zone is narrower.', rules: { zone: [42, 58], soft: 9 } },
    { says: 'Your legs tire faster, so the marker sinks more quickly.', rules: { tire: 3 } },
    {
      says: 'There are more hills.',
      rules: {
        hills: [
          [
            [3.5, 7, 23],
            [10, 14, -22],
          ],
          [
            [3, 6, -22],
            [7.8, 10.6, 25],
            [12, 14.6, -21],
          ],
          [
            [3, 6.5, 26],
            [9, 13, -24],
          ],
        ],
      },
    },
    { says: 'The green zone is narrower again.', rules: { zone: [43.5, 56.5], soft: 8 } },
    {
      says: 'The hills come one after another.',
      rules: {
        hills: [
          [
            [2.6, 5.6, 22],
            [7, 9.8, -22],
            [11.2, 15, 26],
          ],
          [
            [2.6, 5.6, -24],
            [7, 10, 27],
            [11.4, 14.4, -22],
          ],
          [
            [2.6, 5.6, 26],
            [7, 10, -25],
            [11.4, 14.4, 27],
          ],
        ],
      },
    },
    {
      says: 'Your legs tire faster, the green zone is at its narrowest, and the last rep has four hills.',
      rules: {
        zone: [44.5, 55.5],
        soft: 7,
        tire: 3.4,
        hills: [
          [
            [2.6, 5.6, 22],
            [7, 9.8, -22],
            [11.2, 15, 26],
          ],
          [
            [2.6, 5.6, -24],
            [7, 10, 27],
            [11.4, 14.4, -22],
          ],
          [
            [2.4, 5, 26],
            [6.2, 8.6, -26],
            [9.8, 12, 27],
            [13, 15, -24],
          ],
        ],
      },
    },
  ],
};
/* the settings that a notch makes stricter or gentler. by: under 1 is stricter. */
const round = n => Math.round(n * 1000) / 1000;
const TIGHTER = {
  vo2: (T, by) => ({
    zone: round(T.zone * by),
    soft: round(T.soft * by),
    even: round(T.even * by),
    breath: { ...T.breath, near: round(T.breath.near * by) },
  }),
  long: (T, by) => ({ early: round(T.early * by), late: round(T.late * by), full: round(T.full * by) }),
  lt: ({ zone: [lo, hi] }, by) => {
    const mid = (lo + hi) / 2;
    const half = ((hi - lo) / 2) * by;
    return { zone: [round(mid - half), round(mid + half)] };
  },
};
export const settingsOf = k => ({ vo2: TRACK, long: LONG, lt: THRESH })[k];
/* puts the settings of this level in place. They are taken out again when the page closes: see setLevel. */
export const useLevel = (k, level, notch = 0) => {
  const T = settingsOf(k);
  useRules(null, {});
  const rules = Object.assign({}, ...STEPS[k].slice(0, level - 1).map(x => x.rules));
  for (const key of ['pace', 'breath']) if (rules[key]) rules[key] = { ...T[key], ...rules[key] };
  useRules(
    T,
    { ...rules, ...TIGHTER[k]({ ...T, ...rules }, 1 - TRAIN_LEVELS.notch[k] * notch) },
    level === TOP_LEVEL ? k : '',
  );
};
/* what is new at a level. The first one has nothing new. */
const newAt = (k, level) => (level > 1 ? STEPS[k][level - 2].says : '');
const nameOf = level =>
  `Level ${level} of ${TOP_LEVEL}${level === TOP_LEVEL ? ', master' : level === TOP_LEVEL - 1 ? ', elite' : ''}`;
/* for the shop. Somebody who has asked for less movement does not play the sessions, so a level means nothing to them. */
export const levelLine = (r, k) => {
  if (calm) return '';
  const l = levelOfTraining(r, k);
  return `<small class="good"><b>${nameOf(l)}</b></small>${isNewLevel(r, k) ? `<small><b>New:</b> ${newAt(k, l)}</small>` : ''}`;
};
/* for the page before the start */
export const levelNote = (g, r) => {
  if (calm) return '';
  const { kind: k, level: l, notch } = g;
  const fresh = isNewLevel(r, k);
  const what = fresh
    ? `<p><b>New today:</b> ${newAt(k, l)}</p>`
    : l === TOP_LEVEL
      ? `<p>This is the hardest level. ${newAt(k, l)}</p>`
      : '';
  const fit = !notch
    ? ''
    : notch > 0
      ? `<p class="small">Your scores are so good that ${SPOT[k]} a little ${SMALLER[k]} for you.</p>`
      : `<p class="small">We have given you ${ROOM[k]} until you find your rhythm.</p>`;
  return `<div class="levelNote${fresh ? ' new' : ''}"><h2>${l === TOP_LEVEL ? MASTER_STAR : ''}${nameOf(l)}</h2>${what}${fit}</div>`;
};
const SPOT = { vo2: 'the green zone is', long: 'the time to press is', lt: 'the green zone is' };
const SMALLER = { vo2: 'narrower', long: 'shorter', lt: 'narrower' };
const ROOM = { vo2: 'a wider green zone', long: 'more time to press', lt: 'a wider green zone' };
/* what this session has changed, for the page at the end */
export const nextLevel = (g, r) => {
  const { kind: k } = g;
  if (calm || g.practice || !g.level || r.train[k] >= topOf(r.train)) return '';
  const l = levelOfTraining(r, k);
  const by = notchOf(r, k) - g.notch;
  return `${l > g.level ? `<p class="levelUp"><b>Next time: level ${l} of ${TOP_LEVEL}.</b> ${newAt(k, l)}</p>` : ''}${
    by > 0
      ? `<p class="small">That is ${TRAIN_LEVELS.row} scores of ${TRAIN_LEVELS.good}% or more in a row! Next time will be a little stricter.</p>`
      : by < 0
        ? '<p class="small">Next time will be a little easier, to help you find your rhythm.</p>'
        : ''
  }`;
};

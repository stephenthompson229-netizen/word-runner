/* THE LEVEL OF EACH KIND OF TRAINING
   Training gets harder in TRAIN_LEVELS.at.length steps. What each level changes is in src/sessions/levels.js.
   Nothing new is saved for this, apart from one number on each line of the training log: [kind, rounds, score, level]. Lines from before there were levels do not have it.
   k: vo2, lt or long. r: a runner. */
export const TOP_LEVEL = TRAIN_LEVELS.at.length;
const played = (r, k) => (r.log || []).filter(x => x[0] === k && x[3] >= 1);
/* The blocks say which level is next. Somebody who did a lot of blocks before there were levels meets one new level each session until they catch up. Master blocks were always at the top level. */
export const levelOfTraining = (r, k) => {
  const n = r.train[k];
  const most = Math.max(n > ELITE.max ? TOP_LEVEL : 1, ...played(r, k).map(x => x[3]));
  return Math.min(TRAIN_LEVELS.at.filter(x => n >= x).length, most + 1, TOP_LEVEL);
};
/* whether this runner has never finished a session at their level. The first level has nothing new in it. */
export const isNewLevel = (r, k) => {
  const l = levelOfTraining(r, k);
  return l > 1 && !(r.train[k] > ELITE.max) && !played(r, k).some(x => x[3] >= l);
};
/* How exact the runner has to be: 0 is as the level was made, above 0 is stricter, and below 0 is gentler. TRAIN_LEVELS.row good scores one after the other make it stricter, and as many poor ones make it gentler. */
export const notchOf = (r, k) => {
  let notch = 0;
  let good = 0;
  let poor = 0;
  for (const [, , score] of played(r, k)) {
    if (!Number.isFinite(score)) continue;
    good = score >= TRAIN_LEVELS.good ? good + 1 : 0;
    poor = score < TRAIN_LEVELS.poor ? poor + 1 : 0;
    const way = good === TRAIN_LEVELS.row ? 1 : poor === TRAIN_LEVELS.row ? -1 : 0;
    if (way) good = poor = 0;
    notch = Math.max(-TRAIN_LEVELS.most, Math.min(TRAIN_LEVELS.most, notch + way));
  }
  return notch;
};
/* sessions at the top level ask for a better score: see MASTER in settings.js */
export const isMaster = (r, k) => levelOfTraining(r, k) === TOP_LEVEL;

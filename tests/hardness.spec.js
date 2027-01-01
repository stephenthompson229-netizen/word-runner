/* HOW HARD IS IT? Simulated players try every challenge, on both levels, and the share they win is checked against what we want.
   aim: we chose this on purpose. now: only where it stands today, so that a change somewhere else cannot move it without anybody noticing.
   If you change a challenge on purpose, change its line here too. The numbers are the lowest and highest share of wins, out of 100, for a GOOD player.
   The beach run is played by one player with very steady hands, because the others fall over far sooner than real people do. A win there is 50 metres, or 75 at master level. */
const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const { test } = require('./test.js');
const WANT = {
  steam: { normal: ['aim', 40, 60], master: ['now', 10, 40] },
  /* the owner asked for this one to be a little easier than the others */
  swim: { normal: ['aim', 55, 75], master: ['now', 10, 35] },
  tube: { normal: ['aim', 40, 60], master: ['now', 5, 30] },
  horse: { normal: ['aim', 40, 60], master: ['now', 5, 30] },
  oly: { normal: ['now', 35, 75], master: ['now', 3, 30] },
  cross: { normal: ['now', 85, 100], master: ['now', 20, 55] },
  two: { normal: ['now', 85, 100], master: ['now', 35, 75] },
  mile: { normal: ['now', 85, 100], master: ['now', 85, 100] },
  camp: { normal: ['now', 85, 100], master: ['now', 85, 100] },
  ultra: { normal: ['now', 85, 100], master: ['now', 85, 100] },
  beach: { normal: ['now', 50, 85], master: ['now', 45, 80] },
};
const NAMES = {
  steam: 'Beat the Steam Train',
  swim: 'New Year’s Swim',
  tube: 'Race the Tube',
  horse: 'Man v Horse',
  oly: 'Olympic final',
  cross: 'Cross country',
  two: 'Two-hour marathon',
  mile: 'Oregon 1500m',
  camp: 'Kenya camp',
  ultra: 'Ultra marathon',
  beach: 'Beach run, steady hands',
};
const WHO = ['beginner', 'average', 'good', 'expert'];
const SLACK = 10; /* points that chance alone can make */
const playersOf = k => (k === 'beach' ? ['expert'] : WHO);
/* the one whose wins are checked against the line above */
const judged = k => (k === 'beach' ? 'expert' : 'good');

const play = async (game, k, level) => {
  const p = await game.open();
  const won = {};
  await p.evaluate(fs.readFileSync(path.join(__dirname, 'players.js'), 'utf8'));
  for (const who of playersOf(k)) {
    const goes = k === 'beach' ? 150 : who === 'good' ? 400 : 120;
    won[who] = (await p.evaluate(a => PLAYERS.many(...a), [k, level === 'master', who, goes]))[0];
  }
  return won;
};
/* what is wrong with these shares of wins. first: the shares on the first level, when this is the master level. */
const judge = (k, level, won, first) => {
  const bad = [];
  const [, lo, hi] = WANT[k][level];
  const share = won[judged(k)];
  const want = `the ${judged(k)} player wins ${share}%, and we want ${lo} to ${hi}%`;
  if (share < lo) bad.push(`${level} is too hard: ${want}`);
  if (share > hi) bad.push(`${level} is too easy: ${want}`);
  const who = playersOf(k);
  who.slice(1).forEach((w, i) => {
    if (won[w] < won[who[i]] - SLACK)
      bad.push(`${level}: the ${w} player wins less often than the ${who[i]} one, so skill is not paying off`);
  });
  if (won.expert < 10) bad.push(`${level} may be impossible: an expert wins only ${won.expert}%`);
  for (const w of first ? who : [])
    if (won[w] > first[w] + SLACK) bad.push(`${level} is easier than the first level for the ${w} player`);
  return bad;
};

for (const k of Object.keys(WANT))
  test(`${k}: ${NAMES[k]} is as hard as we want`, async ({ game }) => {
    const [normal, master] = await Promise.all([play(game, k, 'normal'), play(game, k, 'master')]);
    for (const [level, won] of Object.entries({ normal, master })) {
      const [why, lo, hi] = WANT[k][level];
      const shares = Object.entries(won).map(([who, n]) => `${who} ${n}%`);
      console.log(
        `     ${NAMES[k]}, ${level}: ${shares.join(', ')}. We want ${lo} to ${hi}% (${why === 'aim' ? 'chosen' : 'as it is today'})`,
      );
    }
    assert.deepEqual([...judge(k, 'normal', normal), ...judge(k, 'master', master, normal)], []);
  });

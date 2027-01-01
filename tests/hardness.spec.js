/* HOW HARD IS IT? Simulated players try every challenge, on both levels, and the share they win is checked against what we want.
   aim: we chose this on purpose. now: only where it stands today, so that a change somewhere else cannot move it without anybody noticing.
   At master level a good player should win about one go in four, so that it is hard but can be done with practice.
   If you change a challenge on purpose, change its line here too. The numbers are the lowest and highest share of wins, out of 100, for a GOOD player.
   The beach run is played by one player with very steady hands, because the others fall over far sooner than real people do. A win there is 50 metres, or 75 at master level. */
const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const { test } = require('./test.js');
const WANT = {
  /* the first train. Every win makes the next one faster, down to about one win in four. */
  steam: { normal: ['aim', 30, 50], master: ['aim', 10, 30] },
  /* the owner asked for this one to be a little easier than the others */
  swim: { normal: ['aim', 55, 75], master: ['aim', 10, 45] },
  /* this one is for children going back to school, so a good player should usually catch it */
  bus: { normal: ['aim', 65, 90], master: ['aim', 10, 45] },
  tube: { normal: ['aim', 40, 60], master: ['aim', 10, 45] },
  horse: { normal: ['aim', 40, 60], master: ['aim', 5, 45] },
  oly: { normal: ['now', 30, 75], master: ['aim', 8, 45] },
  cross: { normal: ['now', 85, 100], master: ['aim', 15, 50] },
  two: { normal: ['now', 85, 100], master: ['aim', 10, 45] },
  mile: { normal: ['now', 85, 100], master: ['aim', 15, 50] },
  camp: { normal: ['now', 85, 100], master: ['aim', 20, 60] },
  ultra: { normal: ['now', 85, 100], master: ['aim', 20, 60] },
  beach: { normal: ['now', 50, 85], master: ['now', 45, 80] },
};
const NAMES = {
  steam: 'Beat the Steam Train',
  swim: 'New Year’s Swim',
  bus: 'Catch the School Bus',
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
/* the rating that players see: RATINGS in challenges.js. It goes by the average share of wins of the beginner, the average and the good player. Each number is the least for that rating, from 1 (easy) to 5 (very hard). The beach run is not in this: real players found its last shells much harder than the simulated one does. */
const RATES = [90, 60, 30, 12, 0];
const ROOM = 4; /* so that a small change does not move one that is near the edge */
const rated = (k, level, won, rating) => {
  if (k === 'beach') return [];
  const n = (won.beginner + won.average + won.good) / 3;
  const ok = n >= RATES[rating - 1] - ROOM && (rating === 1 || n < RATES[rating - 2] + ROOM);
  return ok ? [] : [`${level} has a rating of ${rating}, and these players win ${Math.round(n)}% between them`];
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
    const p = await game.open();
    const [first, second] = await p.evaluate(k => CHALLENGE[k].rating, k);
    assert.ok(second >= first);
    assert.deepEqual(
      [
        ...judge(k, 'normal', normal),
        ...judge(k, 'master', master, normal),
        ...rated(k, 'normal', normal, first),
        ...rated(k, 'master', master, second),
      ],
      [],
    );
  });

test('in the School Bus, nobody can win by guessing what goes in the bag', async ({ game }) => {
  const p = await game.open();
  await p.evaluate(fs.readFileSync(path.join(__dirname, 'players.js'), 'utf8'));
  const [won] = await p.evaluate(() => PLAYERS.many('bus', false, 'guesser', 400));
  console.log(`     a quick player who never looks at the list wins ${won}%. We want 15% at the most`);
  assert.ok(won <= 15, `${won}%`);
});

/* TRAINING. Nobody loses a session, so this looks at the average score, out of 100, of the AVERAGE player at each level.
   These are where it stands today: at the first level, at the sixth (elite) and at the last (master). */
const SCORES = {
  vo2: { name: 'VO2 max', first: [90, 99], elite: [72, 86], master: [64, 78] },
  long: { name: 'Long run', first: [93, 99], elite: [88, 96], master: [87, 95] },
  lt: { name: 'Threshold', first: [93, 99], elite: [80, 90], master: [68, 80] },
};
for (const [k, want] of Object.entries(SCORES))
  test(`${want.name} training gets harder a little at a time`, async ({ game }) => {
    const p = await game.open();
    await p.evaluate(fs.readFileSync(path.join(__dirname, 'players.js'), 'utf8'));
    const { levels, notches, career } = await p.evaluate(
      ([k, WHO]) => {
        const at = (level, notch) => WHO.map(who => PLAYERS.train(k, level, notch, who, 60));
        const all = TRAIN_LEVELS.at.map((_, i) => i + 1);
        return {
          levels: all.map(l => at(l, 0)),
          notches: [1, 4, 7].map(l => [-TRAIN_LEVELS.most, 0, TRAIN_LEVELS.most].map(n => at(l, n))),
          career: WHO.map(who => PLAYERS.career(k, who)),
        };
      },
      [k, WHO],
    );
    levels.forEach((l, i) =>
      console.log(`     ${want.name}, level ${i + 1}: ${WHO.map((w, n) => `${w} ${Math.round(l[n])}%`).join(', ')}`),
    );
    career.forEach((c, n) =>
      console.log(
        `     ${want.name}, all 24 blocks: the ${WHO[n]} player needs ${c.n} sessions, and scores ${c.score}%. The lowest five in a row: ${c.low}%`,
      ),
    );
    const bad = [];
    for (const [name, i] of [
      ['first', 0],
      ['elite', 5],
      ['master', 6],
    ]) {
      const [lo, hi] = want[name];
      if (levels[i][1] < lo || levels[i][1] > hi)
        bad.push(`${name}: the average player scores ${Math.round(levels[i][1])}%, and we want ${lo} to ${hi}%`);
    }
    WHO.forEach((who, n) => {
      for (let i = 1; i < levels.length; i++) {
        const drop = levels[i - 1][n] - levels[i][n];
        if (drop < -2) bad.push(`level ${i + 1} is easier than level ${i} for the ${who} player`);
        if (drop > 16) bad.push(`level ${i + 1} is a cliff for the ${who} player: ${Math.round(drop)}% lower`);
        if (n && levels[i][n] < levels[i][n - 1] - 1)
          bad.push(`level ${i + 1}: skill does not pay off for the ${who} player`);
      }
      for (const [soft, mid, hard] of notches)
        if (!(soft[n] >= mid[n] - 0.5 && mid[n] >= hard[n] - 0.5))
          bad.push(`a notch goes the wrong way for the ${who} player`);
      if (career[n].low < 55)
        bad.push(`the ${who} player is stuck on poor scores: ${career[n].low}% over five sessions`);
    });
    if (levels[6][3] < 85) bad.push(`an expert scores only ${Math.round(levels[6][3])}% at the last level`);
    assert.deepEqual(bad, []);
  });

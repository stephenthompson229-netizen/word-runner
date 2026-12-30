/* HOW HARD IS IT? Simulated players try every challenge, on both levels, and the share they win is checked against what we want.
   aim: we chose this on purpose. now: only where it stands today, so that a change somewhere else cannot move it without anybody noticing.
   If you change a challenge on purpose, change its line here too. The numbers are the lowest and highest share of wins, out of 100, for a GOOD player.
   The beach run is played by one player with very steady hands, because the others fall over far sooner than real people do. A win there is 50 metres, or 75 at master level. */
const fs = require('fs');
const path = require('path');
const WANT = {
  steam: { normal: ['aim', 40, 60], master: ['now', 10, 40] },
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

/* the jobs to run, and then what they show */
const jobs = (game, only) =>
  Object.keys(WANT)
    .filter(k => !only || only.includes(k))
    .flatMap(k =>
      ['normal', 'master'].map(level => async () => {
        const p = await game.open();
        const won = {};
        await p.evaluate(fs.readFileSync(path.join(__dirname, 'players.js'), 'utf8'));
        for (const who of playersOf(k)) {
          const goes = k === 'beach' ? 150 : who === 'good' ? 400 : 120;
          won[who] = (await p.evaluate(a => PLAYERS.many(...a), [k, level === 'master', who, goes]))[0];
        }
        await p.done();
        return { k, level, won };
      }),
    );

const judge = list => {
  const bad = [];
  for (const { k, level, won } of list) {
    const [, lo, hi] = WANT[k][level];
    const name = `${NAMES[k]}, ${level}`;
    const share = won[judged(k)];
    const want = `the ${judged(k)} player wins ${share}%, and we want ${lo} to ${hi}%`;
    if (share < lo) bad.push(`${name} is too hard: ${want}`);
    if (share > hi) bad.push(`${name} is too easy: ${want}`);
    const who = playersOf(k);
    who.slice(1).forEach((w, i) => {
      if (won[w] < won[who[i]] - SLACK)
        bad.push(`${name}: the ${w} player wins less often than the ${who[i]} one, so skill is not paying off`);
    });
    if (won.expert < 10) bad.push(`${name} may be impossible: an expert wins only ${won.expert}%`);
    const first = level === 'master' && list.find(x => x.k === k && x.level === 'normal');
    for (const w of first ? who : [])
      if (won[w] > first.won[w] + SLACK) bad.push(`${name} is easier than the first level for the ${w} player`);
  }
  return bad;
};

const table = list =>
  console.table(
    Object.fromEntries(
      list.map(({ k, level, won }) => {
        const [why, lo, hi] = WANT[k][level];
        const shares = Object.fromEntries(WHO.map(w => [w, w in won ? won[w] + '%' : '']));
        return [
          `${NAMES[k]}${level === 'master' ? ', master' : ''}`,
          { ...shares, 'we want': `${lo} to ${hi}%`, why: why === 'aim' ? 'chosen' : 'as it is today' },
        ];
      }),
    ),
  );
module.exports = { jobs, judge, table, kinds: Object.keys(WANT) };

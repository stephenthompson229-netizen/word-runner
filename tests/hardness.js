/* HOW HARD IS IT? Simulated players try every challenge, on both levels, and the share they win is checked against what we want.
   aim: we chose this on purpose. now: only where it stands today, so that a change somewhere else cannot move it without anybody noticing.
   If you change a challenge on purpose, change its line here too. The numbers are the lowest and highest share of wins, out of 100, for a GOOD player. */
const fs = require('fs'), path = require('path');
const WANT = {
  steam: { normal: ['aim', 40, 60], master: ['now', 10, 40] },
  tube: { normal: ['aim', 40, 60], master: ['now', 5, 30] },
  horse: { normal: ['aim', 40, 60], master: ['now', 5, 30] },
  oly: { normal: ['now', 35, 75], master: ['now', 3, 30] },
  cross: { normal: ['now', 85, 100], master: ['now', 20, 55] },
  two: { normal: ['now', 85, 100], master: ['now', 35, 75] },
  mile: { normal: ['now', 85, 100], master: ['now', 85, 100] },
  camp: { normal: ['now', 85, 100], master: ['now', 85, 100] },
  ultra: { normal: ['now', 85, 100], master: ['now', 85, 100] } };
const NAMES = { steam: 'Beat the Steam Train', tube: 'Race the Tube', horse: 'Man v Horse', oly: 'Olympic final', cross: 'Cross country', two: 'Two-hour marathon', mile: 'Oregon 1500m', camp: 'Kenya camp', ultra: 'Ultra marathon' };
const WHO = ['beginner', 'average', 'good', 'expert'], SLACK = 10; /* points that chance alone can make */

/* the jobs to run, and then what they show */
const jobs = (game, only) => Object.keys(WANT).filter(k => !only || only.includes(k)).flatMap(k => ['normal', 'master'].map(level => async () => {
  const p = await game.open(), won = {}; await p.evaluate(fs.readFileSync(path.join(__dirname, 'players.js'), 'utf8'));
  for (const who of WHO) won[who] = (await p.evaluate(a => PLAYERS.many(...a), [k, level === 'master', who, who === 'good' ? 400 : 120]))[0];
  await p.done(); return { k, level, won }; }));
const judge = list => { const bad = []; for (const { k, level, won } of list) { const [, lo, hi] = WANT[k][level], name = `${NAMES[k]}, ${level}`;
    if (won.good < lo) bad.push(`${name} is too hard: a good player wins ${won.good}%, and we want ${lo} to ${hi}%`); if (won.good > hi) bad.push(`${name} is too easy: a good player wins ${won.good}%, and we want ${lo} to ${hi}%`);
    WHO.slice(1).forEach((w, i) => { if (won[w] < won[WHO[i]] - SLACK) bad.push(`${name}: the ${w} player wins less often than the ${WHO[i]} one, so skill is not paying off`); });
    if (won.expert < 10) bad.push(`${name} may be impossible: an expert wins only ${won.expert}%`);
    if (level === 'master') { const n = list.find(x => x.k === k && x.level === 'normal'); for (const w of WHO) if (n && won[w] > n.won[w] + SLACK) bad.push(`${name} is easier than the first level for the ${w} player`); } } return bad; };
const table = list => console.table(Object.fromEntries(list.map(({ k, level, won }) => [`${NAMES[k]}${level === 'master' ? ', master' : ''}`, { ...Object.fromEntries(WHO.map(w => [w, won[w] + '%'])), 'good should be': `${WANT[k][level][1]} to ${WANT[k][level][2]}%`, why: WANT[k][level][0] === 'aim' ? 'chosen' : 'as it is today' }])));
module.exports = { jobs, judge, table, kinds: Object.keys(WANT) };

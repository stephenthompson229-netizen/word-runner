/* The saves of made-up players from every age of the game, and what the tests of them share. See make-saves.js. */
const assert = require('assert/strict'),
  fs = require('fs'),
  path = require('path');
const SAVES = JSON.parse(fs.readFileSync(path.join(__dirname, '../saves.json'))),
  copy = x => JSON.parse(JSON.stringify(x));
const runnerIn = save => save.runners[save.active],
  hand = () => copy(SAVES.filter(x => x.who === 'old hand').pop());

/* rev counts the saves. old is worked out the first time a very early runner is opened. */
const same = (was, now, what) => {
  for (const k of Object.keys(was))
    if (k !== 'rev' && !(k === 'old' && was.old === null))
      assert.deepEqual(now[k], was[k], `${what}: "${k}" is not what it was`);
};

const keyIn = p => p.evaluate(() => WR.S().keys[WR.S().active]);
/* a runner with a lot of history, but with some prizes still to win */
const midway = () => {
  const x = hand(),
    r = runnerIn(x.save);
  for (const k of ['steam', 'horse', 'cross2', 'cross2s', 'tube', 'swim', 'swim2', 'swim2s', 'bus', 'bus2', 'bus2s'])
    delete r.train[k];
  for (const k of [
    'steamBest',
    'horseBest',
    'horseTop',
    'horseTries',
    'tubeBest',
    'swimBest',
    'busBest',
    'steamWins',
    'steamMiss',
  ])
    delete r[k];
  r.pts = 5000;
  return x;
};

const stored = async (site, id) =>
  (await site.db.look('select data, ver, results from wr.runners where id = $1', [id]))[0];

module.exports = { SAVES, copy, runnerIn, hand, midway, same, keyIn, stored };

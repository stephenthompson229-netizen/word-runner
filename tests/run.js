/* The tests for the game. Needs Node and Playwright (npm install -g playwright, or set NODE_PATH to where it is).
     cd tests && npm install           once, to fetch the database that the tests use
     node tests/run.js                 everything except the races in real time
     node tests/run.js history         only is every player safe. Part of a name picks some: history "two phones"
     node tests/run.js hardness        only how hard it is
     node tests/run.js hardness steam,tube
     node tests/run.js play            only does it play
     node tests/run.js real            three races in real time, which take about two minutes
     node tests/run.js all             everything
     node tests/run.js freeze          writes tests/frozen.json again, after a change on purpose. See tests/frozen.js
   It ends with an error if anything is wrong. */
const { start, pool } = require('./lib.js'), hard = require('./hardness.js'), play = require('./play.js'), safe = require('./history.js'), frozen = require('./frozen.js');
(async () => { const what = process.argv[2] || 'both', part = process.argv[3], only = what === 'hardness' && part && part.split(','), t = Date.now(), bad = [];
  if (!['both', 'history', 'hardness', 'play', 'real', 'all', 'freeze'].includes(what) || only && only.some(k => !hard.kinds.includes(k))) { console.log(`Use: node tests/run.js [history | hardness [${hard.kinds.join()}] | play | real | all | freeze]`); process.exit(2); }
  const game = await start(), many = Math.max(1, Math.min(4, require('os').cpus().length));
  try {
    if (what === 'freeze') { await frozen.freeze(game); return; }
    if (['both', 'history', 'all'].includes(what)) { console.log('Is every player safe'); if (!safe.live) console.log('SKIPPED: going from the live version to this one, because this copy has no main branch to compare with'); const list = Object.fromEntries(Object.entries(safe.checks).filter(([n]) => !part || n.includes(part))); if (!Object.keys(list).length) bad.push(`no history check is called "${part}"`); bad.push(...(await pool(play.jobs(game, list), many)).filter(Boolean)); }
    if (['both', 'hardness', 'all'].includes(what)) { const list = await pool(hard.jobs(game, only), many); console.log('How often simulated players win'); hard.table(list); bad.push(...hard.judge(list)); console.log('Not covered: the beach run, because no simulated player can run on it well enough yet.\n'); }
    if (['both', 'play', 'all'].includes(what)) bad.push(...(await pool(play.jobs(game, play.checks), many)).filter(Boolean));
    if (['real', 'all'].includes(what)) bad.push(...(await pool(play.jobs(game, play.real), 3)).filter(Boolean));
  } finally { await game.stop(); }
  console.log(bad.length ? `\n${bad.length} wrong:\n- ${bad.join('\n- ')}` : `\nAll good, in ${Math.round((Date.now() - t) / 1000)} seconds.`); process.exitCode = bad.length ? 1 : 0; })().catch(e => { console.error(e); process.exit(1); });

/* The tests for the game. Needs Node and Playwright (npm install -g playwright, or set NODE_PATH to where it is).
     node tests/run.js                 how hard it is, and does it play
     node tests/run.js hardness        only how hard it is
     node tests/run.js hardness steam,tube
     node tests/run.js play            only does it play
     node tests/run.js real            three races in real time, which take about two minutes
     node tests/run.js all             everything
   It ends with an error if anything is wrong. */
const { start, pool } = require('./lib.js'), hard = require('./hardness.js'), play = require('./play.js');
(async () => { const what = process.argv[2] || 'both', only = process.argv[3] && process.argv[3].split(','), t = Date.now(), bad = [];
  if (!['both', 'hardness', 'play', 'real', 'all'].includes(what) || only && only.some(k => !hard.kinds.includes(k))) { console.log(`Use: node tests/run.js [hardness [${hard.kinds.join()}] | play | real | all]`); process.exit(2); }
  const game = await start(), many = Math.max(1, Math.min(4, require('os').cpus().length));
  try {
    if (['both', 'hardness', 'all'].includes(what)) { const list = await pool(hard.jobs(game, only), many); console.log('How often simulated players win'); hard.table(list); bad.push(...hard.judge(list)); console.log('Not covered: the beach run, because no simulated player can run on it well enough yet.\n'); }
    if (['both', 'play', 'all'].includes(what)) bad.push(...(await pool(play.jobs(game, play.checks), many)).filter(Boolean));
    if (['real', 'all'].includes(what)) bad.push(...(await pool(play.jobs(game, play.real), 3)).filter(Boolean));
  } finally { await game.stop(); }
  console.log(bad.length ? `\n${bad.length} wrong:\n- ${bad.join('\n- ')}` : `\nAll good, in ${Math.round((Date.now() - t) / 1000)} seconds.`); process.exitCode = bad.length ? 1 : 0; })().catch(e => { console.error(e); process.exit(1); });

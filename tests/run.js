/* The tests for the game. GitHub runs them on every push: see .github/workflows/tests.yml.
     cd tests && npm install           once, to fetch what the tests use
     node tests/run.js                 the quick ones: style, save, history, hardness, play, pages and sound
     node tests/run.js all             everything
   Or one kind at a time, and part of a name to pick some of them:
     node tests/run.js style           is the code laid out in the usual way, with no mistakes or unused names?
     node tests/run.js save            are the rules for a save right? A second or two, without a browser.
     node tests/run.js history         is every player safe?           history "two phones"
     node tests/run.js hardness        how hard is it?                 hardness steam,tube
     node tests/run.js play            does it play?
     node tests/run.js pages           does every page work, and is every challenge on it?
     node tests/run.js sound           do the voices and songs arrive, and does the game go on without them?
     node tests/run.js sessions        can every session be won, lost and stopped? About four minutes.
     node tests/run.js sessions-lost   a quarter of those: first, lost, master or training
     node tests/run.js real            three races at their real speed. About two minutes.
   To lay out the code again after changing it:
     node tests/run.js tidy
   To make game.js again after changing a file in src. Every other command here does that first:
     node tests/run.js build
   And after a change on purpose to an id, an order or a clock:
     node tests/run.js freeze          writes tests/frozen.json again. See tests/frozen.js
   It ends with an error if anything is wrong. */
const { start, pool } = require('./lib.js');
const hard = require('./hardness.js');
const play = require('./play.js');
const pages = require('./pages.js');
const sessions = require('./sessions.js');
const sound = require('./sound.js');
const save = require('./save.js');
const safe = require('./history.js');
const frozen = require('./frozen.js');
const style = require('./style.js');
const { build, isFresh } = require('./build.js');

const PARTS = Object.fromEntries(Object.entries(sessions.parts).map(([k, list]) => [`sessions-${k}`, list]));
const CHECKS = {
  save: save.checks,
  history: safe.checks,
  play: play.checks,
  pages: pages.checks,
  sound: sound.checks,
  ...PARTS,
  real: play.real,
};
const GROUPS = {
  quick: ['style', 'save', 'history', 'hardness', 'play', 'pages', 'sound'],
  sessions: Object.keys(PARTS),
  all: ['style', 'save', 'history', 'hardness', 'play', 'pages', 'sound', ...Object.keys(PARTS), 'real'],
};

const [what = 'quick', part = ''] = process.argv.slice(2);
const kinds = GROUPS[what] || [what];
const OTHERS = ['style', 'hardness'];
if (!['freeze', 'tidy', 'build'].includes(what) && !kinds.every(k => k in CHECKS || OTHERS.includes(k))) {
  console.log(
    `Use: node tests/run.js [${[...Object.keys(GROUPS), ...OTHERS, ...Object.keys(CHECKS), 'tidy', 'build', 'freeze'].join(' | ')}] [part of a name]`,
  );
  process.exit(2);
}

const hardness = async (game, many) => {
  const only = part ? part.split(',') : null;
  const list = await pool(hard.jobs(game, only), many);
  console.log('How often simulated players win');
  hard.table(list);
  return list.length ? hard.judge(list) : [`there is no challenge called "${part}". There are ${hard.kinds.join()}`];
};
const checks = async (game, kind, many) => {
  if (kind === 'history' && !safe.live)
    console.log(
      'SKIPPED: going from the live version to this one, because this copy has no main branch to compare with',
    );
  const list = Object.fromEntries(Object.entries(CHECKS[kind]).filter(([name]) => name.includes(part)));
  return (await pool(play.jobs(game, list), many)).filter(Boolean);
};

(async () => {
  const began = Date.now();
  const bad = [];
  const fresh = isFresh();
  if (what === 'tidy') style.tidy();
  if (!fresh) build();
  if (['tidy', 'build'].includes(what)) return;
  const game = await start();
  const many = Math.max(1, Math.min(4, require('os').cpus().length));
  try {
    if (what === 'freeze') return await frozen.freeze(game);
    if (part && !kinds.some(k => OTHERS.includes(k) || Object.keys(CHECKS[k]).some(name => name.includes(part))))
      bad.push(`no check has "${part}" in its name`);
    for (const kind of kinds) {
      console.log(`\n${kind}`);
      if (kind === 'style') {
        bad.push(...style.check(fresh));
        continue;
      }
      /* the real races are timed, so they need some room */
      bad.push(
        ...(kind === 'hardness' ? await hardness(game, many) : await checks(game, kind, kind === 'real' ? 3 : many)),
      );
    }
  } finally {
    await game.stop();
  }
  console.log(
    bad.length
      ? `\n${bad.length} wrong:\n- ${bad.join('\n- ')}`
      : `\nAll good, in ${Math.round((Date.now() - began) / 1000)} seconds.`,
  );
  process.exitCode = bad.length ? 1 : 0;
})().catch(e => {
  console.error(e);
  process.exit(1);
});

/* The tests for the game. GitHub runs them on every push: see .github/workflows/tests.yml.
     cd tests && npm install           once, to fetch what the tests use
     node tests/run.js                 the quick ones: style, core, history, hardness, play, pages and sound
     node tests/run.js all             everything
   Or one kind at a time, and part of a name to pick some of them:
     node tests/run.js style           is the code laid out in the usual way, with no mistakes or unused names?
     node tests/run.js core            are the sums and the rules for a save right? A few seconds, without a browser.
     node tests/run.js history         is every player safe?           history "two phones"
     node tests/run.js hardness        how hard is it?                 hardness steam
     node tests/run.js play            does it play?
     node tests/run.js pages           does every page work, and is every challenge on it?
     node tests/run.js sound           do the voices and songs arrive, and does the game go on without them?
     node tests/run.js sessions        can every session be won, lost and stopped? About four minutes.
     node tests/run.js sessions-lost   a quarter of those: first, lost, master or training
     node tests/run.js safari          is it all right on an iPhone? Some of the same tests again, in the engine of Safari. About ten minutes.
     node tests/run.js safari-pages    a quarter of those: pages, sessions, history or saves
     node tests/run.js real            three races at their real speed. About two minutes.
   Safari's engine has to be fetched once: cd tests && npx playwright install --with-deps webkit. All the others use the engine of Chrome.
   Anything that starts with -- goes to Playwright, which runs them. This one records every step, and says how to look at them:
     node tests/run.js pages "a reset" --trace on
   To lay out the code again after changing it:
     node tests/run.js tidy
   To make game.js again after changing a file in src. Every other command here does that first:
     node tests/run.js build
   And after a change on purpose to an id, an order or a clock:
     node tests/run.js freeze          writes tests/frozen.json again. See tests/frozen.js
   It ends with an error if anything is wrong. */
const path = require('path');
const { spawnSync } = require('child_process');
const style = require('./style.js');
const { build, isFresh } = require('./build.js');
const { KINDS } = require('./playwright.config.js');

const SESSIONS = Object.keys(KINDS).filter(k => k.startsWith('sessions-'));
const SAFARI = Object.keys(KINDS).filter(k => k.startsWith('safari-'));
const QUICK = ['style', 'core', 'history', 'hardness', 'play', 'pages', 'sound'];
const GROUPS = { quick: QUICK, sessions: SESSIONS, safari: SAFARI, all: [...QUICK, ...SESSIONS, ...SAFARI, 'real'] };
const JOBS = ['tidy', 'build', 'freeze'];

const args = process.argv.slice(2);
const dashes = args.findIndex(a => a.startsWith('--'));
const extra = dashes < 0 ? [] : args.slice(dashes);
const [what = 'quick', part = ''] = dashes < 0 ? args : args.slice(0, dashes);
const kinds = GROUPS[what] || [what];
if (!JOBS.includes(what) && !kinds.every(k => k === 'style' || k in KINDS)) {
  const all = [...Object.keys(GROUPS), 'style', ...Object.keys(KINDS), ...JOBS];
  console.log(`Use: node tests/run.js [${all.join(' | ')}] [part of a name]`);
  process.exit(2);
}

/* gives true if they all passed */
const play = list => {
  if (!list.length) return true;
  const { status } = spawnSync(
    process.execPath,
    [
      path.join(__dirname, 'node_modules/@playwright/test/cli.js'),
      'test',
      ...list.map(k => `--project=${k}`),
      ...(part ? ['--grep', part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')] : []),
      ...extra,
    ],
    {
      cwd: __dirname,
      stdio: 'inherit',
      env: { ...process.env, ...(process.env.COVER ? { COVER: path.resolve(process.env.COVER) } : {}) },
    },
  );
  return status === 0;
};

const freeze = async () => {
  const game = await require('./lib.js').start();
  try {
    await require('./frozen.js').freeze(game);
  } finally {
    await game.stop();
  }
};

(async () => {
  const fresh = isFresh();
  if (what === 'tidy') style.tidy();
  if (!fresh) build();
  if (what === 'freeze') await freeze();
  if (JOBS.includes(what)) return;
  const bad = kinds.includes('style') && !part ? style.check(fresh) : [];
  if (bad.length) console.log(`\n${bad.length} wrong:\n- ${bad.join('\n- ')}\n`);
  const tests = kinds.filter(k => k !== 'style');
  /* the real races are timed, so they wait until everything else is done */
  const passed = [tests.filter(k => k !== 'real'), tests.filter(k => k === 'real')].map(play);
  process.exitCode = bad.length || passed.includes(false) ? 1 : 0;
})().catch(e => {
  console.error(e);
  process.exit(1);
});

/* How the tests are run. `node tests/run.js` starts them, and says what each kind is for. */
const cpus = require('os').cpus().length,
  github = !!process.env.CI,
  minutes = n => n * 60000;
/* the kinds of test, and where they are. Playwright calls them projects. */
const KINDS = {
  core: 'core/*.spec.js',
  history: 'history/*.spec.js',
  hardness: 'hardness.spec.js',
  play: 'play.spec.js',
  pages: 'pages.spec.js',
  sound: 'sound.spec.js',
  'sessions-first': 'sessions/first.spec.js',
  'sessions-lost': 'sessions/lost.spec.js',
  'sessions-master': 'sessions/master.spec.js',
  'sessions-training': 'sessions/training.spec.js',
  /* some of them again, in the engine that iPhones and iPads have. See tests/test.js */
  'safari-pages': ['play.spec.js', 'pages.spec.js', 'sound.spec.js'],
  'safari-sessions': 'sessions/first.spec.js',
  'safari-history': /history\/(?!saves)[^/]+\.spec\.js$/,
  'safari-saves': 'history/saves.spec.js',
  real: 'real.spec.js',
};
module.exports = {
  testDir: __dirname,
  outputDir: 'test-results',
  fullyParallel: true,
  forbidOnly: github, // a test.only that was left in would skip all the others
  retries: 0, // a test that passes only sometimes has something wrong with it
  workers: Math.max(1, Math.min(4, cpus)),
  timeout: minutes(5),
  reporter: github
    ? [['list'], ['github'], ['html', { open: 'never', outputFolder: 'playwright-report' }]]
    : [['list']],
  use: {
    screenshot: 'only-on-failure',
    /* everything that happened, step by step, for a test that failed. It takes time, so on your own computer ask for it: node tests/run.js pages "a reset" --trace on */
    trace: github ? 'retain-on-failure' : 'off',
  },
  projects: Object.entries(KINDS).map(([name, testMatch]) => ({
    name,
    testMatch,
    /* the real races are timed, and the hardness is all sums, so they are left in peace */
    ...(name === 'real' ? { workers: 3 } : {}),
    ...(name === 'safari-sessions' ? { timeout: minutes(10) } : {}),
    ...(['real', 'hardness'].includes(name) ? { use: { trace: 'off' } } : {}),
  })),
};
module.exports.KINDS = KINDS;

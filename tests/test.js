/* What every test starts with. A test asks for what it needs by name:
     test('the shop opens', async ({ game }) => { const p = await game.open(); … });
   game: makes phones with the game open on them, and web sites. See start() in lib.js.
   online: a web site with an online save of its own. It gives { phone, db, calls, down, ref }.
   Everything is closed again at the end. A test also fails if a page had an error, or if the online save refused something. */
const assert = require('assert/strict'),
  { test: base } = require('@playwright/test'),
  { start } = require('./lib.js'),
  { makeDb } = require('./db.js');

const test = base.extend({
  /* one browser for all the tests that run after each other. The kinds called safari have the engine of Safari, and are an iPhone unless a test asks for something else. The others have the engine of Chrome. */
  everything: [
    // eslint-disable-next-line no-empty-pattern -- Playwright asks for it to be written like this
    async ({}, use, { project }) => {
      const game = await start({ safari: project.name.startsWith('safari') });
      await use(game);
      await game.stop();
    },
    { scope: 'worker' },
  ],
  game: async ({ everything }, use, info) => {
    const all = [];
    await use({
      ...everything,
      open: async o => {
        const p = await everything.open(o);
        all.push(p);
        return p;
      },
    });
    for (const p of all) await p.done();
    if (!info.errors.length)
      assert.deepEqual(
        all.flatMap(p => p.errors),
        [],
        'a page had an error',
      );
  },
  online: async ({ game }, use, info) => {
    const all = [];
    await use(async (o = {}) => {
      const site = await game.site({ ...o, db: await makeDb() });
      site.phone = o => game.open({ site, ...o });
      all.push(site);
      return site;
    });
    const refused = all.flatMap(s => s.calls.filter(c => c[1] !== 200).map(c => [c[0], c[2]]));
    for (const s of all) await s.db.close();
    if (!info.errors.length) assert.deepEqual(refused, [], 'the online save refused something');
  },
});
module.exports = { test };

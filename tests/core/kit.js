/* Everything in src/core, joined into one piece that runs without a browser, so that these tests take a moment. */
const vm = require('vm'),
  { fileOf, AHEAD } = require('../lib.js'),
  { core } = require('../build.js');

/* the saves were made on a calendar that is ahead of the real one, like the phones in the other tests */
const world = vm.createContext({ AHEAD });
vm.runInContext(
  `{ const D = Date; globalThis.Date = class extends D {
    constructor(...a) { a.length ? super(...a) : super(D.now() + AHEAD); }
    static now() { return D.now() + AHEAD; }
  }; }`,
  world,
);
for (const f of ['settings.js', 'challenges.js']) vm.runInContext(String(fileOf(f)), world, { filename: f });
vm.runInContext(core(), world, { filename: 'core' });

/* what settings.js makes at its top level. Those names are not on `world` itself, so they are asked for one at a time. */
const SETTINGS = new Proxy({}, { get: (_, name) => vm.runInContext(String(name), world) });
module.exports = {
  CORE: vm.runInContext('CORE', world),
  CHALLENGE: vm.runInContext('CHALLENGE', world),
  SETTINGS,
};

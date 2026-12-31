/* PUTS THE GAME TOGETHER. The game is written in small files in src/. This joins them into game.js, which is what players get, in one piece so that a phone only has to ask once.
     node tests/run.js build
   Never change game.js by hand: it is written again each time. The style test fails if game.js is not what src/ makes. */
const fs = require('fs');
const path = require('path');
const { buildSync } = require('esbuild');
const ROOT = path.join(__dirname, '..');
const FILE = path.join(ROOT, 'game.js');

const run = () =>
  buildSync({
    absWorkingDir: ROOT,
    entryPoints: ['src/main.js'],
    bundle: true,
    write: false,
    metafile: true,
    format: 'iife',
    target: 'esnext', // the code stays as it is written
    charset: 'utf8',
    logLevel: 'warning',
    banner: { js: '/* Made from src/ by `node tests/run.js build`. Do not change it here. */' },
  });
const make = () => run().outputFiles[0].text;
/* files in src that are not in the game, because main.js does not lead to them */
const leftOut = () => {
  const used = Object.keys(run().metafile.inputs);
  return fs
    .readdirSync(path.join(ROOT, 'src'), { recursive: true })
    .filter(f => f.endsWith('.js') && !used.includes(`src/${f}`));
};
const build = () => fs.writeFileSync(FILE, make());
const isFresh = () => fs.existsSync(FILE) && fs.readFileSync(FILE, 'utf8') === make();
/* everything in src/core that needs no page, as one script that makes CORE, so that it can be tested without a browser */
const core = () => {
  const files = fs.readdirSync(path.join(ROOT, 'src/core')).filter(f => f !== 'save.js');
  return buildSync({
    absWorkingDir: ROOT,
    stdin: { contents: files.map(f => `export * from './src/core/${f}';`).join('\n'), resolveDir: ROOT },
    bundle: true,
    write: false,
    format: 'iife',
    globalName: 'CORE',
    target: 'esnext',
  }).outputFiles[0].text;
};
module.exports = { build, core, isFresh, leftOut };

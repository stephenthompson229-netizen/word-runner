/* PUTS THE GAME TOGETHER. The game is written in small files in src/. This joins them into game.js, which is what players get, in one piece so that a phone only has to ask once.
     node tests/run.js build
   Never change game.js by hand: it is written again each time. The style test fails if game.js is not what src/ makes. */
const fs = require('fs');
const path = require('path');
const { buildSync } = require('esbuild');
const ROOT = path.join(__dirname, '..');
const FILE = path.join(ROOT, 'game.js');

const make = () =>
  buildSync({
    absWorkingDir: ROOT,
    entryPoints: ['src/main.js'],
    bundle: true,
    write: false,
    format: 'iife',
    target: 'esnext', // the code stays as it is written
    charset: 'utf8',
    logLevel: 'warning',
    banner: { js: '/* Made from src/ by `node tests/run.js build`. Do not change it here. */' },
  }).outputFiles[0].text;
const build = () => fs.writeFileSync(FILE, make());
const isFresh = () => fs.existsSync(FILE) && fs.readFileSync(FILE, 'utf8') === make();
module.exports = { build, isFresh };

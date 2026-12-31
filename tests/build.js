/* PUTS THE GAME TOGETHER. The game is written in small files in src/. This joins them into game.js, which is what players get, in one piece so that a phone only has to ask once.
     node tests/run.js build
   Never change game.js by hand: it is written again each time. The style test fails if game.js is not what src/ makes.
   It also writes supabase/functions.sql, which has every function in the database as it is now. */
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

/* THE DATABASE. Each file in supabase/ changes the one before it, so some functions are written out many times and only the last one counts. This finds the last of each, with the notes above it. */
const SQL = path.join(ROOT, 'supabase');
const NOW = path.join(SQL, 'functions.sql');
const changes = () => [
  'setup.sql',
  ...fs
    .readdirSync(SQL)
    .filter(f => /^\d+_.*\.sql$/.test(f))
    .sort(),
];
const functions = () => {
  const last = new Map();
  const players = new Set();
  for (const f of changes()) {
    const sql = fs.readFileSync(path.join(SQL, f), 'utf8');
    for (const [all, notes, name] of sql.matchAll(
      /((?:^--.*\n)*)^create or replace function (\S+?)\([\s\S]*?\$\$[\s\S]*?\$\$;\n/gm,
    ))
      last.set(name, { f, notes, body: all.slice(notes.length) });
    for (const [, list] of sql.matchAll(/^grant execute on function ([\s\S]*?) to anon;/gm))
      for (const [, name] of list.matchAll(/(\w+\.\w+)\(/g)) players.add(name);
  }
  return `-- Every function in the database as it is now. Made by \`node tests/run.js build\` from the other files here, for reading only: do not change it, and do not run it.
-- To change a function, add a new file with a number after the last one.
${[...last]
  .sort(([a], [b]) => (a < b ? -1 : 1))
  .map(([name, q]) => `\n-- From ${q.f}.${players.has(name) ? ' The game may call it.' : ''}\n${q.notes}${q.body}`)
  .join('')}`;
};

const MADE = [
  [FILE, make],
  [NOW, functions],
];
const build = () => MADE.forEach(([file, what]) => fs.writeFileSync(file, what()));
const isFresh = () => MADE.every(([file, what]) => fs.existsSync(file) && fs.readFileSync(file, 'utf8') === what());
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
module.exports = { build, changes, core, functions, isFresh, leftOut };

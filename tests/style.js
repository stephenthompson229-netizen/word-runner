/* IS THE CODE EASY TO READ? Prettier says how the code is laid out (.prettierrc.json), and ESLint finds mistakes and names that nothing uses (eslint.config.js).
   check gives a list of what is wrong. tidy puts right everything that can be put right by itself. */
const path = require('path');
const { spawnSync } = require('child_process');
const { leftOut } = require('./build.js');
const ROOT = path.join(__dirname, '..');
const run = (tool, ...more) => {
  const r = spawnSync(process.execPath, [path.join(__dirname, 'node_modules', tool), ...more], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  return { ok: r.status === 0, text: (r.stdout + r.stderr).trim() };
};
const prettier = how => run('prettier/bin/prettier.cjs', how, '--log-level', 'warn', '.');
const eslint = (...more) =>
  run('eslint/bin/eslint.js', '-c', 'tests/eslint.config.js', '--max-warnings', '0', ...more, '.');

/* fresh: game.js and supabase/functions.sql were what the build makes, before the tests began */
const check = fresh => {
  const bad = [];
  console.log(`${fresh ? 'ok  ' : 'FAIL'} game.js is made from src, and functions.sql from the other database files`);
  if (!fresh)
    bad.push('game.js or supabase/functions.sql is not up to date. `node tests/run.js build` makes them again');
  const out = leftOut();
  console.log(out.length ? `FAIL every file in src is in the game: ${out}` : 'ok   every file in src is in the game');
  if (out.length) bad.push(`${out}: nothing uses it. If it is still wanted, import it in src/main.js`);
  for (const [name, { ok, text }] of [
    ['the layout', prettier('--check')],
    ['mistakes and unused names', eslint()],
  ]) {
    console.log(ok ? `ok   ${name}` : `FAIL ${name}\n${text}`);
    if (!ok) bad.push(`${name}: see above. \`node tests/run.js tidy\` puts right what it can`);
  }
  return bad;
};
const tidy = () => {
  prettier('--write');
  const { ok, text } = eslint('--fix');
  console.log(ok ? 'The code is tidy.' : text);
  process.exitCode = ok ? 0 : 1;
};
module.exports = { check, tidy };

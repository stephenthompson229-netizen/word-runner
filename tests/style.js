/* IS THE CODE EASY TO READ? Prettier says how the code is laid out (.prettierrc.json), and ESLint finds mistakes and names that nothing uses (eslint.config.js).
   check gives a list of what is wrong. tidy puts right everything that can be put right by itself. */
const path = require('path');
const { spawnSync } = require('child_process');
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

const check = () => {
  const bad = [];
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

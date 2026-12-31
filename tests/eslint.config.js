/* What `node tests/run.js style` looks for: mistakes, and names that nothing uses.
   The scripts at the top are plain <script> tags that share one set of names, so a script may use anything that another one makes at its top level, and so may the files in src. This works out what those names are, so there is no list to keep.
   The files in src say what they take from each other. game.js is made from them, so it is not looked at. */
const fs = require('fs');
const path = require('path');
const acorn = require('acorn');
const js = require('@eslint/js');
const globals = require('globals');

const ROOT = path.join(__dirname, '..');
const scripts = fs.readdirSync(ROOT).filter(f => f.endsWith('.js') && f !== 'game.js');
const pieces = fs.readdirSync(path.join(ROOT, 'src'), { recursive: true }).filter(f => f.endsWith('.js'));
const made = {}; /* script: the names it makes at its top level */
const words = {}; /* script: every word that is a name in it */
const taken = new Set(); /* everything that a file in src takes from another one, as 'where from: name' */
for (const f of pieces) {
  words['src/' + f] = new Set();
  const tree = acorn.parse(fs.readFileSync(path.join(ROOT, 'src', f), 'utf8'), {
    ecmaVersion: 'latest',
    sourceType: 'module',
    onToken: t => t.type.label === 'name' && words['src/' + f].add(t.value),
  });
  for (const n of tree.body)
    if (n.type === 'ImportDeclaration')
      for (const s of n.specifiers) taken.add(`${path.join(path.dirname(f), n.source.value)}: ${s.imported.name}`);
}
for (const f of scripts) {
  const source = fs.readFileSync(path.join(ROOT, f), 'utf8');
  words[f] = new Set();
  const tree = acorn.parse(source, {
    ecmaVersion: 'latest',
    onToken: t => t.type.label === 'name' && words[f].add(t.value),
  });
  made[f] = tree.body
    .flatMap(n => (n.type === 'VariableDeclaration' ? n.declarations.map(d => d.id) : n.id ? [n.id] : []))
    .flatMap(id => (id.type === 'ObjectPattern' ? id.properties.map(p => p.value.name) : id.name));
}
const shared = Object.fromEntries(Object.values(made).flatMap(l => l.map(n => [n, 'writable'])));

/* a name at the top level of a script that no script uses */
const usedSomewhere = {
  create: context => ({
    'Program:exit': node => {
      const file = path.basename(context.filename);
      for (const scope of context.sourceCode.scopeManager.scopes.slice(0, 1))
        for (const v of scope.variables)
          if (
            v.defs.length &&
            !v.references.some(r => r.isRead()) &&
            !Object.keys(words).some(f => f !== file && words[f].has(v.name))
          )
            context.report({
              node: v.defs[0].name || node,
              message: `'${v.name}' is made here, but no script uses it.`,
            });
    },
  }),
};

/* a name at the top of a file in src hides the same name from a script, and everything in that file that wanted the other one breaks */
const hidesAnother = {
  create: context => ({
    'Program:exit': node => {
      const scope = context.sourceCode.scopeManager.scopes.find(s => s.type === 'module');
      for (const v of scope ? scope.variables : [])
        for (const f of scripts)
          if (f !== 'admin.js' && made[f].includes(v.name))
            context.report({
              node: v.defs[0].name || node,
              message: `'${v.name}' hides the one that is made in ${f}.`,
            });
    },
  }),
};
/* a name that a file in src offers to the others, and none of them takes */
const takenSomewhere = {
  create: context => ({
    'ExportNamedDeclaration > VariableDeclaration': node => {
      const file = path.relative(path.join(ROOT, 'src'), context.filename);
      const names = node.declarations.map(d => d.id.name);
      if (!names.some(n => taken.has(`${file}: ${n}`)))
        context.report({ node, message: `No other file takes '${names}', so it does not need \`export\`.` });
    },
  }),
};

module.exports = [
  { ignores: ['**/node_modules/**', 'tests/test-results', 'tests/playwright-report', 'game.js'] },
  js.configs.recommended,
  {
    linterOptions: { reportUnusedDisableDirectives: true },
    rules: {
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none', ignoreRestSiblings: true }],
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-useless-assignment': 'off', // a value to start from is a good habit
      'no-irregular-whitespace': ['error', { skipStrings: true, skipTemplates: true }],
    },
  },
  {
    files: ['*.js'],
    plugins: { game: { rules: { 'used-somewhere': usedSomewhere } } },
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.browser, webkitAudioContext: 'readonly', webkitOfflineAudioContext: 'readonly', ...shared },
    },
    rules: {
      'no-unused-vars': ['error', { vars: 'local', args: 'none', caughtErrors: 'none', ignoreRestSiblings: true }],
      'no-redeclare': ['error', { builtinGlobals: false }],
      'game/used-somewhere': 'error',
    },
  },
  {
    files: ['src/**/*.js'],
    plugins: { game: { rules: { 'hides-another': hidesAnother, 'taken-somewhere': takenSomewhere } } },
    languageOptions: {
      sourceType: 'module',
      globals: { ...globals.browser, webkitAudioContext: 'readonly', webkitOfflineAudioContext: 'readonly', ...shared },
    },
    rules: { 'game/hides-another': 'error', 'game/taken-somewhere': 'error' },
  },
  /* the sums in core need nothing from the rest of the game. Saving is the one that has to know about the online save. */
  {
    files: ['src/core/*.js'],
    ignores: ['src/core/save.js'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['../*'], message: 'core uses nothing outside core.' }] },
      ],
    },
  },
  /* the tests run in Node, and also send functions into the page. The names after `shared` are made by the tests themselves. */
  {
    files: ['tests/**/*.js'],
    languageOptions: {
      sourceType: 'commonjs',
      globals: {
        ...globals.node,
        ...globals.browser,
        ...shared,
        WR: 'readonly',
        PLAYERS: 'readonly',
        ahead: 'writable',
        copied: 'readonly',
        heard: 'readonly',
        before: 'readonly',
      },
    },
  },
];

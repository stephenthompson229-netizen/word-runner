/* What `node tests/run.js style` looks for: mistakes, and names that nothing uses.
   The game's scripts are plain <script> tags that share one set of names, so a script may use anything that another one makes at its top level. This works out what those names are, so there is no list to keep. */
const fs = require('fs');
const path = require('path');
const acorn = require('acorn');
const js = require('@eslint/js');
const globals = require('globals');

const ROOT = path.join(__dirname, '..');
const scripts = fs.readdirSync(ROOT).filter(f => f.endsWith('.js'));
const made = {}; /* script: the names it makes at its top level */
const words = {}; /* script: every word that is a name in it */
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
            !scripts.some(f => f !== file && words[f].has(v.name))
          )
            context.report({
              node: v.defs[0].name || node,
              message: `'${v.name}' is made here, but no script uses it.`,
            });
    },
  }),
};

/* the game itself is one big block. A name made there hides the same name from another script, and everything in the block that wanted the other one breaks. */
const pages = ['index.html', 'admin.html'].map(h => fs.readFileSync(path.join(ROOT, h), 'utf8'));
const samePage = (...files) => pages.some(h => files.every(f => h.includes(`src="${f}?`)));
const hidesAnother = {
  create: context => ({
    'Program > BlockStatement': node => {
      const file = path.basename(context.filename);
      for (const v of context.sourceCode.getScope(node).variables)
        for (const f of scripts)
          if (f !== file && samePage(f, file) && made[f].includes(v.name))
            context.report({ node: v.defs[0].name, message: `'${v.name}' hides the one that is made in ${f}.` });
    },
  }),
};

module.exports = [
  { ignores: ['**/node_modules/**'] },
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
    plugins: { game: { rules: { 'used-somewhere': usedSomewhere, 'hides-another': hidesAnother } } },
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.browser, webkitAudioContext: 'readonly', webkitOfflineAudioContext: 'readonly', ...shared },
    },
    rules: {
      'no-unused-vars': ['error', { vars: 'local', args: 'none', caughtErrors: 'none', ignoreRestSiblings: true }],
      'no-redeclare': ['error', { builtinGlobals: false }],
      'game/used-somewhere': 'error',
      'game/hides-another': 'error',
    },
  },
  /* the tests run in Node, and also send functions into the page. The names after `shared` are made by the tests themselves. */
  {
    files: ['tests/*.js'],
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

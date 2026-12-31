/* HOW MUCH OF THE GAME DO THE TESTS REACH?
     COVER=folder node tests/run.js pages     runs tests as usual, and writes down in that folder which functions they used
     node tests/coverage.js folder            adds up everything in the folder, and lists the biggest functions that nothing has used
   While COVER is set, the test server puts a counter at the start of every function as it sends out a script. Nothing in the game's own files changes.
   A function that was reached is only known to have run. Whether it did the right thing is up to the tests. */
const fs = require('fs');
const path = require('path');
/* the share of functions that the tests have to reach, out of 100. Raise it when it goes up, and do not lower it to make a check pass. */
const LEAST = 89;
const FOLDER = process.env.COVER;
/* files that hold only questions */
const DATA = [
  'config.js',
  'questions.js',
  'carol.js',
  'maths.js',
  'maths6.js',
  'general.js',
  'science.js',
  'spanish.js',
  'geology.js',
  'french.js',
];

/* every function in a file, in order: [its name, its line, where the counter goes, where its body ends, whether the body is in curly brackets] */
const functionsIn = source => {
  const acorn = require('acorn');
  const walk = require('acorn-walk');
  const list = [];
  const nameOf = parent =>
    (parent.id || parent.key || {}).name ||
    (parent.left && source.slice(parent.left.start, parent.left.end)) ||
    'no name';
  const tree = acorn.parse(source, { ecmaVersion: 'latest', locations: true, preserveParens: true });
  walk.fullAncestor(
    tree,
    (node, _, above) => {
      if (!/Function/.test(node.type)) return;
      const { body } = node;
      list.push([nameOf(above.at(-2)), node.loc.start.line, body.start, body.end, body.type === 'BlockStatement']);
    },
    { ...walk.base, ParenthesizedExpression: (n, s, c) => c(n.expression, s, 'Expression') },
  );
  return list;
};

const ready = new Map();
const used = new Set();
/* the same script, with the counters in it */
const count = (file, body) => {
  if (!FOLDER || !file.endsWith('.js') || DATA.includes(file) || file.startsWith('src/')) return body; // src is counted in game.js
  if (ready.has(file)) return ready.get(file);
  const source = String(body);
  const adds = functionsIn(source).flatMap(([, , start, end, block], i) => {
    const hit = `__used("${file}#${i}")`;
    return block
      ? [[start + 1, hit + ';', 0]]
      : [
          [start, `(${hit}, `, 1],
          [end, ')', -1],
        ];
  });
  /* where one body ends just as another begins, the end comes first */
  adds.sort((a, b) => a[0] - b[0] || a[2] - b[2]);
  let out =
    'window.__used ||= (seen => k => { if (!seen.has(k)) { seen.add(k); console.debug("used " + k); } })(new Set());';
  let at = 0;
  for (const [i, text] of adds) {
    out += source.slice(at, i) + text;
    at = i;
  }
  ready.set(file, out + source.slice(at));
  return ready.get(file);
};
const listen = page => {
  if (FOLDER) page.on('console', m => m.text().startsWith('used ') && used.add(m.text().slice(5)));
};
if (FOLDER)
  process.on('exit', () => {
    fs.mkdirSync(FOLDER, { recursive: true });
    fs.writeFileSync(
      path.join(FOLDER, `used-${process.argv.slice(2).join('-') || 'quick'}-${process.pid}.json`),
      JSON.stringify([...used]),
    );
  });

const report = folder => {
  const all = new Set(
    fs
      .readdirSync(folder, { recursive: true })
      .filter(f => f.endsWith('.json'))
      .flatMap(f => JSON.parse(fs.readFileSync(path.join(folder, f)))),
  );
  const root = path.join(__dirname, '..');
  const files = [
    ...new Set(
      ['index.html', 'admin.html'].flatMap(h =>
        [...fs.readFileSync(path.join(root, h), 'utf8').matchAll(/<script src="([^"?]+)/g)].map(m => m[1]),
      ),
    ),
  ].filter(f => !DATA.includes(f));
  /* game.js is made from the files in src, and says where each one starts */
  const pieceAt = (file, source) => {
    const starts = [...source.matchAll(/^ *\/\/ (src\/[\w/-]+\.js)$/gm)];
    return at => starts.findLast(m => m.index <= at)?.[1] || file;
  };
  const rows = {};
  const missed = [];
  let [reached, total] = [0, 0];
  for (const f of files) {
    const source = fs.readFileSync(path.join(root, f), 'utf8');
    const list = functionsIn(source);
    const piece = pieceAt(f, source);
    list.forEach(([name, line, start, end], i) => {
      const from = piece(start);
      const hit = all.has(`${f}#${i}`);
      const row = (rows[from] ||= { functions: 0, reached: 0 });
      row.functions++;
      total++;
      if (hit) {
        row.reached++;
        reached++;
      } else missed.push({ size: end - start, where: from === f ? `${f}:${line}` : from, name });
    });
  }
  for (const r of Object.values(rows)) r.share = `${Math.round((r.reached / r.functions) * 100)}%`;
  console.table(rows);
  console.log('The biggest functions that no test has used:');
  for (const m of missed.sort((a, b) => b.size - a.size).slice(0, 25)) console.log(`  ${m.where} ${m.name}`);
  const share = (reached / total) * 100;
  console.log(
    `\nThe tests reach ${reached} of ${total} functions: ${share.toFixed(1)}%. They have to reach ${LEAST}%.`,
  );
  if (share < LEAST) process.exitCode = 1;
};
module.exports = { count, listen };
if (require.main === module) report(process.argv[2]);

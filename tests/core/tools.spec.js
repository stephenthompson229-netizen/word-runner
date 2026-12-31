/* DO THE SMALL TOOLS WORK? These test src/core/tools.js. */
const assert = require('assert/strict');
const { test } = require('@playwright/test');
const { CORE } = require('./kit.js');
const { mmss, esc, hash, shuffle, plural, secsWord, shade } = CORE;

test('times are written as a clock shows them', () => {
  assert.deepEqual([0, 59, 60, 657, 657.9, 3600].map(mmss), ['0:00', '0:59', '1:00', '10:57', '10:57', '60:00']);
});
test('one is not many', () => {
  assert.deepEqual([plural(1, 'block'), plural(2, 'block'), plural(0, 'block')], ['1 block', '2 blocks', '0 blocks']);
  assert.deepEqual([secsWord(1.2), secsWord(2), secsWord(0.1)], ['1 second', '2 seconds', '1 second']);
});
test('a name that somebody types cannot become part of the page', () => {
  assert.doesNotMatch(esc(`<img src=x onerror="alert('hi')">&`), /[<>"']|&(?!#)/);
});
test('a question keeps the same short name for ever, because a save has only that', () => {
  /* worked out by another program, from the rule. If these change, everybody forgets every answer. */
  assert.deepEqual([hash(''), hash('a'), hash('word runner')], ['ztntfp', '1r9wi7g', 'ic72n1']);
});
test('shuffling keeps everything, and every place is possible', () => {
  const was = [1, 2, 3, 4];
  const first = new Set();
  for (let i = 0; i < 200; i++) {
    const now = shuffle([...was]);
    first.add(now[0]);
    assert.deepEqual([...now].sort(), was);
  }
  assert.equal(first.size, 4);
});
test('the shaded side of a colour is darker', () => {
  assert.equal(shade('#ffffff'), '#d1d1d1');
  assert.equal(shade('#000000'), '#000000');
});

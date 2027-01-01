/* IS THE SHOP FAIR, AND DOES EACH CHALLENGE OPEN ON TIME? */
const assert = require('assert/strict');
const { test } = require('../test.js');
const { challengesWith, mine, tour } = require('../moves.js');
const { SAVES } = require('./kit.js');

test('the shop never sells without points, and takes the right price once', async ({ game }) => {
  const x = SAVES.find(x => x.who === 'new'),
    p = await game.open({ save: JSON.stringify(x.save) });
  const all = pts =>
    p.evaluate(async pts => {
      const r = WR.S().runners[WR.S().active],
        out = [];
      for (const tab of ['#tab-train', '#tab-race', '#tab-shoes', '#tab-kit']) {
        r.pts = pts;
        WR.go('shop');
        const t = document.querySelector(tab);
        if (!t) continue;
        t.click();
        for (const k of ['train', 'shoe', 'design', 'vest', 'short', 'glass', 'hat', 'fuel']) {
          const b = document.querySelector(`#shelves [data-k="${k}"]:not([disabled])`);
          if (!b || k === 'train') continue;
          r.pts = pts;
          b.click();
          out.push([k, b.dataset.id, pts - r.pts]);
        }
      }
      return out;
    }, pts);
  const was = await mine(p);
  for (const [k, id, paid] of await all(0)) assert.ok(paid <= 0, `${k} ${id} was sold for points that were not there`);
  const now = await mine(p);
  for (const k of ['vests', 'shorts', 'tier', 'glasses', 'hats', 'designs']) assert.deepEqual(now[k], was[k], k);
  const paid = Object.fromEntries((await all(1000)).map(([k, id, n]) => [k, n])),
    cost = await p.evaluate(() => ({ kit: KIT_COST, extra: EXTRA_COST, shoe: SHOES[1].cost }));
  assert.equal(paid.vest, cost.kit);
  assert.equal(paid.short, cost.kit);
  assert.equal(paid.glass, cost.extra);
  assert.equal(paid.shoe, cost.shoe);
});

test('new challenges open on time, and nothing breaks just before or after', async ({ game }) => {
  for (const [at, open] of [
    ['2026-12-30T18:59:00Z', ''],
    ['2026-12-30T19:01:00Z', 'steam'],
    ['2026-12-30T23:58:00Z', 'steam'],
    ['2026-12-31T00:01:00Z', 'steam horse'],
    ['2026-12-31T11:58:00Z', 'steam horse'],
    ['2026-12-31T12:01:00Z', 'steam horse tube'],
    ['2027-01-01T00:01:00Z', 'steam horse tube'],
    ['2027-01-01T08:59:00Z', 'steam horse tube'],
    ['2027-01-01T09:01:00Z', 'steam horse tube swim'],
    ['2027-01-02T08:59:00Z', 'steam horse tube swim'],
    ['2027-01-02T09:01:00Z', 'steam horse tube swim bus'],
    ['2027-03-28T01:30:00Z', 'steam horse tube swim bus'],
  ]) {
    const p = await game.open({ at });
    await p.runner(20, { train: { steam: 0, horse: 0, tube: 0, swim: 0, bus: 0 }, horseTop: undefined, streak: null });
    await tour(p, at);
    const ready = await challengesWith(p, k => `[data-k=${k}]:not([disabled])`);
    const has = ['steam', 'horse', 'tube', 'swim', 'bus'].filter(k => ready.includes(k)).join(' ');
    assert.equal(has, open, at);
    await p.done();
  }
});

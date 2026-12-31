/* ARE AWARDS, STREAKS AND OUTFITS GIVEN WHEN THEY SHOULD BE? These test src/core/awards.js, looks.js and opening.js. */
const assert = require('assert/strict');
const { test } = require('@playwright/test');
const { CORE, CHALLENGE, SETTINGS } = require('./kit.js');
const { newRunner, today, won, nextAward, streakNow, bestStreak, nextGift, weekOf, newColours, beaten, nextRecord } =
  CORE;
const { PRIZES, hasPrize, howTo, wearAll, wearsAll, look, trophyOf, MASTER_CH, MASTER_PRIZES, masterPrize, opensAt } =
  CORE;
const { AWARDS, RECORDS, STREAK } = SETTINGS;

const racing = (...times) => {
  const r = newRunner('Tester');
  r.races = times.map((t, i) => ({ id: 'race' + i, c: 'x', t, at: i + 1 }));
  return r;
};

test('an award is won by running faster than its time, and not by equalling it', () => {
  for (const [i, a] of AWARDS.entries()) {
    assert.equal(won(racing(a.t)).includes(a), false, `exactly ${a.t}`);
    assert.ok(won(racing(a.t - 1)).includes(a), `one second under ${a.t}`);
    assert.equal(won(racing(a.t - 1)).length, i + 1, 'and everything before it has been won too');
  }
  assert.equal(nextAward(racing()), AWARDS[0]);
  assert.equal(nextAward(racing(AWARDS.at(-1).t - 1)), undefined);
});

test('the next age group record is the slowest one that is still unbeaten', () => {
  const slowest = Math.max(...RECORDS.map(x => x.t));
  const fastest = Math.min(...RECORDS.map(x => x.t));
  assert.equal(beaten(slowest).length, 0);
  assert.equal(nextRecord(slowest + 100).t, slowest);
  assert.equal(beaten(fastest - 1).length, RECORDS.length);
  assert.equal(nextRecord(fastest - 1), undefined);
});

test('a streak lasts until a whole day is missed, and the longest one is never lost', () => {
  const on = last => ({ ...newRunner('Tester'), streak: { n: 5, best: 9, last } });
  assert.equal(streakNow(on(today())), 5);
  assert.equal(streakNow(on(today() - 1)), 5, 'there is still time today');
  assert.equal(streakNow(on(today() - 2)), 0);
  assert.equal(bestStreak(on(today() - 50)), 9);
  assert.equal(bestStreak(newRunner('Tester')), 0);
  const week = days => days.map(d => d[1]);
  assert.deepEqual([...week(weekOf(on(today())))], [false, false, true, true, true, true, true]);
  assert.deepEqual([...week(weekOf(newRunner('Tester')))], Array(7).fill(false));
});

test('streak gifts come one after another, on their day', () => {
  for (const [i, q] of STREAK.gifts.entries()) {
    const r = { ...newRunner('Tester'), streak: { n: 1, best: q.day - 1, last: today() } };
    const before = newColours(r).length;
    assert.ok(nextGift(r).day <= q.day);
    r.streak.best = q.day;
    assert.notEqual(nextGift(r), q, `gift ${i + 1}`);
    if (q.slot === 'colour') assert.ok(newColours(r).length > before);
  }
});

test('every outfit belongs to its own trophy, says how to win it, and can be worn', () => {
  for (const a of PRIZES) {
    const r = newRunner('Tester');
    assert.equal(hasPrize(r, a), false, `${a.n}: nobody starts with it`);
    if (a.master) r.train[a.master + '2'] = 1;
    else if (trophyOf(a)) r.train[trophyOf(a)] = 1;
    else r.races = racing(a.t - 1).races;
    assert.equal(hasPrize(r, a), true, a.n);
    assert.ok(howTo(a).length > 5 && !/undefined/.test(howTo(a)), a.n);
    assert.equal(wearsAll(r, a), false);
    wearAll(r, a);
    assert.equal(wearsAll(r, a), true, a.n);
    const l = look(r);
    for (const part of ['vest', 'shorts', 'socks']) assert.ok(l[part], `${a.n}: ${part} can be drawn`);
    assert.ok(l.hat && l.hat.style && l.glasses && l.glasses.style, `${a.n}: the hat and glasses can be drawn`);
  }
});

test('every challenge has a master level with a prize of its own', () => {
  assert.deepEqual(Object.keys(MASTER_CH).sort(), Object.keys(CHALLENGE).sort());
  for (const k of Object.keys(MASTER_CH)) assert.equal(masterPrize(k).master, k);
  const ids = MASTER_PRIZES.flatMap(a => [a.vest, ...Object.values(a.kit)].map(x => x.id));
  assert.equal(new Set(ids).size, ids.length, 'no two things have the same id');
});

test('a challenge with only a date opens at midnight on the phone, and one with a time opens at that moment', () => {
  assert.equal(opensAt({ from: '2026-07-04' }), new Date(2026, 6, 4).getTime());
  assert.equal(opensAt({ from: '2026-07-04T12:00:00Z' }), Date.parse('2026-07-04T12:00:00Z'));
});

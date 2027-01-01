/* WHAT EACH CHALLENGE NEEDS
   Goals: [what to do, how it is going, share done from 0 to 1]. The same rule is on the picture and in the list under the description. */
import { mmss, secsWord } from '../core/tools.js';
import { me } from '../core/save.js';
import { best, fitness, kitSaves, perKm, profileOf, shellsOf } from '../core/fitness.js';
import { secs } from '../core/awards.js';
import { blk } from '../pages/moving.js';
import { offOf, oneDay, saleBar, saleTag } from '../pages/today.js';
import { campOpen } from './camp/page.js';
import { MASTER_CH } from '../core/master.js';
import { forTries, triesLine } from './tries.js';

export const fastGoal = r => {
  const b = best(r.races),
    ok = campOpen(r);
  return [
    `Break ${minutes(GOAL / 60)} in a 5k parkrun`,
    !b
      ? 'You have not raced yet'
      : ok
        ? `Done. Your best is ${mmss(b.t)}`
        : `Your best is ${mmss(b.t)}. Find ${secs(Math.floor(b.t - GOAL) + 1)} more`,
    ok ? 1 : b ? Math.max(0.03, Math.min(0.97, (START_TIME - b.t) / (START_TIME - GOAL))) : 0,
  ];
};
export const blockGoals = (r, top = TRAIN_MAX) =>
  TRAINING.map(t => {
    const n = Math.min(top, r.train[t.id]);
    return [
      `${top} blocks of ${t.name.replace('Long', 'long').replace('Lactate', 'lactate')}`,
      n >= top ? 'Done' : `${blk(n)} of ${top} blocks done`,
      n / top,
    ];
  });
export const LOCK =
    '<svg viewBox="0 0 24 26" aria-hidden="true"><path d="M6 12V8a6 6 0 0 1 12 0v4" fill="none" stroke="currentColor" stroke-width="3"/><rect x="3" y="11" width="18" height="13" rx="3" fill="currentColor"/></svg>',
  TICK =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="4"/></svg>';
/* state: what stands between this runner and the start line */
export const chState = (r, q) =>
  q.did ? 'done' : !q.open ? 'locked' : q.paid ? 'paid' : r.pts < q.cost ? 'short' : 'ready';
/* the label for a challenge that has been won */
export const COMPLETE = `<span class="complete">${TICK}Complete</span>`;
export const chPic = (r, q, pic) => {
  const k = chState(r, q),
    tries = triesLine(r, q.id + (q.flat ? '2' : '')),
    [head, line] = {
      locked: [`${LOCK} Locked`, q.rule],
      short: [`${TICK} Unlocked`, `You need ${q.cost - r.pts} more points`],
      ready: [`${TICK} Unlocked`, `Ready to start: ${forTries(q.cost)}`],
      paid: [`${TICK} Unlocked`, tries],
      done: [`${TICK} Complete`, tries],
    }[k];
  return `<span class="chPic ${k}">${pic}${q.flat ? '' : saleTag(r, q.id)}<span class="chTag"><b>${head}</b><span>${line}</span></span></span>`;
};
/* what a challenge is worth to this runner: the seconds it takes off their 5k, whether or not they have done it yet */
export const chGain = (r, k) => {
  const [a, b] = chPair(r, k);
  return a.T - b.T;
};
/* what they already have from it, which for the beach run depends on the shells */
export const chHas = (r, k) => fitness(r, { ...r.train, [k]: 0 }) - fitness(r);
export const BUILDS = [
    ['vo2', 'VO2 max'],
    ['lt', 'Threshold pace'],
    ['base', 'Aerobic base and endurance'],
  ],
  buildsList = k => {
    const l = BUILDS.filter(b => BUILD.of[k][b[0]] >= 0.2)
      .sort((a, b) => BUILD.of[k][b[0]] - BUILD.of[k][a[0]])
      .map(b => (b[0] === 'base' ? 'endurance' : b[0] === 'lt' ? 'threshold pace' : b[1]));
    return l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0];
  };
const pips = (n, of) =>
  `<span class="dots" aria-hidden="true">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
/* the runner's fitness without this challenge and with it. Once some beach shells are won, it is from now to all four. */
/* every finish time that goes with a saving is worked out here, so that they always agree: a flat course in good weather, wearing the runner's own shoes and kit, like the 5k in the race estimates.
   gain: the seconds saved. done: whether the runner already has them. Gives [seconds in words, time before, time after]. */
export const flatTime = r => Math.round(fitness(r) - kitSaves(r)),
  gainTimes = (r, gain, done) => {
    const n = Math.max(1, Math.round(gain)),
      now = flatTime(r);
    return [secsWord(n), mmss(done ? now + n : now), mmss(done ? now : now - n)];
  };
const FLAT =
  'On a flat course in good weather, in your shoes and kit. Food, a pacer and good rhythm make you faster still.';
const chPair = (r, k) => {
  const as = v => profileOf(k === 'beach' ? { ...r, beachTop: v ? 1e6 : 0 } : { ...r, train: { ...r.train, [k]: v } }),
    n = shellsOf(r),
    part = k === 'beach' && n && n < BEACH.shells.length;
  return [part ? profileOf(r) : as(0), as(1)];
};
/* how hard it is to win: dots and a word. level: 0, or 1 for the master level */
export const ratingOf = (k, level = 0) => {
  const n = CHALLENGE[k].rating[level];
  return `<span class="rating r${n}">${pips(n, 5)}<b>${RATINGS[n - 1]}</b></span>`;
};
export const hardLine = (k, level) => `<p class="hard"><span>How hard it is</span>${ratingOf(k, level)}</p>`;
/* the panel that sells a challenge: in the shop, and at the top of the page before the start */
export const chBuilds = (r, k, practice) => {
  const q = BUILD.of[k],
    n = shellsOf(r),
    did = k === 'beach' ? n === BEACH.shells.length : !!r.train[k],
    [a, b] = chPair(r, k),
    [secs, t1, t2] = gainTimes(r, a.T - b.T, did);
  const rows = [
    ['VO2 max', a.vo2.toFixed(1), b.vo2.toFixed(1), 'More oxygen for your legs'],
    ['Threshold pace per km', perKm(a.lt), perKm(b.lt), 'Hold a fast pace for longer'],
    ['Endurance score', a.endurance, b.endurance, 'Stay strong to the finish'],
  ].filter(x => x[1] !== x[2]);
  return `${saleBar(r, k)}<div class="builds"><h3>${did ? 'What this challenge is worth to you' : practice ? 'What you can win in the real challenge' : CHALLENGE[k].when || 'Finish it and you get'}</h3><p class="bigWin"><b>${secs} faster</b><span>over 5k, for good: ${t1} <i aria-hidden="true">→</i><span class="sr">to</span> <b>${t2}</b></span></p><p class="small" style="margin:4px 0 10px">${FLAT}</p><ul class="ups">${rows.map(([name, x, y, why]) => `<li><span><b>${name}</b><small>${why}</small></span><span class="up">${x} <i aria-hidden="true">→</i><span class="sr">to</span> <b>${y}</b></span></li>`).join('')}</ul>
  <ul class="wins">${CHALLENGE[k]
    .wins(me())
    .map(x => `<li>${TICK}<span>${x}</span></li>`)
    .join('')}</ul><p>${q.why}</p></div>`;
};
/* the same in a few words, for the suggestion on the Run page */
export const chChips = (r, k) => {
  const [a, b] = chPair(r, k),
    big = k.endsWith('2') && MASTER_CH[k.slice(0, -1)];
  return `<ul class="chips" aria-label="What you can win"><li>${secsWord(a.T - b.T)} faster over 5k</li>${b.vo2 - a.vo2 >= 0.1 ? `<li>VO2 max +${(b.vo2 - a.vo2).toFixed(1)}</li>` : ''}${b.endurance > a.endurance ? `<li>Endurance +${b.endurance - a.endurance}</li>` : ''}<li>${big ? big.trophy : CHALLENGE[k].wins(me())[0]}</li></ul>`;
};
/* before and after, for the page at the end of a challenge. p is the profile from before it */
export const chTable = (p, r) => {
  const now = profileOf(r),
    [, t1, t2] = gainTimes(r, p.T - now.T, true);
  return `<table><tr><th>Your fitness</th><th>Before</th><th>Now</th></tr>${[
    ['5k time on a flat course', t1, t2],
    ['VO2 max', p.vo2.toFixed(1), now.vo2.toFixed(1)],
    ['Threshold pace per km', perKm(p.lt), perKm(now.lt)],
    ['Endurance score', p.endurance, now.endurance],
  ]
    .map(
      ([n, a, b]) => `<tr><td>${n}</td><td class="t">${a}</td><td class="t">${a === b ? b : `<b>${b}</b>`}</td></tr>`,
    )
    .join('')}</table>`;
};
export const chNeeds = (r, q) => {
  const k = chState(r, q);
  if (k === 'done') return '';
  const row = ([what, how, share], i) =>
    `<li class="${share >= 1 ? 'ok' : ''}"><i>${share >= 1 ? TICK : i + 1}</i><span><b>${what}</b><small>${how}</small>${share < 1 ? `<span class="meter"><i style="width:${share * 100}%"></i></span>` : ''}</span></li>`;
  return `<div class="needs"><h3>${k === 'locked' ? 'What you need to unlock it' : 'Unlocked! What you need to start'}</h3><ul>${[...q.goals, [`${q.cost} points to enter${!q.flat && offOf(r, q.id) ? `, ${offOf(r, q.id)}% off${oneDay() ? ' today' : ''}` : ''}`, q.paid ? 'Already paid' : r.pts >= q.cost ? `You have ${r.pts}` : `You have ${r.pts}. Earn ${q.cost - r.pts} more by answering questions`, q.paid ? 1 : Math.min(1, r.pts / q.cost)]].map(row).join('')}</ul></div>`;
};

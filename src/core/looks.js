/* WHAT A RUNNER WEARS, and how they look when they are drawn. */
import { shade } from './tools.js';
import { sessions } from './fitness.js';
import { PRIZES, streakItem } from './awards.js';

export const PARTS = [
  ['vest', 'Vest'],
  ['short', 'Shorts'],
  ['sock', 'Socks'],
  ['hat', 'Hat'],
  ['glass', 'Sunglasses'],
];
export const pieceOf = (a, k) => (k === 'vest' ? a.vest : a.kit[k]),
  prizeFor = (k, id) => {
    const a = id && PRIZES.find(x => pieceOf(x, k).id === id);
    return a ? pieceOf(a, k) : streakItem(k, id);
  };
export const wearAll = (r, a) => PARTS.forEach(([k]) => (r[k] = pieceOf(a, k).id)),
  wearsAll = (r, a) => PARTS.every(([k]) => r[k] === pieceOf(a, k).id);
export const winsOf = a => (a.kit ? `the ${a.outfit} outfit` : `the ${a.vest.name} vest`);
const extraOf = (k, id, col) => {
  const p = prizeFor(k, id);
  return id && { style: p ? p.style : id, c: p ? p.c : col };
};
export const look = r => ({
  vest:
    [...VESTS, ...AWARDS.map(a => a.vest), ...PRIZES.map(a => a.vest)].find(v => v.id === r.vest) ||
    streakItem('vest', r.vest),
  wrist: streakItem('wrist', r.wrist),
  ear: streakItem('ear', r.ear),
  pack: streakItem('pack', r.pack),
  shorts: SHORTS.find(v => v.id === r.short) || prizeFor('short', r.short),
  socks: prizeFor('sock', r.sock),
  tier: r.tier,
  shoe: r.shoe,
  design: DESIGNS.find(d => d.id === r.design) || streakItem('design', r.design),
  glasses: extraOf('glass', r.glass, r.glassC || EXTRA_COLOURS[0][0]),
  hat: extraOf('hat', r.hat, r.hatC || EXTRA_COLOURS[2][0]),
  fit: Math.min(1, sessions(r) / 27),
  ...(r.body || {}),
  skinD: r.body && shade(r.body.skin),
});

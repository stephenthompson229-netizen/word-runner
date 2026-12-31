/* AWARDS AND STREAKS: what a runner has won, what comes next, and the days in a row. */
import { mmss } from './tools.js';
import { trophyOf } from './opening.js';
import { today } from './saves.js';
import { MASTER_PRIZES } from './master.js';

export const shownTo = r => (Number.isInteger(r.shown) ? r.shown : AWARDS.findIndex(a => a.t === 690));
/* an award is won by the first race under its time, so it is worked out from the saved races */
export const wonBy = (r, a) => r.races.find(x => x.t < a.t),
  won = r => AWARDS.filter(a => wonBy(r, a)),
  nextAward = r => AWARDS.find(a => !wonBy(r, a));
export const medalSvg = (a, on) => {
  const [, l, d] = a.medal;
  return `<svg viewBox="0 0 60 78" aria-hidden="true">${on ? `<path d="M12 0h14l10 34H24z" fill="${a.vest.c}" stroke="#24102f"/><path d="M48 0H34L24 34h12z" fill="${a.vest.d}" stroke="#24102f"/>` : '<path d="M12 0h14l10 34H24zM48 0H34L24 34h12z" fill="#fff" stroke="#8d7599" stroke-dasharray="3 3"/>'}<circle cx="30" cy="52" r="23" fill="${on ? l : '#fff'}" stroke="${on ? d : '#8d7599'}" stroke-width="3" ${on ? '' : 'stroke-dasharray="4 4"'}/><text x="30" y="${a.n % 1 ? 57.5 : 62}" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="${a.n % 1 ? 16 : 28}" fill="${on ? '#24102f' : '#5f4d69'}">${shortTime(a.n)}</text></svg>`;
};

/* real age group world records. Every runner can chase all of them, whatever their own age or gender. The next one is the slowest still unbeaten. */
export const beaten = t => RECORDS.filter(x => t < x.t).sort((a, b) => a.t - b.t),
  nextRecord = t => RECORDS.filter(x => !(t < x.t)).sort((a, b) => b.t - a.t)[0];
export const recName = x => `${x.sex === 'W' ? 'women' : 'men'} aged ${x.ages}`,
  secs = n => {
    n = Math.max(1, Math.round(n));
    return n < 60 ? `${n} ${n === 1 ? 'second' : 'seconds'}` : mmss(n);
  };
/* training streaks. r.streak is { n: days in a row, best: the longest ever, last: the last day played, counted from 1970 in the player's own time zone }.
   Items depend on the longest streak, so they are never lost. */
export const bestStreak = r => (r.streak ? r.streak.best : 0),
  streakNow = r => (r.streak && today() - r.streak.last <= 1 ? r.streak.n : 0);
export const streakItem = (slot, id) => (id ? STREAK.gifts.find(q => q.slot === slot && q.id === id) : undefined),
  hasGift = (r, q) => bestStreak(r) >= q.day,
  nextGift = r => STREAK.gifts.find(q => !hasGift(r, q));
export const newColours = r => STREAK.gifts.filter(q => q.slot === 'colour' && hasGift(r, q)).flatMap(q => q.colours);
/* the last seven days, ending with today, as [letter, played] */
export const weekOf = r => {
  const now = today(),
    s = r.streak;
  return Array.from({ length: 7 }, (_, i) => {
    const d = now - 6 + i;
    return ['TFSSMTW'[((d % 7) + 7) % 7], !!s && d <= s.last && d > s.last - s.n];
  });
};

/* two copies of a runner: the one played last knows the streak, and the longest counts from either */
/* r.dq: questions answered on each of the last eight days, as day -> [right first time, answered]. The day is the player's own date (today). */

export const PRIZES = [
    ...inOrder('shop').flatMap(k => CHALLENGE[k].prize || []),
    ...AWARDS.filter(a => a.kit),
    ...MASTER_PRIZES,
  ],
  hasPrize = (r, a) => (a.master ? !!r.train[a.master + '2'] : trophyOf(a) ? !!r.train[trophyOf(a)] : !!wonBy(r, a)),
  howTo = a =>
    a.master
      ? `Win the master level of ${CHALLENGE[a.master].name}`
      : trophyOf(a)
        ? CHALLENGE[trophyOf(a)].how
        : `Break ${minutes(a.n)}`;

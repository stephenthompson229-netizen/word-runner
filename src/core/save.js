/* SAVING
   Every runner is one record. rev goes up with each save, so the newest copy wins; race results from both copies are kept. */
import { KEY } from './tools.js';
import { today } from './saves.js';
import { keyOf, queue } from '../online/saving.js';

export let S = { v: 1, active: null, runners: {}, friends: {}, gone: {}, mute: false },
  dirty = new Set(),
  timer = 0,
  busy = false,
  cloudNote = 'Saved on this device.';
export const setTimer = v => (timer = v);
export const setBusy = v => (busy = v);
export const setCloudNote = v => (cloudNote = v);
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  if (s && s.v === 1) S = { ...S, ...s };
} catch {}
/* the real results in settings.js go on every board; a higher rev there replaces the saved copy */
for (const p of REAL)
  if ((delete S.friends[p.was], p.off)) delete S.friends[p.id];
  else if (!S.gone[p.id] && !(S.friends[p.id] && S.friends[p.id].rev >= p.rev))
    S.friends[p.id] = {
      v: 1,
      friend: true,
      real: true,
      id: p.id,
      fid: p.fid,
      rev: p.rev,
      name: p.name,
      races: p.results
        .trim()
        .split(/,\s*/)
        .map((l, i) => {
          const [d, c, t] = l.split(' '),
            [m, s] = t.split(':');
          return { id: 'real' + i, c, t: m * 60 + +s, at: Date.parse(d + '-02T12:00Z') + i };
        }),
    };
export const me = () => S.runners[S.active];
/* friends are results pasted in from codes. They are saved beside the runners but cannot be played.
   One marked real holds somebody's true parkrun results: only its Remove button clears it, not a reset. */
export let noSave = false,
  online = false,
  settled = false;
export const setOnline = v => (online = v);
export const setSettled = v => (settled = v); // noSave: this browser refused to keep the save. settled: it is known whether online saving is there.
export const local = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
    noSave = false;
  } catch {
    noSave = true;
  }
};
/* ask the browser not to tidy the save away. Firefox would show a question, so it is left alone there. */
export const holdOn = () => {
  try {
    if (!/firefox/i.test(navigator.userAgent)) navigator.storage.persist().catch(() => {});
  } catch {}
};
export const save = r => {
  if (r) {
    r.rev++;
    dirty.add(r.id);
    if (S.runners[r.id]) keyOf(r.id);
  }
  local();
  queue();
};

/* counts today, once. Gives back what to celebrate, or null when today is already counted. */
export const countDay = r => {
  const now = today(),
    s = r.streak;
  if (s && s.last === now) return null;
  if (s && s.last === now + 1) return null; /* travelled west, so it is still yesterday here */
  const n = s && s.last === now - 1 ? s.n + 1 : 1,
    was = s ? s.best : 0;
  r.streak = { n, best: Math.max(was, n), last: now };
  const gift = n > was ? STREAK.gifts.find(q => q.day === n) : undefined,
    points = gift || n === 1 ? 0 : STREAK.points;
  r.pts += points;
  r.earned += points;
  save(r);
  return { n, gift, points, back: n === 1 && was > 0 };
};

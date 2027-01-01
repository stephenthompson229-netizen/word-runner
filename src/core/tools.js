/* SMALL TOOLS that every other file uses. This file uses nothing itself. */
export const $ = id => document.getElementById(id);
export const esc = s => String(s).replace(/[&<>"']/g, m => '&#' + m.charCodeAt(0) + ';');
export const mmss = t => {
  t = Math.floor(t);
  return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
};
/* the time on the clock, so many seconds after `start`, which is in minutes after midnight: 2:41 */
export const dayTime = (start, secs) => {
  const m = Math.floor(start + secs / 60 + 1e-6);
  return `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')}`;
};
export const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const pickOne = a => a[Math.floor(Math.random() * a.length)];
export const day = d => {
  const x = new Date(d),
    o = { day: 'numeric', month: 'short' };
  if (x.getFullYear() !== new Date().getFullYear()) o.year = 'numeric';
  return x.toLocaleDateString('en-GB', o);
};

/* ---------- questions ---------- */
export const hash = s => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
};

export const KEY = 'word-runner-save';

export const shade = h =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(parseInt(h.slice(i, i + 2), 16) * 0.82)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');

export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export const secsWord = n => {
  n = Math.max(1, Math.round(n));
  return `${n} ${n === 1 ? 'second' : 'seconds'}`;
};

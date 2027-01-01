/* THE PRIME QUESTION: the badge, and the celebration for winning it. The question is in settings.js (PRIME), and its card on the Run page in src/pages/prime.js. */
import { TAU, box, burst, calm, disc, drawRunner, fit, rnd, star } from '../drawing/art.js';
import { OLY_TEXT } from '../challenges/olympic/race.js';

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43];
/* a gold badge with the number on it, and a dot round the edge for each prime number that was tried. won: false is a grey one. */
const drawPrimeBadge = (c, x, y, r, won) => {
  c.save();
  c.translate(x, y);
  disc(c, 0, 0, r, won ? '#8f5f00' : '#8f8599');
  disc(c, 0, 0, r * 0.95, won ? '#ffcf4a' : '#cfc6d6');
  disc(c, 0, 0, r * 0.76, won ? '#3a1a6e' : '#aaa0b4');
  PRIMES.forEach((_, i) => {
    const a = (i / PRIMES.length) * TAU - TAU / 4;
    disc(c, Math.cos(a) * r * 0.855, Math.sin(a) * r * 0.855, r * 0.05, won ? '#3a1a6e' : '#8f8599');
  });
  star(c, 0, -r * 0.44, r * 0.2, won ? '#eaff3d' : '#cfc6d6');
  OLY_TEXT(c, String(PRIME.number), 0, r * 0.2, r * 0.58, '#fff', r * 1.3);
  OLY_TEXT(c, 'PRIME', 0, r * 0.54, r * 0.3, won ? '#ffcf4a' : '#f0ecf3', r);
  c.restore();
};
const badges = {};
export const primeBadge = won => {
  if (!badges[won]) {
    const v = document.createElement('canvas');
    v.width = v.height = 240;
    drawPrimeBadge(v.getContext('2d'), 120, 120, 112, won);
    const u = v.toDataURL();
    /* drawn again next time if the letters have not arrived yet */
    if (!document.fonts.check('800 20px "Barlow Condensed"')) return `<img src="${u}" alt="">`;
    badges[won] = u;
  }
  return `<img src="${badges[won]}" alt="">`;
};
export const drawPrimeShow = (cv, t, name, look) => {
  const { c, w, h } = fit(cv),
    mid = w / 2,
    big = Math.min(1.9, w / 230, h / 360),
    floor = h * 0.77, // the words go under it
    R = Math.min(w * 0.24, h * 0.17),
    by = h * 0.27;
  const sky = c.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#1b0f4a');
  sky.addColorStop(1, '#7a3fc4');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  /* prime numbers float up behind everything */
  for (let i = 0; i < 26; i++) {
    const y = h - ((rnd(i) * h + t * (22 + rnd(i + 9) * 34)) % (h + 60)) + 30;
    c.globalAlpha = 0.28 + rnd(i + 3) * 0.3;
    OLY_TEXT(c, String(PRIMES[i % PRIMES.length]), rnd(i + 20) * w, y, 22 + rnd(i + 5) * 26, '#d9c2ff');
  }
  c.globalAlpha = 1;
  for (let i = 0; i < 4 && !calm; i++) {
    const k = (t * 0.55 + i * 0.25) % 1,
      n = Math.floor(t * 0.55 + i * 0.25);
    burst(
      c,
      w * (0.12 + rnd(n * 4 + i) * 0.76),
      h * (0.1 + rnd(n + i * 7) * 0.4),
      2,
      k,
      62,
      1,
      '#eaff3d',
      '#ffcf4a',
      14,
      0,
    );
  }
  c.globalAlpha = 1;
  box(c, 0, floor, w, h, '#2b1658');
  disc(c, mid, floor + 6, 92 * big, '#ffcf4a', 15 * big);
  disc(c, mid, floor, 88 * big, '#fff3c4', 12 * big);
  drawRunner(c, mid, floor + 2, big * 0.95, t * 3, look, 'win');
  const land = Math.min(1, t / 0.7);
  drawPrimeBadge(c, mid, by - (1 - land) ** 2 * h * 0.6, R * (1 + Math.sin(t * 3) * 0.02), true);
  OLY_TEXT(c, `${name}, ${PRIME.name}`, mid, Math.max(34, by - R - 16), 40, '#fff', w - 30, '#24102f');
};

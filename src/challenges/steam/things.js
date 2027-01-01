/* WHAT IS IN THE WAY in the steam train race, and what the weather does: bogs, sheep, golden whistles, rain, wind, and the platform at the end. The rules for them are in race.js. */
import { box, disc, limb, rnd, star } from '../../drawing/art.js';
import { drawBunting, drawSheep } from '../horse/race.js';

/* a bog in the bottom of a dip. x0 and x1: its edges. hit: seconds since somebody ran into it, or nothing */
const drawBog = (c, x0, x1, y, s, t, hit) => {
  const m = (x0 + x1) / 2,
    r = (x1 - x0) / 2;
  disc(c, m, y + 6 * s, r + 9 * s, '#3b2a1c', 12 * s);
  disc(c, m, y + 4 * s, r, '#6a4a2c', 9 * s);
  disc(c, m - r * 0.3, y + 2 * s, r * 0.4, '#8a6540', 3 * s);
  for (let i = 0; i < 4; i++) {
    const k = (t * 0.7 + i * 0.27) % 1;
    disc(c, m + (i - 1.5) * r * 0.42, y + 3 * s - k * 4 * s, k * 5 * s, '#a07a50');
  }
  for (const d of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const x = m + d * (r + (2 + i * 6) * s);
      limb(c, [x, y + 6 * s], [x + Math.sin(t * 2 + i) * 2, y - (20 + i * 5) * s], 2.6 * s, '#4f7a35');
      disc(c, x + Math.sin(t * 2 + i) * 2, y - (22 + i * 5) * s, 3 * s, '#5b3a22', 6 * s);
    }
  if (hit !== undefined && hit < 0.7)
    for (let i = 0; i < 12; i++) {
      const a = (i / 11) * Math.PI,
        z = hit * 190;
      disc(c, m + Math.cos(a) * z * s, y - Math.sin(a) * z * s * (1.5 - hit * 1.6), 6 * s * (1 - hit), '#6a4a2c');
    }
};
/* the kinds of thing in the way, and how each is drawn. v: the thing. X, Y: where a place on the course is on the screen. */
export const drawThing = (c, v, e, X, Y, s, t) => {
  if (v.kind === 'bog')
    return drawBog(c, X(v.d), X(v.d + v.len), Y(e.ground(v.d + v.len / 2)), s, t, v.hit && e.t - v.hit);
  const k = v.hit ? Math.min(1, (e.t - v.hit) * 1.6) : 0,
    up = Math.sin(k * Math.PI) * 46 * s;
  drawSheep(c, X(v.d), Y(e.ground(v.d)) + 3 - up, 1.25 * s, t * (k && k < 1 ? 4 : 1), v.n);
  if (k && k < 1) for (let i = 0; i < 3; i++) star(c, X(v.d) + (i - 1) * 20, Y(e.ground(v.d)) - up - 44 * s, 5, '#fff');
};
/* rain, and leaves on the wind. rain: from 0 to 1. wind: below 0 is in the runner's face. */
export const drawWeather = (c, w, t, rain, wind) => {
  if (rain > 0.01) {
    c.globalAlpha = rain;
    box(c, 0, 0, w, 430, '#3a466622');
    for (let i = 0; i < 70; i++) {
      const x = (rnd(i) * (w + 80) + wind * 60 * ((t * 1.7 + rnd(i + 7)) % 1)) % (w + 80),
        y = ((t * 1.7 + rnd(i + 7)) % 1) * 440;
      limb(c, [x, y], [x + wind * 9, y + 17], 1.6, '#e3f1ffa8');
    }
    c.globalAlpha = 1;
  }
  if (wind)
    for (let i = 0; i < 16; i++) {
      const z = (t * 0.9 + rnd(i)) % 1,
        x = wind > 0 ? z * (w + 60) - 30 : w + 30 - z * (w + 60),
        y = 120 + rnd(i + 3) * 190 + Math.sin(t * 5 + i) * 12;
      if (i % 2) limb(c, [x, y], [x - wind * 46, y], 2.2, '#ffffff90');
      else disc(c, x, y, 5, ['#e08a2a', '#c9661a', '#9dbb3c'][i % 3], 2.6);
    }
};
/* the platform at Tywyn. x0, x1: its ends on the screen. y: the ground */
export const drawPlatform = (c, x0, x1, y, s, w, t) => {
  const a = Math.max(-20, x0),
    b = Math.min(w + 20, x1);
  if (b <= a) return;
  box(c, a, y - 2, b - a, 24 * s, '#a9a29a');
  box(c, a, y - 2, b - a, 5 * s, '#fff6cf');
  for (let x = x0; x < b; x += 46 * s) if (x > a) limb(c, [x, y + 5 * s], [x, y + 21 * s], 2, '#8b847c');
  for (let i = 0, x = x0; x < b - 150 * s; x += 180 * s, i++)
    if (x > a - 200 * s) drawBunting(c, x, x + 180 * s, y - 196 * s, 9, t, i);
};

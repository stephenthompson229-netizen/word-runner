/* THE NEW YEAR'S SWIM: what happens at the Old Neptune. In time, the landlord is at the door with a drink. Too late, and there is a glass of water on a bench outside. */
import { TAU, box, burst, calm, disc, drawRunner, fit, limb, poly, rnd, star } from '../../drawing/art.js';
import { FOLK, MAJOR, PARKSONGS } from '../../sound/tunes.js';
import { drawBunting } from '../horse/race.js';
import { OLY_TEXT } from '../olympic/race.js';
import { tuPerson } from '../tube/race.js';
import { PUB_DOOR, drawBench, drawDrink, drawGull, drawNeptune } from './beach.js';
import { drawSung, drawSwimMedal } from './sea.js';

/* a pint of ale is for grown-ups. Runners who are children or teenagers get ginger beer. */
export const swimDrink = look => (['child', 'teen'].includes(look.age) ? 'ginger' : 'ale');
const landlord = () => ({
  ...tuPerson(2),
  age: 'older',
  g: 'm',
  shape: 'round',
  beard: 'long',
  style: 'bald',
  hair: '#b9b2ac',
  skin: '#f0c4a4',
  skinD: '#cf9c7c',
  vest: { id: 'swl', c: '#ffffff', d: '#ffffff', style: 'plain', long: true },
  shorts: { id: 'swm', c: '#24304f', d: '#24304f', style: 'plain', long: true },
  hat: null,
  glasses: null,
});
/* the sea behind the beach, with the forts and the wind farm a long way out */
const drawFarSea = (c, w, y, h, t, cols) => {
  const g = c.createLinearGradient(0, 0, 0, y);
  cols.forEach((f, i) => g.addColorStop(i / (cols.length - 1), f));
  c.fillStyle = g;
  c.fillRect(0, 0, w, y);
  for (let i = 0; i < 9; i++) {
    const x = w * (0.52 + i * 0.055),
      a = t * 1.6 + i;
    limb(c, [x, y], [x, y - 26], 1.4, 'rgba(255,255,255,.75)');
    for (let k = 0; k < 3; k++)
      limb(
        c,
        [x, y - 26],
        [x + Math.cos(a + (k * TAU) / 3) * 10, y - 26 + Math.sin(a + (k * TAU) / 3) * 10],
        1.2,
        'rgba(255,255,255,.75)',
      );
  }
  [0.08, 0.13, 0.18, 0.24].forEach(k => {
    const x = w * k;
    [-5, 5].forEach(q => limb(c, [x + q * 0.6, y - 14], [x + q, y], 1.8, '#5a4a5c'));
    box(c, x - 7, y - 25, 14, 12, '#6b5668', 1);
  });
  box(c, 0, y, w, h, '#2b8fb8');
  for (let i = 0; i < 46; i++) {
    const k = Math.sin(t * 4 + i * 2);
    if (k > 0)
      box(c, rnd(i) * w, y + 4 + rnd(i + 50) * (h - 8), 12 + rnd(i) * 16, 1.6, `rgba(255,255,230,${0.75 * k})`);
  }
};
const drawShingle = (c, w, y, h) => {
  box(c, 0, y, w, h, '#e2c48e');
  for (let i = 0; i < 260; i++)
    disc(
      c,
      rnd(i) * w,
      y + 6 + rnd(i + 300) * h,
      2 + rnd(i + 9) * 3,
      ['#b98f5c', '#f4e3bf', '#a9835a', '#d3b07a'][i & 3],
      2,
    );
};

/* TOO LATE. w: how wide the picture is. t: seconds since the pub shut. */
export const drawSwimShut = (c, w, t, look) => {
  const y = 186,
    s = Math.min(1.5, Math.max(1.12, w / 420)),
    px = Math.min(w * 0.34, 210),
    bx = Math.min(w - 92, px + 128 * s + 40);
  drawFarSea(c, w, y, 60, t, ['#4b6fb0', '#f0a877', '#ffdf9a']);
  disc(c, w * 0.86, y - 18, 26, '#fff0b0');
  drawShingle(c, w, y + 44, 200);
  drawNeptune(c, px, 322, s, t, true);
  /* a table on the shingle, a glass of water, and a gull with a chip that somebody left */
  drawBench(c, bx, 384, 1.6);
  drawDrink(c, bx + 22, 334, 1.3, 'water', Math.max(0.2, 1 - t * 0.12));
  drawRunner(c, bx - 56, 392, 1.02, t * 2.4, { ...look, mood: 'weary' }, 'rest');
  const g = Math.sin(t * 5) * 1.5;
  disc(c, bx + 46, 326 + g, 9, '#fff', 6);
  disc(c, bx + 40, 317 + g, 4.6, '#fff');
  limb(c, [bx + 36, 318 + g], [bx + 30, 320 + g], 2.4, '#ffae1a');
  limb(c, [bx + 30, 316 + g], [bx + 28, 325 + g], 2.4, '#ffd76a');
  disc(c, bx + 39, 316 + g, 0.9, '#17131f');
  [44, 49].forEach(k => limb(c, [bx + k, 331 + g], [bx + k, 336], 1.4, '#ffae1a'));
  drawGull(c, w * 0.7 + Math.sin(t) * 30, 70, 0.8, t, 3);
};

/* b: how many beats of the music there have been. words: the ones being sung. */
export const drawSwimParty = (cv, t, name, look, b, won, words) => {
  const q = cv.getBoundingClientRect(),
    { c, w, h } = fit(cv, 640 * Math.max(1, q.height / Math.max(320, q.width) / 1.25)),
    foot = cv.nextElementSibling ? cv.nextElementSibling.offsetHeight : 0,
    fl = h - Math.max(110, ((foot + 40) * h) / Math.max(1, q.height)) - 78,
    mid = w / 2,
    hop = z => Math.abs(Math.sin(z * Math.PI)),
    big = Math.min(1.3, Math.max(1.05, w / 460)),
    by = h * 0.1,
    sea = fl - 190,
    kind = swimDrink(look);
  drawFarSea(c, w, sea, 90, t, ['#3f7fd0', '#f7b27a', '#ffe9b0']);
  disc(c, w * 0.84, sea - 30, 38, 'rgba(255,244,190,.5)');
  disc(c, w * 0.84, sea - 30, 27, '#fff4b8');
  for (let j = 0; j < 4; j++) {
    const u = t / 2.6 + j * 0.27,
      n = Math.floor(u),
      k = u % 1;
    if (k > 0.12)
      burst(
        c,
        w * (0.08 + 0.84 * rnd(n * 7 + j)),
        by + 150 + Math.max(30, sea - by - 230) * rnd(n * 3 + j + 50),
        (k - 0.12) / 0.88,
        58 + 30 * rnd(n + j),
        (n + j) % 4,
        ['#ffd23d', '#ff6a5c', '#7fe0a0', '#ffffff', '#7fd3f5'][(n + j) % 5],
        '#ffcf4a',
        22,
        '',
      );
  }
  drawShingle(c, w, sea + 70, h - sea);
  /* the pub, as big as there is room for, with the landlord at the door */
  const pubY = fl - 84,
    s = Math.max(1, Math.min(1.85, w / 262, (pubY - by - 104) / 158)), // the roofs stay below the big words
    pubX = w > 620 ? mid - 125 : mid - 14 * s; // with room, the runner does not hide the name
  drawNeptune(c, pubX, pubY, s, t);
  {
    const n = Math.max(1, Math.ceil(w / 420));
    for (let i = 0; i < n; i++) drawBunting(c, (i * w) / n, ((i + 1) * w) / n, by + 128, 26, t, i);
  }
  for (let i = 0; i < 3; i++)
    drawGull(c, ((t * 34 + i * 260) % (w + 80)) - 40, by + 158 + i * 24 + Math.sin(t * 2 + i) * 8, 0.8, t, i);
  const wide = Math.min(w * 0.36, 250),
    dance = (x, y, z, i, lk) => {
      const part = Math.floor(b / 8) % 3,
        up = part === 1 ? hop(b) * 8 : hop(b + (i % 2) * 0.5) * 12;
      c.save();
      c.translate(x, y - up);
      c.rotate(part === 2 ? Math.sin((b * Math.PI) / 2 + i) * 0.13 : 0);
      drawRunner(c, 0, 0, z, b * Math.PI + i, lk, part === 1 ? 'run' : Math.floor(b / 2 + i) % 3 ? 'win' : 'rest');
      c.restore();
    };
  /* people from the beach */
  const swimHat = f => ({ style: 'swim', c: f });
  dance(mid - wide * 1.14, fl + 2, big * 0.95, 1, { ...tuPerson(5), hat: swimHat('#ff6fae') });
  dance(mid + wide * 1.16, fl + 4, big * 0.95, 2, { ...tuPerson(10), hat: swimHat('#7be0c8') });
  /* the landlord walks out, and holds out the glass. The runner lifts it up. */
  const LX = mid + wide * 0.42,
    RX = mid - wide * 0.26,
    k = Math.min(1, t / 1.4),
    given = t > 2.6,
    door = pubX + PUB_DOOR * s,
    lx = door + (LX - door) * k;
  c.save();
  c.translate(lx, fl + 6);
  if (k === 1 || LX < door) c.scale(-1, 1); // he looks where he is going, and then at the runner
  drawRunner(
    c,
    0,
    0,
    big * 1.1,
    b * Math.PI,
    landlord(),
    given ? (b % 4 < 2 ? 'win' : 'rest') : k < 1 ? 'run' : 'rest',
  );
  /* his apron */
  {
    const z = big * 1.1;
    box(c, -9 * z, -82 * z, 21 * z, 34 * z, '#17386b', 5 * z);
    box(c, -5 * z, -70 * z, 12 * z, 9 * z, '#24508f', 2 * z);
  }
  c.restore();
  const R = big * 1.24,
    sip = given && b % 8 < 5;
  drawRunner(c, RX, fl + 26, R, b * Math.PI, { ...look, fit: 1 }, given && !sip ? 'win' : 'rest');
  const tall = { child: 0.8, teen: 0.93 }[look.age] || 1,
    kk = Math.max(0, Math.min(1, (t - 1.5) / 1.1)),
    from = [lx - 24 * big, fl - 40 * big],
    to = [RX + 30 * R * tall, fl + 26 - (sip ? 74 : 96) * R * tall];
  if (t > 1.3) {
    const x = from[0] + (to[0] - from[0]) * kk,
      y = from[1] + (to[1] - from[1]) * kk - Math.sin(kk * Math.PI) * 24;
    drawDrink(c, x, y, big * 1.5, kind);
    if (kk === 1 && !calm)
      for (let i = 0; i < 4; i++)
        star(c, x + Math.cos(t * 2 + i * 1.6) * 28, y - 16 + Math.sin(t * 2 + i * 1.6) * 24, 4, '#ffe27a');
  }
  const bw = Math.min(w - 36, 580);
  box(c, mid - bw / 2 - 4, by - 4, bw + 8, 98, '#ffcf4a', 10);
  box(c, mid - bw / 2, by, bw, 90, won ? '#17618f' : '#5b4a6a', 8);
  OLY_TEXT(c, won ? `${name} made it in time!` : 'The New Year’s Swim', mid, by + 60, 50, '#fff', bw - 34, '#0b2440');
  if (won) {
    const fall = Math.max(0, 1 - t / 0.9);
    drawSwimMedal(
      c,
      w > 760 ? mid + bw / 2 + 74 : w - 62,
      (w > 760 ? by + 44 : by + 180) - fall * fall * h,
      w > 760 ? 58 : 44,
      calm ? 1 : Math.cos(t * 1.6),
      true,
    );
  }
  /* a long table with food from the seaside */
  {
    const top = fl + 48,
      n = Math.max(5, Math.round(w / 84));
    box(c, 0, top, w, 9, '#8a5a34');
    box(c, 0, top + 9, w, 40, '#f4f0e6');
    /* dark boards under the table, so that the words on them can be read */
    box(c, 0, top + 49, w, h, '#2b2036');
    for (let i = 0; i * 26 < h - top; i++) limb(c, [0, top + 74 + i * 26], [w, top + 74 + i * 26], 1.6, '#3d2f4a');
    for (let i = 0; i * 44 < w + 30; i++) box(c, i * 44, top + 9, 22, 40, '#2f8dff33');
    for (let i = 0; i < n; i++) {
      const x = (w * (i + 0.5)) / n,
        y = top + 1 - hop(b + i * 0.25) * 4;
      if (i % 3 === 0) {
        /* fish and chips */
        disc(c, x, y - 3, 30, '#fff', 6);
        disc(c, x - 8, y - 10, 17, '#d98f34', 7);
        for (let j = 0; j < 6; j++)
          limb(c, [x + 6 + j * 3, y - 6], [x + 4 + j * 4, y - 17 - (j % 2) * 4], 3.4, '#ffd76a');
        disc(c, x + 22, y - 6, 4, '#7ccf5a');
      } else if (i % 3 === 1) {
        /* oysters with lemon */
        disc(c, x, y - 3, 28, '#cfe8f2', 6);
        [-15, 0, 15].forEach(j => {
          disc(c, x + j, y - 8, 8, '#8b949e', 5);
          disc(c, x + j, y - 9, 5.4, '#f2ece6', 3);
        });
        poly(
          c,
          [
            [x - 8, y - 13],
            [x + 8, y - 13],
            [x, y - 21],
          ],
          '#ffd23d',
        );
      } else {
        /* a stick of rock and an ice cream */
        limb(c, [x - 12, y - 3], [x - 12, y - 28], 6, '#ff5fa2');
        disc(c, x - 12, y - 29, 3.2, '#fff');
        poly(
          c,
          [
            [x + 3, y - 18],
            [x + 17, y - 18],
            [x + 10, y - 1],
          ],
          '#d99a4a',
        );
        disc(c, x + 10, y - 22, 8.4, '#fffbe8');
        limb(c, [x + 12, y - 27], [x + 17, y - 36], 3, '#6b3f22');
      }
    }
  }
  for (let i = 0; i < 60; i++) {
    const y = (rnd(i) * h + t * (50 + rnd(i + 3) * 60)) % h;
    c.save();
    c.translate(rnd(i + 20) * w + Math.sin(t + i) * 14, y);
    c.rotate(t * 3 + i);
    box(c, -4, -2.4, 8, 5, ['#e2321f', '#fff', '#2f8dff', '#ffd23d'][i % 4]);
    c.restore();
  }
  drawSung(c, w, by + 100, words, 25);
};
/* a hornpipe for the race, and a sea shanty for the party */
PARKSONGS.swim = {
  key: 62,
  steps: 202, // as fast as the recorded song, which it stands in for
  lead: 'steel',
  chordal: 'pluck',
  scale: MAJOR,
  chords: '11451145',
  kick: 'x...x...x...x...',
  snare: '....x..x....x.x.',
  hat: 'x.xxx.xxx.xxx.xx',
  low: '1...5...1...5.6.',
  comp: '..x...x...x...x.',
  tune: [
    '5.345.1.3.123.x.',
    '5.345.a.7.6.5...',
    '6.a.6.4.5.a.5.3.',
    '4.5.4.3.2.3.4.2.',
    '5.345.1.3.123.5.',
    'a.b.c.a.5.a.c...',
    '6.c.b.a.6.a.6.4.',
    '5.7.b.7.a---....',
  ],
};
PARKSONGS.swimparty = {
  key: 57,
  steps: 202,
  lead: 'brass',
  chordal: 'pluck',
  scale: FOLK,
  chords: '11751157',
  swing: 0.12,
  kick: 'x...x...x...x...',
  snare: '....x.......x...',
  hat: '..x...x...x...x.',
  low: '1...5...1...5...',
  comp: '..x...x...x...x.',
  tune: [
    '5.5.5.6.5.3.1.3.',
    '5.5.a.a.b.a.5...',
    '4.4.4.5.4.2.7.2.',
    '5.5.6.6.5---....',
    'a.a.a.b.a.5.3.5.',
    'c.c.b.a.b---a...',
    '5.6.5.3.4.3.2.3.',
    '2.4.3.2.1---....',
  ],
};

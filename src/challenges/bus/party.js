/* CATCH THE SCHOOL BUS: the party on the back seat, and the music. */
import { calm, box, disc, drawRunner, fit, limb, poly, rnd, star } from '../../drawing/art.js';
import { MAJOR, PARKSONGS } from '../../sound/tunes.js';
import { drawBunting } from '../horse/race.js';
import { OLY_TEXT } from '../olympic/race.js';
import { tuPerson } from '../tube/race.js';
import { drawBusPass, schoolKid } from './street.js';

/* beat: seconds in one beat */
export const drawBusParty = (cv, t, name, look, beat, won) => {
  const q = cv.getBoundingClientRect(),
    { c, w, h } = fit(cv, 640 * Math.max(1, q.height / Math.max(320, q.width) / 1.25)),
    foot = cv.nextElementSibling ? cv.nextElementSibling.offsetHeight : 0,
    fl = h - Math.max(110, ((foot + 40) * h) / Math.max(1, q.height)) - 30,
    mid = w / 2,
    b = t / beat,
    hop = z => Math.abs(Math.sin(z * Math.PI)),
    big = Math.min(1.35, Math.max(1.05, w / 440)),
    by = h * 0.1,
    jolt = Math.sin(t * 9) * 1.5,
    top = Math.max(by + 190, fl - 440 * big),
    seat = fl - 116 * big;
  box(c, 0, 0, w, h, '#ffc21a');
  c.save();
  c.translate(0, jolt);
  /* the roof, and the big window at the back with the road going away behind it */
  box(c, -10, by - 70, w + 20, 66, '#ffe07a');
  const ww = Math.min(w - 30, 760),
    wx = mid - ww / 2,
    wh = seat - top - 8;
  box(c, wx - 9, top - 9, ww + 18, wh + 18, '#17131f', 26);
  c.save();
  c.beginPath();
  c.roundRect(wx, top, ww, wh, 20);
  c.clip();
  const g = c.createLinearGradient(0, top, 0, top + wh);
  g.addColorStop(0, '#54b4ee');
  g.addColorStop(1, '#e4f6ff');
  c.fillStyle = g;
  c.fillRect(wx, top, ww, wh);
  const far = top + wh * 0.42;
  box(c, wx, far, ww, wh, '#62b455');
  poly(
    c,
    [
      [mid - 12, far],
      [mid + 12, far],
      [mid + ww * 0.34, top + wh],
      [mid - ww * 0.34, top + wh],
    ],
    '#5b5f6b',
  );
  for (let i = 0; i < 6; i++) {
    /* things get smaller, because the bus is driving away from them */
    const k = 1 - ((t * 0.5 + i / 6) % 1),
      z = k * k,
      y = far + z * wh * 0.6;
    limb(c, [mid, y], [mid, y + 18 * z], 1 + 6 * z, '#fff');
    for (const s of [-1, 1]) {
      const x = mid + s * (26 + z * ww * 0.5);
      box(c, x - 26 * z, y - 66 * z, 52 * z, 66 * z, ['#c9705a', '#e8c48a', '#b9c9d9'][i % 3]);
      poly(
        c,
        [
          [x - 32 * z, y - 64 * z],
          [x, y - 98 * z],
          [x + 32 * z, y - 64 * z],
        ],
        '#6b4a42',
      );
    }
  }
  c.restore();
  /* the lights on the roof change with the music */
  for (let i = 0; i < Math.ceil(w / 90); i++)
    disc(
      c,
      45 + i * 90,
      by - 32,
      15,
      (i + Math.floor(b)) % 2 ? '#fff6c8' : ['#ff9ad0', '#8df3ff', '#b6f07a'][Math.floor(b / 2) % 3],
      9,
    );
  for (let i = 0, n = Math.max(1, Math.ceil(w / 420)); i < n; i++)
    drawBunting(c, (i * w) / n, ((i + 1) * w) / n, by + 102, 24, t, i);
  box(c, -10, fl - 4, w + 20, h, '#5d5668');
  for (let i = 0; i < 80; i++)
    disc(c, rnd(i) * w, fl + 6 + rnd(i + 40) * (h - fl), 2, ['#ffcf33', '#ff6fae', '#8df3ff'][i % 3]);
  /* friends jump about on the back seat */
  const n = Math.max(4, Math.round(w / 92));
  for (let i = 0; i < n; i++)
    drawRunner(
      c,
      (w * (i + 0.5)) / n,
      seat + 24 * big - hop(b + (i % 2) * 0.5) * 20,
      big * 1.02,
      b * Math.PI + i,
      schoolKid(i),
      (Math.floor(b / 2) + i) % 3 ? 'win' : 'rest',
    );
  for (let x = -20, i = 0; x < w; x += 84, i++) {
    box(c, x, seat, 80, fl - seat + 2, i % 2 ? '#1f3a6e' : '#28498a', 14);
    for (let k = 0; k < 3; k++) star(c, x + 20 + k * 20, seat + 26 + (k % 2) * 22, 6, '#ffcf33');
  }
  [w * 0.1, w * 0.9].forEach(x => {
    limb(c, [x, by - 8], [x, fl + 8], 8, '#e0313f');
    limb(c, [x - 2, by - 8], [x - 2, fl + 8], 2, '#ff9aa2');
  });
  const wide = Math.min(w * 0.3, 190),
    dance = (x, z, i, lk) => {
      const part = Math.floor(b / 8) % 2;
      c.save();
      c.translate(x, fl + 18 - hop(b + i * 0.5) * (part ? 24 : 11));
      c.rotate(Math.sin((b * Math.PI) / 2 + i) * 0.1);
      drawRunner(c, 0, 0, z, b * Math.PI + i, lk, part ? 'run' : 'win');
      c.restore();
    };
  dance(mid - wide, big * 1.06, 1, schoolKid(1));
  /* the driver has stopped at the lights, and comes to dance too */
  dance(mid + wide, big * 1.1, 3, {
    ...tuPerson(2),
    vest: { id: 'bud', c: '#24304f', d: '#ffcf33', style: 'band', long: true },
    hat: { style: 'steam', c: '#24304f' },
  });
  dance(mid, big * 1.26, 0, { ...look, fit: 1 });
  const bw = Math.min(w - 28, 580);
  box(c, mid - bw / 2, by, bw, 74, '#17131f', 12);
  box(c, mid - bw / 2 + 5, by + 5, bw - 10, 64, '#2b2733', 8);
  OLY_TEXT(c, won ? `${name} caught the bus!` : 'Catch the School Bus', mid, by + 52, 46, '#ffc21a', bw - 34);
  if (won) {
    const fall = Math.max(0, 1 - t / 0.9);
    drawBusPass(
      c,
      w > 860 ? mid + bw / 2 + 96 : mid,
      (w > 860 ? by + 44 : by + 142) - fall * fall * h,
      62,
      calm ? 1 : Math.cos(t * 1.6),
      true,
    );
  }
  c.restore();
  for (let i = 0; i < 64; i++) {
    c.save();
    c.translate(rnd(i + 20) * w + Math.sin(t + i) * 14, (rnd(i) * h + t * (46 + rnd(i + 3) * 60)) % h);
    c.rotate(t * 3 + i);
    box(c, -5, -3, 10, 6, ['#ffcf33', '#e0313f', '#2f8dff', '#1fa95f', '#ff6fae'][i % 5]);
    c.restore();
  }
};

/* THE MUSIC: our own tune. It starts like somebody tiptoeing about before breakfast. From the bar in `late` it goes up a tone, with twice as many drums, because the bus is nearly here. */
PARKSONGS.bus = {
  key: 60,
  steps: 192,
  bars: 32,
  lead: 'whistle',
  chordal: 'pluck',
  scale: MAJOR,
  chords: '11451465',
  kick: 'x.....x.x.......',
  snare: '....x.......x...',
  hat: 'x.x.x.x.x.x.x.x.',
  low: '1...5...1...5.6.',
  comp: '..x...x...x...x.',
  tune: [
    '1.3.5.3.6.5.3...',
    '1.3.5.3.a.5.....',
    '4.6.a.6.b.a.6...',
    '5.4.3.2.5...5...',
    '1.3.5.3.6.5.3.5.',
    'a.a.6.a.5.3.....',
    '6.6.5.6.a.6.5.4.',
    '5.6.7.b.5...5.7.',
  ],
  late: {
    from: 20,
    key: 62,
    lead: 'brass',
    chordal: 'synth',
    kick: 'x..xx..xx..xx.x.',
    snare: '..x...x...x...xx',
    hat: 'xxxxxxxxxxxxxxxx',
    low: '1.8.1.8.1.8.5.6.',
    comp: '..x..x....x..x..',
  },
};
/* and everybody sings on the back seat */
PARKSONGS.busparty = {
  key: 62,
  steps: 232,
  lead: 'brass',
  chordal: 'accordion',
  scale: MAJOR,
  chords: '14151451',
  kick: 'x...x...x...x...',
  snare: '....x..x....x.xx',
  hat: '..x...x...x...x.',
  low: '1.5.1.5.1.5.1.5.',
  comp: '..x...x...x...x.',
  tune: [
    '5.5.3.5.a-..5...',
    '6.6.4.6.a-..6...',
    '5.5.3.5.a.b.c...',
    'b-..a.b.5-......',
    'c.c.a.c.e-..c...',
    'd.c.a.6.a-..6...',
    '5.6.7.a.b.d.c.b.',
    'a...5...a-......',
  ],
};

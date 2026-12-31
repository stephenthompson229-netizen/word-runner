/* THE WORLD-CLASS 1500m IN OREGON: an elite-only session on the track, its badge, its music and its party. This file has the drawing and the music. The session itself is in page.js, and the prices and the difficulty are in settings.js (MILE). */
import {
  TAU,
  box,
  burst,
  calm,
  disc,
  drawRunner,
  drawTrack,
  fit,
  limb,
  poly,
  rnd,
  sag,
  star,
} from '../../drawing/art.js';
import { MAJOR, PARKSONGS } from '../../sound/tunes.js';

export const MILERS = MILE_STARS.map((q, i) => ({
  ...q,
  look: {
    vest: q.vest,
    shorts: SHORTS[0],
    tier: 5,
    shoe: SHOE_COLOURS[(i * 5 + 2) % 12][0],
    design: DESIGNS[(i + 2) % 8],
    fit: 1,
    g: 'm',
    style: q.hair[0],
    hair: q.hair[1],
    skin: q.skin,
    skinD: q.skinD,
    h: i % 2 ? 'mid' : 'tall',
    shape: 'slim',
    age: 'adult',
    beard: 'none',
    hips: 'slim',
    bust: 'small',
    ...{ kerr: KERR_LOOK, hocker: HOCKER_LOOK }[q.more],
  },
}));
PARKSONGS.mile = {
  key: 57,
  steps: 200,
  lead: 'synth',
  chordal: 'synth',
  scale: MAJOR,
  chords: '64156455',
  kick: 'x...x...x...x.x.',
  snare: '....x.......x...',
  hat: 'x.xxx.xxx.xxx.xx',
  low: '1.1.8.1.1.8.1.8.',
  comp: 'x..x..x...x..x..',
  tune: [
    'a.a.c.a.b.a.6.5.',
    '6.6.a.6.c.b.a.6.',
    '5.a.c.e.d.c.b.a.',
    'b.b.d.b.c.b.7.5.',
    'c.c.e.c.d.c.b.a.',
    '6.a.c.a.d.c.a.6.',
    '7.b.d.b.e.d.c.b.',
    'd.d.b.b.d-e-d---',
  ],
};
PARKSONGS.mileparty = {
  key: 65,
  steps: 248,
  lead: 'brass',
  chordal: 'synth',
  scale: MAJOR,
  chords: '14561455',
  kick: 'x...x...x...x...',
  snare: '....x.......x.xx',
  hat: '..x...x...x...x.',
  low: '1.8.1.8.1.8.1.8.',
  comp: '..x..x....x..x..',
  tune: [
    '5.5.a-..5.a.c-..',
    'd.c.a.6.a--.....',
    'b.b.d-..b.d.f-..',
    'e.d.c.b.c--.....',
    'c.c.e-..c.a.5-..',
    '6.a.c.d.c-a-....',
    'b.c.d.b.7.b.d.f.',
    'e-d-b-7-a---5...',
  ],
};

/* the badge: a gold running track with 1500 on it */
export const drawMileBadge = (c, x, y, r, turn = 1, won = true) => {
  c.save();
  c.translate(x, y);
  c.scale(Math.max(0.08, Math.abs(turn)), 1);
  c.textAlign = 'center';
  const word = (s, yy, z, f) => {
      c.font = `800 ${z}px "Barlow Condensed","Arial Narrow",sans-serif`;
      c.fillStyle = f;
      c.fillText(s, 0, yy);
    },
    ring = (a, wide, f) => {
      c.beginPath();
      c.roundRect(-a, -a * 0.56, 2 * a, a * 1.12, a * 0.56);
      c.lineWidth = wide;
      c.strokeStyle = f;
      c.stroke();
    };
  if (!won) {
    disc(c, 0, 0, r * 0.96, '#fff');
    c.setLineDash([r * 0.14, r * 0.14]);
    c.lineWidth = r * 0.07;
    c.strokeStyle = '#8d7599';
    c.beginPath();
    c.arc(0, 0, r * 0.92, 0, TAU);
    c.stroke();
    c.setLineDash([]);
    ring(r * 0.66, r * 0.1, '#cfc4d4');
    word('1500', r * 0.16, r * 0.46, '#5f4d69');
    return c.restore();
  }
  for (let i = 0; i < 24; i++) {
    const z = (i / 24) * TAU;
    disc(c, Math.cos(z) * r * 0.93, Math.sin(z) * r * 0.93, r * 0.1, '#e0a91c');
  }
  disc(c, 0, 0, r * 0.93, '#ffd75a');
  disc(c, 0, 0, r * 0.82, '#8a5a08');
  disc(c, 0, 0, r * 0.79, MILE_PRIZE.vest.c);
  ring(r * 0.62, r * 0.2, MILE_PRIZE.vest.d);
  ring(r * 0.62, r * 0.03, '#fff');
  ring(r * 0.71, r * 0.03, '#fff');
  word('1500', r * 0.16, r * 0.5, '#fff');
  word('OREGON', r * 0.66, r * 0.22, '#ffd75a');
  star(c, 0, -r * 0.58, r * 0.14, '#ffd75a');
  star(c, 0, -r * 0.93, r * 0.17, '#fff');
  c.restore();
};
const mileBadges = {};
export const mileBadge = won => {
  if (!mileBadges[won]) {
    const v = document.createElement('canvas');
    v.width = v.height = 240;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    drawMileBadge(c, 120, 122, 108, 1, won);
    const u = v.toDataURL();
    if (!document.fonts.check('800 20px "Barlow Condensed"')) return `<img src="${u}" alt="">`;
    mileBadges[won] = u;
  }
  return `<img src="${mileBadges[won]}" alt="">`;
};

/* metres run, to how far round the bend. The race starts 100m past the line, so it finishes on it. */
export const mileBend = d => {
  const q = ((d + 100) % 400) / 100;
  return q % 2 < 1 ? Math.sin(Math.PI * (q % 1)) : 0;
};
export const MILE_LINES = [0, 300, 700, 1100, 1500].map(m => m * PXM);
export const milePack = (c, w, X, ahead, ph, me, bend, pose = 'run') =>
  [
    ...MILERS.map((q, i) => [
      q.y,
      () => {
        const x = X + Math.min(1, w / 700) * q.dx * PXM + ahead * PXM,
          up = sag(x, X, bend);
        if (x < -60 || x > w + 60) return;
        drawRunner(c, x, q.y + up, 1.24, pose === 'rest' ? Math.PI * i : ph + i * 1.7, q.look, pose);
        c.font = '800 15px "Barlow Condensed","Arial Narrow",sans-serif';
        const k = c.measureText(q.tag).width + 14,
          y = 184 - (i % 2) * 24 + up;
        box(c, x - k / 2, y, k, 20, '#150a1be0', 6);
        c.fillStyle = '#fff';
        c.textAlign = 'center';
        c.fillText(q.tag, x, y + 15);
      },
    ]),
    [367, me],
  ]
    .sort((a, b) => a[0] - b[0])
    .forEach(q => q[1]());
let mileArt = '';
export const milePic = () => {
  if (!mileArt) {
    const v = document.createElement('canvas');
    v.width = 840;
    v.height = 420;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    drawTrack(c, 840, 500, 1, true, 0, 400, [], MILE.board);
    milePack(c, 840, 390, 0, 0.8, () => {}, 0);
    mileArt = v.toDataURL('image/jpeg', 0.85);
  }
  return `<img src="${mileArt}" alt="" style="height:auto;max-width:440px;margin:0 auto;border-radius:10px">`;
};
/* signs: wind on the two straights, and the kick */
export const drawWindSign = (c, x, y, head, t) => {
  const s = 1 + 0.05 * Math.sin(t * 9),
    d = head ? -1 : 1;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  disc(c, 0, -4, 44, '#fff');
  disc(c, 0, -4, 38, head ? '#1f5fa8' : '#0b7a45');
  [-20, -4, 12].forEach((k, i) => {
    limb(c, [-20 * d, k], [(12 + (i % 2) * 6) * d, k], 5, '#fff');
    poly(
      c,
      [
        [(12 + (i % 2) * 6) * d, k - 8],
        [(24 + (i % 2) * 6) * d, k],
        [(12 + (i % 2) * 6) * d, k + 8],
      ],
      '#fff',
    );
  });
  box(c, -50, 43, 100, 24, '#24102f', 6);
  c.fillStyle = '#fff';
  c.textAlign = 'center';
  c.font = '800 20px "Barlow Condensed","Arial Narrow",sans-serif';
  c.fillText(head ? 'HEADWIND' : 'TAILWIND', 0, 62);
  c.restore();
};
export const drawKickSign = (c, x, y, k, t) => {
  const s = 1 + 0.08 * Math.sin(t * 14);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  disc(c, 0, 0, 45, '#fff');
  disc(c, 0, 0, 40, '#d3202f');
  c.beginPath();
  c.arc(0, 0, 45, -TAU / 4, -TAU / 4 + TAU * Math.max(0, k));
  c.lineWidth = 7;
  c.strokeStyle = '#eaff3d';
  c.stroke();
  poly(
    c,
    [
      [4, -34],
      [-16, -4],
      [-3, -4],
      [-8, 14],
      [15, -14],
      [2, -14],
      [12, -34],
    ],
    '#ffd23d',
  );
  c.fillStyle = '#fff';
  c.font = '800 23px "Barlow Condensed","Arial Narrow",sans-serif';
  c.textAlign = 'center';
  c.fillText('KICK', 0, 33);
  c.restore();
};

/* ---------- the party on the track ---------- */
export const drawMileParty = (cv, t, name, look, stars, beat, won) => {
  const q = cv.getBoundingClientRect(),
    { c, w, h } = fit(cv, 640 * Math.max(1, q.height / Math.max(320, q.width) / 1.25)),
    foot = cv.nextElementSibling ? cv.nextElementSibling.offsetHeight : 0,
    fl = h - Math.max(110, ((foot + 40) * h) / Math.max(1, q.height)),
    mid = w / 2,
    b = t / beat,
    hop = z => Math.abs(Math.sin(z * Math.PI)),
    GO = ['#ff5a3c', '#ffd23d', '#ffffff', '#4fd6ff', '#eaff3d'],
    back = fl - 120;
  const text = (s, x, y, z, f, max, line) => {
    c.textAlign = 'center';
    c.lineJoin = 'round';
    c.font = `800 ${z}px "Barlow Condensed","Arial Narrow",sans-serif`;
    const m = c.measureText(s).width;
    if (m > max) c.font = `800 ${(z * max) / m}px "Barlow Condensed","Arial Narrow",sans-serif`;
    if (line) {
      c.lineWidth = z * 0.16;
      c.strokeStyle = line;
      c.strokeText(s, x, y);
    }
    c.fillStyle = f;
    c.fillText(s, x, y);
  };
  /* night sky, fireworks and a full stand, with a Mexican wave going round it */
  const g = c.createLinearGradient(0, 0, 0, back);
  g.addColorStop(0, '#050a24');
  g.addColorStop(1, '#23356e');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++)
    disc(
      c,
      rnd(i) * w,
      rnd(i + 99) * back * 0.55,
      1 + rnd(i + 7),
      `rgba(255,255,255,${0.4 + 0.35 * Math.sin(t * 2 + i)})`,
    );
  for (let j = 0; j < 5; j++) {
    const u = t / 2.3 + j * 0.23,
      n = Math.floor(u),
      k = u % 1;
    if (k > 0.12)
      burst(
        c,
        w * (0.08 + 0.84 * rnd(n * 7 + j)),
        h * (0.06 + 0.26 * rnd(n * 3 + j + 50)),
        (k - 0.12) / 0.88,
        70 + 34 * rnd(n + j),
        (n + j) % 4,
        GO[(n + j) % 5],
        '#ffd23d',
        22,
        '',
      );
  }
  box(c, 0, back - 96, w, 100, '#141c45');
  for (let row = 0; row < 5; row++)
    for (let i = 0; i * 17 < w + 17; i++) {
      const n = row * 97 + i,
        x = i * 17 + (row % 2) * 8,
        wave = Math.max(0, Math.sin(b * 0.8 - x / 150)) ** 4,
        y = back - 80 + row * 19 - wave * 13;
      disc(c, x, y + 8, 7, GO[Math.floor(rnd(n) * 5)] + 'b0', 7);
      disc(c, x, y - 2, 4.4, ['#e8b48c', '#8a5a3c', '#c98f68', '#5c3a28'][n % 4]);
      if (wave > 0.4) {
        limb(c, [x - 5, y + 3], [x - 8, y - 11], 2.4, '#e8b48c');
        limb(c, [x + 5, y + 3], [x + 8, y - 11], 2.4, '#c98f68');
      }
      if (rnd(n + 5) > 0.9 && Math.sin(t * 5 + n) > 0.8) disc(c, x, y - 6, 7, '#fffbe2cc');
    }
  /* floodlights, sweeping beams, and the red track */
  [-1, 1].forEach(d => {
    const x = mid + d * Math.min(mid - 26, 420);
    limb(c, [x, back], [x, h * 0.3], 6, '#5b678f');
    box(c, x - 26, h * 0.3 - 24, 52, 24, '#76838f', 3);
    for (let k = 0; k < 8; k++) disc(c, x - 19 + (k % 4) * 12.6, h * 0.3 - 18 + (k > 3 ? 11 : 0), 4.4, '#fffbe2');
  });
  [0, 1, 2, 3].forEach(i => {
    const x = (w * (i + 0.5)) / 4,
      a = Math.sin(t * 0.9 + i * 1.7) * 0.5;
    poly(
      c,
      [
        [x - 5, back],
        [x + 5, back],
        [x + Math.sin(a) * h * 0.9 + 60, -10],
        [x + Math.sin(a) * h * 0.9 - 60, -10],
      ],
      GO[i] + '1c',
    );
  });
  box(c, 0, back, w, h, '#a5381f');
  [0, 26, 60, 104, 158].forEach((y, i) => box(c, 0, back + y, w, 1.6 + i * 0.5, '#ffffffb0'));
  disc(c, mid, fl - 16, Math.min(w * 0.62, 420), '#ffcf7030', 90);
  /* the banner */
  const bw = Math.min(w - 36, 560),
    by = h * 0.1,
    sway = Math.sin(t * 1.4) * 2;
  c.save();
  c.translate(0, sway);
  box(c, mid - bw / 2 - 4, by - 4, bw + 8, 100, '#ffd23d', 10);
  box(c, mid - bw / 2, by, bw, 92, MILE_PRIZE.vest.c, 8);
  [10, 77].forEach(y => box(c, mid - bw / 2, by + y, bw, 5, MILE_PRIZE.vest.d));
  text(`World class, ${name}!`, mid, by + 65, 56, '#fff', bw - 40, '#0a1030');
  c.restore();
  text('1500m with the stars, Eugene, Oregon', mid, by + 124, 24, '#fff', w - 30);
  /* a mirror ball over the finish line */
  const ry = h * 0.34;
  limb(c, [mid, by + 134], [mid, ry - 24], 2, '#cfd6ea');
  disc(c, mid, ry, 24, '#b9c6e6');
  for (let i = 0; i < 26; i++) {
    const a = t * 0.8 + i * 1.3,
      y = ((i % 5) - 2) * 9,
      rr = Math.sqrt(576 - y * y);
    if (Math.cos(a) > 0) box(c, mid + Math.sin(a) * rr * 0.88 - 3, ry + y - 3, 6, 6, GO[(i + Math.floor(b)) % 5]);
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU + t * 0.4;
    disc(c, mid + Math.cos(a) * w * 0.42, fl - 20 + Math.sin(a) * 62, 8, GO[i % 5] + '66', 3.4);
  }
  /* four dances: bouncing, a lap of honour round the player, side steps, and big jumps */
  const part = Math.floor(b / 8) % 4,
    big = Math.min(1.3, Math.max(1.05, w / 480)),
    wide = Math.min(w * 0.4, 270),
    s0 = big * 0.98,
    tag = (x, y, s) => {
      c.font = '800 16px "Barlow Condensed","Arial Narrow",sans-serif';
      const k = c.measureText(s).width + 14;
      box(c, x - k / 2, y, k, 21, '#150a1be0', 6);
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.fillText(s, x, y + 16);
    };
  const dance = (x, y, s, i, lk, lap) => {
    let up = 0,
      lean = 0,
      flip = 1,
      pose = 'win',
      ph = b * Math.PI;
    if (part === 0) {
      up = hop(b + (i % 2) * 0.5) * 15;
      lean = Math.sin(b * Math.PI + i) * 0.09;
    } else if (part === 1) {
      if (lap) {
        pose = 'run';
        ph = b * Math.PI + i;
        flip = lap;
        up = hop(b) * 4;
      } else {
        up = hop(b) * 20;
        flip = Math.floor(b) & 1 ? -1 : 1;
      }
    } else if (part === 2) {
      x += Math.sin((b * Math.PI) / 2) * 20;
      lean = Math.sin((b * Math.PI) / 2) * 0.16;
      pose = Math.floor(b / 2) & 1 ? 'win' : 'rest';
      up = hop(b) * 7;
    } else up = b % 4 < 3 ? hop(b) * 6 : hop((b % 4) - 3) * 50;
    disc(c, x, y + 2, 26 * s * (1 - up / 110), '#00000040', 6 * s);
    c.save();
    c.translate(x, y - up);
    c.rotate(lean);
    c.scale(flip, 1);
    drawRunner(c, 0, 0, s, ph, lk, pose);
    c.restore();
    return y - up;
  };
  const spots = [
      [-0.52, -52],
      [0.52, -52],
      [-1, 2],
      [1, 2],
      [0, -74],
    ],
    crowd = stars.map(([n, lk], i) => {
      let [a, y] = spots[i],
        x = mid + a * wide,
        yy = fl + y,
        lap = 0;
      if (part === 1) {
        const z = ((b / 8) % 1) * TAU + (i / 5) * TAU,
          ease = Math.min(1, b % 8, 8 - (b % 8));
        x += (mid + Math.cos(z) * wide - x) * ease;
        yy += (fl - 34 + Math.sin(z) * 40 - yy) * ease;
        lap = Math.sin(z) > 0 ? -1 : 1;
      }
      return [yy, () => tag(x, dance(x, yy, s0, i, lk, lap) - 152 * s0, n)];
    });
  crowd.push([fl + 14, () => dance(mid, fl + 22, big * 1.18, 5, { ...look, fit: 1 }, 0)]);
  crowd.sort((a, z) => a[0] - z[0]).forEach(k => k[1]());
  if (won) {
    const fall = Math.max(0, 1 - t / 0.9);
    drawMileBadge(c, mid + Math.min(wide * 0.5, 120), fl - 4 - fall * fall * h, 30, calm ? 1 : Math.cos(t * 1.6));
  }
  /* gold sparks from two fountains, and confetti */
  [-1, 1].forEach(d => {
    const x = mid + d * Math.min(mid - 24, 330);
    box(c, x - 9, fl + 22, 18, 16, '#24102f', 3);
    for (let i = 0; i < 26; i++) {
      const k = (t * 1.1 + rnd(i + d * 9)) % 1;
      c.globalAlpha = 1 - k;
      disc(c, x + (rnd(i + 3) - 0.5) * 90 * k, fl + 22 - 200 * k + 130 * k * k, 2.6, i % 3 ? '#ffd23d' : '#fff');
    }
    c.globalAlpha = 1;
  });
  for (let i = 0; i < 100; i++) {
    const y = (rnd(i) * h + t * (50 + rnd(i + 3) * 60)) % h;
    c.save();
    c.translate(rnd(i + 20) * w + Math.sin(t + i) * 14, y);
    c.rotate(t * 3 + i);
    box(c, -4, -2, 8, 4, GO[i % 5]);
    c.restore();
  }
};

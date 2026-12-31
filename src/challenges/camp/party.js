/* THE ALTITUDE CAMP PARTY: the Kenya badge and the party with the marathon stars. The outfit's pieces are drawn in art.js, and its names and colours are in settings.js. */
import { TAU, box, burst, calm, disc, drawRunner, fit, limb, poly, rnd, star } from '../../drawing/art.js';
import { acacia } from '../../drawing/routes.js';

const FLAG = { k: '#17131f', w: '#ffffff', r: '#c8202f', g: '#0b7a3b' };
/* the stripes of the flag of Kenya, from y down, as shares of the height */
export const flagStripes = (c, x, y, w, h) =>
  [
    [0, 0.3, FLAG.k],
    [0.3, 0.05, FLAG.w],
    [0.35, 0.3, FLAG.r],
    [0.65, 0.05, FLAG.w],
    [0.7, 0.3, FLAG.g],
  ].forEach(([a, b, k]) => box(c, x, y + a * h, w, b * h + 0.3, k));
/* the shield and two crossed spears from the middle of the flag. s is half its height. */
export const flagShield = (c, x, y, s) => {
  [-1, 1].forEach(d => {
    limb(c, [x - d * s * 0.62, y + s], [x + d * s * 0.62, y - s], Math.max(0.8, s * 0.11), '#fff');
    poly(
      c,
      [
        [x + d * s * 0.5, y - s * 0.88],
        [x + d * s * 0.74, y - s * 1.24],
        [x + d * s * 0.76, y - s * 0.8],
      ],
      '#fff',
    );
  });
  const oval = (a, b, f) => {
    c.beginPath();
    c.moveTo(x, y - b);
    c.quadraticCurveTo(x + a * 1.7, y, x, y + b);
    c.quadraticCurveTo(x - a * 1.7, y, x, y - b);
    c.closePath();
    c.fillStyle = f;
    c.fill();
  };
  oval(s * 0.56, s * 0.95, '#fff');
  oval(s * 0.47, s * 0.85, FLAG.r);
  c.save();
  c.beginPath();
  c.moveTo(x, y - s * 0.85);
  c.quadraticCurveTo(x + s * 0.8, y, x, y + s * 0.85);
  c.quadraticCurveTo(x - s * 0.8, y, x, y - s * 0.85);
  c.clip();
  [-1, 1].forEach(d => disc(c, x + d * s * 0.56, y, s * 0.3, FLAG.k, s * 0.62));
  c.restore();
  disc(c, x, y, s * 0.1, '#fff', s * 0.2);
};
/* the badge. turn is how far it has spun, from -1 to 1. won is false for the empty space in the cabinet. */
export const drawBadge = (c, x, y, r, turn = 1, won = true) => {
  c.save();
  c.translate(x, y);
  c.scale(Math.max(0.08, Math.abs(turn)), 1);
  c.textAlign = 'center';
  const word = (s, yy, z, f) => {
    c.font = `800 ${z}px "Barlow Condensed","Arial Narrow",sans-serif`;
    c.fillStyle = f;
    c.fillText(s, 0, yy);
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
    poly(
      c,
      [
        [-r * 0.62, r * 0.3],
        [-r * 0.12, -r * 0.5],
        [r * 0.1, -r * 0.22],
        [r * 0.26, -r * 0.4],
        [r * 0.62, r * 0.3],
      ],
      '#cfc4d4',
    );
    word('KENYA', r * 0.68, r * 0.4, '#5f4d69');
    return c.restore();
  }
  for (let i = 0; i < 24; i++) {
    const z = (i / 24) * TAU;
    disc(c, Math.cos(z) * r * 0.93, Math.sin(z) * r * 0.93, r * 0.1, '#e0a91c');
  }
  disc(c, 0, 0, r * 0.93, '#ffd75a');
  disc(c, 0, 0, r * 0.82, '#8a5a08');
  c.beginPath();
  c.arc(0, 0, r * 0.79, 0, TAU);
  c.save();
  c.clip();
  const g = c.createLinearGradient(0, -r, 0, r * 0.3);
  g.addColorStop(0, '#ff8a3d');
  g.addColorStop(1, '#ffe27a');
  c.fillStyle = g;
  c.fillRect(-r, -r, 2 * r, 2 * r);
  disc(c, r * 0.34, -r * 0.34, r * 0.17, '#fff6c9');
  poly(
    c,
    [
      [-r, r * 0.16],
      [-r * 0.16, -r * 0.56],
      [r * 0.04, -r * 0.3],
      [r * 0.2, -r * 0.44],
      [r, r * 0.16],
    ],
    '#5b3a78',
  );
  poly(
    c,
    [
      [-r * 0.33, -r * 0.41],
      [-r * 0.16, -r * 0.56],
      [r * 0.04, -r * 0.3],
      [-r * 0.06, -r * 0.36],
      [-r * 0.16, -r * 0.3],
      [-r * 0.24, -r * 0.4],
    ],
    '#fff',
  );
  flagStripes(c, -r, r * 0.04, 2 * r, r * 0.82);
  c.restore();
  word('KENYA', r * 0.5, r * 0.46, '#fff');
  word('2,400m', -r * 0.02, r * 0.26, '#fff');
  star(c, 0, -r * 0.93, r * 0.17, '#fff');
  c.restore();
};
const badgePics = {};
export const badgePic = won => {
  if (!badgePics[won]) {
    const v = document.createElement('canvas');
    v.width = v.height = 240;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    drawBadge(c, 120, 122, 108, 1, won);
    const u = v.toDataURL();
    if (!document.fonts.check('800 20px "Barlow Condensed"')) return `<img src="${u}" alt="">`;
    badgePics[won] = u;
  }
  return `<img src="${badgePics[won]}" alt="">`;
};

/* the party. t: seconds since it began. beat: seconds in one beat of the music, so that everybody dances in time. stars: the marathon runners, as [name tag, look]. */
export const drawParty = (cv, t, name, look, stars, beat, won) => {
  const q = cv.getBoundingClientRect(),
    { c, w, h } = fit(cv, 640 * Math.max(1, q.height / Math.max(320, q.width) / 1.25)),
    foot = cv.nextElementSibling ? cv.nextElementSibling.offsetHeight : 0,
    fl = h - Math.max(110, ((foot + 40) * h) / Math.max(1, q.height)),
    mid = w / 2,
    b = t / beat,
    hop = z => Math.abs(Math.sin(z * Math.PI)),
    GO = [FLAG.g, FLAG.r, '#ffffff', '#ffd23d', FLAG.k];
  /* dusk over the hills */
  const back = fl - 128,
    g = c.createLinearGradient(0, 0, 0, back);
  [
    [0, '#1d1145'],
    [0.45, '#7a2a6b'],
    [0.78, '#f0703c'],
    [1, '#ffc65c'],
  ].forEach(([a, k]) => g.addColorStop(a, k));
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++)
    disc(
      c,
      rnd(i) * w,
      rnd(i + 99) * back * 0.5,
      1 + rnd(i + 7),
      `rgba(255,255,255,${0.35 + 0.35 * Math.sin(t * 2 + i)})`,
    );
  disc(c, w * 0.8, back - 26, 74, '#ffd98030');
  disc(c, w * 0.8, back - 26, 46, '#ffe9a8');
  [
    [70, 170, '#6b2d63', 3],
    [38, 120, '#4a2352', 8],
  ].forEach(([up, wide, k, s]) => {
    c.beginPath();
    c.moveTo(0, back + 30);
    for (let x = 0; x <= w + 20; x += 20)
      c.lineTo(x, back - up * (0.5 + 0.3 * Math.sin(x / wide + s) + 0.2 * Math.sin((x / wide) * 2.3 + s)));
    c.lineTo(w + 20, back + 30);
    c.closePath();
    c.fillStyle = k;
    c.fill();
  });
  box(c, 0, back, w, h, '#8a4527');
  for (let i = 0; i < 40; i++)
    disc(c, rnd(i + 3) * w, back + 10 + rnd(i + 44) * (h - back), 9 + rnd(i) * 16, '#7a3b20', 2.5);
  disc(c, mid, fl - 24, Math.min(w * 0.62, 420), '#b0603650', 96);
  acacia(c, w * 0.06, back + 14, 1.7);
  acacia(c, w * 0.95, back + 8, 1.35);
  /* fireworks, now and then */
  for (let j = 0; j < 4; j++) {
    const u = t / 2.6 + j * 0.27,
      n = Math.floor(u),
      k = u % 1;
    if (k > 0.12)
      burst(
        c,
        w * (0.1 + 0.8 * rnd(n * 7 + j)),
        h * (0.06 + 0.24 * rnd(n * 3 + j + 50)),
        (k - 0.12) / 0.88,
        70 + 30 * rnd(n + j),
        (n + j) % 4,
        GO[(n + j) % 4],
        '#ffd23d',
        22,
        '',
      );
  }
  /* strings of lights and flags between two poles */
  const px = Math.min(mid - 14, 350),
    hang = (y, sag, f, n) => {
      c.beginPath();
      c.moveTo(mid - px, y);
      c.quadraticCurveTo(mid, y + sag * 2, mid + px, y);
      c.strokeStyle = '#24102f';
      c.lineWidth = 2;
      c.stroke();
      for (let i = 1; i < n; i++) {
        const k = i / n;
        f(mid - px + 2 * px * k, y + 4 * sag * k * (1 - k), i);
      }
    },
    top = h * 0.33;
  [-1, 1].forEach(d => box(c, mid + d * px - 4, top - 14, 8, back + 40 - top, '#4a2c1a', 3));
  /* the banner, as wide as the words need */
  const text = (s, x, y, z, f, max) => {
      c.textAlign = 'center';
      c.font = `800 ${z}px "Barlow Condensed","Arial Narrow",sans-serif`;
      const m = c.measureText(s).width;
      if (m > max) c.font = `800 ${(z * max) / m}px "Barlow Condensed","Arial Narrow",sans-serif`;
      c.fillStyle = f;
      c.fillText(s, x, y);
    },
    bw = Math.min(w - 36, 560),
    by = h * 0.11,
    sway = Math.sin(t * 1.4) * 2;
  c.save();
  c.translate(0, sway);
  box(c, mid - bw / 2 - 4, by - 4, bw + 8, 100, '#ffd23d', 10);
  c.save();
  c.beginPath();
  c.roundRect(mid - bw / 2, by, bw, 92, 8);
  c.clip();
  flagStripes(c, mid - bw / 2, by, bw, 92);
  c.restore();
  c.lineJoin = 'round';
  c.textAlign = 'center';
  let z = 62;
  const words = `Hongera, ${name}!`;
  c.font = `800 ${z}px "Barlow Condensed","Arial Narrow",sans-serif`;
  z = Math.min(z, (z * (bw - 40)) / c.measureText(words).width);
  c.font = `800 ${z}px "Barlow Condensed","Arial Narrow",sans-serif`;
  c.lineWidth = 9;
  c.strokeStyle = FLAG.k;
  c.strokeText(words, mid, by + 46 + z * 0.34);
  c.fillStyle = '#fff';
  c.fillText(words, mid, by + 46 + z * 0.34);
  c.restore();
  text('That means congratulations in Swahili', mid, by + 122, 24, '#fff', w - 30);
  hang(
    top,
    26,
    (x, y, i) => {
      const on = (i + Math.floor(b)) % 3;
      disc(c, x, y + 7, on ? 5 : 8, on ? '#ffd98a' : '#fffbe0');
      if (!on) disc(c, x, y + 7, 15, '#ffe9a840');
    },
    17,
  );
  hang(
    top + 30,
    24,
    (x, y, i) =>
      poly(
        c,
        [
          [x - 11, y],
          [x + 11, y],
          [x + Math.sin(t * 3 + i) * 3, y + 24],
        ],
        GO[i % 4],
      ),
    15,
  );
  /* the music stand: one of the stars is on the decks */
  const dance = (x, y, s, i, lk, part) => {
    const f = b + (i % 2) * 0.5;
    let up = 0,
      lean = 0,
      flip = 1,
      pose = 'win',
      ph = b * Math.PI;
    if (part === 0) {
      up = hop(f) * 15;
      lean = Math.sin(f * Math.PI) * 0.09;
    } else if (part === 1) {
      pose = 'run';
      ph = b * Math.PI + i;
      flip = Math.floor(b / 4 + i * 0.5) & 1 ? -1 : 1;
      up = hop(b) * 5;
    } else if (part === 2) {
      x += Math.sin((b * Math.PI) / 2) * 22;
      lean = Math.sin((b * Math.PI) / 2) * 0.15;
      pose = Math.floor(b / 2) & 1 ? 'win' : 'rest';
      up = hop(b) * 7;
    } else {
      up = b % 4 < 3 ? hop(b) * 6 : hop((b % 4) - 3) * 46;
      flip = Math.floor(b / 2 + i) & 1 ? -1 : 1;
    }
    disc(c, x, y + 2, 26 * s * (1 - up / 110), '#00000038', 6 * s);
    c.save();
    c.translate(x, y - up);
    c.rotate(lean);
    c.scale(flip, 1);
    drawRunner(c, 0, 0, s, ph, lk, pose);
    c.restore();
    return y - up;
  };
  const tag = (x, y, s) => {
    c.font = '800 16px "Barlow Condensed","Arial Narrow",sans-serif';
    const k = c.measureText(s).width + 14;
    box(c, x - k / 2, y, k, 21, '#150a1be0', 6);
    c.fillStyle = '#fff';
    c.textAlign = 'center';
    c.fillText(s, x, y + 16);
  };
  const big = Math.min(1.3, Math.max(1.05, w / 480)),
    part = Math.floor(b / 8) % 4,
    wide = Math.min(w * 0.4, 270),
    dj = fl - 108 * big,
    thump = 1 + 0.08 * (1 - (b % 1));
  drawRunner(c, mid, dj, big * 0.92, b * Math.PI, stars[4][1], b % 8 < 5 ? 'run' : 'win');
  [-1, 1].forEach(d => {
    const x = mid + d * 92;
    box(c, x - 26, dj - 74, 52, 88, '#24102f', 6);
    [
      [-50, 13],
      [-14, 19],
    ].forEach(([y, r]) => {
      disc(c, x, dj + y, r * thump, '#5d5668');
      disc(c, x, dj + y, r * 0.5 * thump, '#ffd23d');
    });
  });
  box(c, mid - 62, dj - 32, 124, 46, FLAG.k, 6);
  c.save();
  c.beginPath();
  c.roundRect(mid - 58, dj - 20, 116, 32, 4);
  c.clip();
  flagStripes(c, mid - 58, dj - 20, 116, 32);
  c.restore();
  [-1, 1].forEach(d => {
    disc(c, mid + d * 32, dj - 34, 22, '#5d5668', 5);
    disc(c, mid + d * 32 + Math.cos(t * 6) * 9, dj - 34 + Math.sin(t * 6) * 2, 4, '#fff', 1.4);
  });
  tag(mid, dj - 152 * big * 0.92, stars[4][0]);
  /* notes floating up from the speakers */
  for (let i = 0; i < 6; i++) {
    const k = (t / 3 + i / 6) % 1,
      x = mid + (i & 1 ? 1 : -1) * (100 + k * 60 + Math.sin(t * 2 + i) * 10),
      y = dj - 70 - k * 120;
    c.globalAlpha = 1 - k;
    disc(c, x, y, 5, GO[i % 4], 4);
    limb(c, [x + 4, y], [x + 4, y - 17], 2, GO[i % 4]);
    limb(c, [x + 4, y - 17], [x + 11, y - 12], 2.4, GO[i % 4]);
    c.globalAlpha = 1;
  }
  /* the others, furthest away first, then the player in front */
  [
    [-0.68, -66, 0],
    [0.6, -46, 1],
    [-1, -10, 2],
    [1, 0, 3],
    [-0.44, 26, 5],
  ].forEach(([a, y, i]) => {
    const x = mid + a * wide,
      yy = fl + y;
    tag(
      x,
      dance(x, yy, big * (y ? 0.95 : 1.05), i, stars[i][1], part) - (i > 4 ? 166 : 152) * big * (y ? 0.95 : 1.05),
      stars[i][0],
    );
  });
  dance(mid, fl + 22, big * 1.18, 4, { ...look, fit: 1 }, part);
  /* the badge drops in and hangs beside the player */
  if (won) {
    const fall = Math.max(0, 1 - t / 0.9);
    drawBadge(c, mid + Math.min(wide * 0.5, 120), fl - 4 - fall * fall * h, 30, calm ? 1 : Math.cos(t * 1.6));
  }
  /* a table of food at the front */
  for (const d of w > 560 ? [-1, 1] : []) {
    const x = mid + d * Math.min(w / 2 - 80, 400),
      y = fl + 34;
    box(c, x - 62, y - 32, 124, 8, '#6b4a2c', 3);
    [-50, 44].forEach(k => box(c, x + k, y - 26, 6, 34, '#4a2c1a'));
    disc(c, x - 34, y - 35, 19, '#fff', 4);
    disc(c, x - 34, y - 41, 13, '#fff3d0', 8);
    disc(c, x + 6, y - 35, 17, '#c8202f', 4);
    [-7, 1, 8].forEach((k, i) => disc(c, x + 5 + k, y - 41 - (i === 1 ? 5 : 0), 6, i & 1 ? '#ff8a3d' : '#ffc928'));
    [34, 46].forEach(k => {
      box(c, x + k, y - 54, 8, 22, '#5fc8ff', 3);
      box(c, x + k + 2, y - 58, 4, 5, '#fff');
    });
  }
  for (let i = 0; i < 90; i++) {
    const y = (rnd(i) * h + t * (50 + rnd(i + 3) * 60)) % h;
    c.save();
    c.translate(rnd(i + 20) * w + Math.sin(t + i) * 14, y);
    c.rotate(t * 3 + i);
    box(c, -4, -2, 8, 4, GO[i % 5]);
    c.restore();
  }
};

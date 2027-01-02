/* MASTER LEVEL: a second, harder level of every challenge. The levels of the training sessions are in src/sessions/levels.js.
   Each challenge reads its rules from its own settings (CAMP, STEAM and so on). At master level, setLevel puts the harder rules below in their place, and puts the first ones back afterwards. So nothing else in the game needs to know which level is being played. */
import { box, disc, poly } from '../../drawing/art.js';
import { drawBadge } from '../camp/party.js';
import { drawTwoBadge } from '../two/show.js';
import { drawMileBadge } from '../mile/show.js';
import { drawUltraBadge } from '../ultra/race.js';
import { drawHorseMedal } from '../horse/race.js';
import { drawTicket } from '../tube/race.js';
import { drawSteamMedal } from '../steam/race.js';
import { drawBusPass } from '../bus/street.js';
import { drawSwimMedal } from '../swim/sea.js';
import { drawOlyMedal } from '../olympic/race.js';
import { CROSS_WORDS } from '../cross/race.js';
import { drawShell } from '../beach/race.js';

export const MASTER_RULES = {
  /* challenges. Each has been tried out with simulated players: a beginner hardly ever wins, a good player wins about one go in four, and an expert usually wins. How good those players are was checked against real ones: see tests/players.js.
     pass: the share of the run that has to be in the green. first: only winning counts, so second place is not enough. need: metres to reach on the beach. The rest are the same settings as in settings.js. */
  camp: [
    () => CAMP,
    {
      pass: 0.65,
      zone: [45, 55],
      tire: 5.8,
      drop: 17,
      moves: [
        [4.5, 8.5, 24, 'up'],
        [11, 15, -24, 'surge'],
        [17.5, 21.5, 27, 'up'],
        [24, 28, -26, 'down'],
        [30.5, 34.5, 26, 'up'],
        [37, 40.5, -26, 'surge'],
        [43, 47, 28, 'up'],
        [49, 54, -26, 'surge'],
      ],
      drink: { first: [5, 9], gap: [5, 9], stay: 2.5 },
    },
  ],
  mile: [() => MILE, { pass: 0.8, zone: [45, 55], tire: 7.2, drop: 10, kick: { gap: [5, 8], stay: 1.8 } }],
  two: [() => TWO, { goal: 7180, gain: 61, lose: 12, zone: [44, 56], tire: 6, swap: { stay: 1.9, miss: 4 } }],
  ultra: [
    () => ULTRA,
    { pass: 0.89, zone: [44.5, 55.5], tire: 4.2, flat: 2.6, last: { energy: 22, water: 18, salt: 30, loo: 44 } },
  ],
  horse: [
    () => HORSE,
    { horses: HORSE.horses.map(([n, a, b, pace, vet, c]) => [n, a, b, pace + 0.015, vet - 0.3, c]) },
  ],
  tube: [() => TUBE, { train: [4.2, 27.2, 33.82] }],
  steam: [() => STEAM, { home: 64.29, clock: 5237, chase: { ease: [0.45, 0.4, 0.15] } }],
  bus: [() => BUS, { list: { n: 5 }, hide: { swaps: 4 }, run: { speed: 209 }, hold: { secs: 0.7 }, bro: { on: 1 } }],
  swim: [() => SWIM, { shut: 66 }],
  oly: [() => OLY, { first: true, rivals: { power: [0.035, 0.1] } }],
  cross: [() => CROSS, { first: true, gain: 0.32, kick: { rivals: [0.103, 0.19] } }],
  beach: [
    () => BEACH,
    { need: 75, shells: [[75, 'Master trophy', '#ffd75a', '#a8730a']], body: { help: 300, gravity: 6.9, fade: 180 } },
  ],
};
export let levelOf = '',
  levelWas = [];
const plainObj = v => v && typeof v === 'object' && !Array.isArray(v);
/* puts these settings in place of the ones in T, and takes out any that were there before. k: whose master level it is, if it is one. */
export const useRules = (T, rules, k = '') => {
  for (const [from, key, was, had] of levelWas.reverse()) had ? (from[key] = was) : delete from[key];
  levelWas = [];
  levelOf = k;
  for (const [key, v] of Object.entries(rules)) {
    levelWas.push([T, key, T[key], key in T]);
    T[key] = plainObj(v) && plainObj(T[key]) ? { ...T[key], ...v } : v;
  }
};
/* k: whose master rules to use, or '' for the ordinary ones */
export const setLevel = k => (k ? useRules(MASTER_RULES[k][0](), MASTER_RULES[k][1], k) : useRules(null, {}));
export const MASTER_STAR =
  '<svg class="mStar" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l2.700 5.800 6.300.8-4.600 4.400 1.200 6.300L10 15.200l-5.600 3.100 1.200-6.300L1 7.600l6.300-.8z"/></svg>';
/* what is different at master level, for the page before the start */
export const MASTER_NOTES = {};
/* the master trophy: the badge of the challenge inside a gold star with a purple ribbon */
const masterBadges = {};
const drawMasterBadge = (c, k, x, y, R, won) => {
  const star = (r1, r2, n) => {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = (i / n) * Math.PI,
        r = i % 2 ? r2 : r1;
      c.lineTo(x + Math.sin(a) * r, y - Math.cos(a) * r);
    }
    c.closePath();
  };
  star(R, R * 0.86, 20);
  if (won) {
    const g = c.createLinearGradient(x - R, y - R, x + R, y + R);
    g.addColorStop(0, '#fff0a8');
    g.addColorStop(0.5, '#ffcf33');
    g.addColorStop(1, '#b8780c');
    c.fillStyle = g;
    c.fill();
    disc(c, x, y, R * 0.8, '#6a2fd0');
    disc(c, x, y, R * 0.74, '#2a0f5c');
  } else {
    c.fillStyle = '#fff';
    c.fill();
    c.strokeStyle = '#8d7599';
    c.lineWidth = R * 0.025;
    c.setLineDash([R * 0.06, R * 0.05]);
    c.stroke();
    c.setLineDash([]);
  }
  c.save();
  c.translate(x, y - R * 0.05);
  const r = R * 0.6;
  ({
    camp: () => drawBadge(c, 0, 0, r, 1, won),
    two: () => drawTwoBadge(c, 0, r * 0.04, r * 0.94, 1, won),
    mile: () => drawMileBadge(c, 0, 0, r, 1, won),
    ultra: () => drawUltraBadge(c, 0, 0, r, 1, won),
    horse: () => drawHorseMedal(c, 0, 0, r, 1, won),
    tube: () => drawTicket(c, 0, 0, r, 1, won),
    steam: () => drawSteamMedal(c, 0, 0, r, 1, won),
    bus: () => drawBusPass(c, 0, 0, r * 0.9, 1, won),
    swim: () => drawSwimMedal(c, 0, 0, r, 1, won),
    oly: () => drawOlyMedal(c, 0, 0, r, 1, won ? 1 : 0),
    cross: () => drawOlyMedal(c, 0, 0, r, 1, won ? 1 : 0, CROSS_WORDS),
    beach: () => drawShell(c, 0, r * 0.05, r * 0.8, '#ffd75a', '#a8730a', won),
  })[k]();
  c.restore();
  const w = R * 1.5,
    h = R * 0.36,
    t = y + R * 0.56;
  if (won) {
    poly(
      c,
      [
        [x - w / 2 - R * 0.12, t + R * 0.1],
        [x - w / 2 + R * 0.2, t + R * 0.1],
        [x - w / 2 + R * 0.2, t + h + R * 0.1],
        [x - w / 2 - R * 0.12, t + h + R * 0.1],
        [x - w / 2, t + h / 2 + R * 0.1],
      ],
      '#3d1590',
    );
    poly(
      c,
      [
        [x + w / 2 + R * 0.12, t + R * 0.1],
        [x + w / 2 - R * 0.2, t + R * 0.1],
        [x + w / 2 - R * 0.2, t + h + R * 0.1],
        [x + w / 2 + R * 0.12, t + h + R * 0.1],
        [x + w / 2, t + h / 2 + R * 0.1],
      ],
      '#3d1590',
    );
  }
  box(c, x - w * 0.42, t, w * 0.84, h, won ? '#6a2fd0' : '#e9e0ee', R * 0.05);
  c.fillStyle = won ? '#fff' : '#5f4d69';
  c.textAlign = 'center';
  c.font = `800 ${R * 0.31}px "Barlow Condensed","Arial Narrow",sans-serif`;
  c.fillText('MASTER', x, t + h * 0.78);
};
export const masterBadge = (k, won) => {
  const key = k + !!won;
  if (!masterBadges[key]) {
    const v = document.createElement('canvas');
    v.width = v.height = 240;
    const c = v.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    drawMasterBadge(c, k, 120, 120, 116, !!won);
    const u = v.toDataURL();
    if (!document.fonts.check('800 20px "Barlow Condensed"')) return `<img src="${u}" alt="">`;
    masterBadges[key] = u;
  }
  return `<img src="${masterBadges[key]}" alt="">`;
};
Object.assign(MASTER_NOTES, {
  camp: () => [
    'The green zone is narrower, and the thin air tires you faster.',
    'There are more climbs, and more surges from the stars.',
    'The drinks come more often, and you have less time to take each one.',
  ],
  ultra: () => [
    'It is a very hot day. Food, water and salt all run out faster.',
    'The green zone is narrower, and your legs tire faster.',
    'You will flat-line sooner if you let a meter run out.',
  ],
  cross: () => [
    'A medal is not enough this time. You have to win.',
    'The others finish faster, and it is harder to gain ground on them.',
  ],
  beach: () => ['The wind makes it harder to stay upright.', 'There is one distance to reach: 75 metres.'],
  two: () => [
    'The target is 1:59:40, the time Kipchoge ran in Vienna in 2019, when he broke two hours for real.',
    'Your place in the triangle is smaller, and you drift out of it faster.',
    'There is less time for each swap, and missing one costs more.',
  ],
  mile: () => [
    'The green zone is narrower, and the pace is faster.',
    'The kicks come more often, and you have less time to answer.',
    'The stars will drop you sooner if you fall behind.',
  ],
  horse: () => ['All three horses are faster.', 'They spend less time with the vet.'],
  tube: () => [
    'The train leaves sooner and goes much faster, so there is far less time.',
    'You will need clean dodges and very quick thumbs.',
  ],
  steam: () => [
    'The engine is faster, so you have to get home sooner.',
    'You will need smooth landings, clean leaps and the slipstream, and full steam as often as you can.',
  ],
  bus: () => [
    `There are ${MASTER_RULES.bus[1].list.n} things on the list, and you see it for no longer than before.`,
    'Your little brother hides one of your shoes in a box, and swaps the boxes round.',
    'He comes to school with you too, and keeps stopping to look at things.',
    'Your friend cannot hold the doors for as long, and you run faster, so there is less time to jump and duck.',
  ],
  swim: () => [
    'The Neptune shuts a few minutes earlier, so there is no time to lose.',
    'You will need nearly every pearl, and hardly any bumps.',
  ],
  oly: () => ['A medal is not enough this time. You have to win gold.', 'The other runners have a stronger finish.'],
});

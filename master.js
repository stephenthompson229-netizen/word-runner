/* MASTER LEVEL: a second, harder level of every training session and every challenge.
   Each session and challenge reads its rules from its own settings (TRACK, CAMP, STEAM and so on). At master level, setLevel puts the harder rules below in their place, and puts the first ones back afterwards. So nothing else in the game needs to know which level is being played. */
const MASTER_RULES = {
  /* training. more: more changes of pace in each rep. red: some lights are red, [fewest lights from one to the next, how many more there may be]. */
  vo2: [
    () => TRACK,
    {
      more: true,
      zone: 0.06,
      grace: 0.95,
      even: 0.15,
      flow: 14,
      pace: { float: [0.9, 0.83, -0.3], surge: [1.08, 1.16, 0.14], kick: [1.13, 1.23, 0.13] },
      breath: { near: 0.2 },
    },
  ],
  long: [() => LONG, { early: 0.25, late: 0.45, full: 0.28, red: [3, 3], every: 8, stay: 2.6, sip: 0.2, lose: 0.3 }],
  lt: [
    () => THRESH,
    {
      zone: [44.5, 55.5],
      soft: 7,
      tire: 3.4,
      hills: [
        [
          [2.6, 5.6, 22],
          [7, 9.8, -22],
          [11.2, 15, 26],
        ],
        [
          [2.6, 5.6, -24],
          [7, 10, 27],
          [11.4, 14.4, -22],
        ],
        [
          [2.4, 5, 26],
          [6.2, 8.6, -26],
          [9.8, 12, 27],
          [13, 15, -24],
        ],
      ],
    },
  ],
  /* challenges. Each has been tried out with simulated players: a beginner hardly ever wins, a good player wins about half the time or less, and an expert usually wins.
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
  mile: [() => MILE, { pass: 0.7, zone: [45, 55], tire: 7.2, drop: 10, kick: { gap: [5, 8], stay: 1.8 } }],
  two: [() => TWO, { goal: 7180, gain: 61, lose: 12, zone: [45, 55], tire: 6, swap: { stay: 1.9, miss: 4 } }],
  ultra: [
    () => ULTRA,
    { pass: 0.8, zone: [44.5, 55.5], tire: 4.2, flat: 2.6, last: { energy: 22, water: 18, salt: 30, loo: 44 } },
  ],
  horse: [
    () => HORSE,
    { horses: HORSE.horses.map(([n, a, b, pace, vet, c]) => [n, a, b, pace + 0.015, vet - 0.3, c]) },
  ],
  tube: [() => TUBE, { train: [4.2, 26, 32.6] }],
  steam: [() => STEAM, { home: 64, clock: 5213 }],
  oly: [() => OLY, { first: true, rivals: { power: [0.055, 0.12] } }],
  cross: [() => CROSS, { first: true, gain: 0.32, kick: { rivals: [0.105, 0.2] } }],
  beach: [
    () => BEACH,
    { need: 75, shells: [[75, 'Master trophy', '#ffd75a', '#a8730a']], body: { help: 300, gravity: 6.9, fade: 180 } },
  ],
};
let levelOf = '',
  levelWas = [];
const plainObj = v => v && typeof v === 'object' && !Array.isArray(v);
/* k: whose master rules to use, or '' for the ordinary ones */
const setLevel = k => {
  if (k === levelOf) return;
  for (const [T, key, was, had] of levelWas.reverse()) had ? (T[key] = was) : delete T[key];
  levelWas = [];
  levelOf = k;
  if (!k) return;
  const [from, rules] = MASTER_RULES[k],
    T = from();
  for (const [key, v] of Object.entries(rules)) {
    levelWas.push([T, key, T[key], key in T]);
    T[key] = plainObj(v) && plainObj(T[key]) ? { ...T[key], ...v } : v;
  }
};
const MASTER_STAR =
  '<svg class="mStar" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l2.700 5.800 6.300.8-4.600 4.400 1.200 6.300L10 15.200l-5.600 3.100 1.200-6.300L1 7.600l6.300-.8z"/></svg>';
/* what is different at master level, for the page before the start */
const MASTER_NOTES = {
  vo2: () => [
    'The group changes pace much more often.',
    'The green zone is narrower, and your steps have to be more even.',
    'Each breath needs better timing.',
  ],
  long: () => [
    'Press closer to the light. There is less time each side of it.',
    '<b>Some lights are red.</b> The lamp turns red early to warn you. Let that one go by without pressing.',
    'The drink signs come more often, and go away sooner.',
  ],
  lt: () => [
    'The green zone is narrower.',
    'Your legs tire faster, so the marker sinks more quickly.',
    'There are more hills, and they come one after another.',
  ],
};
/* the master level of each challenge. title: its name. short: under its medal, if that is not the same as for the challenge. goal: what to do to win it. gate: how many blocks of each kind of master training it needs, on top of all the elite ones. low: the lowest score is the best. word: the score in words.
   out: the outfit, as [name, style, three colours, hat [name, style, colour], glasses [name, style, colour]]. */
const clockWord = s => {
    s = Math.round(s);
    return `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  },
  minWord = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const MASTER_CH = {
  camp: {
    title: 'Summit camp in Kenya',
    gate: 0,
    goal: 'Finish the run, with at least 65% of it in the green',
    word: n => `${n}%`,
    trophy: 'Summit trophy',
    out: [
      'Mountain storm',
      'storm',
      '#0b7a3b',
      '#ffcf33',
      '#e0313f',
      ['Summit cap', 'cap', '#0b7a3b'],
      ['Glacier goggles', 'goggles', '#ffcf33'],
    ],
  },
  ultra: {
    title: 'Ultra marathon in the heat',
    gate: 0,
    goal: 'Reach Mount Fuji, with at least 80% of the way at a steady pace',
    word: n => `${n}% steady`,
    trophy: 'Mount Fuji trophy',
    out: [
      'Red dragon',
      'dragon',
      '#c8202f',
      '#ffcf33',
      '#ffffff',
      ['Red dragon hat', 'dragon', '#c8202f'],
      ['Dragon fire shades', 'flame', '#ffcf33'],
    ],
  },
  cross: {
    title: 'European cross country: gold only',
    gate: 0,
    goal: 'Win the race. Only first place counts',
    low: true,
    word: minWord,
    trophy: 'King of the mud trophy',
    out: [
      'Mud king',
      'suit',
      '#5b1fd0',
      '#ffcf33',
      '#ffffff',
      ['Mud king cap', 'cap', '#5b1fd0'],
      ['Mud king shades', 'sport', '#ffcf33'],
    ],
  },
  beach: {
    title: 'Windy beach run',
    gate: 0,
    goal: 'Run 75 metres in the wind without falling over',
    word: n => `${(n / 100).toFixed(1)} metres`,
    trophy: 'Stormy seas trophy',
    out: [
      'Coral shark',
      'shark',
      '#ff7a59',
      '#ffe0a0',
      '#ffffff',
      ['Coral fin hat', 'shark', '#ff7a59'],
      ['Beach diving goggles', 'shark', '#0f6fa8'],
    ],
  },
  two: {
    title: 'Marathon in 1:59:40',
    short: '1:59:40',
    gate: 2,
    goal: 'Help Eliud Kipchoge finish in under 1:59:40',
    low: true,
    word: clockWord,
    trophy: '1:59:40 trophy',
    out: [
      'Record pacer',
      'suit',
      '#17131f',
      '#2bff88',
      '#ffffff',
      ['Record pacer cap', 'cap', '#17131f'],
      ['Laser shades', 'sport', '#2bff88'],
    ],
  },
  mile: {
    title: 'Oregon 1500m: record pace',
    gate: 2,
    goal: 'Stay with the stars, and score at least 210 points',
    word: n => `${n} points`,
    trophy: 'Record pace trophy',
    out: [
      'Black and gold',
      'mile',
      '#17131f',
      '#ffcf33',
      '#ffffff',
      ['Black and gold cap', 'cap', '#17131f'],
      ['Golden shades', 'sport', '#ffcf33'],
    ],
  },
  horse: {
    title: 'Man v Horse: the champions',
    gate: 2,
    goal: 'Get home before three faster horses',
    low: true,
    word: clockWord,
    trophy: 'Champion rider’s cup',
    out: [
      'Derby winner',
      'final',
      '#5b1fd0',
      '#ffcf33',
      '#ffffff',
      ['Champion’s ears and mane', 'horse', '#e9e3dc'],
      ['Derby goggles', 'sport', '#ffcf33'],
    ],
  },
  tube: {
    title: 'Race the Tube: express train',
    gate: 4,
    goal: 'Catch a much faster train',
    low: true,
    word: n => `${(n / 10).toFixed(1)} seconds`,
    trophy: 'Midnight express trophy',
    out: [
      'Midnight express',
      'storm',
      '#17131f',
      '#2bff88',
      '#ff2bd6',
      ['Night camera', 'tube', '#2bff88'],
      ['Neon shades', 'sport', '#ff2bd6'],
    ],
  },
  steam: {
    title: 'Beat the Steam Train: flying express',
    gate: 4,
    goal: 'Get home before a faster engine',
    low: true,
    word: clockWord,
    trophy: 'Flying express trophy',
    out: [
      'Flying express',
      'steam',
      '#0f5c3a',
      '#c8202f',
      '#ffcf4a',
      ['Express driver’s cap', 'steam', '#0f5c3a'],
      ['Brass goggles', 'round', '#ffcf4a'],
    ],
  },
  oly: {
    title: 'Olympic final: gold only',
    gate: 4,
    goal: 'Win the race. Only gold counts',
    low: true,
    word: n => `${minWord(Math.floor(n / 100))}.${String(n % 100).padStart(2, '0')}`,
    trophy: 'Double champion trophy',
    out: [
      'Double champion',
      'final',
      '#ffcf33',
      '#17131f',
      '#ffffff',
      ['Golden visor', 'visor', '#ffcf33'],
      ['Champion’s shades', 'sport', '#17131f'],
    ],
  },
};
/* the prizes, made in the same way as the ones in settings.js. master: the challenge that each belongs to */
const MASTER_PRIZES = Object.entries(MASTER_CH).map(
  ([
    k,
    {
      trophy,
      title,
      out: [name, style, c, d, e, hat, glass],
    },
  ]) => {
    const long = style === 'suit',
      it = (part, words) => ({
        id: `m2${part}${k}`,
        name: `${name} ${words}`,
        c,
        d,
        e,
        style,
        ...(long ? { long } : {}),
      });
    return {
      n: k + '2',
      master: k,
      name: trophy,
      title,
      outfit: name,
      medal: ['master', '#ffcf4a', '#6a2fd0'],
      label: '★',
      sky: ['#12062b', '#6a2fd0'],
      vest: it('v', long ? 'tracksuit top' : 'vest'),
      kit: {
        short: it('s', long ? 'tracksuit trousers' : 'shorts'),
        sock: { ...it('x', 'socks'), long: undefined, style: long ? 'mile' : style },
        hat: { id: `m2h${k}`, name: hat[0], c: hat[2], style: hat[1] },
        glass: { id: `m2g${k}`, name: glass[0], c: glass[2], style: glass[1] },
      },
    };
  },
);
const masterPrize = k => MASTER_PRIZES.find(a => a.master === k);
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
const masterBadge = (k, won) => {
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
    'You will need smooth landings all the way, and full steam as often as you can.',
  ],
  oly: () => ['A medal is not enough this time. You have to win gold.', 'The other runners have a stronger finish.'],
});

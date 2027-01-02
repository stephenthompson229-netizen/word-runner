/* GAME SETTINGS: change prices, times and courses here. All times are in seconds. */
const START_TIME = 28.5 * 60; /* first 5k with no training or kit */
const GOAL = 18 * 60; /* beat this to win the lifetime achievement award. Four faster awards follow it */
const LUCK = 6; /* each race is up to this much faster or slower on the day */

/* hill: seconds this course costs compared with the flattest. These are estimates.
   Add new courses at the END: result codes store a course by its place in this list. The scenery is in art.js. */
const COURSES = [
  {
    id: 'peninsula',
    name: 'Greenwich Peninsula',
    area: 'North Greenwich',
    hill: 0,
    note: 'Flat and fast beside the Thames.',
  },
  {
    id: 'whitstable',
    name: 'Whitstable',
    area: 'Tankerton seafront',
    hill: 6,
    note: 'A sea breeze along the promenade.',
  },
  { id: 'sutcliffe', name: 'Sutcliffe Park', area: 'Eltham', hill: 8, note: 'Laps around the park and its ponds.' },
  {
    id: 'canterbury',
    name: 'Canterbury',
    area: 'Canterbury',
    hill: 12,
    note: 'Riverside running with the cathedral in the distance.',
  },
  {
    id: 'charlton',
    name: 'Charlton',
    area: 'Charlton Park',
    hill: 25,
    note: 'Laps on grass, so it feels slower underfoot.',
  },
  { id: 'hilly', name: 'Hilly Fields', area: 'Lewisham', hill: 45, note: 'The tough one. The clue is in the name.' },
  { id: 'dulwich', name: 'Dulwich', area: 'Dulwich Park', hill: 3, note: 'Smooth, quick laps around the park.' },
  { id: 'peckham', name: 'Peckham Rye', area: 'Peckham', hill: 10, note: 'Winding paths with gentle ups and downs.' },
  {
    id: 'thamespath',
    name: 'Thames Path, Woolwich',
    area: 'Woolwich',
    hill: 14,
    note: 'Out along the river, with a big mound to climb at the turn.',
  },
  {
    id: 'bexley',
    name: 'Bexley',
    area: 'Danson Park',
    hill: 35,
    note: 'Around the lake, then a steady climb past the big house.',
  },
];

const LEVELS = [
  { id: 'e', name: 'Easy', pts: 10 },
  { id: 'm', name: 'Medium', pts: 20 },
  { id: 'h', name: 'Hard', pts: 30 },
];

/* TRAINING. One block bought in the shop stands for about three weeks of running. Each kind builds one of the three running systems.
   The body model below turns the blocks into a VO2 max, a threshold and a running economy, and those give the 5k time.
   sys is the runner's system; doing says what the block is made of, using the runner's own paces. */
/* the VO2 max session the player runs on the track. secs: how long one rep lasts on screen, for a new runner and for a fully trained one. rest: the recovery on screen, shown as jog seconds.
   need: steps a minute to stay with the group in each rep. push: the group's speed in each rep, against the runner's own VO2 max pace.
   rise and fall: seconds for effort to climb and to drop. warn: effort has to come down to this after hitting the maximum.
   These are the settings of the first level. The others are in src/sessions/levels.js.
   does: how the group changes pace. What is not on the list is run at a steady pace. pace: what the group does during a rep: [its speed, its steps a minute, how much harder it feels], against its usual ones. zone: how near the right rhythm earns full marks. soft: how far outside that still earns some. grace: seconds after each change that do not count.
   even: how close a step has to be to the beat to be smooth. flow: smooth steps in a row to be in flow, ease: how much easier that feels, and slip: how many of those steps an uneven one costs. share: how much of the score comes from rhythm, smooth steps and breathing.
   breath: on is whether there is any breathing to do, then seconds to the first breath of a recovery, seconds between breaths, and how close a tap has to be. */
const TRACK = {
  reps: 3,
  metres: 800,
  secs: [22, 18],
  rest: 9,
  jog: 90,
  need: [185, 193, 205],
  push: [0.98, 1, 1.02],
  rise: 9,
  fall: 5,
  warn: 0.7,
  does: ['surge'],
  pace: { steady: [1, 1, 0], float: [0.95, 0.91, -0.25], surge: [1.05, 1.09, 0.1], kick: [1.08, 1.14, 0.1] },
  zone: 0.12,
  soft: 0.34,
  grace: 1.5,
  even: 0.25,
  flow: 10,
  ease: 0.07,
  slip: 4,
  share: [0.6, 0.2, 0.2],
  breath: { on: false, first: 1, every: 1.55, near: 0.32 },
};
/* the long run the player runs with three clubmates. mins: how long the run is meant to be, and secs: how long it lasts on screen. beat: seconds between green lights.
   A press counts from "early" seconds before the light until "late" seconds after it. It earns full marks up to "full" seconds after it. gain and lose: how much rhythm a good press wins and a miss costs. wait: the group never gets further ahead than this, in metres.
   sips: the drink sign comes up at "first" seconds, then every "every" seconds, and stays for "stay". These times put it just after a light. breath: seconds after a drink before the lights count again. dry: seconds until a runner who never drinks has no energy left. sip: the energy each drink gives back. drinks: how much of the score comes from drinking on time; the rest is for the green lights. */
/* how much of a training block a session the player runs is worth, by score. A score of 75% earns one full block, the same as training that is only bought. */
const BOOST = { least: 0.4, most: 1.2 };
const LONG = {
  mins: 75,
  secs: 54,
  beat: 2,
  early: 0.35,
  late: 0.65,
  full: 0.45,
  gain: 0.3,
  lose: 0.25,
  wait: 30,
  first: 8.8,
  every: 12,
  stay: 4.5,
  breath: 0.9,
  dry: 36,
  sip: 0.28,
  drinks: 0.2,
};
/* the lactate threshold session, on the hills of Oxleas Wood. mins: how long each rep is meant to be. secs: how long it lasts on screen, and rest: the jog after it. These fit the music, which has 8 bars to a rep and 2 to a rest.
   The effort marker runs from 0 to 100, and zone is where the threshold is. press: how far one press moves it. tire: how much it sinks each second by itself. soft: how far outside the zone still earns some marks. start: effort at the start of a rep.
   hills: for each rep, [starts at, ends at, how much harder it feels]. A minus is downhill. */
const THRESH = {
  reps: 3,
  mins: 10,
  set: 1.875,
  secs: 15,
  rest: 3.75,
  bar: 1.875,
  zone: [41, 59],
  press: 5,
  tire: 2.4,
  soft: 10,
  start: 18,
  hills: [
    [[5, 10, 24]],
    [
      [3.5, 7.5, -22],
      [10, 15, 26],
    ],
    [
      [3.5, 7.5, 27],
      [9, 13, -24],
    ],
  ],
};
/* the training group: Cambridge Harriers, whose home track is at Sutcliffe Park in Eltham */
const CLUB = {
  name: 'Cambridge Harriers',
  place: 'Sutcliffe Park track',
  vest: { id: 'club', c: '#8fc6f2', d: '#17131f', style: 'club' },
};
const TRAIN_MAX = 14,
  TRAIN_COST = 50,
  BLOCK_WEEKS = 3;
/* elite blocks: once all three kinds of training reach TRAIN_MAX, each can go on to this many. Every elite block takes the same number of seconds off a 5k. */
const ELITE = { max: 18, saves: 5 };
/* tries at a challenge. Paying to enter gives n of them, and the same again for its master level. After that, won or not, each n more cost this many points. Practice is always free. */
const TRIES = { n: 5, cost: 50 };
/* master level: for runners who have finished everything else. Once all three kinds of training reach ELITE.max, each can go on to `max` blocks, in sessions that need much more accuracy. saves: the seconds each of those blocks takes off a 5k.
   cost: the points to enter the master level of a challenge, paid once (see TRIES). gain: what a master trophy adds to the runner, as a share of what the first trophy was worth (see BUILD). The rules of each master level are in master.js.
   sessions: the kinds of training. full: the score that earns one whole block, steep: how much more or less each step of the score is worth, and least: what finishing always earns. */
const MASTER = {
  max: 24,
  saves: 1.5,
  cost: 300,
  gain: 0.15,
  sessions: ['vo2', 'long', 'lt'],
  full: 0.85,
  steep: 2,
  least: 0.25,
};
/* THE LEVELS OF TRAINING. Each kind of training has its own level. at: the blocks that each level starts at. The sixth is elite, and the last is master.
   good and poor: a score of at least, or under, this many out of 100. row of them one after the other make the session one notch stricter or gentler, up to `most` notches each way. notch: how much smaller each notch makes the green zone and the time to press, as a share.
   The sums are in src/core/level.js, and what changes at each level is in src/sessions/levels.js. */
const TRAIN_LEVELS = {
  at: [0, 3, 6, 9, 12, TRAIN_MAX, ELITE.max],
  good: 90,
  poor: 70,
  row: 2,
  most: 3,
  notch: { vo2: 0.1, long: 0.13, lt: 0.1 },
};
/* the fastest and slowest 5k that is believed, in seconds. A time outside these is left out of a save or a leaderboard, so `fast` has to stay below the best time the game can give, which is about 9:35. */
const TIMES = { fast: 540, slow: 3600 };
/* the altitude camp in Kenya, open to anyone who has broken 18 minutes (GOAL). What it does for the runner is in BUILD.
   km: how long the run is meant to be, and secs: how long it lasts on screen. zone, press and start work as in THRESH. tire: how much the runner slows down each second without a push. easy: seconds at the start before anyone can be dropped. drop: metres behind the leaders when the runner is left behind.
   moves: [starts at, ends at, how much harder it feels, what it is]. A surge is the leaders speeding up, so the runner has to push.
   drink: the first sign comes at a random time between the two "first" seconds, then each one a random "gap" after the last. stay: seconds to press Drink before the runner has to stop. */
const CAMP = {
  cost: 350,
  km: 10,
  secs: 56,
  zone: [42, 58],
  press: 5,
  tire: 4.6,
  start: 30,
  easy: 3,
  drop: 25,
  moves: [
    [6, 11, 24, 'up'],
    [14.5, 19, -22, 'surge'],
    [22.5, 28, 26, 'up'],
    [31, 35.5, -24, 'down'],
    [39, 43.5, 24, 'up'],
    [47, 54, -22, 'surge'],
  ],
  drink: { first: [5, 11], gap: [7, 15], stay: 4 },
};
/* what finishing the altitude camp wins: a badge, and an outfit in the colours of the flag of Kenya. The badge and the party are drawn in party.js. */
const CAMP_PRIZE = {
  n: 'kenya',
  name: 'Altitude champion badge',
  outfit: 'Kenya celebration',
  vest: { id: 'ake', name: 'Kenya flag vest and cape', c: '#17131f', d: '#c8202f', e: '#0b7a3b', style: 'kenya' },
  kit: {
    short: { id: 'kke', name: 'Kenya flag shorts', c: '#17131f', d: '#c8202f', e: '#0b7a3b', style: 'kenya' },
    sock: { id: 'xke', name: 'Kenya flag socks', c: '#0b7a3b', d: '#c8202f', e: '#17131f', style: 'kenya' },
    hat: { id: 'hke', name: 'Kenya flag cap', c: '#0b7a3b', style: 'kenya' },
    glass: { id: 'gke', name: 'Party shades', c: '#c8202f', style: 'kenya' },
  },
};
/* the runners at the altitude camp: the last three men to hold the marathon world record, the runners who were second at the 2025 and 2026 London Marathons, and Jake Barraclough, a British runner who films his training in Japan.
   Checked on 29 December 2026 with World Athletics, Wikipedia and race reports. dx: metres in front of the player's runner. A minus is behind. */
const LEADERS = [
  {
    name: 'Sabastian Sawe',
    tag: 'Sawe',
    from: 'Kenya',
    time: '1:59:30',
    did: 'World record, London, April 2026',
    dx: 18,
    y: 354,
    vest: { id: 'ke1', c: '#c8202f', d: '#17131f', style: 'band' },
  },
  {
    name: 'Yomif Kejelcha',
    tag: 'Kejelcha',
    from: 'Ethiopia',
    time: '1:59:41',
    did: 'Second in London, April 2026',
    dx: 12,
    y: 342,
    vest: { id: 'et1', c: '#12a150', d: '#ffd21f', style: 'band' },
  },
  {
    name: 'Kelvin Kiptum',
    tag: 'Kiptum',
    from: 'Kenya',
    time: '2:00:35',
    did: 'World record, Chicago, October 2023',
    dx: 6,
    y: 350,
    vest: { id: 'ke2', c: '#17131f', d: '#c8202f', style: 'band' },
  },
  {
    name: 'Eliud Kipchoge',
    tag: 'Kipchoge',
    from: 'Kenya',
    time: '2:01:09',
    did: 'World record, Berlin, September 2022',
    dx: -7,
    y: 344,
    vest: { id: 'ke3', c: '#ffffff', d: '#c8202f', style: 'band' },
  },
  {
    name: 'Jacob Kiplimo',
    tag: 'Kiplimo',
    from: 'Uganda',
    time: '2:03:37',
    did: 'Second in London, April 2025',
    dx: -13,
    y: 356,
    vest: { id: 'ug1', c: '#ffd21f', d: '#17131f', style: 'band' },
  },
  {
    name: 'Jake Barraclough',
    tag: 'Barraclough',
    from: 'Great Britain',
    time: '2:14:55',
    did: 'Tokyo, March 2025. Known online as Ran to Japan',
    dx: 25,
    y: 346,
    vest: { id: 'gb1', c: '#8fe04a', d: '#1f5fd6', e: '#1fb8a6', style: 'slant' },
    more: 'jake',
  },
];
/* the world-class 1500m in Oregon, only for elite runners: everyone who has finished all TRAIN_MAX blocks of each kind of training. It works like CAMP but is harder.
   points: the most a perfect run wins. Racing again only wins the difference over your best. pace: the finishing time on the clock. still: the score given when animations are turned off.
   kick: the sign comes at random times. stay: seconds to press Kick. miss: metres the stars gain. share: how much of the score comes from kicks. moves: 'wind' is a headwind, 'tail' a tailwind and 'surge' the stars speeding up. */
const MILE = {
  cost: 350,
  points: 300,
  secs: 60,
  pace: 210,
  still: 0.75,
  board: 'EUGENE, OREGON',
  zone: [44, 56],
  press: 5,
  tire: 6.2,
  start: 30,
  easy: 3,
  drop: 15,
  moves: [
    [8, 11.5, -20, 'tail'],
    [16, 20, 22, 'wind'],
    [24, 28, -24, 'surge'],
    [32, 36, 26, 'wind'],
    [40, 44, -24, 'tail'],
    [48, 52, 26, 'wind'],
    [54.5, 60, -26, 'surge'],
  ],
  kick: { first: [5, 9], gap: [6, 11], stay: 2.5, miss: 7, share: 0.3 },
};
const MILE_PRIZE = {
  n: 'mile',
  name: 'World-class 1500m badge',
  outfit: 'Track star',
  vest: { id: 'ami', name: 'Track star vest', c: '#14224f', d: '#ff5a3c', e: '#ffffff', style: 'mile' },
  kit: {
    short: { id: 'kmi', name: 'Track star shorts', c: '#14224f', d: '#ff5a3c', e: '#ffffff', style: 'mile' },
    sock: { id: 'xmi', name: 'Lane line socks', c: '#ff5a3c', d: '#ffffff', e: '#14224f', style: 'mile' },
    hat: { id: 'hmi', name: 'Track star cap', c: '#ff5a3c', style: 'cap' },
    glass: { id: 'gmi', name: 'Race day shades', c: '#ff5a3c', style: 'sport' },
  },
};
/* the five 1500m runners. Checked on 29 December 2026 with World Athletics and Wikipedia. dx: metres in front of the player's runner. A minus is behind. */
const PXM = 11; /* drawing units to a metre */
const MILE_STARS = [
  {
    name: 'Josh Kerr',
    tag: 'Kerr',
    from: 'Great Britain',
    time: '3:27.62',
    did: 'Mile world record, 3:42.66, London, July 2026',
    dx: 18,
    y: 354,
    more: 'kerr',
    hair: ['short', '#6b4527'],
    skin: '#f0c4a4',
    skinD: '#c99a7c',
    vest: { id: 'mgb', c: '#1b2f7a', d: '#e0383e', style: 'band' },
  },
  {
    name: 'Jakob Ingebrigtsen',
    tag: 'Ingebrigtsen',
    from: 'Norway',
    time: '3:26.73',
    did: 'Olympic 1500m champion, Tokyo 2021',
    dx: 11,
    y: 342,
    hair: ['short', '#c9a063'],
    skin: '#f3ccb0',
    skinD: '#cda287',
    vest: { id: 'mno', c: '#d3202f', d: '#ffffff', style: 'band' },
  },
  {
    name: 'Cole Hocker',
    tag: 'Hocker',
    from: 'United States',
    time: '3:27.65',
    did: 'Olympic 1500m champion, Paris 2024',
    dx: 5,
    y: 350,
    more: 'hocker',
    hair: ['short', '#4a3020'],
    skin: '#efc3a2',
    skinD: '#c8997a',
    vest: { id: 'mu1', c: '#ffffff', d: '#1b3f8f', style: 'band' },
  },
  {
    name: 'Phanuel Koech',
    tag: 'Koech',
    from: 'Kenya',
    time: '3:27.72',
    did: 'World under-20 record, 2025',
    dx: -7,
    y: 344,
    hair: ['fade', '#151015'],
    skin: '#5c3a28',
    skinD: '#452a1c',
    vest: { id: 'mke', c: '#17131f', d: '#c8202f', style: 'band' },
  },
  {
    name: 'Yared Nuguse',
    tag: 'Nuguse',
    from: 'United States',
    time: '3:27.80',
    did: 'Olympic 1500m bronze, Paris 2024',
    dx: -13,
    y: 356,
    hair: ['curly', '#151015'],
    skin: '#7a4c32',
    skinD: '#5c3824',
    vest: { id: 'mu2', c: '#1b3f8f', d: '#ffffff', style: 'sash' },
  },
];
/* the wobbly beach run, open to everybody. The physics (makeBeach) and the drawing are in beach.js.
   body: mass: kilograms of the body, a thigh and a shin. hip and knee: the strength of the muscles. hipSpeed and kneeSpeed: how fast they move. help and calm: how much the body is held upright at the start. fade: the metres over which that help runs out, and least: the share that is always left. lean: how far forward it leans. grip: how well feet hold on the sand.
   stall: the run ends after `end` seconds without getting `step` metres further, with a warning after `warn` seconds, or as soon as the runner is `back` metres behind their furthest point.
   shells: metres to win each shell. */
const BEACH = {
  cost: 100,
  stall: { warn: 2, end: 4, step: 0.2, back: 1.5 },
  body: {
    mass: [50, 7.5, 4.6],
    hip: 774,
    knee: 540,
    hipSpeed: 7.8,
    kneeSpeed: 6,
    gravity: 6.7,
    help: 330,
    calm: 15,
    lean: 0.32,
    grip: 1.18,
    fade: 200,
    least: 0.1,
  },
  shells: [
    [5, 'Cockle shell', '#f3d9c4', '#b98a6a'],
    [20, 'Coral shell', '#ff9d8a', '#c4482f'],
    [50, 'Pearl shell', '#f4f6ff', '#8d9ac8'],
    [100, 'Golden shell', '#ffd75a', '#a8730a'],
  ],
};
/* the European Cross Country Championships in Belgrade, open after `blocks` blocks of each kind of training. The race (makeCross) and the drawing are in cross.js.
   Five laps, and then a last hill and the finishing straight. lap, hill and finish are metres on the screen, and real is the distance that the player reads. speed: metres a second on the screen. clock: race seconds for each second on the screen.
   gain: metres a second won on the leaders in the green. low and high: metres a second lost for each step under the green, and tiredness added for each step over it. jumps: metres won or lost at the bales and at the barrier. blown: how long the legs are gone after going too hard, and what it costs a second.
   kick: need: taps a minute for full speed. top: how much faster that is. rivals: the weakest and the strongest finish. */
const CROSS = {
  cost: 250,
  blocks: 10,
  laps: 5,
  lap: 280,
  hill: 1400,
  finish: 1580,
  real: 8000,
  speed: 19,
  clock: 15.9,
  zone: [43, 57],
  press: 5,
  tire: 5.6,
  start: 38,
  mud: [22, 62],
  bales: 92,
  bend: [112, 140],
  sand: [156, 190],
  barrier: 222,
  feel: { mud: 18, sand: 15, bend: -20, worse: 2.4 },
  gain: 0.34,
  low: 0.043,
  high: 150,
  jumps: { bales: [0.4, -2.6], barrier: [1.2, -4] },
  window: [-1.2, 9.5],
  blown: [3, 2.6],
  kick: { need: 490, top: 0.2, rivals: [0.097, 0.195] },
};
const CROSS_PRIZE = {
  n: 'cross',
  name: 'European cross country medal',
  outfit: 'Champion’s tracksuit',
  vest: {
    id: 'acr',
    name: 'Champion’s tracksuit top',
    c: '#152a6e',
    d: '#e0313f',
    e: '#ffffff',
    style: 'suit',
    long: true,
  },
  kit: {
    short: {
      id: 'kcr',
      name: 'Champion’s tracksuit trousers',
      c: '#152a6e',
      d: '#e0313f',
      e: '#ffffff',
      style: 'suit',
      long: true,
    },
    sock: { id: 'xcr', name: 'Muddy mile socks', c: '#ffffff', d: '#7a5230', e: '#152a6e', style: 'final' },
    hat: { id: 'hcr', name: 'Tracksuit cap', c: '#e0313f', style: 'cap' },
    glass: { id: 'gcr', name: 'Winter sun shades', c: '#152a6e', style: 'sport' },
  },
};
/* everybody who won a senior men's medal at the European Cross Country Championships from 2021 to 2026. Checked on 29 December 2026 with European Athletics, World Athletics, World-Track and Wikipedia. */
const CROSS_FIELD = [
  {
    name: 'Jakob Ingebrigtsen',
    tag: 'Ingebrigtsen',
    from: 'Norway',
    did: 'Gold in 2021, 2022 and 2024',
    hair: ['short', '#c9a063'],
    skin: '#f3ccb0',
    skinD: '#cda287',
    vest: { id: 'cno', c: '#d3202f', d: '#ffffff', style: 'band' },
    plus: 0.012,
  },
  {
    name: 'Yann Schrub',
    tag: 'Schrub',
    from: 'France',
    did: 'Gold in 2023 and 2026',
    hair: ['short', '#3a2618'],
    skin: '#efc3a2',
    skinD: '#c8997a',
    vest: { id: 'cfr', c: '#2450b0', d: '#ffffff', style: 'band' },
    plus: 0.01,
  },
  {
    name: 'Thierry Ndikumwenayo',
    tag: 'Ndikumwenayo',
    from: 'Spain',
    did: 'Gold in 2025, bronze in 2024',
    hair: ['fade', '#151015'],
    skin: '#5c3a28',
    skinD: '#452a1c',
    vest: { id: 'ces', c: '#c8202f', d: '#ffd23d', style: 'band' },
    plus: 0.008,
  },
  {
    name: 'Rodrigue Kwizera',
    tag: 'Kwizera',
    from: 'Spain',
    did: 'Silver in 2026, in a photo finish',
    hair: ['fade', '#151015'],
    skin: '#5c3a28',
    skinD: '#452a1c',
    vest: { id: 'ce2', c: '#c8202f', d: '#ffd23d', style: 'band' },
    plus: 0.008,
  },
  {
    name: 'Jimmy Gressier',
    tag: 'Gressier',
    from: 'France',
    did: 'Silver in 2025, bronze in 2021',
    hair: ['short', '#6b4527'],
    skin: '#f0c4a4',
    skinD: '#c99a7c',
    vest: { id: 'cf2', c: '#2450b0', d: '#ffffff', style: 'band' },
    plus: 0.008,
  },
  {
    name: 'Emile Cairess',
    tag: 'Cairess',
    from: 'Great Britain',
    did: 'Silver in 2022',
    hair: ['curly', '#2a1c14'],
    skin: '#d9a47c',
    skinD: '#b07f5a',
    vest: { id: 'cgb', c: '#1b2f7a', d: '#e0383e', style: 'band' },
  },
  {
    name: 'Yemaneberhan Crippa',
    tag: 'Crippa',
    from: 'Italy',
    did: 'Silver in 2024',
    hair: ['short', '#151015'],
    skin: '#7a4c32',
    skinD: '#5c3824',
    vest: { id: 'cit', c: '#2f7fd0', d: '#ffffff', style: 'side' },
  },
  {
    name: 'Aras Kaya',
    tag: 'Kaya',
    from: 'Turkey',
    did: 'Silver in 2021',
    hair: ['fade', '#151015'],
    skin: '#5c3a28',
    skinD: '#452a1c',
    vest: { id: 'ctu', c: '#c8202f', d: '#ffffff', style: 'side' },
  },
  {
    name: 'Magnus Tuv Myhre',
    tag: 'Myhre',
    from: 'Norway',
    did: 'Silver in 2023',
    hair: ['short', '#b98a4e'],
    skin: '#f3ccb0',
    skinD: '#cda287',
    vest: { id: 'cn2', c: '#d3202f', d: '#ffffff', style: 'band' },
  },
  {
    name: 'Ruben Querinjean',
    tag: 'Querinjean',
    from: 'Luxembourg',
    did: 'Bronze in 2026',
    hair: ['short', '#5a3a22'],
    skin: '#efc3a2',
    skinD: '#c8997a',
    vest: { id: 'clu', c: '#4fb3e8', d: '#d3202f', style: 'band' },
  },
  {
    name: 'Dominic Lobalu',
    tag: 'Lobalu',
    from: 'Switzerland',
    did: 'Bronze in 2025',
    hair: ['fade', '#151015'],
    skin: '#3f281b',
    skinD: '#2e1c13',
    vest: { id: 'csu', c: '#d3202f', d: '#ffffff', style: 'plain' },
  },
  {
    name: 'Robin Hendrix',
    tag: 'Hendrix',
    from: 'Belgium',
    did: 'Bronze in 2023',
    hair: ['short', '#7a5230'],
    skin: '#f0c4a4',
    skinD: '#c99a7c',
    vest: { id: 'cbe', c: '#17131f', d: '#ffd23d', style: 'band' },
  },
  {
    name: 'Isaac Kimeli',
    tag: 'Kimeli',
    from: 'Belgium',
    did: 'Bronze in 2022',
    hair: ['fade', '#151015'],
    skin: '#6b4430',
    skinD: '#4f3122',
    vest: { id: 'cb2', c: '#17131f', d: '#ffd23d', style: 'band' },
  },
];
/* the Olympic 1500m final in London, only for runners who have finished the Oregon 1500m. Ten runners, three medals. The race itself (makeOly) and the drawing are in olympic.js.
   medals: points for bronze, silver and gold. Racing again only wins the difference over your best. speed: metres a second on the screen. clock: race seconds for each second on the screen. zone: the green part of the dial, as in MILE. press and tire: what one tap adds, and what is lost each second.
   legs: how fast the energy goes each second. tuck: sheltered behind somebody. wind: in front or out wide. fast: too fast, for each step past the green. sprint: flat out. need: taps a minute for a flat-out sprint, and top: how much faster that is than the pack.
   rivals: how strong their finish is, [weakest, strongest], and how far from the line they kick, [latest, earliest]. bell: when the Kick button opens. */
const OLY = {
  cost: 350,
  medals: [150, 250, 400],
  metres: 1500,
  speed: 20,
  clock: 2.83,
  zone: [44, 56],
  press: 5,
  tire: 5,
  start: 40,
  bell: 1100,
  lanes: 4,
  legs: { tuck: 0.0028, wind: 0.0085, fast: 0.0034, slow: -0.002, sprint: 0.05 },
  need: 265,
  top: 0.235,
  rivals: { power: [0.05, 0.115], kick: [170, 310] },
};
const OLY_MEDALS = [
  null,
  { name: 'Gold', c: '#ffd75a', d: '#a8730a' },
  { name: 'Silver', c: '#eef2f7', d: '#7d8794' },
  { name: 'Bronze', c: '#e9a56b', d: '#8a4a1c' },
];
const OLY_PRIZE = {
  n: 'oly',
  name: 'Olympic 1500m medal',
  outfit: 'London final',
  vest: { id: 'aol', name: 'London final vest', c: '#13235e', d: '#e0313f', e: '#ffffff', style: 'final' },
  kit: {
    short: { id: 'kol', name: 'London final shorts', c: '#13235e', d: '#e0313f', e: '#ffffff', style: 'final' },
    sock: { id: 'xol', name: 'London final socks', c: '#ffffff', d: '#e0313f', e: '#13235e', style: 'final' },
    hat: { id: 'hol', name: 'Laurel gold visor', c: '#ffd23d', style: 'visor' },
    glass: { id: 'gol', name: 'Podium shades', c: '#ffd23d', style: 'sport' },
  },
};
/* the four finalists who are not already in MILE_STARS. Checked on 29 December 2026 with World Athletics, Wikipedia and LetsRun. flag: the country in olympic.js. */
const OLY_MORE = [
  {
    name: 'Isaac Nader',
    tag: 'Nader',
    from: 'Portugal',
    did: 'World champion, Tokyo 2025',
    hair: ['short', '#1d1614'],
    skin: '#d9a47c',
    skinD: '#b07f5a',
    vest: { id: 'opo', c: '#c8202f', d: '#0b7a3b', style: 'band' },
  },
  {
    name: 'Jake Wightman',
    tag: 'Wightman',
    from: 'Great Britain',
    did: 'World champion, Eugene 2022',
    hair: ['short', '#7a5230'],
    skin: '#f3ccb0',
    skinD: '#cda287',
    vest: { id: 'ogb', c: '#1b2f7a', d: '#e0383e', style: 'band' },
  },
  {
    name: 'Azeddine Habz',
    tag: 'Habz',
    from: 'France',
    did: 'Ran 3:27.49 in Paris, June 2025',
    hair: ['fade', '#151015'],
    skin: '#c08a60',
    skinD: '#966844',
    vest: { id: 'ofr', c: '#2450b0', d: '#ffffff', style: 'band' },
  },
  {
    name: 'Cam Myers',
    tag: 'Myers',
    from: 'Australia',
    did: 'Ran 3:28.00 in 2026, second fastest that summer',
    hair: ['short', '#8a6236'],
    skin: '#f0c4a4',
    skinD: '#c99a7c',
    vest: { id: 'oau', c: '#f2c21a', d: '#0b7a3b', style: 'band' },
  },
];
/* the two-hour marathon at Monza, open to anyone who has broken 18 minutes (GOAL). The player is a pacer in the triangle in front of Eliud Kipchoge.
   from: the team's finishing time at the start, which is the real 2:00:25 of 2017. goal: it has to end under this. gain: seconds saved by a perfect run. lose: seconds added by never being in place. Being in place about 65% of the time, with every swap made, is just enough.
   shifts: km is which part of the marathon it covers, two laps of 2.4 km each. hard: how much faster the runner drifts back. moves: [starts at, ends at, what]. secs: how long a shift lasts on screen, and rest: the break after it. easy: seconds at the start of a shift that do not count.
   swap: when: the two signals in each shift come at random between these times. stay: seconds to press Swap. miss: seconds the team loses. hole: how much of the gap in the shield it fills. places: names for the six places, in the order of TWO_SLOTS in two.js. */
const TWO = {
  cost: 350,
  km: 42.2,
  from: 7225,
  goal: 7200,
  gain: 47,
  lose: 8,
  secs: 18,
  rest: 4,
  easy: 1.8,
  zone: [44, 56],
  press: 5,
  tire: 5.4,
  start: 34,
  shifts: [
    {
      km: [0, 4.8],
      hard: 1,
      moves: [
        [4, 7.5, 'bend'],
        [11, 14.5, 'gust'],
      ],
    },
    {
      km: [19.2, 24],
      hard: 1.08,
      moves: [
        [3, 6, 'slow'],
        [8.5, 12, 'bend'],
        [14, 17, 'gust'],
      ],
    },
    {
      km: [37.4, 42.2],
      hard: 1.16,
      moves: [
        [2.8, 6, 'bend'],
        [8, 11, 'gust'],
        [13, 17.5, 'fast'],
      ],
    },
  ],
  swap: {
    when: [
      [3.5, 7.5],
      [11, 14.8],
    ],
    stay: 2.5,
    miss: 3,
    hole: 0.25,
  },
  places: [
    'at the point of the triangle',
    'on the inside of the second row',
    'on the outside of the second row',
    'on the inside of the back row',
    'in the middle of the back row',
    'on the outside of the back row',
  ],
};
const TWO_PACER = { id: 'pace2', c: '#17131f', d: '#2bff88', style: 'side' };
const TWO_PRIZE = {
  n: 'two',
  name: 'Two-hour breaker trophy',
  outfit: 'Word Runner Pro',
  vest: { id: 'atw', name: 'WR Pro race vest', c: '#0d1f18', d: '#2bff88', e: '#ffd23d', style: 'laser' },
  kit: {
    short: { id: 'ktw', name: 'WR Pro split shorts', c: '#0d1f18', d: '#2bff88', e: '#ffd23d', style: 'laser' },
    sock: { id: 'xtw', name: 'WR Pro race socks', c: '#2bff88', d: '#0d1f18', e: '#ffd23d', style: 'laser' },
    hat: { id: 'htw', name: 'WR Pro race cap', c: '#2bff88', style: 'cap' },
    glass: { id: 'gtw', name: 'WR Pro shades', c: '#2bff88', style: 'sport' },
  },
};
/* the three runners and five of the pacers of 2017. Checked on 29 December 2026 with Wikipedia's article on Breaking2. */
const TWO_STARS = [
  {
    name: 'Eliud Kipchoge',
    tag: 'Kipchoge',
    from: 'Kenya',
    time: '2:00:25',
    did: 'On pace at 25 km, then just 25 seconds short',
    vest: { id: 'tk', c: '#ff5a3c', d: '#ffffff', style: 'plain' },
  },
  {
    name: 'Zersenay Tadese',
    tag: 'Tadese',
    from: 'Eritrea',
    time: '2:06:51',
    did: 'Dropped back at about 20 km',
    vest: { id: 'tt', c: '#2f7fd0', d: '#ffffff', style: 'plain' },
  },
  {
    name: 'Lelisa Desisa',
    tag: 'Desisa',
    from: 'Ethiopia',
    time: '2:14:10',
    did: 'Dropped back at about 16 km',
    vest: { id: 'td', c: '#f0b11d', d: '#ffffff', style: 'plain' },
  },
];
const TWO_PACERS = [
  { name: 'Bernard Lagat', tag: 'Lagat', hair: 'fade' },
  { name: 'Lopez Lomong', tag: 'Lomong' },
  { name: 'Sam Chelanga', tag: 'Chelanga', hair: 'fade' },
  { name: 'Chris Derrick', tag: 'Derrick', hue: '#6b4a2e', skin: '#f0c4a4', skinD: '#c99a7c' },
  { name: 'Andrew Bumbalough', tag: 'Bumbalough', hue: '#4a3020', skin: '#efc3a2', skinD: '#c8997a' },
];
const TRAINING = [
  {
    id: 'long',
    name: 'Long and easy runs',
    sys: 'Aerobic base',
    note: 'Builds a stronger heart, tiny blood vessels and endurance. It supports all the harder work.',
    doing: z => `75-minute runs at ${z.easy} per km`,
  },
  {
    id: 'lt',
    name: 'Lactate threshold runs',
    sys: 'Lactate threshold',
    note: 'Comfortably hard. Your body learns to clear lactate, so you can hold a faster pace.',
    doing: z => `3 x 10 minutes at ${z.lt} per km`,
  },
  {
    id: 'vo2',
    name: 'VO2 max intervals',
    sys: 'VO2 max',
    note: 'Hard repeats that raise the most oxygen your body can use, with a jog between each.',
    doing: z => `${TRACK.reps} x 800m at ${z.vo2} per km`,
  },
];
/* lo: untrained, hi: all 14 blocks of each done. The shares say how much each kind of block adds, and add up to 1.
   fade: each block adds this much of the one before. half: what a hard block is worth until there is enough base under it. */
const BODY = {
  fade: 0.97,
  half: 0.5,
  vo2: { lo: 38, hi: 56, long: 0.3, lt: 0.2, vo2: 0.5 } /* ml of oxygen per kg per minute */,
  lt: { lo: 0.76, hi: 0.9, long: 0.2, lt: 0.72, vo2: 0.08 } /* threshold as a share of VO2 max */,
  cost: { lo: 1, hi: 0.89, long: 0.45, lt: 0.25, vo2: 0.3 },
}; /* oxygen needed at a given pace: lower is better */
/* hard blocks that the training behind them can support */
const SUPPORT = { lt: t => 1 + t.long, vo2: t => (t.long + t.lt) / 2 };
/* pace zones, as a share of threshold speed */
const ZONES = [
  { name: 'Recovery', from: 0, to: 0.78, use: 'Very easy jogging' },
  { name: 'Easy', from: 0.78, to: 0.88, use: 'Long runs. You can chat' },
  { name: 'Tempo', from: 0.88, to: 0.95, use: 'Steady and strong' },
  { name: 'Threshold', from: 0.95, to: 1.02, use: 'Comfortably hard' },
  { name: 'VO2 max', from: 1.02, to: 1.16, use: '5k race pace and intervals' },
  { name: 'Sprint', from: 1.16, to: 9, use: 'Short, fast bursts' },
];
const DISTANCES = [
  ['1 mile', 1609.34],
  ['3 km', 3000],
  ['5 km', 5000],
  ['10 km', 10000],
  ['Half marathon', 21097.5],
  ['Marathon', 42195],
];
/* bands for the profile dials: [from, name] */
const VO2_BANDS = [
  [0, 'Building'],
  [41, 'Fair'],
  [45, 'Good'],
  [50, 'Excellent'],
  [54, 'Superior'],
  [66, 'Master'],
];
const END_BANDS = [
  [0, 'Beginner'],
  [4400, 'Intermediate'],
  [5200, 'Trained'],
  [6000, 'Well trained'],
  [6800, 'Expert'],
  [7500, 'Superior'],
  [9300, 'Master'],
];

/* tapping in the race. Speeds are steps a minute, one tap a step. gain is the most a perfect race saves, in seconds; worst is the most that going too fast can cost.
   Not tapping at all changes nothing. weary and sick: seconds lost each time, and how long it lasts on screen. */
const RHYTHM = { slow: 90, from: 155, to: 210, tooFast: 245, gain: 10, worst: 30, weary: [6, 3.5], sick: [15, 2.8] };
/* energy for tapping. taps: how many a normal full tank lasts. Resting wins back "rest" of a normal tank a second. Once empty, tapping does nothing until "ready" is back.
   sick: how much is lost by being sick. Food with an energy number in FUEL makes the tank bigger, in hundredths. */
const ENERGY = { taps: 36, rest: 0.03, ready: 0.15, sick: 0.25 };
const RACE_LENGTH = 21; /* how long a race lasts on screen, in seconds */

const KIT_COST = 40,
  KIT_SAVES = 3;
const VESTS = [
  { id: 'v1', name: 'Hi-vis', c: '#dcf22b', d: '#24102f', style: 'side' },
  { id: 'v2', name: 'Thames sash', c: '#1769c7', d: '#ffffff', style: 'sash' },
  { id: 'v3', name: 'Oyster hoops', c: '#ffffff', d: '#12866f', style: 'hoops' },
  { id: 'v4', name: 'Sunset halves', c: '#ff7a1a', d: '#c4166b', style: 'halves' },
  { id: 'v5', name: 'Red chevron', c: '#d3202f', d: '#ffffff', style: 'chevron' },
  { id: 'v6', name: 'Midnight stripe', c: '#1b1f4a', d: '#4fd6ff', style: 'side' },
  { id: 'v7', name: 'Purple hoops', c: '#6b2fb3', d: '#ffd23d', style: 'hoops' },
  { id: 'v8', name: 'Champion gold', c: '#f2b705', d: '#24102f', style: 'chevron' },
];
/* awards for breaking a time, slowest first. Each wins a vest, or a whole outfit (free, wins only), and a medal, and each celebration is bigger than the last.
   medal: name, light colour, dark colour. sky: top and bottom of the night sky. */
/* n is the time in minutes, where 13.5 is 13:30 */
const AWARDS = [
  {
    t: 25 * 60,
    n: 25,
    name: 'Breakthrough award',
    medal: ['bronze', '#e9a56b', '#8a4a1c'],
    sky: ['#1b2a5c', '#e07a4f'],
    vest: { id: 'a25', name: 'Breakthrough green', c: '#0f9d58', d: '#ffffff', style: 'band' },
  },
  {
    t: 22 * 60,
    n: 22,
    name: 'Rising star award',
    medal: ['silver', '#f1f4f8', '#7d8794'],
    sky: ['#0c1a45', '#2f6f8f'],
    vest: { id: 'a22', name: 'Lightning turquoise', c: '#00a9bd', d: '#fff36b', style: 'bolt' },
  },
  {
    t: 20 * 60,
    n: 20,
    name: 'Speed star award',
    medal: ['gold', '#ffe27a', '#b07a08'],
    sky: ['#12083a', '#8a1f6b'],
    vest: { id: 'a20', name: 'Starburst pink', c: '#ff2e88', d: '#ffffff', style: 'stars' },
  },
  {
    t: 19 * 60,
    n: 19,
    name: 'Elite runner award',
    medal: ['platinum', '#e6fbff', '#4f8fa3'],
    sky: ['#0a0614', '#7a1d10'],
    vest: { id: 'a19', name: 'Flame black', c: '#17131f', d: '#ff6a00', style: 'flames' },
  },
  {
    t: GOAL,
    n: 18,
    name: 'Lifetime achievement award',
    medal: ['diamond', '#ffffff', '#6d7bff'],
    sky: ['#0b0618', '#4a1450'],
    vest: { id: 'a18', name: 'Rainbow champion', c: '#ffffff', d: '#1769c7', style: 'rainbow' },
  },
  /* from here on, each wins a whole outfit. c, d and e are its colours. The art is in art.js. */
  {
    t: 17 * 60,
    n: 17,
    name: 'Storm breaker award',
    medal: ['sapphire', '#7fb2ff', '#123a9c'],
    sky: ['#05060f', '#3a1a78'],
    outfit: 'Neon storm',
    vest: { id: 'a17', name: 'Neon storm vest', c: '#1d1440', d: '#eaff3d', e: '#ff2bd6', style: 'storm' },
    kit: {
      short: { id: 'k17', name: 'Zigzag shorts', c: '#1d1440', d: '#ff2bd6', e: '#eaff3d', style: 'storm' },
      sock: { id: 'x17', name: 'High-voltage socks', c: '#eaff3d', d: '#ff2bd6', e: '#1d1440', style: 'storm' },
      hat: { id: 'h17', name: 'Lightning cap', c: '#1d1440', style: 'storm' },
      glass: { id: 'g17', name: 'Shutter shades', c: '#ff2bd6', style: 'shutter' },
    },
  },
  {
    t: 16 * 60,
    n: 16,
    name: 'Out of this world award',
    medal: ['amethyst', '#dcb8ff', '#5b1fa3'],
    sky: ['#03020c', '#2a0f6b'],
    outfit: 'Galaxy',
    vest: { id: 'a16', name: 'Galaxy vest', c: '#3a1690', d: '#ffffff', e: '#ff8a3d', style: 'galaxy' },
    kit: {
      short: { id: 'k16', name: 'Starfield shorts', c: '#24105c', d: '#ffffff', e: '#ff8a3d', style: 'galaxy' },
      sock: { id: 'x16', name: 'Shooting star socks', c: '#7a2fe0', d: '#ffffff', e: '#ffd23d', style: 'galaxy' },
      hat: { id: 'h16', name: 'Ringed planet hat', c: '#ff8a3d', style: 'planet' },
      glass: { id: 'g16', name: 'Space goggles', c: '#4fe3ff', style: 'goggles' },
    },
  },
  {
    t: 15 * 60,
    n: 15,
    name: 'Dragon runner award',
    medal: ['ruby', '#ff8d98', '#94081f'],
    sky: ['#0a0406', '#8c1c0a'],
    outfit: 'Dragon',
    vest: { id: 'a15', name: 'Dragon scale vest', c: '#0f8f4f', d: '#8dffb8', e: '#ffc928', style: 'dragon' },
    kit: {
      short: { id: 'k15', name: 'Dragon scale shorts', c: '#0b6b3c', d: '#8dffb8', e: '#ffc928', style: 'dragon' },
      sock: { id: 'x15', name: 'Fire-breather socks', c: '#e0301e', d: '#ffc928', e: '#ff7a1a', style: 'fire' },
      hat: { id: 'h15', name: 'Dragon hat', c: '#12a35b', style: 'dragon' },
      glass: { id: 'g15', name: 'Flame shades', c: '#ff5a1f', style: 'flame' },
    },
  },
  {
    t: 14 * 60,
    n: 14,
    name: 'Living legend award',
    medal: ['legend', '#fff0a0', '#a8740a'],
    sky: ['#14062b', '#b5700a'],
    outfit: 'Golden legend',
    vest: { id: 'a14', name: 'Golden vest and cape', c: '#ffcf33', d: '#7a1fd0', e: '#ffffff', style: 'legend' },
    kit: {
      short: { id: 'k14', name: 'Royal gold shorts', c: '#ffcf33', d: '#7a1fd0', e: '#ffffff', style: 'legend' },
      sock: { id: 'x14', name: 'Winged socks', c: '#ffffff', d: '#ffcf33', e: '#7a1fd0', style: 'legend' },
      hat: { id: 'h14', name: 'Champion’s crown', c: '#ffcf33', style: 'crown' },
      glass: { id: 'g14', name: 'Diamond shades', c: '#8df3ff', style: 'diamond' },
    },
  },
  /* the stretch awards. Their art is in legends.js. */
  {
    t: 810,
    n: 13.5,
    name: 'Fastest on land award',
    medal: ['topaz', '#ffd27a', '#b5620a'],
    sky: ['#2a0f08', '#d9731a'],
    outfit: 'Cheetah',
    vest: { id: 'a135', name: 'Cheetah vest', c: '#f2a93b', d: '#17131f', e: '#b56a14', style: 'cheetah' },
    kit: {
      short: { id: 'k135', name: 'Cheetah shorts', c: '#f2a93b', d: '#17131f', e: '#b56a14', style: 'cheetah' },
      sock: { id: 'x135', name: 'Cheetah socks', c: '#ffe3a0', d: '#17131f', e: '#d98a1c', style: 'cheetah' },
      hat: { id: 'h135', name: 'Cheetah cap', c: '#f2a93b', style: 'cheetah' },
      glass: { id: 'g135', name: 'Cat-eye shades', c: '#17131f', style: 'cheetah' },
    },
  },
  {
    t: 780,
    n: 13,
    name: 'Shark speed award',
    medal: ['aquamarine', '#a8f4ff', '#0a5f8c'],
    sky: ['#021326', '#0f6fa8'],
    outfit: 'Shark',
    vest: { id: 'a13', name: 'Shark vest and fin', c: '#1583c4', d: '#8fe6ff', e: '#ffffff', style: 'shark' },
    kit: {
      short: { id: 'k13', name: 'Shark bite shorts', c: '#0a3f66', d: '#5cc8ee', e: '#ffffff', style: 'shark' },
      sock: { id: 'x13', name: 'Shark tooth socks', c: '#1583c4', d: '#8fe6ff', e: '#ffffff', style: 'shark' },
      hat: { id: 'h13', name: 'Shark fin hat', c: '#1583c4', style: 'shark' },
      glass: { id: 'g13', name: 'Diving goggles', c: '#0f6fa8', style: 'shark' },
    },
  },
  {
    t: 750,
    n: 12.5,
    name: 'Phoenix award',
    medal: ['fire opal', '#ffb58a', '#b3122f'],
    sky: ['#1a0208', '#a8260f'],
    outfit: 'Phoenix',
    vest: { id: 'a125', name: 'Phoenix vest and wings', c: '#e0301e', d: '#ffc02e', e: '#ffe27a', style: 'phoenix' },
    kit: {
      short: { id: 'k125', name: 'Phoenix shorts', c: '#7a0f2a', d: '#ff5a1f', e: '#ffd23d', style: 'phoenix' },
      sock: { id: 'x125', name: 'Flame feather socks', c: '#b3122f', d: '#ff7a1a', e: '#ffe27a', style: 'phoenix' },
      hat: { id: 'h125', name: 'Phoenix crest', c: '#e0301e', style: 'phoenix' },
      glass: { id: 'g125', name: 'Firebird shades', c: '#ff5a1f', style: 'phoenix' },
    },
  },
  {
    t: 720,
    n: 12,
    name: 'Cosmic champion award',
    medal: ['starlight', '#f4eaff', '#5b1fd0'],
    sky: ['#02010a', '#3a0f7a'],
    outfit: 'Cosmic champion',
    vest: { id: 'a12', name: 'Cosmic vest and light trail', c: '#5b1fd0', d: '#4fe3ff', e: '#ff4fc4', style: 'cosmos' },
    kit: {
      short: { id: 'k12', name: 'Orbit shorts', c: '#1b0a4a', d: '#4fe3ff', e: '#ff4fc4', style: 'cosmos' },
      sock: { id: 'x12', name: 'Orbit socks', c: '#5b1fd0', d: '#4fe3ff', e: '#ff4fc4', style: 'cosmos' },
      hat: { id: 'h12', name: 'Star halo', c: '#a35bff', style: 'cosmos' },
      glass: { id: 'g12', name: 'Star shades', c: '#ffd75a', style: 'cosmos' },
    },
  },
  /* the master awards. They need master training, or nearly everything else in the game done perfectly. With all of it, the fastest time there can be is about 9:35. */
  {
    t: 690,
    n: 11.5,
    name: 'Ice dragon award',
    medal: ['ice', '#d6f6ff', '#1f7fd0'],
    sky: ['#03142b', '#2f8fd0'],
    outfit: 'Ice dragon',
    vest: { id: 'a115', name: 'Ice dragon vest', c: '#1f7fd0', d: '#c9f2ff', e: '#ffffff', style: 'dragon' },
    kit: {
      short: { id: 'k115', name: 'Ice dragon shorts', c: '#1f7fd0', d: '#c9f2ff', e: '#ffffff', style: 'dragon' },
      sock: { id: 'x115', name: 'Ice dragon socks', c: '#1f7fd0', d: '#c9f2ff', e: '#ffffff', style: 'dragon' },
      hat: { id: 'h115', name: 'Ice dragon hat', c: '#1f7fd0', style: 'dragon' },
      glass: { id: 'g115', name: 'Frost shades', c: '#8df3ff', style: 'flame' },
    },
  },
  {
    t: 660,
    n: 11,
    name: 'Snow leopard award',
    medal: ['moonstone', '#ffffff', '#5b6478'],
    sky: ['#0a1020', '#7d8fb0'],
    outfit: 'Snow leopard',
    vest: { id: 'a110', name: 'Snow leopard vest', c: '#f4f6ff', d: '#17131f', e: '#aab4c8', style: 'cheetah' },
    kit: {
      short: { id: 'k110', name: 'Snow leopard shorts', c: '#f4f6ff', d: '#17131f', e: '#aab4c8', style: 'cheetah' },
      sock: { id: 'x110', name: 'Snow leopard socks', c: '#f4f6ff', d: '#17131f', e: '#aab4c8', style: 'cheetah' },
      hat: { id: 'h110', name: 'Snow leopard cap', c: '#f4f6ff', style: 'cheetah' },
      glass: { id: 'g110', name: 'Night-eye shades', c: '#5b6478', style: 'cheetah' },
    },
  },
  {
    t: 630,
    n: 10.5,
    name: 'Northern lights award',
    medal: ['emerald', '#a8ffd6', '#0a5f4a'],
    sky: ['#02120f', '#12805f'],
    outfit: 'Northern lights',
    vest: { id: 'a105', name: 'Northern lights vest', c: '#0a5f4a', d: '#c9ffe6', e: '#ff6fd0', style: 'galaxy' },
    kit: {
      short: { id: 'k105', name: 'Northern lights shorts', c: '#0a5f4a', d: '#c9ffe6', e: '#ff6fd0', style: 'galaxy' },
      sock: { id: 'x105', name: 'Northern lights socks', c: '#0a5f4a', d: '#c9ffe6', e: '#ff6fd0', style: 'galaxy' },
      hat: { id: 'h105', name: 'Aurora planet hat', c: '#2bff88', style: 'planet' },
      glass: { id: 'g105', name: 'Aurora goggles', c: '#2bff88', style: 'goggles' },
    },
  },
  {
    t: 600,
    n: 10,
    name: 'Lightspeed award',
    medal: ['pure light', '#ffffff', '#6a2fd0'],
    sky: ['#0a0418', '#8a5fd0'],
    outfit: 'Lightspeed',
    vest: { id: 'a100', name: 'Lightspeed vest and cape', c: '#f4f6ff', d: '#17131f', e: '#ffcf33', style: 'legend' },
    kit: {
      short: { id: 'k100', name: 'Lightspeed shorts', c: '#f4f6ff', d: '#17131f', e: '#ffcf33', style: 'legend' },
      sock: { id: 'x100', name: 'Lightspeed socks', c: '#f4f6ff', d: '#17131f', e: '#ffcf33', style: 'legend' },
      hat: { id: 'h100', name: 'Lightspeed crown', c: '#f4f6ff', style: 'crown' },
      glass: { id: 'g100', name: 'Lightspeed shades', c: '#ffcf33', style: 'diamond' },
    },
  },
];
/* 5k road world records by age group, from Wikipedia's list of masters world records in road running, read on 28 December 2026.
   One a line: group (M men, W women, then the youngest age) | time | holder | country | age on the day | month | place */
const RECORDS = `
M40|13:38|Bernard Lagat|United States|41|April 2016|Carlsbad, United States
M45|14:25|Alastair Watson|Great Britain|46|May 2023|Leicester, United Kingdom
M50|14:51|Mark Kiptoo|Kenya|50|October 2026|Frankfurt, Germany
M55|15:31|Martin Rees|Great Britain|55|July 2008|Gloucester, United Kingdom
M60|16:01|Joël Rondole|France|61|October 2025|Croissy-Beaubourg, France
M65|16:35|Alastair Walker|Great Britain|65|June 2022|Carlisle, United Kingdom
M70|17:59|Alan Davies|Great Britain|71|May 2024|Swansea, United Kingdom
M75|18:45|Ed Whitlock|Canada|75|July 2006|Toronto, Canada
M80|22:41|Stephen Charlton|Great Britain|80|June 2007|Horwich, United Kingdom
M85|24:57|Stephen Charlton|Great Britain|85|August 2012|London, United Kingdom
M90|33:46|Henry Sypniewski|United States|90|October 2008|Syracuse, United States
M95|40:52|Roy Englert|United States|95|October 2017|Syracuse, United States
W40|15:43|Olga Firsová|Australia|40|July 2023|Gold Coast, Australia
W45|16:13.7|Linda Somers|United States|48|November 2009|San Jose, United States
W50|16:38.8|Tatyana Pozdniakova|Ukraine|50|August 2005|Manchester, New Hampshire, United States
W55|17:34|Lucy Elliott|Great Britain|56|June 2022|Portsmouth, United Kingdom
W60|17:45|Clare Elms|Great Britain|62|June 2026|Battersea, United Kingdom
W65|19:50.3|Sabra Harvey|United States|68|June 2017|Houston, United States
W70|21:17|Sarah Roberts|Great Britain|74|September 2024|Hatfield, United Kingdom
W75|21:33|Sarah Roberts|Great Britain|75|May 2025|Shrewsbury, United Kingdom
W80|24:08|Jan Holmquist|United States|80|May 2024|Massachusetts, United States
W85|34:23|Lenore Montgomery|Canada|86|April 2017|Carlsbad, United States
W90|46:24|Evelyn Tripp|United States|93|March 2009|Greenville, South Carolina, United States
W95|51:09|Rejeanne Fairhead|Canada|96|May 2023|Ottawa, Canada`
  .trim()
  .split('\n')
  .map(l => {
    const [g, time, name, from, age, date, place] = l.split('|'),
      [m, sec] = time.split(':'),
      n = +g.slice(1);
    return { id: g, sex: g[0], ages: `${n} to ${n + 4}`, t: m * 60 + +sec, time, name, from, age, date, place };
  });
const RAINBOW = ['#1769c7', '#e2232f', '#1c1722', '#ffc91f', '#12a150'];
const SHORTS = [
  { id: 's1', name: 'Black split', c: '#1c1722', d: '#dcf22b', style: 'side' },
  { id: 's2', name: 'Royal blue', c: '#1450b8', d: '#ffffff', style: 'side' },
  { id: 's3', name: 'Racing red', c: '#c81e2c', d: '#c81e2c', style: 'plain' },
  { id: 's4', name: 'White flash', c: '#f4f4f4', d: '#d3202f', style: 'side' },
  { id: 's5', name: 'Forest', c: '#0c6b50', d: '#ffd23d', style: 'side' },
  { id: 's6', name: 'Violet', c: '#6b2fb3', d: '#6b2fb3', style: 'plain' },
];
/* sunglasses and hats: buy a style once, then change its colour for free. They look good but save no time. The art is in drawGlasses and drawHat. */
const EXTRA_COST = 30;
const GLASSES = [
  ['classic', 'Classic'],
  ['round', 'Round'],
  ['sport', 'Sports wraparound'],
  ['aviator', 'Aviator'],
  ['heart', 'Hearts'],
  ['star', 'Stars'],
];
const HATS = [
  ['cap', 'Running cap'],
  ['back', 'Backwards cap'],
  ['visor', 'Visor'],
  ['bucket', 'Bucket hat'],
  ['beanie', 'Beanie'],
  ['bobble', 'Bobble hat'],
  ['sun', 'Sun hat'],
  ['cowboy', 'Cowboy hat'],
];
const EXTRA_COLOURS = [
  ['#17131f', 'Black'],
  ['#ffffff', 'White'],
  ['#e2232f', 'Red'],
  ['#ff7a1a', 'Orange'],
  ['#ffd23d', 'Yellow'],
  ['#12a150', 'Green'],
  ['#2f8dff', 'Blue'],
  ['#8a3ffc', 'Purple'],
  ['#ff4fa0', 'Pink'],
  ['#b98a5a', 'Tan'],
];
/* saves: total seconds saved while wearing them */
const SHOES = [
  { name: 'Old trainers', saves: 0 },
  { name: 'Carbon Tempo', cost: 80, saves: 20 },
  { name: 'Carbon Racer', cost: 160, saves: 38 },
  { name: 'Carbon Elite', cost: 260, saves: 55 },
  { name: 'Carbon Feather', cost: 320, saves: 64 },
  { name: 'Carbon Rocket', cost: 380, saves: 72 },
];
/* patterns for any carbon shoe. d is the second colour, sole is the foam. They look good but save no time. The art is in drawShoe. */
const DESIGN_COST = 30;
const DESIGNS = [
  { id: 'plain', name: 'Classic', d: '#ffffff', sole: '#ffffff' },
  { id: 'fade', name: 'Sunrise fade', d: '#ffc928', sole: '#ffffff' },
  { id: 'skin', name: 'Second skin', d: '#ffffff', sole: '#f4f7ff' },
  { id: 'retro', name: 'Retro silver', d: '#c3cad4', sole: '#d9a566' },
  { id: 'bolt', name: 'Lightning', d: '#ffe11a', sole: '#ffffff' },
  { id: 'zebra', name: 'Zebra', d: '#17131d', sole: '#ffffff' },
  { id: 'check', name: 'Chequered flag', d: '#17131d', sole: '#eaff3d' },
  { id: 'splash', name: 'Paint splash', d: '#19d3c5', sole: '#ffd9ec' },
];
const SHOE_COLOURS = [
  ['#ff3d7f', 'Pink'],
  ['#dcf22b', 'Lime'],
  ['#19b5ff', 'Sky blue'],
  ['#ff7a1a', 'Orange'],
  ['#ffffff', 'White'],
  ['#1f1b26', 'Black'],
  ['#f2e3c2', 'Cream'],
  ['#79e6c3', 'Mint'],
  ['#b497f2', 'Lilac'],
  ['#2446ff', 'Electric blue'],
  ['#e2232f', 'Red'],
  ['#e0ad2f', 'Gold'],
];
/* each lasts one race. saves below zero makes the runner slower. kind picks the shelf. */
const FUEL = [
  { id: 'sleep', kind: 'good', name: 'Good night’s sleep', cost: 10, saves: 8, note: 'Rested legs and a clear head.' },
  {
    id: 'pasta',
    kind: 'good',
    name: 'Chicken and veg pasta',
    cost: 5,
    saves: 5,
    energy: 20,
    note: 'A healthy dinner the night before.',
  },
  {
    id: 'porridge',
    kind: 'good',
    name: 'Porridge and banana',
    cost: 5,
    saves: 4,
    energy: 20,
    note: 'A steady breakfast before the start.',
  },
  { id: 'bottle', kind: 'good', name: 'Water bottle', cost: 5, saves: 3, note: 'Stay fresh to the finish.' },
  {
    id: 'gel',
    kind: 'good',
    name: 'Energy gel',
    cost: 5,
    saves: 4,
    energy: 30,
    note: 'A boost for the last kilometre.',
  },
  {
    id: 'espresso',
    kind: 'good',
    name: 'Espresso',
    cost: 5,
    saves: 4,
    note: 'A quick caffeine lift. In real life, one for grown-ups.',
  },
  {
    id: 'bicarb',
    kind: 'good',
    name: 'Bi-carb',
    cost: 10,
    saves: 7,
    note: 'Lactate buffering: it soaks up the acid that builds up with lactate, so hard running burns less. In real life, one for grown-up athletes. It can upset your stomach.',
  },
  /* the pacer also halves the time lost to a race plan that does not suit the day: see helps */
  {
    id: 'pacer',
    kind: 'pacer',
    name: 'Stephen Thompson',
    cost: 20,
    saves: 15,
    helps: 0.5,
    note: 'A super-fast pacer. Follow his flag and he keeps you on pace.',
  },
  /* the star pacers, from the challenges. Their looks are in PACER_LOOKS. helps: how much of a race plan's lost time and luck is left. Checked on 29 December 2026. */
  {
    id: 'starbarraclough',
    kind: 'pacer',
    name: 'Jake Barraclough',
    cost: 40,
    saves: 19,
    helps: 0.48,
    from: 'Great Britain',
    note: 'Known online as Ran to Japan. He left Yorkshire to train in Tokyo, and ran the marathon there in 2:14:55 in 2025.',
  },
  {
    id: 'starhocker',
    kind: 'pacer',
    name: 'Cole Hocker',
    cost: 60,
    saves: 22,
    helps: 0.45,
    from: 'United States',
    note: 'Olympic 1500m champion in Paris, 2024. Famous for his fast finish.',
  },
  {
    id: 'staringebrigtsen',
    kind: 'pacer',
    name: 'Jakob Ingebrigtsen',
    cost: 75,
    saves: 25,
    helps: 0.4,
    from: 'Norway',
    note: 'Olympic 1500m champion in Tokyo, 2021. He loves to lead from the front.',
  },
  {
    id: 'starkerr',
    kind: 'pacer',
    name: 'Josh Kerr',
    cost: 90,
    saves: 28,
    helps: 0.35,
    from: 'Great Britain',
    note: 'Mile world record holder, with 3:42.66 in London in July 2026.',
  },
  {
    id: 'starkejelcha',
    kind: 'pacer',
    name: 'Yomif Kejelcha',
    cost: 105,
    saves: 31,
    helps: 0.3,
    from: 'Ethiopia',
    note: 'Ran the London Marathon in 1:59:41 in April 2026.',
  },
  {
    id: 'starkipchoge',
    kind: 'pacer',
    name: 'Eliud Kipchoge',
    cost: 125,
    saves: 35,
    helps: 0.25,
    from: 'Kenya',
    note: 'The first person to run a marathon distance in under two hours, in 2019.',
  },
  {
    id: 'starsawe',
    kind: 'pacer',
    name: 'Sabastian Sawe',
    cost: 150,
    saves: 40,
    helps: 0.2,
    from: 'Kenya',
    note: 'Marathon world record holder, with 1:59:30 in London in April 2026.',
  },
  { id: 'burger', kind: 'junk', name: 'Burger and chips', cost: 2, saves: -10, note: 'Tasty, but it sits heavily.' },
  {
    id: 'fizzy',
    kind: 'junk',
    name: 'Fizzy drink and sweets',
    cost: 2,
    saves: -7,
    note: 'A sugar rush, then a slump.',
  },
  { id: 'doughnut', kind: 'junk', name: 'Jam doughnut', cost: 2, saves: -5, note: 'Delicious. Not very speedy.' },
];
/* how each pacer looks. The stars wear their country's colours, with no logos. */
const PACER_LOOK = {
  vest: { id: 'pacer', c: '#17131f', d: '#eaff3d', style: 'sash' },
  shorts: { id: 'pacer', c: '#17131f', d: '#eaff3d', style: 'side' },
  tier: 5,
  shoe: '#eaff3d',
  fit: 1,
  g: 'm',
  age: 'adult',
  h: 'tall',
  shape: 'mid',
  style: 'short',
  hair: '#3a2418',
  skin: '#e0a57c',
  skinD: '#b98058',
  beard: 'stubble',
  shades: true,
  flag: 'pb pacer',
};
const starLook = (tag, vest, shorts, more) => ({
  vest: { id: 'p' + tag, ...vest },
  shorts: { id: 'q' + tag, ...shorts },
  tier: 5,
  shoe: '#eaff3d',
  fit: 1,
  g: 'm',
  age: 'adult',
  h: 'tall',
  shape: 'slim',
  beard: 'none',
  hips: 'slim',
  bust: 'small',
  bare: true,
  flag: tag,
  ...more,
});
/* what people know them for: Josh Kerr's gold shield sunglasses, Jakob Ingebrigtsen's one-piece race suit, and the short hair and moustache Cole Hocker has now */
const KERR_LOOK = { glasses: { style: 'sport', c: '#e0a91c' }, bare: true },
  HOCKER_LOOK = { beard: 'tache', bare: true };
/* Jake Barraclough: short ginger hair, fuller on top, and a bright green and blue vest. No logos. */
const JAKE_LOOK = {
    style: 'quiff',
    hair: '#c4602a',
    skin: '#f7d5c0',
    skinD: '#d6a78e',
    beard: 'none',
    h: 'tall',
    bare: true,
  },
  JAKE_VEST = { c: '#8fe04a', d: '#1f5fd6', e: '#1fb8a6', style: 'slant' };
const PACER_LOOKS = {
  pacer: PACER_LOOK,
  starbarraclough: starLook(
    'Barraclough',
    JAKE_VEST,
    { c: '#1d4fb8', d: '#8fe04a', style: 'side' },
    { ...JAKE_LOOK, shoe: '#eaff3d' },
  ),
  starhocker: starLook(
    'Hocker',
    { c: '#1b2f6b', d: '#d3202f', style: 'band' },
    { c: '#1b2f6b', d: '#d3202f', style: 'side' },
    { style: 'short', hair: '#4a3020', skin: '#efc3a2', skinD: '#c8997a', h: 'mid', ...HOCKER_LOOK },
  ),
  staringebrigtsen: starLook(
    'Ingebrigtsen',
    { c: '#d3202f', d: '#ffffff', style: 'band' },
    { c: '#d3202f', d: '#1b2f6b', style: 'side' },
    { style: 'short', hair: '#b98d55', skin: '#f3ccb0', skinD: '#cda287', shoe: '#5fc8ff' },
  ),
  starkerr: starLook(
    'Kerr',
    { c: '#16285f', d: '#ffffff', style: 'band' },
    { c: '#16285f', d: '#d3202f', style: 'side' },
    { style: 'short', hair: '#6b4527', skin: '#f0c4a4', skinD: '#c99a7c', ...KERR_LOOK },
  ),
  starkejelcha: starLook(
    'Kejelcha',
    { c: '#12a150', d: '#ffd21f', style: 'band' },
    { c: '#d3202f', d: '#ffd21f', style: 'side' },
    { style: 'short', hair: '#151015', skin: '#5c3a28', skinD: '#452a1c', shoe: '#ff7a1a' },
  ),
  starkipchoge: starLook(
    'Kipchoge',
    { c: '#c8202f', d: '#17131f', style: 'band' },
    { c: '#17131f', d: '#0b7a3b', style: 'side' },
    { style: 'fade', hair: '#151015', skin: '#5c3a28', skinD: '#452a1c', h: 'mid', shoe: '#ff4f8b' },
  ),
  starsawe: starLook(
    'Sawe',
    { c: '#17131f', d: '#c8202f', style: 'band' },
    { c: '#c8202f', d: '#17131f', style: 'side' },
    { style: 'fade', hair: '#151015', skin: '#4f3122', skinD: '#3a2318', shoe: '#ffffff' },
  ),
};
/* MAN V HORSE: 22 miles over the Welsh hills against three horses and riders. It is kept back from the players until `from`. Before that, only the practice in Settings shows it. fresh: how many days it has a card of its own on the Run page.
   How the race works (makeHorse) and the drawing are in horse.js. mile: drawing units to a mile. speed: the runner's, in units a second. clock: race seconds for each second on the screen. late: how many seconds after the runner the horses start, which is 15 minutes on the race clock.
   way: the course, as [from mile, kind, name on the screen, how fast the runner is, how fast a horse is]. A horse is faster on open ground, and a runner is faster over bogs, rocks and steep descents. vet: the mile where the horses must stop to be checked.
   surge: what one costs from the legs, how long it lasts, and how much faster it is. rest: how fast legs come back. bucket: what a black bucket gives. slow: the speed in bog, in deep water, and after a trip or a bump, with how long those two last. swap: seconds to change lines.
   horses: name, colours, speed, and seconds at the vet. pot: points to win, how many more for every try that is lost, and the most there can be. The real prize grew by £1,000 a year until a runner won it. */
const HORSE = {
  cost: 250,
  from: '2026-12-31',
  fresh: 3,
  miles: 22,
  mile: 850,
  speed: 176,
  clock: 80,
  late: 11.25,
  vet: 11,
  way: [
    [0, 'town', 'Llanwrtyd Wells', 1, 1.62],
    [1.4, 'climb', 'The long climb', 0.86, 1.42],
    [4.6, 'bog', 'The open moor', 1, 1.16],
    [7.2, 'river', 'First river', 0.97, 1],
    [8.2, 'climb', 'Sheep hill', 0.86, 1.4],
    [10.4, 'top', 'Halfway hill', 0.98, 1.4],
    [11.8, 'wood', 'The forest', 1.02, 1.42],
    [14.2, 'bog', 'The high bog', 1, 1.12],
    [16.4, 'down', 'The rocky descent', 1.2, 1.02],
    [19.2, 'river', 'Last river', 0.97, 0.98],
    [20.2, 'field', 'Home fields', 1.04, 1.46],
  ],
  surge: { cost: 0.3, secs: 1.5, plus: 0.34 },
  rest: 0.013,
  bucket: 0.24,
  slow: { bog: 0.5, water: 0.45, trip: [0.38, 0.8], bump: [0.2, 1.1] },
  swap: 0.2,
  horses: [
    ['Taran', '#5a3420', '#1d1210', 1.03, 7, '#c8202f'],
    ['Seren', '#d9d3cc', '#8f8a86', 0.992, 7.4, '#2f6fd8'],
    ['Mellten', '#b5662c', '#f1dfb8', 0.956, 7.8, '#12924a'],
  ],
  pot: [100, 10, 250],
};
const HORSE_PRIZE = {
  n: 'horse',
  name: 'Golden horseshoe',
  outfit: 'Faster than a horse',
  vest: {
    id: 'aho',
    name: 'Red racing silks with a gold horseshoe',
    c: '#c8202f',
    d: '#ffffff',
    e: '#ffcf4a',
    style: 'horse',
  },
  kit: {
    short: { id: 'kho', name: 'Jockey shorts', c: '#ffffff', d: '#c8202f', e: '#12924a', style: 'horse' },
    sock: { id: 'xho', name: 'Hoof socks', c: '#5a3420', d: '#1d1210', e: '#ffcf4a', style: 'horse' },
    hat: { id: 'hho', name: 'Horse ears and mane', c: '#7a4526', style: 'horse' },
    glass: { id: 'gho', name: 'Racing goggles', c: '#12924a', style: 'sport' },
  },
};
/* Race the Tube: from Mansion House to Cannon Street on foot, to get back on the same train. It opens at `from`, which is midday on 31 December 2026 in London, and costs less for the first `intro` hours. Before that, only the practice in Settings shows it. fresh: how many days it has a card of its own on the Run page.
   How the race works (makeTube) and the drawing are in tube.js. speed: units a second at a full sprint. need: taps a minute for a full sprint. slow: the least a runner can do without tapping, as a share of the full speed.
   way: the course, as [from, kind, name, height at the start, how fast it is]. kind: plat (a platform), up and down (escalators), hall, steps, street, stairs (down), wrong (an escalator going the wrong way, which carries the runner back at `drag` of the full speed). door: where the train door is.
   train: the seconds when it sets off, when it stops at Cannon Street, and when the doors shut. clock: what the race clock says when they shut. If that time changes, change both together, so that old best times stay fair. shout, card, jump: how far ahead each one works, in units. puff: seconds between shouts. duck: how long a dodge lasts. bump: how slow a crash is, and for how long. flow: how much faster each clean pass makes the runner, and the most it can add up to. keep: how much of that is left after a crash. */
const TUBE = {
  cost: 250,
  from: '2026-12-31T12:00:00Z',
  intro: { hours: 24, off: 75 },
  fresh: 3,
  metres: 380,
  speed: 268,
  need: 385,
  slow: 0.45,
  clock: 83,
  way: [
    [0, 'plat', 'Mansion House', 0, 1],
    [760, 'up', 'Up the escalator', 0, 0.86],
    [1240, 'hall', 'Ticket hall', 180, 1],
    [1960, 'steps', 'Up the steps', 180, 0.74],
    [2320, 'street', 'Cloak Lane', 330, 1],
    [4700, 'street', 'Cannon Street', 330, 1.03],
    [7400, 'stairs', 'Down the steps', 330, 0.96],
    [7720, 'hall', 'Ticket hall', 210, 1],
    [8420, 'wrong', 'Wrong way escalator', 210, 1.04],
    [8940, 'plat', 'Cannon Street platform', 0, 1.02],
  ],
  drag: 0.42,
  door: 9760,
  end: 10100,
  train: [4.5, 28.8, 35.275],
  shout: [46, 350],
  card: [-8, 170],
  jump: [-8, 190],
  puff: 0.75,
  duck: 0.7,
  bump: [0.22, 1],
  flow: [0.02, 0.24],
  keep: 0.5,
};
const TUBE_PRIZE = {
  n: 'tube',
  name: 'Golden train ticket',
  outfit: 'Rush hour hero',
  vest: { id: 'atu', name: 'City lines vest', c: '#13294b', d: '#ffd21f', e: '#e2321f', style: 'tube' },
  kit: {
    short: { id: 'ktu', name: 'City lines shorts', c: '#13294b', d: '#ffd21f', e: '#12924a', style: 'tube' },
    sock: { id: 'xtu', name: 'Mind the gap socks', c: '#ffd21f', d: '#17131f', e: '#ffffff', style: 'tube' },
    hat: { id: 'htu', name: 'Head camera', c: '#17131f', style: 'tube' },
    glass: { id: 'gtu', name: 'Rush hour shades', c: '#e2321f', style: 'sport' },
  },
};
/* Beat the Steam Train: up a Welsh valley and back against a little steam train. It opens at `from`, which is 7pm on 30 December 2026 in London, and costs less for the first `intro` hours. Before that, only the practice in Settings shows it. done: how many other challenges a runner has to finish first.
   How the race works (makeSteam) and the drawing are in steam.js. miles, mile: the length, and drawing units to a mile. turn: the mile where everybody turns round and comes home. base: the speed of plain running, in units a second. pull: gravity. dive: how much stronger it is while the button is held.
   drag: how fast speed above the plain running speed fades away. smooth: the most degrees between the runner and the slope for a smooth landing, the speed that the first one adds, how much more each one after it in a row adds, and the most. thud: degrees for a bad landing, and the share of the speed that is left. keep: the least share of the speed that is left after any landing, even on an uphill. help: how much lighter and heavier the game may make a flight, so that it comes down on a downhill slope. Closer to 1 is harder. fade: that help is all there until the first mile, and by the second only this share of it is left.
   wall: how high the walls are, the share of the speed left after climbing one, how far past the top of a hill they stand, how many seconds before one is soon enough to let go for a leap, how fast a leap goes up, and the speed it adds. arc: where the whistles hang.
   steam: what a perfect landing and a whistle add to the boiler, what a thud takes away, how many seconds full steam lasts, the extra speed for a slow runner, and the push that everybody gets. clock: race seconds when the train gets home. train: [mile, seconds it stops there]. home: when the train gets home, in seconds. coal: each win gets the next train home this many seconds sooner, up to this many wins. tea: until the first win, the driver stops for longer. It starts after this many races lost, and each one adds this many seconds, up to the most.
   driver: when the runner goes past, the driver goes faster for this many seconds, by this share, and does it this many times in a race. chase: when the runner is more than `from` miles in front, the driver goes faster, by this share for each mile more, up to the most. ease: the same when the runner is a long way behind, but slower. This keeps the two of them near each other, so that there is always a race. slip: the pull beside the carriages: from how far behind the engine, to how far, in miles, and how much speed it adds in a second. smoke: how far behind the engine, and how far in front of it, the smoke hides the landing ring.
   gates: the level crossings. at: about where they are, in miles. shut: from how far before one the train shuts the gates, and how far past it the train is when they open. wait: the longest that a runner stands there, in seconds.
   bog: the miles between which there are bogs, how long one is, and the share of the speed left after running into it. sheep: the mile after which they wander onto the path, how far they wander, and the share of the speed left. gold: how high over the top of a hill a golden whistle hangs, and what it adds to the boiler.
   rain: the miles between which it rains, and how many degrees harder it makes a smooth landing. wind: two gusts, from mile to mile, one against the runner and one behind, either way round, and how much speed it takes or gives in a second in the air.
   sprint: how long the platform at the end is, the speed for each tap on it, and the fastest that tapping can make a runner. */
const STEAM = {
  cost: 300,
  from: '2026-12-30T19:00:00Z',
  intro: { hours: 24, off: 75 },
  fresh: 3,
  done: 1,
  miles: 14,
  mile: 1700,
  turn: 7,
  base: 185,
  pull: 330,
  dive: 3.6,
  drag: 0.2,
  smooth: [32, 30, 12, 78],
  thud: [44, 0.84],
  keep: 0.7,
  help: [0.66, 1.6],
  fade: [2, 4, 0.9],
  wall: [14, 0.72, 72, 0.4, 160, 10],
  arc: [95, 60],
  steam: { land: 0.22, whistle: 0.05, thud: 0.1, secs: 5, plus: 95, kick: 145 },
  clock: 5363,
  train: [
    [3.4, 2],
    [7, 4],
    [10.6, 2],
  ],
  home: 67.66,
  coal: { secs: 0.4, most: 5 },
  tea: { from: 2, secs: 0.7, most: 4.9 },
  driver: [1.8, 0.4, 4],
  chase: { from: 0.1, by: 1.6, most: 0.7, ease: [0.35, 0.5, 0.25] },
  slip: [0.36, 0.1, 45],
  smoke: [0.1, 0.05],
  bog: [3, 13, 84, 0.7],
  sheep: [2, 30, 0.8],
  gold: [150, 0.34],
  rain: [8.3, 10.8, 5],
  wind: {
    at: [
      [8.8, 9.9],
      [11.7, 12.7],
    ],
    push: 50,
  },
  sprint: [700, 15, 430],
  gates: { at: [4, 8.4, 11.3], shut: [1.1, 0.35], wait: 1.5 },
};
const STEAM_PRIZE = {
  n: 'steam',
  name: 'Brass engine whistle',
  outfit: 'Engine driver',
  vest: { id: 'ast', name: 'Engine driver’s overalls', c: '#24467f', d: '#e2321f', e: '#ffcf4a', style: 'steam' },
  kit: {
    short: { id: 'kst', name: 'Overall shorts', c: '#24467f', d: '#ffcf4a', e: '#17315c', style: 'steam' },
    sock: { id: 'xst', name: 'Coal dust socks', c: '#3a3540', d: '#ffcf4a', e: '#e2321f', style: 'steam' },
    hat: { id: 'hst', name: 'Driver’s cap', c: '#1b2436', style: 'steam' },
    glass: { id: 'gst', name: 'Soot goggles', c: '#c98a2b', style: 'round' },
  },
};
/* The New Year’s Swim: along the coast from Seasalter to the Old Neptune, a pub on the beach in Whitstable, before it shuts. It opens at `from`, which is 9am on 1 January 2027 in London, and costs less for the first `intro` hours. Before that, only the practice in Settings shows it. fresh: how many days it has a card of its own on the Run page.
   How the race works (makeSwim) is in src/challenges/swim/race.js. metres, metre: the length, and drawing units to a metre. speed: a plain swimmer, in units a second. clock: race seconds for each second on the screen. bar: seconds in one bar of the song, which has four beats. The song is 29 bars long, and so is the time until the pub shuts. start: the time of day when the swim begins, in minutes after midnight. shut: how many seconds on the screen until the pub shuts, which is one hour of the race.
   way: the course, as [from metre, kind, name on the screen, units from one row of trouble to the next, how many of the four lanes are shut, what is in the water].
   nets: the share of the oyster nets that are put in. Fewer makes it easier. stretch: how long each piece of current is. current: how much faster it is with it, and how much slower against it. flow: how much faster each clean row makes the swimmer, and the most it can add up to. move: how fast things go. swerve: how far ahead a kite surfer changes lane. see: how far ahead things are put in the water. body: half the length of a swimmer. swap: seconds to change lanes.
   dive: the breath that one takes, and how long it lasts. rest: how fast breath comes back. pearl: the extra speed, for how long, and the breath it gives back. gust: seconds until the first, between them, of warning, and how long one blows. It always blows on the first beat of a bar, so these are only nearly right. foil: the same for a wing foiler, and how far behind it starts. slow, hit: the speed after touching something, and for how many seconds. */
const SWIM = {
  cost: 250,
  from: '2027-01-01T09:00:00Z',
  intro: { hours: 24, off: 75 },
  fresh: 3,
  metres: 3000,
  metre: 3.7,
  speed: 150,
  clock: 3600 / 69,
  bar: 240 / 101.01,
  start: 14 * 60,
  shut: 69,
  way: [
    [0, 'marsh', 'Seasalter', 250, 1, ['net']],
    [420, 'oysters', 'The oyster beds', 235, 2, ['net', 'net', 'net', 'boat']],
    [1000, 'huts', 'The beach huts', 225, 2, ['surf', 'net', 'surf']],
    [1550, 'club', 'The sailing club', 220, 2, ['boat', 'boat', 'net', 'surf']],
    [2100, 'kites', 'Kite corner', 215, 2, ['kite', 'kite', 'surf', 'net']],
    [2560, 'town', 'Whitstable', 205, 2, ['net', 'boat', 'surf', 'kite']],
  ],
  nets: 0.65,
  stretch: 520,
  current: [0.24, 0.24],
  flow: [0.008, 0.08],
  move: { boat: 26, surf: 120, kite: 95, foil: 330 },
  swerve: 330,
  see: 620,
  body: 26,
  swap: 0.26,
  dive: { cost: 0.36, secs: 0.95 },
  rest: 0.045,
  pearl: { plus: 0.42, secs: 1.5, breath: 0.12 },
  gust: { first: 7, gap: [5, 8], warn: 1.5, secs: 1 },
  foil: { first: 16, gap: [8, 13], back: 560 },
  slow: 0.22,
  hit: { net: 1.15, boat: 1.1, surf: 0.95, kite: 0.95, foil: 0.95 },
};
const SWIM_PRIZE = {
  n: 'swim',
  name: 'Neptune’s pearl',
  outfit: 'Seaside swimmer',
  vest: { id: 'asw', name: 'Stripy bathing costume', c: '#f7f3e8', d: '#c8202f', e: '#17386b', style: 'swim' },
  kit: {
    short: { id: 'ksw', name: 'Stripy bathing shorts', c: '#f7f3e8', d: '#c8202f', e: '#17386b', style: 'swim' },
    sock: { id: 'xsw', name: 'Seaweed socks', c: '#2f8f5b', d: '#17603a', e: '#9ad86a', style: 'swim' },
    hat: { id: 'hsw', name: 'Swimming cap', c: '#ffd23d', style: 'swim' },
    glass: { id: 'gsw', name: 'Swimming goggles', c: '#23b5d8', style: 'swim' },
  },
};
/* Catch the School Bus: get up, get ready and run to the bus stop before the bus goes. It opens at `from`, which is 9am on 2 January 2027 in London. Before that, only the practice in Settings shows it.
   How it works (makeBus) is in src/challenges/bus/race.js. start: the time of day when it begins, in minutes after midnight. clock: seconds of the morning for each second on the screen. If it changes, old best times are no longer fair. leave: how many seconds on the screen until the bus goes, so 64 is 20 minutes.
   gap: seconds between one job and the next. wrong: seconds lost by choosing the wrong thing. forgot: seconds to go back for each thing that is not in the bag.
   teeth: how many strokes, the fewest seconds between two of them, and how long the froth stops you when it is too fast. list: how many things are on it, how long it is shown, and how soon it can be put away. hide: how many times a little brother swaps the boxes that your shoe is in, or 0 for no brother, how long he shows it, and the seconds for each swap.
   run: how far it is, in drawing units, how many roads there are, the units between one thing and the next, and units a second. air and low: how long a jump and a duck last. body: half the width of a runner. slow and stuck: the speed after touching something, and for how long. flow: how much faster each clean pass makes the runner, and the most it can add up to.
   look: how far from a road it is time to stop, how long it takes to look both ways, and how long the lollipop lady holds you back if you forget. */
const BUS = {
  cost: 200,
  from: '2027-01-02T09:00:00Z',
  fresh: 3,
  start: 8 * 60 + 10,
  clock: 18.75,
  leave: 64,
  gap: 0.2,
  quick: 1.1,
  wrong: 1.5,
  forgot: { far: 7, pace: [0.6, 0.5] },
  kick: { tap: 0.11, fade: 0.9 },
  teeth: { strokes: 12, least: 0.13, froth: 0.9 },
  list: { n: 4, secs: 4.5, least: 0.8 },
  hide: { swaps: 0, show: 1.1, secs: 0.45 },
  run: {
    long: 7150,
    roads: 2,
    sprint: 1100,
    gaps: { calm: [330, 430], pair: [195, 235], rest: [290, 370], steady: [240, 320] },
    speed: 205,
    air: 0.8,
    low: 0.8,
    body: 12,
    slow: 0.2,
    stuck: 0.9,
    flow: [0.015, 0.18],
    slide: 1.1,
    dash: [0.8, 0.6],
    pass: 2.6,
  },
  hold: { far: 320, secs: 1.5 },
  /* the driver waits longer after each miss in a row, from the second one. Only at the first level. */
  kind: { from: 2, secs: 4, most: 12 },
  park: { head: 300, stuck: 1.9 },
  /* the little brother, who only comes at the harder level. back: how far behind you he runs. far: how far you can get without him. near: how close he has to be before you go on. fast: how fast he catches up. ahead: how far in front he is in the last sprint. apart: the least distance between the two things that he finds. */
  bro: { on: 0, back: 62, far: 250, near: 150, fast: 1.8, ahead: 54, apart: 800 },
  snack: 4,
  look: { far: 230, secs: 0.7, late: 2.4 },
};
const BUS_PRIZE = {
  n: 'bus',
  name: 'Golden bus pass',
  outfit: 'School star',
  vest: {
    id: 'abu',
    name: 'School blazer and tie',
    c: '#18223f',
    d: '#eeaa1c',
    e: '#6d6b69',
    style: 'school',
    long: true,
    sleeve: '#2b3960',
  },
  kit: {
    short: { id: 'kbu', name: 'Grey school shorts', c: '#7d8088', d: '#63666e', e: '#9a9da5', style: 'school' },
    sock: {
      id: 'xbu',
      name: 'Striped school socks',
      c: '#7d8088',
      d: '#f9c900',
      e: '#f9c900',
      style: 'school',
      from: 0.12,
    },
    hat: { id: 'hbu', name: 'Navy beanie', c: '#18223f', style: 'beanie' },
    glass: { id: 'gbu', name: 'Round glasses', c: '#3a2a20', style: 'round' },
  },
};
/* THE PRIME QUESTION, on the Run page on New Year's Day 2027 only, from 9am to midnight in London. pts: the points for getting it right. short: the name of the badge among the medals.
   answers: [what it says, the hint for somebody who chose it]. The right one has no hint. why: the reason, once it is won. The card is in src/pages/prime.js. */
const PRIME = {
  from: '2027-01-01T09:00:00Z',
  till: '2027-01-02T00:00:00Z',
  pts: 50,
  number: 2027,
  name: 'Maths prime champion!',
  short: 'Prime',
  ask: 'Happy New Year! Is 2027 a prime number?',
  answers: [
    [
      'No, 3 goes into it',
      'Add up the digits: 2 + 0 + 2 + 7 = 11. 3 does not go into 11, so it does not go into 2027.',
    ],
    ['Yes, because it is odd', 'Lots of odd numbers are not prime. 2025 is odd, and 5 goes into it.'],
    ['Yes, only 1 and 2027 go into it', ''],
    ['No, 7 goes into it', '7 × 289 = 2023, so there are 4 left over.'],
  ],
  why: 'Only 1 and 2027 go into 2027 exactly, so it is prime. 2029 is prime as well. Two primes that are only 2 apart are called twin primes.',
};
/* WHAT EACH CHALLENGE BUILDS. hard: how hard the real thing is on the body, from 1 to 5. How hard it is to win in the game is `rating` in challenges.js. The rest is how the gain is shared out between VO2 max, the threshold, and the aerobic base and endurance, and adds up to 1.
   Every step of hard is worth BUILD.step of the runner's fitness, which is about half a percent off their 5k time. So a harder challenge gives more, and the seconds get smaller as the runner gets faster. base: endurance score points for each step that goes to the base.
   The gain comes once, the first time the challenge is finished. The beach run gives a quarter of its gain for each shell. The sums are in src/core/fitness.js (lift). */
const BUILD = {
  step: 0.006,
  base: 85,
  of: {
    beach: { hard: 1, vo2: 0.2, lt: 0.2, base: 0.6, why: 'Soft sand makes every stride work harder.' },
    ultra: { hard: 3, vo2: 0, lt: 0.1, base: 0.9, why: 'Hours of steady running build a huge aerobic base.' },
    cross: { hard: 3, vo2: 0.4, lt: 0.4, base: 0.2, why: 'Mud, sand and surges push your lungs and your legs.' },
    camp: { hard: 4, vo2: 0.6, lt: 0.2, base: 0.2, why: 'Thin mountain air teaches your body to carry more oxygen.' },
    two: {
      hard: 4,
      vo2: 0,
      lt: 0.4,
      base: 0.6,
      why: 'Holding a fast, even pace for hours lifts your threshold and endurance.',
    },
    mile: { hard: 4, vo2: 0.8, lt: 0.2, base: 0, why: 'Flat-out track racing is the best way to raise your VO2 max.' },
    horse: {
      hard: 4,
      vo2: 0.3,
      lt: 0.4,
      base: 0.3,
      why: 'Steep climbs, bogs and fast descents make you strong in every way.',
    },
    tube: {
      hard: 3,
      vo2: 0.8,
      lt: 0.2,
      base: 0,
      why: 'A flat-out sprint with stairs in it makes your heart and lungs work as hard as they can.',
    },
    steam: {
      hard: 5,
      vo2: 0.4,
      lt: 0.3,
      base: 0.3,
      why: 'Fast hills, up and down for 14 miles, build your lungs, your legs and your endurance all at once.',
    },
    swim: {
      hard: 4,
      vo2: 0.1,
      lt: 0.2,
      base: 0.7,
      why: 'A long swim against the wind builds a huge engine, without a single step on hard ground.',
    },
    bus: {
      hard: 1,
      vo2: 0.6,
      lt: 0.3,
      base: 0.1,
      why: 'A mad dash with a heavy bag is a proper sprint session before breakfast has gone down.',
    },
    oly: { hard: 5, vo2: 0.7, lt: 0.2, base: 0.1, why: 'The toughest race of all sharpens everything, VO2 max most.' },
  },
};
/* the ultra marathon with Jake Barraclough: 100 km from Tokyo to Mount Fuji, open after `blocks` long run blocks. How it works (makeUltra) and the drawing are in ultra.js.
   secs: how long it lasts on screen at an even pace. clock: race seconds for each second on the screen. zone, press, tire and start work as in THRESH. walk: seconds of walking after going too hard.
   last: how many seconds energy, water and salt last from full, and how long the toilet meter takes to fill. low: when a button starts to flash. drink: what a drink adds. tablet: what a salt tablet adds. full: eating with more energy than this gives a tummy ache, for `ache` seconds.
   foods: taken in turn from Jake's bag. need: how full the toilet meter has to be for a stop. stops: seconds for a planned stop and for an urgent one. flat: seconds with something empty before the run is over. sun: the hot part of the day, in km. hills: [from km, to km, how much harder it feels]. A minus is downhill. */
const ULTRA = {
  cost: 250,
  blocks: 8,
  km: 100,
  secs: 96,
  clock: 337.5,
  zone: [40, 60],
  press: 5,
  tire: 2.6,
  start: 50,
  easy: 3,
  walk: 4,
  last: { energy: 32, water: 26, salt: 44, loo: 62 },
  low: 0.32,
  drink: { water: 0.4, loo: 0.1 },
  tablet: 0.5,
  full: 0.78,
  ache: 4,
  need: 0.35,
  stops: [2.4, 4.6],
  flat: 4.5,
  sun: [38, 62],
  foods: [
    { name: 'Rice ball', energy: 0.42, does: 'lots of energy' },
    { name: 'Banana', energy: 0.32, does: 'good energy' },
    { name: 'Gel', energy: 0.28, water: -0.08, does: 'quick, but makes you thirsty' },
    { name: 'Miso soup', energy: 0.2, salt: 0.25, water: 0.1, does: 'energy, salt and water' },
  ],
  hills: [
    [14, 18, 18],
    [27, 31, -16],
    [55, 63, 20],
    [68, 72, -20],
    [80, 85, 22],
    [91, 95, -14],
  ],
  shout: ['RUN HARDER,', 'NOT SMARTER!'],
  scran: ['SCRAN TO', 'JAPAN!'],
  says: 'Run harder, not smarter!',
};
const ULTRA_PRIZE = {
  n: 'ultra',
  name: 'Ran to Japan 100 km medal',
  outfit: 'Samurai runner',
  vest: { id: 'aul', name: 'Samurai vest and two swords', c: '#141c3f', d: '#e2321f', e: '#ffcf4a', style: 'samurai' },
  kit: {
    short: { id: 'kul', name: 'Samurai armour shorts', c: '#141c3f', d: '#e2321f', e: '#ffcf4a', style: 'samurai' },
    sock: { id: 'xul', name: 'Samurai shin guards', c: '#1a2550', d: '#e2321f', e: '#ffcf4a', style: 'samurai' },
    hat: { id: 'hul', name: 'Samurai helmet', c: '#1a2550', style: 'samurai' },
    glass: { id: 'gul', name: 'Red sun shades', c: '#e2321f', style: 'samurai' },
  },
};
/* what the runner is called as training adds up: [sessions, name] */
const STAGES = [
  [0, 'Weekend jogger'],
  [4, 'Park regular'],
  [10, 'Club runner'],
  [18, 'County racer'],
  [27, 'Elite athlete'],
  [43, 'World class'],
  [54, 'Living legend'],
  [63, 'Running master'],
  [72, 'Grand master'],
];

/* race-day weather. chance: out of 100. slows: seconds. exposed: extra seconds on open riverside and seaside courses. */
const WEATHER = [
  {
    id: 'sunny',
    name: 'Sunny',
    chance: 45,
    slows: 0,
    exposed: 0,
    note: 'Clear skies and a dry course. A good day to run fast.',
    off: 'And they are off in the sunshine!',
  },
  {
    id: 'rainy',
    name: 'Rainy',
    chance: 30,
    slows: 5,
    exposed: 0,
    note: 'Wet paths are slippery, so sharp bursts are risky. A steady pace works well.',
    off: 'And they are off, splashing through the rain!',
  },
  {
    id: 'windy',
    name: 'Windy',
    chance: 25,
    slows: 7,
    exposed: 4,
    note: 'Running alone into the wind is hard work. Shelter behind other runners if you can.',
    off: 'And they are off into a strong wind!',
  },
];
const EXPOSED = ['peninsula', 'whitstable', 'thamespath'];

/* Race strategies. cost gives the seconds added (or saved, below zero) for this training t, course c and weather w.
   luck is extra good or bad luck. pace says how far round the runner is after a share p of the race time. */
const STRATEGIES = [
  {
    id: 'even',
    name: 'Even pace',
    also: 'Even split',
    note: 'Run every kilometre at the same speed. The safest choice, and a good one in the rain.',
    luck: 0,
    cost: (t, c, w) => (w === 'rainy' ? -5 : -1),
    pace: p => p,
    early: 'locks into a steady rhythm.',
    late: 'is still running at exactly the same pace.',
    tip: 'It is hard to get wrong.',
  },
  {
    id: 'fast',
    name: 'Fast start',
    also: 'Positive split',
    note: 'Go out hard and hang on. Risky, but threshold training helps you hold on. Best on flat, dry courses.',
    luck: 5,
    cost: (t, c, w) =>
      6 -
      Math.min(12, t.lt * 1.2) +
      (c.hill > 20 ? 5 : c.hill < 7 ? -2 : 0) +
      (w === 'windy' ? 4 : w === 'rainy' ? 4 : 0),
    pace: p => p + 0.025 * Math.sin(Math.PI * p),
    early: 'shoots off at the front of the pack!',
    late: 'is hanging on after that fast start.',
    tip: 'Threshold runs help you hold on, and flat courses suit it best.',
  },
  {
    id: 'slow',
    name: 'Slow start',
    also: 'Negative split',
    note: 'Hold back early, then speed up and overtake. Long runs give you the strength. Good on hills.',
    luck: 1,
    cost: (t, c, w) => 4 - Math.min(9, t.long * 0.9) - (c.hill > 20 ? 4 : 0) + (w === 'rainy' ? 2 : 0),
    pace: p => p - 0.02 * Math.sin(Math.PI * p),
    early: 'holds back and lets the others go.',
    late: 'is speeding up and passing people!',
    tip: 'Long runs build the strength to finish quickly.',
  },
  {
    id: 'pack',
    name: 'Tuck in',
    also: 'Run with the pack',
    note: 'Shelter behind other runners and save energy. The clever choice on windy days.',
    luck: 1,
    cost: (t, c, w) => (w === 'windy' ? -8 : 3),
    pace: p => p,
    early: 'tucks in behind the group.',
    late: 'moves out from the group with energy to spare.',
    tip: 'It works best when there is wind to hide from.',
  },
  {
    id: 'kick',
    name: 'Sprint finish',
    also: 'Sit and kick',
    note: 'Stay relaxed, then sprint for the line. VO2 max intervals sharpen your sprint. Slippery in the rain.',
    luck: 3,
    cost: (t, c, w) => 5 - Math.min(12, t.vo2 * 1.2) + (w === 'rainy' ? 5 : 0),
    pace: p => p - 0.12 * p * p * (1 - p),
    early: 'stays relaxed and saves some energy.',
    late: 'is getting ready to sprint.',
    tip: 'Intervals sharpen your sprint, and dry paths help.',
  },
];

/* Choices on the "design your runner" screen. start is the look a new runner begins with. None of them changes the times.
   A function after an option, or as when, says who is offered it. */
const isWoman = b => b.g === 'f' && (b.age === 'adult' || b.age === 'older');
const LOOKS = [
  {
    id: 'g',
    name: 'Gender',
    of: [
      ['m', 'Male'],
      ['f', 'Female'],
      ['n', 'Non-binary'],
    ],
  },
  {
    id: 'age',
    name: 'Age',
    start: 'adult',
    of: [
      ['child', 'Child'],
      ['teen', 'Teenager'],
      ['adult', 'Adult'],
      ['older', 'Older runner'],
    ],
  },
  {
    id: 'h',
    name: 'Height',
    start: 'mid',
    of: [
      ['short', 'Short'],
      ['mid', 'Medium'],
      ['tall', 'Tall'],
    ],
  },
  {
    id: 'shape',
    name: 'Body shape',
    start: 'mid',
    of: [
      ['slim', 'Slim'],
      ['mid', 'Medium'],
      ['strong', 'Strong'],
      ['curvy', 'Curvy', isWoman],
      ['round', 'Round'],
    ],
  },
  {
    id: 'hips',
    name: 'Hips',
    start: 'mid',
    when: isWoman,
    of: [
      ['slim', 'Narrow'],
      ['mid', 'Medium'],
      ['wide', 'Wide'],
    ],
  },
  {
    id: 'bust',
    name: 'Bust',
    start: 'mid',
    when: isWoman,
    of: [
      ['small', 'Small'],
      ['mid', 'Medium'],
      ['large', 'Large'],
    ],
  },
  {
    id: 'style',
    name: 'Hair style',
    of: [
      ['short', 'Short'],
      ['buzz', 'Buzz cut'],
      ['curly', 'Curly'],
      ['afro', 'Afro'],
      ['pony', 'Ponytail'],
      ['bun', 'Bun'],
      ['long', 'Long'],
      ['plait', 'Plait'],
      ['bald', 'Bald'],
      ['wavy', 'Long waves'],
      ['highpony', 'High ponytail'],
      ['bob', 'Bob'],
      ['fringe', 'Long with a fringe'],
      ['halfup', 'Half up'],
      ['plaits', 'Two plaits'],
      ['braids', 'Box braids'],
      ['space', 'Space buns'],
      ['pixie', 'Pixie cut'],
      ['pigtails', 'Pigtails'],
      ['mohawk', 'Mohawk'],
      ['fade', 'Low taper fade'],
    ],
  },
  {
    id: 'hair',
    name: 'Hair colour',
    swatch: true,
    of: [
      ['#5a3420', 'Brown'],
      ['#1d1614', 'Black'],
      ['#94592b', 'Light brown'],
      ['#d9a441', 'Blonde'],
      ['#b5481d', 'Red'],
      ['#9b9ba3', 'Grey'],
      ['#7a3fd0', 'Purple'],
    ],
  },
  {
    id: 'skin',
    name: 'Skin tone',
    swatch: true,
    of: [
      ['#e8b48c', 'Light'],
      ['#f6d3b8', 'Fair'],
      ['#d09a6c', 'Tan'],
      ['#a8714a', 'Brown'],
      ['#7d5036', 'Dark brown'],
      ['#55362a', 'Deep brown'],
    ],
  },
  {
    id: 'beard',
    name: 'Beard',
    of: [
      ['none', 'None'],
      ['stubble', 'Stubble'],
      ['tache', 'Moustache'],
      ['short', 'Short beard'],
      ['long', 'Long beard'],
    ],
  },
];

const firstLook = () => Object.fromEntries(LOOKS.map(l => [l.id, l.start || l.of[0][0]]));

/* Real parkrun times that everyone sees on the leaderboard. First name only: the game is public.
   Month and year only, never the exact day. To add a result, add it at the end as "year-month course time" and raise that person's rev by one.
   off: true takes that person's real times off every board. To put them back for everybody, even those who removed them, delete it, give a new id and put the old id in was. */
const REAL = [
  {
    was: 'freallewis1',
    id: 'freallewis2',
    fid: 'realparkrun1',
    rev: 3,
    name: 'Lewis',
    results: `
  2021-12 charlton 30:22, 2021-12 whitstable 32:25, 2022-01 charlton 28:06, 2022-01 charlton 27:40,
  2022-12 whitstable 27:37, 2023-07 whitstable 26:17, 2023-07 whitstable 24:06, 2023-08 whitstable 22:56,
  2023-09 hilly 21:51, 2023-09 whitstable 22:35, 2023-11 sutcliffe 22:20, 2023-11 whitstable 23:13,
  2023-12 sutcliffe 21:49, 2023-12 sutcliffe 20:58, 2024-01 sutcliffe 21:03, 2024-03 whitstable 21:29,
  2024-07 whitstable 21:04, 2024-09 sutcliffe 20:16, 2024-12 sutcliffe 20:15, 2024-12 whitstable 21:33,
  2024-12 whitstable 23:04, 2025-03 charlton 20:09, 2025-05 sutcliffe 19:36, 2025-06 charlton 22:22,
  2025-06 charlton 20:41, 2025-07 whitstable 24:28, 2025-09 bexley 21:54, 2025-09 hilly 21:12,
  2025-09 thamespath 20:16, 2025-10 bexley 21:09, 2025-12 whitstable 21:24, 2025-12 whitstable 26:46,
  2026-01 whitstable 24:38, 2026-04 canterbury 22:06, 2026-05 dulwich 20:11, 2026-06 peninsula 20:56,
  2026-06 peckham 21:48, 2026-12 whitstable 22:20`,
  },
  {
    was: 'frealraif1',
    id: 'frealraif2',
    fid: 'realparkrun2',
    rev: 2,
    name: 'Raif',
    results: `
  2019-05 hilly 28:20, 2019-05 hilly 28:46, 2019-07 hilly 28:07, 2021-07 hilly 29:00,
  2022-05 hilly 28:28, 2023-07 hilly 23:39, 2023-08 whitstable 24:52, 2023-09 hilly 23:49,
  2023-10 hilly 22:56, 2023-10 dulwich 22:55, 2023-10 dulwich 20:55, 2023-11 sutcliffe 20:22,
  2023-11 sutcliffe 19:42, 2023-11 whitstable 21:31, 2023-12 sutcliffe 19:51, 2023-12 sutcliffe 19:56,
  2023-12 swansea 19:55, 2024-09 sutcliffe 23:17, 2024-10 sutcliffe 20:51, 2024-11 dulwich 21:29,
  2024-11 bromley 18:47, 2024-12 sutcliffe 22:16, 2024-12 whitstable 23:09, 2025-01 hilly 23:35,
  2025-03 sutcliffe 23:25, 2025-03 bromley 18:24, 2025-06 burgess 23:14, 2025-09 hilly 24:12,
  2025-10 bexley 26:13, 2026-05 dulwich 19:52, 2026-06 peckham 21:50, 2026-12 whitstable 20:01`,
  },
];
/* parkruns that appear in real results but are not raced in the game */
const PLACES = [
  { id: 'bromley', name: 'Bromley' },
  { id: 'burgess', name: 'Burgess' },
  { id: 'swansea', name: 'Swansea Bay' },
];
/* TRAINING STREAKS: what a runner wins for playing on days in a row. Once won, an item is theirs for good, even if the streak ends.
   A new day without a new item gives bonus points instead. slot: where it is worn. The art is in streak.js. */
const STREAK = {
  points: 10,
  gifts: [
    { day: 2, slot: 'wrist', id: 'y2', name: 'Sweatbands', style: 'bands', c: '#ff4fa0', d: '#ffffff' },
    {
      day: 3,
      slot: 'colour',
      id: 'y3',
      name: 'Neon colour pack',
      colours: [
        ['#2bff62', 'Neon green'],
        ['#ff2bf0', 'Neon magenta'],
      ],
    },
    { day: 4, slot: 'sock', id: 'y4', name: 'Spotty socks', style: 'dots', c: '#2446ff', d: '#ffffff', e: '#ffd23d' },
    { day: 5, slot: 'vest', id: 'y5', name: 'Tiger vest', style: 'tiger', c: '#ff8a1f', d: '#17131f' },
    { day: 6, slot: 'short', id: 'y6', name: 'Tiger shorts', style: 'tiger', c: '#ff8a1f', d: '#17131f', e: '#17131f' },
    { day: 7, slot: 'ear', id: 'y7', name: 'Headphones', style: 'phones', c: '#e2232f', d: '#ffffff' },
    {
      day: 8,
      slot: 'colour',
      id: 'y8',
      name: 'Ice colour pack',
      colours: [
        ['#b8f1ff', 'Ice blue'],
        ['#6f86ff', 'Frosty violet'],
      ],
    },
    { day: 9, slot: 'sock', id: 'y9', name: 'Tiger socks', style: 'tiger', c: '#ff8a1f', d: '#17131f', e: '#17131f' },
    { day: 10, slot: 'wrist', id: 'y10', name: 'Running watch', style: 'watch', c: '#2446ff', d: '#c3cad4' },
    { day: 11, slot: 'design', id: 'tiger', name: 'Tiger shoe pattern', d: '#17131f', sole: '#ffffff' },
    {
      day: 12,
      slot: 'vest',
      id: 'y12',
      name: 'Jungle camo vest',
      style: 'camo',
      c: '#6f8f3a',
      d: '#33481f',
      e: '#b9a566',
    },
    {
      day: 13,
      slot: 'short',
      id: 'y13',
      name: 'Jungle camo shorts',
      style: 'camo',
      c: '#6f8f3a',
      d: '#33481f',
      e: '#b9a566',
    },
    { day: 14, slot: 'pack', id: 'y14', name: 'Trail backpack', style: 'trail', c: '#e2232f', d: '#ffd23d' },
    {
      day: 16,
      slot: 'sock',
      id: 'y16',
      name: 'Jungle camo socks',
      style: 'camo',
      c: '#6f8f3a',
      d: '#33481f',
      e: '#b9a566',
    },
    {
      day: 18,
      slot: 'colour',
      id: 'y18',
      name: 'Sunset colour pack',
      colours: [
        ['#ff8f7a', 'Coral'],
        ['#8f1d5a', 'Berry'],
      ],
    },
    { day: 21, slot: 'vest', id: 'y21', name: 'Tie-dye vest', style: 'tiedye', c: '#ffffff', d: '#ff4fa0' },
    {
      day: 24,
      slot: 'short',
      id: 'y24',
      name: 'Tie-dye shorts',
      style: 'tiedye',
      c: '#ffffff',
      d: '#ff4fa0',
      e: '#2f8dff',
    },
    { day: 27, slot: 'design', id: 'tiedye', name: 'Tie-dye shoe pattern', d: '#ff4fa0', sole: '#ffffff' },
    { day: 30, slot: 'ear', id: 'y30', name: 'Golden headphones', style: 'phones', c: '#e0a91c', d: '#fff3b0' },
    { day: 40, slot: 'wrist', id: 'y40', name: 'Golden watch', style: 'watch', c: '#e0a91c', d: '#ffe27a' },
    { day: 50, slot: 'pack', id: 'y50', name: 'Rocket backpack', style: 'rocket', c: '#f4f7ff', d: '#e2232f' },
    {
      day: 75,
      slot: 'sock',
      id: 'y75',
      name: 'Tie-dye socks',
      style: 'tiedye',
      c: '#ffffff',
      d: '#ff4fa0',
      e: '#2f8dff',
    },
    { day: 100, slot: 'vest', id: 'y100', name: 'Aurora 100-day vest', style: 'aurora', c: '#0a1040', d: '#2bffb0' },
  ],
};

/* an award's time in words: 14 minutes or 13:30, and the short way for a medal: 14 or 13:30 */
const shortTime = n => (n % 1 ? `${Math.floor(n)}:30` : String(n)),
  minutes = n => (n % 1 ? shortTime(n) : `${n} minutes`);
/* SALE DAYS. How many percent off each challenge on a date: 'beach', 'ultra', 'cross', 'camp', 'two', 'mile' or 'oly', and all: for every other one. The biggest discount is the challenge of the day for everybody, and first in the shop.
   name: the heading of the sale, if it has one. Discounts show as a red label. The day changes at midnight on the player's own device. */
/* This is only used if the online settings from admin.html cannot be read. */
const SALES = { '2026-12-30': { name: 'Holiday sale', all: 20, ultra: 50 }, '2026-12-31': { cross: 50 } };

/* how many questions are in a round. During "admin abuse" (admin.html) it can be another number, from 3 to 30, and two: a right answer on the second try can win its points as well. Both last from one moment in time to another. */
const ROUND = 10;
/* a perfect round counts for the trophy cabinet from this many questions */
const PERFECT_FROM = 8;
const tidyAbuse = x => {
  const a = x && typeof x === 'object' ? x : {},
    size = Math.round(+a.size),
    t = n => (Number.isFinite(n) ? n : 0);
  return {
    on: a.on === true && size >= 3 && size <= 30 && (size !== ROUND || a.two === true) && t(a.to) > t(a.from),
    size: size >= 3 && size <= 30 ? size : 5,
    from: t(a.from),
    to: t(a.to),
    early: a.early === true,
    two: a.two === true,
  };
};
/* the notice on the Run page. The times are in the reader's own time zone. */
const abuseSay = (a, now) => {
  const D = n => new Date(n),
    hour = n =>
      D(n)
        .toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true })
        .replace(/\s/g, '')
        .toLowerCase()
        .replace(/^0:/, '12:')
        .replace(':00', ''),
    key = n => D(n).toDateString(),
    date = n =>
      key(n) === key(now)
        ? 'today'
        : key(n) === key(now + 864e5)
          ? 'tomorrow'
          : D(n).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }),
    big = s => s[0].toUpperCase() + s.slice(1);
  const on = now >= a.from,
    mins = Math.max(1, Math.ceil(((on ? a.to : a.from) - now) / 6e4)),
    n = (x, w) => (x ? `${x} ${w}${x === 1 ? '' : 's'}` : ''),
    span =
      mins >= 2880
        ? n(Math.floor(mins / 1440), 'day')
        : [n(Math.floor(mins / 60), 'hour'), n(mins % 60, 'minute')].filter(Boolean).join(' ');
  return {
    head: on ? 'Admin abuse is on!' : 'Admin abuse is coming!',
    what: [
      a.size !== ROUND &&
        `Every new round has ${a.size} questions instead of ${ROUND}, so ${a.size < ROUND ? `you only need ${a.size} answers to reach the start line!` : `you get ${a.size - ROUND} more chances to win points before every race!`}`,
      a.two && `You get two tries at every question. Get it right on your second try and you still win the points!`,
    ]
      .filter(Boolean)
      .join(' '),
    when:
      key(a.from) === key(a.to)
        ? `${big(date(a.from))}, ${hour(a.from)} to ${hour(a.to)}`
        : `From ${date(a.from)} at ${hour(a.from)} until ${date(a.to)} at ${hour(a.to)}`,
    left: on ? `${span} left` : `Starts in ${span}`,
  };
};

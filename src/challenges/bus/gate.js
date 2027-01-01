/* CATCH THE SCHOOL BUS: what happens when you get there. The stars, the teacher at the gate, and the book of excuses for when you missed it. */
import { box, disc, drawRunner, limb, poly, star } from '../../drawing/art.js';
import { OLY_TEXT } from '../olympic/race.js';
import { FIND_SAYS, drawBrother } from './along.js';
import { drawMud } from './mess.js';
import { schoolKid } from './street.js';

/* THE BOOK OF EXCUSES. Each missed bus finds the next one. The save only keeps how many have been found (busLines), so add new ones at the end, and raise the most in challenges.js. */
export const EXCUSES = [
  'My alarm clock is still asleep.',
  'A seagull is holding my toast for ransom.',
  'I was early, but for Tuesday.',
  'My shoelaces were having an argument.',
  'The dog ate my bus.',
  'I had to wait for my socks to agree on a colour.',
  'A snail was in front of me, and it is rude to overtake.',
  'I put my jumper on, and it took me an hour to find the way out.',
  'My little brother sold my shoes to a cat.',
  'I ran so fast that I arrived yesterday and had to come back.',
  'The lollipop lady told me to stop, and never told me to start.',
  'My bag was so full that it set off without me.',
  'I was teaching a pigeon to read, and it got to a good bit.',
  'The mirror would not let me leave until my hair said sorry.',
  'I jumped over a puddle and landed in Wednesday.',
  'My homework needed a lie-in.',
  'A squirrel asked me for directions, and then for a second opinion.',
  'I brushed my teeth so well that I had to stop and show everybody.',
  'The wind was going the other way, and I did not like to argue.',
  'I did catch the bus, but it was too heavy to carry.',
];
/* what is under the shop page: every one that has been found */
export const excuseBook = n =>
  n
    ? `<div class="shelf"><details id="busBook"><summary><b>Your book of excuses: ${n} of ${EXCUSES.length}</b></summary><ol>${EXCUSES.slice(
        0,
        n,
      )
        .map(x => `<li>${x}</li>`)
        .join('')}</ol></details></div>`
    : '';

export const starRow = n =>
  `<span class="buStars" role="img" aria-label="${n} ${n === 1 ? 'star' : 'stars'} out of 3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</span>`;
/* what the teacher at the gate says */
const BROUGHT = {
  snail: 'Good morning. Is that snail on the register?',
  stick: 'Good morning. The stick will have to wait outside.',
  pigeon: 'Good morning. Why has your brother got a pigeon on his head?',
  worm: 'Good morning. Please tell me that is spaghetti.',
};
/* what your little brother has in his pockets, and on his head */
export const broughtWords = e => e.bro.got.map(k => FIND_SAYS[k][2]).join(' and ');
export const gateWords = e =>
  e.bro?.got.length
    ? BROUGHT[e.bro.got.at(-1)]
    : e.dirt > 2
      ? 'Is there a child under all that mud?'
      : e.dirt
        ? 'Is that mud, or a new school uniform?'
        : e.forgot.length
          ? 'Very smart! And you remembered everything, in the end.'
          : e.held
            ? 'Clean, packed, and only just in time. My favourite sort of morning.'
            : 'Early, packed and spotless! Are you feeling all right?';
const TEACHER = {
  vest: { id: 'but', c: '#7a3fb0', d: '#ffe27a', style: 'plain', long: true },
  shorts: { id: 'buv', c: '#24304f', d: '#24304f', style: 'plain', long: true },
  tier: 0,
  shoe: '#17131f',
  fit: 0.1,
  g: 'f',
  age: 'adult',
  h: 'tall',
  style: 'bun',
  hair: '#8d93a3',
  skin: '#c98f68',
  skinD: '#a56f4b',
  glasses: { style: 'round', c: '#17131f' },
};
/* the two of them at the school gate, as a picture */
export const gatePic = (e, look) => {
  const v = document.createElement('canvas');
  v.width = 840;
  v.height = 400;
  const c = v.getContext('2d');
  c.lineCap = c.lineJoin = 'round';
  box(c, 0, 0, 840, 400, '#8fd0f2');
  /* the school, with a clock */
  box(c, 250, 70, 420, 250, '#b8604a');
  poly(
    c,
    [
      [400, 72],
      [460, 20],
      [520, 72],
    ],
    '#54586b',
  );
  disc(c, 460, 50, 17, '#fff');
  limb(c, [460, 50], [460, 61], 4, '#17131f');
  limb(c, [460, 50], [469, 45], 4, '#17131f');
  for (const x of [275, 335, 555, 615]) for (const y of [130, 200]) box(c, x, y, 34, 52, '#dff3fb', 3);
  box(c, 430, 210, 60, 110, '#1f3a6e', 4);
  box(c, 0, 316, 840, 90, '#c3c0c8');
  for (const x of [170, 690]) {
    box(c, x, 120, 34, 216, '#a3563f', 4);
    disc(c, x + 17, 112, 21, '#e2dcc8');
  }
  box(c, 262, 76, 396, 42, '#24304f', 10);
  OLY_TEXT(c, 'WELCOME BACK TO SCHOOL', 460, 107, 30, '#ffcf33', 370);
  [0, 1].forEach(i => {
    c.save();
    c.translate(740 + i * 60, 344);
    drawRunner(c, 0, 0, 1.1, i, schoolKid(i + 2), 'win');
    c.restore();
  });
  c.save();
  c.translate(300, 384);
  drawRunner(c, 0, 0, 1.75, 1, { ...look, mood: e.dirt ? 'weary' : look.mood }, e.dirt ? 'rest' : 'win');
  drawMud(c, e.dirt * 2);
  c.restore();
  if (!e.dirt)
    [
      [226, 170],
      [378, 150],
      [392, 250],
    ].forEach(([x, y]) => star(c, x, y, 13, '#ffe27a'));
  if (e.bro) drawBrother(c, 412, 386, 1.3, 1, { got: e.bro.got, pose: 'rest' });
  c.save();
  c.translate(560, 388);
  c.scale(-1, 1);
  drawRunner(c, 0, 0, 1.9, 1, { ...TEACHER, mood: e.dirt ? 'weary' : undefined }, 'rest');
  c.restore();
  return `<img class="buGate" src="${v.toDataURL('image/jpeg', 0.86)}" alt="A teacher looking at you at the school gate">`;
};

/* THE QUESTIONS, sorted into sets and topics, and how much of each a runner has learnt */
import { esc, hash } from '../core/tools.js';

export const Q = {};
/* the question sets a runner can switch between on the main screen. Each keeps its own level, unfinished round and progress. */
export const SETS = {
  en: {
    name: '11+ English',
    about: 'Grammar, punctuation, vocabulary, spelling, techniques and reading.',
    ask: 'Answer 10 questions',
    topics: TOPICS,
  },
  y6m: {
    name: '11+ Maths',
    about: 'Year 6 entrance exam maths: calculation, fractions, ratio, sequences, shape, data and puzzles.',
    ask: 'Grab a pen and paper, then answer 10 maths questions',
    topics: MATHS6,
  },
  acc: {
    name: 'GCSE: A Christmas Carol',
    about: 'Plot, characters, quotations, themes, methods, context and exam skills.',
    ask: 'Answer 10 questions on A Christmas Carol',
    topics: CAROL,
  },
  y9m: {
    name: 'Year 9 Maths',
    about:
      'Number, algebra, graphs, ratio, shape, probability and challenge problems, with stretch for strong students.',
    ask: 'Grab a pen and paper, then answer 10 maths questions',
    topics: MATHS,
  },
  gk: {
    name: 'General Knowledge',
    about:
      'For teenagers and adults: UK and world news of the last few years, sport, film and TV, music, books and art, science, technology, history, geography and everyday life.',
    ask: 'Answer 10 general knowledge questions',
    topics: GENERAL,
  },
  sn: {
    name: 'Science and Nature',
    about:
      'Space, animals, dinosaurs, medicine, technology and the planet. More than half is about discoveries since 2021.',
    ask: 'Answer 10 science and nature questions',
    topics: SCIENCE,
  },
  es: {
    name: 'Spanish',
    about: 'For Years 7 to 9: useful words both ways, everyday phrases, verbs and short conversations.',
    ask: 'Answer 10 Spanish questions',
    topics: SPANISH,
  },
  geo: {
    name: 'GCSE Geology',
    about:
      'Matched to the Eduqas GCSE: minerals, rocks, fossils, plate tectonics, deep time, climate, planets, hazards and resources, with fieldwork and maths.',
    ask: 'Answer 10 geology questions',
    topics: GEOLOGY,
  },
  fr: {
    name: 'GCSE French',
    about:
      'Higher tier, for Year 11 and a grade 9: vocabulary both ways, every tense, pronouns, translation both ways, reading, false friends and a little extra.',
    ask: 'Answer 10 French questions',
    topics: FRENCH,
  },
};
export const TOPIC = {
    ...TOPICS,
    ...CAROL,
    ...MATHS,
    ...MATHS6,
    ...GENERAL,
    ...SCIENCE,
    ...SPANISH,
    ...GEOLOGY,
    ...FRENCH,
  },
  setOf = r => (SETS[r.set] ? r.set : 'en');
for (const [set, { topics }] of Object.entries(SETS))
  for (const [topic, T] of Object.entries(topics))
    for (const l of T.rows.trim().split('\n')) {
      const [lv, q, a, x, y, z, why] = l.split('|'),
        id = hash(q + a),
        [ask, line] = q.split(' // ');
      Q[id] = {
        id,
        set,
        topic,
        lv: 'emh'.indexOf(lv),
        ask,
        line: line && line[0] === '@' ? PASSAGES[line.slice(1)] : line,
        a,
        wrong: [x, y, z],
        why,
      };
    }
export const BANK = {},
  KEYS = {};
for (const k in SETS) {
  BANK[k] = Object.values(Q).filter(q => q.set === k);
  KEYS[k] = Object.keys(SETS[k].topics);
}
/* missed questions from the set in use */
export const missedOf = r => Object.keys(r.missed).filter(k => Q[k] && Q[k].set === setOf(r));
/* how many times a runner has been through a whole set. Before there was more than one set it was counted in laps alone. */
export const lapsOf = r => r.lapped || (r.laps ? { en: r.laps } : {});
export const rich = s =>
  esc(s)
    .replace(/_{4}/g, '\u0001')
    .replace(/_([^_]+)_/g, '<u>$1</u>')
    // eslint-disable-next-line no-control-regex -- it stands for a gap, just above
    .replace(/\u0001/g, '<span aria-label="gap">______</span>')
    .replace(
      /[\u2070\u00b9\u00b2\u00b3\u2074-\u2079\u207b\u02e3]+/g,
      t =>
        `<sup>${[...t].map(c => '0123456789\u2212x'['\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079\u207b\u02e3'.indexOf(c)]).join('')}</sup>`,
    ); // powers, drawn large enough to read

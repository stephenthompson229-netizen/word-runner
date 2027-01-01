/* WHAT MUST NOT CHANGE UNDER A PLAYER. A save does not hold the things a player owns, only their short names: the parkrun `whitstable`, the vest `y5`, the question `ab12cd`.
   If one of those names goes, or a list that is counted by place gets a new order, somebody loses a race, a vest or an answer. tests/frozen.json is the list of them all, and this checks that they are all still there. Adding new ones is always fine.
   If a change is on purpose, `node tests/run.js freeze` writes the list again, and says what went. */
const fs = require('fs'),
  path = require('path'),
  FILE = path.join(__dirname, 'frozen.json');
const read = p =>
  p.evaluate(() => {
    const ids = l => l.map(x => x.id),
      kit = {};
    for (const a of [
      BUS_PRIZE,
      SWIM_PRIZE,
      STEAM_PRIZE,
      TUBE_PRIZE,
      HORSE_PRIZE,
      ULTRA_PRIZE,
      CROSS_PRIZE,
      CAMP_PRIZE,
      TWO_PRIZE,
      MILE_PRIZE,
      OLY_PRIZE,
      ...WR.MASTER_PRIZES,
      ...AWARDS,
    ])
      kit[a.n] = [a.vest.id, ...Object.values(a.kit || {}).map(x => x.id)].join();
    const clock = {
        bus: () => BUS.clock,
        swim: () => SWIM.clock,
        steam: () => STEAM.clock / STEAM.home,
        tube: () => TUBE.clock / TUBE.train[2],
        horse: () => HORSE.clock,
        cross: () => CROSS.clock,
        oly: () => OLY.clock,
        ultra: () => ULTRA.clock,
      },
      at = (k, level) => {
        WR.setLevel(level);
        try {
          return Math.round(clock[k]() * 1000) / 1000;
        } finally {
          WR.setLevel('');
        }
      };
    return {
      /* counted by place, so the order matters: new ones only go on the end */
      order: {
        parkruns: ids(COURSES),
        shoes: SHOES.map(s => s.name),
        'awards for a fast 5k': AWARDS.map(a => String(a.t)),
        'levels of question': ids(LEVELS),
      },
      /* found by name */
      names: {
        'question sets': [...new Set(Object.values(WR.Q).map(q => q.set))],
        topics: [...new Set(Object.values(WR.Q).map(q => q.topic))],
        'other places': ids(PLACES),
        vests: ids(VESTS),
        shorts: ids(SHORTS),
        sunglasses: GLASSES.map(x => x[0]),
        hats: HATS.map(x => x[0]),
        'shoe designs': ids(DESIGNS),
        'shoe colours': SHOE_COLOURS.map(x => x[0]),
        colours: EXTRA_COLOURS.map(x => x[0]),
        'food and pacers': ids(FUEL),
        'race plans': ids(STRATEGIES),
        'streak gifts': ids(STREAK.gifts),
        looks: LOOKS.flatMap(l => l.of.map(o => `${l.id} ${o[0]}`)),
        challenges: Object.keys(WR.MASTER_CH),
        'prize outfits': Object.entries(kit).map(([n, k]) => `${n}: ${k}`),
        questions: Object.keys(WR.Q).sort(),
      },
      /* a best time is kept in race time. If the way from real seconds to race time moves, old bests turn into ones that are too easy or too hard to beat. */
      clocks: Object.fromEntries(
        Object.keys(clock).flatMap(k => [
          [k, at(k, '')],
          [k + ', master', at(k, k)],
        ]),
      ),
    };
  });
const compare = (was, now) => {
  const bad = [],
    say = (l, n = 4) => l.slice(0, n).join(', ') + (l.length > n ? ` and ${l.length - n} more` : '');
  for (const [k, l] of Object.entries(was.order)) {
    const i = l.findIndex((x, i) => x !== now.order[k][i]);
    if (i >= 0)
      bad.push(
        `${k}: number ${i + 1} was ${l[i]} and is now ${now.order[k][i] || 'gone'}. New ones have to go on the end`,
      );
  }
  for (const [k, l] of Object.entries(was.names)) {
    const has = new Set(now.names[k]),
      gone = l.filter(x => !has.has(x));
    if (gone.length)
      bad.push(
        `${k}: ${gone.length} gone${k === 'questions' ? ', or with new words, so players who had learnt them will be asked again' : ''} (${say(gone)})`,
      );
  }
  for (const [k, n] of Object.entries(was.clocks))
    if (Math.abs(now.clocks[k] / n - 1) > 0.001)
      bad.push(
        `the race clock for ${k} runs at a different speed (${n} before, ${now.clocks[k]} now), so old best times are no longer fair`,
      );
  return bad;
};
const load = () => JSON.parse(fs.readFileSync(FILE));
const freeze = async game => {
  const p = await game.open(),
    now = await read(p),
    gone = fs.existsSync(FILE) ? compare(load(), now) : [];
  fs.writeFileSync(
    FILE,
    `{\n${Object.entries(now)
      .map(
        ([k, o]) =>
          ` "${k}": {\n${Object.entries(o)
            .map(([n, v]) => `  ${JSON.stringify(n)}: ${JSON.stringify(v)}`)
            .join(',\n')}\n }`,
      )
      .join(',\n')}\n}\n`,
  );
  await p.done();
  console.log(
    gone.length
      ? `Written again. These changed:\n- ${gone.join('\n- ')}`
      : 'Written. Nothing has gone since last time.',
  );
};
module.exports = { read, compare, load, freeze };

/* WHAT EACH CHALLENGE DOES. The facts about each one are in challenges.js, and this has the functions that go with them. */
import { mmss } from '../core/tools.js';
import { best, fastNear, shellsOf } from '../core/fitness.js';
import { IS_OPEN } from '../core/opening.js';
import { pct } from '../pages/moving.js';
import { hms } from '../pages/profile.js';
import { campBrief, campOpen, campParty, campPic, campShelf } from './camp/page.js';
import { twoBrief, twoParty, twoPic, twoShelf, twoTime } from './two/page.js';
import { ultraBrief, ultraNeed, ultraOpen, ultraParty, ultraPic, ultraShelf, ultraTime } from './ultra/page.js';
import { horseBrief, horseParty, horseShelf, horseSoFar, horseTime } from './horse/page.js';
import { tubeBrief, tubeParty, tubeSecs, tubeShelf } from './tube/page.js';
import { steamBrief, steamNeed, steamOpen, steamParty, steamShelf, steamTime } from './steam/page.js';
import { busBrief, busMore, busParty, busShelf, busTime } from './bus/page.js';
import { swimBrief, swimParty, swimShelf, swimTime } from './swim/page.js';
import { mileBrief, mileOpen, mileParty, mileShelf } from './mile/page.js';
import { olyBrief, olyOpen, olyParty, olyPlace, olyShelf, olyTime } from './olympic/page.js';
import { crossBrief, crossOpen, crossParty, crossPlace, crossShelf } from './cross/page.js';
import { beachBrief, beachM, beachShelf } from './beach/page.js';
import { olyBadge, olyNth, olyPic } from './olympic/race.js';
import { badgePic } from './camp/party.js';
import { twoBadge } from './two/show.js';
import { mileBadge, milePic } from './mile/show.js';
import { crossBadge, crossPic } from './cross/race.js';
import { beachPic, beachShell } from './beach/race.js';
import { ultraBadge } from './ultra/race.js';
import { horseBadge, horsePic } from './horse/race.js';
import { tubeBadge, tubePic } from './tube/race.js';
import { steamBadge, steamPic } from './steam/race.js';
import { busBadge, busPic } from './bus/street.js';
import { swimBadge, swimPic } from './swim/sea.js';
import { owedOf } from '../core/saves.js';
import { openChallenge } from './steps.js';

export const blocksDone = (r, top) => TRAINING.reduce((a, t) => a + Math.min(top, r.train[t.id] || 0), 0),
  medalWord = p => (OLY_MEDALS[p] ? OLY_MEDALS[p].name : olyNth(p));
const fastNeed = r => {
  const b = best(r.races);
  return `Needs a 5k under ${minutes(GOAL / 60)}${b ? `. Best so far ${mmss(b.t)}` : ''}`;
};
/* what each challenge does. The facts about it are in challenges.js.
   pic: its medal, won if there is no runner. scene: its picture. medal: the word under its medal when it is won. did: finished it. score: what to show. extra: what to show next to that. rank: lower is better. part: a try that did not finish it.
   open: may start it now. need: what is still to do before that. near: how close that is, from 0 to 1.
   free: there is nothing more to win, or it is the beach run and paid for. paid: the price to enter has been paid. pay: marks it as paid for. How many tries that gives is in src/core/tries.js.
   shelf: its part of the shop. start: goes to the page before the start, and true is for practice. brief: draws that page. party: the celebration. cup: under its trophy on the Progress page, [when it is won, how to win it].
   more: if it has something of its own for the pages of the master level. brief: what to know before the start. end: what comes after the score, from the race, the runner, and whether it was won.
   says: how the master level went, as [won, the score to keep, what to say after losing]. */
export const PLAY = Object.fromEntries(
  Object.entries({
    camp: {
      pic: r => badgePic(!r || !!r.train.camp),
      score: r => (r.campTop ? `${r.campTop}%` : 'Finished'),
      rank: r => -(r.campTop || 0),
      open: r => campOpen(r),
      need: r => fastNeed(r),
      near: fastNear,
      scene: () => campPic(),
      shelf: r => campShelf(r),
      brief: (g, r) => campBrief(g, r),
      party: () => campParty(),
      cup: () => [
        'Won by finishing the altitude camp in Kenya with the marathon stars',
        `Finish the altitude camp in Kenya to win this badge and the ${CAMP_PRIZE.outfit} outfit. The camp unlocks when you break ${GOAL / 60} minutes`,
      ],
      says: e => [
        e.end === 'done' && e.score() >= CAMP.pass,
        Math.round(e.score() * 100),
        e.end === 'ill'
          ? 'You went too fast in the thin air. Ease off as soon as you see a climb coming'
          : e.end === 'dry'
            ? 'You missed a drink. Press Drink the moment the sign appears'
            : e.end === 'dropped'
              ? 'You dropped too far behind. When the stars surge, push straight away'
              : `You finished, with ${pct(e.score())} in the green. You need ${pct(CAMP.pass)}`,
      ],
    },
    two: {
      pic: r => twoBadge(!r || !!r.train.two),
      score: r => (r.twoTop ? hms(r.twoTop) : 'Finished'),
      rank: r => r.twoTop || 1e6,
      open: r => campOpen(r),
      need: r => fastNeed(r),
      near: fastNear,
      scene: () => twoPic(),
      shelf: r => twoShelf(r),
      brief: (g, r) => twoBrief(g, r),
      party: () => twoParty(),
      cup: r => [
        `Won by pacing Eliud Kipchoge under two hours at Monza. Your best team time is ${twoTime(r)}`,
        `Break two hours as a pacer at Monza to win this trophy and the ${TWO_PRIZE.outfit} outfit. It unlocks when you break ${GOAL / 60} minutes`,
      ],
      says: e => [
        e.end === 'done',
        Math.ceil(e.team),
        e.end === 'lost'
          ? 'You drifted out of the triangle. Small, quick presses keep you in your place'
          : `The team finished in ${hms(Math.ceil(e.team))}. Stay in the green for longer, and make every swap`,
      ],
    },
    mile: {
      pic: r => mileBadge(!r || !!r.train.mile),
      score: r => `${r.mileTop || 0} points`,
      rank: r => -(r.mileTop || 0),
      open: r => mileOpen(r),
      need: r => `${Math.floor(blocksDone(r, TRAIN_MAX) + 1e-6)} of ${TRAIN_MAX * 3} training blocks done`,
      near: r => (blocksDone(r, TRAIN_MAX) / (3 * TRAIN_MAX)) * 0.98,
      scene: () => milePic(),
      shelf: r => mileShelf(r),
      brief: (g, r) => mileBrief(g, r),
      party: () => mileParty(),
      cup: r => [
        `Won by racing the 1500m stars in Oregon. Your best is ${r.mileTop || 0} of ${MILE.points} points`,
        `Finish the world-class 1500m in Oregon to win this badge and the ${MILE_PRIZE.outfit} outfit. It is for elite runners, who have finished all ${TRAIN_MAX} blocks of each kind of training`,
      ],
      says: e => [
        e.end === 'done' && e.score() >= MILE.pass,
        Math.round(e.score() * MILE.points),
        e.end === 'tied'
          ? 'You went too fast and your legs tied up. Ease off early when you run into the wind'
          : e.end === 'dropped'
            ? 'You dropped too far behind. Answer every kick, and push in the surges'
            : `You finished with ${Math.round(e.score() * MILE.points)} points. You need ${Math.round(MILE.pass * MILE.points)}`,
      ],
    },
    oly: {
      pic: r => olyBadge(r ? olyPlace(r) : 1),
      medal: r => (olyPlace(r) ? OLY_MEDALS[olyPlace(r)].name : ''),
      score: r => medalWord(r.olyTop) + (r.train.oly ? ' medal' : ''),
      extra: r => (r.olyBest ? olyTime(r.olyBest / 100) : ''),
      rank: r => r.olyTop * 1e6 + (r.olyBest || 999999),
      part: r => (r.olyTop > 3 ? `Best so far: ${olyNth(r.olyTop)}` : ''),
      open: r => olyOpen(r),
      need: () => 'Finish the World-class 1500m in Oregon first',
      near: r => (r.train.mile ? 1 : 0),
      scene: () => olyPic(),
      shelf: r => olyShelf(r),
      brief: (g, r) => olyBrief(g, r),
      party: () => olyParty(),
      cup: r => [
        `${medalWord(r.olyTop)}, won in the Olympic 1500m final in London`,
        `Finish in the top three of the Olympic 1500m final to win a medal and the ${OLY_PRIZE.outfit} outfit. It unlocks when you finish the world-class 1500m in Oregon${r.olyTop ? `. Your best so far is ${olyNth(r.olyTop)}` : ''}`,
      ],
      says: e => [
        e.place() === 1,
        Math.max(1, Math.round((e.me.done || 0) * OLY.clock * 100)),
        `You finished ${olyNth(e.place())}. Save your energy behind somebody, get out wide with clear track before the last bend, and then sprint`,
      ],
    },
    cross: {
      pic: r => crossBadge(r ? crossPlace(r) : 1),
      medal: r => (crossPlace(r) ? OLY_MEDALS[crossPlace(r)].name : ''),
      score: r => medalWord(r.crossTop) + (r.train.cross ? ' medal' : ''),
      extra: r => (r.crossBest ? mmss(r.crossBest) : ''),
      rank: r => r.crossTop * 1e6 + (r.crossBest || 999999),
      part: r => (r.crossTop > 3 ? `Best so far: ${olyNth(r.crossTop)}` : ''),
      open: r => crossOpen(r),
      need: r => `${Math.floor(blocksDone(r, CROSS.blocks) + 1e-6)} of ${CROSS.blocks * 3} training blocks done`,
      near: r => blocksDone(r, CROSS.blocks) / (3 * CROSS.blocks),
      scene: () => crossPic(),
      shelf: r => crossShelf(r),
      brief: (g, r) => crossBrief(g, r),
      party: () => crossParty(),
      cup: r => [
        `${medalWord(r.crossTop)}, won at the European Cross Country Championships in Belgrade`,
        `Finish in the top three at the European Cross Country Championships to win a medal and the ${CROSS_PRIZE.outfit.toLowerCase()}. It unlocks after ${CROSS.blocks} blocks of each kind of training${r.crossTop ? `. Your best so far is ${olyNth(r.crossTop)}` : ''}`,
      ],
      says: e => [
        e.place() === 1,
        Math.max(1, Math.round((e.me.done || 0) * CROSS.clock)),
        `You finished ${olyNth(e.place())}. Clear every jump, stay in the green to reach the hill near the front, and then tap as fast as you can`,
      ],
    },
    beach: {
      pic: r => beachShell(BEACH.shells.length - 1, !r || shellsOf(r) === BEACH.shells.length),
      medal: r => {
        const n = shellsOf(r);
        return n === BEACH.shells.length ? 'Won' : n ? `${n} of ${BEACH.shells.length}` : '';
      },
      did: r => shellsOf(r) === BEACH.shells.length,
      score: r => beachM(r.beachTop || 0),
      rank: r => -(r.beachTop || 0),
      free: r => !!r.beach,
      paid: r => !!r.beach,
      pay: r => (r.beach = 1),
      part: r => (r.beachTop ? beachM(r.beachTop) : ''),
      scene: () => beachPic(),
      shelf: r => beachShelf(r),
      brief: (g, r) => beachBrief(g, r),
      says: (e, cm) => [
        cm >= BEACH.need * 100,
        cm,
        `You ran ${beachM(cm)}. You need ${BEACH.need} metres. Keep every swap slow and even`,
      ],
    },
    ultra: {
      pic: r => ultraBadge(!r || !!r.train.ultra),
      score: r => (r.ultraBest ? hms(r.ultraBest) : 'Finished'),
      rank: r => r.ultraBest || 1e6,
      open: r => ultraOpen(r),
      need: r => ultraNeed(r).replace('blocks', 'long run blocks'),
      near: r => r.train.long / ULTRA.blocks,
      scene: () => ultraPic(),
      shelf: r => ultraShelf(r),
      brief: (g, r) => ultraBrief(g, r),
      party: () => ultraParty(),
      cup: r => [
        `Won by running ${ULTRA.km} km from Tokyo to Mount Fuji with Jake Barraclough.${r.ultraBest ? ` Your best time is ${ultraTime(r)}` : ''}`,
        `Finish the ultra marathon to win this medal and the ${ULTRA_PRIZE.outfit} outfit. It unlocks after ${ULTRA.blocks} long run blocks`,
      ],
      says: e => [
        e.end === 'done' && e.score() >= ULTRA.pass,
        Math.round(e.score() * 100),
        e.end === 'flat'
          ? 'You flat-lined. Fill each meter before it flashes, because they empty faster in the heat'
          : `You got to Mount Fuji, with ${pct(e.score())} at a steady pace. You need ${pct(ULTRA.pass)}`,
      ],
    },
    horse: {
      pic: r => horseBadge(!r || !!r.train.horse),
      medal: r => (r.train.horse ? 'Beaten' : ''),
      score: r => (r.horseBest ? hms(r.horseBest) : 'Finished'),
      rank: r => r.horseBest || 1e6 + (r.horseTop || 4),
      part: r => (r.horseTop ? horseSoFar(r) : ''),
      scene: () => horsePic(),
      shelf: r => horseShelf(r),
      brief: (g, r) => horseBrief(g, r),
      party: () => horseParty(),
      cup: r => [
        `Won by beating three horses over ${HORSE.miles} miles in Wales.${r.horseBest ? ` Your best time is ${horseTime(r)}` : ''}`,
        `Beat all three horses in Man v Horse to win this and the ${HORSE_PRIZE.outfit} outfit. It is open to everybody in the shop${r.horseTop ? `. ${horseSoFar(r)}` : ''}`,
      ],
      says: e => [
        e.place() === 1,
        e.clock(),
        `You finished ${olyNth(e.place())}. Change lines early, pick up the black buckets, and never let your legs stay full for long`,
      ],
    },
    tube: {
      pic: r => tubeBadge(!r || !!r.train.tube),
      medal: r => (r.train.tube ? 'Beaten' : ''),
      score: r => (r.tubeBest ? tubeSecs(r.tubeBest) : 'Finished'),
      rank: r => r.tubeBest || 1e6,
      scene: () => tubePic(),
      shelf: r => tubeShelf(r),
      brief: (g, r) => tubeBrief(g, r),
      party: () => tubeParty(),
      cup: r => [
        `Won by racing a train from Mansion House to Cannon Street.${r.tubeBest ? ` Your best time is ${tubeSecs(r.tubeBest)}` : ''}`,
        `Catch the train in Race the Tube to win this and the ${TUBE_PRIZE.outfit} outfit. It is open to everybody in the shop`,
      ],
      says: e => [
        e.end === 'done',
        Math.max(1, Math.round(((e.leap || 0) / TUBE.train[2]) * TUBE.clock * 10)),
        'The train has gone. Get past everybody cleanly, because each clean pass makes you faster, and keep both thumbs tapping',
      ],
    },
    steam: {
      pic: r => steamBadge(!r || !!r.train.steam),
      medal: r => (r.train.steam ? 'Beaten' : ''),
      score: r => (r.steamBest ? hms(r.steamBest) : 'Finished'),
      rank: r => r.steamBest || 1e6,
      open: r => steamOpen(r),
      need: r => steamNeed(r),
      near: () => 0.97,
      scene: () => steamPic(),
      shelf: r => steamShelf(r),
      brief: (g, r) => steamBrief(g, r),
      party: () => steamParty(),
      cup: r => [
        `Won by racing a steam train ${STEAM.miles} miles through the Welsh hills.${r.steamBest ? ` Your best time is ${steamTime(r)}` : ''}`,
        `Get home first in Beat the Steam Train to win this and the ${STEAM_PRIZE.outfit} outfit. It unlocks when you have finished any other challenge`,
      ],
      says: e => [
        e.end === 'done',
        Math.max(1, Math.min(STEAM.clock - 1, e.clock())),
        `The express got home first. You had ${Math.max(0.1, STEAM.miles - e.d / STEAM.mile).toFixed(1)} miles to go. Smooth landings fill the boiler, and full steam wins races`,
      ],
    },
    bus: {
      pic: r => busBadge(!r || !!r.train.bus),
      score: r => busTime(r) || 'Finished',
      rank: r => r.busBest || 1e6,
      scene: () => busPic(),
      shelf: r => busShelf(r),
      brief: (g, r) => busBrief(g, r),
      party: () => busParty(),
      cup: r => [
        `Won by being on the school bus before it went.${r.busBest ? ` Your quickest morning is ${busTime(r)}` : ''}`,
        `Catch the School Bus to win this and the ${BUS_PRIZE.outfit} outfit. It is open to everybody in the shop`,
      ],
      more: busMore,
      says: e => [
        e.end === 'done',
        e.clock(),
        e.bro?.count.waits
          ? 'The bus went without you both. Call your brother as soon as he stops. Then he catches up, and you never have to wait'
          : e.forgot.length
            ? 'The bus went without you. You had to run back for something you forgot. Say the list out loud while you can see it'
            : 'The bus went without you. Keep your eyes on the right-hand side, and jump or duck just before you get there',
      ],
    },
    swim: {
      pic: r => swimBadge(!r || !!r.train.swim),
      score: r => swimTime(r) || 'Finished',
      rank: r => r.swimBest || 1e6,
      scene: () => swimPic(),
      shelf: r => swimShelf(r),
      brief: (g, r) => swimBrief(g, r),
      party: () => swimParty(),
      cup: r => [
        `Won by swimming from Seasalter to the Old Neptune before it shut.${r.swimBest ? ` Your best time is ${swimTime(r)}` : ''}`,
        `Get to the Old Neptune in time in the New Year’s Swim to win this and the ${SWIM_PRIZE.outfit} outfit. It is open to everybody in the shop`,
      ],
      says: e => [
        e.end === 'done',
        e.clock(),
        'The Neptune has shut. Go round the nets and boats, dive under the sails, and stay where the current helps you',
      ],
    },
  }).map(([k, does]) => [
    k,
    {
      medal: r => (r.train[k] ? 'Won' : ''),
      did: r => !!r.train[k],
      extra: () => '',
      part: () => '',
      free: r => !!r.train[k],
      paid: r => !!(r.train[k] || r[owedOf(k)]),
      pay: r => (r[owedOf(k)] = 1),
      start: practice => openChallenge(k, practice),
      open: () => true,
      need: () => '',
      near: () => 1,
      ...does,
    },
  ]),
);

export const CHALLENGES = inOrder('board').flatMap(k => (IS_OPEN[k] ? { id: k, ...CHALLENGE[k], ...PLAY[k] } : []));
export const chalOf = id => CHALLENGES.find(c => c.id === id);

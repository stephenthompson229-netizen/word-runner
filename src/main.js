/* THE GAME. This starts everything. The other files in src/ only say how things are done, and here is what happens when the page opens, in order.
   To change the game, change the files in src/ and then run `node tests/run.js build`, which makes game.js for players. */
import { $ } from './core/tools.js';
import { BANK, Q, setOf } from './questions/bank.js';
import { S, me } from './core/save.js';
import { cloudOn } from './online/saving.js';
import { arrive, backOnline, boardAgain, cloudAway, findCopies, otherTab, pull, settle } from './online/devices.js';
import { course, fitness, nextSaves, predict, profileOf, sky, trained, weatherCost } from './core/fitness.js';
import { weekOf, won } from './core/awards.js';
import { look } from './core/looks.js';
import { ac, player, setAc, setHiss } from './sound/sound.js';
import { bandOut, danceBar, floatBar, jam, popBar, songBar, songLen } from './sound/bands.js';
import { tape } from './sound/tape.js';
import { SONG_FILES, makeTape } from './sound/songs.js';
import { countClip, fetchVoices, tapeAway, voices } from './sound/voices.js';
import { muteLabel } from './sound/countdown.js';
import { boostFor, go, nextRoute, running, session, view } from './pages/moving.js';
import { profile } from './pages/profile.js';
import { readPics } from './online/photos.js';
import { RULES, RULES_KEY, comeBack, opened, readRules, rulesAgain, setRules } from './online/rules.js';
import { finale, mileParty, party, playDay, showKeys, twoParty } from './pages/finale.js';
import { newDay, soonAgain } from './pages/soon.js';
import { useSet } from './pages/home.js';
import { answer, quizKeys } from './questions/round.js';
import { makeEffort, raceEnergy, runKeys, runKeysUp, runRace } from './pages/race.js';
import { makeSession, repTime, trackPlan } from './sessions/track.js';
import { masterEnd, openMaster } from './challenges/master.js';
import { openTrack } from './sessions/session.js';
import { longKm, makeLong } from './sessions/long.js';
import { makeThresh } from './sessions/threshold.js';
import { makeCamp, openCamp } from './challenges/camp.js';
import { makeTwo, openTwo } from './challenges/two.js';
import { jakeCalls, openUltra, ultraParty } from './challenges/ultra.js';
import { horseParty, openHorse } from './challenges/horse.js';
import { openTube, tubeParty } from './challenges/tube.js';
import { openSteam, steamKeys, steamKeysUp, steamLetGo, steamParty } from './challenges/steam.js';
import { makeMile, openMile } from './challenges/mile.js';
import { olyParty, openOly } from './challenges/olympic.js';
import { crossParty, openCross } from './challenges/cross.js';
import { beachKeys, beachKeysUp, letGo, openBeach } from './challenges/beach.js';
import { addCodes, makeCode, readCode } from './online/codes.js';
import { packSave, readSave, tidySave } from './online/backup.js';
import { CHALLENGES, PLAY, chalOf } from './challenges/play.js';
import { dayTabs } from './pages/daily.js';
import { report } from './pages/progress.js';
import './online/shared.js';
import './core/opening.js';
import './pages/name.js';
import './pages/design.js';
import './pages/settings.js';
import './pages/photo.js';
import './pages/today.js';
import './pages/change.js';
import './pages/bank.js';
import './pages/cabinet.js';
import './pages/shop.js';
import './pages/tabs.js';
import './pages/plan.js';
import './sessions/master.js';
import './sessions/crew.js';
import './challenges/needs.js';
import './pages/board.js';
import './pages/person.js';
import './pages/challenges.js';
import './pages/parkrun.js';
import './pages/questions.js';

$('chalPick').innerHTML = CHALLENGES.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
/* ---------- what the page listens to ----------
   The keys: a page only takes the ones that are for it. The show comes last, so the key that closes it does nothing on the page behind it. */
addEventListener('keydown', quizKeys);
addEventListener('keydown', runKeys);
addEventListener('keydown', steamKeys);
addEventListener('keydown', beachKeys);
addEventListener('keydown', showKeys);
addEventListener('keyup', runKeysUp);
addEventListener('keyup', steamKeysUp);
addEventListener('keyup', beachKeysUp);
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, steamLetGo);
/* the page loses its place, so nothing is held down any more */
addEventListener('blur', steamLetGo);
addEventListener('blur', letGo);
/* the page is hidden, or comes back */
for (const f of [cloudAway, tapeAway, comeBack, newDay, steamLetGo, letGo])
  document.addEventListener('visibilitychange', f);
addEventListener('storage', otherTab);
addEventListener('online', backOnline);
addEventListener('hashchange', () => arrive()); // a personal link opened while the game is already on the screen
setInterval(boardAgain, 30000);
setInterval(rulesAgain, 5000);
setInterval(soonAgain, 1000);
setInterval(newDay, 60000);
let rz = 0;
addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(() => {
    if (view === 'report') report();
    if (view === 'profile') profile();
  }, 150);
});
if (!me()) S.active = Object.keys(S.runners)[0] || null;
{
  let kept = null;
  try {
    kept = localStorage.getItem(RULES_KEY);
  } catch {}
  setRules(kept || 'null');
  dayTabs.open = RULES.board.open;
}
opened();
muteLabel();
go('home');
/* the voices come last, when the page is up and the phone has caught its breath */
const voicesLater = () => setTimeout(() => S.mute || fetchVoices(), 1000);
if (document.readyState === 'complete') voicesLater();
else addEventListener('load', voicesLater, { once: true });
readRules();
if (cloudOn) {
  setTimeout(settle, 10000);
  arrive().then(pull).then(readPics).then(findCopies);
} else {
  settle();
  arrive();
}
/* used by the tests */
/* used by the tests: plays some bars into a silent recording and hands back the samples */
const recordBars = async (kind, bars, rep = 0) => {
  const live = ac,
    step = 60 / TRACK.need[rep],
    len = kind === 'pop' ? LONG.beat : step * 8,
    rate = 22050;
  setHiss(null);
  setAc(new OfflineAudioContext(1, Math.ceil((bars * len + 0.5) * rate), rate));
  let job;
  try {
    const out = bandOut(...(kind === 'pop' ? [4200, 0.6] : kind === 'dance' ? [9000, 0.5] : [3000, 0.55])),
      play = kind === 'pop' ? popBar : (kind === 'dance' ? danceBar : floatBar)(step, rep);
    for (let n = 0; n < bars; n++) play(out, n, n * len);
    job = ac.startRendering();
  } finally {
    setAc(live);
    setHiss(null);
  }
  return { len, rate, data: (await job).getChannelData(0) };
};
window.WR = {
  PLAY,
  trackPlan,
  openMaster,
  masterEnd,
  chalOf,
  tidySave,
  makeSteam,
  openSteam,
  steamParty,
  makeTube,
  openTube,
  tubeParty,
  makeHorse,
  openHorse,
  horseParty,
  makeUltra,
  openUltra,
  ultraParty,
  makeBeach,
  openBeach,
  makeCross,
  openCross,
  crossParty,
  makeOly,
  openOly,
  olyParty,
  playDay,
  today,
  weekOf,
  party,
  twoParty,
  makeTwo,
  openTwo,
  mileParty,
  makeMile,
  openMile,
  makeCamp,
  openCamp,
  songBar,
  songLen,
  bandOut,
  recordBars,
  makeThresh,
  jam: () => jam,
  tape,
  makeTape,
  countClip,
  voices,
  songs: SONG_FILES,
  fetchVoices,
  jakeCalls,
  boostFor,
  makeLong,
  longKm,
  nextRoute,
  makeSession,
  repTime,
  openTrack,
  session: () => session,
  makeEffort,
  raceEnergy,
  running: () => running,
  sound: () => [ac, player],
  finale,
  won,
  look,
  runRace,
  profileOf,
  fitness,
  trained,
  nextSaves,
  Q,
  BANK,
  useSet,
  setOf,
  predict,
  sky,
  weatherCost,
  newRunner,
  course,
  S: () => S,
  answer,
  go,
  makeCode,
  readCode,
  addCodes,
  packSave,
  readSave,
};

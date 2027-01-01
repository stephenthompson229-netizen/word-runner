/* WHAT THE SESSIONS SHARE: opening the page, paying, the score, and the page before the start */
import { $, esc, mmss } from '../core/tools.js';
import { me, save } from '../core/save.js';
import { fitness, grownTo, keepOld, topOf } from '../core/fitness.js';
import { levelOfTraining, notchOf } from '../core/level.js';
import { look } from '../core/looks.js';
import { ROUTES } from '../drawing/routes.js';
import { drawRunner, drawTrack, fit } from '../drawing/art.js';
import { warmUp } from '../sound/voices.js';
import { OWED, animate, blk, boostFor, go, nextRoute, pct, session, setSession } from '../pages/moving.js';
import { roadWait } from '../pages/shop.js';
import { repTime, runTrack } from './track.js';
import { CREW } from './crew.js';
import { longBrief } from './long.js';
import { threshBrief } from './threshold.js';
import { PADS, PAGE_LOOKS } from '../challenges/master/page.js';
import { ltWords } from '../challenges/camp/page.js';
import { gainTimes } from '../challenges/needs.js';
import { PLAY } from '../challenges/play.js';
import { levelOf } from '../challenges/master/rules.js';
import { nextLevel } from './levels.js';

/* practice swaps between day and night each time, so both are easy to see. Real sessions are a surprise. */
let wasNight = Math.random() < 0.5,
  tryRoute = 0;
export const openTrack = (practice, kind = 'vo2', route) => {
  const r = me();
  if (!r || (!practice && (r.train[kind] >= topOf(r.train) || (r.pts < TRAIN_COST && !r[OWED[kind]])))) return;
  const g = { practice, kind, id: r.id, level: levelOfTraining(r, kind), notch: notchOf(r, kind) };
  if (kind === 'vo2') g.night = wasNight = practice ? !wasNight : Math.random() < 0.5;
  else if (kind === 'long') g.route = !practice ? nextRoute(r) : route || ROUTES[tryRoute++ % ROUTES.length];
  go('home');
  setSession(g);
  go('track');
};
/* takes the points for a session once. It stays paid for until it is finished. False if it cannot be paid for. */
export const payFor = (g, r) => {
  const k = OWED[g.kind];
  if (g.practice || r[k]) return true;
  if (r.pts < TRAIN_COST || r.train[g.kind] >= topOf(r.train)) return false;
  keepOld(r);
  r.pts -= TRAIN_COST;
  r[k] = 1;
  save(r);
  return true;
};
/* the score goes from 0 to 1. Returns how much training was added. */
export const earned = (g, r, q) => {
  const k = OWED[g.kind];
  if (g.practice || !r[k]) return 0;
  const had = r.train[g.kind],
    top = topOf(r.train);
  delete r[k];
  if (g.kind === 'long') r.runs = (r.runs || 0) + 1;
  if (had < top) {
    r.train[g.kind] = grownTo(r.train, g.kind, boostFor(q));
    if (topOf(r.train) > top) g.opened = topOf(r.train);
    (r.log = r.log || []).push(q == null ? [g.kind, r.rounds] : [g.kind, r.rounds, Math.round(q * 100), g.level]);
  }
  save(r);
  return blk(r.train[g.kind] - had);
};
/* the big score at the top of a session's results, and what it earned */
export const scoreLine = q => (q == null ? '' : `<p>Your score</p><div class="big time">${pct(q)}</div>`);
export const boostLine = (g, r, q, got) =>
  g.practice
    ? q == null
      ? ''
      : `<p>In the shop, this score would earn <b>${boostFor(q)}</b> training blocks.</p>`
    : `<div class="big pb">${got} training ${got === 1 ? 'block' : 'blocks'} earned!</div>${g.opened === MASTER.max ? `<p><b>Master level is now open!</b> There are ${MASTER.max - ELITE.max} more blocks of each kind, in harder sessions, and a second trophy to win in the challenges.</p>` : g.opened === ELITE.max ? `<p><b>Elite training is now open!</b> You can do ${ELITE.max - TRAIN_MAX} more blocks of each kind.</p>` : r.train[g.kind] >= topOf(r.train) ? `<p><b>${topOf(r.train) === MASTER.max ? `That is all ${MASTER.max} blocks done!` : `That is ${topOf(r.train)} of ${MASTER.max} blocks done.</b> ${roadWait(r.train, g.kind)}.<b>`}</b></p>` : q == null ? '' : `<p class="small">${q >= 0.995 || boostFor(q) >= BOOST.most ? 'That is the biggest boost there is.' : MASTER.sessions.includes(levelOf) ? SCORED() : `A perfect 100% earns ${BOOST.most}.`}</p>`}${nextLevel(g, r)}`;
export const SCORED = () =>
  `The better your score, the bigger the boost: ${MASTER.sessions.includes(levelOf) ? `at master level you need ${pct(MASTER.full)} for one training block, and ${pct(MASTER.full + (BOOST.most - 1) / MASTER.steep)}` : '75% earns one training block, and 100%'} earns ${BOOST.most}.`;
/* the instructions are long, so the page may be scrolled down when a session starts. The picture has to be in view. */
export const showPic = () => {
  const pic = $('track').querySelector('.pic');
  if ($('trStop').getBoundingClientRect().bottom > innerHeight || pic.getBoundingClientRect().top < 0)
    pic.scrollIntoView();
};
export const PX = 11; /* drawing units to a metre */
export const track = () => {
  const g = session,
    r = me();
  if (!g || g.id !== r.id) {
    setSession(null);
    return go('shop');
  }
  const C = CHALLENGE[g.kind];
  for (const id of PADS) $(id).hidden = true;
  for (const x of PAGE_LOOKS) $('track').classList.toggle(x, !!C && C.looks.includes(x));
  $('trWhere').hidden = false;
  $('trStop').textContent = 'Stop the session';
  if (g.kind === 'long') return longBrief(g, r);
  $('ltPad').classList.remove('sprint');
  $('ltEase').querySelector('b').textContent = 'Ease off';
  $('ltPush').querySelector('b').textContent = 'Push';
  $('ltPad').classList.remove('wait');
  $('ltDrink').querySelector('b').textContent = (C && C.press) || 'Drink';
  if (C) return PLAY[g.kind].brief(g, r);
  ltWords(['Too easy', 'Threshold', 'Too hard', 'Lactate']);
  if (g.kind === 'lt') return threshBrief(g, r);
  $('trCv').setAttribute('aria-label', 'Your runner on a 400m track with a training group in light blue vests');
  const rep = repTime(r),
    free = g.practice || r.owed,
    T = TRACK;
  $('trH').textContent = g.practice ? 'Track practice: VO2 max session' : 'VO2 max session';
  $('trWhere').textContent = `${CLUB.place}, ${g.night ? 'under the floodlights' : 'sunny day'}`;
  $('trShout').textContent = g.night
    ? 'It is dark, the floodlights are on and the group is warming up.'
    : 'The sun is out and the group is warming up.';
  $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
  $('trCard').hidden = false;
  $('trCard').innerHTML =
    `<h2>${TRACK.reps} x ${TRACK.metres}m with ${CLUB.name}</h2><p style="margin:6px 0 10px">Each rep is two laps, with a short recovery in between. Stay with the light blue vests. They will run at ${esc(r.name)}’s own VO2 max pace: about <b>${mmss(rep)} for ${TRACK.metres}m</b>, or ${mmss(rep / 0.8)} per km.</p>
    <p class="how"><b>How to run:</b> go left, right, left, right. <span class="byTouch">Use your left thumb and your right thumb.</span><span class="byKey">Press <kbd>←</kbd> then <kbd>→</kbd>, or <kbd>F</kbd> then <kbd>J</kbd>.</span> Each foot lights up on the beat.</p>
    <ul class="skills"><li><b>Match the group.</b> Keep the white marker in the green zone. The zone moves when the group ${T.does.includes('kick') ? 'surges, eases off or kicks' : T.does.includes('float') ? 'surges or eases off' : 'surges'}, so watch for the signs.</li><li><b>Find your flow.</b> ${T.flow} smooth steps in a row and running feels easier.</li><li><b>Save your legs.</b> Effort climbs in every surge. If it hits the maximum, your legs give up for a moment.</li>${T.breath.on ? '<li><b>Breathe.</b> Between reps, tap each time the ring fills the circle, and you start the next rep fresher.</li>' : ''}</ul>
    <p style="margin-top:10px">${g.practice ? `This is practice. It is free, and your VO2 max and points stay the same. You will get a score for your rhythm${T.breath.on ? ', smooth steps and breathing' : ' and smooth steps'}.` : r.owed ? 'You have already paid for this session. Finish all three reps to get the training boost. ' + SCORED() : `Finish all three reps to get the training boost. ${SCORED()} It costs ${TRAIN_COST} points. If you stop early, you can run it again without paying twice.`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${free ? 'Start the session' : `Start the session for ${TRAIN_COST} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>`;
  $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
  $('trGo').onclick = () => runTrack(g);
  warmUp('vo2');
  const lk = { ...look(r), vest: CLUB.vest };
  animate(t => {
    const { c, w } = fit($('trCv')),
      X = Math.min(w * 0.42, 380);
    drawTrack(c, w, t * 150, t, g.night, 0, X, []);
    [
      ...CREW.map((q, i) => [q.y, () => drawRunner(c, X + q.dx, q.y, 1.12, t * 7.4 + i, q.look)]),
      [367, () => drawRunner(c, X, 367, 1.3, t * 7.6, lk)],
    ]
      .sort((a, b) => a[0] - b[0])
      .forEach(q => q[1]());
  });
};

/* what a training session has done for the 5k */
export const fasterLine = (r, before) => {
  const [n, t1, t2] = gainTimes(r, before - fitness(r), true);
  return `Your 5k is about ${n} faster: ${t1} before, <b>${t2} now</b>, on a flat course in your shoes and kit.`;
};

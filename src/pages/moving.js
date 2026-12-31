/* MOVING BETWEEN SCREENS */
import { $ } from '../core/tools.js';
import { me } from '../core/save.js';
import { sky } from '../core/fitness.js';
import { look } from '../core/looks.js';
import { ROUTES } from '../drawing/routes.js';
import { calm, drawRunner, drawScene, drawWeather, fit } from '../drawing/art.js';
import { hushBand } from '../sound/bands.js';
import { hushCount } from '../sound/countdown.js';
import { quiz } from '../questions/round.js';
import { hello } from './name.js';
import { design, lookFrom, newcomer } from './design.js';
import { nameShut, profile } from './profile.js';
import { settings } from './settings.js';
import { cropDone } from './photo.js';
import { playDay } from './finale.js';
import { home } from './home.js';
import { bank, setBankAsk } from './bank.js';
import { sum } from './cabinet.js';
import { shop, showChosen } from './shop.js';
import { choose } from '../challenges/list.js';
import { plan } from './plan.js';
import { board } from './board.js';
import { person } from './person.js';
import { chalPage } from './challenges.js';
import { coursePage } from './parkrun.js';
import { report } from './progress.js';
import { trackPage } from '../sessions/master.js';
import { levelOf, setLevel } from '../challenges/master/rules.js';

/* training blocks for the screen: whole ones, or up to two decimal places */
export const blk = n => +n.toFixed(2);
/* the share of a block earned for a score from 0 to 1. A session shown without animation has no score and earns one whole block. */
/* in a master session more of the block depends on being accurate */
export const boostFor = q =>
    q == null
      ? 1
      : MASTER.sessions.includes(levelOf)
        ? Math.round(Math.max(MASTER.least, Math.min(BOOST.most, 1 + (q - MASTER.full) * MASTER.steep)) * 100) / 100
        : Math.round((BOOST.least + (BOOST.most - BOOST.least) * q) * 100) / 100,
  pct = q => Math.round(q * 100) + '%';
/* sessions the player runs, and where a runner's record says one has been paid for but not finished */
export const OWED = { vo2: 'owed', long: 'owedLong', lt: 'owedLt' };
/* long runs go round the routes in order, starting with the Thames Path */
export const nextRoute = r => ROUTES[(r.runs || 0) % ROUTES.length];
export let view = '',
  frame = 0,
  running = null,
  session = null;
export const setFrame = v => (frame = v);
export const setRunning = v => (running = v);
export const setSession = v => (session = v);
const VIEWS = [
  'hello',
  'design',
  'home',
  'bank',
  'quiz',
  'sum',
  'shop',
  'plan',
  'race',
  'track',
  'board',
  'person',
  'courseSec',
  'chalSec',
  'report',
  'profile',
  'settings',
];
export const animate = f => {
  cancelAnimationFrame(frame);
  const t0 = performance.now();
  /* the first frame can be stamped just before t0, so the time never goes below 0 */ const tick = now => {
    const t = Math.max(0, now - t0) / 1000;
    if (f(t) !== false && !calm) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
};
export const go = v => {
  if (running && v !== 'race' && !running.over) {
    running.settle();
    hushBand();
    hushCount();
  } /* leaving in the middle of a race keeps the time as it stands */
  if (session && v !== 'track') {
    hushBand();
    hushCount();
    session.over = true;
    session = null;
    setLevel('');
  } /* a session left early earns nothing, but it stays paid for */
  if (!me() && !['board', 'person', 'courseSec', 'chalSec'].includes(v)) v = 'hello';
  if (v !== 'bank') setBankAsk(false);
  if (!['shop', 'track'].includes(v)) choose('');
  const same = v === view;
  view = v;
  if (!same) {
    cropDone();
    $('faceMsg').textContent = $('faceWon').textContent = $('picAskMsg').textContent = $('proNameMsg').textContent = '';
    nameShut();
  }
  if (!same) {
    $('homeMsg').hidden = true;
    $('saveMsg').textContent = '';
  }
  VIEWS.forEach(x => ($(x).hidden = x !== v));
  document.querySelectorAll('header [data-go]').forEach(b => {
    const tab =
        v === 'design' && !newcomer
          ? lookFrom
          : v === 'track'
            ? session && session.practice
              ? 'settings'
              : 'shop'
            : ['quiz', 'sum'].includes(v)
              ? 'bank'
              : ['race', 'plan', 'hello', 'design'].includes(v)
                ? 'home'
                : ['person', 'courseSec', 'chalSec'].includes(v)
                  ? 'board'
                  : v,
      on = b.dataset.go === tab;
    on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  });
  cancelAnimationFrame(frame);
  ({
    hello,
    design,
    home,
    bank,
    quiz,
    sum,
    shop,
    plan,
    race: () => {},
    track: trackPage,
    board,
    person,
    courseSec: coursePage,
    chalSec: chalPage,
    report,
    profile,
    settings,
  })[v]();
  if (!same) scrollTo(0, 0);
  if (!same && v === 'shop') showChosen(); // after a challenge, its own page is where you were
  if (['quiz', 'plan', 'track'].includes(view)) playDay();
};
document.querySelectorAll('header [data-go]').forEach(b => (b.onclick = () => go(b.dataset.go)));
export const jog = (cv, r, id, s = 1.75, medal) =>
  animate(t => {
    const { c, w } = fit(cv);
    drawScene(c, w, id, t * 190, t, sky(r).id);
    drawRunner(c, w * 0.42, 368, s, t * (8.2 + 2 * look(r).fit), medal ? { ...look(r), medal } : look(r));
    drawWeather(c, w, sky(r).id, t);
  });

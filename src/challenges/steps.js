/* THE STEPS OF A CHALLENGE
   Every challenge goes the same way: its part of the shop, the page before the start, paying, lining up, the race, the result, the prize and the party. This has what is the same in all of them.
   Each one keeps its own rules, drawings and words, in its own folder. The party is startParty in src/pages/finale.js. */
import { $ } from '../core/tools.js';
import { S, me } from '../core/save.js';
import { IS_OPEN } from '../core/opening.js';
import { owedOf } from '../core/saves.js';
import { tryPrice } from '../core/tries.js';
import { calm } from '../drawing/art.js';
import { hushBand } from '../sound/bands.js';
import { makeTape } from '../sound/songs.js';
import { countIn } from '../sound/countdown.js';
import { tapeStart, viaTape, warmUp } from '../sound/voices.js';
import { go, session, setSession } from '../pages/moving.js';
import { offerKit } from '../pages/finale.js';
import { showPic } from '../sessions/session.js';
import { masterEnd } from './master/page.js';
import { chBuilds, chNeeds, chPic, hardLine } from './needs.js';
import { choose } from './list.js';
import { BOARD, PLACE, showBoard } from './board.js';
import { againButton, forTries, keyOf, payTry, triesLine } from './tries.js';
import { PLAY } from './play.js';
import { setBackTo } from '../pages/stage.js';

const tapeOf = k => 'race-' + CHALLENGE[k].tune;
/* the camp came first, so its party has the plain name */
const partyTape = k => (k === 'camp' ? 'race-party' : tapeOf(k) + 'party');
export const outOf = g => () => go(g.practice ? 'settings' : 'shop');
export const outWords = g => (g.practice ? 'Back to settings' : 'Back to the shop');

/* THE SHOP: the page that a challenge has in the shop. The start button comes first, so nobody has to look for it, and then everything there is to know. q: see needs.js. can: whether the button works. price: goes under it. */
const shelfPage = (r, q, { title, about, place, can, label, how, win, more = '', price }) => {
  const k = q.id,
    needs = chNeeds(r, q);
  return `<div class="shelf"><h2>${title}</h2><div class="items"><button class="whole chStart" data-k="${k}" data-id="${place}" ${can ? '' : 'disabled'}>${chPic(r, q, PLAY[k].scene())}<span class="chGo">${label}</span>${more}${price}</button></div>${q.open ? '' : needs}${hardLine(q.id)}<p>${about}</p><p><b>How to do it:</b> ${how}</p>${win ? `<p class="good"><b>${win}</b></p>` : ''}${chBuilds(r, k)}${q.open ? needs : ''}</div>`;
};
/* what goes on it.
   title: if it is not its name. about: what it is. place: where it is. rule: how to unlock it, in a few words. goals: the same as a list, for needs.js. 
   start: the button, [before it is won, after]. how: what to do. win: what is won, or the best so far. more: anything else. */
export const shelfOf = (r, k, { title, about, place, rule = '', goals = [], start, how, win, more = '' }) => {
  const { T, name } = CHALLENGE[k],
    open = PLAY[k].open(r),
    did = PLAY[k].free(r),
    paid = PLAY[k].paid(r),
    price = tryPrice(r, k, paid, T.cost),
    q = { id: k, open, did: PLAY[k].did(r), paid, cost: T.cost, rule, goals };
  return shelfPage(r, q, {
    title: title || name,
    about,
    place,
    can: open && r.pts >= price,
    label: `${start[did ? 1 : 0]}${paid && price ? ` for ${price} points` : ''}`,
    how,
    win: win && `${win}.`.replace(/([.!?])\.$/, '$1'),
    more,
    price: !open || paid ? '' : `<small>${forTries(T.cost)}. ${TRIES.n} more cost ${TRIES.cost}</small>`,
  });
};

/* THE PAGE BEFORE THE START */
export const openChallenge = (k, practice) => {
  const r = me();
  if (!r) return;
  const P = PLAY[k];
  if (!practice && (!IS_OPEN[k] || !P.open(r) || r.pts < tryPrice(r, k, P.paid(r), CHALLENGE[k].T.cost))) return;
  const g = { practice, kind: k, id: r.id, fun: practice || P.free(r) };
  go('home');
  if (!practice) choose(k);
  setSession(g);
  go('track');
};
/* title and practice: the heading, and the heading for practice. sees: the picture in words. where, shout: the words above and below the picture. card: the instructions.
   won: gives what to say when it has been won before, and is only asked then. kept: what practice does not change. start: the button, [when it has been paid for, when it has not]. foot: goes under it. run: starts the race. later: the music for the party is made at the end, and not here. */
export const briefPage = (
  g,
  r,
  {
    title,
    practice,
    sees,
    where,
    shout,
    card,
    won = () => '',
    kept = 'nothing you win here is kept',
    start,
    foot = '',
    run,
    later,
  },
) => {
  const k = g.kind,
    { cost } = CHALLENGE[k].T,
    paid = PLAY[k].paid(r),
    price = g.practice ? 0 : tryPrice(r, k, paid, cost);
  $('trCv').setAttribute('aria-label', sees);
  $('trH').textContent = g.practice ? practice : title;
  $('trWhere').textContent = where;
  $('trShout').textContent = shout;
  $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
  $('trCard').hidden = false;
  $('trCard').innerHTML =
    `${card.replace('</h2>', `</h2>${hardLine(k)}`)}<p style="margin-top:12px">${g.practice ? `This is practice. It is free, and ${kept}.` : `${g.fun ? won() : ''} ${paid ? `${triesLine(r, k)}.` : `It costs ${forTries(cost)}. After that, ${TRIES.n} more cost ${TRIES.cost} points.`}`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${start[g.fun || paid ? 0 : 1]}${price ? ` for ${price} points` : ''}</button><button id="trBack">${outWords(g)}</button></div>${foot}`;
  $('trBack').onclick = outOf(g);
  $('trGo').onclick = () => run(g);
  warmUp(tapeOf(k));
  if (!later && viaTape() && !S.mute) setTimeout(() => makeTape(tapeOf(k)).then(() => warmUp(partyTape(k))), 500);
};

/* PAYING, for entry and then for more tries. False if it cannot be paid for. The master level has its own. */
export const payEntry = (g, r) => {
  const { T } = CHALLENGE[g.kind],
    P = PLAY[g.kind];
  return g.practice || g.master || payTry(r, g.kind, P.paid(r), T.cost, P.pay);
};
/* pays, makes the race and starts the music. Gives nothing if there is no race to run. With reduced motion it is not played, and goes straight to the end as a win. */
export const startRace = (g, make, end) => {
  const r = me();
  if (g !== session || g.over || g.tap || g.e || (!g.practice && !(IS_OPEN[g.kind] && PLAY[g.kind].open(r))))
    return null;
  if (!payEntry(g, r)) {
    go('shop');
    return null;
  }
  g.e = make();
  if (calm) {
    g.over = true;
    end(g, true);
    return null;
  }
  tapeStart(tapeOf(g.kind));
  return g.e;
};
/* LINING UP. Shows the buttons and gets the countdown ready. clock gives the seconds since the start, and is below 0 until then.
   say: shows some words above the picture, and keeps less important ones away for that many seconds. quiet: true when that time is up, or will be in `early` seconds. count: call it on every frame. */
export const lineUp = (g, clock) => {
  const pad = $(CHALLENGE[g.kind].pad);
  let said = '',
    until = 0;
  $('trCard').hidden = true;
  pad.hidden = $('trStop').hidden = false;
  pad.focus({ preventScroll: true });
  showPic();
  const say = (words, secs = 0) => {
    if (words !== said) $('trShout').textContent = said = words;
    until = clock() + secs;
  };
  return {
    say,
    quiet: (early = 0) => clock() > until - early,
    count: countIn(words => say(words, words === 'Go!' ? 0.9 : 0)),
  };
};
/* a button goes down for a moment when it is pressed */
export const pressed = (button, ms = 90) => {
  button.classList.add('down');
  setTimeout(() => button.classList.remove('down'), ms);
};

/* THE RESULT. Gives the runner, or nothing when there is no result to work out here: the master level has its own. */
export const raceOver = (g, still) => {
  if (g.master) return void masterEnd(g, still);
  hushBand();
  return S.runners[g.id];
};
/* gives the trophy and the outfit. True only the first time. Whatever has to be known from before it is won has to be worked out first. The save is left to the challenge, which has a best score to keep too. */
export const winPrize = (g, r) => {
  const k = g.kind;
  if (g.practice || r.train[k]) return false;
  r.train[k] = 1;
  delete r[owedOf(k)];
  offerKit(r, CHALLENGE[k].prize);
  return true;
};
/* a page of results goes up. The buttons wait for a moment, so that a tap from the race cannot press them. */
export const showEnd = (html, wait = 1000) => {
  const el = $('trEnd');
  el.innerHTML = html;
  el.style.pointerEvents = 'none';
  setTimeout(() => (el.style.pointerEvents = ''), wait);
  el.hidden = false;
  el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
};
/* where this try goes on the leaderboard, and how many are left */
export const endWords = g =>
  `${PLACE}${g.practice ? '' : `<p id="trLeft">${triesLine(S.runners[g.id], keyOf(g))}.</p>`}`;
/* html: the result. shout: the words above the picture. tried: the scores of this try, for the leaderboard, or nothing if it was not played. again: the button to play again, or nothing for no button. party: the celebration, for a win, with the words on its button. now: go to it straight away. */
export const endPage = (g, { won, html, shout, tried, again, party, toParty, now = won }) => {
  const [words, more] = againButton(g, again, () => openChallenge(g.kind, g.practice));
  $('trCard').hidden = $(CHALLENGE[g.kind].pad).hidden = $('trStop').hidden = true;
  if (shout) $('trShout').textContent = shout;
  showEnd(
    `${html}${endWords(g)}<div class="row" style="justify-content:center">${won ? `<button class="go" id="trParty">${toParty}</button>` : ''}${again ? `<button ${won ? '' : 'class="go" '}id="trAgain">${words}</button>` : ''}<button id="trOut">${outWords(g)}</button></div>${BOARD}`,
  );
  showBoard(g, tried && { ...tried, train: { [g.kind]: won ? 1 : 0 } });
  if (again) $('trAgain').onclick = more;
  $('trOut').onclick = outOf(g);
  if (!won) return;
  $('trParty').onclick = party;
  if (now) {
    party();
    setBackTo($('trParty'));
  }
};

/* THE OWNER'S SETTINGS
   Set on admin.html and kept online. RULES holds a tidy copy, and the last one read is kept on this device for when it is offline. With none, the game uses SALES in settings.js and the usual values here.
   days: a plan for a date, and every: the plan for all other days. all: the discount on every challenge, off: a different one for some, star: the challenge of the day, or '' to let the game choose. */
import { $ } from '../core/tools.js';
import { S, local, me } from '../core/save.js';
import { today } from '../core/saves.js';
import { cloudOn, flush, rpc } from './saving.js';
import { view } from '../pages/moving.js';
import { photoAsk } from '../pages/photo.js';
import { home } from '../pages/home.js';
import { shop, shopTabs } from '../pages/shop.js';
import { dayDraw, dayTabs } from '../pages/daily.js';

export let askShut = '',
  awayAt = 0;
export const setAskShut = v => (askShut = v);

export const RULES_KEY = 'word-runner-rules',
  wholeIn = (n, lo, hi, or) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : or),
  isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const words = (t, n) => (typeof t === 'string' ? t.trim().slice(0, n) : ''),
  BOARD_PARTS = ['fast', 'latest', 'chal', 'quiz', 'recs'];
export const tidyPlan = d => {
  const off = {};
  for (const k of Object.keys(CHALLENGE))
    if (isObj(d.off) && Number.isFinite(d.off[k])) off[k] = wholeIn(d.off[k], 0, 90, 0);
  return { name: words(d.name, 40), all: wholeIn(d.all, 0, 90, 0), off, star: CHALLENGE[d.star] ? d.star : '' };
};
const tidyRules = x => {
  const a = isObj(x) ? x : {},
    ask = isObj(a.ask) ? a.ask : {},
    b = isObj(a.board) ? a.board : {},
    n = isObj(a.note) ? a.note : {},
    days = {};
  if (isObj(a.days))
    for (const [d, v] of Object.entries(a.days)) if (/^\d{4}-\d\d-\d\d$/.test(d) && isObj(v)) days[d] = tidyPlan(v);
  return {
    days: isObj(a.days) ? days : null,
    every: tidyPlan(isObj(a.every) ? a.every : {}),
    ask: {
      photo: ask.photo !== false,
      photoEach: wholeIn(ask.photoEach, 1, 10, 2),
      photoPts: wholeIn(ask.photoPts, 10, 500, 50),
      change: ask.change !== false,
      changeAfter: wholeIn(ask.changeAfter, 1, 50, 5),
      streak: ask.streak !== false,
      promo: ask.promo !== false,
    },
    note: {
      on: n.on === true,
      head: words(n.head, 60),
      text: words(n.text, 240),
      until: /^\d{4}-\d\d-\d\d$/.test(n.until) ? n.until : '',
    },
    board: {
      race: b.race !== false,
      raceHome: b.raceHome !== false,
      open: ['0', '1', '7'].includes(b.open) ? b.open : '0',
      off: Array.isArray(b.off) ? BOARD_PARTS.filter(k => b.off.includes(k)) : [],
    },
    abuse: tidyAbuse(a.abuse),
  };
};
export let RULES = null,
  rulesRaw = '',
  rulesAt = 0,
  noteShut = '',
  dayPicked = false;
export const setDayPicked = v => (dayPicked = v);
export const dateNow = () => new Date(today() * 864e5).toISOString().slice(0, 10);
export const setRules = raw => {
  rulesRaw = raw;
  let x = null;
  try {
    x = JSON.parse(raw);
  } catch {}
  RULES = tidyRules(x);
  const b = RULES.board;
  $('dayCard').hidden = !b.race;
  $('homeDay').hidden = $('sumDay').hidden = !b.race || !b.raceHome;
  document.querySelectorAll('[data-part]').forEach(el => (el.hidden = b.off.includes(el.dataset.part)));
  $('toRecs').hidden = b.off.includes('recs');
  $('streakLine').hidden = !RULES.ask.streak;
};
export const readRules = async () => {
  if (!cloudOn || Date.now() - rulesAt < 60000) return;
  rulesAt = Date.now();
  try {
    const got = await rpc('wr_settings'),
      raw = JSON.stringify(isObj(got) ? got : null);
    if (raw === rulesRaw) return;
    setRules(raw);
    try {
      localStorage.setItem(RULES_KEY, raw);
    } catch {}
    if (view === 'home' && me()) home();
    if (view === 'board' && !dayPicked) {
      dayTabs.open = RULES.board.open;
      dayDraw();
    }
    if (view === 'shop' && shopTabs.open === 'goals') shop();
  } catch {
    rulesAt = 0;
  }
};
/* "admin abuse": for a time the owner picks, new rounds can have a different number of questions, and second tries can win points. A round that has already started keeps its own length, in cur.size. Second tries work straight away, even in a round that has already started, and until the end of one that started in time (cur.two).
   Second tries only win points. The quiz race, the topics and the trophies still count answers that are right first time.
   The words are in settings.js, so that admin.html shows the same ones. */
export const abuseOn = () => {
    const a = RULES.abuse,
      t = Date.now();
    return a.on && t >= a.from && t < a.to;
  },
  roundSize = () => (abuseOn() ? RULES.abuse.size : ROUND),
  sizeOf = u => (u && u.size) || ROUND,
  twoTries = u => !!u.two || (abuseOn() && RULES.abuse.two);
export const sized = text => text.replace(/\b10\b/, roundSize());
let abuseWas = '';
export const abuseCard = () => {
  const a = RULES.abuse,
    t = Date.now(),
    on = abuseOn(),
    soon = a.on && a.early && t < a.from && a.from - t < 864e5,
    el = $('abuse');
  abuseWas = String(on);
  el.hidden = !on && !soon;
  if (el.hidden) return;
  const w = abuseSay(a, t);
  $('abuseH').textContent = w.head;
  $('abuseWhat').textContent = w.what;
  $('abuseWhen').textContent = w.when;
  $('abuseLeft').textContent = w.left;
};
export const rulesAgain = () => {
  if (document.hidden || !me()) return;
  readRules();
  if (view !== 'home') return;
  if (String(abuseOn()) !== abuseWas) home();
  else abuseCard();
};
/* a phone can keep the game open for days, so the Run page checks whether there is a newer one and loads it. Everything is saved already, and it only tries once for each version. */
const MY_V = ((document.querySelector('script[src^="game.js"]') || {}).src || '').split('v=')[1] || '';
let freshAt = Date.now();
export const freshen = async () => {
  if (!cloudOn || !MY_V || Date.now() - freshAt < 3e5) return;
  freshAt = Date.now();
  try {
    const a = await fetch(location.pathname, { cache: 'no-store' }),
      v = a.ok && ((await a.text()).match(/game\.js\?v=(\d+)/) || [])[1];
    if (!v || +v <= +MY_V || sessionStorage.getItem('word-runner-v') === v) return;
    if (
      view !== 'home' ||
      !$('finale').hidden ||
      (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))
    ) {
      freshAt = 0;
      return;
    }
    sessionStorage.setItem('word-runner-v', v);
    await flush();
    location.reload();
  } catch {}
};
/* a message from the owner, at the top of the Run page. Closing it hides it until the words change. */
export const noteCard = () => {
  const n = RULES.note,
    id = n.head + '|' + n.text,
    el = $('ownerNote');
  el.hidden =
    !n.on || !(n.head || n.text) || (!!n.until && dateNow() > n.until) || noteShut === id || S.noteShut === id;
  if (el.hidden) return;
  $('ownerNoteH').hidden = !n.head;
  $('ownerNoteH').textContent = n.head;
  $('ownerNoteP').textContent = n.text;
  $('ownerNoteNo').onclick = () => {
    noteShut = S.noteShut = id;
    local();
    el.hidden = true;
    $('start').focus({ preventScroll: true });
  };
};

export const opened = () => {
  const [d, n] = S.opens || [];
  S.opens = [today(), d === today() ? n + 1 : 1];
  askShut = '';
  local();
};

export const comeBack = () => {
  if (document.hidden) awayAt = Date.now();
  else if (awayAt && Date.now() - awayAt > 6e5) {
    opened();
    if (view === 'home') photoAsk();
  }
  if (!document.hidden) {
    readRules();
    if (view === 'home') freshen();
  }
};

/* A ROUND OF QUESTIONS
   There are ROUND of them, or another number during admin abuse */
import { $, pickOne, shuffle } from '../core/tools.js';
import { me, save } from '../core/save.js';
import { look } from '../core/looks.js';
import { joinDays, today } from '../core/saves.js';
import { box, drawRunner, fit } from '../drawing/art.js';
import { beep } from '../sound/sound.js';
import { BANK, KEYS, Q, TOPIC, lapsOf, missedOf, rich, setOf } from './bank.js';
import { RULES, abuseOn, roundSize, sizeOf, twoTries } from '../online/rules.js';
import { animate, go, view } from '../pages/moving.js';
import { perfectTen, playDay } from '../pages/finale.js';
import { bankNow } from '../pages/bank.js';
import { cupsWon } from '../pages/cabinet.js';

export const startRound = r => {
  /* every round has a hard question at the end, and from the medium level up another in the middle, so everybody gets the chance of the bigger points.
   in a round of ten, four missed questions come back, or up to six when many are waiting. The longest-waiting go first, spread between new ones. Other lengths keep the same share. */
  const size = roundSize(),
    hard = r.lvl < 1 || size < 6 ? [size - 1] : [size - 1, size >> 1],
    tens = [...Array(Math.ceil(size / 10)).keys()].map(i => i * 10),
    places = [...tens.flatMap(t => [1, 3, 6, 8].map(i => t + i)), ...tens.flatMap(t => [4, 7].map(i => t + i))].filter(
      i => i < size && !hard.includes(i),
    );
  const n = r.rounds + 1,
    slots = {},
    due = missedOf(r)
      .filter(id => r.missed[id] <= n)
      .sort((a, b) => r.missed[a] - r.missed[b]),
    keys = KEYS[setOf(r)];
  due
    .slice(
      0,
      Math.min(places.length, Math.round(size * 0.6), Math.max(Math.round(size * 0.4), Math.ceil(due.length / 2))),
    )
    .forEach((id, i) => (slots[places[i]] = id));
  r.cur = {
    n: 0,
    ok: 0,
    pts: 0,
    hard,
    ...(size === ROUND ? {} : { size }),
    ...(abuseOn() && RULES.abuse.two ? { two: 1 } : {}),
    topics: shuffle(
      Array(Math.max(2, Math.ceil(size / keys.length)))
        .fill(keys)
        .flat(),
    ),
    slots,
    miss: [],
    q: null,
  };
  deal(r);
  save(r);
};
/* seen holds every question asked and missed holds the ones not yet right first time, so seen without missed means learnt.
   Learnt questions never come back until the whole bank is learnt. The order: this topic at the runner's level, any topic at that level, the other levels, then early recaps. */
const deal = r => {
  const u = r.cur,
    ALL = BANK[setOf(r)],
    lv = (u.hard || []).includes(u.n) ? 2 : Math.min(2, Math.floor(r.lvl)),
    used = new Set(u.used || []);
  let id = u.slots[u.n];
  if (used.has(id)) id = null;
  if (!id) {
    const fresh = ALL.filter(q => !r.seen[q.id] && !r.missed[q.id] && !used.has(q.id));
    let pool = fresh.filter(q => q.lv === lv && q.topic === u.topics[u.n]);
    for (const l of [
      [0, 1, 2],
      [1, 2, 0],
      [2, 1, 0],
    ][lv])
      if (!pool.length) pool = fresh.filter(q => q.lv === l);
    if (!pool.length)
      pool = missedOf(r)
        .filter(k => !used.has(k))
        .sort((a, b) => r.missed[a] - r.missed[b])
        .slice(0, 1)
        .map(k => Q[k]);
    /* the only ones left were missed earlier in this same round: fill in with a learnt question and recap them next time */
    if (!pool.length && missedOf(r).length) pool = ALL.filter(q => !used.has(q.id));
    if (!pool.length) {
      const n = lapsOf(r);
      r.lapped = { ...n, [setOf(r)]: (n[setOf(r)] || 0) + 1 };
      r.seen = Object.fromEntries(
        [...Object.keys(r.seen).filter(k => Q[k] && Q[k].set !== setOf(r)), ...used].map(k => [k, 1]),
      );
      r.laps = (r.laps || 0) + 1;
      pool = ALL.filter(q => !used.has(q.id));
    }
    id = pickOne(pool).id;
  }
  r.seen[id] = 1;
  u.used = [...used, id];
  u.q = id;
  u.recap = !!r.missed[id];
  u.order = shuffle([0, 1, 2, 3]);
  u.tried = [];
  u.done = false;
  delete u.paid2;
};
export const quiz = () => {
  const r = me(),
    u = r.cur;
  if (!u) return go('home');
  const q = Q[u.q] || (deal(r), Q[r.cur.q]),
    opts = [q.a, ...q.wrong];
  $('qn').textContent = `Question ${u.n + 1} of ${sizeOf(u)}`;
  $('qt').textContent =
    `${u.recap ? 'Recap: ' : ''}${TOPIC[q.topic].name}, ${LEVELS[q.lv].name.toLowerCase()} (+${LEVELS[q.lv].pts})`;
  $('qp').textContent = `${u.pts} points`;
  $('ask').innerHTML = rich(q.ask);
  $('line').hidden = !q.line;
  $('line').className = q.topic === 'reading' ? 'story' : '';
  $('line').innerHTML = q.line ? rich(q.line) : '';
  $('pick').innerHTML = u.order
    .map((o, i) => {
      const no = u.tried.includes(o),
        yes = u.done && o === 0;
      return `<button data-o="${o}" ${u.done || no ? 'disabled' : ''} class="${yes ? 'yes' : no ? 'no' : ''}"><kbd>${'ABCD'[i]}</kbd><span>${rich(opts[o])}${yes ? ' <b>(correct)</b>' : no ? ' <b>(not this one)</b>' : ''}</span></button>`;
    })
    .join('');
  const m = $('msg');
  m.hidden = !u.tried.length;
  $('next').hidden = !u.done;
  $('next').textContent = u.n >= sizeOf(u) - 1 ? 'Finish the round' : 'Next question';
  if (u.tried.length) {
    const first = u.tried[0] === 0,
      right = u.tried.includes(0);
    m.className = first ? 'good' : 'bad';
    m.innerHTML = !u.done
      ? '<b>Not quite.</b>Have one more try. ' +
        (twoTries(u) ? 'Get it right and you still win the points!' : 'It will not score, but it helps you learn.')
      : `<b>${first ? `Correct! +${LEVELS[q.lv].pts} points` : right ? `That’s it, on the second try${u.paid2 ? `! +${LEVELS[q.lv].pts} points` : '.'}` : 'The right answer is marked in green.'}</b>${rich(q.why)}${first ? (u.recap ? ' You missed this one before, and now you have learnt it.' : '') : ' This one will come back in a later round.'}`;
  }
  lane(r);
};
const lane = r =>
  animate(t => {
    const { c, w } = fit($('laneCv'), 86);
    box(c, 0, 0, w, 86, '#8f2411');
    const size = sizeOf(r.cur || last);
    for (let i = 0; i <= size; i++) {
      const x = 40 + ((w - 90) * i) / size;
      box(c, x, 0, 3, 86, i < r.cur?.n + (r.cur?.done ? 1 : 0) ? '#eaff3d' : '#ffffff66');
    }
    const at = (r.cur ? r.cur.n + (r.cur.done ? 1 : 0) : size) / size;
    drawRunner(c, 40 + (w - 90) * at, 80, 0.62, t * 9, look(r));
  });
export const answer = o => {
  const r = me(),
    u = r.cur;
  if (!u || u.done || u.tried.includes(o)) return;
  const q = Q[u.q],
    first = !u.tried.length,
    ok = o === 0;
  u.tried.push(o);
  bankNow(r);
  r.seen[q.id] = 1;
  if (first) {
    const dq = (r.dq = joinDays(r.dq)),
      dn = (dq[today()] = dq[today()] || [0, 0]);
    dn[1]++;
    if (ok) dn[0]++;
    const s = (r.st[q.topic] = r.st[q.topic] || [0, 0]);
    s[1]++;
    if (ok) {
      s[0]++;
      u.ok++;
      u.pts += LEVELS[q.lv].pts;
      r.pts += LEVELS[q.lv].pts;
      r.earned += LEVELS[q.lv].pts;
      r.lvl = Math.min(2.99, r.lvl + 0.25);
      delete r.missed[q.id];
    } else {
      if (!((u.hard || []).includes(u.n) && r.lvl < 2)) r.lvl = Math.max(0, r.lvl - 0.35);
      r.missed[q.id] = r.rounds + 2;
      u.miss.push(q.id);
    }
  }
  if (!first && ok && twoTries(u)) {
    const p = LEVELS[q.lv].pts;
    u.pts += p;
    r.pts += p;
    r.earned += p;
    u.second = (u.second || 0) + 1;
    u.paid2 = 1;
  }
  if (ok || u.tried.length > 1) u.done = true;
  beep(ok ? [660, 880] : [220, 180], ok ? 'triangle' : 'sine');
  save(r);
  quiz();
  if (u.done) $('next').focus({ preventScroll: true });
};
$('pick').onclick = e => {
  const b = e.target.closest('button');
  if (b && !b.disabled) answer(+b.dataset.o);
};
$('next').onclick = () => {
  const r = me(),
    u = r.cur;
  if (!u || !u.done) return;
  if (u.n < sizeOf(u) - 1) {
    u.n++;
    deal(r);
    save(r);
    quiz();
    $('pick').firstElementChild.focus({ preventScroll: true });
    playDay();
    if ($('lane').getBoundingClientRect().top < 0) $('lane').scrollIntoView();
  } else {
    const size = sizeOf(u),
      all = u.ok === size,
      full = size >= ROUND,
      tenOk = all && size >= PERFECT_FROM;
    last = {
      ok: u.ok,
      pts: u.pts,
      miss: u.miss,
      size,
      second: u.second || 0,
      all,
      ten: tenOk,
      top: tenOk || (full && u.ok >= size - 1),
    };
    r.rounds++;
    {
      const had = cupsWon(r);
      if (last.ten) r.tens = (r.tens || 0) + 1;
      else if (last.top) r.nines = (r.nines || 0) + 1;
      last.cups = cupsWon(r).filter(x => !had.some(y => y.id === x.id));
    }
    r.lvl = Math.max(0, r.lvl - 0.06 * size);
    r.cur = null;
    r.ready = true;
    save(r);
    if (!last.ten) beep([523, 659, 784, 1047]);
    go('sum');
    if (last.ten) perfectTen();
  }
};
export const quizKeys = e => {
  if (view !== 'quiz' || !$('finale').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase());
  if (k >= 0 && e.key) {
    const b = $('pick').children[k];
    if (b && !b.disabled) b.click();
  }
};

export let last = null;

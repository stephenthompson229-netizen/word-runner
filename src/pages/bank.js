/* THE QUESTIONS PAGE
   Every question bank, with how much of it this runner has done. It also comes up by itself, to check the bank, when somebody starts a round after a break of BANK_GAP or has never answered a question on this device.
   S.lastQ: runner id -> when they last answered or picked a bank here. It stays on this device. */
import { $ } from '../core/tools.js';
import { S, me, save } from '../core/save.js';
import { beep } from '../sound/sound.js';
import { BANK, KEYS, SETS, TOPIC, lapsOf, setOf } from '../questions/bank.js';
import { startRound } from '../questions/round.js';
import { go } from './moving.js';
import { useSet } from './home.js';
import { didIn } from './change.js';

export const BANK_GAP = 2 * 36e5,
  bankNow = r => {
    S.lastQ = { ...S.lastQ, [r.id]: Date.now() };
  },
  bankDue = r => !(Date.now() - ((S.lastQ || {})[r.id] || 0) < BANK_GAP);
let bankAsk = false;
export const setBankAsk = v => (bankAsk = v);
const bankCur = (r, k) => (k === setOf(r) ? r.cur : ((r.side || {})[k] || {}).cur);
/* counts one bank, or one topic of it: questions answered, right first time, and how many different ones are learnt */
const bankCount = (r, set, topic) => {
  const [ok, n] = (topic ? [topic] : KEYS[set]).reduce(
      (a, t) => {
        const x = r.st[t] || [0, 0];
        return [a[0] + (x[0] || 0), a[1] + (x[1] || 0)];
      },
      [0, 0],
    ),
    all = topic ? BANK[set].filter(q => q.topic === topic) : BANK[set],
    u = bankCur(r, set);
  return {
    ok,
    n,
    size: all.length,
    learnt: lapsOf(r)[set]
      ? all.length
      : all.filter(q => r.seen[q.id] && !r.missed[q.id] && !(u && u.q === q.id && !u.done)).length,
  };
};
export const bank = () => {
  const r = me(),
    now = setOf(r),
    total = Object.keys(SETS).reduce((a, k) => a + didIn(r, k), 0),
    fresh = !total && !r.cur && !r.ready,
    tried = k => didIn(r, k) > 0 || !!bankCur(r, k),
    open = new Set([...$('sets').querySelectorAll('details[open]')].map(d => d.dataset.k));
  const start = k => {
    const u = bankCur(r, k);
    return r.ready
      ? k === now
        ? 'Chosen for your next round'
        : 'Choose for my next round'
      : u
        ? `Carry on with question ${u.n + 1}`
        : 'Start a round';
  };
  $('bankH').textContent = bankAsk
    ? fresh
      ? 'What would you like to answer?'
      : 'Which questions today?'
    : 'Question banks';
  $('bankP').textContent = fresh
    ? 'Choose a question bank to begin. You can change it whenever you like.'
    : bankAsk
      ? `You were last on ${SETS[now].name}. Carry on with that, or pick something different below.`
      : `You have answered ${total.toLocaleString('en-GB')} ${total === 1 ? 'question' : 'questions'} so far. Your runner, points and races stay the same whichever bank you choose, and each one keeps your place.`;
  $('bankGo').hidden = fresh;
  $('bankGo').textContent = r.ready
    ? 'Your parkrun is waiting. Get race ready'
    : `${r.cur ? 'Carry on with' : 'Start'} ${SETS[now].name}`;
  const card = k => {
    const s = SETS[k],
      c = bankCount(r, k),
      on = k === now && !fresh,
      topics = () =>
        KEYS[k]
          .map(t => {
            const x = bankCount(r, k, t);
            return `<div class="bar"><div><span>${TOPIC[t].name}</span><span>${x.learnt} of ${x.size}</span></div><span class="meter"><i style="width:${(x.learnt / x.size) * 100}%"></i></span><small>${x.n ? `${x.n} answered, ${Math.round((x.ok / x.n) * 100)}% right first time` : 'Not tried yet'}</small></div>`;
          })
          .join('');
    return `<article class="card bankCard${on ? ' on' : ''}"><h3>${s.name}${on ? ' <span>Your current bank</span>' : ''}</h3><p>${s.about}</p>${tried(k) ? `<div class="bankN"><div><b>${c.n.toLocaleString('en-GB')}</b>answered</div><div><b>${c.n ? Math.round((c.ok / c.n) * 100) + '%' : 'None yet'}</b>right first time</div><div><b>${c.learnt} of ${c.size}</b>learnt</div></div><span class="meter"><i style="width:${(c.learnt / c.size) * 100}%"></i></span><details class="topicSet" data-k="${k}"${open.has(k) ? ' open' : ''}><summary>See all ${KEYS[k].length} topics</summary>${topics()}</details>` : `<p class="small"><b>${c.size} questions in ${KEYS[k].length} topics.</b> Not tried yet.</p>`}<button data-set="${k}" aria-label="${s.name}: ${start(k)}"${r.ready && k === now ? ' disabled' : ''}>${start(k)}</button></article>`;
  };
  const keys = Object.keys(SETS),
    mine = fresh ? [] : [now, ...keys.filter(k => k !== now && tried(k)).sort((a, b) => didIn(r, b) - didIn(r, a))],
    rest = keys.filter(k => !mine.includes(k));
  $('sets').innerHTML =
    (mine.length ? `<h2>Your question banks</h2>${mine.map(card).join('')}` : '') +
    (rest.length ? `${mine.length ? '<h2>Something new</h2>' : ''}${rest.map(card).join('')}` : '');
};
const bankPick = k => {
  const r = me();
  bankNow(r);
  if (k !== setOf(r)) {
    useSet(r, k);
    beep([523, 784]);
  }
  if (r.ready) {
    save(r);
    bank();
    return scrollTo(0, 0);
  }
  if (!r.cur) startRound(r);
  save(r);
  go('quiz');
};
$('sets').onclick = e => {
  const b = e.target.closest('[data-set]');
  if (b) bankPick(b.dataset.set);
};
$('bankGo').onclick = () => {
  const r = me();
  if (r.ready) return go('shop');
  bankPick(setOf(r));
};
$('homeBank').onclick = () => go('bank');
$('start').onclick = () => {
  const r = me();
  if (r.ready) return go('shop');
  if (bankDue(r)) {
    bankAsk = true;
    return go('bank');
  }
  if (!r.cur) startRound(r);
  go('quiz');
};

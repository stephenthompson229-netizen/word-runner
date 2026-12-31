/* THE MASTER LEVEL OF THE CHALLENGES
   A runner's master trophies are kept with their training: train.camp2 is 1 when it is won, and train.camp2s is the best score. owed2 holds the ones that are paid for. */
import { $, esc, plural, secsWord } from '../../core/tools.js';
import { S, me, save } from '../../core/save.js';
import { fitness, keepOld, masterOpen, profileOf } from '../../core/fitness.js';
import { hiddenYet } from '../../core/opening.js';
import { calm } from '../../drawing/art.js';
import { beep } from '../../sound/sound.js';
import { hushBand } from '../../sound/bands.js';
import { faceBit } from '../../online/photos.js';
import { go } from '../../pages/moving.js';
import { finale, offerKit } from '../../pages/finale.js';
import { nameTap } from '../../pages/person.js';
import { chalPeople } from '../../pages/challenges.js';
import { masterNote } from '../../sessions/master.js';
import { LOCK, TICK, chGain, chNeeds, chState, chTable, gainTimes } from '../needs.js';
import { PLAY, blocksDone, chalOf } from '../play.js';
import { MASTER_NOTES, MASTER_STAR, masterBadge } from './rules.js';
import { MASTER_CH, MASTER_PRIZES, masterPrize } from '../../core/master.js';
import { setBackTo } from '../../pages/stage.js';

export const masterWord = (r, k) => (r.train[k + '2s'] ? MASTER_CH[k].word(r.train[k + '2s']) : '');
const masterFirst = (r, k) => chalOf(k).did(r),
  masterBlocks = k => ELITE.max + MASTER_CH[k].gate,
  masterPaid = (r, k) => !!(r.owed2 && r.owed2[k]);
/* the training that a master level needs, as [what, how it is going, share done] */
const masterTrain = (r, k) => {
  const top = masterBlocks(k),
    n = blocksDone(r, top);
  return [
    `${top} blocks of each kind of training`,
    n >= top * 3 - 1e-6 ? 'Done' : `${Math.floor(n + 1e-6)} of ${top * 3} blocks done`,
    Math.min(1, n / (top * 3) + 1e-9),
  ];
};
export const masterQ = (r, k) => {
  const first = masterFirst(r, k),
    train = masterTrain(r, k);
  return {
    id: k,
    flat: true,
    did: !!r.train[k + '2'],
    open: first && train[2] >= 1,
    paid: masterPaid(r, k),
    cost: MASTER.cost,
    rule: first ? train[0] : 'Finish the challenge first',
    goals: [[`Finish the challenge: ${chalOf(k).name}`, first ? 'Done' : 'Not finished yet', first ? 1 : 0], train],
  };
};
const masterNeed = (r, k) => {
  const q = masterQ(r, k);
  return q.goals
    .filter(x => x[2] < 1)
    .map(x => x[0])
    .join(', and ');
};
/* under each challenge in the shop. It is one line until the challenge has been finished. */
export const masterShelf = (r, k) => {
  const M = MASTER_CH[k],
    a = masterPrize(k),
    q = masterQ(r, k),
    s = chState(r, q),
    badge = masterBadge(k, q.did);
  if (!masterFirst(r, k))
    return `<div class="shelf masterRow">${badge}<p><b>${LOCK} Master level: ${M.title}</b><small>Finish this challenge first. Then there is a harder level, with a second trophy to win.</small></p></div>`;
  const [secs, t1, t2] = gainTimes(r, chGain(r, k + '2'), q.did);
  return `<div class="shelf masterBox"><div class="masterHead">${badge}<div><h3>${MASTER_STAR}Master level</h3><h2>${M.title}</h2></div></div><p><b>To win:</b> ${M.goal.replace(/^./, x => x.toLowerCase())}.</p><h3>What makes it harder</h3><ul>${MASTER_NOTES[
    k
  ]()
    .map(x => `<li>${x}</li>`)
    .join('')}</ul>
  <ul class="wins"><li>${TICK}<span>${a.name}, your second trophy for this challenge</span></li><li>${TICK}<span>The ${a.outfit} outfit</span></li><li>${TICK}<span>${secs} faster over 5k, for good: ${t1} to <b>${t2}</b></span></li></ul>${chNeeds(r, q)}
  <button class="go" data-k="master" data-id="${k}" ${['locked', 'short'].includes(s) ? 'disabled' : ''}>${{ locked: 'Locked', short: `You need ${plural(q.cost - r.pts, 'more point')}`, ready: `Try the master level for ${q.cost} points`, paid: 'Already paid for. Try again', done: 'Play it again for free' }[s]}</button>${q.did && masterWord(r, k) ? `<p class="small">Your best: <b>${masterWord(r, k)}</b></p>` : ''}</div>`;
};
/* all the trophies at the top of the Challenges tab. Each one goes to its challenge. */
export const trophyMap = (r, keys) => {
  const one = keys.filter(k => masterFirst(r, k)).length,
    two = keys.filter(k => r.train[k + '2']).length,
    elite = masterOpen(r.train);
  return `<div class="shelf"><h2>Your trophies</h2><p class="small">Every challenge has two trophies. Finish the challenge to win the first one. ${elite ? 'Then win the master level, which is much harder, for the second.' : `The second is for the master level, which is much harder. It opens when you have finished the challenge and all ${ELITE.max} blocks of each kind of training.`}</p><p><b>${one} of ${keys.length}</b> first trophies, and <b>${two} of ${keys.length}</b> master trophies.</p><div class="tMap">${keys
    .map(k => {
      const c = chalOf(k),
        q = masterQ(r, k),
        s = chState(r, q),
        did = masterFirst(r, k);
      return `<button data-k="jump" data-id="${k}"><span class="tTwo">${c.pic(r)}${masterBadge(k, q.did)}</span><b>${c.name}</b><small class="${s === 'done' ? '' : did && s !== 'locked' ? 'good' : ''}">${!did ? (c.open(r) ? 'Ready for the first trophy' : 'Locked') : s === 'done' ? 'Both trophies won!' : s === 'locked' ? `Master level: needs ${masterBlocks(k)} blocks of each` : 'Master level is open!'}</small></button>`;
    })
    .join('')}</div></div>`;
};
export let asMaster = false;
export const openMaster = k => {
  const r = me();
  if (!r || hiddenYet(k) || !['ready', 'paid', 'done'].includes(chState(r, masterQ(r, k)))) return;
  asMaster = true;
  PLAY[k].start(false);
  asMaster = false;
};
/* the points are taken once, and then every try is free */
const payMaster = (r, k) => {
  const s = chState(r, masterQ(r, k));
  if (s === 'paid' || s === 'done') return true;
  if (s !== 'ready') return false;
  keepOld(r);
  r.pts -= MASTER.cost;
  r.owed2 = { ...r.owed2, [k]: 1 };
  save(r);
  return true;
};
/* the page before the start. The ordinary page has already been drawn, so its picture and its start button are used. */
export const masterBrief = (g, r) => {
  const k = g.kind,
    M = MASTER_CH[k],
    q = masterQ(r, k),
    s = chState(r, q),
    start = $('trGo').onclick;
  $('trH').textContent = M.title;
  g.fun = true;
  $('trCard').innerHTML =
    `${masterNote(k, 'Master level')}<div class="masterHead" style="margin:14px 0">${masterBadge(k, q.did)}<div><h2>To win</h2><p>${M.goal}.</p></div></div><p>You play it in the same way as before. ${q.did ? `You have already won this, so it is free. ${masterWord(r, k) ? `Can you beat your best of <b>${masterWord(r, k)}</b>?` : ''}` : s === 'paid' ? 'You have already paid, so every try is free until you win.' : `It costs ${q.cost} points once, and then every try is free. It is meant to be hard, so expect to need a few goes.`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${s === 'ready' ? `Start for ${q.cost} points` : 'Start'}</button><button id="trBack">Back to the shop</button></div>`;
  $('trBack').onclick = () => go('shop');
  $('trGo').onclick = () => (payMaster(r, k) ? start() : go('shop'));
};
/* the buttons of every session that does not use the first ones, trPad */
export const PADS = [...new Set(['lrPad', 'ltPad', ...Object.values(CHALLENGE).map(C => C.pad)])],
  PAGE_LOOKS = [...new Set(Object.values(CHALLENGE).flatMap(C => C.looks))];
export const masterEnd = (g, still, cm) => {
  hushBand();
  g.live = false;
  g.over = true;
  const r = S.runners[g.id],
    k = g.kind;
  if (!r) return;
  const M = MASTER_CH[k],
    a = masterPrize(k),
    [ok, n, why] = still ? [true, 0, ''] : PLAY[k].says(g.e, cm),
    key = k + '2',
    old = r.train[key + 's'] || 0,
    won1 = ok && !r.train[key],
    p = profileOf(r),
    el = $('trEnd'),
    best = ok && n && (!old || (CHALLENGE[k].master === 'low' ? n < old : n > old));
  if (ok) {
    r.train[key] = 1;
    if (best) r.train[key + 's'] = n;
    if (won1) {
      if (r.owed2) delete r.owed2[k];
      offerKit(r, a);
    }
    save(r);
  }
  ['trCard', 'trStop', 'trPad', ...PADS].forEach(id => ($(id).hidden = true));
  $('ltPad').classList.remove('wait', 'sprint');
  const left = MASTER_PRIZES.filter(q => !hiddenYet(q.master) && !r.train[q.master + '2']).length;
  el.innerHTML = `<div class="olyMedal">${masterBadge(k, ok)}</div><h2>${ok ? (won1 ? 'You won the master level!' : 'You did it again!') : 'Not this time'}</h2>${ok && n ? `<div class="big time">${M.word(n)}</div>` : ''}${won1 ? `<div class="big pb">${a.name}</div>${chTable(p, r)}<p>You are ${secsWord(p.T - fitness(r))} faster in every race from now on. You also won the <b>${a.outfit} outfit</b>. It is under Prizes in the shop.</p><p>${left ? `${plural(left, 'more master trophy').replace('trophys', 'trophies')} to win.` : '<b>You have won every master trophy in the game!</b>'}</p>` : ok ? `<p>${best && old ? `A new best! It was ${M.word(old)}.` : masterWord(r, k) ? `Your best is ${masterWord(r, k)}.` : ''}</p>` : `<p>${why}.</p><p>${r.train[key] ? 'You can play again for free.' : 'You have already paid, so you can try again for free. This one is meant to be hard, and every try teaches you something.'}</p>`}
    <div class="row" style="justify-content:center">${ok ? '<button class="go" id="trParty">See the award night</button>' : ''}<button ${ok ? '' : 'class="go" '}id="trAgain">${ok ? 'Play again' : 'Try again'}</button><button id="trOut">Back to the shop</button></div>`;
  el.style.pointerEvents = 'none';
  setTimeout(() => (el.style.pointerEvents = ''), 1000);
  el.hidden = false;
  $('trShout').textContent = ok
    ? 'What a performance! That is the hardest level there is.'
    : 'So near. Have another go!';
  beep(ok ? [523, 659, 784, 1047, 1319] : [330, 262], 'triangle', 0.14);
  el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  $('trAgain').onclick = () => openMaster(k);
  $('trOut').onclick = () => go('shop');
  if (ok) {
    $('trParty').onclick = () => finale(a);
    if (won1) {
      finale(a);
      setBackTo($('trParty'));
    }
  }
};
/* the trophies on the Progress page */
export const masterCups = r =>
  MASTER_PRIZES.filter(a => r.train[a.master + '2'] || !hiddenYet(a.master))
    .map(a => {
      const k = a.master,
        has = r.train[k + '2'],
        M = MASTER_CH[k];
      return `<div class="cup">${masterBadge(k, has)}<div><b>${a.name}</b><br><small>${has ? `Won in ${a.title}${masterWord(r, k) ? `. Your best is ${masterWord(r, k)}` : ''}` : `${M.goal}, in the master level of ${chalOf(k).name}. It opens after the challenge itself and ${masterBlocks(k)} blocks of each kind of training`}</small></div>${has ? `<button data-a="m:${k}" aria-label="Watch the award night for the ${a.name}">Watch</button>` : ''}</div>`;
    })
    .join('');
/* on the page of a challenge: who has won the master level */
export const masterTable = c => {
  const k = c.id,
    M = MASTER_CH[k],
    low = CHALLENGE[k].master === 'low',
    none = low ? 1e9 : -1,
    l = chalPeople()
      .filter(r => r.train[k + '2'])
      .sort((a, b) => ((a.train[k + '2s'] || none) - (b.train[k + '2s'] || none)) * (low ? 1 : -1));
  return `<div class="masterNote"><h2>${MASTER_STAR}Master level</h2><p><b>${M.title}.</b> ${M.goal}. It opens after the challenge itself and ${masterBlocks(k)} blocks of each kind of training.</p>${l.length ? `<table><tr><th>Place</th><th>Runner</th><th>Score</th></tr>${l.map((r, i) => `<tr class="${r.id === S.active ? 'me' : ''}"><td>${i + 1}</td><td>${faceBit(r)}${r.races.length ? nameTap(r) : esc(r.name)}</td><td class="t">${masterWord(r, k) || 'Won'}</td></tr>`).join('')}</table>` : '<p>Nobody has won it yet.</p>'}</div>`;
};
/* for the challenge of the day: the master levels of the challenges that this runner has finished */
export const promoMaster = r =>
  masterOpen(r.train)
    ? Object.keys(MASTER_CH)
        .filter(k => !hiddenYet(k) && masterFirst(r, k))
        .map(k => {
          const q = masterQ(r, k);
          return {
            c: {
              id: k,
              name: MASTER_CH[k].title,
              score: r => masterWord(r, k) || 'Won',
              need: r => masterNeed(r, k),
            },
            k,
            master: true,
            near: q.goals[1][2] * 0.99,
            T: { cost: q.cost, full: q.cost },
            state: chState(r, q),
          };
        })
    : [];

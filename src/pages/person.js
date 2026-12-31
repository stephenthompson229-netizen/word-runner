/* SOMEBODY'S PAGE
   Opened by tapping a name on the leaderboard. Runners on this device are drawn from here; everybody else's trophies and kit come from the online store. */
import { $, esc, mmss } from '../core/tools.js';
import { S, local, me } from '../core/save.js';
import { best, sessions, shellsOf } from '../core/fitness.js';
import { won } from '../core/awards.js';
import { TROPHIES, newRunner } from '../core/saves.js';
import { KEYS, SETS, TOPIC, setOf } from '../questions/bank.js';
import { cloudOn, rpc, worth } from '../online/saving.js';
import { boardAll, readShared } from '../online/shared.js';
import { faceBit, faceOf, facePic, mark, pics, picsKnown, sharePic } from '../online/photos.js';
import { tidySave } from '../online/backup.js';
import { go, jog, view } from './moving.js';
import { medalsShow } from './home.js';
import { cabinetShow, cupsWon } from './cabinet.js';
import { board, cname, who } from './board.js';
import { chalMine } from './challenges.js';
import { quizGot, readQuiz } from './questions.js';
import { MASTER_CH } from '../core/master.js';

export let personId = null,
  courseId = null,
  chalId = null,
  trail = [];
export const setCourseId = v => (courseId = v);
export const setChalId = v => (chalId = v); /* trail: the pages to go back through */
const setId = (v, id) => {
  if (v === 'person') personId = id;
  if (v === 'courseSec') courseId = id;
  if (v === 'chalSec') chalId = id;
};
const visit = (v, id) => {
  if (['person', 'courseSec', 'chalSec'].includes(view))
    trail.push([view, { person: personId, courseSec: courseId, chalSec: chalId }[view]]);
  else trail = [[view, null]];
  setId(v, id);
  go(v);
};
const goBack = () => {
  const [v, id] = trail.pop() || ['board', null];
  setId(v, id);
  go(v);
};
export const CHEV =
  '<svg viewBox="0 0 8 12" aria-hidden="true"><path d="M1.5 1.5L6 6l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
export const courseTap = id =>
  `<button class="nameTap plain" data-c="${esc(id)}" aria-label="See every result at ${cname(id)}">${cname(id)}</button>`;
export const share100 = (n, of) => (of ? `${Math.round((n / of) * 100)}%` : 'None yet');
export const answersOf = r => Object.values(r.st || {}).reduce((a, s) => [a[0] + s[1], a[1] + s[0]], [0, 0]);
export const nameTap = r =>
  r.real
    ? who(r)
    : `<button class="nameTap" data-p="${esc(r.fid || r.id)}" aria-label="See ${esc(r.name)}’s trophies">${esc(r.name)}${CHEV}</button>`;
for (const k of [
  'best',
  'latest',
  'quizAll',
  'personPbs',
  'courseAll',
  'courseN',
  'pbs',
  'chalList',
  'chalAll',
  'personChal',
])
  $(k).onclick = e => {
    const b = e.target.closest('[data-p],[data-c],[data-h]');
    if (b)
      b.dataset.h
        ? visit('chalSec', b.dataset.h)
        : b.dataset.p
          ? visit('person', b.dataset.p)
          : visit('courseSec', b.dataset.c);
  };
$('personBack').onclick = $('courseBack').onclick = $('chalBack').onclick = goBack;
/* ---------- the big challenges ----------
 */

export const person = async () => {
  const id = personId,
    own = S.runners[id],
    seen = boardAll().find(x => !x.real && (x.fid || x.id) === id);
  if (!own && !seen) return go('board');
  if (own) return personShow(own, own.races.length);
  $('personFace').innerHTML = faceBit(seen).replace('tiny', 'mid1');
  $('personH').textContent = seen.name;
  $('personMsg').textContent = `Fetching ${seen.name}’s trophies…`;
  $('personAll').hidden = true;
  const quizJob = readQuiz();
  let card = null,
    failed = false;
  try {
    card = cloudOn ? await rpc('wr_card', { p_id: id }) : null;
  } catch {
    failed = true;
  }
  await quizJob;
  if (view !== 'person' || personId !== id) return;
  let r = null;
  if (card)
    try {
      const { results, parkruns, seen_at, topics, scores, ...rest } = card,
        got = readShared(id, JSON.stringify([card.name, results]));
      r = tidySave({ ...newRunner(card.name), ...rest, races: got ? got.races : [] });
      r.last = seen_at;
    } catch {
      r = null;
    }
  if (r)
    return personShow(
      r,
      card.parkruns,
      (quizGot.find(x => x[0] === id) || []).slice(2),
      card.scores && typeof card.scores === 'object' ? card.scores : {},
    );
  $('personMsg').textContent = failed
    ? 'The trophies could not be fetched just now. Check your connection and try again.'
    : `${seen.name} has not moved to this website yet, so only race times are shown.`;
  personTimes(seen);
  $('personAll').hidden = false;
  $('personTop').hidden = true;
};
const personTimes = r => {
  $('personPbs').innerHTML = `<table><tr><th>Parkrun</th><th>Best</th></tr>${
    [...COURSES, ...PLACES]
      .map(c => [c, best(r.races, c.id)])
      .filter(x => x[1])
      .map(([c, x]) => `<tr><td>${courseTap(c.id)}</td><td class="t">${mmss(x.t)}</td></tr>`)
      .join('') || '<tr><td colspan="2">No races yet</td></tr>'
  }</table>`;
};
/* how somebody is doing in each topic. A full bar means every question was right first time. Topics with the most answers come first. seen: topic to [right, answered] */
const topicsShow = (r, seen) => {
  const fair = v =>
      Array.isArray(v) && Number.isInteger(v[0]) && Number.isInteger(v[1]) && v[1] > 0 && v[0] >= 0 && v[0] <= v[1],
    sets = Object.keys(SETS)
      .map(k => {
        const list = KEYS[k]
          .filter(t => fair(seen[t]))
          .map(t => [TOPIC[t].name, seen[t][0], seen[t][1]])
          .sort((a, b) => b[2] - a[2]);
        return { k, list, ok: list.reduce((a, x) => a + x[1], 0), n: list.reduce((a, x) => a + x[2], 0) };
      })
      .filter(x => x.n)
      .sort((a, b) => b.n - a.n);
  return sets.length
    ? `<p class="small" style="margin:4px 0 6px">Each bar shows how many were right first time. A full bar means all of them.</p><p style="margin:0 0 12px">Working on now: <b>${SETS[setOf(r)].name}</b></p>${sets.map((x, i) => `<details class="topicSet"${i ? '' : ' open'}><summary><b>${SETS[x.k].name}</b> <span><b>${share100(x.ok, x.n)}</b> of ${x.n}</span></summary>${x.list.map(([name, ok, n]) => `<div class="bar"><div><span>${name}</span><span><b>${share100(ok, n)}</b> (${ok} of ${n})</span></div><span class="meter"><i style="width:${(ok / n) * 100}%"></i></span></div>`).join('')}</details>`).join('')}`
    : '<p style="margin-top:4px">No questions answered yet.</p>';
};
const personShow = (r, parkruns, quiz = answersOf(r), topics = r.st || {}) => {
  $('personTopics').innerHTML = topicsShow(r, topics);
  $('personChal').innerHTML = chalMine(r);
  const b = best(r.races),
    rank =
      boardAll()
        .filter(x => !x.real && x.races.length)
        .map(x => [x.fid || x.id, best(x.races).t])
        .sort((a, c) => a[1] - c[1])
        .findIndex(x => x[0] === personId) + 1,
    blocks = sessions(r),
    cups = cupsWon(r).length,
    medals =
      won(r).length +
      [...TROPHIES, ...Object.keys(MASTER_CH).map(k => k + '2')].filter(k => r.train[k]).length +
      (shellsOf(r) === BEACH.shells.length ? 1 : 0);
  $('personFace').innerHTML = faceBit(r).replace('tiny', 'mid1');
  $('personH').textContent = r.name;
  $('personMsg').textContent =
    `${rank ? `Number ${rank} on the leaderboard. ` : ''}${STAGES.filter(x => blocks >= x[0]).pop()[1]}.`;
  $('personAll').hidden = $('personTop').hidden = false;
  $('personN').innerHTML = [
    [b ? mmss(b.t) : 'None yet', '5k personal best'],
    [medals, medals === 1 ? 'medal or badge' : 'medals and badges'],
    [cups, cups === 1 ? 'trophy' : 'trophies'],
    [Number.isInteger(parkruns) ? parkruns : r.races.length, 'parkruns'],
    [Math.floor(blocks + 1e-6), 'training blocks'],
    [r.streak ? r.streak.best : 0, 'day best streak'],
    [quiz[0] || 0, quiz[0] === 1 ? 'question answered' : 'questions answered'],
    [share100(quiz[1], quiz[0]), 'right first time'],
  ]
    .map(([a, l]) => `<div><span class="big">${a}</span>${l}</div>`)
    .join('');
  $('personCups').innerHTML = cabinetShow(r).replace(/<p>.*?<\/p>/g, '');
  $('personMedals').innerHTML = medalsShow(r, 'Not yet');
  personTimes(r);
  jog($('personCv'), r, b ? r.races[r.races.length - 1].c : 'peninsula');
};
$('courseOpen').onclick = () => visit('courseSec', $('course').value);
export const askPic = () => {
  const r = me(),
    show =
      r &&
      cloudOn &&
      picsKnown &&
      worth(r) &&
      !r.hide &&
      faceOf(r.id) &&
      !pics[r.id] &&
      !(S.picWait || {})[r.id] &&
      (S.picWant || {})[r.id] !== false &&
      !(S.picAsk || {})[r.id];
  if (!show) {
    if (!$('picAskMsg').textContent) $('picAsk').hidden = true;
    return;
  }
  $('picAsk').hidden = false;
  $('picAskRow').hidden = false;
  $('picAskMsg').textContent = '';
  $('picAskFace').innerHTML = facePic(r);
  $('picAskP').textContent =
    `Would you like to show ${r.name}’s photo on everybody’s leaderboard? Anyone who opens the website could see it. If you are under 18, ask a parent first.`;
};
const asked = id => {
  S.picAsk = { ...S.picAsk, [id]: 1 };
  local();
};
$('picYes').onclick = async () => {
  const id = S.active;
  $('picYes').disabled = true;
  $('picAskMsg').textContent = 'Saving…';
  const ok = await sharePic(id, true);
  $('picYes').disabled = false;
  if (ok) {
    asked(id);
    $('picAskRow').hidden = true;
  }
  $('picAskMsg').textContent = ok
    ? 'Done! You can change this at any time on your Profile page.'
    : 'That could not be saved just now. Check your connection and try again.';
  if (ok && view === 'board') board();
};
$('picNo').onclick = () => {
  asked(S.active);
  mark('picWant', S.active, false);
  $('picAsk').hidden = true;
};

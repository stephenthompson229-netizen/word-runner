/* LEADERBOARD */
import { $, day, esc, mmss } from '../core/tools.js';
import { S, me } from '../core/save.js';
import { best } from '../core/fitness.js';
import { beaten, nextRecord, recName } from '../core/awards.js';
import { calm } from '../drawing/art.js';
import { note } from '../online/saving.js';
import { boardAll, readBoardOnline } from '../online/shared.js';
import { faceFor, faceOf, facePic, readPics } from '../online/photos.js';
import { readyShare } from '../online/codes.js';
import { view } from './moving.js';
import { askPic, courseTap, nameTap } from './person.js';
import { chalDraw, readChal } from './challenges.js';
import { readQuiz } from './questions.js';
import { dayDraw, readDays } from './daily.js';

$('course').innerHTML =
  '<option value="">All parkruns</option>' +
  [...COURSES, ...PLACES].map(c => `<option value="${c.id}">${c.name}</option>`).join('');
export const cname = id => ([...COURSES, ...PLACES].find(c => c.id === id) || { name: 'Parkrun' }).name;
export const who = r => esc(r.name) + (r.real ? ' <span class="small">(real parkrun time)</span>' : '');
/* real results show the month and year only */
/* the time of day, such as 4:05pm, on the clock of whoever is looking */
const clockOf = at => {
  const d = new Date(at),
    h = d.getHours();
  return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}`;
};
/* when a race was run, with the time of day under the date. Real athletes only have a month. */
export const when = (r, at) =>
  r.real
    ? new Date(at).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
    : `<span class="when"><span>${day(at).replace(/ (?=\d{4})/, '</span> <span>')}</span><small>${clockOf(at)}</small></span>`;

export const board = () => {
  const f = $('course').value,
    rs = boardAll(),
    top = rs
      .map(r => ({ r, b: best(r.races, f) }))
      .filter(x => x.b)
      .sort((a, b) => a.b.t - b.b.t);
  note();
  dayDraw();
  readDays();
  readBoardOnline();
  readQuiz();
  chalDraw();
  readChal().then(got => {
    if (got && view === 'board') chalDraw();
  });
  readPics().then(() => {
    if (view === 'board') askPic();
  });
  askPic();
  $('courseOpen').hidden = !f;
  if (f) $('courseOpen').textContent = `See every result at ${cname(f)}`;
  $('copyMine').hidden = !me();
  readyShare();
  $('friends').innerHTML = Object.values(S.friends)
    .map(
      f =>
        `${f.backup ? `<button data-k="${esc(f.id)}">Copy ${esc(f.name)}’s backup (${day(f.backup.at)})</button>` : ''}<button data-f="${esc(f.id)}">Remove ${esc(f.name)}${f.real ? '’s real times' : ''}</button>`,
    )
    .join('');
  $('best').innerHTML = top.length
    ? `<table><tr><th>Place</th><th>Runner</th><th>Time</th><th>${f ? 'When' : 'Parkrun'}</th></tr>${top.map((x, i) => `<tr class="${x.r.id === S.active ? 'me' : ''}"><td>${i + 1}</td><td>${faceFor(x.r) ? facePic(faceFor(x.r), 'tiny hop') : ''}${nameTap(x.r)}</td><td class="t">${mmss(x.b.t)}</td><td>${f ? when(x.r, x.b.at) : `${courseTap(x.b.c)}<small class="ranOn">${x.r.real ? when(x.r, x.b.at) : `${day(x.b.at)}, ${clockOf(x.b.at)}`}</small>`}</td></tr>`).join('')}</table>`
    : '<p>No times here yet. Finish a round and run the race to set one.</p>';
  /* everybody on this device who has a photo runs in a lane. The fastest time on the board is nearest the finish. */
  const lanes = top
    .map((x, i) => ({ ...x, place: i + 1 }))
    .map(x => ({ ...x, own: faceFor(x.r) }))
    .filter((x, i, all) => x.own && faceOf(x.own.id) && all.findIndex(y => y.own && y.own.id === x.own.id) === i)
    .slice(0, 5);
  $('faceRace').hidden = !lanes.length;
  $('faceRace').innerHTML = lanes
    .map(
      (x, i) =>
        `<div class="lane${x.own.id === S.active ? ' mine' : ''}" style="--to:${Math.round(34 + 58 * Math.max(0, Math.min(1, (top[0].b.t / x.b.t - 0.6) / 0.4)))}%;--wait:${i * 0.18}s"><span class="who1"><b>${x.place}</b> ${esc(x.r.name)}</span><span class="dash"><i></i><i></i><i></i>${facePic(x.own)}${x.place === 1 ? '<svg class="crown" viewBox="0 0 40 24" aria-hidden="true"><path d="M3 22L1 5l10 7 9-11 9 11 10-7-2 17z" fill="#ffd23d" stroke="#24102f" stroke-width="2"/></svg>' : ''}</span><span class="tm">${mmss(x.b.t)}</span></div>`,
    )
    .join('');
  const mb = me() && best(me().races),
    n = mb ? beaten(mb.t).length : 0,
    nx = nextRecord(mb ? mb.t : Infinity);
  $('recSum').innerHTML = !me()
    ? 'Add a runner to start chasing them.'
    : `${esc(me().name)} has beaten <b>${n} of ${RECORDS.length}</b>.${nx ? ` Next to chase: ${nx.name}’s ${nx.time}, for ${recName(nx)}.` : ' That is every one!'}`;
  for (const k of ['W', 'M'])
    $('rec' + k).innerHTML = `<table><tr><th>Age</th><th>Record</th><th>Held by</th><th>You</th></tr>${RECORDS.filter(
      x => x.sex === k,
    )
      .map(x => {
        const on = mb && mb.t < x.t;
        return `<tr class="${on ? 'me' : ''}"><td>${x.ages}</td><td class="t">${x.time}</td><td><b>${x.name}</b>, ${x.from}<br><small>Aged ${x.age}, ${x.date}, ${x.place}</small></td><td>${on ? '<b>Beaten</b>' : mb ? `${mmss(Math.floor(mb.t - x.t) + 1)} to find` : 'To beat'}</td></tr>`;
      })
      .join('')}</table>`;
  const all = rs
    .flatMap(r => r.races.map((x, i) => ({ r, x, pb: !r.races.slice(0, i).some(y => y.t <= x.t) })))
    .sort((a, b) => b.x.at - a.x.at)
    .slice(0, 15);
  $('latest').innerHTML = all.length
    ? `<table><tr><th>When</th><th>Runner</th><th>Parkrun</th><th>Time</th></tr>${all.map(({ r, x, pb }) => `<tr><td>${when(r, x.at)}</td><td>${faceFor(r) ? facePic(faceFor(r), 'tiny') : ''}${nameTap(r)}</td><td>${courseTap(x.c)}</td><td class="t">${mmss(x.t)}${pb ? '<small class="pbTag">PB</small>' : ''}</td></tr>`).join('')}</table>`
    : '<p>Results will appear here after the first race.</p>';
};
$('course').onchange = () => board();
$('toRecs').onclick = () => {
  $('recs').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  $('recs').focus({ preventScroll: true });
};

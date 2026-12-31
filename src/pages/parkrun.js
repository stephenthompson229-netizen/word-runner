/* ONE PARKRUN. Every result there, from everybody. What this device knows is shown at once, then the online results are added. */
import { $, esc, mmss } from '../core/tools.js';
import { S, me } from '../core/save.js';
import { cloudOn, rpc } from '../online/saving.js';
import { FID, boardAll } from '../online/shared.js';
import { jog, view } from './moving.js';
import { faceBit } from '../online/photos.js';
import { cname, when } from './board.js';
import { courseId, nameTap, setCourseId } from './person.js';

let courseBy = 'fast',
  courseGot = {};
const courseRows = id => {
  const rows = new Map();
  for (const r of boardAll())
    for (const x of r.races) if (x.c === id) rows.set((r.real ? r.id : '') + x.id, { r, t: x.t, at: x.at });
  const people = Object.fromEntries(boardAll().map(r => [r.fid || r.id, r]));
  for (const x of courseGot[id] || [])
    if (!rows.has(x.rid) && !S.gone[x.fid])
      rows.set(x.rid, {
        r: people[x.fid] || { id: 's' + x.fid, fid: x.fid, name: x.name, races: [] },
        t: x.t,
        at: x.at,
      });
  return [...rows.values()];
};
export const courseDraw = () => {
  const id = courseId,
    rows = courseRows(id).sort((a, b) => (courseBy === 'fast' ? a.t - b.t || a.at - b.at : b.at - a.at)),
    top = [...rows].sort((a, b) => a.t - b.t || a.at - b.at),
    nice = top.filter(x => !x.r.real),
    who1 = new Set(rows.map(x => (x.r.real ? x.r.id : x.r.fid || x.r.id)));
  $('courseN').innerHTML = [
    [rows.length, rows.length === 1 ? 'result' : 'results'],
    [who1.size, who1.size === 1 ? 'runner' : 'runners'],
    [nice[0] ? mmss(nice[0].t) : 'None yet', nice[0] ? `course record, by ${esc(nice[0].r.name)}` : 'course record'],
    [nice.length ? mmss(Math.round(nice.reduce((a, x) => a + x.t, 0) / nice.length)) : 'None yet', 'average time'],
  ]
    .map(([a, l]) => `<div><span class="big">${a}</span>${l}</div>`)
    .join('');
  $('courseFast').setAttribute('aria-pressed', courseBy === 'fast');
  $('courseNew').setAttribute('aria-pressed', courseBy === 'new');
  const many = rows.length > 200,
    best1 = new Set();
  const pb = new Set(
    top.filter(x => {
      const k = x.r.real ? x.r.id : x.r.fid || x.r.id;
      return best1.has(k) ? false : best1.add(k);
    }),
  );
  $('courseAll').innerHTML = rows.length
    ? `<table><tr><th>${courseBy === 'fast' ? 'Place' : 'Rank'}</th><th>Runner</th><th>Time</th><th>When</th></tr>${rows
        .slice(0, 200)
        .map(
          x =>
            `<tr class="${me() && x.r.id === S.active ? 'me' : ''}"><td>${top.indexOf(x) + 1}</td><td>${faceBit(x.r)}${nameTap(x.r)}</td><td class="t">${mmss(x.t)}${pb.has(x) ? '<small class="pbTag">Best</small>' : ''}</td><td>${when(x.r, x.at)}</td></tr>`,
        )
        .join(
          '',
        )}</table>${many ? `<p class="small" style="margin-top:8px">Showing the first 200 of ${rows.length} results.</p>` : ''}`
    : '<p>Nobody has raced here yet.</p>';
};
export const coursePage = async () => {
  const id = courseId,
    c = COURSES.find(x => x.id === id);
  $('courseH').textContent = `${cname(id)} parkrun`;
  $('coursePick').value = id;
  $('coursePic').hidden = !c;
  if (c && me()) jog($('courseCv'), me(), id);
  else $('coursePic').hidden = true;
  $('courseMsg').textContent = 'Fetching every result…';
  courseDraw();
  let bad = false;
  try {
    const got = cloudOn ? await rpc('wr_course', { p_course: id }) : [];
    courseGot[id] = got
      .filter(
        x =>
          Array.isArray(x) &&
          FID.test(x[0]) &&
          typeof x[1] === 'string' &&
          x[1].trim() &&
          /^[a-z0-9]{4,20}$/.test(x[2]) &&
          Number.isInteger(x[3]) &&
          x[3] > TIMES.fast &&
          x[3] < TIMES.slow &&
          x[4] > 1.7e12 &&
          x[4] < Date.now() + 1728e5,
      )
      .map(x => ({ fid: x[0], name: x[1].trim().slice(0, 16), rid: x[2], t: x[3], at: x[4] }));
  } catch {
    bad = true;
  }
  if (view !== 'courseSec' || courseId !== id) return;
  $('courseMsg').textContent = bad
    ? 'Some results could not be fetched just now, so this list may be missing a few.'
    : 'Every result from everybody on the leaderboard.';
  courseDraw();
};
$('courseFast').onclick = () => {
  courseBy = 'fast';
  courseDraw();
};
$('courseNew').onclick = () => {
  courseBy = 'new';
  courseDraw();
};
$('coursePick').innerHTML = [...COURSES, ...PLACES].map(c => `<option value="${c.id}">${c.name}</option>`).join('');
$('coursePick').onchange = () => {
  setCourseId($('coursePick').value);
  coursePage();
};

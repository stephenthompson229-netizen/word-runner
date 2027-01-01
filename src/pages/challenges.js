/* A PAGE FOR EACH BIG CHALLENGE: how everybody did, and what this runner has done. */
import { $, esc } from '../core/tools.js';
import { S, me } from '../core/save.js';
import { TROPHIES } from '../core/saves.js';
import { cloudOn, rpc, worth } from '../online/saving.js';
import { FID, boardAll } from '../online/shared.js';
import { faceBit } from '../online/photos.js';
import { view } from './moving.js';
import { CHEV, chalId, nameTap, setChalId } from './person.js';
import { masterTable, masterWord } from '../challenges/master/page.js';
import { CHALLENGES, chalOf } from '../challenges/play.js';
import { MASTER_STAR } from '../challenges/master/rules.js';
import { COMPLETE } from '../challenges/needs.js';
import { MASTER_CH } from '../core/master.js';

let chalGot = [],
  chalAt = 0;
/* only plain numbers from the online store are used */
const chalRow = x => {
  if (
    !Array.isArray(x) ||
    !FID.test(x[0]) ||
    typeof x[1] !== 'string' ||
    !x[1].trim() ||
    !x[2] ||
    typeof x[2] !== 'object'
  )
    return null;
  const d = x[2],
    t = d.train && typeof d.train === 'object' ? d.train : {},
    r = { id: x[0], fid: x[0], name: x[1].trim().slice(0, 16), train: {}, races: [] };
  for (const k of ['vo2', 'lt', 'long']) r.train[k] = Number.isFinite(t[k]) ? Math.max(0, Math.min(99, t[k])) : 0;
  for (const k of TROPHIES) if (t[k] === 1) r.train[k] = 1;
  for (const k of Object.keys(MASTER_CH))
    if (t[k + '2'] === 1) {
      r.train[k + '2'] = 1;
      if (Number.isInteger(t[k + '2s']) && t[k + '2s'] > 0 && t[k + '2s'] <= 1e6) r.train[k + '2s'] = t[k + '2s'];
    }
  for (const k of Object.values(CHALLENGE).flatMap(C => Object.keys(C.scores)))
    if (Number.isInteger(d[k]) && d[k] > 0 && d[k] <= 1e6) r[k] = d[k];
  if (r.train.oly && !(r.olyTop < 4)) delete r.train.oly;
  if (r.train.cross && !(r.crossTop < 4)) delete r.train.cross;
  return r;
};
export const chalPeople = () => {
  const all = new Map(chalGot.filter(r => !S.gone[r.id]).map(r => [r.id, r])),
    races = Object.fromEntries(
      boardAll()
        .filter(r => !r.real)
        .map(r => [r.fid || r.id, r.races]),
    );
  for (const r of Object.values(S.runners)) if (worth(r)) all.set(r.id, r);
  return [...all.values()].map(r => (S.runners[r.id] ? r : { ...r, races: races[r.id] || [] }));
};
/* 0 finished, 1 had a go, 2 can start it, 3 still locked */
const chalState = (c, r) => (c.did(r) ? 0 : c.part(r) ? 1 : c.open(r) ? 2 : 3),
  chalSort = (c, list) =>
    list
      .map(r => ({ r, s: chalState(c, r) }))
      .sort((a, b) => a.s - b.s || (a.s < 2 ? c.rank(a.r) - c.rank(b.r) : 0) || a.r.name.localeCompare(b.r.name));
export const chalDraw = () => {
  const people = chalPeople();
  $('chalList').innerHTML = CHALLENGES.map(c => {
    const list = chalSort(c, people),
      did = list.filter(x => !x.s),
      top = did[0] || list.find(x => x.s === 1),
      open = list.filter(x => x.s === 2).length;
    return `<button class="chalRow" data-h="${c.id}">${c.pic()}<span><b>${c.name}</b>${me() && c.did(me()) ? COMPLETE : ''}<small>${did.length ? `Finished by ${did.length}` : 'Nobody has finished it yet'}${top ? `. Best: ${esc(top.r.name)}${did.length && c.score(top.r) === 'Finished' ? '' : `, ${top.s ? c.part(top.r).replace('Best so far: ', '') : c.score(top.r)}`}` : open && c.id !== 'beach' ? `. ${open} ready to try` : ''}</small></span>${CHEV}</button>`;
  }).join('');
};
/* whether the scores have been fetched at all */
let known = false;
export const chalKnown = () => known;
const fetchChal = async () => {
  if (!cloudOn || Date.now() - chalAt < 8000) return false;
  chalAt = Date.now();
  try {
    const got = await rpc('wr_challenges');
    if (!Array.isArray(got)) return false;
    chalGot = got.map(chalRow).filter(Boolean);
    return (known = true);
  } catch {
    chalAt = 0;
    return null;
  }
};
/* somebody who asks while they are on their way waits for the same ones */
let asking = null;
export const readChal = () => (asking ||= fetchChal().finally(() => (asking = null)));
const chalTable = () => {
  const c = chalOf(chalId),
    list = chalSort(c, chalPeople()),
    did = list.filter(x => !x.s),
    group = (s, title, cell) => {
      const g = list.filter(x => x.s === s);
      return g.length
        ? `<h3 style="margin:18px 0 4px">${title}</h3><table>${s ? '' : '<tr><th>Place</th><th>Runner</th><th>Score</th></tr>'}${g.map((x, i) => `<tr class="${x.r.id === S.active ? 'me' : ''}">${s ? '' : `<td>${i + 1}</td>`}<td>${faceBit(x.r)}${x.r.races.length ? nameTap(x.r) : esc(x.r.name)}</td><td${s < 2 ? ' class="t"' : ''}>${cell(x.r)}</td></tr>`).join('')}</table>`
        : '';
    };
  $('chalN').innerHTML = [
    [did.length, did.length === 1 ? 'runner has finished it' : 'runners have finished it'],
    [list.filter(x => x.s === 1).length, 'had a go, not finished yet'],
    [list.filter(x => x.s === 2).length, 'ready to try it'],
    [list.filter(x => x.s === 3).length, 'still to unlock it'],
  ]
    .filter((x, i) => c.id !== 'beach' || i < 3)
    .map(([a, l]) => `<div><span class="big">${a}</span>${l}</div>`)
    .join('');
  $('chalAll').innerHTML =
    masterTable(c) +
      group(0, 'Finished', r => `${c.score(r)}${c.extra(r) ? `<small class="pbTag">${c.extra(r)}</small>` : ''}`) +
      group(1, 'Had a go', r => c.part(r)) +
      group(2, c.id === 'beach' ? 'Not tried yet' : 'Unlocked and ready to try', () =>
        c.id === 'beach' ? 'Open to everybody' : 'Ready to go',
      ) +
      group(3, 'Still to unlock', r => c.need(r)) || '<p>Nobody is here yet.</p>';
};
export const chalPage = async () => {
  const c = chalOf(chalId);
  $('chalH').textContent = c.name;
  $('chalPic').innerHTML = c.pic();
  $('chalPick').value = c.id;
  $('chalMsg').textContent = c.about;
  chalTable();
  const got = await readChal();
  if (view !== 'chalSec' || chalId !== c.id) return;
  if (got === null) $('chalMsg').textContent = `${c.about} Some scores could not be fetched just now.`;
  chalTable();
};

$('chalPick').onchange = () => {
  setChalId($('chalPick').value);
  chalPage();
};
/* the same challenges on somebody's own page */
export const chalMine = r =>
  CHALLENGES.map(c => {
    const s = chalState(c, r);
    return `<button class="chalRow${s ? ' off' : ''}" data-h="${c.id}">${c.pic(r)}<span><b>${c.name}</b>${s ? '' : COMPLETE}<small>${s === 0 ? `Finished${c.score(r) === 'Finished' ? '' : `: ${c.score(r)}`}${c.extra(r) ? `, ${c.extra(r)}` : ''}` : s === 1 ? (c.id === 'beach' ? `Best so far: ${c.part(r)}` : c.part(r)) : s === 2 ? (c.id === 'beach' ? 'Not tried yet' : 'Unlocked and ready to try') : c.need(r)}</small>${r.train[c.id + '2'] ? `<small class="mDone">${MASTER_STAR}Master level won${masterWord(r, c.id) ? `: ${masterWord(r, c.id)}` : ''}</small>` : ''}</span>${CHEV}</button>`;
  }).join('');

/* KEEPING DEVICES IN STEP: personal links, fetching what another device has saved, and joining two copies of a runner */
import { $, KEY } from '../core/tools.js';
import { S, dirty, local, me, setCloudNote, setSettled, settled } from '../core/save.js';
import { joinSaves } from '../core/saves.js';
import { cloudOn, findKey, flush, isOnline, keyOf, merge, note, pulled, queue, rpc, setPulled } from './saving.js';
import { readBoardOnline } from './shared.js';
import { faceKey, faceOf, isPic, setFace } from './photos.js';
import { keep, listed, progressOf, putAll, readSave, sameRunner, savesIn, tidySave } from './backup.js';
import { go, view } from '../pages/moving.js';
import { setNewcomer } from '../pages/design.js';
import { openDay, readDays } from '../pages/daily.js';

/* the same game open in two tabs: take in what the other one saved, so neither writes over the other */
export const otherTab = e => {
  if (e.key !== KEY || !e.newValue) return;
  try {
    const o = JSON.parse(e.newValue);
    if (!o || o.v !== 1) return;
    for (const id of Object.keys(o.gone || {})) if (!S.gone[id]) merge(id, '{"gone":true}');
    for (const r of [...Object.values(o.runners || {}), ...Object.values(o.friends || {})])
      merge(r.id, JSON.stringify(r), true);
    S.backed = { ...S.backed, ...o.backed };
    S.keys = { ...S.keys, ...o.keys };
    S.vers = { ...S.vers, ...o.vers };
    S.sent = { ...S.sent, ...o.sent };
    if (['home', 'bank', 'board', 'report'].includes(view)) go(S.active || view === 'board' ? view : 'hello');
  } catch {}
};
export const settle = () => {
  if (!settled) {
    setSettled(true);
    note();
    keep();
  }
};
/* brings in what other devices saved. A runner this device has never sent, or has changed since, goes out afterwards. */
let pulling = false,
  pulledAt = 0;
export const pull = async () => {
  if (!cloudOn || pulling) return;
  pulling = true;
  try {
    for (const id of Object.keys(S.runners)) {
      const k = keyOf(id);
      if (!(S.vers || {})[id]) {
        dirty.add(id);
        continue;
      }
      const got = await rpc('wr_load', { p_key: k });
      if (!S.runners[id]) continue;
      if (!got) {
        S.vers = { ...S.vers, [id]: 0 };
        dirty.add(id);
      } else if (got.gone) {
        merge(id, '{"gone":true}');
        delete S.keys[id];
      } else if (got.ver !== S.vers[id]) {
        merge(id, JSON.stringify(tidySave(got.data)));
        S.vers = { ...S.vers, [id]: got.ver };
        if (S.runners[id].rev === got.data.rev && !dirty.has(id)) S.sent = { ...S.sent, [id]: got.data.rev };
      }
      if (S.runners[id] && (S.sent || {})[id] !== S.runners[id].rev) dirty.add(id);
      else isOnline();
    }
    for (const id of Object.keys(S.keys || {})) if (S.gone[id]) dirty.add(id);
    pulledAt = Date.now();
    if (!S.active || !S.runners[S.active]) S.active = Object.keys(S.runners)[0] || null;
    local();
    if (['home', 'bank', 'board', 'report'].includes(view)) go(S.active || view === 'board' ? view : 'hello');
  } catch {
    setCloudNote('Saved on this device. It will be saved online as soon as the connection is back.');
    Object.keys(S.runners).forEach(id => dirty.add(id));
  }
  setPulled(true);
  pulling = false;
  note();
  queue();
  settle();
};
/* opens a runner from a personal code. Gives what went wrong, or nothing. */
/* A copy of a runner is made when an old backup is loaded on a second device. Once the real one is opened here, the two become one: races and learnt
   questions from both are kept, the rest comes from whichever has got further, and the copy is taken off the website. */
const joinCopies = id => {
  for (const c of Object.values(S.runners).filter(x => x.id !== id && x.from === id)) {
    const o = S.runners[id],
      on = c.rounds > o.rounds,
      main = on ? c : o,
      other = on ? o : c,
      r = joinSaves(main, other, Object.keys(other.seen));
    delete r.from;
    if (o.from) r.from = o.from;
    S.runners[id] = { ...r, id, rev: r.rev + 1 };
    dirty.add(id);
    let f = null;
    try {
      f = localStorage.getItem(faceKey(c.id));
    } catch {}
    if (f && isPic(f) && !faceOf(id)) setFace(id, f);
    setFace(c.id, null);
    delete S.runners[c.id];
    S.gone[c.id] = 1;
    dirty.add(c.id);
  }
};
/* every personal link in a message, in order */
export const findKeys = text => {
  const many = [...String(text).matchAll(/[#&?]me=([\w-]+)/g)].map(m => findKey('#me=' + m[1])).filter(Boolean);
  if (many.length) return [...new Set(many)];
  const k = findKey(text);
  return k ? [k] : [];
};
export const openKeys = async keys => {
  const names = [];
  let bad = '';
  for (const k of keys) {
    const b = await openKey(k);
    if (b) bad = b;
    else names.push(me().name);
  }
  if (names.length > 1) $('homeMsg').textContent = `Welcome back! ${listed(names)} are ready to run.`;
  return names.length ? '' : bad;
};
/* which of these runners are on the website already, but not opened on this device with their own code */
const onSite = async list => {
  const ids = list.filter(Boolean);
  if (!cloudOn || !ids.length) return [];
  try {
    const got = await rpc('wr_here', { p_ids: ids.slice(0, 20) });
    return Array.isArray(got) ? got : [];
  } catch {
    return [];
  }
};
let hereCodes = [],
  hereIds = [];
const hereShow = (names, codes, ids) => {
  hereCodes = codes;
  hereIds = ids;
  const many = names.length > 1;
  $('hereP').textContent = codes.length
    ? `${listed(names)} ${many ? 'have' : 'has'} already moved to this website. To carry on here, open the personal ${many ? 'links' : 'link'}, so everything stays in one place.`
    : `This device has its own copy of ${listed(names)}. Open the personal ${many ? 'links' : 'link'} to join ${many ? 'them' : 'it'} up, and nothing will be lost.`;
  $('hereSkip').textContent = codes.length ? 'I have lost the link' : 'Not now';
  $('hereMsg').textContent = '';
  $('hereIn').value = '';
  $('hereCard').hidden = false;
  $('hereCard').scrollIntoView({ block: 'nearest' });
};
/* loads old backups. Any runner already on the website is held back, because loading it again would make a second copy. */
export const loadSaves = async codes => {
  const read = [];
  for (const c of codes) {
    const got = await readSave(c);
    if (got.r) read.push({ c, r: got.r });
  }
  const site = new Set(await onSite(read.filter(x => !sameRunner(x.r)).map(x => x.r.id))),
    held = read.filter(x => !sameRunner(x.r) && site.has(x.r.id)),
    free = read.filter(x => !held.includes(x));
  if (free.length) await putAll(free.map(x => x.c));
  if (held.length)
    hereShow(
      held.map(x => x.r.name),
      held.map(x => x.c),
      [],
    );
  return read.length > 0;
};
export const findCopies = async () => {
  const list = Object.values(S.runners).filter(r => r.from && !(S.copyOk || {})[r.id]);
  if (!list.length) return;
  const site = new Set(await onSite(list.map(r => r.from))),
    mine = list.filter(r => site.has(r.from) && !S.runners[r.from]);
  if (mine.length && $('hereCard').hidden)
    hereShow(
      mine.map(r => r.name),
      [],
      mine.map(r => r.id),
    );
};
const openKey = async k => {
  let got;
  try {
    got = await rpc('wr_load', { p_key: k });
  } catch {
    return 'Could not reach the online save just now. Check your connection and try again.';
  }
  if (!got) return 'No runner has that code. Check each letter and number, and try again.';
  if (got.gone) return 'That runner was reset, so there is nothing left to open.';
  let r;
  try {
    r = tidySave(got.data);
  } catch {
    return 'That runner could not be opened. Please tell whoever runs the game.';
  }
  if (S.gone[r.id]) delete S.gone[r.id];
  S.keys = { ...S.keys, [r.id]: k };
  if (S.runners[r.id]) merge(r.id, JSON.stringify(r));
  else S.runners[r.id] = r;
  S.vers = { ...S.vers, [r.id]: got.ver };
  if (S.runners[r.id].rev === got.data.rev) S.sent = { ...S.sent, [r.id]: got.data.rev };
  else dirty.add(r.id);
  for (const f of Object.values(S.friends)) if (!f.real && f.fid === r.id) delete S.friends[f.id];
  joinCopies(r.id);
  r = S.runners[r.id];
  S.active = r.id;
  S.backed = { ...S.backed, [r.id]: r.rounds };
  setNewcomer(false);
  local();
  isOnline();
  queue();
  go('home');
  $('homeMsg').hidden = false;
  $('homeMsg').textContent = `Welcome back, ${r.name}! ${progressOf(r)}.`;
  return '';
};
export const cloudAway = () => {
  if (document.hidden) flush(true);
  else if (Date.now() - pulledAt > 30000) {
    pull();
    if (view === 'board') readBoardOnline();
  }
};
export const backOnline = () => {
  if (pulled) flush();
};
$('hereForm').onsubmit = async e => {
  e.preventDefault();
  const keys = findKeys($('hereIn').value);
  if (!keys.length) {
    $('hereMsg').textContent = 'That does not look like a personal link. Copy all of it and try again.';
    return;
  }
  $('hereMsg').textContent = 'Opening…';
  const bad = await openKeys(keys);
  $('hereMsg').textContent = bad;
  if (!bad) {
    $('hereCard').hidden = true;
    findCopies();
  }
};
$('hereSkip').onclick = async () => {
  $('hereCard').hidden = true;
  if (hereCodes.length) {
    await putAll(hereCodes);
    queue();
  } else {
    S.copyOk = { ...S.copyOk, ...Object.fromEntries(hereIds.map(id => [id, 1])) };
    local();
  }
};

export const boardAgain = () => {
  if (view === 'board' && !document.hidden) {
    readBoardOnline();
    readDays();
  }
};
/* a personal link, or a runner sent over from the old version of the game. The address is tidied at once so a code is not left showing. */
export const arrive = async () => {
  const h = location.hash;
  if (h === '#today') {
    history.replaceState(null, '', location.pathname);
    return openDay();
  }
  if (!/^#(me|save)=/.test(h)) return;
  history.replaceState(null, '', location.pathname);
  if (h.startsWith('#me=')) {
    const keys = findKeys(h),
      bad = keys.length ? await openKeys(keys) : 'That link is not complete. Copy all of it and try again.';
    if (bad) {
      $('homeMsg').hidden = false;
      $('homeMsg').textContent = bad;
      $('nameMsg').textContent = bad;
    }
    return;
  }
  let codes = [];
  try {
    codes = savesIn(decodeURIComponent(h.slice(6)));
  } catch {}
  if (codes.length) {
    await loadSaves(codes);
    queue();
  }
};

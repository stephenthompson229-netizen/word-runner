/* ONLINE SAVING
   Each runner has a personal code, made on their own device. It opens that runner anywhere, so nobody needs an account.
   S.keys: the codes. S.vers: the online version this device last saw. S.sent: the rev it last sent. */
import { $ } from '../core/tools.js';
import {
  S,
  busy,
  cloudNote,
  dirty,
  local,
  me,
  noSave,
  online,
  setBusy,
  setCloudNote,
  setOnline,
  setTimer,
  timer,
} from '../core/save.js';
import { answered, joinSaves, newRunner, sameLap, winList } from '../core/saves.js';
import { resultsOf } from './shared.js';
import { faceOf, picWaiting, setFace } from './photos.js';
import { keep, tidySave } from './backup.js';
import { go, view } from '../pages/moving.js';

const LETTERS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

const makeKey = () => {
  let k = '';
  while (k.length < 12)
    for (const b of crypto.getRandomValues(new Uint8Array(24))) if (b < 248 && k.length < 12) k += LETTERS[b % 31];
  return k;
};
export const keyOf = id => {
  S.keys = S.keys || {};
  return S.keys[id] || (S.keys[id] = makeKey());
};
export const showKey = k => k.match(/.{4}/g).join('-');
/* finds a personal code in a link, a message or something typed by hand */
export const findKey = text => {
  const t = String(text).trim(),
    m =
      t.match(/[#&?]me=([\w-]+)/) ||
      t.match(
        /(?:^|\s)([2-9A-HJKMNP-Za-hjkmnp-z]{4}[- ][2-9A-HJKMNP-Za-hjkmnp-z]{4}[- ][2-9A-HJKMNP-Za-hjkmnp-z]{4})(?:$|\s)/,
      ),
    k = (m ? m[1] : t).replace(/[\s-]/g, '').toUpperCase();
  return /^[2-9A-HJKMNP-Z]{12}$/.test(k) ? k : null;
};
export const cloudOn = !!(CLOUD.url && CLOUD.key);
export const rpc = async (name, args = {}, leaving = false) => {
  const stop = new AbortController(),
    t = setTimeout(() => stop.abort(), 15000),
    body = JSON.stringify(args);
  try {
    const a = await fetch(`${CLOUD.url}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: { apikey: CLOUD.key, 'content-type': 'application/json' },
      body,
      signal: stop.signal,
      keepalive: leaving && body.length < 6e4,
    });
    if (!a.ok) throw new Error('cloud ' + a.status);
    return await a.json();
  } finally {
    clearTimeout(t);
  }
};
export const worth = r => r.rounds || r.races.length || Object.keys(r.seen).length;
export const queue = () => {
  if (cloudOn && pulled && !timer && dirty.size) setTimer(setTimeout(flush, 1500));
};
export let pulled = false;
export const setPulled = v => (pulled = v);
/* gives a runner a new id when its old one belongs to another code: it was loaded from an old backup message */
const renew = r => {
  const old = r.id,
    id = newRunner('x').id;
  delete S.runners[old];
  r.from = old;
  r.id = id;
  S.runners[id] = r;
  if (S.active === old) S.active = id;
  const f = faceOf(old);
  if (f) {
    setFace(id, f);
    setFace(old, null);
  }
  if (S.keys) delete S.keys[old];
  if (S.vers) delete S.vers[old];
  dirty.delete(old);
  dirty.add(id);
  keyOf(id);
  local();
};
export const flush = async leaving => {
  clearTimeout(timer);
  setTimer(0);
  if (busy || !cloudOn || !pulled) return;
  setBusy(true);
  let again = 0;
  try {
    while (dirty.size && again++ < 40) {
      const id = [...dirty][0],
        r = S.runners[id],
        rev = r && r.rev;
      if (!r) {
        if (S.gone[id] && S.keys && S.keys[id]) {
          await rpc('wr_remove', { p_id: id, p_key: S.keys[id] });
          delete S.keys[id];
          local();
        }
        dirty.delete(id);
        continue;
      }
      if (!worth(r)) {
        dirty.delete(id);
        continue;
      }
      const got = await rpc(
        'wr_save',
        {
          p_id: id,
          p_key: keyOf(id),
          p_ver: (S.vers || {})[id] || 0,
          p_name: r.name,
          p_results: resultsOf(r),
          p_data: r,
          p_hidden: !!r.hide,
        },
        leaving === true,
      );
      if (got.taken) {
        if (S.runners[id]) renew(S.runners[id]);
        continue;
      }
      if (got.gone) {
        merge(id, '{"gone":true}');
        delete S.keys[id];
        dirty.delete(id);
        local();
        if (me()) continue;
        go('home');
        continue;
      }
      if (got.conflict) {
        S.vers = { ...S.vers, [id]: got.ver };
        merge(id, JSON.stringify(tidySave(got.data)));
        if (S.runners[id]) S.runners[id].rev++;
        dirty.add(id);
        local();
        continue;
      }
      if (!got.ok) throw new Error(got.error || 'busy');
      S.vers = { ...S.vers, [id]: got.ver };
      S.sent = { ...S.sent, [id]: rev };
      if (!S.runners[id] || S.runners[id].rev === rev) dirty.delete(id);
      local();
      isOnline();
    }
  } catch {
    setCloudNote('Saved on this device. It will be saved online as soon as the connection is back.');
    clearTimeout(timer);
    setTimer(setTimeout(flush, 20000));
  }
  setBusy(false);
  note();
  if (!timer) queue();
  picWaiting();
};
export const isOnline = () => {
  setCloudNote('Saved online.');
  if (!online) {
    setOnline(true);
    keep();
  }
};
export const note = () => {
  $('cloud').textContent = $('saveNote').textContent =
    noSave && !online
      ? 'This browser is not keeping your progress. Send yourself a backup from the Settings page before you close the game.'
      : cloudNote;
};
/* tab: it comes from the same game open in another tab, which has seen everything that was saved here */
export const merge = (id, json, tab = false) => {
  if (REAL.some(p => (p.off && p.id === id) || p.was === id)) return; // taken off every board, or an old copy
  let n;
  try {
    n = JSON.parse(json);
  } catch {
    return;
  }
  if (S.gone[id]) {
    if (!n.gone) dirty.add(id);
    return;
  }
  if (n.gone) {
    S.gone[id] = 1;
    setFace(id, null);
    delete S.runners[id];
    delete S.friends[id];
    if (S.active === id) S.active = Object.keys(S.runners)[0] || null;
    return;
  }
  if (n.v !== 1) return;
  if (n.friend) {
    const o = S.friends[id];
    if (!o || n.rev > o.rev) S.friends[id] = n;
    else if (o.rev > n.rev) dirty.add(id);
    return;
  }
  const o = S.runners[id];
  if (!o) {
    S.runners[id] = n;
    return;
  }
  const ids = q =>
    q.races
      .map(x => x.id)
      .sort()
      .join() + answered(q).length;
  if (n.rev === o.rev && ids(n) === ids(o) && winList(n) === winList(o)) return;
  /* in the middle of something, this device keeps its own copy if that has anything in it that was not sent yet. If it was all sent, the other copy came after it, and has everything in it and more. */
  const playing = id === S.active && ['quiz', 'race', 'sum', 'track'].includes(view),
    sent = tab || (S.sent || {})[id] === o.rev,
    keep = o.rev >= n.rev || (playing && !sent) ? o : n;
  /* questions learnt or missed on either device count on both */
  const other = keep === o ? n : o,
    r = (S.runners[id] = joinSaves(keep, other, sameLap(o, n) ? answered(other) : []));
  /* the question on the screen stays there */
  if (playing && view === 'quiz') for (const k of ['cur', 'set', 'side', 'lvl']) r[k] = o[k];
  /* write back only when the online copy is missing something, so two open devices settle down */
  if (
    r.races.length !== n.races.length ||
    answered(r).length > answered(n).length ||
    r.name !== n.name ||
    winList(r) !== winList(n)
  ) {
    r.rev++;
    dirty.add(id);
  } else if (o.rev > n.rev) dirty.add(id);
};

/* THE RUNNER'S PHOTO
   A small round photo, kept in this browser. It has its own place in storage, outside S, so it is never part of a save code or a results code.
   It only goes online if the player turns on Show my photo to everyone. Then a smaller copy is shared, and pics holds everybody's.
   The photo is drawn again at a small size before it is kept, which also drops the place and date that a phone hides inside its pictures. */
import { $, KEY } from '../core/tools.js';
import { S, dirty, local, me, online } from '../core/save.js';
import { cloudOn, flush, rpc, worth } from './saving.js';
import { FID } from './shared.js';
import { view } from '../pages/moving.js';
import { faceCard, photoAsk } from '../pages/photo.js';
import { board } from '../pages/board.js';
import { courseDraw } from '../pages/parkrun.js';

export const isPic = v => typeof v === 'string' && v.length < 4e5 && /^data:image\/jpeg;base64,[\w+/=]+$/.test(v);
export let pics = {},
  picsAt = 0,
  picsKnown = false;
try {
  for (const [id, p] of Object.entries(JSON.parse(localStorage.getItem(KEY + '-pics')) || {}))
    if (p && isPic(p.pic)) pics[id] = p;
} catch {}
const keepPics = () => {
  try {
    localStorage.setItem(KEY + '-pics', JSON.stringify(pics));
  } catch {}
};
export const FACE = 320,
  faceKey = id => `${KEY}-face-${id}`,
  faces = {};
export const faceOf = id => {
  if (faces[id] === undefined) {
    let v = null;
    try {
      v = localStorage.getItem(faceKey(id));
    } catch {}
    faces[id] = v && isPic(v) ? v : null;
  }
  return faces[id] || (pics[id] && pics[id].pic) || null;
};
export const picSend = async (id, url) => {
  if (!cloudOn || !(S.keys || {})[id]) return false;
  if (dirty.size) await flush();
  try {
    if ((await rpc('wr_photo_set', { p_id: id, p_key: S.keys[id], p_pic: url })) !== true) return false;
  } catch {
    return false;
  }
  if (url) pics[id] = { at: 0, pic: url };
  else delete pics[id];
  keepPics();
  return true;
};
const smaller = url =>
  new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => {
      const c = document.createElement('canvas');
      c.width = c.height = 160;
      c.getContext('2d').drawImage(i, 0, 0, 160, 160);
      ok(c.toDataURL('image/jpeg', 0.82));
    };
    i.onerror = no;
    i.src = url;
  });
export const sharePic = async (id, on) => {
  try {
    return await picSend(id, on ? await smaller(faceOf(id)) : null);
  } catch {
    return false;
  }
};
/* fetches photos that are new or have changed. Any that are no longer shared are dropped. */
export const readPics = async () => {
  if (!cloudOn || Date.now() - picsAt < 20000) return;
  picsAt = Date.now();
  try {
    const list = (await rpc('wr_photo_list')).filter(x => Array.isArray(x) && FID.test(x[0]) && Number.isFinite(x[1])),
      now = new Map(list);
    let changed = false;
    for (const id of Object.keys(pics))
      if (!now.has(id)) {
        delete pics[id];
        changed = true;
      }
    const want = list.filter(([id, at]) => !pics[id] || pics[id].at !== at).map(x => x[0]);
    for (let i = 0; i < want.length; i += 40)
      for (const [id, pic] of await rpc('wr_photos', { p_ids: want.slice(i, i + 40) }))
        if (now.has(id) && isPic(pic)) {
          pics[id] = { at: now.get(id), pic };
          changed = true;
        }
    picsKnown = true;
    if (changed) keepPics();
    if (changed && view === 'board') board();
    if (changed && view === 'home' && me()) $('hiFace').innerHTML = facePic(me());
    if (view === 'home') photoAsk();
    if (view === 'courseSec' && changed) courseDraw();
    if (view === 'profile') faceCard();
  } catch {
    picsAt = 0;
  }
};
/* true if the photo will still be there next time */
export const setFace = (id, url) => {
  faces[id] = url;
  try {
    url ? localStorage.setItem(faceKey(id), url) : localStorage.removeItem(faceKey(id));
    return true;
  } catch {
    return false;
  }
};
export const faceBit = r => {
  const f = faceFor(r);
  return f ? facePic(f, 'tiny') : '';
};
/* whose photo goes with a line on the leaderboard: the runner, or for somebody's real parkrun times, the runner here with the same name */
export const faceFor = r =>
  S.runners[r.id] ||
  (!r.real && pics[r.fid || r.id] && { id: r.fid || r.id, name: r.name }) ||
  (r.real &&
    Object.values(S.runners).find(x => x.name.trim().toLowerCase() === r.name.trim().toLowerCase() && faceOf(x.id))) ||
  null;
export const facePic = (r, cls = '') => (faceOf(r.id) ? `<img class="face ${cls}" src="${faceOf(r.id)}" alt="">` : '');
export let crop = null;
export const setCrop = v => (crop = v);
/* A runner's first photo is shown to everyone unless they turn the switch off before choosing it. S.picWant holds that choice.
   S.picWait lists photos that are to be shown as soon as the runner has been saved online. Photos added before this keep the choice already made. */
export const mark = (list, id, v) => {
  S[list] = { ...S[list] };
  if (v === undefined) delete S[list][id];
  else S[list][id] = v;
  local();
};
export const willShare = id =>
  cloudOn && (faceOf(id) ? !!(pics[id] || (S.picWait || {})[id]) : (S.picWant || {})[id] !== false);
let picGoing = false;
export const picWaiting = async () => {
  if (picGoing) return;
  picGoing = true;
  for (const id of Object.keys(S.picWait || {})) {
    const r = S.runners[id];
    if (!r || !faceOf(id)) mark('picWait', id);
    else if (online && worth(r) && (await sharePic(id, true))) {
      mark('picWait', id);
      if (view === 'profile' && S.active === id) {
        faceCard();
        $('faceMsg').textContent = 'Everybody who plays can now see your photo.';
      }
    }
  }
  picGoing = false;
};

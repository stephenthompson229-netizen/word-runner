/* SETTINGS
   S.show holds the switches for this device: practice and previews. Both start off. */
import { $ } from '../core/tools.js';
import { S, dirty, local, me, save } from '../core/save.js';
import { TROPHIES, newRunner } from '../core/saves.js';
import { muteLabel } from '../sound/countdown.js';
import { note, queue } from '../online/saving.js';
import { faceOf, setFace } from '../online/photos.js';
import { showSave } from '../online/backup.js';
import { go } from './moving.js';
import { openTrack } from '../sessions/session.js';
import { PLAY } from '../challenges/play.js';

const SESSIONS = {
  vo2: ['the VO2 max session', () => openTrack(true)],
  long: ['the long run', () => openTrack(true, 'long')],
  lt: ['the threshold run', () => openTrack(true, 'lt')],
};
$('proAll').innerHTML = inOrder('practice')
  .map(k => `<button class="go" data-k="${k}">Practise ${(CHALLENGE[k] || {}).practise || SESSIONS[k][0]}</button>`)
  .join('');
$('proAll').onclick = e => {
  const { k } = (e.target.closest('button') || { dataset: {} }).dataset;
  if (k) CHALLENGE[k] ? PLAY[k].start(true) : SESSIONS[k][1]();
};

export const settings = () => {
  const r = me(),
    on = S.show || {};
  note();
  showSave(r);
  muteLabel();
  $('setPractice').checked = !!on.practice;
  $('setPreviews').checked = !!on.previews;
  $('setPracBox').hidden = !on.practice;
  $('setPrevBox').hidden = !on.previews;
  $('previews').innerHTML = [
    ['ten', 'Perfect round'],
    ...AWARDS.map((a, i) => [i, `Sub ${shortTime(a.n)} award`]),
    ...TROPHIES.map(k => [k, CHALLENGE[k].preview]),
  ]
    .map(([k, n]) => `<button data-a="${k}">${n}</button>`)
    .join('');
  $('setShow').checked = !r.hide;
  $('setShowN').textContent = `Show ${r.name} on the leaderboard`;
  $('resetOne').textContent = `Reset ${r.name}`;
  $('sure').hidden = true;
};
[
  ['setPractice', 'practice', 'setPracBox'],
  ['setPreviews', 'previews', 'setPrevBox'],
].forEach(([id, k, box]) => {
  $(id).onchange = () => {
    S.show = { ...S.show, [k]: $(id).checked };
    $(box).hidden = !$(id).checked;
    local();
  };
});
$('setShow').onchange = () => {
  const r = me();
  r.hide = !$('setShow').checked;
  save(r);
};
let wipe = [],
  keepName = null;
const ask = (ids, text, name = null) => {
  wipe = ids;
  keepName = name;
  $('sureP').textContent = text;
  $('sure').hidden = false;
  $('no').focus();
};
$('resetOne').onclick = () => ask([S.active], `Clear everything for ${me().name}? This cannot be undone.`, me().name);
$('resetAll').onclick = () =>
  ask(
    [
      ...Object.keys(S.runners),
      ...Object.values(S.friends)
        .filter(f => !f.real)
        .map(f => f.id),
    ],
    'Clear every runner and every friend’s results? Real parkrun results stay. This cannot be undone.',
  );
$('no').onclick = () => {
  $('sure').hidden = true;
};
/* a reset runner starts again with a new id, so old copies on other devices cannot bring the results back */
$('yes').onclick = () => {
  const one = keepName,
    was = one && S.runners[wipe[0]],
    body = was && was.body;
  const photo = one && faceOf(wipe[0]);
  wipe.forEach(id => {
    setFace(id, null);
    delete S.runners[id];
    delete S.friends[id];
    S.gone[id] = 1;
    dirty.add(id);
  });
  S.active = null;
  if (one) {
    const r = newRunner(one);
    if (body) r.body = body;
    if (was.set) r.set = was.set;
    S.runners[r.id] = r;
    S.active = r.id;
    if (photo) {
      setFace(r.id, photo);
      r.photoPts = 1;
    }
    save(r);
  } else S.active = Object.keys(S.runners)[0] || null;
  local();
  queue();
  go('home');
};

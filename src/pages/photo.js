/* ADDING A PHOTO: choosing it, moving it into the circle, and who may see it */
import { $, esc } from '../core/tools.js';
import { S, me, save } from '../core/save.js';
import { today } from '../core/saves.js';
import { beep } from '../sound/sound.js';
import { cloudOn, worth } from '../online/saving.js';
import {
  FACE,
  crop,
  faceOf,
  mark,
  picSend,
  pics,
  picsKnown,
  readPics,
  setCrop,
  setFace,
  sharePic,
  willShare,
} from '../online/photos.js';
import { RULES, askShut, setAskShut } from '../online/rules.js';
import { go, view } from './moving.js';

export const faceCard = () => {
  const r = me(),
    has = faceOf(r.id),
    show = willShare(r.id);
  $('facePic').innerHTML = has
    ? `<img class="face big1" src="${has}" alt="Photo of ${esc(r.name)}">`
    : '<svg class="face big1" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="30" fill="#f3e9ee"/><circle cx="30" cy="24" r="10" fill="#a48fae"/><path d="M11 53c2-13 9-18 19-18s17 5 19 18a30 30 0 0 1-38 0z" fill="#a48fae"/></svg>';
  $('faceAdd').textContent = has ? 'Change photo' : 'Add a photo';
  $('faceSay').textContent = has
    ? 'This is you on the profile, home and leaderboard pages, and in your award celebrations.'
    : `${r.photoPts ? 'Add a photo of your face, if you like.' : `Add a photo of your face and win ${RULES.ask.photoPts} points.`} If you are under 18, ask a parent first.`;
  $('faceOff').hidden = !has;
  $('faceShareRow').hidden = $('faceNote').hidden = !cloudOn;
  $('faceShare').checked = show;
  $('faceShare').disabled = picBusy || (!!has && !picsKnown);
  $('faceNote').textContent = show
    ? 'Turn this off to keep your photo on this device only.'
    : 'Your photo stays on this device only. Turn this on to show it to everyone.';
  $('faceUse').textContent = show ? 'Use it and show everyone' : 'Use this photo';
  if (!picsKnown) readPics();
  if (crop && crop.id !== r.id) cropDone();
  $('faceShow').hidden = !!crop;
  $('faceEdit').hidden = !crop;
};
/* A nudge at the top of the Run page for a runner with no photo. It shows every second time the game is opened in a day: the 2nd, 4th, 6th and so on.
   Coming back after ten minutes away counts as opening it again. S.opens: [day, how many times]. The points are won once, whether or not the photo is shown to everyone. */

export const photoAsk = () => {
  const r = me(),
    el = $('photoAsk');
  if (!r) return;
  const sure = !cloudOn || picsKnown || !(S.vers || {})[r.id]; /* they may have a photo online that is not here yet */
  el.hidden =
    !RULES.ask.photo ||
    !(S.opens && S.opens[0] === today() && S.opens[1] % RULES.ask.photoEach === 0) ||
    askShut === r.id ||
    !sure ||
    !!faceOf(r.id);
  if (el.hidden) return;
  $('photoAskH').textContent = r.photoPts ? 'Add your photo' : `Add your photo and win ${RULES.ask.photoPts} points!`;
  $('photoAskSay').textContent =
    `${r.name}, see your own face on the leaderboard, on your profile and in your award celebrations. It makes racing your family and friends much more fun!`;
};
$('photoAskGo').onclick = () => {
  go('profile');
  $('faceCard').scrollIntoView({ block: 'center' });
  $('faceAdd').click();
};
$('photoAskNo').onclick = () => {
  setAskShut(S.active);
  $('photoAsk').hidden = true;
  $('start').focus({ preventScroll: true });
};

export const cropDone = () => {
  if (crop) URL.revokeObjectURL(crop.url);
  setCrop(null);
  $('faceFile').value = '';
};
/* x and y are the middle of the circle, in the photo's own pixels. The circle always stays inside the photo. */
const cropDraw = () => {
  if (!crop) return;
  const { img, w, h } = crop,
    side = Math.min(w, h) / crop.zoom,
    half = side / 2;
  crop.x = Math.max(half, Math.min(w - half, crop.x));
  crop.y = Math.max(half, Math.min(h - half, crop.y));
  const c = $('faceCv').getContext('2d');
  c.fillStyle = '#fff';
  c.fillRect(0, 0, FACE, FACE);
  c.imageSmoothingQuality = 'high';
  c.drawImage(img, crop.x - half, crop.y - half, side, side, 0, 0, FACE, FACE);
};
const cropMove = (dx, dy) => {
  const k = Math.min(crop.w, crop.h) / crop.zoom;
  crop.x -= dx * k;
  crop.y -= dy * k;
  cropDraw();
};
$('faceAdd').onclick = () => {
  $('faceMsg').textContent = '';
  $('faceFile').click();
};
$('faceFile').onchange = () => {
  const f = $('faceFile').files[0],
    id = me() && me().id;
  if (!f || !id) return;
  const url = URL.createObjectURL(f),
    img = new Image(),
    bad = () => {
      URL.revokeObjectURL(url);
      $('faceFile').value = '';
      $('faceMsg').textContent =
        'That file could not be opened as a photo. Try another one, or take a screenshot of it and use that.';
    };
  img.onerror = bad;
  img.onload = () => {
    if (!img.naturalWidth) return bad();
    if (!me() || me().id !== id) return URL.revokeObjectURL(url);
    cropDone();
    setCrop({
      id,
      url,
      img,
      w: img.naturalWidth,
      h: img.naturalHeight,
      zoom: 1,
      x: img.naturalWidth / 2,
      y: img.naturalHeight * (img.naturalHeight > img.naturalWidth ? 0.42 : 0.5),
    });
    $('faceZoom').value = 1;
    faceCard();
    cropDraw();
    $('faceCv').focus({ preventScroll: true });
    $('faceCard').scrollIntoView({ block: 'nearest' });
  };
  img.src = url;
};
$('faceZoom').oninput = () => {
  if (crop) {
    crop.zoom = +$('faceZoom').value;
    cropDraw();
  }
};
{
  const cv = $('faceCv'),
    at = new Map();
  let gap = 0;
  const spread = () => {
    const [a, b] = [...at.values()];
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  };
  cv.onpointerdown = e => {
    if (!crop) return;
    cv.setPointerCapture(e.pointerId);
    at.set(e.pointerId, [e.clientX, e.clientY]);
    if (at.size === 2) gap = spread();
  };
  /* one finger moves the photo and two fingers zoom it */
  cv.onpointermove = e => {
    const was = at.get(e.pointerId);
    if (!was || !crop) return;
    at.set(e.pointerId, [e.clientX, e.clientY]);
    const wide = cv.clientWidth;
    if (at.size === 1) cropMove((e.clientX - was[0]) / wide, (e.clientY - was[1]) / wide);
    else if (at.size === 2 && gap) {
      const now = spread();
      crop.zoom = Math.max(1, Math.min(5, (crop.zoom * now) / gap));
      gap = now;
      $('faceZoom').value = crop.zoom;
      cropDraw();
    }
  };
  cv.onpointerup = cv.onpointercancel = e => {
    at.delete(e.pointerId);
    gap = 0;
  };
  cv.onkeydown = e => {
    const d = { ArrowLeft: [0.04, 0], ArrowRight: [-0.04, 0], ArrowUp: [0, 0.04], ArrowDown: [0, -0.04] }[e.key];
    if (d && crop) {
      e.preventDefault();
      cropMove(...d);
    }
  };
}
$('faceUse').onclick = () => {
  if (!crop) return;
  const id = crop.id,
    all = willShare(id);
  cropDraw();
  const first = !faceOf(id) && !me().photoPts,
    kept = setFace(crop.id, $('faceCv').toDataURL('image/jpeg', 0.86));
  cropDone();
  if (first) {
    const r = S.runners[id];
    r.photoPts = 1;
    r.pts += RULES.ask.photoPts;
    r.earned += RULES.ask.photoPts;
    save(r);
  }
  faceCard();
  $('faceWon').textContent = first
    ? `You won ${RULES.ask.photoPts} points for adding your photo! You now have ${me().pts} to spend.`
    : '';
  $('faceMsg').textContent = kept
    ? all
      ? 'Looking good! Showing it to everyone…'
      : 'Looking good! Your photo is saved on this device only.'
    : 'Your photo is showing, but this browser would not save it, so it will be gone next time.';
  beep([784, 988]);
  $('faceAdd').focus({ preventScroll: true });
  if (all) setShare(id, true);
};
$('faceStop').onclick = () => {
  cropDone();
  faceCard();
  $('faceAdd').focus({ preventScroll: true });
};
let picBusy = false;
const setShare = async (id, on) => {
  if (picBusy) return;
  mark('picWant', id, on);
  mark('picWait', id, on ? 1 : undefined);
  const r = S.runners[id];
  if (!on && !pics[id]) {
    faceCard();
    $('faceMsg').textContent = 'Your photo stays on this device only.';
    return true;
  }
  if (on && !worth(r)) {
    faceCard();
    $('faceMsg').textContent = 'Looking good! Everyone will see your photo once you have answered your first question.';
    return true;
  }
  picBusy = true;
  faceCard();
  $('faceMsg').textContent = on ? 'Showing it to everyone…' : 'Saving…';
  const ok = await sharePic(id, on);
  if (ok) mark('picWait', id);
  picBusy = false;
  if (view === 'profile') faceCard();
  $('faceMsg').textContent = ok
    ? on
      ? r.hide
        ? 'Saved. You are hidden from the leaderboard, so nobody will see it until you turn that back on in Settings.'
        : 'Everybody who plays can now see your photo.'
      : 'Your photo is private again. It stays on this device only.'
    : on
      ? 'No connection just now. Everyone will see your photo as soon as it is back.'
      : 'That could not be saved just now. Check your connection and try again.';
  return ok;
};
$('faceShare').onchange = () => {
  const id = me().id,
    on = $('faceShare').checked;
  if (faceOf(id)) return setShare(id, on);
  mark('picWant', id, on);
  faceCard();
  $('faceMsg').textContent = '';
};
$('faceOff').onclick = async () => {
  const id = me().id,
    was = !!pics[id];
  if (was && !(await picSend(id, null))) {
    $('faceMsg').textContent =
      'Your photo could not be taken off the website just now. Check your connection and try again.';
    return;
  }
  mark('picWait', id);
  setFace(id, null);
  faceCard();
  $('faceMsg').textContent = was
    ? 'Photo removed from this device and from the website.'
    : 'Photo removed from this device.';
  $('faceAdd').focus({ preventScroll: true });
};

/* THE STAGE
   What every award night, party and celebration has in common: the page that it is on, the photo, the clock and the music. */
import { $, esc } from '../core/tools.js';
import { me } from '../core/save.js';
import { look } from '../core/looks.js';
import { calm } from '../drawing/art.js';
import { stopMusic } from '../sound/sound.js';
import { hushBand, keepPlaying, songBar, songLen } from '../sound/bands.js';
import { tapeStart } from '../sound/voices.js';
import { PARKSONGS } from '../sound/tunes.js';
import { faceOf } from '../online/photos.js';

let showing = 0;
/* where the keyboard goes when it is closed */
export let backTo = null;
export const setBackTo = v => (backTo = v);
export const stopShow = () => cancelAnimationFrame(showing);

/* the photo, in a gold frame with stars going round it. Nothing shows for a runner with no photo. */
const showFinFace = r => {
  const u = faceOf(r.id),
    el = $('finFace');
  el.hidden = true;
  el.classList.remove('off');
  el.innerHTML = u
    ? `<i class="rays"></i><i class="ring"></i><img src="${u}" alt="Photo of ${esc(r.name)}">${[0, 1, 2, 3, 4, 5].map(i => `<b style="--a:${i * 60}deg"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L10 15.2l-5.6 3.1 1.2-6.3L1 7.6l6.300-.8z"/></svg></b>`).join('')}`
    : '';
  void el.offsetWidth;
  el.hidden = !u;
};
/* the runner in everything that goes with an award */
export const prizeLook = (r, a) => {
  const lk = { ...look(r), vest: a.vest };
  lk.shorts = lk.shorts || SHORTS[0];
  if (a.kit)
    Object.assign(lk, {
      shorts: a.kit.short,
      socks: a.kit.sock,
      hat: { style: a.kit.hat.style, c: a.kit.hat.c },
      glasses: { style: a.kit.glass.style, c: a.kit.glass.c },
    });
  return lk;
};
/* label: what it is, for a screen reader. words: under the picture. leave: the button that closes it. */
export const openStage = (label, words, leave) => {
  if ($('finale').hidden) backTo = document.activeElement;
  $('finale').hidden = false;
  showFinFace(me());
  $('finale').setAttribute('aria-label', label);
  stopShow();
  $('finT').textContent = words;
  $('finX').textContent = leave;
};
/* draws the show until it is closed. draw is given the seconds since it began. With reduced motion there is one picture, from `still` seconds in. */
export const startShow = (draw, still = 9) => {
  const t0 = performance.now();
  const tick = now => {
    if ($('finale').hidden) return;
    draw(calm ? still : Math.max(0, now - t0) / 1000);
    if (!calm) showing = requestAnimationFrame(tick);
  };
  document.fonts.ready.then(() => {
    stopShow();
    showing = requestAnimationFrame(tick);
  });
  $('finX').focus();
};
/* THE PARTY AFTER A CHALLENGE. The music stops after a minute and a half, but the dancing goes on.
   tune: its music. loud: how loud. secs: how long the music plays. ready: anything to get ready before the music. music: for a party that plays its own, called on every frame with the time.
   draw: is given the time, and the seconds in one beat. */
export const startParty = ({ label, words, leave, tune, loud = 0.5, secs = 90, ready, music, draw, still }) => {
  const song = PARKSONGS[tune],
    len = song && songLen(song);
  openStage(label, words, leave);
  stopMusic();
  hushBand(0.03);
  if (ready) ready();
  if (!calm) tapeStart('race-' + tune, true);
  startShow(t => {
    if (!calm) {
      if (music) music(t);
      else if (t < secs) keepPlaying('song', t, len, 9000, loud, songBar(tune));
      else hushBand(0.6);
    }
    draw(t, len / 4);
  }, still);
};

/* NAME */
import { $, KEY } from '../core/tools.js';
import { S, local, me, save } from '../core/save.js';
import { newRunner } from '../core/saves.js';
import { drawRunner, drawScene, fit } from '../drawing/art.js';
import { beep } from '../sound/sound.js';
import { animate, go } from './moving.js';
import { setNewcomer } from './design.js';

export const hello = () => {
  $('nameBack').hidden = !me();
  $('nameMsg').textContent = '';
  try {
    $('name').value = sessionStorage.getItem(KEY + '-name') || '';
  } catch {}
  const demo = { vest: VESTS[1], shorts: SHORTS[0], tier: 2, shoe: '#dcf22b', fit: 0.7 };
  animate(t => {
    const { c, w } = fit($('helloCv'));
    drawScene(c, w, 'peninsula', t * 190, t);
    drawRunner(c, w / 2, 345, 1.6, t * 9.5, demo);
  });
};
$('name').oninput = () => {
  try {
    sessionStorage.setItem(KEY + '-name', $('name').value);
  } catch {}
};
$('nameForm').onsubmit = e => {
  e.preventDefault();
  const n = $('name').value.trim().replace(/\s+/g, ' ');
  if (!n) return;
  const old = Object.values(S.runners).find(r => r.name.toLowerCase() === n.toLowerCase());
  let fresh = !old;
  if (old) S.active = old.id;
  else {
    const r = newRunner(n);
    S.runners[r.id] = r;
    S.active = r.id;
    save(r);
  }
  try {
    sessionStorage.removeItem(KEY + '-name');
  } catch {}
  local();
  beep([523, 659, 784]);
  setNewcomer(fresh);
  go(fresh ? 'design' : 'home');
};
$('nameBack').onclick = () => go('home');

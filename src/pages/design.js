/* DESIGN YOUR RUNNER */
import { $ } from '../core/tools.js';
import { me, save } from '../core/save.js';
import { course } from '../core/fitness.js';
import { look } from '../core/looks.js';
import { calm, drawRunner, drawScene, fit } from '../drawing/art.js';
import { beep } from '../sound/sound.js';
import { animate, go } from './moving.js';

export let newcomer = false,
  lookFrom = 'home';
export const setNewcomer = v => (newcomer = v);
export const design = () => {
  $('desH').textContent = newcomer ? `Design your runner, ${me().name}` : `Change ${me().name}’s look`;
  $('desGo').textContent = newcomer ? 'Start training' : 'Done';
  choices();
  animate(t => {
    const r = me();
    if (!r) return false;
    const { c, w } = fit($('desCv'));
    drawScene(c, w, course(r).id, t * 190, t);
    drawRunner(c, w / 2, 368, 2.3, t * (8.2 + 2 * look(r).fit), look(r));
  });
};
const choices = () => {
  const b = { ...firstLook(), ...me().body };
  $('desOpts').innerHTML = LOOKS.filter(l => !l.when || l.when(b))
    .map(l => {
      const on = b[l.id],
        of = l.of.filter(o => !o[2] || o[2](b));
      if (l.id === 'style' && b.g === 'f') of.push(...of.splice(0, 9));
      return `<div class="opt" role="group" aria-labelledby="l-${l.id}"><h2 id="l-${l.id}">${l.name}</h2><div class="row">${of.map(([id, n]) => `<button data-l="${l.id}" data-id="${id}" aria-pressed="${on === id}" ${l.swatch ? `class="sw" style="background:${id}" aria-label="${n}" title="${n}"` : ''}>${l.swatch ? '' : n}</button>`).join('')}</div></div>`;
    })
    .join('');
};
$('desOpts').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const r = me(),
    { l, id } = b.dataset;
  const was = { ...firstLook(), ...r.body };
  r.body = { ...was, [l]: id };
  /* switching to a woman or girl swaps the plain starting hair for long waves and takes off any beard; both can be changed back */
  if (l === 'g' && id === 'f' && was.g !== 'f') {
    r.body.beard = 'none';
    if (was.style === 'short') r.body.style = 'wavy';
  }
  if (r.body.shape === 'curvy' && !isWoman(r.body)) r.body.shape = 'mid';
  save(r);
  beep([784]);
  if (calm) design();
  else choices();
  $('desOpts').querySelector(`[data-l="${l}"][data-id="${id}"]`).focus({ preventScroll: true });
};
/* Done goes back to the page the player came from */
export const editLook = from => {
  newcomer = false;
  lookFrom = from;
  go('design');
};
$('desGo').onclick = () => {
  const to = newcomer ? 'home' : lookFrom;
  newcomer = false;
  go(to);
  if (to === 'profile') $('proLook').focus({ preventScroll: true });
};

$('proLook').onclick = () => editLook('profile');

/* THE RACE PLAN */
import { $, mmss } from '../core/tools.js';
import { me, save } from '../core/save.js';
import { course, pacerOf, predict, raceTune, sky, strat, weatherCost } from '../core/fitness.js';
import { beep } from '../sound/sound.js';
import { songReady } from '../sound/songs.js';
import { warmUp } from '../sound/voices.js';
import { go, jog } from './moving.js';
import { raceEnergy, runRace } from './race.js';

export const plan = () => {
  const r = me();
  if (!r.ready) return go('home');
  const c = course(r),
    w = sky(r),
    tune = raceTune(r);
  $('planH').textContent = `Plan your race at ${c.name}`;
  $('sky').innerHTML =
    `<h2>Today: ${w.name.toLowerCase()}</h2><p>${w.note}</p><p class="small" style="margin-top:8px">${c.note} Predicted time: about ${mmss(predict(r, c) + weatherCost(w, c))}.${pacerOf(r.fuel) ? ` ${pacerOf(r.fuel).name} is ready to pace you.` : ''}</p>${tune === c.id ? '' : '<p class="small" style="margin-top:8px"><b>Race song:</b> “Feed the Beasts” by Hakim Mendjeli.</p>'}`;
  $('tapGain').textContent = RHYTHM.gain;
  $('tapFull').textContent =
    `You will start with ${raceEnergy(r.fuel)}% energy.${raceEnergy(r.fuel) < 170 ? ' Energy gels, pasta and porridge from the shop give you more.' : ' That is a full tank!'}`;
  plans();
  jog($('planCv'), r, c.id);
  songReady(tune);
  warmUp('race-' + tune);
};
const plans = () => {
  const on = strat(me().plan).id;
  $('plans').innerHTML = STRATEGIES.map(
    s =>
      `<button data-s="${s.id}" aria-pressed="${on === s.id}"><span class="t">${s.name}</span><b>${s.also}</b><small>${s.note}</small></button>`,
  ).join('');
  $('toLine').textContent = `Race with: ${strat(on).name.toLowerCase()}`;
};
$('plans').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  const r = me();
  r.plan = b.dataset.s;
  save(r);
  beep([784]);
  plans();
  $('plans').querySelector(`[data-s="${r.plan}"]`).focus({ preventScroll: true });
};
$('toLine').onclick = () => runRace();
$('planShop').onclick = () => go('shop');

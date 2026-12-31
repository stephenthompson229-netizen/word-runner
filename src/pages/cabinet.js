/* THE TROPHY CABINET
   R.tens counts rounds with all ten right first time, and r.nines rounds with exactly nine. A top round is either. In a longer round it is all of them, or all but one. During admin abuse, a perfect round counts from PERFECT_FROM questions. Shorter ones are too easy. Each shelf has a trophy for reaching these numbers. */
import { $, esc, plural } from '../core/tools.js';
import { me } from '../core/save.js';
import { Q, rich } from '../questions/bank.js';
import { last } from '../questions/round.js';
import { go } from './moving.js';
import { perfectTen } from './finale.js';
import { changeCard } from './change.js';
import { repTabs } from './shop.js';
import { dayWords, openDay, readDays, shareDay } from './daily.js';

export const topRounds = r => (r.tens || 0) + (r.nines || 0);
const CABINET = [
  {
    id: 'ten',
    name: 'Perfect rounds',
    score: '10 out of 10',
    count: r => r.tens || 0,
    one: 'perfect round',
    at: [1, 5, 10, 25, 50],
  },
  {
    id: 'top',
    name: 'Top rounds',
    score: '9 or 10 out of 10',
    count: topRounds,
    one: 'top round',
    at: [1, 10, 25, 50, 100],
  },
];
const CUP_METAL = [
  ['Bronze', '#e9a56b', '#8a4a1c'],
  ['Silver', '#eef2f7', '#7d8794'],
  ['Gold', '#ffd75a', '#b07a08'],
  ['Ruby', '#ff8d98', '#94081f'],
  ['Diamond', '#a8f4ff', '#1769c7'],
];
export const cupsWon = r =>
  CABINET.flatMap(k => k.at.map((n, i) => ({ id: k.id + n, shelf: k, n, i })).filter(x => k.count(r) >= x.n));
export const cupName = x => `${CUP_METAL[x.i][0]} ${x.shelf.id === 'ten' ? 'perfect cup' : 'top round shield'}`;
/* every picture needs its own gradient name: one shared with a hidden page would not be painted */
let cupNo = 0;
const cupArt = (id, i, n, on) => {
  const [, l, d] = CUP_METAL[i],
    e = on ? d : '#c9a98a',
    dash = on ? '' : 'stroke-dasharray="3 3"',
    g = `cg${++cupNo}`;
  return `<svg viewBox="0 0 64 80" aria-hidden="true">${on ? `<defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="${d}"/><stop offset=".3" stop-color="${l}"/><stop offset=".55" stop-color="#fff"/><stop offset=".75" stop-color="${l}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs>` : ''}<g fill="${on ? `url(#${g})` : 'none'}" stroke="${e}" stroke-width="2" stroke-linejoin="round" ${dash}>${id === 'ten' ? `<path d="M15 14H5c0 14 5 20 14 21M49 14h10c0 14-5 20-14 21" fill="none" stroke-width="${on ? 4 : 2}"/><path d="M14 8h36c0 24-5 36-18 38C19 44 14 32 14 8z"/><path d="M28 46h8l2 12H26z"/>` : '<path d="M32 5l24 7v20c0 14-10 22-24 27C18 54 8 46 8 32V12z"/>'}</g>${on ? '<path d="M16 73h32v-5H42l-3-9H25l-3 9h-6z" fill="#4a2c1a"/>' : ''}<text x="32" y="${id === 'ten' ? 31 : 38}" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="800" font-size="${n > 99 ? 18 : 21}" fill="${on ? '#24102f' : '#f0dcc4'}">${n}</text></svg>`;
};
export const cabinetShow = r =>
  CABINET.map(k => {
    const n = k.count(r),
      next = k.at.find(x => x > n);
    return `<div class="shelfBox"><div class="plate"><b>${n}</b><span>${k.name}<small>${k.score}</small></span></div><div class="cups">${k.at.map((x, i) => `<div class="${n >= x ? 'on' : ''}">${cupArt(k.id, i, x, n >= x)}<small>${CUP_METAL[i][0]}</small></div>`).join('')}</div><p>${next ? (n ? `${plural(next - n, `more ${k.one}`)} to win the ${CUP_METAL[k.at.indexOf(next)][0].toLowerCase()} one.` : `Get ${k.score} right first time to win your first.`) : 'You have won every trophy on this shelf!'}</p></div>`;
  }).join('');
export const cheer = r => {
  const a = r.tens || 0,
    b = topRounds(r);
  return !b
    ? 'It is waiting for your first trophy. Get 9 or 10 questions right first time in a round.'
    : `Congratulations, ${r.name}! ${a ? `You have managed ${plural(a, 'perfect round')}, and ` : 'You have managed '}${a ? `${b} ${b === 1 ? 'round' : 'rounds'} of 9 or 10 out of 10 altogether` : `${plural(b, 'round')} of 9 out of 10. A perfect ten is next`}!`;
};
/* the message after a round of nine or ten */
const wellDone = r => {
  if (last.all && !last.ten)
    return `<div class="rec"><h3>All ${last.size} right first time!</h3><p>Superb, ${esc(r.name)}! Perfect rounds of ${PERFECT_FROM} or more count for your trophy cabinet, so keep going like this.</p></div>`;
  if (!last.top) return '';
  const ten = last.ten,
    n = topRounds(r),
    said =
      last.size !== ROUND
        ? Array(3).fill(
            ten
              ? `${last.size} out of ${last.size}. You should be really proud of that!`
              : `${last.ok} out of ${last.size}, so close to perfect! That is a superb round.`,
          )
        : ten
          ? [
              'Every single one right first time. That is outstanding!',
              'Flawless! All that reading and thinking is paying off.',
              'Ten out of ten. You should be really proud of that!',
            ]
          : [
              'Nine right first time is a brilliant score. One more for a perfect ten!',
              'So close to perfect! That is a superb round.',
              'Nine out of ten is top marks in anybody’s book. Well done!',
            ];
  return `<div class="rec"><h3>Congratulations, ${esc(r.name)}!</h3><p>${said[n % 3]}</p><p>You now have <b>${plural(r.tens || 0, 'perfect round')}</b> and <b>${plural(n, 'round')} of 9 or 10</b>.</p>${(last.cups || []).length ? `<div class="newCups">${last.cups.map(x => `<div>${cupArt(x.shelf.id, x.i, x.n, true)}<b>${cupName(x)}</b><small>${plural(x.n, x.shelf.one)}</small></div>`).join('')}</div><p><b>New in your trophy cabinet!</b></p>` : ''}<button id="toCab" style="margin-top:12px">See my trophy cabinet</button></div>`;
};
const openCabinet = () => {
  repTabs.open = 'awards';
  go('report');
  document.querySelector('#rep-awards .cabinet').scrollIntoView({ block: 'start' });
};
export const learn = ids =>
  ids
    .map(id => Q[id])
    .filter(Boolean)
    .map(
      q =>
        `<details><summary>${rich(q.topic === 'reading' ? q.ask : q.line || q.ask)}</summary><p>${q.line ? rich(q.topic === 'reading' ? q.line : q.ask) + '<br>' : ''}<b>${rich(q.a)}</b><br>${rich(q.why)}</p></details>`,
    )
    .join('');
export const sum = () => {
  if (!last) return go('home');
  const r = me();
  $('sumH').textContent = last.ten
    ? `Perfect ${last.size === 10 ? 'ten' : 'round'}, ${r.name}!`
    : last.all
      ? `All ${last.size} right, ${r.name}!`
      : last.ok > 0.6 * last.size
        ? `Strong round, ${r.name}`
        : `Round done, ${r.name}`;
  $('sumP').textContent =
    `${last.ok} out of ${last.size} right first time${last.second ? `, and ${last.second} more on the second try` : ''}. You earned ${last.pts} points and have ${r.pts} to spend.`;
  $('sumParty').hidden = !last.ten;
  $('sumWell').innerHTML = wellDone(r);
  if ($('toCab')) $('toCab').onclick = openCabinet;
  $('sumDay').innerHTML =
    `<h2>Today’s quiz race</h2><p>${dayWords(r)}</p><div class="row"><button id="sumDayGo">See the race</button><button id="sumDayShare">Share it</button></div><p role="status" class="small" id="sumDayMsg"></p>`;
  $('sumDayGo').onclick = openDay;
  $('sumDayShare').onclick = () => shareDay($('sumDayMsg'));
  readDays();
  changeCard(r);
  $('sumMiss').innerHTML = last.miss.length
    ? '<h2 style="margin-bottom:8px">Worth another look</h2>' + learn(last.miss)
    : '';
};
$('homeCabGo').onclick = openCabinet;
$('sumParty').onclick = () => perfectTen();
$('toShop').onclick = () => go('shop');
$('sumRace').onclick = () => go('plan');

/* PROGRESS */
import { $, day, mmss, plural } from '../core/tools.js';
import { me } from '../core/save.js';
import { best } from '../core/fitness.js';
import { medalSvg, nextAward, wonBy } from '../core/awards.js';
import { IS_OPEN } from '../core/opening.js';
import { winsOf } from '../core/looks.js';
import { BANK, KEYS, SETS, TOPIC, lapsOf, missedOf, setOf } from '../questions/bank.js';
import { estimates, fitnessTab, trainingTab } from './profile.js';
import { finale, perfectTen } from './finale.js';
import { cabinetShow, cheer, learn, topRounds } from './cabinet.js';
import { repTabs } from './shop.js';
import { cname } from './board.js';
import { courseTap } from './person.js';
import { masterCups } from '../challenges/master/page.js';
import { beachM, beachRow } from '../challenges/beach/page.js';
import { PLAY } from '../challenges/play.js';
import { masterPrize } from '../core/master.js';

export const report = () => {
  const r = me(),
    b = best(r.races),
    tot = Object.values(r.st).reduce((a, s) => [a[0] + s[0], a[1] + s[1]], [0, 0]);
  $('repH').textContent = `${r.name}’s progress`;
  $('repN').innerHTML = [
    [b ? mmss(b.t) : 'None yet', '5k personal best'],
    [r.races.length, 'parkruns'],
    [tot[1], 'questions answered'],
    [tot[1] ? Math.round((tot[0] / tot[1]) * 100) + '%' : 'None yet', 'right first time'],
  ]
    .map(([a, l]) => `<div><span class="big">${a}</span>${l}</div>`)
    .join('');
  const set = setOf(r),
    ALL = BANK[set],
    laps = lapsOf(r)[set];
  $('topicSet').textContent = $('missSet').textContent = SETS[set].name;
  $('bars').innerHTML = KEYS[set]
    .map(k => {
      const [a, n] = r.st[k] || [0, 0];
      return `<div class="bar"><div><span>${TOPIC[k].name}</span><span>${n ? `${a} of ${n}` : 'Not tried yet'}</span></div><span class="meter"><i style="width:${n ? (a / n) * 100 : 0}%"></i></span></div>`;
    })
    .join('');
  $('pbs').innerHTML = `<table><tr><th>Parkrun</th><th>Best</th><th>Runs</th></tr>${COURSES.map(c => {
    const x = best(r.races, c.id);
    return `<tr><td>${courseTap(c.id)}</td><td class="t">${x ? mmss(x.t) : 'Not run'}</td><td>${r.races.filter(y => y.c === c.id).length}</td></tr>`;
  }).join('')}</table>`;
  const left = missedOf(r).length,
    learnt = laps
      ? ALL.length
      : ALL.filter(q => r.seen[q.id] && !r.missed[q.id] && !(r.cur && r.cur.q === q.id && !r.cur.done)).length;
  $('learnt').textContent =
    `${learnt} of ${ALL.length} questions learnt${left ? `, ${left} to recap` : ''}.${learnt === ALL.length ? ' You have learnt them all, so they now come round again.' : ''}`;
  $('tens').textContent = r.tens
    ? `${plural(r.tens, 'perfect round')}, and ${plural(topRounds(r), 'round')} of 9 or 10 out of 10.`
    : topRounds(r)
      ? `${plural(topRounds(r), 'round')} of 9 out of 10. Get all ten right first time to see the celebration!`
      : 'No perfect rounds yet. Get all ten right first time to see the celebration!';
  $('learntBar').style.width = (learnt / ALL.length) * 100 + '%';
  $('missed').innerHTML = learn(missedOf(r)) || '<p>Nothing to revisit yet.</p>';
  $('cheer').textContent = cheer(r);
  $('trophies').innerHTML = cabinetShow(r);
  $('cabinet').innerHTML =
    AWARDS.map((a, i) => {
      const x = wonBy(r, a);
      return `<div class="cup">${medalSvg(a, x)}<div><b>${a.name}</b><br><small>${x ? `Won with ${mmss(x.t)} on ${day(x.at)}` : `Break ${minutes(a.n)} to win the ${a.medal[0]} medal and ${winsOf(a)}`}</small></div>${x ? `<button data-a="${i}" aria-label="Watch the ${a.name}">Watch</button>` : ''}</div>`;
    }).join('') +
    `<div class="cup beachCup"><div><b>Wobbly beach run</b><br><small>${r.beachTop ? `Best run: ${beachM(r.beachTop)}` : 'See how far you can get along the beach without falling over. It is open to everybody in the shop'}</small><div class="shells">${beachRow(r)}</div></div></div>` +
    inOrder('shop')
      .filter(k => CHALLENGE[k].prize && (IS_OPEN[k] || r.train[k]))
      .map(k => {
        const has = r.train[k],
          { prize, watch } = CHALLENGE[k];
        return `<div class="cup">${PLAY[k].pic(r)}<div><b>${prize.name}</b><br><small>${PLAY[k].cup(r)[has ? 0 : 1]}</small></div>${has ? `<button data-a="${k}" aria-label="Watch ${watch}">Watch</button>` : ''}</div>`;
      })
      .join('') +
    masterCups(r);
  repTabs.draw();
  ['learn', 'races', 'fitness', 'training', 'awards'].forEach(k => {
    $('rep-' + k).hidden = k !== repTabs.open;
  });
  if (repTabs.open === 'races') {
    chart(r);
    estimates(r);
  }
  if (repTabs.open === 'fitness') fitnessTab(r);
  if (repTabs.open === 'training') trainingTab(r);
};
const chart = r => {
  const el = $('chart'),
    R = r.races;
  $('read').textContent = R.length > 1 ? 'Move over the chart to see each race.' : '';
  if (!R.length) {
    el.innerHTML = '<p style="margin-top:10px">Your times will be plotted here after the first race.</p>';
    return;
  }
  const goal = (nextAward(r) || AWARDS[AWARDS.length - 1]).t,
    W = Math.max(260, el.clientWidth),
    H = 230,
    l = 46,
    rt = 14,
    t = 14,
    b = 30,
    hi = Math.ceil(Math.max(...R.map(x => x.t), goal) / 120) * 120,
    lo = Math.min(goal - 60, Math.floor(Math.min(...R.map(x => x.t)) / 120) * 120),
    y = v => t + ((hi - v) / (hi - lo)) * (H - t - b),
    x = i => (R.length < 2 ? (l + W - rt) / 2 : l + 8 + (i / (R.length - 1)) * (W - rt - l - 16));
  let s = '';
  const step = hi - lo > 480 ? 240 : 120;
  for (let v = hi; v > lo; v -= step)
    if (Math.abs(y(v) - y(goal)) > 16)
      s += `<path d="M${l} ${y(v)}H${W - rt}" stroke="#e6dbe2"/><text x="${l - 6}" y="${y(v) + 5}" text-anchor="end" fill="#5f4d69">${v / 60}:00</text>`;
  s += `<path d="M${l} ${y(goal)}H${W - rt}" stroke="#5f4d69" stroke-dasharray="5 5"/><text x="${l - 6}" y="${y(goal) + 5}" text-anchor="end" fill="#24102f" font-weight="700">${mmss(goal)}</text><text x="${l + 4}" y="${y(goal) + 17}" fill="#24102f">${nextAward(r) ? 'next award' : 'award time'}</text>`;
  s +=
    `<path d="${R.map((q, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(q.t)).join('')}" fill="none" stroke="#c4381d" stroke-width="2"/>` +
    (R.length < 40
      ? R.map(
          (q, i) => `<circle cx="${x(i)}" cy="${y(q.t)}" r="4.5" fill="#c4381d" stroke="#fff" stroke-width="2"/>`,
        ).join('')
      : '');
  s += `<text x="${x(0)}" y="${H - 8}" fill="#5f4d69" text-anchor="${R.length < 2 ? 'middle' : 'start'}">Race 1</text>${R.length > 1 ? `<text x="${W - rt}" y="${H - 8}" fill="#5f4d69" text-anchor="end">Race ${R.length}</text>` : ''}<circle id="dot" r="7" fill="none" stroke="#24102f" stroke-width="2.5" visibility="hidden"/>`;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Finish time in each race, from ${mmss(R[0].t)} to ${mmss(R[R.length - 1].t)}">${s}</svg>`;
  el.firstChild.onpointermove = e => {
    const q = e.currentTarget.getBoundingClientRect(),
      px = ((e.clientX - q.left) / q.width) * W;
    let i = R.reduce((m, _, k) => (Math.abs(x(k) - px) < Math.abs(x(m) - px) ? k : m), 0);
    $('dot').setAttribute('cx', x(i));
    $('dot').setAttribute('cy', y(R[i].t));
    $('dot').setAttribute('visibility', 'visible');
    $('read').textContent = `Race ${i + 1}: ${mmss(R[i].t)} at ${cname(R[i].c)}, ${day(R[i].at)}`;
  };
};
$('previews').onclick = $('cabinet').onclick = e => {
  const b = e.target.closest('button');
  if (b)
    (b.dataset.a || '').startsWith('m:')
      ? finale(masterPrize(b.dataset.a.slice(2)))
      : CHALLENGE[b.dataset.a]
        ? PLAY[b.dataset.a].party()
        : b.dataset.a === 'ten'
          ? perfectTen(true)
          : finale(AWARDS[b.dataset.a]);
};

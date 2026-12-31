/* RUNNER PROFILE */
import { $, esc, mmss, plural, secsWord } from '../core/tools.js';
import { S, me, save } from '../core/save.js';
import {
  best,
  course,
  doneOf,
  nextSaves,
  perKm,
  profileOf,
  sessions,
  shellsOf,
  spare,
  topOf,
} from '../core/fitness.js';
import { bestStreak, nextGift, streakNow, weekOf, won } from '../core/awards.js';
import { hiddenYet } from '../core/opening.js';
import { look } from '../core/looks.js';
import { today } from '../core/saves.js';
import { beep } from '../sound/sound.js';
import { boardAll } from '../online/shared.js';
import { blk, go, jog } from './moving.js';
import { faceCard } from './photo.js';
import { repTabs, roadBar, roadWait, shopTabs, stageLine } from './shop.js';
import { cname } from './board.js';
import { dayGot } from './daily.js';
import { promoMaster } from '../challenges/master/page.js';
import { LOCK, buildsList, chHas } from '../challenges/needs.js';
import { CHALLENGES, PLAY } from '../challenges/play.js';
import { MASTER_STAR } from '../challenges/master/rules.js';
import { streakPic } from '../shows/streak.js';
import { MASTER_CH } from '../core/master.js';

/* a new name. Everything a runner has done belongs to their id, so it all stays theirs, and every leaderboard shows the new name. */
export const nameShut = () => {
  $('proNameForm').hidden = true;
  $('proName').hidden = false;
};
$('proName').onclick = () => {
  $('proNameMsg').textContent = '';
  $('proNameForm').hidden = false;
  $('proName').hidden = true;
  $('proNameIn').value = me().name;
  $('proNameIn').focus();
  $('proNameIn').select();
};
$('proNameNo').onclick = () => {
  nameShut();
  $('proNameMsg').textContent = '';
  $('proName').focus();
};
$('proNameForm').onsubmit = e => {
  e.preventDefault();
  const r = me(),
    n = $('proNameIn').value.trim().replace(/\s+/g, ' ').slice(0, 16),
    like = x => x.trim().toLowerCase() === n.toLowerCase(),
    say = w => {
      $('proNameMsg').textContent = w;
    };
  if (!n) return;
  if (n === r.name) {
    nameShut();
    return say('');
  }
  if (Object.values(S.runners).some(x => x.id !== r.id && like(x.name)))
    return say(`There is already a runner called ${n} on this device. Try another name.`);
  if (
    boardAll().some(
      x => !x.real && x.id !== r.id && x.fid !== r.id && x.id !== r.from && x.fid !== r.from && like(x.name),
    ) ||
    Object.entries(dayGot).some(([id, x]) => id !== r.id && id !== r.from && like(x.name))
  )
    return say(
      `Somebody on the leaderboard is already called ${n}. Add an initial, so that people can tell you apart.`,
    );
  const was = r.name;
  r.name = n;
  r.named = Date.now();
  save(r);
  beep([659, 880]);
  nameShut();
  profile();
  say(
    `Done! ${was} is now ${n}. All your results, medals and trophies have come with you, and the leaderboards will show your new name.`,
  );
  $('proName').focus({ preventScroll: true });
};

const band = (list, v) => list.filter(b => v >= b[0]).pop()[1];
/* a half-circle dial with a tick at the start of each band */
const dial = (v, lo, hi, list, text, label) => {
  const at = (x, q) => {
    const a = Math.PI * (1 - Math.min(1, Math.max(0, (x - lo) / (hi - lo))));
    return `${(110 + q * Math.cos(a)).toFixed(1)} ${(108 - q * Math.sin(a)).toFixed(1)}`;
  };
  return `<svg class="dial" viewBox="0 0 220 122" role="img" aria-label="${label}: ${text}, ${band(list, v)}"><path d="M${at(lo, 88)}A88 88 0 0 1 ${at(hi, 88)}" stroke="#e6d8e0"/><path d="M${at(lo, 88)}A88 88 0 0 1 ${at(v, 88)}" stroke="#c4381d"/>${list
    .slice(1)
    .map(b => `<path d="M${at(b[0], 79)}L${at(b[0], 97)}" style="stroke:#fff;stroke-width:3"/>`)
    .join(
      '',
    )}<text x="110" y="92" text-anchor="middle">${text}</text><text x="110" y="114" text-anchor="middle" class="b">${band(list, v)}</text></svg>`;
};
export const hms = s => {
  s = Math.round(s);
  const h = Math.floor(s / 3600);
  return h
    ? `${h}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
    : mmss(s);
};
/* how training has changed the runner, for the progress page */
export const trainingTab = r => {
  const n = sessions(r),
    t = r.train;
  const top = TRAINING.filter(x => t[x.id] < topOf(t)).sort((a, c) => nextSaves(r, c.id) - nextSaves(r, a.id))[0],
    thin = ['lt', 'vo2'].filter(k => spare(t, k) > 0),
    next = inOrder('coach').find(k => CHALLENGE[k].next && !hiddenYet(k) && !t[k] && PLAY[k].open(r));
  $('proSys').innerHTML =
    stageLine(r) +
    TRAINING.map(x => {
      const wait = roadWait(t, x.id);
      return `<div class="bar"><div><span>${x.sys}</span><span>${blk(t[x.id])} of ${MASTER.max} blocks${thin.includes(x.id) ? ', held back' : ''}</span></div>${roadBar(t[x.id])}${wait ? `<small class="wait">${LOCK}${wait}</small>` : ''}</div>`;
    }).join('') +
    (Object.keys(BUILD.of).some(k => doneOf(r)[k])
      ? `<h3 style="margin:16px 0 6px">Built by challenges</h3><table><tr><th>Challenge</th><th>Off your 5k</th></tr>${CHALLENGES.filter(
          c => doneOf(r)[c.id],
        )
          .map(c => {
            const have = doneOf(r)[c.id];
            return `<tr><td>${c.name}<br><small>${have < 1 ? `${shellsOf(r)} of ${BEACH.shells.length} shells. ` : ''}Builds ${buildsList(c.id)}</small></td><td class="t">${secsWord(chHas(r, c.id))}</td></tr>${t[c.id + '2'] ? `<tr><td>${MASTER_STAR}Master level: ${MASTER_CH[c.id].title}</td><td class="t">${secsWord(chHas(r, c.id + '2'))}</td></tr>` : ''}`;
          })
          .join('')}</table>`
      : '') +
    `<p style="margin-top:14px"><b>Coach’s advice:</b> ${!top ? (next ? `Every system is fully trained. Your next step is ${CHALLENGE[next].next}!` : (x => (x ? `Every system is fully trained. Your next step is the master level: ${x.c.name}!` : 'You have mastered everything in the game. Now go and race!'))(promoMaster(r).find(x => ['paid', 'ready', 'short'].includes(x.state)))) : `${thin.length ? 'Some hard training is held back because the base underneath is too small. ' : ''}${(n => (n >= 1 ? `${top.name} would help most next, saving about ${secsWord(n)}.` : `${top.name} are nearly finished. You only need ${blk(topOf(t) - t[top.id])} of a block to reach ${topOf(t)}.`))(Math.round(nextSaves(r, top.id)))}`}</p>`;
  const steps = [
      ['Build the base', 'Long and easy runs come first', t.long >= 4],
      ['Raise the threshold', 'Hold a faster pace for longer', t.long >= 4 && t.lt >= 4],
      ['Sharpen VO2 max', 'Add hard intervals on top', Math.min(t.long, t.lt, t.vo2) >= 4],
      ['Develop all three', '9 blocks of each', Math.min(t.long, t.lt, t.vo2) >= 9],
      ['Reach your peak', `${TRAIN_MAX} blocks of each`, Math.min(t.long, t.lt, t.vo2) >= TRAIN_MAX],
      ['Join the elite', `${ELITE.max} blocks of each`, Math.min(t.long, t.lt, t.vo2) >= ELITE.max],
      [
        'Become a master',
        `${MASTER.max} blocks of each, in master sessions`,
        Math.min(t.long, t.lt, t.vo2) >= MASTER.max,
      ],
    ],
    now = steps.findIndex(s => !s[2]);
  $('proSteps').innerHTML = steps
    .map(
      (s, i) =>
        `<li${i === now ? ' class="now"' : ''}><b>${s[0]}</b> <span>${s[2] ? 'Done' : i === now ? 'You are here' : 'To come'}</span><br><small>${s[1]}</small></li>`,
    )
    .join('');
  const log = r.log || [],
    rounds = [...new Set(log.map(x => x[1]))].slice(-6).reverse();
  $('proLog').innerHTML =
    `<p>${n ? `${blk(n)} ${blk(n) === 1 ? 'block' : 'blocks'}, or about ${Math.round(n * BLOCK_WEEKS)} weeks of training.` : 'No training yet. Buy your first block in the shop.'}</p>${
      rounds.length
        ? `<table><tr><th>After round</th><th>Training added</th></tr>${rounds
            .map(
              q =>
                `<tr><td>${q}</td><td>${TRAINING.map(x => [x, log.filter(l => l[1] === q && l[0] === x.id)])
                  .filter(a => a[1].length)
                  .map(a => {
                    const got = a[1].filter(l => l[2] != null).map(l => l[2] + '%');
                    return `${a[0].sys}${a[1].length > 1 ? ' x ' + a[1].length : ''}${got.length ? ` (score ${got.join(', ')})` : ''}`;
                  })
                  .join(', ')}</td></tr>`,
            )
            .join('')}</table>`
        : ''
    }`;
};
/* the runner's fitness now, and how the VO2 max has changed */
export const fitnessTab = r => {
  const p = profileOf(r);
  $('proVo2').innerHTML = dial(p.vo2, 32, 76, VO2_BANDS, p.vo2.toFixed(1), 'VO2 max');
  $('proEnd').innerHTML = dial(p.endurance, 3400, 10400, END_BANDS, String(p.endurance), 'Endurance score');
  $('proLt').innerHTML =
    `<div class="big">${perKm(p.lt)} per km</div><p>${perKm(p.lt / 1.609344)} per mile. It uses about ${Math.round(p.share * 100)}% of ${esc(r.name)}’s VO2 max.</p>`;
  $('proZones').innerHTML =
    `<table><tr><th>Zone</th><th>Pace per km</th></tr>${ZONES.map((z, i) => `<tr><td><i class="z z${i + 1}">${i + 1}</i><b>${z.name}</b><br><small>${z.use}</small></td><td class="t">${!z.from ? `Slower than ${perKm(p.lt * z.to)}` : z.to > 2 ? `Faster than ${perKm(p.lt * z.from)}` : `${perKm(p.lt * z.to)} to ${perKm(p.lt * z.from)}`}</td></tr>`).join('')}</table>`;
  const V = r.races.filter(x => x.vo2),
    el = $('proTrend');
  if (V.length < 2) {
    el.innerHTML = '<p>Your VO2 max will be plotted here once you have run two more races.</p>'.replace(
      'two more races',
      V.length ? 'one more race' : 'two more races',
    );
    return;
  }
  const W = Math.max(250, el.clientWidth),
    H = 190,
    lo = Math.floor(Math.min(...V.map(x => x.vo2)) / 5) * 5,
    hi = Math.ceil((Math.max(...V.map(x => x.vo2)) + 0.1) / 5) * 5,
    x = i => 36 + (i / (V.length - 1)) * (W - 56),
    y = v => 14 + ((hi - v) / (hi - lo)) * (H - 44);
  let s = '';
  for (let v = lo; v <= hi; v += 5)
    s += `<path d="M30 ${y(v)}H${W - 8}" stroke="#e6dbe2"/><text x="24" y="${y(v) + 5}" text-anchor="end" fill="#5f4d69">${v}</text>`;
  s +=
    `<path d="${V.map((q, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(q.vo2)).join('')}" fill="none" stroke="#c4381d" stroke-width="2"/>` +
    V.map(
      (q, i) =>
        `<circle cx="${x(i)}" cy="${y(q.vo2)}" r="${V.length < 40 ? 4.5 : 2}" fill="#c4381d" stroke="#fff" stroke-width="${V.length < 40 ? 2 : 0}"><title>${q.vo2.toFixed(1)} at ${cname(q.c)}</title></circle>`,
    ).join('');
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="VO2 max at each race, from ${V[0].vo2} to ${V[V.length - 1].vo2}">${s}<text x="36" y="${H - 6}" fill="#5f4d69">Older races</text><text x="${W - 8}" y="${H - 6}" text-anchor="end" fill="#5f4d69">Latest</text></svg>`;
};
/* what the runner could run at each distance, beside the real results */
export const estimates = r => {
  const p = profileOf(r),
    b = best(r.races);
  $('proRaces').innerHTML =
    `<table><tr><th>Distance</th><th>Time</th><th>Per km</th></tr>${p.races.map(([a, d, s]) => `<tr${d === 5000 ? ' class="me"' : ''}><td>${a}</td><td class="t">${hms(s)}</td><td class="t">${mmss(Math.round((s / d) * 1000))}</td></tr>`).join('')}</table><p class="small" style="margin-top:10px">${b ? `Personal best so far: ${mmss(b.t)} for 5k. ` : ''}These are for a flat course on a calm day, in your current shoes and kit.</p>`;
};
export const profile = () => {
  const r = me(),
    p = profileOf(r),
    five = p.races[2][2];
  $('proH').textContent = `${r.name}’s runner profile`;
  faceCard();
  jog($('proCv'), r, course(r).id, 2, won(r).pop());
  $('proN').innerHTML = [
    [p.vo2.toFixed(1), 'VO2 max'],
    [perKm(p.lt), 'threshold pace per km'],
    [p.endurance, 'endurance score'],
    [mmss(Math.round(five)), 'flat 5k estimate'],
  ]
    .map(([a, l]) => `<div><span class="big">${a}</span>${l}</div>`)
    .join('');
  {
    const now = streakNow(r),
      done = r.streak && r.streak.last >= today(),
      top = bestStreak(r),
      next = nextGift(r),
      more = next && next.day - now,
      skin = look(r).skin || '#e8b48c';
    $('proStreak').innerHTML =
      `<h2>Training streak</h2><div class="top2"><div class="count"><svg viewBox="0 0 58 74" aria-hidden="true"><path d="M29 72C6 72 4 48 17 32c1 6 4 8 7 8C21 24 28 10 40 3c-2 14 15 24 14 44-1 15-11 25-25 25z" fill="${now ? '#ff5a1f' : '#cfc4d4'}"/><path d="M29 72c-13 0-15-14-6-24 1 4 3 5 5 5 0-9 4-15 9-19 0 9 8 14 7 24-1 8-7 14-15 14z" fill="${now ? '#ffd23d' : '#f2e9ef'}"/></svg><b id="streakN">${now}</b><span>${now === 1 ? 'day' : 'days'} in a row<br><small>Longest: ${plural(top, 'day')}</small></span></div>
      <ol class="week" aria-label="The last seven days">${weekOf(r)
        .map(
          ([d, on], i) =>
            `<li class="${on ? 'on' : ''}${i === 6 ? ' now' : ''}"><i>${on ? '✓' : ''}</i><span aria-hidden="true">${i === 6 ? 'Today' : d}</span><span class="sr">${i === 6 ? 'Today' : plural(6 - i, 'day') + ' ago'}: ${on ? 'played' : 'not played'}</span></li>`,
        )
        .join('')}</ol></div>
      <p style="margin-top:12px">${done ? 'You have played today. Come back tomorrow to keep your streak going.' : now ? `Play today to make it ${now + 1} days!` : 'Start a round, a training session or a race today to begin a streak.'}</p>
      ${next ? `<div class="next">${streakPic(next, skin)}<p><b>Next reward: ${next.name}</b><br>${plural(more, 'more day')} in a row to win it.</p></div>` : '<p style="margin-top:12px"><b>You have won every streak reward!</b></p>'}<button id="proGifts" style="margin-top:14px">See all streak rewards</button>`;
    $('proFit').onclick = () => {
      repTabs.open = 'fitness';
      go('report');
    };
    $('proGifts').onclick = () => {
      shopTabs.open = 'prizes';
      go('shop');
      $('shopCard').scrollIntoView();
    };
  }
};

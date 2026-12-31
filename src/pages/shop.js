/* SHOP */
import { $, mmss, plural } from '../core/tools.js';
import { me, save } from '../core/save.js';
import {
  PACERS,
  course,
  eliteOpen,
  keepOld,
  masterOpen,
  pacerOf,
  paces,
  predict,
  sessionSaves,
  sessions,
  sky,
  stage,
  topOf,
  weatherCost,
} from '../core/fitness.js';
import { PRIZES, bestStreak, hasGift, hasPrize, howTo, newColours, streakNow, won, wonBy } from '../core/awards.js';
import { IS_OPEN, LAUNCHES, hiddenYet, trophyOf } from '../core/opening.js';
import { PARTS, look, pieceOf, wearAll, wearsAll } from '../core/looks.js';
import { TAU, drawRunner, fit, prizePic, shoePic, wearPic } from '../drawing/art.js';
import { beep } from '../sound/sound.js';
import { roundSize } from '../online/rules.js';
import { OWED, blk, go, jog, nextRoute } from './moving.js';
import { offOf, promoKeys, saleDay, saleNews, saleNow } from './today.js';
import { makeTabs } from './tabs.js';
import { report } from './progress.js';
import { openTrack } from '../sessions/session.js';
import { chalDetails, chalList, choose, chosen } from '../challenges/list.js';
import { openMaster } from '../challenges/master/page.js';
import { LOCK } from '../challenges/needs.js';
import { PLAY } from '../challenges/play.js';
import { streakPic } from '../shows/streak.js';
import { MASTER_PRIZES } from '../core/master.js';

const vestSvg = v =>
  `<svg viewBox="0 0 60 60" aria-hidden="true"><defs><clipPath id="${v.id}"><path d="M14 4h7q9 12 18 0h7q-1 12 6 18v34H8V22q7-6 6-18z"/></clipPath></defs><g clip-path="url(#${v.id})"><path d="M0 0h60v60H0z" fill="${v.c}"/><g fill="${v.d}">${
    {
      hoops: '<path d="M0 20h60v7H0zM0 34h60v7H0zM0 48h60v7H0z"/>',
      sash: '<path d="M8 6h14l34 50H40z"/>',
      halves: '<path d="M0 36l60-10v34H0z"/>',
      side: '<path d="M8 18h7v42H8zM45 18h7v42h-7z"/>',
      chevron: '<path d="M0 22l30 14 30-14v9L30 45 0 31z"/>',
      band: '<path d="M0 24h60v11H0zM0 39h60v4H0z"/>',
      bolt: '<path d="M34 14L16 38h12l-6 20 24-28H33l9-16z"/>',
      stars: [
        [20, 28, 6],
        [40, 27, 5],
        [30, 40, 7],
        [18, 50, 5],
        [43, 50, 6],
      ]
        .map(
          ([x, y, q]) =>
            `<path d="M${Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * TAU - TAU / 4,
                z = i & 1 ? q * 0.45 : q;
              return (x + Math.cos(a) * z).toFixed(1) + ' ' + (y + Math.sin(a) * z).toFixed(1);
            }).join('L')}z"/>`,
        )
        .join(''),
      flames:
        '<path d="M0 60l8-26 7 9 7-19 8 17 8-15 6 13 8-10 8 31z"/><path d="M10 60l8-12 5-9 7 13 8-11 10 19z" fill="#ffd23d"/>',
      rainbow: RAINBOW.map((k, i) => `<path d="M0 ${22 + i * 5}h60v5H0z" fill="${k}"/>`).join(''),
    }[v.style] || ''
  }</g></g><path d="M14 4h7q9 12 18 0h7q-1 12 6 18v34H8V22q7-6 6-18z" fill="none" stroke="#24102f" stroke-width="1.5"/></svg>`;
const shortSvg = v =>
  `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M10 12h40l5 34H34l-4-16-4 16H5z" fill="${v.c}" stroke="#24102f" stroke-width="1.5"/>${v.style === 'side' ? `<path d="M10 14l-4 31h6l4-31zM50 14l4 31h-6l-4-31z" fill="${v.d}"/>` : ''}<path d="M10 12h40v5H10z" fill="#0003"/></svg>`;
/* everything a streak can win. Items already won can be worn, and the colours are added to the shoes, sunglasses and hats. */
const WORN = { wrist: 1, ear: 1, pack: 1, sock: 1 };
const streakShelf = r => {
  const now = streakNow(r),
    skin = look(r).skin || '#e8b48c';
  return `<div class="shelf" id="streakShelf"><h2>Training streak rewards</h2><p class="small">These cannot be bought. Play on days in a row to win them, and they are yours for good. ${now ? `Your streak is ${plural(now, 'day')}` : 'Play today to start a streak'}${bestStreak(r) > now ? `, and your longest is ${plural(bestStreak(r), 'day')}` : ''}.</p><div class="items">${STREAK.gifts
    .map(q => {
      const has = hasGift(r, q),
        on = r[q.slot] === q.id,
        paint = q.slot === 'colour';
      return `<button data-k="streak" data-id="${q.id}" ${paint ? '' : `aria-pressed="${on}"`} ${has && !paint ? '' : 'disabled'} ${has ? 'class="got"' : ''}>${streakPic(q, skin)}${q.name}<small>${!has ? `${q.day} days in a row` : paint ? 'Won. For hats, sunglasses and carbon shoes' : on ? (WORN[q.slot] || q.slot === 'design' ? 'Wearing. Tap to take off' : 'Wearing') : q.slot === 'design' && !r.tier ? 'Won. Needs carbon shoes' : 'Wear this'}</small></button>`;
    })
    .join('')}</div></div>`;
};
export const putOn = (r, q) => {
  r[q.slot] = r[q.slot] !== q.id ? q.id : q.slot === 'design' ? 'plain' : WORN[q.slot] ? null : q.id;
};

export const shopTabs = makeTabs(
  'shopTabs',
  'tab',
  [
    ['train', 'Training'],
    ['goals', 'Challenges'],
    ['race', 'Race day'],
    ['shoes', 'Shoes'],
    ['kit', 'Kit'],
    ['prizes', 'Prizes'],
  ],
  () => 'shelves',
  () => {
    choose(''); // so the Challenges tab always goes back to the list
    shop();
  },
  'shopCard',
);
export const repTabs = makeTabs(
  'repTabs',
  'rtab',
  [
    ['learn', 'Learning'],
    ['races', 'Race results'],
    ['fitness', 'Fitness'],
    ['training', 'Training'],
    ['awards', 'Awards'],
  ],
  k => 'rep-' + k,
  () => report(),
  'repTabs',
);
/* one kind of training on the whole road to MASTER.max, with a gap in the bar where elite and master training start */
export const roadBar = n =>
  `<span class="meter road"><i style="width:${Math.min(1, n / MASTER.max) * 100}%"></i>${[TRAIN_MAX, ELITE.max].map(x => `<u style="left:${(x / MASTER.max) * 100}%"></u>`).join('')}</span>`;
/* why a kind of training has stopped for now: the others have to catch up before the next stage opens. Nothing if it can go on, or is finished. */
export const roadWait = (t, k) => {
  const top = topOf(t);
  if (t[k] < top || top === MASTER.max) return '';
  const l = TRAINING.filter(x => t[x.id] < top).map(
    x => `${x.id === 'vo2' ? 'VO2 max' : x.sys.toLowerCase()} (${blk(t[x.id])} so far)`,
  );
  return `Blocks ${top + 1} to ${top === TRAIN_MAX ? ELITE.max : MASTER.max} open when you have ${top} of ${l.join(' and ')}`;
};
/* the three stages of training, and where this runner is */
export const stageLine = r => {
  const t = r.train,
    now = masterOpen(t) ? 2 : eliteOpen(t) ? 1 : 0,
    tops = [TRAIN_MAX, ELITE.max, MASTER.max],
    next = now < 2 && ['long', 'lt', 'vo2'].reduce((n, k) => n + Math.max(0, tops[now] - t[k]), 0);
  return `<ol class="stages">${['Training', 'Elite', 'Master'].map((n, i) => `<li class="${i < now || sessions(r) >= MASTER.max * 3 ? 'done' : i === now ? 'now' : ''}"${i === now ? ' aria-current="step"' : ''}><b>${i > now ? LOCK : ''}${n}</b><small>${i ? `blocks ${tops[i - 1] + 1} to ${tops[i]}` : `blocks 1 to ${tops[0]}`}</small></li>`).join('')}</ol><p class="small">${now === 2 ? (sessions(r) >= MASTER.max * 3 - 1e-6 ? 'You have finished all the training there is!' : 'You are in master training. The sessions are harder, and each block depends on how accurate you are. These blocks also open the last master levels under Challenges.') : `${plural(Math.ceil(next - 1e-6), 'more block')} to open ${now ? 'master' : 'elite'} training, when all three kinds reach ${tops[now]}.`}</p>`;
};
/* one outfit under Prizes. A master outfit that is not won yet is only shown whole, to keep the page short. */
const prizeRow = a => {
  const r = me();
  const has = hasPrize(r, a),
    skin = look(r).skin || '#e8b48c',
    full = wearsAll(r, a);
  return `<h3 style="margin:16px 0 8px">${a.outfit}: ${has ? 'won' : `${howTo(a).replace(/^./, x => x.toLowerCase())} to win`}</h3><div class="items"><button class="whole" data-k="prize" data-id="${a.n}:all" aria-pressed="${full}" ${has ? '' : 'disabled'}>${prizePic(a, 'all', skin)}Whole outfit<small>${full ? 'Wearing' : has ? 'Wear it all' : howTo(a)}</small></button>${(a.master &&
  !has
    ? []
    : PARTS
  )
    .map(([k, n]) => {
      const p = pieceOf(a, k),
        on = r[k] === p.id;
      return `<button data-k="prize" data-id="${a.n}:${k}" aria-pressed="${on}" ${has ? '' : 'disabled'}>${prizePic(a, k, skin)}${p.name}<small>${on ? (k === 'vest' || k === 'short' ? 'Wearing' : 'Wearing. Tap to take off') : has ? 'Wear this' : n}</small></button>`;
    })
    .join('')}</div>`;
};
export const shop = () => {
  const r = me(),
    c = course(r);
  $('pts').textContent = `${r.pts} points`;
  $('guess').textContent =
    `${sky(r).name} at ${c.name}. Predicted time: about ${mmss(predict(r, c) + weatherCost(sky(r), c))}. ${r.name} is now: ${stage(r).toLowerCase()}.`;
  $('toRace').textContent = r.ready
    ? `Race at ${c.name}`
    : r.cur
      ? 'Finish your round to race'
      : `Answer ${roundSize()} questions to race`;
  const kit = (list, own, on, k, svg) =>
    list
      .map(v => {
        const has = own.includes(v.id);
        return `<button data-k="${k}" data-id="${v.id}" aria-pressed="${on === v.id}" ${!has && r.pts < KIT_COST ? 'disabled' : ''}>${svg(v)}${v.name}<small>${on === v.id ? 'Wearing' : has ? 'Wear this' : KIT_COST + ' points'}</small></button>`;
      })
      .join('');
  /* what each tab holds, in order. Only the open one is drawn. */
  const shelf = {
    train: () =>
      `<div class="shelf"><h2>Training</h2><p class="small">${TRAIN_COST} points a block, and each block stands for about ${BLOCK_WEEKS} weeks of running. This makes the biggest difference. Build your base first: hard blocks only count for half until there is enough easy running behind them.</p>${stageLine(r)}<div class="items" style="grid-template-columns:repeat(auto-fill,minmax(172px,1fr))">${TRAINING.map(
        t => {
          const n = r.train[t.id],
            top = topOf(r.train),
            full = n >= top,
            weak = SUPPORT[t.id] && !full && n < TRAIN_MAX && n + 1 > SUPPORT[t.id](r.train);
          return `<button data-k="train" data-id="${t.id}" ${full || (r.pts < TRAIN_COST && !r[OWED[t.id]]) ? 'disabled' : ''}>${t.name}<small>${t.note}</small><small><b>${t.doing(paces(r))}</b></small>${roadBar(n)}${OWED[t.id] && !full ? `<small class="${r[OWED[t.id]] ? 'junk' : ''}"><b>${r[OWED[t.id]] ? 'Already paid for. Finish your session' : t.id === 'long' ? `You run this one yourself. Next route: ${nextRoute(r).name}` : `You run this one yourself ${t.id === 'lt' ? 'on the hills' : 'on the track'}`}</b></small>` : ''}${top > TRAIN_MAX && !full ? `<small class="good"><b>${top > ELITE.max ? 'Master training: harder, and it needs more accuracy' : 'Elite training'}</b></small>` : ''}<small>${full ? (top === MASTER.max ? `All ${top} blocks done!` : `${top} of ${MASTER.max} blocks done. ${roadWait(r.train, t.id)}`) : `${blk(n)} of ${MASTER.max} blocks done. ${sessionSaves(r, t.id)}`}</small>${weak ? `<small class="junk">Needs more ${t.id === 'lt' ? 'long runs' : 'long and threshold runs'} first</small>` : ''}</button>`;
        },
      ).join('')}</div></div>`,
    goals: () => {
      const all = promoKeys(),
        k = saleNow(),
        top = k && (offOf(r, k) || saleDay().star === k) ? k : '';
      if (all.includes(chosen)) return chalDetails(r, chosen);
      return saleNews() + chalList(r, [...(top ? [top] : []), ...all.filter(x => x !== top)]);
    },
    race: () => `<div class="shelf"><h2>Race pacers</h2><p class="small">Choose one to run your next race with you. A pacer also cuts the time you lose if your race plan does not suit the day, and the stars cut it most. Changed your mind? Tap again to get the points back, or tap another pacer to swap.</p><div class="items pacers">${PACERS.map(
      f => {
        const on = !!r.fuel[f.id],
          had = pacerOf(r.fuel),
          purse = r.pts + (had ? had.cost : 0);
        return `<button class="pacer" data-k="fuel" data-id="${f.id}" aria-pressed="${on}" ${!on && purse < f.cost ? 'disabled' : ''}><canvas id="cv-${f.id}" aria-hidden="true"></canvas><span>${f.name}${f.from ? `<small>${f.from}</small>` : ''}<small>${f.note}</small><small class="good"><b>Saves ${f.saves} seconds</b></small><small>${on ? 'Ready for the next race' : f.cost + ' points'}</small></span></button>`;
      },
    ).join(
      '',
    )}</div><p class="small" style="margin-top:10px">The star pacers are make-believe, and none of them is connected with the game.</p></div>
  ${[
    [
      'good',
      'Sleep, food and drink',
      'Get ready for your next race. Each one lasts for one race, but training lasts for good. Changed your mind? Tap again to get the points back.',
    ],
    ['junk', 'Junk food', 'Cheap and tempting, but it slows you down in your next race.'],
  ]
    .map(
      ([kind, h, p]) =>
        `<div class="shelf"><h2>${h}</h2><p class="small">${p}</p><div class="items">${FUEL.filter(f => f.kind === kind)
          .map(
            f =>
              `<button data-k="fuel" data-id="${f.id}" aria-pressed="${!!r.fuel[f.id]}" ${!r.fuel[f.id] && r.pts < f.cost ? 'disabled' : ''}>${f.name}<small>${f.note}</small>${f.energy ? `<small class="good"><b>+${f.energy}% race energy</b></small>` : ''}<small class="${kind}">${f.saves > 0 ? `Saves ${f.saves} seconds` : `Slows you by ${-f.saves} seconds`}</small><small>${r.fuel[f.id] ? 'Ready for the next race' : f.cost + ' points'}</small></button>`,
          )
          .join('')}</div></div>`,
    )
    .join('')}`,
    shoes:
      () => `<div class="shelf"><h2>Carbon shoes</h2><p class="small">Buy them in order. Each pair is faster than the last, and you keep your colour and design.</p><div class="items">${SHOES.slice(
        1,
      )
        .map((s, i) => {
          const n = i + 1,
            has = r.tier >= n;
          return `<button data-k="shoe" data-id="${n}" aria-pressed="${r.tier === n}" ${has || n !== r.tier + 1 || r.pts < s.cost ? 'disabled' : ''}>${shoePic(n, r.shoe, look(r).design)}${s.name}<small>${n > r.tier ? `Saves ${s.saves - SHOES[r.tier].saves} seconds${r.tier ? ' more than your shoes now' : ''}` : n === r.tier ? `Saving you ${s.saves} seconds` : `Saved ${s.saves} seconds`}</small><small>${r.tier === n ? 'Wearing' : has ? 'Upgraded' : s.cost + ' points'}</small></button>`;
        })
        .join('')}</div></div>
  <div class="shelf"><h2>Shoe colours and designs</h2>${
    r.tier
      ? `<p class="small">Colours are free. Designs cost ${DESIGN_COST} points each and are all about style.</p><div class="row" style="gap:14px;padding:4px;margin-bottom:14px">${[...SHOE_COLOURS, ...newColours(r)].map(([h, n]) => `<button class="sw" data-k="colour" data-id="${h}" style="background:${h}" aria-label="${n} shoes" title="${n}" aria-pressed="${r.shoe === h}"></button>`).join('')}</div><div class="items">${DESIGNS.map(
          d => {
            const has = d.id === 'plain' || (r.designs || []).includes(d.id),
              on = (r.design || 'plain') === d.id;
            return `<button data-k="design" data-id="${d.id}" aria-pressed="${on}" ${!has && r.pts < DESIGN_COST ? 'disabled' : ''}>${shoePic(r.tier, r.shoe, d)}${d.name}<small>${on ? 'Wearing' : has ? 'Wear this' : DESIGN_COST + ' points'}</small></button>`;
          },
        ).join('')}</div>`
      : '<p class="small">Buy your first carbon shoes to unlock 12 colours and 8 designs.</p>'
  }</div>`,
    kit: () => `<div class="shelf"><h2>Running vests</h2><p class="small">Swapping your T-shirt for any vest saves ${KIT_SAVES} seconds. After that, it is all about style.</p><div class="items">${kit(VESTS, r.vests, r.vest, 'vest', vestSvg)}</div></div>
  <div class="shelf"><h2>Running shorts</h2><p class="small">Any pair saves ${KIT_SAVES} seconds.</p><div class="items">${kit(SHORTS, r.shorts, r.short, 'short', shortSvg)}</div></div>
  ${[
    ['glass', 'Sunglasses', GLASSES, r.glasses || [], look(r).glasses, r.glassC || EXTRA_COLOURS[0][0]],
    ['hat', 'Hats', HATS, r.hats || [], look(r).hat, r.hatC || EXTRA_COLOURS[2][0]],
  ]
    .map(
      ([k, h, list, own, on, col]) =>
        `<div class="shelf"><h2>${h}</h2><p class="small">${EXTRA_COST} points a style, and every colour is free. All about looking cool, so they save no time. Tap what you are wearing to take it off.</p>${own.length ? `<div class="row" style="gap:14px;padding:4px;margin-bottom:14px">${[...EXTRA_COLOURS, ...newColours(r)].map(([x, n]) => `<button class="sw" data-k="${k}C" data-id="${x}" style="background:${x}" aria-label="${n} ${h.toLowerCase()}" title="${n}" aria-pressed="${col === x}"></button>`).join('')}</div>` : ''}<div class="items">${list
          .map(([id, n]) => {
            const has = own.includes(id),
              worn = on && on.style === id;
            return `<button data-k="${k}" data-id="${id}" aria-pressed="${!!worn}" ${!has && r.pts < EXTRA_COST ? 'disabled' : ''}>${wearPic(k, id, col, look(r).skin || '#e8b48c')}${n}<small>${worn ? 'Wearing. Tap to take off' : has ? 'Wear this' : EXTRA_COST + ' points'}</small></button>`;
          })
          .join('')}</div></div>`,
    )
    .join('')}`,
    prizes: () => `${streakShelf(r)}
  <div class="shelf"><h2>Award vests</h2><p class="small">These cannot be bought. Win each one, with its medal, by breaking the time.</p><div class="items">${AWARDS.filter(
    a => !a.kit,
  )
    .map(a => {
      const v = a.vest,
        has = wonBy(r, a),
        on = r.vest === v.id;
      return `<button data-k="vest" data-id="${v.id}" aria-pressed="${on}" ${has ? '' : 'disabled'}>${vestSvg(v)}${v.name}<small>${on ? 'Wearing' : has ? 'Wear this' : `Break ${minutes(a.n)} to win`}</small></button>`;
    })
    .join('')}</div></div>
  <div class="shelf"><h2>Champion outfits</h2><p class="small">Finishing the ultra marathon, the Kenya camp, the two-hour marathon or the Oregon 1500m wins a whole outfit.${[
    ...LAUNCHES,
  ]
    .reverse()
    .map(k => (IS_OPEN[k] ? ` So does ${CHALLENGE[k].launch.outfit}.` : ''))
    .join(
      '',
    )} So does an Olympic or a European cross country medal, and so does every award from 17 minutes down. Wear it all, or mix and match the pieces.</p>${PRIZES.filter(
    a => !a.master && !hiddenYet(trophyOf(a)),
  )
    .map(prizeRow)
    .join('')}</div>
  <div class="shelf"><h2>Master outfits</h2><p class="small">There is one to win in the master level of every challenge. The master level opens when you have finished the challenge itself, and all ${ELITE.max} blocks of each kind of training.</p>${MASTER_PRIZES.filter(
    a => !hiddenYet(a.master),
  )
    .map(prizeRow)
    .join('')}</div>`,
  };
  $('shelves').innerHTML = shelf[shopTabs.open]();
  $('shopPts').textContent = `${plural(r.pts, 'point')} to spend`;
  shopTabs.draw();
  $('shelves').setAttribute('aria-labelledby', 'tab-' + shopTabs.open);
  if (shopTabs.open === 'race')
    PACERS.forEach((f, i) => {
      const { c: x, w } = fit($('cv-' + f.id), 190);
      drawRunner(x, w / 2 + 8, 183, 0.82, 0.75, PACER_LOOKS[f.id]);
    });
  jog($('shopCv'), r, c.id, 2.2);
};
/* the page of one challenge comes to the top of the screen, under the tabs */
export const showChosen = () => {
  const el = $('ch-' + chosen);
  if (!el) return;
  el.scrollIntoView({ block: 'start' });
  el.focus({ preventScroll: true });
};
/* back to the list. Gives the challenge that was open. */
const closeChosen = () => {
  const was = chosen;
  choose('');
  shop();
  return was;
};
$('shelves').onclick = e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const r = me(),
    { k, id } = b.dataset,
    pay = n => r.pts >= n && ((r.pts -= n), true);
  if (k === 'chal') {
    choose(id);
    shop();
    return showChosen();
  }
  if (k === 'chalBack') {
    const was = $('shelves').querySelector(`[data-id="${closeChosen()}"]`);
    was.scrollIntoView({ block: 'center' });
    return was.focus({ preventScroll: true });
  }
  if (k === 'master') return openMaster(id);
  if (CHALLENGE[k]) return PLAY[k].start(false);
  if (k === 'train' && OWED[id]) return openTrack(false, id);
  let ok = true,
    buy = true;
  if (k === 'train') {
    keepOld(r);
    ok = r.train[id] < topOf(r.train) && pay(TRAIN_COST) && !!++r.train[id];
    if (ok) (r.log = r.log || []).push([id, r.rounds]);
  }
  if (k === 'shoe') ok = +id === r.tier + 1 && pay(SHOES[id].cost) && !!(r.tier = +id);
  if (k === 'glassC' || k === 'hatC') {
    r[k] = id;
    buy = false;
  }
  if (k === 'glass' || k === 'hat') {
    const bag = k === 'hat' ? 'hats' : 'glasses',
      own = (r[bag] = r[bag] || []);
    if (own.includes(id)) {
      r[k] = r[k] === id ? null : id;
      buy = false;
    } else if ((ok = pay(EXTRA_COST))) {
      own.push(id);
      r[k] = id;
    }
  }
  if (k === 'prize') {
    const [n, part] = id.split(':'),
      a = PRIZES.find(x => String(x.n) === n);
    if (!a || !hasPrize(r, a)) return;
    if (part === 'all') wearAll(r, a);
    else {
      const p = pieceOf(a, part).id;
      r[part] = r[part] === p && part !== 'vest' && part !== 'short' ? null : p;
    }
    buy = false;
  }
  if (k === 'streak') {
    const q = STREAK.gifts.find(x => x.id === id);
    if (!q || q.slot === 'colour' || !hasGift(r, q)) return;
    putOn(r, q);
    buy = false;
  }
  if (k === 'colour') {
    r.shoe = id;
    buy = false;
  }
  if (k === 'fuel') {
    const f = FUEL.find(x => x.id === id);
    if (r.fuel[id]) {
      delete r.fuel[id];
      r.pts += f.cost;
      buy = false;
    } else {
      const had = f.kind === 'pacer' && pacerOf(r.fuel);
      if (had && r.pts + had.cost >= f.cost) {
        delete r.fuel[had.id];
        r.pts += had.cost;
      }
      ok = pay(f.cost) && (r.fuel[id] = 1);
    }
  }
  if (k === 'design') {
    r.designs = r.designs || [];
    if (id === 'plain' || r.designs.includes(id)) {
      r.design = id;
      buy = false;
    } else if ((ok = pay(DESIGN_COST))) {
      r.designs.push(id);
      r.design = id;
    }
  }
  if (k === 'vest' && AWARDS.some(a => a.vest.id === id)) {
    if (!won(r).some(a => a.vest.id === id)) return;
    r.vest = id;
    buy = false;
  } else if (k === 'vest' || k === 'short') {
    const own = r[k === 'vest' ? 'vests' : 'shorts'];
    if (own.includes(id)) {
      r[k] = id;
      buy = false;
    } else if ((ok = pay(KIT_COST))) {
      own.push(id);
      r[k] = id;
    }
  }
  if (!ok) return;
  beep(buy ? [784, 988, 1175] : [784]);
  save(r);
  const y = scrollY;
  shop();
  scrollTo(0, y);
  const n = $('shelves').querySelector(`[data-k="${k}"][data-id="${id}"]`);
  if (n) n.focus({ preventScroll: true });
};
$('toRace').onclick = () => {
  const r = me();
  if (r.ready) return go('plan');
  go('home');
  $('start').click();
};

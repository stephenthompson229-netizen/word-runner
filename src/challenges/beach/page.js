/* THE WOBBLY BEACH RUN, for everybody
   Hold and let go of four buttons to move the legs. The run ends when the body or the head touches the sand. The physics (makeBeach) and the drawing are in beach.js.
   r.beach: 1 once it has been paid for. r.beachTop: the best distance, in centimetres. r.beachRuns: how many tries. */
import { $, esc, mmss, plural, secsWord } from '../../core/tools.js';
import { S, me, save } from '../../core/save.js';
import { best, fitness, pacerOf, profileOf } from '../../core/fitness.js';
import { beaten, nextAward, nextRecord, recName, secs } from '../../core/awards.js';
import { look } from '../../core/looks.js';
import { box, calm, fit, rnd } from '../../drawing/art.js';
import { beep } from '../../sound/sound.js';
import { hushBand, keepPlaying, songBar, songLen } from '../../sound/bands.js';
import { tapeStart, warmUp } from '../../sound/voices.js';
import { PARKSONGS } from '../../sound/tunes.js';
import { copyCode, readyShare } from '../../online/codes.js';
import { animate, frame, go, running, session, setFrame, setSession, view } from '../../pages/moving.js';
import { collect } from '../../pages/finale.js';
import { showPic } from '../../sessions/session.js';
import { masterEnd } from '../master/page.js';
import { TICK, chBuilds, chNeeds, chPic, chTable } from '../needs.js';
import { BEACH_PM, beachPic, beachShell, drawBeach, drawBeachRun, makeBeach } from './race.js';
import { OLY_TEXT } from '../olympic/race.js';

export const beachM = cm => `${(Math.floor(cm / 10) / 10).toFixed(1)} metres`,
  beachRow = r =>
    BEACH.shells
      .map(([m, name], i) => {
        const on = (r.beachTop || 0) >= m * 100;
        return `<span class="${on ? 'on' : ''}">${beachShell(i, on)}<small>${m}m</small></span>`;
      })
      .join('');
const beachBoard = (now, id) => {
  const list = Object.values(S.runners)
    .filter(q => q.beachTop && !q.friend)
    .sort((a, b) => b.beachTop - a.beachTop)
    .slice(0, 8);
  return list.length > 1
    ? `<h3 style="margin:16px 0 6px">Furthest on this device</h3><table class="olyTable">${list.map((q, i) => `<tr${q.id === id ? ' class="mine"' : ''}><td>${i + 1}</td><td>${esc(q.name)}</td><td class="t">${(Math.floor(q.beachTop / 10) / 10).toFixed(1)}m</td></tr>`).join('')}</table>`
    : '';
};
export const beachShelf = r => {
  const T = BEACH,
    did = !!r.beach,
    q = {
      id: 'beach',
      open: true,
      did,
      cost: T.cost,
      rule: '',
      goals: [],
      pass: [`${TICK} Yours`, 'Run as often as you like'],
    };
  return `<div class="shelf"><h2>Wobbly beach run</h2><p class="small">Open to everybody! How far can you run along the beach without falling over? You move each part of the legs yourself, so even one step is harder than it sounds.</p>${chBuilds(r, 'beach')}${chNeeds(r, q)}<div class="items"><button class="whole" data-k="beach" data-id="beach" ${did || r.pts >= T.cost ? '' : 'disabled'}>${chPic(r, q, beachPic())}${did ? 'Run on the beach' : 'Try the wobbly beach run'}<small>Your score is how far you get. Each shell makes you a little fitter. Win one at ${T.shells
    .map(x => x[0])
    .join(', ')
    .replace(
      /, (\d+)$/,
      ' and $1',
    )} metres.</small>${r.beachTop ? `<small class="good"><b>Your best: ${beachM(r.beachTop)}</b></small>` : ''}<span class="shells">${beachRow(r)}</span><small>${did ? 'Free' : T.cost + ' points once, and then every run is free'}</small></button></div></div>`;
};
export const openBeach = practice => {
  const r = me();
  if (!r || (!practice && !r.beach && r.pts < BEACH.cost)) return;
  const g = { practice, kind: 'beach', id: r.id };
  go('home');
  setSession(g);
  go('track');
};
const BEACH_KEYS = { Q: 'beQ', W: 'beW', O: 'beO', P: 'beP' };
export const beachBrief = (g, r) => {
  const T = BEACH;
  $('trCv').setAttribute('aria-label', 'Your runner wobbling along a sunny beach');
  $('trH').textContent = g.practice ? 'Wobbly beach run practice' : 'Wobbly beach run';
  $('trWhere').textContent = r.beachTop ? `Best: ${beachM(r.beachTop)}` : 'The seaside';
  $('trShout').textContent = 'The sun is out, the sea is calm, and the sand is very soft to land on.';
  $('trPad').hidden = $('trStop').hidden = $('trEnd').hidden = true;
  $('trCard').hidden = false;
  $('trCard').innerHTML =
    `<h2>How far can you get?</h2><p style="margin:6px 0 12px">These legs do nothing by themselves. <b>Hold</b> a button to move part of a leg, and let go to stop. If your body or your head touches the sand, the run is over. It also ends if you stop moving forward for ${T.stall.end} seconds, or go backwards. Your furthest point still counts.</p>${chBuilds(r, 'beach', g.practice)}
    <div class="beHow"><div><kbd>Q</kbd><span><b>Right thigh forward</b><small>and the left one back</small></span></div><div><kbd>W</kbd><span><b>Left thigh forward</b><small>and the right one back</small></span></div><div><kbd>O</kbd><span><b>Bend the right knee</b><small>and straighten the left</small></span></div><div><kbd>P</kbd><span><b>Bend the left knee</b><small>and straighten the right</small></span></div></div>
    <div class="how" style="margin-top:14px"><p><b>The secret of running</b></p><ol style="margin:6px 0 0 20px"><li>Hold <b>W and O together</b>.</li><li>When that foot lands, let go, and hold <b>Q and P together</b>.</li><li>Keep swapping, slowly and steadily. Mashing the buttons makes you fall.</li></ol><p style="margin-top:10px">The music helps: there is one drum beat for each swap.<span class="byKey"> On a keyboard, use the real Q, W, O and P keys.</span></p></div>
    <p style="margin-top:12px"><b>Shells to win:</b> each one gives you a quarter of the boost.</p><div class="shells">${beachRow(r)}</div><p style="margin-top:12px">${g.practice ? 'This is practice. It is free, and your distance is not saved.' : r.beach ? 'Every run is free.' : `It costs ${T.cost} points once, and after that every run is free.`}</p>
    <div class="row" style="margin-top:16px"><button class="go" id="trGo" style="min-height:54px;font-size:19px">${g.practice || r.beach ? 'On to the sand' : `On to the sand for ${T.cost} points`}</button><button id="trBack">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div><p class="small" style="margin-top:14px">The controls are inspired by QWOP, a famous game made by Bennett Foddy in 2008. This version is our own, and he is not connected with it.</p>`;
  $('trBack').onclick = () => go(g.practice ? 'settings' : 'shop');
  $('trGo').onclick = () => runBeach(g);
  warmUp('race-beach');
  const lk = look(r),
    e = makeBeach();
  animate(t => {
    const { c, w } = fit($('trCv'));
    drawBeach(c, w, (-w * 0.36) / BEACH_PM, t, 0, (r.beachTop || 0) / 100);
    drawBeachRun(c, w, (-w * 0.36) / BEACH_PM, e, lk, t, [], -1);
  });
};
const runBeach = g => {
  const r = me(),
    T = BEACH;
  if (g !== session || !r) return;
  if (!g.practice && !g.master && !r.beach) {
    if (r.pts < T.cost) return go('shop');
    r.pts -= T.cost;
    r.beach = 1;
    save(r);
  }
  cancelAnimationFrame(frame);
  const e = (g.e = makeBeach()),
    lk = look(r),
    song = PARKSONGS.beach,
    prints = [],
    best = (g.master ? r.train.beach2s || 0 : r.beachTop || 0) / 100;
  let was = 0,
    t = 0,
    going = false,
    cam = 0,
    fell = -1,
    shell = T.shells.filter(x => best >= x[0]).length,
    passed = best < 1,
    said = '',
    party = -9;
  g.over = false;
  g.live = true;
  const say = s => {
    if (s !== said) $('trShout').textContent = said = s;
  };
  $('trCard').hidden = $('trEnd').hidden = true;
  $('bePad').hidden = $('trStop').hidden = false;
  $('trStop').textContent = 'Stop and keep my distance';
  Object.values(BEACH_KEYS).forEach(id => $(id).classList.remove('down'));
  $('bePad').focus({ preventScroll: true });
  showPic();
  say('Hold W and O together to start.');
  g.hold = (k, on) => {
    if (e.over) return;
    e.keys[k] = on;
    $(BEACH_KEYS[k]).classList.toggle('down', on);
    if (on && !going) {
      going = true;
      tapeStart('race-beach', true);
    }
  };
  g.peek = () => ({ t: e.t, far: e.far, over: e.over, going });
  const tick = now => {
    if (g !== session || g.over) return;
    const dt = was ? Math.min(0.05, (now - was) / 1000) : 0;
    was = now;
    t += dt;
    if (going) e.step(dt);
    while (e.news.length) {
      const [n, x, k] = e.news.shift();
      if (n === 'step') {
        prints.push([x, k]);
        if (prints.length > 60) prints.shift();
        beep([k ? 150 : 130], 'sine', 0.04);
      } else {
        fell = 0;
        e.flop = true;
        e.keys = { Q: false, W: false, O: false, P: false };
        e.joints.forEach(j => {
          j.power *= 0.08;
        });
        Object.values(BEACH_KEYS).forEach(id => $(id).classList.remove('down'));
        hushBand(0.15);
        beep([330, 262, 196, 131], 'triangle', 0.13);
        say(
          { head: 'Face first into the sand!', back: 'Flat out on the beach!', seat: 'Bump! Right on the bottom!' }[
            e.how
          ],
        );
      }
    }
    const far = Math.max(0, e.over ? e.where : e.far);
    if (!e.over) {
      const next = T.shells[shell];
      if (next && far >= next[0]) {
        shell++;
        party = t;
        beep([659, 784, 1047, 1319], 'triangle', 0.12);
        say(
          g.practice
            ? `${next[0]} metres! In the shop, that wins the ${next[1].toLowerCase()}.`
            : `${next[0]} metres! You win the ${next[1].toLowerCase()}!`,
        );
      } else if (!passed && far > best) {
        passed = true;
        party = t;
        beep([784, 1047], 'triangle', 0.12);
        say('A new best! Keep going!');
      } else if (t - party > 2.4 && going)
        say(
          e.t < 3
            ? 'When that foot lands, swap to Q and P.'
            : far > 20
              ? 'Look at you go! Slow and steady.'
              : 'W and O. Then Q and P. Slow and steady.',
        );
    }
    {
      const z = going ? e.stuck() : '';
      if (z === 'warn') {
        if (!said.startsWith('Keep moving')) beep([392, 392], 'triangle', 0.08);
        say('Keep moving forward, or the run will end!');
      } else if (z) {
        g.over = true;
        beep([330, 262], 'triangle', 0.14);
        say(
          z === 'back'
            ? 'You are going backwards! That is the end of the run.'
            : 'You have stopped! That is the end of the run.',
        );
        return beachEnd(g, Math.round(e.best * 100), z);
      }
    }
    if (fell >= 0) {
      fell += dt;
      if (fell > 2.1) {
        g.over = true;
        return beachEnd(g, Math.round(e.where * 100));
      }
    } else if (going) keepPlaying('song', e.t, songLen(song), 9000, 0.5, songBar('beach'));
    const { c, w } = fit($('trCv')),
      goal = Math.max(-0.6, e.far) - (w * 0.36) / BEACH_PM;
    cam = was && cam ? cam + (goal - cam) * Math.min(1, dt * 7) : goal;
    drawBeach(c, w, cam, t, Math.min(1, Math.max(0, far - 60) / 60), best);
    drawBeachRun(c, w, cam, e, lk, t, prints, fell);
    if (t - party < 2.2 && party > 0)
      for (let i = 0; i < 60; i++) {
        const k = t - party,
          y = rnd(i) * 200 - 160 + k * (150 + rnd(i + 3) * 120);
        c.save();
        c.translate(rnd(i + 20) * w, y);
        c.rotate(k * 5 + i);
        box(c, -4, -2, 8, 4, ['#ff4f9a', '#ffd23d', '#5fe0ff', '#eaff3d'][i % 4]);
        c.restore();
      }
    box(c, w - 134, 10, 124, 60, '#150a1be0', 12);
    OLY_TEXT(c, `${far.toFixed(1)}m`, w - 72, 44, 38, passed && far > 1 ? '#ffd23d' : '#fff', 112);
    OLY_TEXT(
      c,
      T.shells[shell]
        ? `${g.master ? 'get to' : 'next shell'} ${T.shells[shell][0]}m`
        : g.master
          ? 'trophy won!'
          : 'all shells won!',
      w - 72,
      62,
      15,
      '#eaff3d',
      112,
    );
    setFrame(requestAnimationFrame(tick));
  };
  setFrame(requestAnimationFrame(tick));
};
const beachEnd = (g, cm, stopped) => {
  if (g.master) return masterEnd(g, false, cm);
  hushBand();
  g.live = false;
  const r = S.runners[g.id];
  if (!r) return;
  const T = BEACH,
    old = r.beachTop || 0,
    fresh = cm > old,
    won = g.practice ? [] : T.shells.filter(x => cm >= x[0] * 100 && old < x[0] * 100),
    next = T.shells.find(x => Math.max(old, cm) < x[0] * 100),
    p = profileOf(r),
    el = $('trEnd');
  if (!g.practice) {
    r.beachRuns = Math.min(1e6, (r.beachRuns || 0) + 1);
    if (fresh) r.beachTop = cm;
    save(r);
  }
  $('bePad').hidden = $('trStop').hidden = true;
  const tip =
    cm < 300
      ? 'Hold W and O together, and wait. When the foot lands, let go and hold Q and P.'
      : cm < 1500
        ? 'Listen for the drum, and swap legs once on every beat. Always press the two buttons together.'
        : 'You have the rhythm! It gets wobblier the further you go, so keep every swap the same length.';
  el.innerHTML = `<h2>${stopped ? (fresh && old && !g.practice ? 'A new best!' : { still: 'You came to a stop', back: 'You were going backwards!' }[stopped] || 'Still standing!') : cm < 100 ? 'Oops! That was quick' : fresh && old && !g.practice ? 'A new best!' : cm >= 10000 ? 'Incredible! King of the beach!' : cm >= 5000 ? 'What a run!' : cm >= 2000 ? 'Brilliant running!' : cm >= 500 ? 'You are running!' : 'Down you go!'}</h2><p>${esc(r.name)} ran</p><div class="big time">${beachM(cm)}</div><p>${g.practice ? '<b>That was practice, so nothing has been saved.</b>' : `${fresh ? (old ? `That beats your old best of ${beachM(old)}.` : 'That is your first distance on the board.') : `Your best is ${beachM(r.beachTop)}.`} You have had ${plural(r.beachRuns, 'run')}.`}</p>${won.length ? `<div class="rec"><h3>${won.length > 1 ? 'New shells!' : 'A new shell!'}</h3><div class="shells">${won.map(x => `<span class="on">${beachShell(T.shells.indexOf(x), true)}<small>${x[1]}</small></span>`).join('')}</div>${chTable(p, r)}<p>Running on sand has made you ${secsWord(p.T - fitness(r))} faster in every race.</p></div>` : ''}${next ? `<p>Next: the ${next[1].toLowerCase()} at ${next[0]} metres.</p>` : '<p><b>You have won every shell on the beach!</b></p>'}<p><b>Tip:</b> ${tip}</p><div class="row" style="justify-content:center"><button class="go" id="trAgain" style="min-height:54px;font-size:19px">Run again</button><button id="trHow">How to run</button><button id="trOut">${g.practice ? 'Back to settings' : 'Back to the shop'}</button></div>${beachBoard(cm, r.id)}`;
  el.style.pointerEvents = 'none';
  setTimeout(() => (el.style.pointerEvents = ''), 600);
  el.hidden = false;
  if (!g.practice && ((fresh && old) || won.length)) beep([523, 659, 784, 1047]);
  el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  if (r.beachTop) $('trWhere').textContent = `Best: ${beachM(r.beachTop)}`;
  $('trAgain').onclick = () => runBeach(g);
  $('trHow').onclick = () => openBeach(g.practice);
  $('trOut').onclick = () => go(g.practice ? 'settings' : 'shop');
};
/* the four buttons are held down, not tapped, and any number of fingers can be used at once */
const beaching = () =>
  view === 'track' && session && session.kind === 'beach' && session.live && !session.over ? session : null;
for (const [k, id] of Object.entries(BEACH_KEYS)) {
  const b = $(id),
    set = on => {
      const g = beaching();
      if (g) g.hold(k, on);
    };
  b.onpointerdown = e => {
    if (e.button) return;
    e.preventDefault();
    try {
      b.setPointerCapture(e.pointerId);
    } catch {}
    set(true);
  };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => set(false);
  b.oncontextmenu = e => e.preventDefault();
}
export const beachKeys = e => {
  const g = beaching(),
    k = e.key.toUpperCase();
  if (!g || e.ctrlKey || e.metaKey || e.altKey || !BEACH_KEYS[k]) return;
  e.preventDefault();
  if (!e.repeat) g.hold(k, true);
};
export const beachKeysUp = e => {
  const g = beaching(),
    k = e.key.toUpperCase();
  if (g && BEACH_KEYS[k]) g.hold(k, false);
};
export const letGo = () => {
  const g = beaching();
  if (g)
    Object.keys(BEACH_KEYS).forEach(k => {
      if (g.e.keys[k]) g.hold(k, false);
    });
};

$('trStop').onclick = () => {
  const g = session;
  if (beaching() && g.e.t > 0 && !g.e.over) {
    g.over = true;
    return beachEnd(g, Math.round(g.e.best * 100), 'stop');
  }
  if (g) go(g.practice ? 'settings' : 'shop');
};

/* the congratulations for beating age group records: full details of the fastest one, then any others */
const recordNews = (recs, t) => {
  if (!recs.length) return '';
  const x = recs[0],
    nx = nextRecord(t);
  return `<div class="rec"><h3>World record beaten!</h3><p>Congratulations! You ran faster than the 5k world record for <b>${recName(x)}</b>.</p><dl><div><dt>Your time</dt><dd class="big">${mmss(t)}</dd></div><div><dt>The record</dt><dd class="big">${x.time}</dd></div></dl><p><b>${x.name}</b> of ${x.from} set it in ${x.place}, in ${x.date}, aged ${x.age}. You were ${secs(x.t - t)} faster.</p>${
    recs.length > 1
      ? `<p>You also beat the record for ${recs
          .slice(1)
          .map(y => `${recName(y)} (${y.time})`)
          .join(', ')}.</p>`
      : ''
  }${nx ? `<p><b>Next to chase:</b> ${nx.name}’s ${nx.time}, the record for ${recName(nx)}. Find ${secs(Math.floor(t - nx.t) + 1)} more.</p>` : '<p><b>You have beaten every record on the list!</b></p>'}</div>`;
};
export const showResult = () => {
  const { r, c, t, before, there, award } = running,
    pb = !before || t < before.t,
    cb = there && t < there.t,
    el = $('result'),
    recs = beaten(t).filter(x => !(before && before.t < x.t));
  const msg = !before
    ? 'Your first parkrun is on the board. Now you have a time to beat.'
    : pb
      ? `${mmss(before.t - t)} faster than your old best of ${mmss(before.t)}.`
      : cb
        ? `Your fastest yet at ${c.name}, by ${mmss(there.t - t)}.`
        : `Your personal best is still ${mmss(before.t)}. ${c.hill > 20 ? 'This is a slow course, so that is no surprise.' : 'More training will bring it down.'}`;
  /* when halfway was reached, found by stepping through the pace */
  const { s, swing } = running;
  let h = 0;
  while (s.pace(h) < 0.5) h += 0.001;
  const a = Math.round(t * h),
    b2 = t - a;
  const how =
    swing <= -3
      ? `${s.name} was a smart plan today. It saved you about ${-swing} seconds.`
      : swing >= 3
        ? `${s.name} cost you about ${swing} seconds today. ${s.tip}`
        : `${s.name} made little difference today.`;
  const slow = FUEL.reduce((s, f) => s + (running.fuel[f.id] && f.saves < 0 ? -f.saves : 0), 0);
  const { effort } = running,
    sec = Math.round(Math.abs(effort.adj)),
    tapped = () =>
      effort.sick
        ? `Going much too fast made ${esc(r.name)} sick! Overall, the tapping cost ${sec} seconds.`
        : !effort.count
          ? `Next time, run left, right, left, right to save up to ${RHYTHM.gain} seconds.`
          : effort.adj > 0.5
            ? `Going too fast tired ${esc(r.name)} out and cost ${sec} seconds. Aim for the green zone.`
            : sec
              ? `Your rhythm saved ${sec} ${sec === 1 ? 'second' : 'seconds'}.${sec >= RHYTHM.gain - 1 ? ' Perfect pacing!' : effort.ranOut ? (effort.tank < 1.65 ? ' You ran out of energy. A gel or healthy food gives you more.' : ' You ran out of energy, so try a slightly slower rhythm.') : effort.weary ? ' It would have been more without getting so tired.' : ''}`
              : 'Your tapping made no difference today. Aim for the green zone.';
  el.innerHTML = `<h2>${esc(r.name)} at ${c.name}</h2><div class="big time">${mmss(t)}</div>${pb ? `<div class="big pb">${before ? 'New personal best!' : 'First personal best!'}</div>` : cb ? '<div class="big pb">Course best!</div>' : ''}${recordNews(recs, t)}<p>${msg}</p><p>${how}</p><p class="small">First half ${mmss(a)}, second half ${mmss(b2)}.${Math.abs(a - b2) < 3 ? ' That is an even split.' : a < b2 ? ' That is a positive split: the second half was slower.' : ' That is a negative split: the second half was faster.'}</p>${pacerOf(running.fuel) ? `<p>${pacerOf(running.fuel).name} paced you brilliantly and saved you about ${Math.round(pacerOf(running.fuel).saves + running.spared)} seconds.</p>` : ''}<p>${tapped()}</p>${slow ? `<p class="small">Junk food cost you about ${slow} seconds.</p>` : ''}${award.length ? `<p><b>${t < award[award.length - 1].t ? `You broke ${minutes(award[award.length - 1].n)}!` : `There are new awards in the game, and your best of ${mmss(best(r.races).t)} has already won ${award.length > 1 ? 'some' : 'one'}!`}</b> ${award.length > 1 ? `${award.length} medals and new kit are` : award[0].kit ? `A medal and the whole ${award[0].outfit} outfit are` : 'A medal and a new vest are'} waiting for you.</p>` : ''}${nextAward(r) ? `<p class="small">${mmss(Math.min(t, best(r.races).t) - nextAward(r).t + 1)} to find before the sub ${shortTime(nextAward(r).n)} award.</p>` : ''}<div class="row" style="justify-content:center"><button class="go" id="again">${award.length ? `Collect your ${award.length > 1 ? 'awards' : 'award'}` : `Start round ${r.rounds + 1}`}</button><button id="copyRes">Share with friends</button><button id="toBoard">See the leaderboard</button></div><p id="copyResMsg" role="status" class="small"></p>`;
  /* somebody still tapping at the finish must not press a button by mistake */
  el.style.pointerEvents = 'none';
  setTimeout(() => (el.style.pointerEvents = ''), 1000);
  el.hidden = false;
  beep(pb ? [523, 659, 784, 1047, 1319] : [523, 659]);
  el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  $('again').onclick = () => {
    if (collect()) return;
    go('home');
    $('start').click();
  };
  $('toBoard').onclick = () => go('board');
  $('copyRes').onclick = () => copyCode($('copyResMsg'));
  readyShare();
  /* the award show covers this page, so with a record to read about it waits for the button */
  const mine = running;
  if (award.length && !recs.length)
    setTimeout(() => {
      if (view === 'race' && running === mine) collect();
    }, 3200);
};

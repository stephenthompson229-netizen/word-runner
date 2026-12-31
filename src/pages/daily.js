/* THE DAILY QUIZ RACE
   Who has got the most questions right first time today. Everybody's counts come from the online store (wr_days), and runners on this device are counted at once.
   dayGot: runner id -> { name, days: { day: [right, answered] } } */
import { $, esc, plural } from '../core/tools.js';
import { S, dirty, local, me } from '../core/save.js';
import { joinDays, today } from '../core/saves.js';
import { cloudOn, rpc } from '../online/saving.js';
import { FID, boardAll } from '../online/shared.js';
import { faceBit } from '../online/photos.js';
import { RULES, setDayPicked } from '../online/rules.js';
import { LINK, listed, sendBackup } from '../online/backup.js';
import { go, view } from './moving.js';
import { goQuiz, toQuiz } from './today.js';
import { makeTabs } from './tabs.js';
import { nameTap } from './person.js';
import { olyNth } from '../challenges/olympic/race.js';

export let dayGot = {},
  dayAt = 0;
export const DAY_WAYS = [
    ['0', 'Today'],
    ['1', 'Yesterday'],
    ['7', 'Last 7 days'],
  ],
  dayTabs = makeTabs(
    'dayTabs',
    'dtab',
    DAY_WAYS,
    () => 'dayList',
    () => {
      setDayPicked(true);
      dayDraw();
    },
    'dayCard',
  );
const dayRows = way => {
  const t = today(),
    days = way === '7' ? [0, 1, 2, 3, 4, 5, 6].map(i => t - i) : [t - +way],
    all = new Map(Object.entries(dayGot).map(([id, x]) => [id, x]));
  for (const r of Object.values(S.runners)) {
    if (r.hide && r.id !== S.active) all.delete(r.id);
    else all.set(r.id, { name: r.name, days: joinDays(r.dq, (dayGot[r.id] || {}).days) });
  }
  return [...all]
    .map(([id, x]) => {
      const [ok, n] = days.reduce(
        (a, d) => {
          const v = x.days[d] || [0, 0];
          return [a[0] + v[0], a[1] + v[1]];
        },
        [0, 0],
      );
      return { id, name: x.name, ok, n };
    })
    .filter(x => x.n)
    .sort((a, b) => b.ok - a.ok || a.n - b.n || a.name.localeCompare(b.name))
    .map((x, i, l) => ({ ...x, place: 1 + l.filter(y => y.ok > x.ok).length }));
};
const dayMine = r => dayRows('0').find(x => x.id === r.id) || { ok: 0, n: 0, place: 0 };
/* how this runner is doing, and what to aim for next */
export const dayWords = r => {
  const rows = dayRows('0'),
    x = dayMine(r),
    others = rows.filter(y => y.id !== r.id),
    up = others.filter(y => y.ok > x.ok).pop(),
    level = others.filter(y => y.ok === x.ok),
    down = others.find(y => y.ok < x.ok);
  if (!x.ok)
    return up
      ? `${esc(up.name)} is next above you, with ${up.ok} right. Answer ${plural(up.ok + 1, 'question')} right first time to go past.`
      : 'Nobody has a question right yet today. Be the first!';
  const you = `<b>You have ${x.ok} right today.</b> `;
  if (up) return `${you}You are ${olyNth(x.place)}. Get ${up.ok - x.ok + 1} more to pass ${esc(up.name)}!`;
  if (level.length)
    return `${you}You share the lead with ${esc(listed(level.map(y => y.name)))}. One more puts you in front!`;
  return `${you}${down ? `You are in the lead, ${x.ok - down.ok} ahead of ${esc(down.name)}!` : 'You are in the lead. Share it to get others to join in!'}`;
};
const dayList = (rows, top) => {
  const most = Math.max(1, ...rows.map(x => x.ok)),
    pages = new Set(
      boardAll()
        .filter(r => !r.real && r.races.length)
        .map(r => r.fid || r.id),
    );
  return `<ol class="race">${rows
    .slice(0, top)
    .map(
      x =>
        `<li class="${x.id === S.active ? 'me' : ''}"><i class="p${x.place}">${x.place}</i>${faceBit(x)}<span><b>${pages.has(x.id) ? nameTap({ id: x.id, name: x.name }) : esc(x.name)}</b><span class="meter"><i style="width:${(x.ok / most) * 100}%"></i></span></span><span class="n"><b>${x.ok}</b><small>of ${x.n}</small></span></li>`,
    )
    .join('')}</ol>`;
};
export const dayDraw = () => {
  dayTabs.draw();
  const way = dayTabs.open,
    rows = dayRows(way),
    r = me();
  $('dayMe').innerHTML =
    way !== '0'
      ? rows.length
        ? (l =>
            `<b>${esc(listed(l.map(x => x.name)))} ${l.length > 1 ? 'shared the win' : way === '1' ? 'won yesterday' : 'leads the last 7 days'}, with ${rows[0].ok} right!</b>`)(
            rows.filter(x => x.place === 1),
          )
        : ''
      : r
        ? dayWords(r)
        : 'Who can get the most questions right today?';
  $('dayList').innerHTML = rows.length
    ? dayList(rows, 100)
    : `<p>${way === '1' ? 'Nobody answered any questions yesterday.' : 'Nobody has started yet. Answer some questions to go first!'}</p>`;
  $('dayGo').textContent = r ? toQuiz(r) : 'Join in';
  $('dayNew').hidden = !!r;
  $('dayShare').textContent = way === '0' ? 'Share today’s race' : 'Share these results';
};
export const dayCard = r => {
  const rows = dayRows('0'),
    y = dayRows('1').filter(x => x.place === 1 && x.ok);
  $('homeDay').innerHTML =
    `<h2>Today’s quiz race</h2><p>${dayWords(r)}</p>${rows.length ? dayList(rows, 3) : ''}${y.length ? `<p class="small">Yesterday’s winner: <b>${esc(listed(y.map(x => x.name)))}</b>, with ${y[0].ok} right.</p>` : ''}<div class="row"><button id="homeDayGo">See everybody</button><button id="homeDayShare">Share it</button></div><p role="status" class="small" id="homeDayMsg"></p>`;
  $('homeDayGo').onclick = openDay;
  $('homeDayShare').onclick = () => shareDay($('homeDayMsg'));
};
export const openDay = () => {
  if (!RULES.board.race) return go('board');
  dayTabs.open = '0';
  setDayPicked(true);
  if (view !== 'board') go('board');
  else dayDraw();
  $('dayCard').scrollIntoView();
  $('dayCard').focus({ preventScroll: true });
};
export const readDays = async () => {
  if (!cloudOn || Date.now() - dayAt < 8000) return;
  dayAt = Date.now();
  try {
    const got = await rpc('wr_days', { p_day: today() });
    if (!Array.isArray(got)) return;
    dayGot = Object.fromEntries(
      got
        .filter(x => Array.isArray(x) && FID.test(x[0]) && typeof x[1] === 'string' && x[1].trim())
        .map(x => [x[0], { name: x[1].trim().slice(0, 16), days: joinDays(x[2]) }]),
    );
    /* the store may know about more of today than this device: questions answered before the race began, or on another device */
    for (const r of Object.values(S.runners))
      if (dayGot[r.id] && !dirty.has(r.id)) {
        const all = joinDays(r.dq, dayGot[r.id].days);
        if (JSON.stringify(all) !== JSON.stringify(joinDays(r.dq))) {
          r.dq = all;
          local();
        }
      }
    if (view === 'board') dayDraw();
    if (view === 'home' && me()) dayCard(me());
    if (view === 'sum' && me()) $('sumDay').querySelector('p').innerHTML = dayWords(me());
  } catch {
    dayAt = 0;
  }
};
/* a message for the family group. The link opens the live race. */
const dayText = way => {
  const rows = dayRows(way),
    t = today() - (way === '1' ? 1 : 0),
    date = new Date(t * 864e5).toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    }),
    r = me(),
    x = way === '0' && r && rows.find(y => y.id === r.id),
    lead = rows[0];
  return `${way === '7' ? 'Word Runner quiz race: the last 7 days' : `Word Runner quiz race: ${date}`}\nQuestions right first time\n\n${
    rows.length
      ? rows
          .slice(0, 15)
          .map(y => `${['🥇', '🥈', '🥉'][y.place - 1] || `${y.place}.`} ${y.name}: ${y.ok}`)
          .join('\n')
      : 'Nobody has started yet!'
  }\n\n${way === '1' && lead ? 'A new race has started today. Can you win it?' : x && x.place > 1 ? `${r.name} needs ${plural(lead.ok - x.ok + 1, 'more right answer')} to take the lead!` : lead ? `Can anybody catch ${lead.name}?` : 'Can you go first?'}\nSee it live: ${LINK}#today`;
};
export const shareDay = async (out, way = '0') => {
  const f = $('dayOut');
  f.value = dayText(way);
  f.hidden = true;
  await sendBackup(f, out, 'Shared.', [], () => {
    if (view !== 'board') openDay();
    return $('dayMsg');
  });
};
$('dayShare').onclick = () => shareDay($('dayMsg'), dayTabs.open);
$('dayGo').onclick = () => goQuiz();

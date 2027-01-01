/* THE LEADERBOARD AT THE END OF A CHALLENGE, and where this try goes on it. It is the same board as on the Leaderboard page, in the same order, but only the top of it and the part around this runner. */
import { $, esc } from '../core/tools.js';
import { S } from '../core/save.js';
import { cloudOn } from '../online/saving.js';
import { faceBit } from '../online/photos.js';
import { chalKnown, chalPeople, readChal } from '../pages/challenges.js';
import { masterBoard } from './master/page.js';
import { olyNth } from './olympic/race.js';
import { chalOf } from './play.js';

/* goes on the page of results: the words above the buttons, and the table under them, so that the buttons do not move when it arrives */
export const PLACE = '<p id="trPlace" role="status"></p>';
export const BOARD = '<div id="trBoard"></div>';

const draw = (g, c, tried, late) => {
  const line = r => {
      const s = c.did(r) ? 0 : c.part(r) ? 1 : 2;
      return { r, s, n: s < 2 ? c.rank(r) : 0 };
    },
    ahead = (a, b) => a.s < b.s || (a.s === b.s && a.n < b.n),
    people = chalPeople().filter(r => r.id !== g.id),
    rows = [S.runners[g.id], ...people].map(line).filter(x => x.s < 2),
    mine = rows.find(x => x.r.id === g.id),
    now = tried && line({ races: [], ...tried }),
    on = now && now.s < 2,
    best = on && !g.practice && mine && !ahead(mine, now),
    /* this try is measured against everybody else, and not against the runner's own best */
    place = x => 1 + rows.filter(o => !(x === now && o === mine) && ahead(o, x)).length,
    nth = x => `<b>${olyNth(place(x))}</b>`,
    all = `${rows.length}`,
    still = mine ? `Your best ${on ? 'keeps' : 'still puts'} you ${nth(mine)} of ${all}.` : '';
  $('trPlace').innerHTML =
    (best || (!now && mine)
      ? rows.length < 2
        ? 'You are the first on the leaderboard!'
        : place(mine) === 1
          ? `You are <b>top of the leaderboard</b>, out of ${all}!`
          : `${now ? 'This try puts' : 'Your best puts'} you ${nth(mine)} of ${all} on the leaderboard.`
      : on
        ? `${g.practice ? 'In the real one' : 'On its own'}, this try would be ${nth(now)} on the leaderboard. ${still}`
        : mine
          ? `This try is not on the leaderboard. ${still}`
          : rows.length
            ? `You are not on the leaderboard yet. ${rows.length === 1 ? 'One runner is' : `${all} runners are`}, so have another go!`
            : 'Nobody is on the leaderboard yet. You could be the first!') +
    (late
      ? `<small>${chalKnown() ? 'The newest scores could not be fetched just now.' : 'Other scores could not be fetched just now, so these are only the runners on this device.'}</small>`
      : '');
  /* when two are level, this runner goes first */
  const list = [...(on && !best ? [now] : []), ...rows].sort((a, b) => (ahead(a, b) ? -1 : ahead(b, a) ? 1 : 0)),
    near = list.flatMap((x, i) => (x === mine || x === now ? [i - 1, i, i + 1] : [])),
    show = list.map((x, i) => i < 3 || near.includes(i));
  $('trBoard').innerHTML = list.length
    ? `<h3>${g.master ? 'Master level leaderboard' : 'Leaderboard'}</h3><table class="olyTable"><tr><th>Place</th><th>Runner</th><th>Score</th></tr>${list
        .map((x, i) =>
          show[i]
            ? `<tr class="${x === mine ? 'mine' : x === now ? 'thisTry' : ''}"><td>${x === now ? '' : place(x)}</td><td>${x === now ? 'This try' : faceBit(x.r) + esc(x.r.name)}</td><td class="t">${x.s ? c.part(x.r).replace('Best so far: ', '') : `${c.score(x.r)}${c.extra(x.r) ? `<small class="pbTag">${c.extra(x.r)}</small>` : ''}`}</td></tr>`
            : show[i - 1]
              ? '<tr><td colspan="3">…</td></tr>'
              : '',
        )
        .join('')}</table>`
    : '';
};
/* tried: what this try would save, as { train, and its scores }, or nothing if it was not played */
export const showBoard = async (g, tried) => {
  const c = g.master ? masterBoard(g.kind) : chalOf(g.kind),
    el = $('trBoard');
  if (!c) return;
  if (!cloudOn || chalKnown()) draw(g, c, tried, false);
  else $('trPlace').textContent = 'Finding your place on the leaderboard…';
  const got = await readChal();
  if ($('trBoard') === el) draw(g, c, tried, got === null);
};

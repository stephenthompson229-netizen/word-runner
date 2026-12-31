/* THE SHARED LEADERBOARD
   Everybody's results come from the online store. board.js holds the results from before the game had one. */
import { S } from '../core/save.js';
import { cloudOn, rpc } from './saving.js';
import { BOARD } from './oldboard.js';
import { view } from '../pages/moving.js';
import { board } from '../pages/board.js';

let shared = {};
export const FID = /^r[a-z0-9]{6,20}$/;
/* what the leaderboard needs to know about a runner: their best at every parkrun and their last ten races */
export const resultsOf = r => {
  const pick = new Map();
  for (const x of r.races) {
    const b = pick.get(x.c);
    if (!b || x.t < b.t) pick.set(x.c, x);
  }
  const keep = new Map([...pick.values(), ...r.races.slice(-10)].map(x => [x.id, x]));
  return [...keep.values()].sort((a, b) => a.at - b.at).map(x => [x.id, x.c, x.t, x.at]);
};
export const readShared = (fid, json) => {
  try {
    const [name, list] = JSON.parse(json);
    if (!FID.test(fid) || typeof name !== 'string' || !name.trim() || !Array.isArray(list)) return null;
    const races = list
      .slice(0, 60)
      .filter(
        x =>
          Array.isArray(x) &&
          /^[a-z0-9]{4,20}$/.test(x[0]) &&
          [...COURSES, ...PLACES].some(c => c.id === x[1]) &&
          Number.isInteger(x[2]) &&
          x[2] > TIMES.fast &&
          x[2] < TIMES.slow &&
          x[3] > 1.7e12 &&
          x[3] < Date.now() + 1728e5,
      )
      .map(x => ({ id: x[0], c: x[1], t: x[2], at: x[3] }));
    return races.length ? { id: 's' + fid, fid, name: name.trim().slice(0, 16), races } : null;
  } catch {
    return null;
  }
};
/* the copy stored with the game (board.js) is there for everybody. Online results take the place of the same runner's here. */
const stored = () =>
  Object.fromEntries(
    BOARD.people.map(([fid, ...rest]) => [fid, readShared(fid, JSON.stringify(rest))]).filter(x => x[1]),
  );
shared = stored();
let boardAt = 0;
export const readBoardOnline = async () => {
  if (!cloudOn || Date.now() - boardAt < 8000) return;
  boardAt = Date.now();
  try {
    const list = await rpc('wr_board');
    if (!Array.isArray(list)) return;
    const all = stored();
    for (const p of list) {
      const x = readShared(p[0], JSON.stringify(p.slice(1)));
      if (x) all[p[0]] = x;
      else delete all[p[0]];
    }
    shared = all;
    if (view === 'board') board();
  } catch {
    boardAt = 0;
  }
};
/* own results first, then everybody else. Two entries that share a race are the same runner, so they become one line. */
export const boardAll = () => {
  const all = [...Object.values(S.runners), ...Object.values(S.friends)];
  for (const s of Object.values(shared)) {
    const ids = new Set(s.races.map(x => x.id)),
      i = all.findIndex(
        r => r.id === s.fid || r.fid === s.fid || r.from === s.fid || (!r.real && r.races.some(x => ids.has(x.id))),
      );
    if (i < 0) {
      if (!S.gone[s.fid] && !(S.hide && S.hide[s.fid])) all.push(s);
    } else {
      const had = new Set(all[i].races.map(x => x.id)),
        more = s.races.filter(x => !had.has(x.id));
      if (all[i].id !== s.fid && !all[i].real && all[i].name !== s.name) all[i] = { ...all[i], name: s.name };
      if (more.length) all[i] = { ...all[i], races: [...all[i].races, ...more].sort((a, b) => a.at - b.at) };
    }
  }
  return all;
};

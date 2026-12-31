/* RESULT CODES
   WR1- then the name, runner id and results as base64url, then a dot and a check so that a cut-off code is refused. */
import { $, KEY, hash, mmss } from '../core/tools.js';
import { S, dirty, local, me, save } from '../core/save.js';
import { best } from '../core/fitness.js';
import { beep } from '../sound/sound.js';
import { queue } from './saving.js';
import { boardAll, readShared } from './shared.js';
import { LINK, codesIn, from64, readSave, savesIn, sendBackup, squash, tame, wild } from './backup.js';
import { go, view } from '../pages/moving.js';
import { board, cname } from '../pages/board.js';

export const makeCode = r => {
  const pick = new Map();
  COURSES.forEach(c => {
    const b = best(r.races, c.id);
    if (b) pick.set(b.id, b);
  });
  r.races.slice(-10).forEach(x => pick.set(x.id, x));
  const data = JSON.stringify([
    r.id,
    r.name,
    [...pick.values()]
      .sort((a, b) => a.at - b.at)
      .map(x => [x.id, COURSES.findIndex(c => c.id === x.c), x.t, Math.round(x.at / 1000)]),
  ]);
  const b = btoa(String.fromCharCode(...new TextEncoder().encode(data)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `WR1-${b}.${hash(b)}`;
};
/* anything can be pasted, so every value is checked before it is used */
export const readCode = code => {
  try {
    const [b, sum] = code.slice(4).split('.');
    if (hash(b) !== sum) return null;
    const [fid, name, list] = JSON.parse(
      new TextDecoder().decode(Uint8Array.from(atob(b.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))),
    );
    if (
      typeof fid !== 'string' ||
      !/^r[a-z0-9]{6,20}$/.test(fid) ||
      typeof name !== 'string' ||
      !name.trim() ||
      !Array.isArray(list)
    )
      return null;
    const races = list
      .slice(0, 40)
      .filter(
        x =>
          Array.isArray(x) &&
          /^[a-z0-9]{4,20}$/.test(x[0]) &&
          Number.isInteger(x[1]) &&
          COURSES[x[1]] &&
          Number.isInteger(x[2]) &&
          x[2] > TIMES.fast &&
          x[2] < TIMES.slow &&
          x[3] > 1.7e9 &&
          x[3] < Date.now() / 1000 + 172800,
      )
      .map(x => ({ id: x[0], c: COURSES[x[1]].id, t: x[2], at: x[3] * 1000 }));
    return races.length ? { fid, name: name.trim().slice(0, 16), races } : null;
  } catch {
    return null;
  }
};
/* One message to share with friends. It says how the runner is doing and shows the leaderboard, so it can be enjoyed without the game.
   Messages from the old version also carried two codes: a runner's whole progress, and everybody's results. addCodes still reads those. */
const readBoard = async code => {
  try {
    const b = wild(code).slice(8).split('.')[0];
    let u = from64(b.slice(1));
    if (b[0] === 'z') u = await squash(u, DecompressionStream);
    const [v, list] = JSON.parse(new TextDecoder().decode(u));
    return v === 1 && Array.isArray(list)
      ? list
          .slice(0, 200)
          .map(p =>
            Array.isArray(p) && typeof p[0] === 'string' ? readShared(p[0], JSON.stringify(p.slice(1))) : null,
          )
          .filter(Boolean)
      : null;
  } catch {
    return null;
  }
};
const shareText = async () => {
  const r = me(),
    last = r.races[r.races.length - 1],
    b = best(r.races),
    top = boardAll()
      .filter(x => !x.real && x.races.length)
      .map(x => [x.name, best(x.races).t])
      .sort((a, c) => a[1] - c[1]);
  return `${last ? `${r.name} ran ${mmss(last.t)} at ${cname(last.c)} parkrun.${b.id === last.id ? ' New personal best!' : ` Best so far: ${mmss(b.t)}.`}` : `${r.name} has started Word Runner!`}\n\nLeaderboard\n${top
    .slice(0, 12)
    .map((x, i) => `${i + 1}. ${x[0]} ${mmss(x[1])}`)
    .join('\n')}\n\nCome and race: ${LINK}`;
};
let shareReady = null;
export const readyShare = () => {
  shareReady = null;
  if (me()) shareText().then(t => (shareReady = t));
};
/* the field is only seen when the message has to be copied by hand */
export const copyCode = async out => {
  const f = $('codeOut');
  f.value = shareReady || (await shareText());
  f.hidden = true;
  if (
    await sendBackup(f, out, 'Shared.', [], () => {
      if (view !== 'board') go('board');
      return $('copyMsg');
    })
  )
    readyShare();
};
export const addCodes = async text => {
  const found = [...new Set(text.match(/WR1-[\w-]+\.[a-z0-9]+/g) || []), ...savesIn(text)],
    boards = codesIn(text, 'WRBOARD'),
    said = [];
  if (!found.length && !boards.length) return 'No results found. Paste the whole message, right to the end.';
  for (const code of found) {
    let n = null,
      kept = null;
    if (code.startsWith('WRSAVE-')) {
      const got = await readSave(code);
      if (got.r) {
        n = { fid: got.r.id, name: got.r.name, races: got.r.races };
        if (code.length < 6e4) kept = { code, at: got.at };
      }
    } else n = readCode(code);
    if (!n) {
      said.push('One code is damaged or incomplete. Ask for it to be copied again.');
      continue;
    }
    if (S.runners[n.fid]) {
      said.push(`${n.name} already plays on this device.`);
      continue;
    }
    if (S.hide) delete S.hide[n.fid];
    const old = Object.values(S.friends).find(f => f.fid === n.fid),
      all = {};
    [...(old ? old.races : []), ...n.races].forEach(x => (all[x.id] = x));
    const races = Object.values(all).sort((a, b) => a.at - b.at),
      more = races.length - (old ? old.races.length : 0);
    /* a backup is kept with that person's results, so it can be sent back to them if they lose their progress */
    const newer = kept && !(old && old.backup && old.backup.at >= kept.at);
    if (old && !more && !newer) {
      said.push(`${n.name} is already up to date.`);
      continue;
    }
    /* the saved id is new each time, so a friend who was removed can be added again */
    const f = old || {
      v: 1,
      friend: true,
      id: 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      fid: n.fid,
      rev: 0,
    };
    f.name = n.name;
    f.races = races;
    if (newer) f.backup = kept;
    S.friends[f.id] = f;
    save(f);
    said.push(
      old && !more
        ? `${n.name} is up to date.${newer ? ' Their newest backup is kept here too.' : ''}`
        : `${old ? 'Updated' : 'Added'} ${n.name}: ${more} ${old ? 'new ' : ''}${more === 1 ? 'result' : 'results'}${races.length ? `, best ${mmss(best(races).t)}` : ''}.${newer ? ' Their backup is kept here too.' : ''}`,
    );
  }
  /* everybody else on the sender's leaderboard. Somebody removed from this board only comes back with a message of their own. */
  let add = 0,
    up = 0;
  for (const code of boards)
    for (const p of (await readBoard(code)) || []) {
      if (S.runners[p.fid] || Object.values(S.runners).some(r => r.from === p.fid) || (S.hide && S.hide[p.fid]))
        continue;
      const old = Object.values(S.friends).find(f => f.fid === p.fid),
        has = new Set(old ? old.races.map(x => x.id) : []),
        more = p.races.filter(x => !has.has(x.id));
      if (old && !more.length) continue;
      const f = old || {
        v: 1,
        friend: true,
        id: 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        fid: p.fid,
        rev: 0,
        name: p.name,
        races: [],
      };
      f.races = [...f.races, ...more].sort((a, b) => a.at - b.at);
      S.friends[f.id] = f;
      save(f);
      old ? up++ : add++;
    }
  if (add + up)
    said.push(
      `Updated the leaderboard: ${[add && `${add} added`, up && `${up} brought up to date`].filter(Boolean).join(', ')}.`,
    );
  else if (boards.length && !found.length) said.push('Your leaderboard is already up to date.');
  return said.join(' ');
};
$('copyMine').onclick = () => copyCode($('copyMsg'));
$('codeForm').onsubmit = async e => {
  e.preventDefault();
  const m = await addCodes($('codeIn').value);
  if (/Added|Updated|up to date/.test(m)) {
    $('codeIn').value = '';
    keepDraft();
    beep([659, 880]);
  }
  board();
  $('codeMsg').textContent = m;
};
$('codePaste').hidden = !(navigator.clipboard && navigator.clipboard.readText);
$('codePaste').onclick = async () => {
  try {
    const t = await navigator.clipboard.readText();
    if (!t.trim()) throw 0;
    $('codeIn').value = t;
    $('codeForm').requestSubmit();
  } catch {
    $('codeIn').focus();
    $('codeMsg').textContent = 'Press and hold in the box, then choose Paste.';
  }
};
const keepDraft = () => {
  try {
    sessionStorage.setItem(KEY + '-code', $('codeIn').value);
  } catch {}
};
$('codeIn').oninput = keepDraft;
try {
  $('codeIn').value = sessionStorage.getItem(KEY + '-code') || '';
} catch {}
$('friends').onclick = e => {
  const b = e.target.closest('button');
  if (b && b.dataset.k) {
    const p = S.friends[b.dataset.k],
      t = `Word Runner backup for ${p.name}. Open the game at ${LINK} and choose “Played before? Get your runner back”, or go to Settings. Then paste in this whole message.\n\n${tame(p.backup.code)}`;
    navigator.clipboard.writeText(t).then(
      () => {
        $('codeMsg').textContent = `Copied ${p.name}’s backup. Send it back to them.`;
      },
      () => {
        const o = $('codeOut');
        o.hidden = false;
        o.value = t;
        o.focus();
        o.select();
        $('codeMsg').textContent = 'The backup is selected in the box above. Copy it and send it to them.';
      },
    );
    return;
  }
  const f = b && S.friends[b.dataset.f];
  if (!f) return;
  if (!f.real) S.hide = { ...S.hide, [f.fid]: 1 };
  delete S.friends[f.id];
  S.gone[f.id] = 1;
  dirty.add(f.id);
  local();
  queue();
  board();
  $('codeMsg').textContent = `Removed ${f.name}.${f.real ? '' : ' Paste a message of theirs to bring them back.'}`;
};

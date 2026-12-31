/* SAVE CODES
   One runner's whole progress, for carrying on with another device. WRSAVE- then z (compressed) or p (plain), the record as base64url, a dot and a check.
   Learnt questions are packed into 3 bytes each to keep the code short. */
import { $, KEY, hash } from '../core/tools.js';
import { S, dirty, local, me, noSave, online, save, settled } from '../core/save.js';
import { course, predict, profileOf } from '../core/fitness.js';
import { look } from '../core/looks.js';
import { checkSave, joinRaces, joinSaves, joinWins, newRunner, sameLap, winList } from '../core/saves.js';
import { drawRunner } from '../drawing/art.js';
import { beep } from '../sound/sound.js';
import { Q, SETS } from '../questions/bank.js';
import { showKey } from './saving.js';
import { findKeys, loadSaves, openKeys } from './devices.js';
import { addCodes } from './codes.js';
import { go, view } from '../pages/moving.js';
import { setNewcomer } from '../pages/design.js';
import { report } from '../pages/progress.js';
import { HOME } from './address.js';

const to64 = u => {
  let s = '';
  for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
export const from64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const short3 = k => parseInt(k, 36) >>> 8;
/* sends bytes through the browser's own compression. It stops at 3 MB, so a strange code cannot fill the memory. */
export const squash = async (u, T) => {
  const rd = new Blob([u]).stream().pipeThrough(new T('deflate-raw')).getReader(),
    out = [];
  let n = 0;
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    if ((n += value.length) > 3e6) throw 0;
    out.push(value);
  }
  return new Uint8Array(await new Blob(out).arrayBuffer());
};
/* chat apps turn _words_ into italics, so underscores travel as ! */
export const tame = c => c.replace(/_/g, '!'),
  wild = t => t.replace(/!/g, '_');
export const packSave = async r => {
  const seen = Object.keys(r.seen).filter(k => Q[k]),
    u = new Uint8Array(seen.length * 3);
  seen.forEach((k, i) => {
    const h = short3(k);
    u[i * 3] = h >> 16;
    u[i * 3 + 1] = h >> 8;
    u[i * 3 + 2] = h;
  });
  const plain = new TextEncoder().encode(JSON.stringify([1, Date.now(), { ...r, seen: {} }, to64(u)]));
  let b;
  try {
    b = 'z' + to64(await squash(plain, CompressionStream));
  } catch {
    b = 'p' + to64(plain);
  }
  return tame(`WRSAVE-${b}.${hash(b)}`);
};
/* a code can be edited by anybody, so only plain values get through, and the runner has to work before it is accepted */
export const tidySave = raw => {
  const r = checkSave(raw, { Q, SETS });
  const c = document.createElement('canvas').getContext('2d');
  drawRunner(c, 100, 300, 1, 1, look(r));
  profileOf(r);
  predict(r, course(r));
  return r;
};
/* gives { r, at }, or { bad } with what to tell the player */
export const codesIn = (text, kind) => {
    text = wild(text);
    const out = new Set();
    for (const t of [text, text.replace(/\s+/g, '')])
      for (const m of t.matchAll(new RegExp(kind + '-([zp][\\w-]+)\\.([a-z0-9]+)', 'g')))
        if (m[2].startsWith(hash(m[1]))) out.add(`${kind}-${m[1]}.${hash(m[1])}`);
    return [...out];
  },
  savesIn = text => codesIn(text, 'WRSAVE');
export const readSave = async text => {
  text = wild(text);
  if (text.length > 4e5) return { bad: 'That is too long to be a backup.' };
  let b = null;
  for (const t of [text, text.replace(/\s+/g, '')])
    for (const m of t.matchAll(/WRSAVE-([zp][\w-]+)\.([a-z0-9]+)/g)) if (!b && m[2].startsWith(hash(m[1]))) b = m[1];
  if (!b)
    return {
      bad: /WRSAVE-/.test(text)
        ? 'Part of the backup is missing. Copy the whole message, right to the end, and try again.'
        : /WR1-/.test(text)
          ? 'That is only a results code for the leaderboard. Look for the message that starts “Word Runner backup”.'
          : 'That does not look right. Paste your personal link, or type your code of 12 letters and numbers.',
    };
  if (b[0] === 'z' && !window.DecompressionStream)
    return { bad: 'This browser is too old to open the code. Update it, then try again.' };
  try {
    let u = from64(b.slice(1));
    if (b[0] === 'z') u = await squash(u, DecompressionStream);
    const [v, at, raw, pack] = JSON.parse(new TextDecoder().decode(u));
    if (v !== 1 || !Number.isFinite(at)) throw 0;
    const r = tidySave(raw),
      q = from64(pack),
      has = new Set();
    for (let i = 0; i + 2 < q.length; i += 3) has.add((q[i] << 16) | (q[i + 1] << 8) | q[i + 2]);
    r.seen = Object.fromEntries(
      Object.keys(Q)
        .filter(k => has.has(short3(k)))
        .map(k => [k, 1]),
    );
    return { r, at };
  } catch {
    return { bad: 'This backup could not be opened. Copy the whole message again and try once more.' };
  }
};
export const sameRunner = n =>
  S.runners[n.id] ||
  Object.values(S.runners).find(x => x.from === n.id || (n.from && (x.id === n.from || x.from === n.from)));
export const progressOf = r =>
  `${r.rounds} ${r.rounds === 1 ? 'round' : 'rounds'}, ${r.races.length} ${r.races.length === 1 ? 'race' : 'races'} and ${r.pts} points to spend`;
/* puts a loaded runner on this device. Race results and learnt questions from both copies are kept; the rest comes from the code. */
const putSave = (n, quiet) => {
  const o = sameRunner(n);
  if (o) {
    n = joinSaves(n, o, sameLap(o, n) ? Object.keys(o.seen) : []);
    n.id = o.id;
    if (o.from) n.from = o.from;
  } else {
    for (const f of Object.values(S.friends))
      if (!f.real && f.fid === n.id) {
        delete S.friends[f.id];
        S.gone[f.id] = 1;
        dirty.add(f.id);
      }
    if (S.gone[n.id]) {
      n.from = n.id;
      n.id = newRunner('x').id;
    }
  }
  S.runners[n.id] = n;
  if (quiet) return save(n);
  S.active = n.id;
  setNewcomer(false);
  try {
    sessionStorage.removeItem(KEY + '-name');
  } catch {}
  save(n);
  beep([523, 659, 784]);
  go('home');
  $('homeMsg').hidden = false;
  $('homeMsg').textContent = `${n.name} is loaded: ${progressOf(n)}. Carry on from here.`;
};
/* a message with several runners: each one is added, and where a runner is already here the copy that has got further is kept */
export const putAll = async codes => {
  const names = [];
  let lead = null;
  for (const c of codes) {
    const got = await readSave(c);
    if (got.bad) continue;
    const n = got.r,
      o = sameRunner(n);
    names.push(n.name);
    if (o && (o.rounds > n.rounds || (o.rounds === n.rounds && o.rev >= n.rev))) {
      const has = new Set(o.races.map(x => x.id)),
        more = n.races.filter(x => !has.has(x.id)),
        both = joinWins(o, n);
      if (more.length || winList(both) !== winList(o)) {
        S.runners[o.id] = { ...both, races: joinRaces(o.races, n.races) };
        save(S.runners[o.id]);
      }
      lead = lead || o.id;
    } else {
      putSave(n, true);
      lead = lead || n.id;
    }
  }
  if (!lead) return false;
  S.active = lead;
  setNewcomer(false);
  try {
    sessionStorage.removeItem(KEY + '-name');
  } catch {}
  local();
  beep([523, 659, 784]);
  go('home');
  $('homeMsg').hidden = false;
  $('homeMsg').textContent = `${listed(names)} ${names.length > 1 ? 'are' : 'is'} loaded. Carry on from here.`;
  return true;
};
document.querySelectorAll('.loader').forEach((el, i) => {
  const id = 'load' + i;
  el.innerHTML = `<form><label for="${id}">Your personal link or code</label><textarea id="${id}" rows="3" required autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="For example, K7QM-2XPD-9RWT"></textarea><div class="row"><button class="go">Get my runner back</button><button type="button" data-p>Paste for me</button></div></form><p role="status" style="margin-top:10px"></p><div class="row" hidden><button class="go" data-y>Use the backup</button><button data-n>Keep this device’s copy</button></div>`;
  const [form, msg, pick] = el.children,
    box = form.querySelector('textarea');
  let n = null;
  const reset = () => {
    n = null;
    pick.hidden = true;
    msg.textContent = '';
  };
  box.oninput = reset;
  form.onsubmit = async e => {
    e.preventDefault();
    reset();
    const text = box.value,
      keys = findKeys(text);
    if (keys.length) {
      msg.textContent = 'Opening your runner…';
      const bad = await openKeys(keys);
      msg.textContent = bad;
      if (!bad) box.value = '';
      return;
    }
    const codes = savesIn(text);
    if (!codes.length && (codesIn(text, 'WRBOARD').length || /WR1-/.test(text))) {
      msg.textContent = `${await addCodes(text)} That message had results in it, but no backup.`;
      return;
    }
    if (codes.length > 1 && (await loadSaves(codes))) {
      box.value = '';
      return;
    }
    const got = await readSave(text);
    if (box.value !== text) return;
    if (got.bad) {
      msg.textContent = got.bad;
      return;
    }
    const o = sameRunner(got.r);
    if (!o) {
      box.value = '';
      await loadSaves(codes);
      return;
    }
    n = got.r;
    msg.textContent = `${o.name} is already on this device, with ${progressOf(o)}. The backup is from ${new Date(got.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}, with ${progressOf(n)}. Which would you like to carry on with? Race results are kept either way.`;
    pick.hidden = false;
    pick.querySelector('[data-y]').focus();
  };
  const pb = form.querySelector('[data-p]');
  pb.hidden = !(navigator.clipboard && navigator.clipboard.readText);
  pb.onclick = async () => {
    try {
      const t = await navigator.clipboard.readText();
      if (!t.trim()) throw 0;
      box.value = t;
      form.requestSubmit();
    } catch {
      box.focus();
      msg.textContent = 'Press and hold in the box, then choose Paste.';
    }
  };
  pick.querySelector('[data-y]').onclick = () => {
    const r = n;
    if (!r) return;
    reset();
    box.value = '';
    putSave(r);
  };
  /* the other copy's races still count */
  pick.querySelector('[data-n]').onclick = () => {
    const r = n,
      o = r && sameRunner(r);
    if (!o) return;
    const has = new Set(o.races.map(x => x.id)),
      more = r.races.filter(x => !has.has(x.id));
    reset();
    box.value = '';
    if (more.length) {
      o.races = [...o.races, ...more].sort((a, b) => a.at - b.at);
      save(o);
      if (view === 'report') report();
    }
    msg.textContent = `Kept this device’s copy of ${o.name}.${more.length ? ` ${more.length} ${more.length === 1 ? 'race result was' : 'race results were'} added from the code.` : ''}`;
  };
});
/* a reminder on the home page for players whose progress is only on this device: after two rounds, then every five */
let keepJob = 0;
export const keep = async () => {
  const r = me(),
    was = r && (S.backed || {})[r.id],
    job = ++keepJob,
    due =
      r &&
      settled &&
      view === 'home' &&
      (online
        ? was === undefined && r.rounds >= 1
        : noSave || (was === undefined ? r.rounds >= 2 : r.rounds >= was + 5));
  if (!due) {
    if (!$('keepMsg').textContent) $('keepCard').hidden = true;
    return;
  }
  $('keepP').textContent = online
    ? `${r.name}’s progress is saved online. Send yourself your personal link, and you can carry on from any phone, tablet or computer, even if this one is lost.`
    : `${r.name}’s progress is only saved on this device for now. Send yourself a backup, on WhatsApp or by email, and you can always get it back.`;
  $('keepMsg').textContent = '';
  $('keepOut').hidden = true;
  $('keepCopy').disabled = true;
  $('keepLater').hidden = false;
  $('keepCard').hidden = false;
  const text = await ownText();
  if (job !== keepJob) return;
  $('keepOut').value = text;
  $('keepCopy').textContent = sendWord();
  $('keepCopy').disabled = false;
};
const backed = (rs = Object.values(S.runners)) => {
  S.backed = { ...S.backed, ...Object.fromEntries(rs.map(r => [r.id, r.rounds])) };
  local();
};
/* everybody on this device in one message. It can be pasted whole, here or in a leaderboard. */
export const LINK = HOME,
  listed = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
const backedUp = () => {
  const all = Object.values(S.runners),
    some = all.filter(r => r.rounds || r.races.length);
  return some.length ? some : all;
};
const backupText = async () => {
  const rs = backedUp(),
    codes = [];
  for (const r of rs) codes.push(await packSave(r));
  return `Word Runner backup for ${listed(rs.map(r => r.name))}, ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}. Keep this message. To get the progress back, open the game at ${LINK} and choose “Played before? Get your runner back”, or go to Settings. Then paste in this whole message.\n\n${codes.join('\n\n')}`;
};
/* the phone's own share sheet, where the page is allowed to open it. Otherwise the message is copied. */
const canSend = () => {
  try {
    const p = document.permissionsPolicy || document.featurePolicy;
    return !!navigator.share && !(p && p.allowsFeature && !p.allowsFeature('web-share'));
  } catch {
    return false;
  }
};
export const sendBackup = async (f, out, sent = 'Sent. Keep that message safe.', rs, byHand) => {
  if (canSend())
    try {
      await navigator.share({ text: f.value });
      out.textContent = sent;
      backed(rs);
      return true;
    } catch (e) {
      if (e && e.name === 'AbortError') {
        out.textContent = 'Not sent. Tap the button to try again.';
        return false;
      }
    }
  try {
    await navigator.clipboard.writeText(f.value);
    out.textContent = byHand
      ? 'Copied. Now paste it into your WhatsApp group, or send it to a friend.'
      : 'Copied. Now open WhatsApp, an email or a note, and paste it to yourself.';
  } catch {
    if (byHand) out = byHand();
    f.hidden = false;
    f.focus();
    f.select();
    f.setSelectionRange(0, f.value.length);
    out.textContent = 'The message is selected. Copy it, then paste it into WhatsApp or an email.';
  }
  backed(rs);
  return true;
};
$('keepCopy').onclick = async () => {
  if (await sendBackup($('keepOut'), $('keepMsg'))) $('keepLater').hidden = true;
};
$('keepLater').onclick = () => {
  backed();
  $('keepCard').hidden = true;
};
/* the code is made when the page opens, because phones only allow copying straight from a tap */
let saveJob = 0;
/* what to keep: the personal link of everybody on this device, or a whole backup while the online save cannot be reached */
const linked = () => (online ? backedUp().filter(r => (S.vers || {})[r.id] && (S.keys || {})[r.id]) : []);
const ownText = async () => {
  const rs = linked();
  return rs.length
    ? `Word Runner personal ${rs.length > 1 ? 'links' : 'link'}. Keep this message: tap to carry on from any phone, tablet or computer.\n\n${rs.map(r => `${r.name}: ${HOME}#me=${showKey(S.keys[r.id])}`).join('\n\n')}\n\nAnybody with a personal link can play as that runner, so share it only with people you trust.`
    : backupText();
};
const sendWord = () => `${canSend() ? 'Send' : 'Copy'} my ${linked().length ? 'personal link' : 'backup'}`;
export const showSave = async () => {
  const mine = me() && linked().includes(me());
  $('myCode').hidden = !mine;
  if (mine) $('myCodeIs').textContent = showKey(S.keys[S.active]);
  const job = ++saveJob;
  $('saveWho').textContent = listed(backedUp().map(r => r.name));
  const text = await ownText();
  if (job !== saveJob) return;
  $('saveOut').value = text;
  $('saveCopy').textContent = sendWord();
  $('saveCopy').disabled = false;
};
$('saveCopy').onclick = () => sendBackup($('saveOut'), $('saveMsg'));

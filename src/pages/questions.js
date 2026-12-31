/* QUESTIONS. How many everybody has answered, and how many were right first time */
import { $, esc } from '../core/tools.js';
import { S } from '../core/save.js';
import { cloudOn, rpc } from '../online/saving.js';
import { FID, boardAll } from '../online/shared.js';
import { view } from './moving.js';
import { faceBit } from '../online/photos.js';
import { answersOf, nameTap, share100 } from './person.js';

export let quizGot = [],
  quizAt = 0;
const quizDraw = () => {
  const all = new Map(quizGot.map(x => [x[0], { id: x[0], name: x[1], n: x[2], ok: x[3] }]));
  for (const r of Object.values(S.runners)) {
    const [n, ok] = answersOf(r);
    if (n) all.set(r.id, { id: r.id, name: r.name, n, ok });
  }
  const rows = [...all.values()].sort((a, b) => b.n - a.n || b.ok - a.ok),
    known = new Set(
      boardAll()
        .filter(r => !r.real && r.races.length)
        .map(r => r.fid || r.id),
    );
  $('quizAll').innerHTML = rows.length
    ? `<table><tr><th>Runner</th><th>Answered</th><th>Right first time</th></tr>${rows.map(x => `<tr class="${x.id === S.active ? 'me' : ''}"><td>${faceBit(x)}${known.has(x.id) ? nameTap({ id: x.id, name: x.name }) : esc(x.name)}</td><td class="t">${x.n}</td><td class="t">${share100(x.ok, x.n)}<small class="pbTag">${x.ok} right</small></td></tr>`).join('')}</table>`
    : '<p>Answer some questions to appear here.</p>';
};
export const readQuiz = async () => {
  quizDraw();
  if (!cloudOn || Date.now() - quizAt < 8000) return;
  quizAt = Date.now();
  try {
    const got = await rpc('wr_quiz');
    quizGot = got.filter(
      x =>
        Array.isArray(x) &&
        FID.test(x[0]) &&
        typeof x[1] === 'string' &&
        [2, 3].every(i => Number.isInteger(x[i]) && x[i] >= 0) &&
        x[3] <= x[2],
    );
    if (view === 'board') quizDraw();
  } catch {
    quizAt = 0;
  }
};

/* THE SAME TUNES AS AUDIO TRACKS, for iPhones and iPads
   There, sound that a page makes live is cut off by silent mode, and is often blocked altogether. A track played like a song is not. Each tune is recorded once, silently, while the player reads the instructions.
   A track holds every piece one after another: at[piece] = where it starts, how long it is, and how much of its end to repeat if the player is slow. */
export const tape = { el: null, hiss: null, kind: '', made: {}, jobs: {}, fixed: -9, lag: 0, piece: '', want: false };
export const wavOf = (data, rate) => {
  const n = data.length,
    v = new DataView(new ArrayBuffer(44 + n * 2)),
    put = (at, x) => [...x].forEach((q, i) => v.setUint8(at + i, q.charCodeAt(0)));
  let top = 0.01;
  for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(data[i]));
  const k = 29000 / top;
  put(0, 'RIFF');
  v.setUint32(4, 36 + n * 2, true);
  put(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  put(36, 'data');
  v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, data[i] * k, true);
  return URL.createObjectURL(new Blob([v.buffer], { type: 'audio/wav' }));
};

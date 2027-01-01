/* CATCH THE SCHOOL BUS, THE HARDER LEVEL: the rules for your little brother, who comes too. He runs just behind you. Twice on the way he stops to look at something, and he only comes when he is called. Nobody goes on without him, and he holds your hand at every road. */

/* what he stops for. Each morning he finds two of these, and takes them with him. */
const FINDS = ['snail', 'stick', 'pigeon', 'worm'];
/* places for them: between two things in the way, and never just before a road */
const placeFinds = (dice, way) => {
  const { far, apart } = BUS.bro,
    end = BUS.run.long - BUS.run.sprint,
    start = way[0].x,
    kinds = [...FINDS];
  const gaps = way.slice(1).flatMap((o, i) => {
    const from = way[i].x + way[i].len,
      x = from + (o.x - from) * 0.4;
    const road = way.some(q => q.kind === 'road' && q.x > x && q.x - x < far + BUS.look.far);
    return road || x > end - far * 2 || way[i].kind === 'ice' || o.kind === 'ice' ? [] : [x];
  });
  const half = start + (end - start) / 2,
    pick = l => l[Math.floor(dice() * l.length)],
    first = pick(gaps.filter(x => x < half)) ?? gaps[0],
    second = pick(gaps.filter(x => x > Math.max(half, first + apart))) ?? gaps.filter(x => x > first + apart).pop();
  return [first, second]
    .filter(x => x !== undefined)
    .map(x => ({ x, kind: kinds.splice(Math.floor(dice() * kinds.length), 1)[0] }));
};
export const makeBrother = (dice, way) => {
  const B = BUS.bro;
  const b = {
    d: -B.back,
    v: 0,
    finds: placeFinds(dice, way),
    stop: null, // what he is looking at
    far: false, // you have had to stop for him
    got: [], // what he has in his pockets
    count: { quick: 0, waits: 0 },
  };
  /* the way has changed, because you went through the park */
  b.move = (d, way) => {
    b.d = d - B.back;
    b.finds = placeFinds(dice, way);
  };
  b.call = () => {
    if (!b.stop) return '';
    if (!b.far) b.count.quick++;
    b.got.push(b.stop.kind);
    b.stop = null;
    return 'call';
  };
  /* d: where you are. Gives some news, if there is any. */
  b.step = (dt, d, ahead) => {
    const was = b.d,
      to = d + (ahead ? B.ahead : -B.back),
      top = BUS.run.speed * B.fast * dt;
    if (!b.stop) b.d = Math.max(b.d, Math.min(to, b.d + top));
    b.v = dt ? (b.d - was) / dt / BUS.run.speed : 0;
    const o = b.finds.find(q => !q.by && b.d >= q.x);
    if (!o) return '';
    o.by = true;
    b.d = o.x;
    b.stop = o;
    return o.kind;
  };
  /* he is too far back for you to go on */
  b.holds = d => {
    const now = d - b.d > B.far || (b.far && d - b.d > B.near);
    if (now && !b.far) b.count.waits++;
    b.far = now;
    return now;
  };
  return b;
};

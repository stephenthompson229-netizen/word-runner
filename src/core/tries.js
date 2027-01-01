/* TRIES AT THE CHALLENGES
   Paying to enter a challenge gives TRIES.n tries. After that, won or not, TRIES.cost points buys as many again. Practice is not counted.
   r.tries has them as { camp: [used, bought] }, and camp2 is the master level of camp. used: every try ever. bought: how many times more were paid for. Both only go up, so two copies of a runner can be joined by keeping the higher ones. A runner without any has all the first ones left. */
const of = (r, key) => (r.tries || {})[key] || [0, 0];
export const triesLeft = (r, key) => {
  const [used, bought] = of(r, key);
  return Math.max(0, TRIES.n * (1 + bought) - used);
};
export const useTry = (r, key) => {
  const [used, bought] = of(r, key);
  r.tries = { ...r.tries, [key]: [used + 1, bought] };
};
/* always gives a full set, even when two phones used more between them than there were */
export const giveTries = (r, key) => {
  const bought = Math.ceil(of(r, key)[0] / TRIES.n);
  r.tries = { ...r.tries, [key]: [bought * TRIES.n, bought] };
};
/* what the next try costs. paid: whether the challenge itself has been paid for, and cost is its price. */
export const tryPrice = (r, key, paid, cost) => (!paid ? cost : triesLeft(r, key) ? 0 : TRIES.cost);

/* for the save: leaves out anything that is damaged, which gives those tries back */
export const tidyTries = v => {
  const good = Object.entries(v && typeof v === 'object' ? v : {}).filter(
    ([, x]) => Array.isArray(x) && x.length === 2 && x.every(n => Number.isInteger(n) && n >= 0 && n < 1e6),
  );
  return good.length ? Object.fromEntries(good) : undefined;
};
export const joinTries = (a, b) => {
  const o = { ...a };
  for (const [k, [used, bought]] of Object.entries(b || {})) {
    const [u, n] = o[k] || [0, 0];
    o[k] = [Math.max(u, used), Math.max(n, bought)];
  }
  return tidyTries(o);
};

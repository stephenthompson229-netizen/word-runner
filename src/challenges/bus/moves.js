/* CATCH THE SCHOOL BUS: how somebody looks when they jump and when they duck. Their shadow stays on the ground, so that a jump looks like a jump. */
import { disc, drawRunner, limb } from '../../drawing/art.js';

const mix = (a, b, k) => a + (b - a) * k;
/* ground: where their feet are when they stand. s: how big. k: how far through it is, from 0 to 1. extra: draws what they carry, as if they stood at 0, 0. */
export const drawJump = (c, x, ground, s, look, k, high, extra) => {
  const up = 4 * k * (1 - k),
    t = Math.min(1, up * 2.2), // the knees come up quickly, and go down just before the ground
    y = ground - up * high;
  disc(c, x + 2, ground + 2, s * (30 - up * 9), `rgba(20,8,28,${0.34 - up * 0.12})`, s * (5 - up * 1.6));
  /* dust from the push, and again when they land */
  for (const [from, side] of [
    [0, -1],
    [0.86, 1],
  ]) {
    const q = (k - from) / 0.3;
    if (q > 0 && q < 1)
      for (let i = 0; i < 4; i++)
        disc(c, x + side * (i * 7 + q * 22) - 8, ground - q * (5 + i * 3), 7 * (1 - q) + 1, 'rgba(255,255,255,.7)');
  }
  for (let i = 0; i < 3 && k < 0.55; i++)
    limb(c, [x - 20 + i * 18, y + 22], [x - 20 + i * 18, y + 22 + up * 26], 3, 'rgba(255,255,255,.75)');
  const lean = 0.1 * (1 - 2 * k);
  c.save();
  c.translate(x, y);
  drawRunner(c, 0, 0, s, 0, {
    ...look,
    rag: {
      own: true,
      hip: 1,
      lean,
      near: [mix(0.5, 1.45, t), mix(0.3, 0.1, t)],
      far: [mix(-0.45, 0.35, t), mix(-0.8, -1.35, t)],
      arm: [mix(0.6, 2.5, t), mix(-0.5, 2.1, t)],
      elbow: 0.35,
    },
  });
  c.rotate(lean);
  extra?.();
  c.restore();
};
/* low: how far down they are, from 0 to 1. legs: turns as they run. */
export const drawDuck = (c, x, ground, s, look, low, legs, extra) => {
  const lean = 1.12 * low,
    /* the thigh and the shin of each leg, as angles from straight down */
    legAt = p => [mix(0.1, 1.05, low) + 0.34 * Math.sin(p), mix(-0.3, -0.95, low) + 0.34 * Math.sin(p + 0.5)],
    pair = [legAt(legs), legAt(legs + Math.PI)],
    /* the lower foot is always on the ground */
    hip = (Math.max(...pair.map(([a, b]) => 28 * Math.cos(a) + 27 * Math.cos(b))) + 6) / 61,
    [near, far] = pair.map(q => q.map(a => a + lean)); // the body is bent over, and the legs are not
  disc(c, x + 6, ground + 2, s * (30 + low * 8), 'rgba(20,8,28,.34)', s * 5);
  c.save();
  c.translate(x - 8 * low, ground);
  drawRunner(c, 0, 0, s, 0, {
    ...look,
    rag: {
      own: true,
      hip,
      lean,
      near,
      far,
      arm: [mix(0.6, 2.55, low), mix(-0.5, 2.3, low)], // over the head
      elbow: mix(0.4, 1.1, low),
    },
  });
  c.translate(0, -60 * s * hip);
  c.rotate(lean);
  c.translate(0, 60 * s);
  extra?.();
  c.restore();
};

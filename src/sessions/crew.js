/* THE CREW: the friends who run with you in training */
import { shade } from '../core/tools.js';

export const CREW = [
  [176, 347, 'm', 'short', '#1d1614', 3],
  [128, 381, 'f', 'pony', '#94592b', 0],
  [92, 351, 'm', 'fade', '#1d1614', 2],
  [52, 386, 'f', 'braids', '#1d1614', 3],
  [-46, 350, 'n', 'curly', '#b5481d', 1],
  [-84, 383, 'm', 'bald', '#5a3420', 0],
  [-128, 353, 'f', 'bun', '#d9a441', 1],
].map(([dx, y, g, style, hair, k], i) => {
  const skin = ['#e8b48c', '#f6d3b8', '#a8714a', '#55362a'][k];
  return {
    dx,
    y,
    look: {
      vest: CLUB.vest,
      shorts: SHORTS[[0, 1, 0, 5, 0, 1, 0][i]],
      tier: 1 + (i % 5),
      shoe: SHOE_COLOURS[(i * 5) % 12][0],
      design: DESIGNS[i % 8],
      fit: 0.75,
      g,
      style,
      hair,
      skin,
      skinD: shade(skin),
      h: ['tall', 'mid', 'mid', 'short', 'mid', 'tall', 'mid'][i],
      shape: ['slim', 'mid', 'strong', 'slim'][i % 4],
      age: i === 5 ? 'older' : 'adult',
      beard: i === 2 ? 'short' : 'none',
      hips: 'slim',
      bust: 'small',
    },
  };
});

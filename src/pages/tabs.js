/* A ROW OF TABS, for the pages that have them */
import { $ } from '../core/tools.js';

/* a row of tabs. list: [name in the code, label]. render: draws the page again. box: what comes into view when the tab changes. The one used last stays open. */
export const makeTabs = (id, pre, list, panel, render, box) => {
  const el = $(id),
    q = {
      open: list[0][0],
      draw: () => {
        const held = el.contains(document.activeElement);
        el.innerHTML = list
          .map(
            ([k, n]) =>
              `<button role="tab" id="${pre}-${k}" data-tab="${k}" aria-controls="${panel(k)}" aria-selected="${k === q.open}" tabindex="${k === q.open ? 0 : -1}">${n}</button>`,
          )
          .join('');
        if (held) $(`${pre}-${q.open}`).focus({ preventScroll: true });
      },
      show: k => {
        q.open = k;
        render();
        /* a row that sticks to the top is measured from what comes before it */ const at =
          box === id
            ? $(box).previousElementSibling.getBoundingClientRect().bottom + 16
            : $(box).getBoundingClientRect().top;
        if (at < 0) scrollTo(0, scrollY + at);
        $(`${pre}-${k}`).focus({ preventScroll: true });
      },
    };
  el.onclick = e => {
    const b = e.target.closest('button');
    if (b) q.show(b.dataset.tab);
  };
  el.onkeydown = e => {
    const i = list.findIndex(x => x[0] === q.open),
      n = list.length,
      to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    q.show(list[(to + n) % n][0]);
  };
  return q;
};

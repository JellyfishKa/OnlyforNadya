import { el, scene } from '../lib/dom';
import { counter, MET_AT } from '../content';
import { tick, type Elapsed } from '../lib/counter';

export function createCounterScene(): HTMLElement {
  const cells: Record<keyof Elapsed, HTMLElement> = {
    d: el('div', { class: 'counter__num' }, '0'),
    h: el('div', { class: 'counter__num' }, '0'),
    m: el('div', { class: 'counter__num' }, '0'),
    s: el('div', { class: 'counter__num' }, '0'),
  };

  const row = el(
    'div',
    { class: 'counter' },
    ...(Object.keys(cells) as (keyof Elapsed)[]).map((key) =>
      el('div', { class: 'counter__cell' }, cells[key], el('div', { class: 'counter__unit' }, counter.units[key])),
    ),
  );

  tick(MET_AT, (value) => {
    for (const key of Object.keys(cells) as (keyof Elapsed)[]) {
      const next = String(value[key]);
      const cell = cells[key];
      if (cell.textContent === next) continue;

      cell.textContent = next;
      // перезапуск анимации: без этого вздрагивает только первый раз
      cell.classList.remove('is-bump');
      void cell.offsetWidth;
      cell.classList.add('is-bump');
    }
  });

  return scene('counter', el('h2', {}, counter.label), row);
}

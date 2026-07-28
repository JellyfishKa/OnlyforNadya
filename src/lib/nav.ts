import { el } from './dom';

/**
 * Горизонтальное листание: экраны стоят в ряд, между ними ходят стрелками,
 * свайпом или клавишами. Вертикальная прокрутка остаётся внутри слайда —
 * письмо и сертификат выше экрана.
 */
export function setupNav(track: HTMLElement, scenes: HTMLElement[]): void {
  // Анимируется значок внутри, а не сама кнопка: ездящая цель неудобна пальцу
  const prev = el(
    'button',
    { class: 'nav-arrow nav-arrow--prev', type: 'button', 'aria-label': 'Назад' },
    el('span', { class: 'nav-arrow__glyph' }, '←'),
  );
  const next = el(
    'button',
    { class: 'nav-arrow nav-arrow--next', type: 'button', 'aria-label': 'Дальше' },
    el('span', { class: 'nav-arrow__glyph' }, '→'),
  );

  const rail = el('nav', { class: 'nav-rail', 'aria-label': 'Экраны' });
  const dots = scenes.map((_scene, index) => {
    const dot = el('button', { class: 'nav-dot', type: 'button', 'aria-label': `Экран ${index + 1}` });
    dot.addEventListener('click', () => goTo(index));
    rail.append(dot);
    return dot;
  });

  let current = 0;

  const goTo = (index: number) => {
    const target = scenes[Math.max(0, Math.min(index, scenes.length - 1))];
    target?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };

  prev.addEventListener('click', () => goTo(current - 1));
  next.addEventListener('click', () => goTo(current + 1));

  // Всё управление внизу одной панелью: стрелки по бокам экрана
  // наезжали на текст карточек
  document.body.append(el('div', { class: 'nav-bar' }, prev, rail, next));

  const sync = () => {
    dots.forEach((dot, index) => dot.classList.toggle('is-active', index === current));
    // Слайд оживает, когда его открыли: контент влетает, а не просто есть
    scenes.forEach((scene, index) => scene.classList.toggle('is-active', index === current));
    prev.classList.toggle('is-hidden', current === 0);
    next.classList.toggle('is-hidden', current === scenes.length - 1);
    rail.classList.toggle('is-hidden', current === 0);
    document.body.dataset.scene = String(current);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        current = scenes.indexOf(entry.target as HTMLElement);
        sync();
      }
    },
    { root: track, threshold: 0.6 },
  );

  scenes.forEach((scene) => observer.observe(scene));
  sync();

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') goTo(current + 1);
    if (event.key === 'ArrowLeft') goTo(current - 1);
  });
}

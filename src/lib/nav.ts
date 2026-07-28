import { el } from './dom';

/**
 * Навигация по экранам: точки-прогресс сбоку и стрелка «дальше» внизу.
 *
 * Без этого открытка выглядит как одна страница: семь экранов во всю высоту
 * и ни одного сигнала, что надо листать.
 */
export function setupNav(scenes: HTMLElement[]): void {
  const rail = el('nav', { class: 'nav-rail', 'aria-label': 'Экраны' });

  const dots = scenes.map((scene, index) => {
    const dot = el('button', {
      class: 'nav-dot',
      type: 'button',
      'aria-label': `Экран ${index + 1}`,
    });
    dot.addEventListener('click', () => scene.scrollIntoView({ behavior: 'smooth' }));
    rail.append(dot);
    return dot;
  });

  document.body.append(rail);

  // Стрелка «дальше» — во всех экранах, кроме последнего
  scenes.forEach((scene, index) => {
    if (index === scenes.length - 1) return;

    const chevron = el('button', {
      class: 'scroll-hint',
      type: 'button',
      'aria-label': 'Дальше',
    }, '↓');

    chevron.addEventListener('click', () => {
      scenes[index + 1]?.scrollIntoView({ behavior: 'smooth' });
    });

    scene.append(chevron);
  });

  // Подсветка текущего экрана
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const active = scenes.indexOf(entry.target as HTMLElement);
        dots.forEach((dot, index) => dot.classList.toggle('is-active', index === active));
        rail.classList.toggle('is-hidden', active === 0);
      }
    },
    { threshold: 0.5 },
  );

  scenes.forEach((scene) => observer.observe(scene));
}

import { el, prefersReducedMotion } from '../lib/dom';

export type EvadeMode = 'runaway' | 'teleport' | 'shrink' | 'swap';

interface Options {
  label: string;
  mode: EvadeMode;
  /** Контейнер с position: relative — в его границах кнопка и скачет. */
  field: HTMLElement;
  /** Кнопка «Да», нужна режиму swap. */
  partner: () => HTMLElement | null;
}

/**
 * Кнопка «Нет», которая не даётся в руки.
 *
 * На мыши уворачивается от курсора при приближении. На тач-экранах курсора нет,
 * поэтому там она прыгает по pointerdown — до того, как сработает click.
 */
export function createNoButton({ label, mode, field, partner }: Options): HTMLButtonElement {
  const btn = el('button', { class: 'btn btn--ghost btn--no', type: 'button' }, label);

  let attempts = 0;
  let shifted = false;

  const bounds = () => {
    const f = field.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    return {
      maxX: Math.max(0, (f.width - b.width) / 2 - 4),
      maxY: Math.max(0, (f.height - b.height) / 2 - 4),
    };
  };

  const jump = () => {
    const { maxX, maxY } = bounds();
    // Уводим в противоположную половину, чтобы прыжок был заметным
    const dirX = shifted ? -1 : 1;
    shifted = !shifted;
    const x = dirX * (maxX * (0.45 + Math.random() * 0.55));
    const y = (Math.random() * 2 - 1) * maxY;
    btn.style.transform = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`;
  };

  const shrink = () => {
    attempts += 1;
    const scale = Math.max(0, 1 - attempts * 0.28);
    btn.style.transform = `scale(${scale.toFixed(2)})`;
    if (scale <= 0.02) {
      btn.style.opacity = '0';
      btn.style.pointerEvents = 'none';
    }
  };

  const swap = () => {
    const yes = partner();
    if (!yes) return jump();
    const current = Number(btn.style.order || 0);
    btn.style.order = current === 0 ? '-1' : '0';
    yes.style.order = current === 0 ? '0' : '-1';
  };

  const evade = () => {
    if (prefersReducedMotion()) {
      // Без анимаций просто уводим кнопку из-под пальца одним прыжком
      jump();
      return;
    }
    if (mode === 'shrink') shrink();
    else if (mode === 'swap') swap();
    else jump();
  };

  // Мышь: уворот при приближении курсора
  field.addEventListener('mousemove', (event) => {
    if (btn.style.pointerEvents === 'none') return;
    const r = btn.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const distance = Math.hypot(event.clientX - cx, event.clientY - cy);
    if (distance < r.width * 0.9) evade();
  });

  // Тач: прыгаем на касании, до click
  btn.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse') return;
    event.preventDefault();
    evade();
  });

  // Мышь всё же догнала — не даём засчитать «нет»
  btn.addEventListener('click', (event) => {
    event.preventDefault();
    evade();
  });

  return btn;
}

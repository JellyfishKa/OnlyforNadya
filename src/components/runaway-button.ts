import { el } from '../lib/dom';

export type EvadeMode = 'runaway' | 'teleport' | 'shrink' | 'swap';

interface Options {
  label: string;
  mode: EvadeMode;
  /** Контейнер с position: relative — в его границах кнопка и скачет. */
  field: HTMLElement;
  /** Кнопка «Да», нужна режиму swap. */
  partner: () => HTMLElement | null;
}

export interface NoButton {
  node: HTMLButtonElement;
  /** Снять обработчики: без этого они копятся от вопроса к вопросу. */
  destroy: () => void;
}

/**
 * Кнопка «Нет», которая не даётся в руки.
 *
 * У каждого вопроса своя повадка — иначе к четвёртому разу приём приедается.
 * На мыши уворот идёт от курсора, на тач-экранах курсора нет, поэтому там
 * кнопка срабатывает на pointerdown, до click.
 */
export function createNoButton({ label, mode, field, partner }: Options): NoButton {
  const btn = el('button', { class: 'btn btn--ghost btn--no', type: 'button' }, label);
  const controller = new AbortController();
  const { signal } = controller;

  let attempts = 0;
  let shift = { x: 0, y: 0 };

  const bounds = () => {
    const f = field.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    return {
      maxX: Math.max(0, (f.width - b.width) / 2 - 4),
      maxY: Math.max(0, (f.height - b.height) / 2 - 4),
    };
  };

  /** Скользит в сторону, противоположную курсору. */
  const runaway = (from?: { x: number; y: number }) => {
    const { maxX, maxY } = bounds();
    const r = btn.getBoundingClientRect();
    const dx = from ? r.left + r.width / 2 - from.x : Math.random() * 2 - 1;
    const dy = from ? r.top + r.height / 2 - from.y : Math.random() * 2 - 1;
    const length = Math.hypot(dx, dy) || 1;

    shift = {
      x: clamp(shift.x + (dx / length) * 95, -maxX, maxX),
      y: clamp(shift.y + (dy / length) * 48, -maxY, maxY),
    };

    btn.style.transition = 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)';
    btn.style.transform = `translate(${shift.x.toFixed(0)}px, ${shift.y.toFixed(0)}px)`;
  };

  /** Гаснет и возникает в другом месте, без движения между точками. */
  const teleport = () => {
    const { maxX, maxY } = bounds();
    btn.style.transition = 'opacity 0.11s linear';
    btn.style.opacity = '0';

    window.setTimeout(() => {
      shift = { x: (Math.random() * 2 - 1) * maxX, y: (Math.random() * 2 - 1) * maxY };
      btn.style.transition = 'none';
      btn.style.transform = `translate(${shift.x.toFixed(0)}px, ${shift.y.toFixed(0)}px)`;
      btn.style.opacity = '1';
    }, 110);
  };

  /** Съёживается с каждой попыткой, пока не пропадёт. */
  const shrink = () => {
    attempts += 1;
    const scale = Math.max(0, 1 - attempts * 0.26);
    btn.style.transition = 'transform 0.25s ease, opacity 0.25s ease';
    btn.style.transform = `scale(${scale.toFixed(2)}) rotate(${attempts * 8}deg)`;
    if (scale <= 0.02) {
      btn.style.opacity = '0';
      btn.style.pointerEvents = 'none';
    }
  };

  /** Меняется местами с «Да», перевернувшись через ребро. */
  const swap = () => {
    const yes = partner();
    if (!yes) return runaway();

    const swapped = btn.style.order === '-1';
    btn.style.order = swapped ? '0' : '-1';
    yes.style.order = swapped ? '-1' : '0';

    btn.style.transition = 'transform 0.28s ease';
    btn.style.transform = 'rotateY(180deg)';
    window.setTimeout(() => {
      btn.style.transform = 'rotateY(0deg)';
    }, 280);
  };

  const evade = (from?: { x: number; y: number }) => {
    switch (mode) {
      case 'teleport':
        return teleport();
      case 'shrink':
        return shrink();
      case 'swap':
        return swap();
      default:
        return runaway(from);
    }
  };

  field.addEventListener(
    'mousemove',
    (event) => {
      if (btn.style.pointerEvents === 'none') return;
      const r = btn.getBoundingClientRect();
      const distance = Math.hypot(
        event.clientX - (r.left + r.width / 2),
        event.clientY - (r.top + r.height / 2),
      );
      if (distance < r.width * 0.85) evade({ x: event.clientX, y: event.clientY });
    },
    { signal },
  );

  btn.addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType === 'mouse') return;
      event.preventDefault();
      evade({ x: event.clientX, y: event.clientY });
    },
    { signal },
  );

  // Мышь всё же догнала — «нет» не засчитываем
  btn.addEventListener(
    'click',
    (event) => {
      event.preventDefault();
      evade();
    },
    { signal },
  );

  return { node: btn, destroy: () => controller.abort() };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

import { el } from '../lib/dom';

interface Options {
  icon: string;
  label: string;
  onOpen: () => void;
}

export function createGiftBox({ icon, label, onOpen }: Options): HTMLButtonElement {
  const box = el(
    'button',
    { class: 'gift', type: 'button' },
    el('div', { class: 'gift__icon' }, icon),
    el('div', { class: 'gift__label' }, label),
  );

  box.addEventListener('click', () => {
    box.classList.add('is-open');
    onOpen();
  });

  return box;
}

/** Коробка, которая не открывается: дрожит и подписывается по-новому. */
export function createLockedBox({
  icon,
  label,
  messages,
}: {
  icon: string;
  label: string;
  messages: readonly string[];
}): { node: HTMLButtonElement; status: HTMLElement } {
  const status = el('p', { class: 'muted' }, messages[0] ?? '');
  const node = el(
    'button',
    { class: 'gift', type: 'button' },
    el('div', { class: 'gift__icon' }, icon),
    el('div', { class: 'gift__label' }, label),
  );

  let taps = 0;

  node.addEventListener('click', () => {
    node.classList.remove('gift--shake');
    // перезапуск CSS-анимации
    void node.offsetWidth;
    node.classList.add('gift--shake');

    taps = Math.min(taps + 1, messages.length - 1);
    status.textContent = messages[taps] ?? '';
  });

  return { node, status };
}

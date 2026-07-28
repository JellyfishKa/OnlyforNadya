import { el, scene } from '../lib/dom';
import { envelope } from '../content';
import { burst, startPetals } from '../lib/fx';

/** Первый экран. Пока не нажата кнопка — остальная страница недоступна. */
export function createEnvelopeScene(onOpen: () => void): HTMLElement {
  const button = el('button', { class: 'btn', type: 'button' }, envelope.button);
  const node = scene(
    'envelope',
    el('div', { class: 'envelope' }, '💌'),
    el('p', { class: 'muted' }, envelope.hint),
    button,
  );

  button.addEventListener('click', () => {
    document.body.classList.remove('is-locked');
    burst();
    startPetals();
    onOpen();
    node.nextElementSibling?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  });

  return node;
}

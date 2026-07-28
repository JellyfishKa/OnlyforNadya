import { el, scene } from '../lib/dom';
import { finale } from '../content';
import { fireworks } from '../lib/fx';
import { onEnter } from '../lib/observer';

/** Фейерверк, потом тишина — и текст плавно проступает. */
export function createFinaleScene(): HTMLElement {
  const lines = finale.lines.map((text) => el('p', { class: 'finale__line' }, text));
  const sign = el('p', { class: 'finale__sign' }, finale.sign);
  const node = scene('finale', ...lines, sign);

  onEnter(node, () => {
    fireworks();

    lines.forEach((line, index) => {
      window.setTimeout(() => line.classList.add('is-visible'), 1400 + index * 1500);
    });

    window.setTimeout(
      () => sign.classList.add('is-visible'),
      1400 + lines.length * 1500,
    );
  });

  return node;
}

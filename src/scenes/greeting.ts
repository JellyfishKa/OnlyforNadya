import { el, scene } from '../lib/dom';
import { greeting } from '../content';
import { onEnter } from '../lib/observer';

/** Заголовок печатается по буквам, когда экран попадает в кадр. */
export function createGreetingScene(): HTMLElement {
  const title = el('h1', { class: 'typing' }, '');
  const subtitle = el('p', { class: 'muted reveal' }, greeting.subtitle);
  const node = scene('greeting', title, subtitle);

  onEnter(node, () => {
    const letters = [...greeting.title];
    let index = 0;
    const timer = window.setInterval(() => {
      title.textContent = letters.slice(0, ++index).join('');
      if (index >= letters.length) {
        window.clearInterval(timer);
        title.classList.remove('typing');
        subtitle.classList.add('is-visible');
      }
    }, 62);
  });

  return node;
}

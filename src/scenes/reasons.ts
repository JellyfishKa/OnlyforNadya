import { el, scene } from '../lib/dom';
import { reasons } from '../content';
import { reveal } from '../lib/observer';

export function createReasonsScene(): HTMLElement {
  const list = el('ul', { class: 'reasons' });

  reasons.items.forEach((text, index) => {
    list.append(reveal(el('li', {}, text), index * 110));
  });

  return scene('reasons', el('h2', {}, reasons.title), list);
}

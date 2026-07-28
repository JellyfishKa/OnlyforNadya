import { el, scene } from '../lib/dom';
import { gifts, irlGift, letter } from '../content';
import { createGiftBox, createLockedBox } from '../components/gift-box';
import { createDateBuilder } from '../components/date-builder';

/** Три коробки и область, куда раскрывается выбранный подарок. */
export function createGiftsScene(): HTMLElement {
  const stage = el('div', { class: 'gift-stage' });
  const row = el('div', { class: 'gifts' });

  // Содержимое подарка появляется ниже коробок, за краем экрана.
  // Без доводки до него непонятно, что вообще что-то открылось.
  const show = (node: HTMLElement) => {
    stage.replaceChildren(node);
    window.requestAnimationFrame(() =>
      stage.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    );
  };

  const letterBox = createGiftBox({
    icon: gifts.cards[0]!.icon,
    label: gifts.cards[0]!.label,
    onOpen: () => show(renderLetter()),
  });

  const dateBox = createGiftBox({
    icon: gifts.cards[1]!.icon,
    label: gifts.cards[1]!.label,
    onOpen: () => show(createDateBuilder()),
  });

  const locked = createLockedBox({
    icon: gifts.cards[2]!.icon,
    label: gifts.cards[2]!.label,
    messages: [irlGift.locked, ...irlGift.taps],
  });

  locked.node.addEventListener('click', () => show(locked.status));

  row.append(letterBox, dateBox, locked.node);

  return scene(
    'gifts',
    el('h2', {}, gifts.title),
    el('p', { class: 'muted' }, gifts.hint),
    row,
    stage,
  );
}

function renderLetter(): HTMLElement {
  const box = el('div', { class: 'letter' });

  letter.paragraphs.forEach((text, index) => {
    const p = el('p', { class: 'letter__p' }, text);
    p.style.animationDelay = `${index * 260}ms`;
    box.append(p);
  });

  const sign = el('p', { class: 'letter__p letter__sign' }, letter.sign);
  sign.style.animationDelay = `${letter.paragraphs.length * 260}ms`;
  box.append(sign);

  return box;
}

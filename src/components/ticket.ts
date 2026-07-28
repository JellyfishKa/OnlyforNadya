import { el } from '../lib/dom';
import { dateBuilder, HER_NAME, SIGNATURE } from '../content';
import type { TicketModel } from '../lib/render-ticket';

export interface Choice {
  title: string;
  label: string;
}

/** Номер сертификата — стабильный, зависит только от выбора. */
function serial(choices: Choice[]): string {
  const base = choices.map((c) => c.label).join('|');
  let hash = 0;
  for (const char of base) hash = (hash * 31 + char.charCodeAt(0)) % 100000;
  return `№ ${String(hash).padStart(5, '0')}`;
}

/** Единая модель: из неё рисуется и вёрстка на экране, и картинка. */
export function buildTicketModel(choices: Choice[]): TicketModel {
  const t = dateBuilder.ticket;
  return {
    title: t.title,
    subtitle: t.subtitle,
    rows: [
      ...choices.map((choice) => ({ label: choice.title, value: choice.label })),
      { label: t.holder, value: HER_NAME },
      { label: t.issuer, value: SIGNATURE },
    ],
    serial: serial(choices),
    note: t.note,
  };
}

export function createTicket(model: TicketModel): HTMLElement {
  return el(
    'div',
    { class: 'ticket', id: 'ticket' },
    el('div', { class: 'ticket__title' }, model.title),
    el('div', { class: 'ticket__note' }, model.subtitle),
    ...model.rows.map((row) =>
      el('div', { class: 'ticket__row' }, el('span', {}, row.label), el('span', {}, row.value)),
    ),
    el('div', { class: 'ticket__seal' }, model.serial),
    el('div', { class: 'ticket__note' }, model.note),
  );
}

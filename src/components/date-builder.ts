import { el } from '../lib/dom';
import { burst } from '../lib/fx';
import { dateBuilder } from '../content';
import { buildTicketModel, createTicket, type Choice } from './ticket';
import { downloadBlob, renderTicket } from '../lib/render-ticket';

/** Пошаговый выбор свидания. По завершении показывает сертификат. */
export function createDateBuilder(): HTMLElement {
  const root = el('div', { class: 'builder' });
  const chosen: Choice[] = [];

  const renderStep = (index: number) => {
    root.replaceChildren();

    if (index >= dateBuilder.steps.length) {
      renderTicketStep();
      return;
    }

    const step = dateBuilder.steps[index]!;
    const options = el('div', { class: 'builder__options' });

    for (const option of step.options) {
      const button = el(
        'button',
        { class: 'option', type: 'button' },
        el('span', { class: 'option__icon' }, option.icon),
        el('span', {}, option.label),
      );

      button.addEventListener('click', () => {
        chosen.push({ title: step.title, label: option.label });
        renderStep(index + 1);
      });

      options.append(button);
    }

    root.append(
      el('h2', {}, step.title),
      el('p', { class: 'muted' }, `${index + 1} из ${dateBuilder.steps.length}`),
      options,
    );
  };

  const renderTicketStep = () => {
    const model = buildTicketModel(chosen);
    const ticket = createTicket(model);
    const save = el('button', { class: 'btn', type: 'button' }, dateBuilder.ticket.save);

    const note = el('p', { class: 'muted' });

    save.addEventListener('click', async () => {
      save.disabled = true;
      save.textContent = dateBuilder.ticket.saving;

      const blob = await renderTicket(model);
      if (blob) downloadBlob(blob, 'svidanie.png');

      if (blob) {
        save.textContent = dateBuilder.ticket.saved;
      } else {
        // Не вышло — билет никуда не делся, его всегда можно заскринить
        save.textContent = dateBuilder.ticket.save;
        save.disabled = false;
        note.textContent = dateBuilder.ticket.failed;
      }
    });

    root.replaceChildren(ticket, save, note);

    // Конфетти только здесь, в конце. На каждом шаге оно залепляло сертификат:
    // его canvas лежит поверх всей страницы.
    burst();
    ticket.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  renderStep(0);
  return root;
}

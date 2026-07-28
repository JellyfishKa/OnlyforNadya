import { el, scene } from '../lib/dom';
import { quiz } from '../content';
import { burst, hearts, pop } from '../lib/fx';
import { createNoButton, type EvadeMode } from '../components/runaway-button';

export function createQuizScene(): HTMLElement {
  const dots = el('div', { class: 'quiz__dots' });
  const dotNodes = quiz.questions.map(() => {
    const dot = el('div', { class: 'quiz__dot' });
    dots.append(dot);
    return dot;
  });

  const question = el('div', { class: 'quiz__q' });
  const buttons = el('div', { class: 'quiz__btns' });
  const box = el('div', { class: 'quiz' }, dots, question, buttons);

  let index = 0;
  let activeNo: { destroy: () => void } | null = null;

  const render = () => {
    // Обработчики предыдущей кнопки живут на общем контейнере —
    // без снятия они копятся и дёргают кнопку наперебой
    activeNo?.destroy();
    activeNo = null;

    if (index >= quiz.questions.length) {
      buttons.replaceChildren();
      question.textContent = '';
      box.append(el('div', { class: 'quiz__done' }, quiz.done));
      burst();
      return;
    }

    const current = quiz.questions[index]!;
    question.textContent = current.q;

    const yes = el('button', { class: 'btn', type: 'button' }, quiz.yes);
    const no = createNoButton({
      label: quiz.noLabel,
      mode: current.no as EvadeMode,
      field: buttons,
      partner: () => yes,
    });

    yes.addEventListener('click', (event) => {
      const origin = {
        x: event.clientX / window.innerWidth,
        y: event.clientY / window.innerHeight,
      };
      pop(origin);
      hearts(origin);
      dotNodes[index]?.classList.add('is-done');
      index += 1;
      render();
    });

    activeNo = no;
    buttons.replaceChildren(yes, no.node);
  };

  render();

  return scene('quiz', el('h2', {}, quiz.title), box);
}

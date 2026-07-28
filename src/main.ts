import './styles/base.css';

import { createEnvelopeScene } from './scenes/envelope';
import { createGreetingScene } from './scenes/greeting';
import { createReasonsScene } from './scenes/reasons';
import { createCounterScene } from './scenes/counter';
import { createQuizScene } from './scenes/quiz';
import { createGiftsScene } from './scenes/gifts';
import { createFinaleScene } from './scenes/finale';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app не найден');

// Браузер помнит позицию скролла между перезагрузками. При заблокированном
// скролле это открыло бы страницу с середины, мимо конверта.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

// Скролл заблокирован, пока не открыт конверт.
// Класс ставится из JS: если скрипт не выполнился, страница остаётся читаемой.
document.body.classList.add('is-locked');

app.append(
  createEnvelopeScene(() => {}),
  createGreetingScene(),
  createReasonsScene(),
  createCounterScene(),
  createQuizScene(),
  createGiftsScene(),
  createFinaleScene(),
);

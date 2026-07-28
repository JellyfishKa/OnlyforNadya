import confetti from 'canvas-confetti';

/**
 * Эффекты включены всегда и намеренно не смотрят на prefers-reduced-motion.
 *
 * Раньше смотрели — и на машине, где в системе выключена анимация интерфейса,
 * открытка выглядела мёртвой: ни конфетти, ни лепестков, ни печатающегося
 * текста. Для открытки на один вечер зрелищность важнее этой настройки.
 */

const PINK = ['#e8799a', '#ffb3c9', '#ffd6a5', '#c9b6ff', '#fff1a8', '#ff8fab'];

/** Всплеск у точки нажатия. */
export function pop(origin?: { x: number; y: number }): void {
  confetti({
    particleCount: 44,
    spread: 60,
    startVelocity: 30,
    scalar: 0.9,
    colors: PINK,
    origin: origin ?? { x: 0.5, y: 0.6 },
  });
}

/** Сердечки вверх — награда за «Да». */
export function hearts(origin?: { x: number; y: number }): void {
  const heart = confetti.shapeFromText({ text: '💗', scalar: 2 });
  confetti({
    particleCount: 20,
    spread: 75,
    startVelocity: 34,
    scalar: 2,
    shapes: [heart],
    origin: origin ?? { x: 0.5, y: 0.6 },
  });
}

/** Большое конфетти на всю ширину. */
export function burst(): void {
  confetti({
    particleCount: 170,
    spread: 100,
    startVelocity: 45,
    origin: { y: 0.6 },
    colors: PINK,
  });
}

/** Фейерверк: залпы из случайных точек. */
export function fireworks(durationMs = 6000): void {
  const end = Date.now() + durationMs;

  const shot = () => {
    confetti({
      particleCount: 70,
      startVelocity: 34,
      spread: 360,
      ticks: 90,
      colors: PINK,
      origin: { x: 0.12 + Math.random() * 0.76, y: 0.15 + Math.random() * 0.4 },
    });
    if (Date.now() < end) window.setTimeout(shot, 380);
  };

  shot();
}

/** Падающие лепестки и сердечки на фоне. */
export function startPetals(): () => void {
  const layer = document.createElement('div');
  layer.className = 'petals';
  document.body.append(layer);

  const glyphs = ['🌸', '💗', '🌷', '✨', '💮'];

  const timer = window.setInterval(() => {
    if (document.hidden || layer.childElementCount > 30) return;

    const petal = document.createElement('span');
    petal.className = 'petal';
    petal.textContent = glyphs[Math.floor(Math.random() * glyphs.length)]!;
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.fontSize = `${14 + Math.random() * 16}px`;

    const duration = 6 + Math.random() * 6;
    petal.style.animationDuration = `${duration}s`;
    petal.addEventListener('animationend', () => petal.remove());

    layer.append(petal);
  }, 480);

  return () => {
    window.clearInterval(timer);
    layer.remove();
  };
}

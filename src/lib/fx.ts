import confetti from 'canvas-confetti';
import { prefersReducedMotion } from './dom';

const PINK = ['#e8799a', '#ffb3c9', '#ffd6a5', '#c9b6ff', '#fff1a8'];

/** Небольшой всплеск у точки клика. */
export function pop(origin?: { x: number; y: number }): void {
  if (prefersReducedMotion()) return;
  confetti({
    particleCount: 36,
    spread: 55,
    startVelocity: 28,
    scalar: 0.85,
    colors: PINK,
    origin: origin ?? { x: 0.5, y: 0.6 },
    disableForReducedMotion: true,
  });
}

/** Большое конфетти на всю ширину. */
export function burst(): void {
  if (prefersReducedMotion()) return;
  confetti({
    particleCount: 150,
    spread: 90,
    origin: { y: 0.6 },
    colors: PINK,
    disableForReducedMotion: true,
  });
}

/** Фейерверк: несколько залпов подряд. */
export function fireworks(durationMs = 4000): void {
  if (prefersReducedMotion()) return;
  const end = Date.now() + durationMs;

  const shot = () => {
    confetti({
      particleCount: 60,
      startVelocity: 32,
      spread: 360,
      ticks: 70,
      colors: PINK,
      origin: { x: 0.15 + Math.random() * 0.7, y: 0.2 + Math.random() * 0.35 },
      disableForReducedMotion: true,
    });
    if (Date.now() < end) window.setTimeout(shot, 420);
  };

  shot();
}

/** Падающие лепестки и сердечки на фоне. */
export function startPetals(): () => void {
  if (prefersReducedMotion()) return () => {};

  const layer = document.createElement('div');
  layer.className = 'petals';
  document.body.append(layer);

  const glyphs = ['🌸', '💗', '🌷', '✨', '💮'];

  const timer = window.setInterval(() => {
    if (document.hidden || layer.childElementCount > 24) return;

    const petal = document.createElement('span');
    petal.className = 'petal';
    petal.textContent = glyphs[Math.floor(Math.random() * glyphs.length)]!;
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.fontSize = `${14 + Math.random() * 14}px`;

    const duration = 7 + Math.random() * 6;
    petal.style.animationDuration = `${duration}s`;
    petal.addEventListener('animationend', () => petal.remove());

    layer.append(petal);
  }, 700);

  return () => {
    window.clearInterval(timer);
    layer.remove();
  };
}

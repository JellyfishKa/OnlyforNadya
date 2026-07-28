export interface Elapsed {
  d: number;
  h: number;
  m: number;
  s: number;
}

export function elapsedSince(from: Date, now: Date = new Date()): Elapsed {
  const total = Math.max(0, Math.floor((now.getTime() - from.getTime()) / 1000));
  return {
    d: Math.floor(total / 86400),
    h: Math.floor(total / 3600) % 24,
    m: Math.floor(total / 60) % 60,
    s: total % 60,
  };
}

/** Запускает тиканье раз в секунду, возвращает функцию остановки. */
export function tick(from: Date, onTick: (value: Elapsed) => void): () => void {
  onTick(elapsedSince(from));
  const id = window.setInterval(() => onTick(elapsedSince(from)), 1000);
  return () => window.clearInterval(id);
}

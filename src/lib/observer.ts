/** Добавляет .is-visible, когда элемент появляется в кадре. */
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const node = entry.target as HTMLElement;
      const delay = Number(node.dataset.revealDelay ?? 0);
      window.setTimeout(() => node.classList.add('is-visible'), delay);
      observer.unobserve(node);
    }
  },
  { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
);

export function reveal<T extends HTMLElement>(node: T, delayMs = 0): T {
  node.classList.add('reveal');
  if (delayMs) node.dataset.revealDelay = String(delayMs);
  observer.observe(node);
  return node;
}

/** Одноразовый колбэк, когда элемент показался. */
export function onEnter(node: HTMLElement, fn: () => void): void {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        io.disconnect();
        fn();
      }
    },
    { threshold: 0.4 },
  );
  io.observe(node);
}

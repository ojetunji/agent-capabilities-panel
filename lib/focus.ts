/**
 * After a control removes itself, move focus somewhere sensible instead of
 * letting it fall back to <body>. Runs after React has committed.
 */
export function focusAfterRemoval(selector: string, index: number, fallbackId: string) {
  requestAnimationFrame(() => {
    const items = [...document.querySelectorAll<HTMLElement>(selector)];
    const target = items[Math.min(index, items.length - 1)] ?? document.getElementById(fallbackId);
    target?.focus();
  });
}

export function focusById(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}

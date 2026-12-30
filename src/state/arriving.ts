let opened = false;
let stayUntil = 0;

/** Call when a tab is tapped, as people expect to stay on the bar and move between tabs. */
export function stayOnTab() {
  stayUntil = Date.now() + 1000;
}

/**
 * Names the page and moves screen readers and keyboards to its heading. In a web app, nothing tells
 * them otherwise that the screen has changed.
 */
export function arrive(title: string, heading: unknown) {
  if (typeof document === 'undefined') return;
  document.title = title;
  const stay = !opened || Date.now() < stayUntil;
  opened = true;
  stayUntil = 0;
  // The first page is read from the top as usual.
  if (!stay && heading instanceof HTMLElement) heading.focus({ preventScroll: true });
}

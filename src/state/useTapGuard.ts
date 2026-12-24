import { useRef } from 'react';

const DOUBLE_TAP_MS = 400;

/**
 * Ignores the second half of a double tap. Without it, that tap can land on whatever has just
 * replaced the button, such as "Carry on", or undo what the first one did.
 * Give separate controls separate keys, so tapping one never blocks another.
 */
export function useTapGuard() {
  const last = useRef<Record<string, number>>({});
  return (key: string, action: () => void) => {
    const now = Date.now();
    const since = now - (last.current[key] ?? -Infinity);
    if (since >= 0 && since < DOUBLE_TAP_MS) return;
    last.current[key] = now;
    action();
  };
}

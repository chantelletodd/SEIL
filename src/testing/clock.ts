import { act } from '@testing-library/react-native';

const realSetTimeout = globalThis.setTimeout;

/** Fakes only the date, so waiting still works. Undo with jest.useRealTimers(). */
export const setTime = (now: Date) =>
  jest.useFakeTimers({
    now,
    doNotFake: [
      'hrtime', 'nextTick', 'performance', 'queueMicrotask', 'requestAnimationFrame', 'cancelAnimationFrame',
      'requestIdleCallback', 'cancelIdleCallback', 'setImmediate', 'clearImmediate', 'setInterval',
      'clearInterval', 'setTimeout', 'clearTimeout',
    ],
  });

/** Moves on a second, so the next tap isn't taken for a double tap. */
export const passTime = () => jest.setSystemTime(Date.now() + 1000);

/**
 * Waits in real time until `ready` is true. Expo Router's renderRouter turns on fake timers, so findBy
 * waits in pretend time, and real background work such as checking a passcode never finishes in it.
 */
export async function waitForReal(ready: () => boolean) {
  for (let tries = 0; tries < 200 && !ready(); tries++) {
    await act(() => new Promise<void>((resolve) => void realSetTimeout(resolve, 20)));
  }
  if (!ready()) throw new Error('Waited 4 seconds, but it never happened');
}

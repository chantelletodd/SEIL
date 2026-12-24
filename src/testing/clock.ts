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

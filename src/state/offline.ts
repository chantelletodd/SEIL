import { Platform } from 'react-native';

import { findPlace } from './installed';

const RETRY_AFTER_MS = 20_000;

/**
 * Keeps a copy of the app on the device, so it opens without a connection. Only in the published
 * build, as a kept copy would hide code changes while developing.
 */
export function startOffline() {
  if (Platform.OS !== 'web' || __DEV__) return;
  if ('serviceWorker' in navigator) void keepCopy(5);
  // Asks for saved data to be kept when space runs low. Only from the home screen, as some browsers show a question.
  if (findPlace() === 'home-screen') navigator.storage?.persist?.().catch(warn);
}

/** One missed file cancels the whole copy, so this tries again. Files already kept aren't downloaded twice. */
async function keepCopy(triesLeft: number) {
  const retry = () => {
    if (triesLeft > 0) setTimeout(() => void keepCopy(triesLeft - 1), RETRY_AFTER_MS);
  };
  try {
    const { installing } = await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });
    installing?.addEventListener('statechange', function check() {
      if (installing.state === 'redundant') retry();
      // It has finished either way, so a later version replacing it isn't mistaken for a failure.
      if (installing.state !== 'installing') installing.removeEventListener('statechange', check);
    });
  } catch (error) {
    // The app still works online.
    warn(error);
    retry();
  }
}

const warn = (error: unknown) => console.warn('Could not get ready for offline use', error);

import { useSyncExternalStore } from 'react';

/** Where the app is running: from the home screen, in a phone's browser, or anywhere else. */
export type Place = 'home-screen' | 'phone-browser' | 'elsewhere';

export function findPlace(): Place {
  if (typeof window === 'undefined' || !window.matchMedia) return 'elsewhere';
  if (window.matchMedia('(display-mode: standalone)').matches) return 'home-screen';
  return window.matchMedia('(pointer: coarse)').matches ? 'phone-browser' : 'elsewhere';
}

const never = () => () => {};

/** Says 'elsewhere' while the page is built and first drawn, then the real answer. */
export function usePlace(): Place {
  return useSyncExternalStore(never, findPlace, () => 'elsewhere');
}

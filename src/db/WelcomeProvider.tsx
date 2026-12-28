import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { useDatabase } from './DatabaseProvider';
import { loadSettings, saveSettings } from './settings';
import { databaseForSaving } from './open';

type Welcome = {
  /** Whether this person has been through the welcome, or null while that loads. */
  welcomed: boolean | null;
  /** Ends the welcome for good. People who skip don't get the tip. */
  finishWelcome: (options: { showTip: boolean }) => Promise<void>;
  tipShown: boolean;
  closeTip: () => void;
};

const WelcomeContext = createContext<Welcome | null>(null);

export function WelcomeProvider({ children }: { children: ReactNode }) {
  const database = useDatabase();
  const db = database.status === 'ready' ? database.db : null;
  const canLoad = database.status !== 'unavailable';
  const [loaded, setLoaded] = useState<boolean | null>(null);
  const [tipShown, setTipShown] = useState(false);

  useEffect(() => {
    if (!db) return;
    let active = true;
    loadSettings(db)
      .then((settings) => settings.onboarded)
      .catch((error: unknown) => {
        console.error('Could not load settings', error);
        return true; // don't trap anyone in the welcome
      })
      .then((onboarded) => {
        if (active) setLoaded(onboarded);
      });
    return () => {
      active = false;
    };
  }, [db]);

  const finishWelcome = async ({ showTip }: { showTip: boolean }) => {
    setTipShown(showTip);
    try {
      const saveTo = await databaseForSaving();
      if (saveTo) await saveSettings(saveTo, { onboarded: true });
    } catch (error) {
      // Worst case, they see the welcome again next time.
      console.error('Could not save that the welcome is done', error);
    }
    setLoaded(true);
  };

  const closeTip = useCallback(() => setTipShown(false), []);
  const welcomed = loaded ?? (canLoad ? null : false);

  return (
    <WelcomeContext value={{ welcomed, finishWelcome, tipShown, closeTip }}>{children}</WelcomeContext>
  );
}

export function useWelcome(): Welcome {
  const value = useContext(WelcomeContext);
  if (!value) throw new Error('useWelcome needs a WelcomeProvider above it');
  return value;
}

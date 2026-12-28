import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import type { CrystalId } from '@/content/crystals';

import { useDatabase } from './DatabaseProvider';
import { loadFocus, saveFocus } from './focus';
import { databaseForSaving } from './open';

type Focus = {
  /** The chosen crystals in order, or null while they load. */
  focus: readonly CrystalId[] | null;
  /** False when this page can't save, so a choice only lasts until it closes. */
  lasting: boolean;
  /** Rejects if saving fails, and keeps the earlier choice. */
  changeFocus: (ids: readonly CrystalId[]) => Promise<void>;
};

const FocusContext = createContext<Focus | null>(null);

export function FocusProvider({ children }: { children: ReactNode }) {
  const database = useDatabase();
  const db = database.status === 'ready' ? database.db : null;
  const lasting = database.status !== 'unavailable';
  const [focus, setFocus] = useState<readonly CrystalId[] | null>(null);

  useEffect(() => {
    if (!db) return;
    let active = true;
    loadFocus(db)
      .catch((error: unknown) => {
        console.error('Could not load the focus crystals', error);
        return [];
      })
      .then((ids) => {
        if (active) setFocus(ids);
      });
    return () => {
      active = false;
    };
  }, [db]);

  const current = focus ?? (lasting ? null : []);

  const changeFocus = async (ids: readonly CrystalId[]) => {
    if (current && ids.join() === current.join()) return;
    const saveTo = await databaseForSaving();
    if (saveTo) await saveFocus(saveTo, ids, new Date().toISOString());
    setFocus(ids);
  };

  return <FocusContext value={{ focus: current, lasting, changeFocus }}>{children}</FocusContext>;
}

export function useFocus(): Focus {
  const value = useContext(FocusContext);
  if (!value) throw new Error('useFocus needs a FocusProvider above it');
  return value;
}

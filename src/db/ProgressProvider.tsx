import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import type { CrystalId } from '@/content/crystals';

import { onSavedChange } from './changes';
import { useDatabase } from './DatabaseProvider';
import { loadActivity, loadLights, type Activity, type Light, type Lights } from './progress';

type Progress = {
  /** False when this page can't save, so there is nothing to look back on. */
  lasting: boolean;
  /** Whether saved data is open yet. */
  ready: boolean;
  lightOf: (id: CrystalId) => Light;
  activity: (id: CrystalId, limit: number) => Promise<{ items: Activity[]; more: boolean }>;
};

const ProgressContext = createContext<Progress | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const database = useDatabase();
  const db = database.status === 'ready' ? database.db : null;
  const [lights, setLights] = useState<Lights>({});

  useEffect(() => {
    if (!db) return;
    let latest = 0;
    const load = () => {
      const turn = ++latest;
      loadLights(db).then(
        (next) => {
          if (turn === latest) setLights(next);
        },
        (error: unknown) => console.error('Could not load how the crystals have grown', error),
      );
    };
    load();
    const stop = onSavedChange(load);
    return () => {
      latest = -1;
      stop();
    };
  }, [db]);

  const value: Progress = {
    lasting: database.status !== 'unavailable',
    ready: db !== null,
    lightOf: (id) => lights[id] ?? 0,
    activity: async (id, limit) => (db ? loadActivity(db, id, limit) : { items: [], more: false }),
  };

  return <ProgressContext value={value}>{children}</ProgressContext>;
}

export function useProgress(): Progress {
  const value = useContext(ProgressContext);
  if (!value) throw new Error('useProgress needs a ProgressProvider above it');
  return value;
}

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { canSave, openDatabase } from './open';
import type { Db } from './schema';

export type DatabaseState =
  | { status: 'opening' }
  | { status: 'ready'; db: Db }
  | { status: 'waiting' } // another tab has it
  | { status: 'unavailable' } // this page or browser can't save
  | { status: 'failed'; error: unknown };

// Long enough for a page that is just reloading to let go of the database.
const WAITING_AFTER_MS = 2500;

const DatabaseContext = createContext<DatabaseState>({ status: 'opening' });

export function DatabaseProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DatabaseState>({ status: 'opening' });

  useEffect(() => {
    let active = true;
    const update = (next: DatabaseState) => {
      if (active) setState(next);
    };
    if (!canSave()) {
      update({ status: 'unavailable' });
      return;
    }
    const timer = setTimeout(() => update({ status: 'waiting' }), WAITING_AFTER_MS);
    const { claimed, db } = openDatabase();
    const stopTimer = () => clearTimeout(timer);
    claimed.then(stopTimer, stopTimer);
    db.then(
      (database) => update({ status: 'ready', db: database }),
      (error: unknown) => {
        console.error('Could not open the database', error);
        update({ status: 'failed', error });
      },
    );
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  return <DatabaseContext value={state}>{children}</DatabaseContext>;
}

export function useDatabase(): DatabaseState {
  return useContext(DatabaseContext);
}

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { buildCopy } from './copy';
import { useDatabase } from './DatabaseProvider';
import { deleteEntry, hasLockedEntries, loadEntries, saveEntry, type Entry } from './journal';
import { checkPasscode, hasPasscode, savePasscode, startAgain } from './passcode';
import type { Db } from './schema';

/** Every change rejects if saving fails, and changes nothing. */
type Journal = {
  /** False when this page can't save. Entries then last until it closes, and can't be locked. */
  lasting: boolean;
  /** Whether a passcode has been chosen, or null while that loads. */
  passcodeSet: boolean | null;
  save: (entry: Entry) => Promise<void>;
  remove: (entry: Entry) => Promise<void>;
  /** Unlocked entries, newest first. */
  loadOpen: () => Promise<Entry[]>;
  /** Locked entries, or null if the passcode is wrong. */
  unlock: (code: string) => Promise<Entry[] | null>;
  choosePasscode: (code: string) => Promise<void>;
  /** Deletes the passcode and every locked entry, for good. */
  startAgain: () => Promise<void>;
  anyLocked: () => Promise<boolean>;
  /** The text of a copy, with locked entries only if their passcode is given. Null if it is wrong. */
  makeCopy: (code?: string) => Promise<string | null>;
};

const JournalContext = createContext<Journal | null>(null);

export function JournalProvider({ children }: { children: ReactNode }) {
  const database = useDatabase();
  const db = database.status === 'ready' ? database.db : null;
  const lasting = database.status !== 'unavailable';
  const [passcode, setPasscode] = useState<boolean | null>(null);
  // Only used when this page can't save. Locked entries never wait here.
  const [unsaved, setUnsaved] = useState<readonly Entry[]>([]);

  useEffect(() => {
    if (!db) return;
    let active = true;
    hasPasscode(db)
      .then((set) => {
        if (active) setPasscode(set);
      })
      .catch((error: unknown) => console.error('Could not check for a passcode', error));
    return () => {
      active = false;
    };
  }, [db]);

  const needDb = (): Db => {
    if (!db) throw new Error('This page can’t reach saved data');
    return db;
  };

  const value: Journal = {
    lasting,
    passcodeSet: lasting ? passcode : false,
    save: async (entry) => {
      if (lasting) await saveEntry(needDb(), entry);
      else setUnsaved((entries) => [entry, ...entries].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    },
    remove: async (entry) => {
      if (lasting) await deleteEntry(needDb(), entry);
      else setUnsaved((entries) => entries.filter((each) => each.createdAt !== entry.createdAt));
    },
    loadOpen: async () => (lasting ? loadEntries(needDb(), { locked: false }) : [...unsaved]),
    unlock: async (code) =>
      (await checkPasscode(needDb(), code)) ? loadEntries(needDb(), { locked: true }) : null,
    choosePasscode: async (code) => {
      await savePasscode(needDb(), code);
      setPasscode(true);
    },
    startAgain: async () => {
      await startAgain(needDb());
      setPasscode(false);
    },
    anyLocked: async () => hasLockedEntries(needDb()),
    makeCopy: async (code) => {
      if (code !== undefined && !(await checkPasscode(needDb(), code))) return null;
      return buildCopy(needDb(), { includeLocked: code !== undefined }, new Date());
    },
  };

  return <JournalContext value={value}>{children}</JournalContext>;
}

export function useJournal(): Journal {
  const value = useContext(JournalContext);
  if (!value) throw new Error('useJournal needs a JournalProvider above it');
  return value;
}

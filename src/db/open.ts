import { openDatabaseAsync } from 'expo-sqlite';
import { Platform } from 'react-native';

import { migrate, type Db } from './schema';

const DATABASE_NAME = 'seil.db';
const LOCK_NAME = 'seil-database';

/** Browsers only allow saved files on secure pages: https, or localhost while developing. */
export function canSave(): boolean {
  if (Platform.OS !== 'web') return true;
  return window.isSecureContext && 'locks' in navigator && 'storage' in navigator;
}

/**
 * Waits until no other tab is using the database, then keeps it for as long as this tab is open.
 * The browser lets go of the lock by itself when the tab closes.
 */
function claimDatabase(): Promise<void> {
  if (Platform.OS !== 'web') return Promise.resolve();
  return new Promise((resolve, reject) => {
    navigator.locks
      .request(LOCK_NAME, () => {
        resolve();
        return new Promise<never>(() => {});
      })
      .catch(reject);
  });
}

export type OpenDatabase = {
  /** Settles once no other tab is using the database. */
  claimed: Promise<void>;
  db: Promise<Db>;
};

function open(): OpenDatabase {
  const claimed = claimDatabase();
  const db = claimed.then(async () => {
    const database = await openDatabaseAsync(DATABASE_NAME);
    await migrate(database);
    return database;
  });
  return { claimed, db };
}

// Kept on globalThis so a code refresh while developing reuses the open database.
const shared = globalThis as { __seilDatabase?: OpenDatabase };

export function openDatabase(): OpenDatabase {
  return (shared.__seilDatabase ??= open());
}

/**
 * The database to save to, waiting if it is still opening, or null when this page can't save.
 * Use this for every change, so a quick tap just after opening isn't lost.
 */
export async function databaseForSaving(): Promise<Db | null> {
  return canSave() ? openDatabase().db : null;
}

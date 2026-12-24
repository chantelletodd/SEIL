import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

import type { Db } from '@/db/schema';

// Runs our SQL on Node's own SQLite. The browser version is checked in a real browser.
export function memoryDb() {
  const raw = new DatabaseSync(':memory:');
  const db = {
    execAsync: async (sql: string) => raw.exec(sql),
    runAsync: async (sql: string, params: SQLInputValue[] = []) => raw.prepare(sql).run(...params),
    getFirstAsync: async (sql: string) => raw.prepare(sql).get() ?? null,
    getAllAsync: async (sql: string, params: SQLInputValue[] = []) => raw.prepare(sql).all(...params),
    withTransactionAsync: async (work: () => Promise<void>) => {
      raw.exec('BEGIN');
      try {
        await work();
        raw.exec('COMMIT');
      } catch (error) {
        raw.exec('ROLLBACK');
        throw error;
      }
    },
  } as unknown as Db;
  return { raw, db };
}

import type { SQLiteDatabase } from 'expo-sqlite';

// Only the async calls we use. On web, SQLite's *Sync calls need security headers that
// iPhone Safari does not support, so leaving them out here stops them being used by accident.
export type Db = Pick<
  SQLiteDatabase,
  'execAsync' | 'runAsync' | 'getFirstAsync' | 'getAllAsync' | 'withTransactionAsync'
>;

// Each entry upgrades the database by one version. Once released, never edit an entry: add a new one.
// Dates are ISO 8601 text.
export const migrations: readonly string[] = [
  `
  CREATE TABLE settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    onboarded INTEGER NOT NULL DEFAULT 0 CHECK (onboarded IN (0, 1)),
    focus_chosen_on TEXT,
    last_checkin_on TEXT
  );
  INSERT INTO settings (id) VALUES (1);

  CREATE TABLE focus (
    position INTEGER PRIMARY KEY CHECK (position BETWEEN 1 AND 3),
    pillar_id TEXT NOT NULL UNIQUE
  );

  CREATE TABLE custom_item (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pillar_id TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('habit', 'goal')),
    text TEXT NOT NULL,
    replaces TEXT
  );

  CREATE TABLE goal (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pillar_id TEXT NOT NULL,
    text TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'held' CHECK (status IN ('held', 'done', 'let go')),
    created_at TEXT NOT NULL
  );

  CREATE TABLE completion (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pillar_id TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('habit', 'goal')),
    text TEXT NOT NULL,
    done_at TEXT NOT NULL,
    felt_during TEXT,
    felt_after TEXT
  );

  CREATE TABLE journal_entry (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pillar_id TEXT NOT NULL,
    prompt TEXT NOT NULL,
    chip TEXT,
    text TEXT,
    locked INTEGER NOT NULL DEFAULT 0 CHECK (locked IN (0, 1)),
    created_at TEXT NOT NULL
  );
  `,
  // Clears what the week 2 test page saved. Nobody could choose a focus before this version.
  `
  DELETE FROM focus;
  UPDATE settings SET focus_chosen_on = NULL;
  `,
  // A scrambled passcode, as "salt:hash". Never the digits themselves.
  'ALTER TABLE settings ADD COLUMN passcode TEXT;',
  "ALTER TABLE settings ADD COLUMN text_size TEXT NOT NULL DEFAULT 'standard' CHECK (text_size IN ('standard', 'large', 'larger'));",
];

/** Brings the database up to date. Each step fully succeeds or changes nothing. */
export async function migrate(db: Db, steps = migrations): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  if (current > steps.length) {
    throw new Error(`Saved data is version ${current}, but this app only knows ${steps.length}.`);
  }
  for (let version = current; version < steps.length; version++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(steps[version]);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}

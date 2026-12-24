import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

import type { CrystalId } from '@/content/crystals';
import { loadFocus, saveFocus } from '@/db/focus';
import { migrate, migrations, type Db } from '@/db/schema';
import { loadSettings, saveSettings } from '@/db/settings';

// Runs our SQL on Node's own SQLite. The browser version is checked in a real browser.
function memoryDb() {
  const raw = new DatabaseSync(':memory:');
  const db = {
    execAsync: async (sql: string) => raw.exec(sql),
    runAsync: async (sql: string, params: SQLInputValue[] = []) => raw.prepare(sql).run(...params),
    getFirstAsync: async (sql: string) => raw.prepare(sql).get() ?? null,
    getAllAsync: async (sql: string) => raw.prepare(sql).all(),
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

async function ready() {
  const opened = memoryDb();
  await migrate(opened.db);
  return opened;
}

describe('migrate', () => {
  it('creates the six tables', async () => {
    const { raw } = await ready();
    const names = raw
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
      .all()
      .map((row) => row.name);
    expect(names).toEqual(['completion', 'custom_item', 'focus', 'goal', 'journal_entry', 'settings']);
  });

  it('keeps saved data when run again and when upgrading', async () => {
    const { db } = await ready();
    await saveFocus(db, ['citrine']);
    await migrate(db);
    await migrate(db, [...migrations, 'ALTER TABLE settings ADD COLUMN extra TEXT']);
    expect(await loadFocus(db)).toEqual(['citrine']);
  });

  it('undoes a step that fails part way', async () => {
    const { raw, db } = await ready();
    await expect(migrate(db, [...migrations, 'CREATE TABLE half (id); NOT SQL'])).rejects.toThrow();
    expect(raw.prepare("SELECT name FROM sqlite_master WHERE name = 'half'").get()).toBeUndefined();
    expect(raw.prepare('PRAGMA user_version').get()?.user_version).toBe(migrations.length);
  });

  it('refuses data from a newer version of the app', async () => {
    const { raw, db } = await ready();
    raw.exec('PRAGMA user_version = 99');
    await expect(migrate(db)).rejects.toThrow('version 99');
  });
});

describe('settings', () => {
  it('starts empty and changes only what it is given', async () => {
    const { db } = await ready();
    expect(await loadSettings(db)).toEqual({ onboarded: false, focusChosenOn: null, lastCheckinOn: null });
    await saveSettings(db, { onboarded: true });
    await saveSettings(db, { focusChosenOn: '2027-01-11' });
    expect(await loadSettings(db)).toEqual({ onboarded: true, focusChosenOn: '2027-01-11', lastCheckinOn: null });
  });
});

describe('focus', () => {
  it('keeps the order chosen and replaces the earlier choice', async () => {
    const { db } = await ready();
    await saveFocus(db, ['carnelian', 'amethyst', 'citrine']);
    await saveFocus(db, ['clear-quartz', 'amethyst']);
    expect(await loadFocus(db)).toEqual(['clear-quartz', 'amethyst']);
  });

  it.each<[string, CrystalId[]]>([
    ['a fourth crystal', ['bloodstone', 'amethyst', 'citrine', 'carnelian']],
    ['the same crystal twice', ['bloodstone', 'bloodstone']],
  ])('refuses %s and keeps the earlier choice', async (_name, ids) => {
    const { db } = await ready();
    await saveFocus(db, ['amethyst']);
    await expect(saveFocus(db, ids)).rejects.toThrow();
    expect(await loadFocus(db)).toEqual(['amethyst']);
  });

  it('handles two saves at once', async () => {
    const { db } = await ready();
    await Promise.all([saveFocus(db, ['amethyst', 'citrine']), saveFocus(db, ['carnelian'])]);
    expect(await loadFocus(db)).toEqual(['carnelian']);
  });
});

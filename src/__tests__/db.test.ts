import type { CrystalId } from '@/content/crystals';
import { loadFocus, saveFocus } from '@/db/focus';
import { migrate, migrations } from '@/db/schema';
import { loadSettings, saveSettings } from '@/db/settings';
import { memoryDb } from '@/testing/memoryDb';

const day = '2027-01-18T09:00:00.000Z';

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
    await saveFocus(db, ['citrine'], day);
    await migrate(db);
    await migrate(db, [...migrations, 'ALTER TABLE settings ADD COLUMN extra TEXT']);
    expect(await loadFocus(db)).toEqual(['citrine']);
  });

  it('clears what the week 2 test page saved', async () => {
    const { db } = memoryDb();
    await migrate(db, migrations.slice(0, 1));
    await saveFocus(db, ['amethyst'], day);
    await migrate(db);
    expect(await loadFocus(db)).toEqual([]);
    expect((await loadSettings(db)).focusChosenOn).toBeNull();
  });

  it('adds the passcode without touching goals, habits or focus', async () => {
    const { raw, db } = memoryDb();
    await migrate(db, migrations.slice(0, 2));
    await saveFocus(db, ['citrine'], day);
    raw.exec("INSERT INTO goal (pillar_id, text, created_at) VALUES ('citrine', 'A goal', '2027-02-01')");
    raw.exec("INSERT INTO completion (pillar_id, type, text, done_at) VALUES ('citrine', 'habit', 'A habit', '2027-02-01')");
    await migrate(db);
    expect(await loadFocus(db)).toEqual(['citrine']);
    expect(raw.prepare('SELECT text FROM goal').get()?.text).toBe('A goal');
    expect(raw.prepare('SELECT text FROM completion').get()?.text).toBe('A habit');
    expect(raw.prepare('SELECT passcode FROM settings').get()?.passcode).toBeNull();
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
    expect(await loadSettings(db)).toEqual({ onboarded: false, focusChosenOn: null, lastCheckinOn: null, textSize: 'standard' });
    await saveSettings(db, { onboarded: true });
    await saveSettings(db, { focusChosenOn: '2027-01-11' });
    expect(await loadSettings(db)).toEqual({ onboarded: true, focusChosenOn: '2027-01-11', lastCheckinOn: null, textSize: 'standard' });
  });
});

describe('focus', () => {
  it('keeps the order chosen and replaces the earlier choice', async () => {
    const { db } = await ready();
    await saveFocus(db, ['carnelian', 'amethyst', 'citrine'], day);
    await saveFocus(db, ['clear-quartz', 'amethyst'], day);
    expect(await loadFocus(db)).toEqual(['clear-quartz', 'amethyst']);
    expect((await loadSettings(db)).focusChosenOn).toBe(day);
    await saveFocus(db, [], day);
    expect((await loadSettings(db)).focusChosenOn).toBeNull();
  });

  it.each<[string, CrystalId[]]>([
    ['a fourth crystal', ['bloodstone', 'amethyst', 'citrine', 'carnelian']],
    ['the same crystal twice', ['bloodstone', 'bloodstone']],
  ])('refuses %s and keeps the earlier choice', async (_name, ids) => {
    const { db } = await ready();
    await saveFocus(db, ['amethyst'], day);
    await expect(saveFocus(db, ids, day)).rejects.toThrow();
    expect(await loadFocus(db)).toEqual(['amethyst']);
  });

  it('handles two saves at once', async () => {
    const { db } = await ready();
    await Promise.all([saveFocus(db, ['amethyst', 'citrine'], day), saveFocus(db, ['carnelian'], day)]);
    expect(await loadFocus(db)).toEqual(['carnelian']);
  });
});

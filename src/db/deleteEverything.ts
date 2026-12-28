import type { Db } from './schema';
import { inTransaction } from './transaction';

/** Removes everything someone has saved, as if Seil had just been opened for the first time. */
export async function deleteEverything(db: Db): Promise<void> {
  const tables = await db.getAllAsync<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'",
  );
  await inTransaction(db, async () => {
    // Every table, so one added later can't be forgotten here.
    for (const { name } of tables) await db.runAsync(`DELETE FROM "${name}"`);
    await db.runAsync('INSERT INTO settings (id) VALUES (1)');
  });
  try {
    // Rebuilds the file, so deleted words don't linger in its unused space.
    await db.execAsync('VACUUM');
  } catch (error) {
    console.warn('Everything was deleted, but the file could not be tidied', error);
  }
}

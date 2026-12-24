import { isCrystalId, type CrystalId } from '@/content/crystals';

import type { Db } from './schema';
import { saveSettings } from './settings';

export const maxFocus = 3;

/** The chosen crystals, in order. */
export async function loadFocus(db: Db): Promise<CrystalId[]> {
  const rows = await db.getAllAsync<{ pillar_id: string }>(
    'SELECT pillar_id FROM focus ORDER BY position',
  );
  return rows.map((row) => row.pillar_id).filter(isCrystalId);
}

// Saves run one after another, so two quick taps can't overlap.
let lastSave: Promise<unknown> = Promise.resolve();

/** Replaces the chosen crystals and the date they were chosen. If it fails, the earlier choice is kept. */
export function saveFocus(db: Db, ids: readonly CrystalId[], chosenOn: string): Promise<void> {
  const save = lastSave.then(() =>
    db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM focus');
      for (const [index, id] of ids.entries()) {
        await db.runAsync('INSERT INTO focus (position, pillar_id) VALUES (?, ?)', [index + 1, id]);
      }
      await saveSettings(db, { focusChosenOn: ids.length > 0 ? chosenOn : null });
    }),
  );
  lastSave = save.catch(() => {});
  return save;
}

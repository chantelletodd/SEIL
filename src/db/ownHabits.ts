import { isCrystalId } from '@/content/crystals';
import type { OwnHabit } from '@/content/habits';

import type { Db } from './schema';
import { inTransaction } from './transaction';

export async function loadOwnHabits(db: Db): Promise<OwnHabit[]> {
  const rows = await db.getAllAsync<{ pillar_id: string; text: string; replaces: string }>(
    "SELECT pillar_id, text, replaces FROM custom_item WHERE type = 'habit' AND replaces IS NOT NULL ORDER BY id",
  );
  return rows.flatMap(({ pillar_id, text, replaces }) =>
    isCrystalId(pillar_id) ? [{ pillar: pillar_id, text, replaces }] : [],
  );
}

/** Puts someone's own habit in place of a suggestion, or of what they wrote there before. */
export function saveOwnHabit(db: Db, { pillar, text, replaces }: OwnHabit): Promise<void> {
  return inTransaction(db, async () => {
    await removeOwnHabit(db, { pillar, replaces });
    await db.runAsync("INSERT INTO custom_item (pillar_id, type, text, replaces) VALUES (?, 'habit', ?, ?)", [
      pillar,
      text,
      replaces,
    ]);
  });
}

/** Brings the suggestion back. */
export async function removeOwnHabit(db: Db, { pillar, replaces }: Omit<OwnHabit, 'text'>): Promise<void> {
  await db.runAsync("DELETE FROM custom_item WHERE type = 'habit' AND pillar_id = ? AND replaces = ?", [
    pillar,
    replaces,
  ]);
}

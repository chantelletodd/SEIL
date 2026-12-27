import { isCrystalId } from '@/content/crystals';
import type { Habit } from '@/content/habits';
import { startOfDay } from '@/state/day';

import { announceSavedChange } from './changes';
import type { Db } from './schema';

const since = (now: Date) => startOfDay(now).toISOString();

/** The habits done today. */
export async function loadHabitsDone(db: Db, now: Date): Promise<Habit[]> {
  const rows = await db.getAllAsync<{ pillar_id: string; text: string }>(
    "SELECT pillar_id, text FROM completion WHERE type = 'habit' AND done_at >= ? ORDER BY id",
    [since(now)],
  );
  return rows.flatMap(({ pillar_id, text }) => (isCrystalId(pillar_id) ? [{ pillar: pillar_id, text }] : []));
}

/** Saves a habit as done today. Saving it twice in a day changes nothing. */
export async function saveHabitDone(db: Db, { pillar, text }: Habit, now: Date): Promise<void> {
  await db.runAsync(
    `INSERT INTO completion (pillar_id, type, text, done_at)
     SELECT ?, 'habit', ?, ?
     WHERE NOT EXISTS (
       SELECT 1 FROM completion WHERE type = 'habit' AND pillar_id = ? AND text = ? AND done_at >= ?
     )`,
    [pillar, text, now.toISOString(), pillar, text, since(now)],
  );
  announceSavedChange();
}

/** Takes back a habit done today. Earlier days are never touched. */
export async function undoHabitDone(db: Db, { pillar, text }: Habit, now: Date): Promise<void> {
  await db.runAsync(
    "DELETE FROM completion WHERE type = 'habit' AND pillar_id = ? AND text = ? AND done_at >= ?",
    [pillar, text, since(now)],
  );
  announceSavedChange();
}

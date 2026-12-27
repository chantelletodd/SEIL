import { isCrystalId, type CrystalId } from '@/content/crystals';

import type { Db } from './schema';

/** How far a crystal has grown: 0 plain, 1 a glow, 2 and 3 sparkles. */
export type Light = 0 | 1 | 2 | 3;
export type Lights = Partial<Record<CrystalId, Light>>;

const steps = [4, 8, 12];

/** Each habit, finished goal and journal entry counts once. The number itself never leaves here. */
export async function loadLights(db: Db): Promise<Lights> {
  const rows = await db.getAllAsync<{ pillar_id: string; things: number }>(
    `SELECT pillar_id, COUNT(*) AS things FROM (
       SELECT pillar_id FROM completion UNION ALL SELECT pillar_id FROM journal_entry
     ) GROUP BY pillar_id`,
  );
  const lights: Lights = {};
  for (const { pillar_id, things } of rows) {
    if (isCrystalId(pillar_id)) lights[pillar_id] = steps.filter((step) => things >= step).length as Light;
  }
  return lights;
}

export type Activity = {
  kind: 'habit' | 'goal' | 'journal' | 'locked';
  at: string;
  /** A habit, a goal, or the quick word of an entry. Locked entries never carry their words. */
  title: string | null;
  words: string | null;
  feltDuring: string | null;
  feltAfter: string | null;
};

/** The latest things done in one area, newest first, and whether there are more. */
export async function loadActivity(
  db: Db,
  pillar: CrystalId,
  limit: number,
): Promise<{ items: Activity[]; more: boolean }> {
  const rows = await db.getAllAsync<Activity>(
    `SELECT kind, at, title, words, feltDuring, feltAfter FROM (
       SELECT type AS kind, done_at AS at, text AS title, NULL AS words,
              felt_during AS feltDuring, felt_after AS feltAfter, id
       FROM completion WHERE pillar_id = ?
       UNION ALL
       SELECT CASE locked WHEN 1 THEN 'locked' ELSE 'journal' END, created_at,
              CASE locked WHEN 1 THEN NULL ELSE chip END,
              CASE locked WHEN 1 THEN NULL ELSE text END, NULL, NULL, id
       FROM journal_entry WHERE pillar_id = ?
     ) ORDER BY at DESC, id DESC LIMIT ?`,
    [pillar, pillar, limit + 1],
  );
  return { items: rows.slice(0, limit), more: rows.length > limit };
}

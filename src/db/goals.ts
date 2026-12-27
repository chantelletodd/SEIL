import { isCrystalId, type CrystalId } from '@/content/crystals';
import type { FeelingTime } from '@/content/feelings';
import { startOfDay } from '@/state/day';

import { announceSavedChange } from './changes';
import type { Db } from './schema';
import { inTransaction } from './transaction';

export const maxGoals = 3;

/** Each crystal holds one goal at a time, so a crystal and a start time are enough to find one. */
export type Goal = { pillar: CrystalId; text: string; createdAt: string };
export type FinishedGoal = Goal & { doneAt: string };

/** The goals being held, oldest first. */
export async function loadGoals(db: Db): Promise<Goal[]> {
  const rows = await db.getAllAsync<{ pillar_id: string; text: string; created_at: string }>(
    "SELECT pillar_id, text, created_at FROM goal WHERE status = 'held' ORDER BY created_at, id",
  );
  return rows.flatMap(({ pillar_id, text, created_at }) =>
    isCrystalId(pillar_id) ? [{ pillar: pillar_id, text, createdAt: created_at }] : [],
  );
}

/** Which goals were finished today. */
export async function loadFinishedToday(db: Db, now: Date): Promise<Pick<Goal, 'pillar' | 'text'>[]> {
  const rows = await db.getAllAsync<{ pillar_id: string; text: string }>(
    "SELECT pillar_id, text FROM completion WHERE type = 'goal' AND done_at >= ? ORDER BY id",
    [startOfDay(now).toISOString()],
  );
  return rows.flatMap(({ pillar_id, text }) => (isCrystalId(pillar_id) ? [{ pillar: pillar_id, text }] : []));
}

/** Fails, and so cancels the transaction, if there would be too many goals. */
async function checkRoom(db: Db) {
  const held = await loadGoals(db);
  if (held.length > maxGoals || new Set(held.map((goal) => goal.pillar)).size < held.length) {
    throw new Error('There is no room for this goal');
  }
}

const setStatus = (db: Db, goal: Goal, from: string, to: string) =>
  db.runAsync('UPDATE goal SET status = ? WHERE pillar_id = ? AND created_at = ? AND status = ?', [
    to,
    goal.pillar,
    goal.createdAt,
    from,
  ]);

/** Takes on a goal. It replaces the crystal's current one, and lets `resting` go to make room. */
export function holdGoal(db: Db, goal: Goal, resting?: Goal): Promise<void> {
  return inTransaction(db, async () => {
    if (resting) await setStatus(db, resting, 'held', 'let go');
    await db.runAsync("UPDATE goal SET status = 'let go' WHERE pillar_id = ? AND status = 'held'", [goal.pillar]);
    await db.runAsync("INSERT INTO goal (pillar_id, text, status, created_at) VALUES (?, ?, 'held', ?)", [
      goal.pillar,
      goal.text,
      goal.createdAt,
    ]);
    await checkRoom(db);
  });
}

export function letGoalGo(db: Db, goal: Goal): Promise<void> {
  return inTransaction(db, async () => {
    await setStatus(db, goal, 'held', 'let go');
  });
}

export function undoLetGo(db: Db, goal: Goal): Promise<void> {
  return inTransaction(db, async () => {
    await setStatus(db, goal, 'let go', 'held');
    await checkRoom(db);
  });
}

export async function finishGoal(db: Db, goal: FinishedGoal): Promise<void> {
  await inTransaction(db, async () => {
    await setStatus(db, goal, 'held', 'done');
    await db.runAsync("INSERT INTO completion (pillar_id, type, text, done_at) VALUES (?, 'goal', ?, ?)", [
      goal.pillar,
      goal.text,
      goal.doneAt,
    ]);
  });
  announceSavedChange();
}

/** Holds the goal again, and removes it from progress along with any feelings. */
export async function undoFinish(db: Db, goal: FinishedGoal): Promise<void> {
  await inTransaction(db, async () => {
    await setStatus(db, goal, 'done', 'held');
    await db.runAsync("DELETE FROM completion WHERE type = 'goal' AND pillar_id = ? AND done_at = ?", [
      goal.pillar,
      goal.doneAt,
    ]);
    await checkRoom(db);
  });
  announceSavedChange();
}

const feelingColumn: Record<FeelingTime, string> = { during: 'felt_during', after: 'felt_after' };

export async function saveFeeling(db: Db, goal: FinishedGoal, time: FeelingTime, word: string | null): Promise<void> {
  await db.runAsync(
    `UPDATE completion SET ${feelingColumn[time]} = ? WHERE type = 'goal' AND pillar_id = ? AND done_at = ?`,
    [word, goal.pillar, goal.doneAt],
  );
}

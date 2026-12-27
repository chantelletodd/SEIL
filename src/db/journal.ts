import { isCrystalId, type CrystalId } from '@/content/crystals';

import { announceSavedChange } from './changes';
import type { Db } from './schema';

/** One saved entry. The time it was saved is enough to find it again. */
export type Entry = {
  pillar: CrystalId;
  prompt: string;
  word: string | null;
  text: string;
  locked: boolean;
  createdAt: string;
};

type Row = {
  pillar_id: string;
  prompt: string;
  chip: string | null;
  text: string | null;
  locked: number;
  created_at: string;
};

/** Newest first. Ask for locked entries only once the passcode has been given. */
export async function loadEntries(db: Db, { locked }: { locked: boolean }): Promise<Entry[]> {
  const rows = await db.getAllAsync<Row>(
    'SELECT pillar_id, prompt, chip, text, locked, created_at FROM journal_entry WHERE locked = ? ORDER BY created_at DESC, id DESC',
    [locked ? 1 : 0],
  );
  return rows.flatMap((row) =>
    isCrystalId(row.pillar_id)
      ? [
          {
            pillar: row.pillar_id,
            prompt: row.prompt,
            word: row.chip,
            text: row.text ?? '',
            locked: row.locked === 1,
            createdAt: row.created_at,
          },
        ]
      : [],
  );
}

export async function hasLockedEntries(db: Db): Promise<boolean> {
  const rows = await db.getAllAsync('SELECT 1 FROM journal_entry WHERE locked = 1 LIMIT 1');
  return rows.length > 0;
}

export async function saveEntry(db: Db, entry: Entry): Promise<void> {
  await db.runAsync(
    'INSERT INTO journal_entry (pillar_id, prompt, chip, text, locked, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    [entry.pillar, entry.prompt, entry.word, entry.text || null, entry.locked ? 1 : 0, entry.createdAt],
  );
  announceSavedChange();
}

export async function deleteEntry(db: Db, entry: Entry): Promise<void> {
  await db.runAsync('DELETE FROM journal_entry WHERE pillar_id = ? AND created_at = ?', [entry.pillar, entry.createdAt]);
  announceSavedChange();
}

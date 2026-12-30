import type { TextSize } from '@/content/textSizes';

import type { Db } from './schema';

export type Settings = {
  onboarded: boolean;
  focusChosenOn: string | null;
  lastCheckinOn: string | null;
  textSize: TextSize;
};

type Row = { onboarded: number; focus_chosen_on: string | null; last_checkin_on: string | null; text_size: TextSize };

export async function loadSettings(db: Db): Promise<Settings> {
  const row = await db.getFirstAsync<Row>(
    'SELECT onboarded, focus_chosen_on, last_checkin_on, text_size FROM settings WHERE id = 1',
  );
  return {
    onboarded: row?.onboarded === 1,
    focusChosenOn: row?.focus_chosen_on ?? null,
    lastCheckinOn: row?.last_checkin_on ?? null,
    textSize: row?.text_size ?? 'standard',
  };
}

/** Saves the fields given and leaves the rest alone. */
export async function saveSettings(db: Db, changes: Partial<Settings>): Promise<void> {
  const columns: string[] = [];
  const values: (string | number | null)[] = [];
  const set = (column: string, value: string | number | null) => {
    columns.push(`${column} = ?`);
    values.push(value);
  };
  if (changes.onboarded !== undefined) set('onboarded', changes.onboarded ? 1 : 0);
  if (changes.focusChosenOn !== undefined) set('focus_chosen_on', changes.focusChosenOn);
  if (changes.lastCheckinOn !== undefined) set('last_checkin_on', changes.lastCheckinOn);
  if (changes.textSize !== undefined) set('text_size', changes.textSize);
  if (columns.length === 0) return;
  await db.runAsync(`UPDATE settings SET ${columns.join(', ')} WHERE id = 1`, values);
}

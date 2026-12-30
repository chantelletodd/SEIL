import type { Db } from './schema';
import { loadSettings, saveSettings, type Settings } from './settings';

const TWO_WEEKS_MS = 14 * 24 * 60 * 60 * 1000;

/** True two weeks after the focus was chosen, and at most every two weeks after that. */
export function checkInDue({ focusChosenOn, lastCheckinOn }: Pick<Settings, 'focusChosenOn' | 'lastCheckinOn'>, now: Date): boolean {
  if (focusChosenOn === null) return false;
  const latest = [focusChosenOn, lastCheckinOn ?? ''].sort()[1];
  return now.getTime() - new Date(latest).getTime() >= TWO_WEEKS_MS;
}

/**
 * Whether to ask now. Asking is noted straight away, so someone who ignores it has kept their
 * crystals and isn't asked again for two weeks.
 */
export async function takeCheckIn(db: Db, now: Date): Promise<boolean> {
  if (!checkInDue(await loadSettings(db), now)) return false;
  await saveSettings(db, { lastCheckinOn: now.toISOString() });
  return true;
}

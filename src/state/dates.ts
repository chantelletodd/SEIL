import { dayNumber, startOfDay } from './day';

/** For example "Monday 15 February 2027", on this device's own clock. */
export const longDate = (iso: string) =>
  new Date(iso)
    .toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    .replace(',', '');

/** For example "2027-02-15", for file names. */
export const fileDate = (now: Date) =>
  [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-');

/** For example "Yesterday", "Sunday", "Last week" or "November". Kept loose, so gaps never stand out. */
export function roughly(iso: string, now = new Date()): string {
  const then = new Date(iso);
  const ago = dayNumber(now) - dayNumber(then);
  if (ago <= 0) return 'Today';
  if (ago === 1) return 'Yesterday';
  // From the start of that day in Séil, so 1am still belongs to the evening before.
  const day = startOfDay(then);
  if (ago < 7) return day.toLocaleDateString('en-GB', { weekday: 'long' });
  if (ago < 14) return 'Last week';
  const sameYear = day.getFullYear() === now.getFullYear();
  return day.toLocaleDateString('en-GB', { month: 'long', year: sameYear ? undefined : 'numeric' });
}

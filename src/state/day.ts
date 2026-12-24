// A day in Séil runs from 4am to 4am on the phone's own clock, so something done at 1am
// still belongs to that evening.
const DAY_STARTS_AT = 4;

export function startOfDay(now: Date): Date {
  const start = new Date(now);
  if (start.getHours() < DAY_STARTS_AT) start.setDate(start.getDate() - 1);
  start.setHours(DAY_STARTS_AT, 0, 0, 0);
  return start;
}

export function startOfNextDay(now: Date): Date {
  const next = startOfDay(now);
  next.setDate(next.getDate() + 1);
  next.setHours(DAY_STARTS_AT, 0, 0, 0);
  return next;
}

/** Goes up by one each day, whatever the clocks do. */
export function dayNumber(now: Date): number {
  const start = startOfDay(now);
  return Date.UTC(start.getFullYear(), start.getMonth(), start.getDate()) / 86_400_000;
}

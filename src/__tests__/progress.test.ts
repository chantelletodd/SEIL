import { checkInDue, takeCheckIn } from '@/db/checkIn';
import { saveHabitDone, undoHabitDone } from '@/db/completions';
import { deleteEverything } from '@/db/deleteEverything';
import { loadFocus, saveFocus } from '@/db/focus';
import { finishGoal, holdGoal, loadGoals, saveFeeling } from '@/db/goals';
import { deleteEntry, saveEntry, type Entry } from '@/db/journal';
import { saveOwnHabit } from '@/db/ownHabits';
import { hasPasscode, savePasscode } from '@/db/passcode';
import { loadActivity, loadLights } from '@/db/progress';
import { migrate } from '@/db/schema';
import { loadSettings, saveSettings } from '@/db/settings';
import { roughly } from '@/state/dates';
import { memoryDb } from '@/testing/memoryDb';

const on = (day: number, hour = 9) => new Date(2027, 1, day, hour);
const entry = (day: number, locked = false): Entry => ({
  pillar: 'bloodstone',
  prompt: 'How does your body feel today?',
  word: 'Tense',
  text: 'Private words',
  locked,
  createdAt: on(day).toISOString(),
});
const walk = { pillar: 'bloodstone', text: 'Walk' } as const;

let opened: ReturnType<typeof memoryDb>;
beforeEach(async () => {
  opened = memoryDb();
  await migrate(opened.db);
});

it('grows a crystal at 4, 8 and 12 things, and takes the light back on undo', async () => {
  const { db } = opened;
  const light = async () => (await loadLights(db)).bloodstone ?? 0;
  const seen = [];
  for (let day = 1; day <= 12; day++) {
    if (day % 2) await saveHabitDone(db, walk, on(day));
    else await saveEntry(db, entry(day, day === 4));
    seen.push(await light());
  }
  expect(seen).toEqual([0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3]);
  expect((await loadLights(db)).amethyst).toBeUndefined();
  await deleteEntry(db, entry(12));
  expect(await light()).toBe(2);
  await undoHabitDone(db, walk, on(11));
  expect(await light()).toBe(2);
});

it('lists one area newest first, without the words of locked entries', async () => {
  const { db } = opened;
  const goal = { pillar: 'bloodstone' as const, text: 'Swim', createdAt: on(1).toISOString(), doneAt: on(3).toISOString() };
  await holdGoal(db, goal);
  await finishGoal(db, goal);
  await saveFeeling(db, goal, 'after', 'Proud');
  await saveHabitDone(db, walk, on(2));
  await saveHabitDone(db, { pillar: 'citrine', text: 'Elsewhere' }, on(2));
  await saveEntry(db, entry(4));
  await saveEntry(db, entry(5, true));

  const all = await loadActivity(db, 'bloodstone', 20);
  expect(all.more).toBe(false);
  expect(all.items.map(({ kind, title, words }) => [kind, title, words])).toEqual([
    ['locked', null, null],
    ['journal', 'Tense', 'Private words'],
    ['goal', 'Swim', null],
    ['habit', 'Walk', null],
  ]);
  expect(all.items[2].feltAfter).toBe('Proud');
  const some = await loadActivity(db, 'bloodstone', 3);
  expect(some.items).toHaveLength(3);
  expect(some.more).toBe(true);
});

it('says roughly when, never a count of days', () => {
  const said = (day: number, hour?: number) => roughly(on(day, hour).toISOString(), on(20));
  expect([said(20), said(20, 2), said(19), said(15), said(13), said(7), said(6)]).toEqual([
    'Today', 'Yesterday', 'Yesterday', 'Monday', 'Last week', 'Last week', 'February',
  ]);
  expect(roughly(new Date(2026, 10, 9, 9).toISOString(), on(20))).toBe('November 2026');
});

describe('check-in', () => {
  const settings = (focusChosenOn: string | null, lastCheckinOn: string | null = null) => ({ onboarded: true, focusChosenOn, lastCheckinOn });

  it('is due two weeks after the later of choosing and asking', () => {
    const [first, tenth] = [on(1).toISOString(), on(10).toISOString()];
    expect(checkInDue(settings(null), on(28))).toBe(false);
    expect(checkInDue(settings(first), on(15, 8))).toBe(false);
    expect(checkInDue(settings(first), on(15, 9))).toBe(true);
    expect(checkInDue(settings(first, tenth), on(20))).toBe(false);
    expect(checkInDue(settings(tenth, first), on(20))).toBe(false);
    expect(checkInDue(settings(first, tenth), on(24))).toBe(true);
  });

  it('asks once, then waits two more weeks', async () => {
    const { db } = opened;
    await saveFocus(db, ['citrine'], on(1).toISOString());
    expect(await takeCheckIn(db, on(16))).toBe(true);
    expect(await takeCheckIn(db, on(16, 10))).toBe(false);
    expect(await takeCheckIn(db, on(29))).toBe(false);
    expect(await takeCheckIn(db, on(30))).toBe(true);
    expect(await loadFocus(db)).toEqual(['citrine']);
  });
});

it('deletes everything, leaving a fresh start', async () => {
  const { db, raw } = opened;
  await saveSettings(db, { onboarded: true, lastCheckinOn: on(1).toISOString() });
  await saveFocus(db, ['citrine'], on(1).toISOString());
  await savePasscode(db, '1234');
  await saveEntry(db, entry(1, true));
  await saveHabitDone(db, walk, on(1));
  await saveOwnHabit(db, { ...walk, replaces: 'Stretch before bed' });
  await holdGoal(db, { ...walk, createdAt: on(1).toISOString() });
  await deleteEverything(db);

  for (const table of ['focus', 'custom_item', 'goal', 'completion', 'journal_entry']) {
    expect(raw.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get()?.n).toBe(0);
  }
  expect(await loadSettings(db)).toEqual({ onboarded: false, focusChosenOn: null, lastCheckinOn: null, textSize: 'standard' });
  expect(await hasPasscode(db)).toBe(false);
  await migrate(db);
  await holdGoal(db, { ...walk, createdAt: on(2).toISOString() });
  expect(await loadGoals(db)).toHaveLength(1);
});

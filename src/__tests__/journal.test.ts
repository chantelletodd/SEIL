import { buildCopy } from '@/db/copy';
import { saveFocus } from '@/db/focus';
import { finishGoal, holdGoal, saveFeeling } from '@/db/goals';
import { deleteEntry, hasLockedEntries, loadEntries, saveEntry, type Entry } from '@/db/journal';
import { saveOwnHabit } from '@/db/ownHabits';
import { checkPasscode, hasPasscode, savePasscode, startAgain } from '@/db/passcode';
import { migrate } from '@/db/schema';
import { memoryDb } from '@/testing/memoryDb';

const now = new Date(2027, 1, 15, 12);
const on = (day: number) => new Date(2027, 1, day, 9).toISOString();
const open: Entry = { pillar: 'amethyst', prompt: 'What is taking up space in your mind?', word: 'Work', text: 'A long list.\nIt’s fine.', locked: false, createdAt: on(9) };
const secret: Entry = { pillar: 'rose-quartz', prompt: 'Who would you like to feel closer to?', word: null, text: 'Something private', locked: true, createdAt: on(10) };

let opened: ReturnType<typeof memoryDb>;
beforeEach(async () => {
  opened = memoryDb();
  await migrate(opened.db);
  await saveEntry(opened.db, open);
  await saveEntry(opened.db, secret);
});

it('keeps locked entries apart, and deletes one at a time', async () => {
  const { db } = opened;
  expect(await loadEntries(db, { locked: false })).toEqual([open]);
  expect(await loadEntries(db, { locked: true })).toEqual([secret]);
  await deleteEntry(db, open);
  expect(await loadEntries(db, { locked: false })).toEqual([]);
  expect(await hasLockedEntries(db)).toBe(true);
});

it('checks a passcode without saving its digits', async () => {
  const { db, raw } = opened;
  expect(await hasPasscode(db)).toBe(false);
  expect(await checkPasscode(db, '1234')).toBe(false);
  await savePasscode(db, '1234');
  expect(await checkPasscode(db, '1234')).toBe(true);
  expect(await checkPasscode(db, '1235')).toBe(false);
  const stored = String(raw.prepare('SELECT passcode FROM settings').get()?.passcode);
  expect(stored).toMatch(/^[0-9a-f]{32}:[0-9a-f]{64}$/);
  await savePasscode(db, '1234');
  expect(raw.prepare('SELECT passcode FROM settings').get()?.passcode).not.toBe(stored);
});

it('starts again by deleting only the locked entries and the passcode', async () => {
  const { db } = opened;
  await savePasscode(db, '1234');
  await startAgain(db);
  expect(await hasPasscode(db)).toBe(false);
  expect(await hasLockedEntries(db)).toBe(false);
  expect(await loadEntries(db, { locked: false })).toEqual([open]);
});

describe('a copy', () => {
  it('holds everything, in words', async () => {
    const { db } = opened;
    await savePasscode(db, '1234');
    await saveFocus(db, ['citrine'], on(1));
    await saveOwnHabit(db, { pillar: 'bloodstone', text: 'Slow walk', replaces: 'Stretch before bed' });
    await holdGoal(db, { pillar: 'citrine', text: 'Finish the draft', createdAt: on(2) });
    const goal = { pillar: 'bloodstone' as const, text: 'Swim twice', createdAt: on(3), doneAt: on(8) };
    await holdGoal(db, goal);
    await finishGoal(db, goal);
    await saveFeeling(db, goal, 'during', 'Nervous');
    await saveFeeling(db, goal, 'after', 'Proud');
    expect(await buildCopy(db, { includeLocked: true }, now)).toBe(`Your copy from Séil, Monday 15 February 2027

FOCUS CRYSTALS

Citrine · Purpose & Work

GOALS YOU’RE HOLDING

Finish the draft · Purpose & Work

HABITS YOU WROTE

Slow walk · Physical Health

THINGS YOU’VE DONE

Monday 8 February 2027 · Goal · Physical Health: Swim twice (felt nervous while doing it, proud afterwards)

JOURNAL

Wednesday 10 February 2027 · Relationships · Locked entry
Who would you like to feel closer to?
Something private

Tuesday 9 February 2027 · Mental Clarity
What is taking up space in your mind?
Work
A long list.
It’s fine.

`);
  });

  it('leaves locked words out, and says so', async () => {
    const text = await buildCopy(opened.db, { includeLocked: false }, now);
    expect(text).toContain('Your locked entries are not in this copy.');
    expect(text).toContain('A long list.');
    expect(text).not.toContain('Something private');
    expect(text).not.toContain('Relationships');
  });
});

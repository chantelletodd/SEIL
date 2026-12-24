import { crystals } from '@/content/crystals';
import { longDate } from '@/state/dates';

import { loadFocus } from './focus';
import { loadGoals } from './goals';
import { hasLockedEntries, loadEntries, type Entry } from './journal';
import { loadOwnHabits } from './ownHabits';
import type { Db } from './schema';

const stoneOf = new Map<string, (typeof crystals)[number]>(crystals.map((crystal) => [crystal.id, crystal]));
const areaOf = (id: string) => stoneOf.get(id)?.area ?? id;

type Done = {
  pillar_id: string;
  type: string;
  text: string;
  done_at: string;
  felt_during: string | null;
  felt_after: string | null;
};

const section = (title: string, lines: string[]) =>
  [title.toUpperCase(), '', ...(lines.length > 0 ? lines : ['Nothing here yet.']), ''].join('\n');

const entryText = (entry: Entry) =>
  [
    `${longDate(entry.createdAt)} · ${areaOf(entry.pillar)}${entry.locked ? ' · Locked entry' : ''}`,
    entry.prompt,
    ...(entry.word ? [entry.word] : []),
    ...(entry.text ? [entry.text] : []),
    '',
  ].join('\n');

/** Everything someone has saved, as text they can read anywhere. The passcode is never included. */
export async function buildCopy(db: Db, { includeLocked }: { includeLocked: boolean }, now: Date): Promise<string> {
  const focus = await loadFocus(db);
  const goals = await loadGoals(db);
  const letGo = await db.getAllAsync<{ pillar_id: string; text: string }>(
    "SELECT pillar_id, text FROM goal WHERE status = 'let go' ORDER BY created_at, id",
  );
  const habits = await loadOwnHabits(db);
  const done = await db.getAllAsync<Done>(
    'SELECT pillar_id, type, text, done_at, felt_during, felt_after FROM completion ORDER BY done_at DESC, id DESC',
  );
  const open = await loadEntries(db, { locked: false });
  const locked = includeLocked ? await loadEntries(db, { locked: true }) : [];
  const leftOut = !includeLocked && (await hasLockedEntries(db));
  const entries = [...open, ...locked].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const felt = (item: Done) => {
    const words = [
      item.felt_during && `${item.felt_during.toLowerCase()} while doing it`,
      item.felt_after && `${item.felt_after.toLowerCase()} afterwards`,
    ].filter(Boolean);
    return words.length > 0 ? ` (felt ${words.join(', ')})` : '';
  };

  return [
    `Your copy from Séil, ${longDate(now.toISOString())}`,
    '',
    section('Focus crystals', focus.map((id) => `${stoneOf.get(id)?.stone ?? id} · ${areaOf(id)}`)),
    section('Goals you’re holding', goals.map((goal) => `${goal.text} · ${areaOf(goal.pillar)}`)),
    section('Habits you wrote', habits.map((habit) => `${habit.text} · ${areaOf(habit.pillar)}`)),
    section(
      'Things you’ve done',
      done.map(
        (item) =>
          `${longDate(item.done_at)} · ${item.type === 'goal' ? 'Goal' : 'Habit'} · ${areaOf(item.pillar_id)}: ${item.text}${felt(item)}`,
      ),
    ),
    ...(letGo.length > 0
      ? [section('Goals you let go', letGo.map((goal) => `${goal.text} · ${areaOf(goal.pillar_id)}`))]
      : []),
    section('Journal', [...(leftOut ? ['Your locked entries are not in this copy.', ''] : []), ...entries.map(entryText)]),
  ].join('\n');
}

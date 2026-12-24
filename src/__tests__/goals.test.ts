import type { CrystalId } from '@/content/crystals';
import {
  finishGoal,
  holdGoal,
  letGoalGo,
  loadFinishedToday,
  loadGoals,
  saveFeeling,
  undoFinish,
  undoLetGo,
  type Goal,
} from '@/db/goals';
import { migrate } from '@/db/schema';
import { memoryDb } from '@/testing/memoryDb';

const now = new Date(2027, 1, 8, 9);
const doneAt = now.toISOString();
const goal = (pillar: CrystalId, n: number, text = `Goal ${n}`): Goal => ({
  pillar,
  text,
  createdAt: new Date(2027, 1, n, 9).toISOString(),
});
const [one, two, three, four] = [goal('citrine', 1), goal('amethyst', 2), goal('carnelian', 3), goal('bloodstone', 4)];

let opened: ReturnType<typeof memoryDb>;
const completions = () => opened.raw.prepare('SELECT text, felt_during, felt_after FROM completion').all().map((row) => ({ ...row }));

beforeEach(async () => {
  opened = memoryDb();
  await migrate(opened.db);
  for (const each of [one, two, three]) await holdGoal(opened.db, each);
});

it('refuses a fourth goal and keeps the first three', async () => {
  await expect(holdGoal(opened.db, four)).rejects.toThrow('no room');
  expect(await loadGoals(opened.db)).toEqual([one, two, three]);
});

it('makes room by letting one rest, or by replacing the goal of the same crystal', async () => {
  await holdGoal(opened.db, four, two);
  expect(await loadGoals(opened.db)).toEqual([one, three, four]);
  const newer = goal('citrine', 5);
  await holdGoal(opened.db, newer);
  expect(await loadGoals(opened.db)).toEqual([three, four, newer]);
});

it('finishes a goal, saves feelings, and undoes both', async () => {
  const done = { ...one, doneAt };
  await finishGoal(opened.db, done);
  await saveFeeling(opened.db, done, 'during', 'Nervous');
  await saveFeeling(opened.db, done, 'after', 'Proud');
  await saveFeeling(opened.db, done, 'during', null);
  expect(completions()).toEqual([{ text: 'Goal 1', felt_during: null, felt_after: 'Proud' }]);
  expect(await loadFinishedToday(opened.db, now)).toEqual([{ pillar: 'citrine', text: 'Goal 1' }]);
  expect(await loadFinishedToday(opened.db, new Date(2027, 1, 9, 9))).toEqual([]);

  await undoFinish(opened.db, done);
  expect(completions()).toEqual([]);
  expect(await loadGoals(opened.db)).toEqual([one, two, three]);
});

it('undoes letting go, unless its place has been taken', async () => {
  await letGoalGo(opened.db, two);
  expect(await loadGoals(opened.db)).toEqual([one, three]);
  await undoLetGo(opened.db, two);
  expect(await loadGoals(opened.db)).toEqual([one, two, three]);

  await letGoalGo(opened.db, two);
  await holdGoal(opened.db, four);
  await expect(undoLetGo(opened.db, two)).rejects.toThrow('no room');
  expect(await loadGoals(opened.db)).toEqual([one, three, four]);
});

it('copes with two changes at the same moment', async () => {
  await Promise.all([letGoalGo(opened.db, one), letGoalGo(opened.db, two)]);
  expect(await loadGoals(opened.db)).toEqual([three]);
});

import { crystals, type CrystalContent, type CrystalId } from './crystals';

export type Habit = { pillar: CrystalId; text: string };

/** Someone's own habit, and the suggestion it stands in for. */
export type OwnHabit = Habit & { replaces: string };

export const habitKey = ({ pillar, text }: Habit) => `${pillar}: ${text}`;

/** A stone's three habits, with someone's own in place of the suggestions they replaced. */
export function habitsOf(crystal: CrystalContent, own: readonly OwnHabit[]): OwnHabit[] {
  return crystal.habits.map((suggestion) => {
    const mine = own.find((habit) => habit.pillar === crystal.id && habit.replaces === suggestion);
    return mine ?? { pillar: crystal.id, text: suggestion, replaces: suggestion };
  });
}

/** Whether a stone already offers these words in another of its three places. */
export function alreadyOffered(crystal: CrystalContent, own: readonly OwnHabit[], text: string, replaces: string) {
  const same = (other: string) => other.trim().toLowerCase() === text.trim().toLowerCase();
  return habitsOf(crystal, own).some(
    // Suggestions that were replaced count too, as they can come back.
    (habit) => habit.replaces !== replaces && (same(habit.text) || same(habit.replaces)),
  );
}

/**
 * Today's habits in the order to offer them: one from each focus crystal, then their second ones,
 * then their third. The first one moves along each day. With no focus, all seven take part.
 */
export function habitsInOrder(focus: readonly CrystalId[], day: number, own: readonly OwnHabit[] = []) {
  const inFocus = focus
    .map((id) => crystals.find((crystal) => crystal.id === id))
    .filter((crystal): crystal is CrystalContent => crystal !== undefined);
  const stones = inFocus.length > 0 ? inFocus : crystals;
  const offered = stones.map((crystal) => ({ crystal, habits: habitsOf(crystal, own) }));
  const all = [0, 1, 2].flatMap((n) => offered.map(({ crystal, habits }) => ({ crystal, habit: habits[n] })));
  const first = day % all.length;
  return [...all.slice(first), ...all.slice(0, first)];
}

import { crystals, type CrystalContent, type CrystalId } from './crystals';

export type Habit = { pillar: CrystalId; text: string };

export const habitKey = ({ pillar, text }: Habit) => `${pillar}: ${text}`;

/**
 * Today's habits in the order to offer them: one from each focus crystal, then their second ones,
 * then their third. The first one moves along each day. With no focus, all seven take part.
 */
export function habitsInOrder(focus: readonly CrystalId[], day: number) {
  const inFocus = focus
    .map((id) => crystals.find((crystal) => crystal.id === id))
    .filter((crystal): crystal is CrystalContent => crystal !== undefined);
  const stones = inFocus.length > 0 ? inFocus : crystals;
  const all = [0, 1, 2].flatMap((n) =>
    stones.map((crystal) => ({ crystal, habit: { pillar: crystal.id, text: crystal.habits[n] } })),
  );
  const first = day % all.length;
  return [...all.slice(first), ...all.slice(0, first)];
}

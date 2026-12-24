import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { CrystalContent } from '@/content/crystals';
import type { Habit } from '@/content/habits';
import { useHabits } from '@/db/HabitsProvider';
import { useTapGuard } from '@/state/useTapGuard';
import { colors, fonts, spacing } from '@/theme';

import { Button } from './Button';
import { Body, Heading } from './Text';

/** A stone's three habits. Tapping one marks it done, and tapping it again takes that back. */
export function HabitList({ crystal }: { crystal: CrystalContent }) {
  const { isDone, lasting, setDone } = useHabits();
  const guard = useTapGuard();
  const [latest, setLatest] = useState<Habit | null>(null);
  const [failed, setFailed] = useState(false);

  if (!isDone) return null;

  const save = async (habit: Habit, done: boolean) => {
    try {
      await setDone(habit, done);
      setLatest(done ? habit : null);
      setFailed(false);
    } catch (error) {
      console.error('Could not save the habit', error);
      setFailed(true);
    }
  };

  const confirmed = latest && isDone(latest) ? latest : null;

  return (
    <>
      <Heading aria-level={2} style={styles.title}>Pick a tiny win</Heading>
      <View style={styles.list}>
        {crystal.habits.map((text) => {
          const habit = { pillar: crystal.id, text };
          const done = isDone(habit);
          const color = done ? colors.onDark : colors.textOnLight;
          return (
            <Pressable
              key={text}
              role="checkbox"
              aria-checked={done}
              aria-label={text}
              onPress={() => guard(text, () => void save(habit, !done))}
              style={[styles.habit, done && styles.habitDone]}>
              <Body style={[styles.text, { color }]}>{text}</Body>
              <Body style={[styles.mark, { color }]}>{done ? '✓' : '+'}</Body>
            </Pressable>
          );
        })}
      </View>
      <View role="status">
        {confirmed && (
          <Body style={styles.note}>
            Nicely done. {lasting ? `Saved for ${crystal.area}.` : 'This page can’t save, so it goes when you close Séil.'}
          </Body>
        )}
      </View>
      {failed && <Body role="alert" style={styles.note}>That didn’t save. Please try again.</Body>}
      {confirmed && (
        <Button
          look="link"
          color={colors.textOnLightMuted}
          label="Undo"
          aria-label={`Undo ${confirmed.text}`}
          onPress={() => guard(confirmed.text, () => void save(confirmed, false))}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 26, lineHeight: 31, textAlign: 'center', color: colors.textOnLight },
  list: { gap: spacing.sm },
  habit: {
    minHeight: 52,
    paddingVertical: spacing.sm,
    paddingHorizontal: 18,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.raised,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  habitDone: { backgroundColor: colors.raised },
  text: { flexShrink: 1, fontFamily: fonts.bodySemiBold },
  mark: { fontFamily: fonts.bodySemiBold },
  note: { textAlign: 'center', color: colors.textOnLightMuted },
});

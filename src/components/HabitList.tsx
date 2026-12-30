import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { appName } from '@/content/app';
import type { CrystalContent } from '@/content/crystals';
import { habitsOf, type Habit } from '@/content/habits';
import { useHabits } from '@/db/HabitsProvider';
import { useOneThing } from '@/state/OneThingProvider';
import { useTapGuard } from '@/state/useTapGuard';
import { colors, fonts, spacing } from '@/theme';

import { Button } from './Button';
import { Choice } from './Choice';
import { Body, Heading } from './Text';

/** A stone's three habits. Tapping one marks it done, and tapping it again takes that back. */
export function HabitList({ crystal }: { crystal: CrystalContent }) {
  const router = useRouter();
  const { isDone, own, lasting, setDone } = useHabits();
  const { added, clearAdded } = useOneThing();
  const guard = useTapGuard();
  const [latest, setLatest] = useState<Habit | null>(null);
  const [failed, setFailed] = useState(false);

  if (!isDone) return null;

  const save = async (habit: Habit, done: boolean) => {
    try {
      await setDone(habit, done);
      clearAdded();
      setLatest(done ? habit : null);
      setFailed(false);
    } catch (error) {
      console.error('Could not save the habit', error);
      setFailed(true);
    }
  };

  const justAdded = added?.kind === 'habit' && added.pillar === crystal.id;
  const confirmed = latest && isDone(latest) ? latest : null;

  return (
    <>
      <Heading aria-level={2} style={styles.title}>Pick a tiny win</Heading>
      <View style={styles.list}>
        {habitsOf(crystal, own).map((habit) => {
          const { text } = habit;
          const done = isDone(habit);
          const color = done ? colors.onDark : colors.textOnLight;
          return (
            <Choice
              key={text}
              role="checkbox"
              aria-checked={done}
              aria-label={text}
              onPress={() => guard(text, () => void save(habit, !done))}
              style={[styles.habit, done && styles.habitDone]}>
              <Body style={[styles.text, { color }]}>{text}</Body>
              <Body style={[styles.mark, { color }]}>{done ? '✓' : '+'}</Body>
            </Choice>
          );
        })}
      </View>
      <View role="status">
        {justAdded && <Body style={styles.note}>Added. This one is yours.</Body>}
        {confirmed && (
          <Body style={styles.note}>
            Nicely done. {lasting ? `Saved to your ${crystal.area} progress.` : `This page can’t save, so it goes when you close ${appName}.`}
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
      <Button
        look="link"
        color={colors.textOnLight}
        label="Write my own habit"
        onPress={() => router.push({ pathname: '/write/habit', params: { for: crystal.id, from: 'crystal' } })}
      />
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

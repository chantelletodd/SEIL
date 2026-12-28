import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { appName } from '@/content/app';
import type { CrystalId } from '@/content/crystals';
import { habitKey, habitsInOrder } from '@/content/habits';
import { useHabits } from '@/db/HabitsProvider';
import { useOneThing } from '@/state/OneThingProvider';
import { useTapGuard } from '@/state/useTapGuard';
import { colors, fonts, spacing } from '@/theme';

import { Button } from './Button';
import { Crystal } from './Crystal';
import { PearlCard } from './PearlCard';
import { Body, Heading } from './Text';
import { Tick } from './Tick';

/** One small habit at a time, then its confirmation. */
export function HabitCard({ focus }: { focus: readonly CrystalId[] }) {
  const router = useRouter();
  const { day, isDone, own, lasting, setDone } = useHabits();
  const { added, clearAdded } = useOneThing();
  const guard = useTapGuard();
  const habits = habitsInOrder(focus, day, own);
  const [position, setPosition] = useState(() =>
    // Something just written comes first.
    Math.max(0, habits.findIndex(({ habit }) => added?.kind === 'habit' && habitKey(habit) === habitKey(added))),
  );
  const [confirming, setConfirming] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!isDone) return null;

  const at = (index: number) => habits[index % habits.length];
  // The next habit still to do, from here round to here again.
  const nextFrom = (start: number) => {
    for (let index = start; index < start + habits.length; index++) {
      if (!isDone(at(index).habit)) return index % habits.length;
    }
    return null;
  };

  // The habit may also have been undone on its crystal's own screen.
  const confirmed = confirming && isDone(at(position).habit);
  const shown = confirmed ? position : nextFrom(position);

  const writeOwn = (
    <Button
      look="dashed"
      label="Write my own habit"
      onPress={() => {
        clearAdded();
        router.push({ pathname: '/write/habit', params: { for: at(shown ?? 0).crystal.id } });
      }}
    />
  );

  if (shown === null) {
    return (
      <>
        <PearlCard>
          <View role="status" style={styles.message}>
            <Heading aria-level={2} style={styles.title}>Done for today</Heading>
            <Body style={styles.muted}>New habits will be here tomorrow.</Body>
          </View>
        </PearlCard>
        {writeOwn}
      </>
    );
  }

  const { crystal, habit } = at(shown);
  const another = nextFrom(shown + 1);

  const save = async (done: boolean) => {
    try {
      await setDone(habit, done);
      setPosition(shown);
      setConfirming(done);
      setFailed(false);
      clearAdded();
    } catch (error) {
      console.error('Could not save the habit', error);
      setFailed(true);
    }
  };
  const moveTo = (index: number) => {
    setPosition(index);
    setConfirming(false);
    setFailed(false);
    clearAdded();
  };

  return (
    <>
      <PearlCard>
        <View role="status" style={styles.message}>
          {confirmed ? (
            <>
              <Tick crystal={crystal} />
              <Heading aria-level={2} style={styles.title}>Nicely done</Heading>
              <Body style={styles.done}>{habit.text}</Body>
              <Body style={styles.muted}>
                {lasting ? `Saved to your ${crystal.area} progress.` : `This page can’t save, so it goes when you close ${appName}.`}
              </Body>
            </>
          ) : (
            <>
              <Crystal color={crystal.color} size={80} />
              <Body style={styles.muted}>A small habit for {crystal.area}</Body>
              <Heading aria-level={2} style={styles.habit}>{habit.text}</Heading>
            </>
          )}
        </View>
        {failed && <Body role="alert" style={styles.muted}>That didn’t save. Please try again.</Body>}
        <Button
          look="dark"
          label={confirmed ? 'Carry on' : 'I did it'}
          onPress={() => guard('card', () => (confirmed ? moveTo(shown) : void save(true)))}
          style={styles.main}
        />
        {confirmed && (
          <Button
            look="outline"
            label="See it in progress"
            onPress={() => router.push({ pathname: '/area/[id]', params: { id: crystal.id } })}
          />
        )}
        {confirmed ? (
          <Button
            look="link"
            color={colors.textOnLightMuted}
            label="Undo"
            onPress={() => guard('card', () => void save(false))}
          />
        ) : (
          another !== null && another !== shown && (
            <Button
              look="link"
              color={colors.textOnLightMuted}
              label="Show me something else"
              onPress={() => guard('card', () => moveTo(another))}
            />
          )
        )}
      </PearlCard>
      {writeOwn}
    </>
  );
}

const styles = StyleSheet.create({
  message: { alignItems: 'center', gap: spacing.sm },
  title: { textAlign: 'center', color: colors.textOnLight },
  habit: { fontSize: 30, lineHeight: 34, textAlign: 'center', color: colors.textOnLight },
  done: { fontFamily: fonts.bodyBold, textAlign: 'center', color: colors.textOnLight },
  muted: { textAlign: 'center', color: colors.textOnLightMuted },
  main: { minHeight: 52 },
});

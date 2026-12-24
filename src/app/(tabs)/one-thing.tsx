import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Crystal } from '@/components/Crystal';
import { PearlCard } from '@/components/PearlCard';
import { Screen } from '@/components/Screen';
import { Body, Heading } from '@/components/Text';
import { Tick } from '@/components/Tick';
import type { CrystalId } from '@/content/crystals';
import { habitsInOrder } from '@/content/habits';
import { useFocus } from '@/db/FocusProvider';
import { useHabits } from '@/db/HabitsProvider';
import { useTapGuard } from '@/state/useTapGuard';
import { colors, fonts, spacing } from '@/theme';

export default function OneThingScreen() {
  const { focus } = useFocus();
  const { day } = useHabits();

  return (
    <Screen>
      <Heading style={styles.center}>Just one thing</Heading>
      <Body style={styles.intro}>Small things for today. Fresh each morning.</Body>
      {/* A new day or a new focus starts again from the first habit. */}
      {focus && <HabitCard key={`${day} ${focus.join()}`} focus={focus} day={day} />}
    </Screen>
  );
}

function HabitCard({ focus, day }: { focus: readonly CrystalId[]; day: number }) {
  const { isDone, lasting, setDone } = useHabits();
  const guard = useTapGuard();
  const [position, setPosition] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!isDone) return null;

  const habits = habitsInOrder(focus, day);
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

  if (shown === null) {
    return (
      <PearlCard>
        <View role="status" style={styles.message}>
          <Heading aria-level={2} style={styles.title}>Done for today</Heading>
          <Body style={styles.muted}>New habits will be here tomorrow.</Body>
        </View>
      </PearlCard>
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
    } catch (error) {
      console.error('Could not save the habit', error);
      setFailed(true);
    }
  };
  const moveTo = (index: number) => {
    setPosition(index);
    setConfirming(false);
    setFailed(false);
  };

  return (
    <PearlCard>
      <View role="status" style={styles.message}>
        {confirmed ? (
          <>
            <Tick crystal={crystal} />
            <Heading aria-level={2} style={styles.title}>Nicely done</Heading>
            <Body style={styles.done}>{habit.text}</Body>
            <Body style={styles.muted}>
              {lasting ? `Saved for ${crystal.area}.` : 'This page can’t save, so it goes when you close Séil.'}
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
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  intro: { textAlign: 'center', color: colors.textMuted, marginBottom: spacing.md },
  message: { alignItems: 'center', gap: spacing.sm },
  title: { textAlign: 'center', color: colors.textOnLight },
  habit: { fontSize: 30, lineHeight: 34, textAlign: 'center', color: colors.textOnLight },
  done: { fontFamily: fonts.bodyBold, textAlign: 'center', color: colors.textOnLight },
  muted: { textAlign: 'center', color: colors.textOnLightMuted },
  main: { minHeight: 52 },
});

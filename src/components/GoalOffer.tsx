import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { appName } from '@/content/app';
import type { CrystalContent } from '@/content/crystals';
import { maxGoals } from '@/db/goals';
import { useGoals } from '@/db/GoalsProvider';
import { useOneThing } from '@/state/OneThingProvider';
import { useTapGuard } from '@/state/useTapGuard';
import { colors, spacing } from '@/theme';

import { Button } from './Button';
import { Body, Heading } from './Text';

/** A stone's goal: one to take on, or the one being held. */
export function GoalOffer({ crystal }: { crystal: CrystalContent }) {
  const router = useRouter();
  const { goals, lasting, finishedToday, hold, letGo } = useGoals();
  const { setKind, added, clearAdded } = useOneThing();
  const guard = useTapGuard();
  const [taken, setTaken] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!goals) return null;

  const held = goals.find((goal) => goal.pillar === crystal.id);
  const suggestion = { pillar: crystal.id, text: crystal.goal };
  const offered = !held && !finishedToday(suggestion) && goals.length < maxGoals;

  let lead = 'Want to hold this one?';
  let title = crystal.goal;
  let note = '';
  if (held) {
    lead = 'Your goal';
    title = held.text;
    if (taken) note = lasting ? 'It’s yours, at your own pace.' : `This page can’t save, so it goes when you close ${appName}.`;
    if (added?.kind === 'goal' && added.pillar === crystal.id) note = 'Added. This one is yours.';
  } else if (finishedToday(suggestion)) {
    lead = 'You finished this one today';
    note = 'It’s here again tomorrow, if you’d like it.';
  } else if (!offered) {
    lead = 'You’re holding three goals';
    title = 'That’s plenty for now';
  }

  const save = async (work: Promise<void>, nowTaken: boolean) => {
    try {
      await work;
      setTaken(nowTaken);
      setFailed(false);
      clearAdded();
    } catch (error) {
      console.error('Could not save the goal', error);
      setFailed(true);
    }
  };

  return (
    <>
      <View role="status" style={styles.message}>
        <Body style={styles.muted}>{lead}</Body>
        <Heading aria-level={2} style={styles.title}>{title}</Heading>
        {note !== '' && <Body style={styles.muted}>{note}</Body>}
      </View>
      {failed && <Body role="alert" style={styles.muted}>That didn’t save. Please try again.</Body>}
      {offered && (
        <Button look="dark" label="Take it on" onPress={() => guard('goal', () => void save(hold(suggestion), true))} />
      )}
      {held && (
        <Button
          look="outline"
          label="See my goals"
          onPress={() => {
            setKind('goal');
            router.navigate('/one-thing');
          }}
        />
      )}
      {held && taken && (
        <Button
          look="link"
          color={colors.textOnLightMuted}
          label="Undo"
          aria-label={`Undo taking on ${held.text}`}
          onPress={() => guard('goal', () => void save(letGo(held), false))}
        />
      )}
      <Button
        look="link"
        color={colors.textOnLight}
        label="Write my own goal"
        onPress={() => router.push({ pathname: '/write/goal', params: { for: crystal.id, from: 'crystal' } })}
      />
    </>
  );
}

const styles = StyleSheet.create({
  message: { alignItems: 'center', gap: spacing.xs },
  title: { fontSize: 30, lineHeight: 36, textAlign: 'center', color: colors.textOnLight },
  muted: { textAlign: 'center', color: colors.textOnLightMuted },
});

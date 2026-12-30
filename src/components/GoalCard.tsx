import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { appName } from '@/content/app';
import { crystals, type CrystalContent, type CrystalId } from '@/content/crystals';
import { feelings, type FeelingTime } from '@/content/feelings';
import { maxGoals, type FinishedGoal, type Goal } from '@/db/goals';
import { useGoals } from '@/db/GoalsProvider';
import { useOneThing } from '@/state/OneThingProvider';
import { useTapGuard } from '@/state/useTapGuard';
import { colors, fonts, spacing } from '@/theme';

import { Button } from './Button';
import { Crystal } from './Crystal';
import { PearlCard } from './PearlCard';
import { Body, Heading } from './Text';
import { Tick } from './Tick';
import { WordChoice } from './WordChoice';

const crystalOf = (id: CrystalId) => crystals.find((crystal) => crystal.id === id) as CrystalContent;
const noFeelings: Record<FeelingTime, string | null> = { during: null, after: null };

type Confirmation = { kind: 'finished'; goal: FinishedGoal } | { kind: 'let go'; goal: Goal };

/** One goal at a time, then its confirmation. The header makes way when a goal is finished. */
export function GoalCard({ header, firstChoice }: { header: ReactNode; firstChoice: CrystalId }) {
  const router = useRouter();
  const { goals, lasting, finish, undoFinish, letGo, undoLetGo, feel } = useGoals();
  const { added, clearAdded } = useOneThing();
  const guard = useTapGuard();
  const [current, setCurrent] = useState<CrystalId | null>(added?.kind === 'goal' ? added.pillar : null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [felt, setFelt] = useState(noFeelings);
  const [failed, setFailed] = useState(false);

  if (!goals) return header;

  // Once its place is taken there is nothing left to undo.
  const room = confirmation && goals.length < maxGoals && goals.every((goal) => goal.pillar !== confirmation.goal.pillar);
  const confirmed = room ? confirmation : null;
  const index = Math.max(0, goals.findIndex((goal) => goal.pillar === current));
  const goal: Goal | undefined = goals[index];

  const attempt = async (work: () => Promise<void>) => {
    try {
      await work();
      setFailed(false);
      clearAdded();
    } catch (error) {
      console.error('Could not save the goal', error);
      setFailed(true);
    }
  };
  const show = (pillar: CrystalId | null) => {
    setCurrent(pillar);
    setConfirmation(null);
    setFailed(false);
    clearAdded();
  };
  const undo = ({ kind, goal: earlier }: Confirmation) =>
    attempt(async () => {
      if (kind === 'finished') await undoFinish(earlier as FinishedGoal);
      else await undoLetGo(earlier);
      setCurrent(earlier.pillar);
      setConfirmation(null);
    });

  const problem = failed && <Body role="alert" style={styles.muted}>That didn’t save. Please try again.</Body>;
  const carryOn = (
    <Button look="dark" label="Carry on" onPress={() => guard('card', () => show(null))} style={styles.main} />
  );
  const undoLink = confirmed && (
    <Button
      look="link"
      color={colors.textOnLightMuted}
      label="Undo"
      onPress={() => guard('card', () => void undo(confirmed))}
    />
  );

  if (confirmed?.kind === 'finished') {
    const done = confirmed.goal;
    const crystal = crystalOf(done.pillar);
    return (
      <PearlCard>
        <View role="status" style={styles.message}>
          <Tick crystal={crystal} size={56} />
          <Heading aria-level={2} style={styles.title}>Goal complete</Heading>
          <Body style={styles.done}>{done.text}</Body>
          <Body style={styles.muted}>
            {lasting ? `Saved to your ${crystal.area} progress.` : `This page can’t save, so it goes when you close ${appName}.`}
          </Body>
        </View>
        <View style={styles.line} />
        <Heading aria-level={3} style={styles.ask}>How did it feel, if you’d like to say?</Heading>
        {(['during', 'after'] as const).map((time) => (
          <View key={time} style={styles.feeling}>
            <Body style={styles.when}>{feelings[time].title}</Body>
            <WordChoice
              label={feelings[time].title}
              words={feelings[time].words}
              chosen={felt[time]}
              onChange={(word) =>
                void attempt(async () => {
                  await feel(done, time, word);
                  setFelt((before) => ({ ...before, [time]: word }));
                })
              }
            />
          </View>
        ))}
        <Body style={styles.small}>Only you can see this.</Body>
        {problem}
        {carryOn}
        <Button
          look="outline"
          label="See it in progress"
          onPress={() => router.push({ pathname: '/area/[id]', params: { id: crystal.id } })}
        />
        {undoLink}
      </PearlCard>
    );
  }

  return (
    <>
      {header}
      <PearlCard>
        <View role="status" style={styles.message}>
          {confirmed ? (
            <>
              <Heading aria-level={2} style={styles.title}>That’s okay</Heading>
              <Body style={styles.muted}>You’ve let this one go.</Body>
              <Body style={styles.done}>{confirmed.goal.text}</Body>
            </>
          ) : goal ? (
            <>
              <Crystal color={crystalOf(goal.pillar).color} size={80} />
              <Body style={styles.muted}>Your {crystalOf(goal.pillar).area} goal</Body>
              <Heading aria-level={2} style={styles.goal}>{goal.text}</Heading>
            </>
          ) : (
            <>
              <Heading aria-level={2} style={styles.title}>Your hands are free</Heading>
              <Body style={styles.muted}>Take on a new goal from any crystal when you feel ready.</Body>
            </>
          )}
        </View>
        {problem}
        {confirmed && carryOn}
        {undoLink}
        {!confirmed && goal && (
          <>
            <Button
              look="dark"
              label="I’ve finished this"
              onPress={() =>
                guard('card', () =>
                  void attempt(async () => {
                    const done = await finish(goal);
                    setFelt(noFeelings);
                    setConfirmation({ kind: 'finished', goal: done });
                  }),
                )
              }
              style={styles.main}
            />
            {goals.length > 1 && (
              <Button
                look="link"
                color={colors.textOnLightMuted}
                label="Show me something else"
                onPress={() => guard('card', () => show(goals[(index + 1) % goals.length].pillar))}
              />
            )}
            <Button
              look="link"
              color={colors.textOnLightMuted}
              label="Let this goal go"
              onPress={() =>
                guard('card', () =>
                  void attempt(async () => {
                    await letGo(goal);
                    setConfirmation({ kind: 'let go', goal });
                  }),
                )
              }
            />
          </>
        )}
      </PearlCard>
      <Button
        look="dashed"
        label="Write my own goal"
        onPress={() => {
          clearAdded();
          router.push({ pathname: '/write/goal', params: { for: goal?.pillar ?? firstChoice } });
        }}
      />
      <Places goals={goals} shown={confirmed ? null : goal?.pillar ?? null} onShow={show} />
    </>
  );
}

function Places({ goals, shown, onShow }: { goals: readonly Goal[]; shown: CrystalId | null; onShow: (id: CrystalId) => void }) {
  return (
    <View style={styles.places}>
      <Heading aria-level={2} style={styles.placesTitle}>Goals you’re holding, three at most</Heading>
      <View style={styles.row}>
        {Array.from({ length: maxGoals }, (_, index) => {
          const goal = goals[index];
          if (!goal) {
            return (
              <View key={index} style={styles.place}>
                <View style={[styles.circle, styles.free]} />
                <Body style={styles.placeName}>Free space</Body>
              </View>
            );
          }
          const { color, stone } = crystalOf(goal.pillar);
          return (
            <Pressable
              key={index}
              role="button"
              aria-label={`Show goal: ${goal.text}`}
              aria-current={goal.pillar === shown ? 'true' : undefined}
              onPress={() => onShow(goal.pillar)}
              style={styles.place}>
              <View style={[styles.circle, { backgroundColor: color }]} />
              <Body style={styles.placeName}>{stone}</Body>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  message: { alignItems: 'center', gap: spacing.sm },
  title: { textAlign: 'center', color: colors.textOnLight },
  goal: { fontSize: 30, lineHeight: 34, textAlign: 'center', color: colors.textOnLight },
  done: { fontFamily: fonts.bodyBold, textAlign: 'center', color: colors.textOnLight },
  muted: { textAlign: 'center', color: colors.textOnLightMuted },
  small: { fontSize: 13, lineHeight: 19, textAlign: 'center', color: colors.textOnLightMuted },
  main: { minHeight: 52 },
  line: { height: 1, backgroundColor: colors.divider },
  ask: { fontSize: 22, lineHeight: 27, textAlign: 'center', color: colors.textOnLight },
  feeling: { gap: 6 },
  when: { fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 19, textAlign: 'center', color: colors.textOnLightMuted },
  places: { gap: 6 },
  placesTitle: { fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 19, textAlign: 'center', color: colors.textMuted },
  row: { flexDirection: 'row', justifyContent: 'center', gap: spacing.lg },
  place: { flexBasis: 96, flexShrink: 1, minHeight: 64, alignItems: 'center', gap: spacing.xs },
  circle: { width: 40, height: 40, borderRadius: 20 },
  free: { borderWidth: 2, borderStyle: 'dashed', borderColor: colors.outline },
  placeName: { fontSize: 13, lineHeight: 18, textAlign: 'center' },
});

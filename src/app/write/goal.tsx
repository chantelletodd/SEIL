import { useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Choice } from '@/components/Choice';
import { Screen } from '@/components/Screen';
import { Body, Heading } from '@/components/Text';
import { Choices, useLeave, WriteForm, type WriteParams } from '@/components/WriteForm';
import { crystalIds, crystals, isCrystalId, type CrystalId } from '@/content/crystals';
import { maxGoals, type Goal } from '@/db/goals';
import { useGoals } from '@/db/GoalsProvider';
import { useOneThing } from '@/state/OneThingProvider';
import { colors, fonts, minTapTarget, spacing } from '@/theme';

export default function WriteGoalRoute() {
  const { for: id } = useLocalSearchParams<WriteParams>();
  const { goals } = useGoals();
  if (!goals) return <Screen>{null}</Screen>;
  return <WriteGoal goals={goals} first={id && isCrystalId(id) ? id : crystalIds[0]} />;
}

function WriteGoal({ goals, first }: { goals: readonly Goal[]; first: CrystalId }) {
  const { lasting, hold } = useGoals();
  const { announce } = useOneThing();
  const leave = useLeave();
  const [text, setText] = useState('');
  const [area, setArea] = useState(first);
  const [restingId, setRestingId] = useState<CrystalId | null>(null);
  const [failed, setFailed] = useState(false);
  const saving = useRef(false);

  const words = text.trim();
  const current = goals.find((goal) => goal.pillar === area);
  const full = !current && goals.length >= maxGoals;
  const resting = full ? goals.find((goal) => goal.pillar === restingId) : undefined;

  let missing: string | null = null;
  if (words === '') missing = 'Write a few words first';
  else if (full && !resting) missing = 'Choose one above';

  const save = async () => {
    if (missing || saving.current) return;
    saving.current = true;
    try {
      await hold({ pillar: area, text: words }, resting);
      announce({ kind: 'goal', pillar: area, text: words });
      leave();
    } catch (error) {
      console.error('Could not save the goal', error);
      setFailed(true);
    } finally {
      saving.current = false;
    }
  };

  return (
    <WriteForm
      title="Your own goal"
      label="What would you like to work towards?"
      placeholder="For example, cook one new recipe"
      text={text}
      onChangeText={setText}
      missing={missing}
      failed={failed}
      lasting={lasting}
      onSave={save}>
      <View role="radiogroup" aria-label="Which part of life is it for?" style={styles.part}>
        <Heading aria-level={2} style={styles.label}>Which part of life is it for?</Heading>
        <View style={styles.areas}>
          {crystals.map((crystal) => {
            const on = crystal.id === area;
            return (
              <Choice
                key={crystal.id}
                role="radio"
                aria-checked={on}
                aria-label={crystal.area}
                onPress={() => {
                  setArea(crystal.id);
                  setRestingId(null);
                }}
                style={[styles.area, { borderColor: crystal.color }, on && styles.areaOn]}>
                <Body style={{ color: on ? colors.textOnLight : colors.text }}>{crystal.area}</Body>
              </Choice>
            );
          })}
        </View>
      </View>
      <View role="status">
        {current && <Body style={styles.note}>This will take the place of “{current.text}”.</Body>}
      </View>
      {full && (
        <Choices
          title="Three is the limit. Which goal can rest?"
          options={goals.map((goal) => ({ id: goal.pillar, name: goal.text }))}
          chosen={restingId}
          onChoose={setRestingId}
        />
      )}
    </WriteForm>
  );
}

const styles = StyleSheet.create({
  part: { gap: spacing.sm },
  label: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 22 },
  areas: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  area: { minHeight: minTapTarget, paddingHorizontal: 14, borderRadius: 22, borderWidth: 2, justifyContent: 'center' },
  areaOn: { backgroundColor: colors.popup },
  note: { color: colors.textMuted },
});

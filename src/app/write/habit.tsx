import { useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Body } from '@/components/Text';
import { Choices, useLeave, WriteForm, type WriteParams } from '@/components/WriteForm';
import { crystals, type CrystalContent } from '@/content/crystals';
import { alreadyOffered, habitsOf, type OwnHabit } from '@/content/habits';
import { useHabits } from '@/db/HabitsProvider';
import { useOneThing } from '@/state/OneThingProvider';
import { colors } from '@/theme';

export default function WriteHabitRoute() {
  const { for: id } = useLocalSearchParams<WriteParams>();
  const { isDone } = useHabits();
  // Nothing to choose from until saved habits have loaded.
  if (!isDone) return <Screen>{null}</Screen>;
  return <WriteHabit crystal={crystals.find((crystal) => crystal.id === id) ?? crystals[0]} />;
}

function WriteHabit({ crystal }: { crystal: CrystalContent }) {
  const { own, lasting, saveOwn, removeOwn } = useHabits();
  const { announce } = useOneThing();
  const leave = useLeave();
  const [text, setText] = useState('');
  const [replaces, setReplaces] = useState<string | null>(null);
  const [broughtBack, setBroughtBack] = useState<OwnHabit | null>(null);
  const [failed, setFailed] = useState(false);
  const saving = useRef(false);

  const words = text.trim();
  const habits = habitsOf(crystal, own);
  const chosen = habits.find((habit) => habit.replaces === replaces);
  const repeat = replaces !== null && alreadyOffered(crystal, own, words, replaces);

  let missing: string | null = null;
  if (words === '') missing = 'Write a few words first';
  else if (replaces === null) missing = 'Choose one above';
  else if (repeat) missing = 'You already have that one';

  const attempt = async (work: () => Promise<void>) => {
    if (saving.current) return;
    saving.current = true;
    try {
      await work();
      setFailed(false);
    } catch (error) {
      console.error('Could not save the habit', error);
      setFailed(true);
    } finally {
      saving.current = false;
    }
  };

  const save = () =>
    attempt(async () => {
      if (missing || replaces === null) return;
      const habit = { pillar: crystal.id, text: words, replaces };
      // Writing the suggestion out again is the same as bringing it back.
      await (words === replaces ? removeOwn(habit) : saveOwn(habit));
      announce({ kind: 'habit', pillar: crystal.id, text: words });
      leave();
    });

  return (
    <WriteForm
      title="Your own habit"
      label="What small thing would you like to do?"
      placeholder="For example, open the curtains"
      text={text}
      onChangeText={setText}
      missing={missing}
      failed={failed}
      lasting={lasting}
      onSave={save}>
      <Choices
        title={`Which ${crystal.area} habit should it replace?`}
        options={habits.map((habit) => ({ id: habit.replaces, name: habit.text }))}
        chosen={replaces}
        onChoose={(id) => {
          setReplaces(id);
          setBroughtBack(null);
        }}
      />
      {chosen && chosen.text !== chosen.replaces && (
        <View>
          <Body style={styles.note}>You wrote this one.</Body>
          <Button
            look="link"
            label={`Bring back “${chosen.replaces}”`}
            onPress={() =>
              void attempt(async () => {
                await removeOwn(chosen);
                setBroughtBack(chosen);
              })
            }
          />
        </View>
      )}
      <View role="status">
        {broughtBack && <Body style={styles.note}>“{broughtBack.replaces}” is back.</Body>}
      </View>
      {broughtBack && (
        <Button
          look="link"
          label="Undo"
          onPress={() =>
            void attempt(async () => {
              await saveOwn(broughtBack);
              setBroughtBack(null);
            })
          }
        />
      )}
    </WriteForm>
  );
}

const styles = StyleSheet.create({
  note: { textAlign: 'center', color: colors.textMuted },
});

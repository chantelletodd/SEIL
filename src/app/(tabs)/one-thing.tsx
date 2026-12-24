import { Pressable, StyleSheet, View } from 'react-native';

import { GoalCard } from '@/components/GoalCard';
import { HabitCard } from '@/components/HabitCard';
import { Screen } from '@/components/Screen';
import { Body, Heading } from '@/components/Text';
import { YouButton } from '@/components/YouButton';
import { crystalIds } from '@/content/crystals';
import { useFocus } from '@/db/FocusProvider';
import { useHabits } from '@/db/HabitsProvider';
import { useOneThing, type Kind } from '@/state/OneThingProvider';
import { colors, fonts, radius, shadows, spacing } from '@/theme';

const kinds: readonly { id: Kind; name: string; line: string }[] = [
  { id: 'habit', name: 'Daily habits', line: 'Small things for today. Fresh each morning.' },
  { id: 'goal', name: 'My goals', line: 'Bigger things, at your own pace.' },
];

export default function OneThingScreen() {
  const { focus } = useFocus();
  const { day, isDone } = useHabits();
  const { kind, setKind, added, additions, clearAdded } = useOneThing();

  const line = added?.kind === kind ? 'Added. This one is yours.' : kinds.find(({ id }) => id === kind)?.line;

  const header = (
    <>
      <View>
        <Heading style={styles.center}>Just one thing</Heading>
        <YouButton />
        <Body role="status" style={styles.line}>{line}</Body>
      </View>
      <View role="radiogroup" aria-label="What to show" style={styles.switch}>
        {kinds.map(({ id, name }) => {
          const on = id === kind;
          return (
            <Pressable
              key={id}
              role="radio"
              aria-checked={on}
              aria-label={name}
              onPress={() => {
                setKind(id);
                clearAdded();
              }}
              style={[styles.kind, on && styles.kindOn]}>
              <Body style={[styles.kindName, { color: on ? colors.background : colors.text }]}>{name}</Body>
            </Pressable>
          );
        })}
      </View>
    </>
  );

  return (
    <Screen>
      <View style={styles.page}>
        {kind === 'goal' ? (
          <GoalCard key={additions} header={header} firstChoice={focus?.[0] ?? crystalIds[0]} />
        ) : (
          <>
            {header}
            {/* A new day, a new focus or a new habit starts again from the first one. */}
            {focus && isDone && <HabitCard key={`${day} ${additions} ${focus.join()}`} focus={focus} />}
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, gap: 10 },
  center: { textAlign: 'center' },
  line: { textAlign: 'center', color: colors.textMuted },
  switch: {
    flexDirection: 'row',
    gap: spacing.xs,
    padding: spacing.xs,
    borderRadius: radius.bar,
    backgroundColor: colors.surface,
    boxShadow: shadows.panel,
  },
  kind: { flex: 1, minHeight: 46, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  kindOn: { backgroundColor: colors.cream },
  kindName: { fontFamily: fonts.bodyBold, textAlign: 'center' },
});

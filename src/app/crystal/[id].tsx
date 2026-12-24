import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { Crystal } from '@/components/Crystal';
import { HabitList } from '@/components/HabitList';
import { PearlCard } from '@/components/PearlCard';
import { Screen } from '@/components/Screen';
import { Body, Heading } from '@/components/Text';
import { crystalIds, crystals, type CrystalContent } from '@/content/crystals';
import { useDraft } from '@/state/DraftsProvider';
import { colors, fonts, minTapTarget, spacing } from '@/theme';

// Builds a page for each stone, so a link or refresh works.
export function generateStaticParams() {
  return crystalIds.map((id) => ({ id }));
}

export default function CrystalRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const crystal = crystals.find((each) => each.id === id);
  return crystal ? <CrystalScreen crystal={crystal} /> : <Redirect href="/" />;
}

function CrystalScreen({ crystal }: { crystal: CrystalContent }) {
  const router = useRouter();
  const [draft, setDraft] = useDraft(crystal.id);
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <Screen>
      <View style={styles.header}>
        <Button look="quiet" label="Back to altar" onPress={leave} />
        <Body style={styles.name}>{crystal.stone} · {crystal.area}</Body>
      </View>
      <View style={styles.crystal}>
        <Crystal color={crystal.color} size={145} glow={0.85} face={crystal.pale ? colors.background : colors.text} />
        <Heading style={styles.hello}>How are you, really?</Heading>
      </View>
      <PearlCard>
        <Heading aria-level={2} style={styles.prompt}>{crystal.prompt}</Heading>
        <View role="radiogroup" aria-label={crystal.prompt} style={styles.words}>
          {crystal.words.map((word) => {
            const chosen = draft.word === word;
            return (
              <Pressable
                key={word}
                role="radio"
                aria-checked={chosen}
                aria-label={word}
                // Tapping the chosen word again clears it.
                onPress={() => setDraft({ ...draft, word: chosen ? null : word })}
                style={[styles.word, chosen && styles.wordChosen]}>
                <Body style={{ color: chosen ? '#FFFFFF' : colors.textOnLight }}>{word}</Body>
              </Pressable>
            );
          })}
        </View>
        <TextInput
          multiline
          aria-label="Add a few words, if you like"
          placeholder="Add a few words, if you like"
          placeholderTextColor={colors.textOnLightMuted}
          value={draft.text}
          onChangeText={(text) => setDraft({ ...draft, text })}
          style={styles.input}
        />
        <Body style={styles.note}>Your words aren’t saved yet. They go when you close Séil.</Body>
      </PearlCard>
      <View style={styles.gap} />
      <PearlCard>
        <HabitList crystal={crystal} />
        <Button look="dark" label="Done for now" onPress={leave} style={styles.done} />
      </PearlCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  name: { fontSize: 13, color: colors.textMuted },
  crystal: { alignItems: 'center', marginBottom: spacing.lg },
  hello: { fontSize: 26, lineHeight: 30, textAlign: 'center' },
  prompt: { fontSize: 26, lineHeight: 31, textAlign: 'center', color: colors.textOnLight },
  words: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm },
  word: {
    minHeight: minTapTarget,
    paddingHorizontal: 12,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.raised,
    justifyContent: 'center',
  },
  wordChosen: { backgroundColor: colors.raised },
  input: {
    height: 72,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.inputLine,
    backgroundColor: '#FFFFFF',
    color: colors.textOnLight,
    fontFamily: fonts.body,
    fontSize: 16, // iPhone Safari zooms in on anything smaller
    textAlignVertical: 'top',
  },
  note: { fontSize: 13, lineHeight: 19, textAlign: 'center', color: colors.textOnLightMuted },
  gap: { height: spacing.md },
  done: { minHeight: 52 },
});

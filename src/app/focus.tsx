import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Body, Heading } from '@/components/Text';
import { crystals, type CrystalId } from '@/content/crystals';
import { maxFocus } from '@/db/focus';
import { useFocus } from '@/db/FocusProvider';
import { colors, fonts, spacing } from '@/theme';

export default function FocusScreen() {
  const router = useRouter();
  const { focus, lasting, changeFocus } = useFocus();
  // Choices stay here until Done. Leaving any other way changes nothing.
  const [draft, setDraft] = useState<readonly CrystalId[] | null>(null);
  const [failed, setFailed] = useState(false);
  const picks = draft ?? focus;

  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!picks) return <Screen>{null}</Screen>;

  const toggle = (id: CrystalId) => {
    if (picks.includes(id)) setDraft(picks.filter((pick) => pick !== id));
    else if (picks.length < maxFocus) setDraft([...picks, id]);
  };

  const done = async () => {
    try {
      await changeFocus(picks);
      leave();
    } catch (error) {
      console.error('Could not save the focus crystals', error);
      setFailed(true);
    }
  };

  let line = picks.length === maxFocus ? 'Three is the most. Tap one to swap it.' : 'Up to three, or none at all.';
  if (failed) line = 'That didn’t save. Your altar hasn’t changed, so please try again.';

  return (
    <Screen>
      <View style={styles.top}>
        <Heading style={styles.center}>What would you like to care for?</Heading>
        <Body style={[styles.center, styles.intro]}>
          Choose up to three crystals to focus on. Try them for a couple of weeks. You can change them any time.
        </Body>
        <View style={styles.list}>
          {crystals.map((crystal) => {
            const chosen = picks.includes(crystal.id);
            return (
              <Pressable
                key={crystal.id}
                role="checkbox"
                aria-checked={chosen}
                aria-label={`${crystal.stone}, ${crystal.area}`}
                onPress={() => toggle(crystal.id)}
                style={[styles.row, { borderColor: chosen ? colors.cream : 'transparent' }]}>
                <View style={[styles.dot, { backgroundColor: crystal.color }]} />
                <Body style={styles.name}>
                  <Text style={styles.bold}>{crystal.stone}</Text>{' '}
                  <Text style={styles.muted}>{crystal.area}</Text>
                </Body>
                <Body style={styles.mark}>{chosen ? 'Chosen' : ''}</Body>
              </Pressable>
            );
          })}
        </View>
        <Body role="status" style={[styles.center, styles.line]}>{line}</Body>
        {!lasting && (
          <Body style={[styles.center, styles.line]}>This page can’t save, so your choice lasts until you close it.</Body>
        )}
        <Button look="link" label="Keep all 7" onPress={() => setDraft([])} />
      </View>
      <Button label="Done" onPress={done} />
      <Button look="link" label="Back to altar" onPress={leave} style={styles.back} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexGrow: 1, justifyContent: 'center', gap: spacing.md, paddingBottom: spacing.md },
  center: { textAlign: 'center' },
  intro: { fontSize: 16, lineHeight: 23, color: colors.textMuted },
  list: { gap: 6 },
  row: {
    minHeight: 46,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 2,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dot: { width: 14, height: 14, borderRadius: 7 },
  name: { flex: 1 },
  bold: { fontFamily: fonts.bodyBold },
  muted: { color: colors.textMuted },
  mark: { fontSize: 13 },
  line: { fontSize: 13, lineHeight: 19, color: colors.textMuted },
  back: { marginTop: spacing.sm },
});

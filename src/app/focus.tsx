import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { CrystalPicker } from '@/components/CrystalPicker';
import { Screen } from '@/components/Screen';
import { ScreenHeading } from '@/components/ScreenHeading';
import { Body } from '@/components/Text';
import type { CrystalId } from '@/content/crystals';
import { chooseFocus } from '@/content/welcome';
import { useFocus } from '@/db/FocusProvider';
import { colors, spacing } from '@/theme';

export default function FocusScreen() {
  const router = useRouter();
  const { focus, changeFocus } = useFocus();
  // Choices stay here until Done. Leaving any other way changes nothing.
  const [draft, setDraft] = useState<readonly CrystalId[] | null>(null);
  const [failed, setFailed] = useState(false);
  const picks = draft ?? focus;

  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!picks) return <Screen>{null}</Screen>;

  const done = async () => {
    try {
      await changeFocus(picks);
      leave();
    } catch (error) {
      console.error('Could not save the focus crystals', error);
      setFailed(true);
    }
  };

  return (
    <Screen>
      <View style={styles.top}>
        <ScreenHeading style={styles.center}>{chooseFocus.title}</ScreenHeading>
        <Body style={[styles.center, styles.intro]}>{chooseFocus.body}</Body>
        <CrystalPicker picks={picks} onChange={setDraft} failed={failed} />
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
  back: { marginTop: spacing.sm },
});

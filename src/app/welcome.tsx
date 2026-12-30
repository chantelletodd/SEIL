import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { CrystalPicker } from '@/components/CrystalPicker';
import { Screen } from '@/components/Screen';
import { ScreenHeading } from '@/components/ScreenHeading';
import { Body } from '@/components/Text';
import { appName } from '@/content/app';
import type { CrystalId } from '@/content/crystals';
import { chooseFocus, welcomeCards } from '@/content/welcome';
import { useFocus } from '@/db/FocusProvider';
import { useWelcome } from '@/db/WelcomeProvider';
import { usePlace } from '@/state/installed';
import { colors, spacing } from '@/theme';

export default function WelcomeScreen() {
  const router = useRouter();
  const inPhoneBrowser = usePlace() === 'phone-browser';
  const { focus, changeFocus } = useFocus();
  const { finishWelcome } = useWelcome();
  const [step, setStep] = useState(0);
  // Choices stay here until Continue. Skipping leaves the altar as it was.
  const [draft, setDraft] = useState<readonly CrystalId[] | null>(null);
  const [failed, setFailed] = useState(false);

  const card = welcomeCards[step];
  const choosing = card === chooseFocus;
  const last = step === welcomeCards.length - 1;

  const finish = async (showTip: boolean) => {
    await finishWelcome({ showTip });
    router.replace('/');
  };

  const next = async () => {
    if (last) return finish(true);
    if (choosing && draft) {
      try {
        await changeFocus(draft);
      } catch (error) {
        console.error('Could not save the focus crystals', error);
        setFailed(true);
        return;
      }
    }
    setFailed(false);
    setStep(step + 1);
  };

  return (
    // A new key per card, so each one starts from the top.
    <Screen key={step}>
      <Body style={styles.count}>{step + 1} of {welcomeCards.length}</Body>
      <View style={styles.middle}>
        <ScreenHeading style={styles.center}>{card.title}</ScreenHeading>
        <Body style={[styles.center, styles.intro]}>{card.body}</Body>
        {choosing && <CrystalPicker picks={draft ?? focus ?? []} onChange={setDraft} failed={failed} />}
        {step === 0 && inPhoneBrowser && (
          <Button look="link" label={`Add ${appName} to your home screen first`} onPress={() => router.push('/install')} />
        )}
      </View>
      <Button label={last ? 'Go to my altar' : 'Continue'} onPress={next} />
      <Button look="link" label="Skip" onPress={() => finish(false)} style={styles.skip} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  count: { fontSize: 13, color: colors.textMuted, textAlign: 'center' },
  middle: { flexGrow: 1, justifyContent: 'center', gap: spacing.md, paddingVertical: spacing.md },
  center: { textAlign: 'center' },
  intro: { fontSize: 16, lineHeight: 23, color: colors.textMuted },
  skip: { marginTop: spacing.md },
});

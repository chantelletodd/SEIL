import { useEffect, useEffectEvent, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Keypad } from '@/components/Keypad';
import { SubScreen } from '@/components/SubScreen';
import { Body } from '@/components/Text';
import { useJournal } from '@/db/JournalProvider';
import { fileDate } from '@/state/dates';
import { giveFile } from '@/state/giveFile';
import { colors, spacing } from '@/theme';

type Step = 'loading' | 'ask' | 'passcode' | 'ready' | 'failed';

const said = {
  shared: 'Done. Your copy is wherever you chose to send it.',
  downloaded: 'Done. Look for it in your downloads.',
  cancelled: 'Nothing was saved this time.',
  failed: 'That didn’t work. Please try again.',
};

export default function CopyScreen() {
  const { lasting, passcodeSet, anyLocked, makeCopy } = useJournal();
  const ready = lasting && passcodeSet !== null;
  const [step, setStep] = useState<Step>('loading');
  const [copy, setCopy] = useState<{ text: string; locked: 'none' | 'in' | 'left out' } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [result, setResult] = useState<keyof typeof said | null>(null);

  // The text is made before the last tap, because iPhones only share straight after one.
  const prepare = async (locked: 'none' | 'in' | 'left out', code?: string) => {
    try {
      const text = await makeCopy(code);
      if (text === null) {
        setProblem('That isn’t it. Try again.');
        return;
      }
      setCopy({ text, locked });
      setStep('ready');
    } catch (error) {
      console.error('Could not make a copy', error);
      setStep('failed');
    }
  };

  const begin = useEffectEvent(async () => {
    try {
      if (await anyLocked()) setStep('ask');
      else await prepare('none');
    } catch (error) {
      console.error('Could not make a copy', error);
      setStep('failed');
    }
  });
  useEffect(() => {
    if (ready) void begin();
  }, [ready]);

  const give = async () => {
    if (!copy) return;
    setResult(null);
    try {
      setResult(await giveFile(`Seil ${fileDate(new Date())}.txt`, copy.text));
    } catch (error) {
      console.error('Could not hand over the copy', error);
      setResult('failed');
    }
  };

  return (
    <SubScreen title="Save a copy" moment={step === 'passcode' ? 'passcode' : 'copy'}>
      <Body style={styles.muted}>
        A plain text file with your focus, goals, habits and journal, to keep or read anywhere.
      </Body>
      {!lasting && <Body>This page can’t save, so there is nothing to copy.</Body>}
      {step === 'failed' && <Body role="alert">Your copy couldn’t be made. Go back and try again.</Body>}
      {step === 'ask' && (
        <View style={styles.part}>
          <Body>You have locked entries. Would you like them in the copy?</Body>
          <Button label="Include them" onPress={() => setStep('passcode')} />
          <Button look="quiet" label="Leave them out" onPress={() => void prepare('left out')} />
        </View>
      )}
      {step === 'passcode' && (
        <View style={styles.part}>
          <Keypad title="Your passcode" problem={problem} onCode={(code) => prepare('in', code)} />
          <Button look="link" color={colors.textMuted} label="Leave them out" onPress={() => void prepare('left out')} />
        </View>
      )}
      {step === 'ready' && copy && (
        <View style={styles.part}>
          {copy.locked === 'in' && <Body>Your locked entries are included.</Body>}
          {copy.locked === 'left out' && <Body>Your locked entries are left out, and the copy says so.</Body>}
          <Body>Anyone who opens the file can read it, so choose somewhere private.</Body>
          <Button label="Save my copy" onPress={() => void give()} />
          <Body role="status" style={styles.result}>{result ? said[result] : ''}</Body>
        </View>
      )}
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  part: { gap: spacing.md },
  muted: { color: colors.textMuted },
  result: { textAlign: 'center' },
});

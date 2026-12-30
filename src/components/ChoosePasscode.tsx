import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { appName } from '@/content/app';
import { useJournal } from '@/db/JournalProvider';
import { colors, spacing } from '@/theme';

import { Button } from './Button';
import { Keypad } from './Keypad';
import { Body } from './Text';

/** Four digits, typed twice. */
export function ChoosePasscode({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const { choosePasscode } = useJournal();
  const [first, setFirst] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const onCode = async (code: string) => {
    if (first === null) {
      setFirst(code);
      setProblem(null);
      return;
    }
    if (code !== first) {
      setFirst(null);
      setProblem('Those didn’t match. Choose again.');
      return;
    }
    try {
      await choosePasscode(code);
      onDone();
    } catch (error) {
      console.error('Could not save the passcode', error);
      setFirst(null);
      setProblem('That didn’t save. Please try again.');
    }
  };

  return (
    <View style={styles.wrap}>
      <Button look="quiet" label="Cancel" onPress={onCancel} style={styles.cancel} />
      <Keypad isScreen title={first === null ? 'Choose four digits' : 'Type them once more'} problem={problem} onCode={onCode} />
      <View style={styles.notes}>
        <Body style={styles.note}>
          This hides locked entries from someone holding your phone. It isn’t strong security.
        </Body>
        <Body style={styles.note}>
          {appName} can’t look up a forgotten passcode. You would need to start again, which deletes your locked entries.
        </Body>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.lg },
  cancel: { alignSelf: 'flex-start' },
  notes: { gap: spacing.sm, alignSelf: 'center', maxWidth: 320 },
  note: { textAlign: 'center', color: colors.textMuted },
});

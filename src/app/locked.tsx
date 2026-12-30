import { useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { EntryList } from '@/components/EntryList';
import { Keypad } from '@/components/Keypad';
import { LockIcon } from '@/components/LockIcon';
import { SubScreen } from '@/components/SubScreen';
import { Body, Heading } from '@/components/Text';
import { appName } from '@/content/app';
import type { Entry } from '@/db/journal';
import { useJournal } from '@/db/JournalProvider';
import { colors, spacing } from '@/theme';

type Step = 'closed' | 'passcode' | 'forgotten';

export default function LockedScreen() {
  const { lasting, passcodeSet, unlock, startAgain } = useJournal();
  const [entries, setEntries] = useState<readonly Entry[] | null>(null);
  const [step, setStep] = useState<Step>('closed');
  const [problem, setProblem] = useState<string | null>(null);

  const timesHidden = useRef(0);

  const go = (next: Step) => {
    setEntries(null);
    setProblem(null);
    setStep(next);
  };

  // Switching apps hides them. Leaving this screen does too, as nothing is kept.
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        timesHidden.current += 1;
        setEntries(null);
        setStep('closed');
      }
    });
    return () => listener.remove();
  }, []);

  const tryCode = async (code: string) => {
    const before = timesHidden.current;
    try {
      const found = await unlock(code);
      // Never show them if the app was put away while this was checking.
      if (timesHidden.current !== before) return;
      setEntries(found);
      setProblem(found ? null : 'That isn’t it. Try again.');
    } catch (error) {
      console.error('Could not open the locked entries', error);
      setProblem('That didn’t work. Please try again.');
    }
  };

  const deleteAll = async () => {
    try {
      await startAgain();
      go('closed');
    } catch (error) {
      console.error('Could not start again', error);
      setProblem('That didn’t work. Nothing was deleted, so please try again.');
    }
  };

  let content = null;
  if (!lasting) {
    content = <Body style={styles.muted}>This page can’t save, so entries can’t be locked here.</Body>;
  } else if (passcodeSet === false) {
    content = (
      <Body style={styles.muted}>Nothing is locked. When you write in your journal, tap “Lock this entry” to keep it here.</Body>
    );
  } else if (entries) {
    content = (
      <>
        {entries.length === 0 && <Body style={styles.muted}>Nothing is locked at the moment.</Body>}
        <EntryList entries={entries} />
        <Button look="dashed" label="Lock again" onPress={() => go('closed')} />
      </>
    );
  } else if (passcodeSet && step === 'closed') {
    content = (
      <View style={styles.middle}>
        <LockIcon size={56} line={1.5} color={colors.cream} />
        <Heading aria-level={2} style={styles.title}>Under lock</Heading>
        <Body style={styles.text}>These stay out of your journal, and their words never show in progress.</Body>
        <Button label="Unlock with passcode" onPress={() => go('passcode')} style={styles.unlock} />
      </View>
    );
  } else if (passcodeSet && step === 'passcode') {
    content = (
      <View style={styles.middle}>
        <Keypad title="Your passcode" problem={problem} onCode={tryCode} />
        <Button look="link" color={colors.textMuted} label="I’ve forgotten it" onPress={() => go('forgotten')} />
      </View>
    );
  } else if (passcodeSet) {
    content = (
      <View style={styles.middle}>
        <Heading aria-level={2} style={styles.title}>Start again?</Heading>
        <Body style={styles.text}>
          {appName} can’t look up your passcode. Starting again deletes the passcode and every locked entry on this device.
          This can’t be undone.
        </Body>
        <Body style={styles.text}>Everything else stays, including the rest of your journal.</Body>
        {problem && <Body role="alert" style={styles.text}>{problem}</Body>}
        <Button label="Keep my locked entries" onPress={() => go('closed')} style={styles.unlock} />
        <Button look="quiet" label="Delete them and start again" onPress={() => void deleteAll()} />
      </View>
    );
  }

  return <SubScreen title="Locked entries" moment={entries ? 'open' : step}>{content}</SubScreen>;
}

const styles = StyleSheet.create({
  middle: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  title: { fontSize: 28, lineHeight: 34, textAlign: 'center' },
  text: { maxWidth: 300, textAlign: 'center', color: colors.textMuted },
  muted: { color: colors.textMuted },
  unlock: { paddingHorizontal: 28 },
});

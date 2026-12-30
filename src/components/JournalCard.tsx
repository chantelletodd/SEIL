import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { appName } from '@/content/app';
import type { CrystalContent } from '@/content/crystals';
import type { Entry } from '@/db/journal';
import { useJournal } from '@/db/JournalProvider';
import { scaleText, useTextSize } from '@/db/TextSizeProvider';
import { useDraft } from '@/state/DraftsProvider';
import { useTapGuard } from '@/state/useTapGuard';
import { colors, fonts, minTapTarget, spacing } from '@/theme';

import { Button } from './Button';
import { Choice } from './Choice';
import { LockIcon } from './LockIcon';
import { PearlCard } from './PearlCard';
import { Body, Heading } from './Text';
import { WordChoice } from './WordChoice';

type JournalCardProps = { crystal: CrystalContent; onNeedPasscode: () => void };

/** A crystal's prompt, with a word to tap and room to write. */
export function JournalCard({ crystal, onNeedPasscode }: JournalCardProps) {
  const { lasting, passcodeSet, save, remove } = useJournal();
  const [draft, setDraft] = useDraft(crystal.id);
  const { scale } = useTextSize();
  const guard = useTapGuard();
  const [saved, setSaved] = useState<Entry | null>(null);
  const [failed, setFailed] = useState(false);

  const text = draft.text.trim();
  const empty = text === '' && draft.word === null;
  // Once something new is started, the last entry's message makes way.
  const confirmed = empty ? saved : null;

  const attempt = async (work: () => Promise<void>) => {
    try {
      await work();
      setFailed(false);
    } catch (error) {
      console.error('Could not save the entry', error);
      setFailed(true);
    }
  };

  const saveEntry = () => {
    if (empty) return;
    if (draft.locked && !passcodeSet) {
      onNeedPasscode();
      return;
    }
    void attempt(async () => {
      const entry: Entry = {
        pillar: crystal.id,
        prompt: crystal.prompt,
        word: draft.word,
        text,
        locked: draft.locked,
        createdAt: new Date().toISOString(),
      };
      await save(entry);
      setSaved(entry);
      setDraft({ word: null, text: '', locked: draft.locked });
    });
  };

  const undo = (entry: Entry) =>
    void attempt(async () => {
      await remove(entry);
      setSaved(null);
      setDraft({ word: entry.word, text: entry.text, locked: entry.locked });
    });

  let message = '';
  if (confirmed) {
    if (!lasting) message = `Kept until you close ${appName}. This page can’t save.`;
    else message = confirmed.locked ? 'Tucked away, just for you.' : 'Saved to your journal.';
  }

  return (
    <PearlCard>
      <Heading aria-level={2} style={styles.prompt}>{crystal.prompt}</Heading>
      <WordChoice
        label={crystal.prompt}
        words={crystal.words}
        chosen={draft.word}
        onChange={(word) => setDraft({ ...draft, word })}
      />
      <TextInput
        multiline
        aria-label="Add a few words, if you like"
        placeholder="Add a few words, if you like"
        placeholderTextColor={colors.textOnLightMuted}
        value={draft.text}
        onChangeText={(next) => setDraft({ ...draft, text: next })}
        style={[scaleText(styles.input, scale), { height: 72 * scale }]}
      />
      <Body style={styles.note}>
        {lasting ? 'Your journal stays on this device.' : `This page can’t save, so your words go when you close ${appName}.`}
      </Body>
      {lasting && (
        <Choice
          role="switch"
          aria-checked={draft.locked}
          aria-label="Lock this entry"
          onPress={() => {
            if (passcodeSet === null) return;
            if (!draft.locked && !passcodeSet) onNeedPasscode();
            else setDraft({ ...draft, locked: !draft.locked });
          }}
          style={[styles.lock, draft.locked && styles.lockOn]}>
          <LockIcon size={16} color={draft.locked ? colors.onDark : colors.textOnLight} />
          <Body style={{ color: draft.locked ? colors.onDark : colors.textOnLight }}>
            {draft.locked ? 'Locked' : 'Lock this entry'}
          </Body>
        </Choice>
      )}
      <Button
        look="dark"
        label="Save entry"
        disabled={empty}
        onPress={() => guard('save', saveEntry)}
        style={{ minHeight: 52, opacity: empty ? 0.5 : 1 }}
      />
      <View role="status">
        {message !== '' && <Body style={styles.message}>{message}</Body>}
      </View>
      {failed && <Body role="alert" style={styles.message}>That didn’t save. Please try again.</Body>}
      {confirmed && (
        <Button
          look="link"
          color={colors.textOnLightMuted}
          label="Undo"
          aria-label="Undo saving this entry"
          onPress={() => guard('undo', () => undo(confirmed))}
        />
      )}
    </PearlCard>
  );
}

const styles = StyleSheet.create({
  prompt: { fontSize: 26, lineHeight: 31, textAlign: 'center', color: colors.textOnLight },
  input: {
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.inputLine,
    backgroundColor: colors.onDark,
    color: colors.textOnLight,
    fontFamily: fonts.body,
    fontSize: 16, // iPhone Safari zooms in on anything smaller
    textAlignVertical: 'top',
  },
  note: { fontSize: 13, lineHeight: 19, textAlign: 'center', color: colors.textOnLightMuted },
  lock: {
    alignSelf: 'center',
    minHeight: minTapTarget,
    paddingHorizontal: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.raised,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  lockOn: { backgroundColor: colors.raised },
  message: { textAlign: 'center', color: colors.textOnLightMuted },
});

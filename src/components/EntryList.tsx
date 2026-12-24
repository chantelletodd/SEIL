import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { crystals } from '@/content/crystals';
import type { Entry } from '@/db/journal';
import { useJournal } from '@/db/JournalProvider';
import { longDate } from '@/state/dates';
import { useTapGuard } from '@/state/useTapGuard';
import { colors, fonts, radius, shadows, spacing } from '@/theme';

import { Button } from './Button';
import { Body } from './Text';

const crystalOf = new Map(crystals.map((crystal) => [crystal.id, crystal]));

/** Saved entries, each with a way to delete it. Undo stays until the screen closes. */
export function EntryList({ entries }: { entries: readonly Entry[] }) {
  const { save, remove } = useJournal();
  const guard = useTapGuard();
  const [deleted, setDeleted] = useState<ReadonlySet<string>>(new Set());
  const [failed, setFailed] = useState<string | null>(null);

  const change = async (entry: Entry, gone: boolean) => {
    try {
      await (gone ? remove(entry) : save(entry));
      setDeleted((before) => {
        const next = new Set(before);
        if (gone) next.add(entry.createdAt);
        else next.delete(entry.createdAt);
        return next;
      });
      setFailed(null);
    } catch (error) {
      console.error('Could not change the entry', error);
      setFailed(entry.createdAt);
    }
  };

  return (
    <View style={styles.list}>
      {entries.map((entry) => {
        const crystal = crystalOf.get(entry.pillar);
        const when = longDate(entry.createdAt);
        const gone = deleted.has(entry.createdAt);
        return (
          <View key={entry.createdAt} style={styles.entry}>
            {gone ? (
              <Body role="status">Entry deleted.</Body>
            ) : (
              <>
                <View style={styles.top}>
                  <View style={[styles.dot, { backgroundColor: crystal?.color }]} />
                  <Body style={styles.small}>{crystal?.stone} · {when}</Body>
                </View>
                <Body style={styles.small}>{entry.prompt}</Body>
                {entry.word && <Body style={styles.word}>{entry.word}</Body>}
                {entry.text !== '' && <Body>{entry.text}</Body>}
              </>
            )}
            {failed === entry.createdAt && <Body role="alert">That didn’t work. Please try again.</Body>}
            <Button
              look="link"
              color={colors.textMuted}
              label={gone ? 'Undo' : 'Delete'}
              aria-label={gone ? `Undo deleting the entry from ${when}` : `Delete the entry from ${when}`}
              onPress={() => guard(entry.createdAt, () => void change(entry, !gone))}
              style={styles.action}
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  entry: {
    padding: spacing.lg,
    paddingBottom: spacing.xs,
    borderRadius: radius.panel,
    backgroundColor: colors.surface,
    boxShadow: shadows.panel,
    gap: spacing.xs,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: 5 },
  small: { flexShrink: 1, fontSize: 13, lineHeight: 19, color: colors.textMuted },
  word: { fontFamily: fonts.bodyBold },
  action: { alignSelf: 'flex-start', paddingHorizontal: 0 },
});

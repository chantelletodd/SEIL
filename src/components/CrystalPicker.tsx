import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Choice } from '@/components/Choice';
import { Body } from '@/components/Text';
import { crystals, type CrystalId } from '@/content/crystals';
import { maxFocus } from '@/db/focus';
import { useFocus } from '@/db/FocusProvider';
import { useRoom } from '@/db/TextSizeProvider';
import { colors, fonts, spacing } from '@/theme';

type CrystalPickerProps = {
  picks: readonly CrystalId[];
  onChange: (picks: readonly CrystalId[]) => void;
  /** Shown when the last try at saving went wrong. */
  failed: boolean;
};

/** The seven stones to choose from. It only reports changes: saving is up to the screen. */
export function CrystalPicker({ picks, onChange, failed }: CrystalPickerProps) {
  const { lasting } = useFocus();
  const { cramped } = useRoom();
  const toggle = (id: CrystalId) => {
    if (picks.includes(id)) onChange(picks.filter((pick) => pick !== id));
    else if (picks.length < maxFocus) onChange([...picks, id]);
  };

  let line = picks.length === maxFocus ? 'Three is the most. Tap one to swap it.' : 'Up to three, or none at all.';
  if (failed) line = 'That didn’t save. Your altar hasn’t changed, so please try again.';

  return (
    <View style={styles.wrap}>
      <View style={styles.list}>
        {crystals.map((crystal) => {
          const chosen = picks.includes(crystal.id);
          const mark = <Body style={styles.mark}>{chosen ? 'Chosen' : ''}</Body>;
          return (
            <Choice
              key={crystal.id}
              role="checkbox"
              aria-checked={chosen}
              aria-label={`${crystal.stone}, ${crystal.area}`}
              onPress={() => toggle(crystal.id)}
              style={[styles.row, { borderColor: chosen ? colors.cream : 'transparent' }]}>
              <View style={[styles.dot, { backgroundColor: crystal.color }]} />
              <View style={styles.name}>
                <Body>
                  <Text style={styles.bold}>{crystal.stone}</Text>{' '}
                  <Text style={styles.muted}>{crystal.area}</Text>
                </Body>
                {cramped && chosen && mark}
              </View>
              {!cramped && mark}
            </Choice>
          );
        })}
      </View>
      <Body role="status" style={styles.line}>{line}</Body>
      {!lasting && (
        <Body style={styles.line}>This page can’t save, so your choice lasts until you close it.</Body>
      )}
      <Button
        look="link"
        label="Deselect all"
        disabled={picks.length === 0}
        style={{ opacity: picks.length === 0 ? 0.5 : 1 }}
        onPress={() => onChange([])}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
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
  line: { fontSize: 13, lineHeight: 19, color: colors.textMuted, textAlign: 'center' },
});

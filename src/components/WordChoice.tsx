import { StyleSheet, View } from 'react-native';

import { colors, minTapTarget, spacing } from '@/theme';

import { Choice } from './Choice';
import { Body } from './Text';

type WordChoiceProps = {
  label: string;
  words: readonly string[];
  chosen: string | null;
  onChange: (word: string | null) => void;
};

/** Quick-tap words, on pearl. One at a time, and tapping the chosen one again clears it. */
export function WordChoice({ label, words, chosen, onChange }: WordChoiceProps) {
  return (
    <View role="radiogroup" aria-label={label} style={styles.words}>
      {words.map((word) => {
        const on = word === chosen;
        return (
          <Choice
            key={word}
            role="radio"
            aria-checked={on}
            aria-label={word}
            onPress={() => onChange(on ? null : word)}
            style={[styles.word, on && styles.chosen]}>
            <Body style={{ color: on ? colors.onDark : colors.textOnLight }}>{word}</Body>
          </Choice>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  words: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm },
  word: {
    minHeight: minTapTarget,
    paddingHorizontal: 12,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.raised,
    justifyContent: 'center',
  },
  chosen: { backgroundColor: colors.raised },
});

import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { Body } from '@/components/Text';
import { colors, fonts, minTapTarget, shadows } from '@/theme';

type TipProps = {
  text: string;
  /** What screen readers say, without the arrow. */
  label: string;
  onClose: () => void;
  /** Where it floats, or nothing to sit in the page. */
  style?: ViewStyle;
};

export function Tip({ text, label, onClose, style }: TipProps) {
  return (
    <View style={[styles.tip, style && styles.floating, style]}>
      <Body role="status" aria-label={label} style={styles.text}>{text}</Body>
      <Pressable role="button" aria-label="Dismiss tip" onPress={onClose} style={styles.close}>
        <Body style={styles.cross}>×</Body>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  tip: {
    paddingLeft: 12,
    borderRadius: 14,
    backgroundColor: colors.popup,
    boxShadow: shadows.panel,
    flexDirection: 'row',
    alignItems: 'center',
  },
  floating: { position: 'absolute', zIndex: 1 },
  text: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 17, color: colors.textOnLight },
  close: { width: minTapTarget, height: minTapTarget, alignItems: 'center', justifyContent: 'center' },
  cross: { fontSize: 18, color: colors.textOnLight },
});

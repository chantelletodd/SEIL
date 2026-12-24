import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Body, Heading } from '@/components/Text';
import { crystals } from '@/content/crystals';
import { colors, fonts, maxContentWidth, radius, spacing } from '@/theme';

type StonesGuideProps = { visible: boolean; onClose: () => void; onChangeFocus: () => void };

export function StonesGuide({ visible, onClose, onChangeFocus }: StonesGuideProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.wrap}>
        {/* Tapping outside closes it. Screen readers and keyboards use the Close button or Escape. */}
        <Pressable style={[StyleSheet.absoluteFill, styles.scrim]} onPress={onClose} aria-hidden tabIndex={-1} testID="scrim" />
        <View style={styles.sheet}>
          <ScrollView contentContainerStyle={[styles.content, { paddingBottom: Math.max(spacing.lg, insets.bottom) }]}>
            <Heading aria-level={2} style={styles.title}>Seven stones, seven parts of life</Heading>
            <Body style={styles.muted}>Symbols to help you choose, not a score.</Body>
            {crystals.map((crystal) => (
              <View key={crystal.id} style={styles.row}>
                <View style={[styles.dot, { backgroundColor: crystal.color }]} />
                <Body style={styles.name}>
                  <Text style={styles.bold}>{crystal.stone}</Text> · {crystal.area}
                </Body>
              </View>
            ))}
            <Button look="outline" label="Change my focus" onPress={onChangeFocus} />
            <Button look="dark" label="Close" onPress={onClose} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  scrim: { backgroundColor: colors.scrim },
  sheet: {
    width: '100%',
    maxWidth: maxContentWidth,
    maxHeight: '92%',
    backgroundColor: colors.popup,
    borderTopLeftRadius: radius.bar,
    borderTopRightRadius: radius.bar,
    overflow: 'hidden',
  },
  content: { padding: 20, gap: 9 },
  title: { fontSize: 26, lineHeight: 32, color: colors.textOnLight },
  muted: { fontSize: 14, color: colors.textOnLightMuted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 30 },
  dot: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: colors.outline },
  name: { flex: 1, color: colors.textOnLight },
  bold: { fontFamily: fonts.bodyBold },
});

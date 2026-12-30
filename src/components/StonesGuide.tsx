import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { StoneRows } from '@/components/StoneRows';
import { Body, Heading } from '@/components/Text';
import { colors, maxContentWidth, radius, spacing } from '@/theme';

type StonesGuideProps = { visible: boolean; onClose: () => void; onChangeFocus: () => void };

export function StonesGuide({ visible, onClose, onChangeFocus }: StonesGuideProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal aria-label="About the stones" visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.wrap}>
        {/* Tapping outside closes it. Screen readers and keyboards use the Close button or Escape. */}
        <Pressable style={[StyleSheet.absoluteFill, styles.scrim]} onPress={onClose} aria-hidden tabIndex={-1} testID="scrim" />
        <View style={styles.sheet}>
          <ScrollView contentContainerStyle={[styles.content, { paddingBottom: Math.max(spacing.lg, insets.bottom) }]}>
            <Heading aria-level={2} style={styles.title}>Seven stones, seven parts of life</Heading>
            <Body style={styles.muted}>Symbols to help you choose, not a score.</Body>
            <StoneRows color={colors.textOnLight} />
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
});

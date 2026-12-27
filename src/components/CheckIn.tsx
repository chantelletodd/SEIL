import { StyleSheet, View } from 'react-native';

import { colors, maxContentWidth, spacing } from '@/theme';

import { Button } from './Button';
import { Body, Heading } from './Text';

/** Asks, every two weeks at most, whether the focus still feels right. */
export function CheckIn({ onKeep, onChange }: { onKeep: () => void; onChange: () => void }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.card}>
        <View role="status">
          <Heading aria-level={2} style={styles.title}>Still feel right?</Heading>
          <Body style={styles.text}>Keep your crystals as long as you like.</Body>
        </View>
        <Button look="dark" label="Keep these" onPress={onKeep} />
        <Button look="link" color={colors.textOnLightMuted} label="Try something new" onPress={onChange} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 6,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    pointerEvents: 'box-none',
  },
  card: {
    width: '100%',
    maxWidth: maxContentWidth - spacing.lg * 2,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    borderRadius: 22,
    backgroundColor: colors.popup,
    boxShadow: '0 12px 30px rgba(0,0,0,0.6)',
  },
  title: { fontSize: 24, lineHeight: 32, textAlign: 'center', color: colors.textOnLight },
  text: { fontSize: 14, textAlign: 'center', color: colors.textOnLightMuted },
});

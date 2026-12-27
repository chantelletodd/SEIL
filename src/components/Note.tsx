import { StyleSheet, View } from 'react-native';

import { colors, radius, shadows, spacing } from '@/theme';

import { Body, Heading } from './Text';

/** A titled paragraph on a dark panel. */
export function Note({ title, children }: { title: string; children: string }) {
  return (
    <View style={styles.panel}>
      <Heading aria-level={2} style={styles.title}>{title}</Heading>
      <Body style={styles.text}>{children}</Body>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { padding: spacing.lg, gap: spacing.xs, borderRadius: radius.panel, backgroundColor: colors.surface, boxShadow: shadows.panel },
  title: { fontSize: 24, lineHeight: 30 },
  text: { color: colors.textMuted },
});

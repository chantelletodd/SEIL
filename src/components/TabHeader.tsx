import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useRoom } from '@/db/TextSizeProvider';
import { minTapTarget, spacing } from '@/theme';

import { ScreenHeading } from './ScreenHeading';
import { YouButton } from './YouButton';

/** A tab's title between its round buttons, or below them when space is tight. */
export function TabHeader({ title, left }: { title: string; left?: ReactNode }) {
  const { cramped } = useRoom();
  return (
    <View>
      <ScreenHeading style={cramped ? styles.below : styles.between}>{title}</ScreenHeading>
      <View style={[styles.corner, styles.left]}>{left}</View>
      <View style={[styles.corner, styles.right]}>
        <YouButton />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  between: { marginHorizontal: minTapTarget, textAlign: 'center' },
  below: { marginTop: minTapTarget + spacing.sm, textAlign: 'center' },
  corner: { position: 'absolute', top: -4, zIndex: 1 },
  left: { left: 0 },
  right: { right: 0 },
});

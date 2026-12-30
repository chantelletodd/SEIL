import { useId, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { colors, maxContentWidth, spacing } from '@/theme';

/** Plum background with a soft glow at the top, and scrolling content. An overlay stays put above it. */
export function Screen({ children, overlay }: { children: ReactNode; overlay?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View role="main" style={styles.screen}>
      <Glow />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.xl }]}>
        {children}
      </ScrollView>
      {overlay}
    </View>
  );
}

function Glow() {
  // Screens stay mounted behind each other, so each gradient needs its own id.
  const id = `glow${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View style={[StyleSheet.absoluteFill, styles.glow]} aria-hidden>
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient
            id={id}
            cx={0}
            cy={0}
            r={1}
            gradientUnits="objectBoundingBox"
            gradientTransform="matrix(1.3 0 0 0.6 0.5 0)">
            <Stop offset="0" stopColor={colors.glow} stopOpacity={0.17} />
            <Stop offset="0.5" stopColor={colors.glow} stopOpacity={0.07} />
            <Stop offset="1" stopColor={colors.glow} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  glow: { pointerEvents: 'none' },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
});

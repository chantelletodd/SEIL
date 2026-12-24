import { useId, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { colors, radius, shadows } from '@/theme';

const FRAME = 7;

/** The large card: a pearl gradient inside a pale frame with a fine line. */
export function PearlCard({ children }: { children: ReactNode }) {
  const id = `pearl${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View style={styles.frame}>
      <View style={styles.inside}>
        <View style={StyleSheet.absoluteFill} aria-hidden>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={colors.pearlTop} />
                <Stop offset="1" stopColor={colors.pearlBottom} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill={`url(#${id})`} />
          </Svg>
        </View>
        <View style={styles.content}>{children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    flexGrow: 1,
    padding: FRAME,
    borderRadius: radius.card,
    backgroundColor: colors.pearlFrame,
    boxShadow: shadows.card,
  },
  inside: {
    flexGrow: 1,
    borderWidth: 1,
    borderColor: colors.pearlLine,
    borderRadius: radius.card - FRAME,
    overflow: 'hidden',
  },
  content: { flexGrow: 1, justifyContent: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 12 },
});

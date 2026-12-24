import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { CrystalContent } from '@/content/crystals';
import { colors } from '@/theme';

/** A large tick in a stone's colour. Decorative, so always say what happened in nearby text. */
export function Tick({ crystal, size = 84 }: { crystal: CrystalContent; size?: number }) {
  return (
    <View aria-hidden style={[styles.circle, { width: size, height: size, backgroundColor: crystal.color }]}>
      <Svg width={44} height={44} viewBox="0 0 24 24">
        <Path
          d="M5 12.5 L10 17.5 L19 7"
          fill="none"
          stroke={crystal.pale ? colors.textOnLight : colors.onDark}
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { borderRadius: 42, alignItems: 'center', justifyContent: 'center' },
});

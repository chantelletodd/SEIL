import { useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { colors, minTapTarget, shadows } from '@/theme';

/** Sits at the top right of each tab screen, beside its heading. */
export function YouButton() {
  const router = useRouter();
  return (
    <Pressable role="button" aria-label="You" onPress={() => router.navigate('/you')} style={styles.button}>
      <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={colors.text} strokeWidth={1.8} strokeLinecap="round" aria-hidden>
        <Circle cx={12} cy={8.5} r={3.5} />
        <Path d="M5.5 19 a6.5 6.5 0 0 1 13 0" />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 0,
    top: -4,
    zIndex: 1,
    width: minTapTarget,
    height: minTapTarget,
    borderRadius: minTapTarget / 2,
    borderWidth: 1,
    borderColor: colors.outline,
    backgroundColor: colors.surface,
    boxShadow: shadows.panel,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

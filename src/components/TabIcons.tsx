import Svg, { Circle, Path, Polygon } from 'react-native-svg';

import { colors } from '@/theme';

type IconProps = { color: string };

export function OneThingIcon({ color }: IconProps) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}>
      <Circle cx={12} cy={12} r={9} />
      <Circle cx={12} cy={12} r={3} fill={color} />
    </Svg>
  );
}

export function ProgressIcon({ color }: IconProps) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round">
      <Path d="M5 20 V13 M12 20 V5 M19 20 V10" />
    </Svg>
  );
}

export function AltarIcon() {
  return (
    <Svg width={34} height={42} viewBox="0 0 60 80">
      <Polygon points="30,2 54,22 50,66 30,78 10,66 6,22" fill={colors.altarCrystal} />
      <Polygon points="30,2 54,22 30,30 6,22" fill="#FFFFFF" opacity={0.4} />
      <Polygon points="30,30 54,22 50,66 30,78" fill="#000000" opacity={0.26} />
    </Svg>
  );
}

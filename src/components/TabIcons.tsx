import Svg, { Circle, Path } from 'react-native-svg';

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

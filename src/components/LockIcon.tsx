import Svg, { Path, Rect } from 'react-native-svg';

export function LockIcon({ color, size, line = 2 }: { color: string; size: number; line?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={line} aria-hidden>
      <Rect x={5} y={11} width={14} height={10} rx={2} />
      <Path d="M8 11 V8 a4 4 0 0 1 8 0 v3" />
    </Svg>
  );
}

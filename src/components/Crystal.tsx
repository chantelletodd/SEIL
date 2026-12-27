import { useId } from 'react';
import Svg, { Circle, Defs, Ellipse, Path, Polygon, RadialGradient, Stop } from 'react-native-svg';

import type { Light } from '@/db/progress';
import { colors } from '@/theme';

type CrystalProps = {
  color: string;
  fleck?: string;
  /** Height of the stone itself. The glow and sparkles reach a little further. */
  size: number;
  /** How strong the glow is, from 0 (none) to 1. */
  glow?: number;
  /** How far it has grown: a glow, then sparkles. Never show this as a number. */
  light?: Light;
  /** Colour of a small smiling face. Takes the place of the flecks. */
  face?: string;
};

const SPARKLES = [
  'M-1 6 l2.24 5.76 5.76 2.24 -5.76 2.24 -2.24 5.76 -2.24 -5.76 -5.76 -2.24 5.76 -2.24z',
  'M61 25 l1.4 3.6 3.6 1.4 -3.6 1.4 -1.4 3.6 -1.4 -3.6 -3.6 -1.4 3.6 -1.4z',
  'M60 -3 l1.68 4.32 4.32 1.68 -4.32 1.68 -1.68 4.32 -1.68 -4.32 -4.32 -1.68 4.32 -1.68z M-4 47 l1.4 3.6 3.6 1.4 -3.6 1.4 -1.4 3.6 -1.4 -3.6 -3.6 -1.4 3.6 -1.4z',
];

const GROWN_GLOW = 0.6;

/** A decorative stone. Screen readers skip it, so always put its name in nearby text or a label. */
export function Crystal({ color, fleck, size, glow: givenGlow = 0, light = 0, face }: CrystalProps) {
  const id = `crystal${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const scale = size / 80;
  const glow = Math.max(givenGlow, light > 0 ? GROWN_GLOW : 0);
  // Two sparkles arrive together first, then the last group.
  const sparkles = light > 1 ? light : 0;

  return (
    <Svg width={84 * scale} height={104 * scale} viewBox="-12 -12 84 104" aria-hidden>
      {glow > 0 && (
        <>
          <Defs>
            <RadialGradient id={id}>
              <Stop offset="0" stopColor={color} stopOpacity={0.85} />
              <Stop offset="0.6" stopColor={color} stopOpacity={0.4} />
              <Stop offset="1" stopColor={color} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Ellipse cx={30} cy={40} rx={42} ry={52} fill={`url(#${id})`} opacity={glow} />
        </>
      )}
      {SPARKLES.slice(0, sparkles).map((d) => (
        <Path key={d} d={d} fill={colors.text} />
      ))}
      <Polygon points="30,2 54,22 50,66 30,78 10,66 6,22" fill={color} />
      <Polygon points="30,2 54,22 30,30 6,22" fill="#FFFFFF" opacity={0.34} />
      <Polygon points="6,22 30,30 30,78 10,66" fill="#000000" opacity={0.12} />
      <Polygon points="30,30 54,22 50,66 30,78" fill="#000000" opacity={0.3} />
      {face && (
        <>
          <Circle cx={23} cy={42} r={2.2} fill={face} />
          <Circle cx={37} cy={42} r={2.2} fill={face} />
          <Path d="M23 50 Q30 56 37 50" fill="none" stroke={face} strokeWidth={2} strokeLinecap="round" />
        </>
      )}
      {fleck && !face && (
        <>
          <Circle cx={20} cy={44} r={3} fill={fleck} />
          <Circle cx={38} cy={58} r={2.5} fill={fleck} />
          <Circle cx={33} cy={17} r={2} fill={fleck} />
        </>
      )}
    </Svg>
  );
}

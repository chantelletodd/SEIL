import type { ReactNode } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Ellipse } from 'react-native-svg';

import { Crystal } from '@/components/Crystal';
import { Body } from '@/components/Text';
import { Tip } from '@/components/Tip';
import { crystals, type CrystalContent, type CrystalId } from '@/content/crystals';
import { useProgress } from '@/db/ProgressProvider';
import { useWelcome } from '@/db/WelcomeProvider';
import { colors, fonts, maxContentWidth, radius, shadows, spacing } from '@/theme';

// Positions come from the mockup, which draws the altar 358 wide.
const MOCKUP_WIDTH = 358;

type Layout = {
  height: number;
  ring: { y: number; outer: number; inner: number };
  spots: readonly (readonly [x: number, y: number])[];
  tip: { text: string; label: string; x: number; y: number; width: number };
};

const everyCrystal: Layout = {
  height: 470,
  ring: { y: 235, outer: 166, inner: 92 },
  spots: [[124, 150], [124, 4], [245, 84], [245, 264], [124, 344], [3, 264], [3, 84]],
  tip: { text: 'Tap any crystal ↓', label: 'Tap any crystal', x: 100, y: 116, width: 158 },
};

const inFocus: Record<number, Layout> = {
  1: { height: 294, ring: { y: 169, outer: 112, inner: 70 }, spots: [[119, 104]], tip: { text: 'Your crystal ↓', label: 'This is your crystal', x: 109, y: 50, width: 140 } },
  2: { height: 330, ring: { y: 179, outer: 138, inner: 86 }, spots: [[52, 114], [186, 114]], tip: { text: 'Yours ↓', label: 'These are your crystals', x: 126, y: 54, width: 106 } },
  3: { height: 354, ring: { y: 172, outer: 132, inner: 60 }, spots: [[119, 24], [52, 166], [186, 166]], tip: { text: '← Yours', label: 'These are your crystals', x: 236, y: 46, width: 122 } },
};

const byId = new Map(crystals.map((crystal) => [crystal.id, crystal]));

/** The chosen crystals together in a ring and the rest on a shelf, or all seven when none are chosen. */
export function Altar({ focus }: { focus: readonly CrystalId[] }) {
  const window = useWindowDimensions();
  const { lightOf } = useProgress();
  const width = Math.min(window.width, maxContentWidth) - spacing.lg * 2;
  const chosen = focus.flatMap((id) => byId.get(id) ?? []);
  const others = crystals.filter((crystal) => !focus.includes(crystal.id));

  if (chosen.length === 0) {
    return <Ring layout={everyCrystal} width={width} shown={crystals} size={59} spot={[110, 112]} glow={0} />;
  }
  return (
    <View>
      <Ring layout={inFocus[chosen.length]} width={width} shown={chosen} size={78} spot={[120, 130]} glow={0.85} />
      <View style={styles.shelf}>
        <Body style={styles.shelfTitle}>Also here when you want them</Body>
        <View style={styles.shelfRow}>
          {others.map((crystal) => (
            <OpenCrystal
              key={crystal.id}
              crystal={crystal}
              style={[styles.shelfItem, { width: chosen.length === 3 ? '25%' : '33%' }]}>
              <Crystal color={crystal.color} fleck={crystal.fleck} size={30} light={lightOf(crystal.id)} />
              <Body style={styles.stone}>{crystal.stone}</Body>
            </OpenCrystal>
          ))}
        </View>
      </View>
    </View>
  );
}

type RingProps = {
  layout: Layout;
  width: number;
  shown: readonly CrystalContent[];
  size: number;
  spot: readonly [width: number, height: number];
  glow: number;
};

function Ring({ layout, width, shown, size, spot, glow }: RingProps) {
  // Narrow screens move the crystals closer together. Wide ones keep the mockup's size, centred.
  const squeeze = Math.min(1, width / MOCKUP_WIDTH);
  const stageWidth = MOCKUP_WIDTH * squeeze;
  const { ring, height, spots, tip } = layout;
  const { tipShown, closeTip } = useWelcome();
  const { lightOf } = useProgress();
  const circle = { cx: stageWidth / 2, cy: ring.y, fill: 'none', stroke: colors.ring, strokeWidth: 1 };
  return (
    <View style={{ width: stageWidth, height, alignSelf: 'center' }}>
      <Svg width={stageWidth} height={height} style={StyleSheet.absoluteFill} aria-hidden>
        <Ellipse {...circle} rx={ring.outer * squeeze} ry={ring.outer} />
        <Ellipse {...circle} rx={ring.inner * squeeze} ry={ring.inner} strokeDasharray="2 6" />
      </Svg>
      {shown.map((crystal, index) => {
        const [x, y] = spots[index];
        return (
          <OpenCrystal
            key={crystal.id}
            crystal={crystal}
            inFocus={glow > 0}
            style={[styles.spot, { left: x * squeeze, top: y, width: spot[0] * squeeze, minHeight: spot[1] }]}>
            <Crystal color={crystal.color} fleck={crystal.fleck} size={size} glow={glow} light={lightOf(crystal.id)} />
            <Body style={styles.stone}>{crystal.stone}</Body>
            <Body style={styles.area}>{crystal.area}</Body>
          </OpenCrystal>
        );
      })}
      {tipShown && (
        <Tip
          text={tip.text}
          label={tip.label}
          onClose={closeTip}
          style={{ left: Math.min(tip.x * squeeze, stageWidth - tip.width), top: tip.y, width: tip.width }}
        />
      )}
    </View>
  );
}

type OpenCrystalProps = {
  crystal: CrystalContent;
  inFocus?: boolean;
  style: StyleProp<ViewStyle>;
  children: ReactNode;
};

function OpenCrystal({ crystal, inFocus = false, style, children }: OpenCrystalProps) {
  const router = useRouter();
  const { closeTip } = useWelcome();
  return (
    <Pressable
      role="button"
      aria-label={`${crystal.stone}, ${crystal.area}${inFocus ? ', in focus' : ''}`}
      style={style}
      onPress={() => {
        closeTip();
        router.push({ pathname: '/crystal/[id]', params: { id: crystal.id } });
      }}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  spot: { position: 'absolute', alignItems: 'center', justifyContent: 'center', gap: 3 },
  stone: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 15, textAlign: 'center' },
  area: { fontSize: 11, lineHeight: 14, color: colors.textMuted, textAlign: 'center' },
  shelf: {
    marginHorizontal: -4,
    paddingTop: 7,
    paddingBottom: 6,
    borderRadius: radius.panel,
    backgroundColor: colors.surface,
    boxShadow: shadows.panel,
  },
  shelfTitle: { fontSize: 11, lineHeight: 17, color: colors.textMuted, textAlign: 'center' },
  shelfRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  shelfItem: { minWidth: 72, minHeight: 58, alignItems: 'center', gap: 2 },
});

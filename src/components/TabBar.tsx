import type { TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps, ComponentType } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Crystal } from '@/components/Crystal';
import { scaleText, useTextSize } from '@/db/TextSizeProvider';
import { stayOnTab } from '@/state/arriving';
import { colors, maxContentWidth, radius, shadows, spacing, type } from '@/theme';

const ALTAR_SIZE = 72;
const ALTAR_RISE = 24; // how far the Altar button sits above the bar

type TabProps = Omit<TabTriggerSlotProps, 'ref'> & Pick<ComponentProps<typeof Pressable>, 'ref'>;

const thenStay = (onPress: TabProps['onPress']): TabProps['onPress'] => (event) => {
  stayOnTab();
  onPress?.(event);
};

/** The bar itself. Its children are the tabs, in order. */
export function TabBar({ children, style, ...props }: ViewProps) {
  const insets = useSafeAreaInsets();
  return (
    <View {...props} role="navigation" style={styles.wrap}>
      <View style={styles.surface} />
      <View role="tablist" aria-label="Main" style={[styles.row, { paddingBottom: Math.max(spacing.md, insets.bottom) }]}>
        {children}
      </View>
    </View>
  );
}

export function SideTab({
  label,
  icon: Icon,
  isFocused = false,
  ...props
}: TabProps & { label: string; icon: ComponentType<{ color: string }> }) {
  const { scale } = useTextSize();
  const color = isFocused ? colors.text : colors.tabInactive;
  return (
    <View style={styles.side}>
      <Pressable {...props} onPress={thenStay(props.onPress)} role="tab" aria-label={label} aria-selected={isFocused} style={styles.sideButton}>
        <Icon color={color} />
        <Text style={[scaleText(type.tab, scale), { color }]}>{label}</Text>
      </Pressable>
    </View>
  );
}

export function AltarTab({ isFocused = false, ...props }: TabProps) {
  return (
    <Pressable
      {...props}
      onPress={thenStay(props.onPress)}
      role="tab"
      aria-label="Altar"
      aria-selected={isFocused}
      style={[
        styles.altar,
        {
          backgroundColor: isFocused ? colors.popup : colors.altarInactive,
          boxShadow: `0 0 0 2px ${isFocused ? colors.cream : colors.outline}`,
        },
      ]}>
      <Crystal color={colors.altarCrystal} size={42} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: ALTAR_RISE, backgroundColor: colors.background },
  surface: {
    position: 'absolute',
    top: ALTAR_RISE,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.bar,
    borderTopRightRadius: radius.bar,
    boxShadow: shadows.bar,
  },
  row: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: maxContentWidth,
    alignSelf: 'center',
    paddingTop: spacing.sm,
  },
  side: { flex: 1, alignItems: 'center' },
  sideButton: { minWidth: 58, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 3 },
  altar: {
    width: ALTAR_SIZE,
    height: ALTAR_SIZE,
    marginTop: -(ALTAR_RISE + spacing.sm),
    // Keeps the raised button from making the bar taller.
    marginBottom: -ALTAR_SIZE,
    borderRadius: ALTAR_SIZE / 2,
    borderWidth: 5,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

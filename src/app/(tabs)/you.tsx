import { useRouter, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { ScreenHeading } from '@/components/ScreenHeading';
import { Body } from '@/components/Text';
import { appName } from '@/content/app';
import { usePlace } from '@/state/installed';
import { colors, fonts, radius, shadows, spacing } from '@/theme';

const rows: readonly { label: string; href: Href }[] = [
  { label: 'Your journal', href: '/journal' },
  { label: 'Locked entries', href: '/locked' },
  { label: 'Save a copy of my data', href: '/copy' },
  { label: `How ${appName} works`, href: '/guide' },
  { label: 'Text size', href: '/text-size' },
  { label: 'Add to your home screen', href: '/install' },
  { label: 'Privacy', href: '/privacy' },
  { label: 'Delete all my data', href: '/delete' },
];

export default function YouScreen() {
  const router = useRouter();
  const installed = usePlace() === 'home-screen';
  const shown = rows.filter(({ href }) => !(installed && href === '/install'));
  return (
    <Screen>
      <ScreenHeading style={styles.title}>You</ScreenHeading>
      <View style={styles.list}>
        {shown.map(({ label, href }) => (
          <Pressable key={label} role="link" aria-label={label} onPress={() => router.push(href)} style={styles.row}>
            <Body style={styles.label}>{label}</Body>
            <Body style={styles.arrow}>›</Body>
          </Pressable>
        ))}
      </View>
      <Body style={styles.note}>Everything you save stays on this device.</Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { textAlign: 'center', marginBottom: spacing.lg },
  list: { gap: spacing.md },
  row: {
    minHeight: 57,
    paddingHorizontal: 18,
    paddingVertical: spacing.sm,
    borderRadius: radius.panel,
    backgroundColor: colors.surface,
    boxShadow: shadows.panel,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  label: { flexShrink: 1, fontFamily: fonts.bodySemiBold },
  arrow: { fontSize: 20, color: colors.textMuted },
  note: { marginTop: spacing.lg, textAlign: 'center', color: colors.textMuted },
});

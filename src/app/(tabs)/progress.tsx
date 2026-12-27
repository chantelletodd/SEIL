import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Crystal } from '@/components/Crystal';
import { Screen } from '@/components/Screen';
import { Body, Heading } from '@/components/Text';
import { YouButton } from '@/components/YouButton';
import { crystals } from '@/content/crystals';
import { useProgress } from '@/db/ProgressProvider';
import { colors, fonts, radius, shadows, spacing } from '@/theme';

export default function ProgressScreen() {
  const router = useRouter();
  const { lightOf } = useProgress();
  return (
    <Screen>
      <View>
        <Heading style={styles.center}>Progress</Heading>
        <YouButton />
      </View>
      <Body style={styles.intro}>Every small thing helps a crystal grow. Tap one to look back.</Body>
      <View style={[styles.panel, styles.list]}>
        {crystals.map((crystal) => {
          const light = lightOf(crystal.id);
          return (
            <Pressable
              key={crystal.id}
              role="link"
              aria-label={crystal.area}
              onPress={() => router.push({ pathname: '/area/[id]', params: { id: crystal.id } })}
              style={styles.row}>
              <Crystal color={crystal.color} size={44} light={light} />
              <Body style={styles.name}>{crystal.area}</Body>
              <Body style={styles.arrow}>›</Body>
            </Pressable>
          );
        })}
      </View>
      <View style={[styles.panel, styles.note]}>
        <Body>All seven are here whenever you want them.</Body>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  intro: { marginVertical: spacing.md, textAlign: 'center', color: colors.textMuted },
  panel: { paddingHorizontal: spacing.lg, borderRadius: radius.panel, backgroundColor: colors.surface, boxShadow: shadows.panel },
  list: { paddingVertical: spacing.xs },
  row: { minHeight: 66, paddingVertical: spacing.xs, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  name: { flex: 1, fontFamily: fonts.bodySemiBold },
  arrow: { fontSize: 20, color: colors.textMuted },
  note: { marginTop: spacing.md, paddingVertical: spacing.md },
});

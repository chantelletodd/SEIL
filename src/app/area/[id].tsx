import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useEffectEvent, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { ScreenHeading } from '@/components/ScreenHeading';
import { Body, Heading } from '@/components/Text';
import { crystalIds, crystals, type CrystalContent } from '@/content/crystals';
import { feltWords } from '@/content/feelings';
import type { Activity } from '@/db/progress';
import { useProgress } from '@/db/ProgressProvider';
import { roughly } from '@/state/dates';
import { dayNumber } from '@/state/day';
import { colors, fonts, shadows, spacing } from '@/theme';

const PAGE = 20;
const kinds = { habit: 'Habit', goal: 'Goal completed', journal: 'Journal', locked: 'Journal' };

// Builds a page for each area, so a link or refresh works.
export function generateStaticParams() {
  return crystalIds.map((id) => ({ id }));
}

export default function AreaRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const crystal = crystals.find((each) => each.id === id);
  return crystal ? <AreaScreen crystal={crystal} /> : <Redirect href="/progress" />;
}

function AreaScreen({ crystal }: { crystal: CrystalContent }) {
  const router = useRouter();
  const { lasting, ready, activity } = useProgress();
  const [limit, setLimit] = useState(PAGE);
  const [found, setFound] = useState<{ items: Activity[]; more: boolean } | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useEffectEvent(async (count: number) => {
    try {
      setFound(await activity(crystal.id, count));
      setFailed(false);
    } catch (error) {
      console.error('Could not load progress', error);
      setFailed(true);
    }
  });
  useEffect(() => {
    if (ready) void load(limit);
  }, [ready, limit]);

  const today = dayNumber(new Date());
  const isToday = (item: Activity) => dayNumber(new Date(item.at)) === today;
  const now = found?.items.filter(isToday) ?? [];
  const earlier = found?.items.filter((item) => !isToday(item)) ?? [];

  return (
    <Screen>
      <View style={styles.page}>
        <Button look="quiet" label="All areas" onPress={() => router.dismissTo('/progress')} style={styles.back} />
        <View>
          <View style={[styles.stripe, { backgroundColor: crystal.color }]} />
          <ScreenHeading title={`${crystal.area} progress`}>{crystal.area}</ScreenHeading>
          <Body style={styles.muted}>{crystal.stone}</Body>
        </View>
        {failed && <Body role="alert">This didn’t open. Go back and try again.</Body>}
        {!lasting && <Body>This page can’t save, so there is nothing to look back on here.</Body>}
        {found && (
          <>
            <Heading aria-level={2} style={styles.when}>Today</Heading>
            {now.map((item, index) => <Row key={index} item={item} />)}
            {now.length === 0 && (
              <View style={styles.quiet}>
                <Body>Nothing yet today, and that’s okay.</Body>
              </View>
            )}
            {earlier.length > 0 && <Heading aria-level={2} style={styles.when}>Recently</Heading>}
            {earlier.map((item, index) => <Row key={index} item={item} when={roughly(item.at)} />)}
            {found.more && <Button look="dashed" label="Show earlier" onPress={() => setLimit(limit + PAGE)} />}
          </>
        )}
      </View>
    </Screen>
  );
}

/** One thing done. Today's sit on cream, earlier ones on plum. */
function Row({ item, when }: { item: Activity; when?: string }) {
  const text = { color: when ? colors.text : colors.textOnLight };
  const small = [styles.small, { color: when ? colors.textMuted : colors.textOnLightMuted }];
  const felt = feltWords(item.feltDuring, item.feltAfter);
  return (
    <View style={[styles.row, when ? styles.earlier : styles.today]}>
      <Body style={small}>{when ? `${when} · ` : ''}{kinds[item.kind]}</Body>
      {item.kind === 'locked' && <Body style={[styles.title, text]}>Locked entry</Body>}
      {item.title && <Body style={[styles.title, text]}>{item.title}</Body>}
      {item.words && <Body style={text}>{item.words}</Body>}
      {felt && <Body style={small}>You felt {felt}.</Body>}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: spacing.md },
  back: { alignSelf: 'flex-start' },
  stripe: { width: 44, height: 6, borderRadius: 3, marginBottom: spacing.sm },
  muted: { color: colors.textMuted },
  when: { fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 19, color: colors.textMuted },
  row: { paddingVertical: spacing.md, paddingHorizontal: spacing.lg, borderRadius: 16 },
  today: { backgroundColor: colors.popup },
  earlier: { backgroundColor: colors.surface, boxShadow: shadows.panel },
  quiet: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.outline,
  },
  small: { fontSize: 13, lineHeight: 19 },
  title: { fontFamily: fonts.bodyBold },
});

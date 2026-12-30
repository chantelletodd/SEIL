import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { ChoosePasscode } from '@/components/ChoosePasscode';
import { Crystal } from '@/components/Crystal';
import { GoalOffer } from '@/components/GoalOffer';
import { HabitList } from '@/components/HabitList';
import { JournalCard } from '@/components/JournalCard';
import { PearlCard } from '@/components/PearlCard';
import { Screen } from '@/components/Screen';
import { ScreenHeading } from '@/components/ScreenHeading';
import { Body } from '@/components/Text';
import { crystalIds, crystals, type CrystalContent } from '@/content/crystals';
import { useProgress } from '@/db/ProgressProvider';
import { useDraft } from '@/state/DraftsProvider';
import { useOneThing } from '@/state/OneThingProvider';
import { colors, spacing } from '@/theme';

// Builds a page for each stone, so a link or refresh works.
export function generateStaticParams() {
  return crystalIds.map((id) => ({ id }));
}

export default function CrystalRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const crystal = crystals.find((each) => each.id === id);
  return crystal ? <CrystalScreen crystal={crystal} /> : <Redirect href="/" />;
}

function CrystalScreen({ crystal }: { crystal: CrystalContent }) {
  const router = useRouter();
  const [draft, setDraft] = useDraft(crystal.id);
  const [choosing, setChoosing] = useState(false);
  const { clearAdded } = useOneThing();
  const { lightOf } = useProgress();
  // The "Added" note is only for the first look.
  useEffect(() => clearAdded, [clearAdded]);
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (choosing) {
    return (
      <Screen>
        <ChoosePasscode
          onCancel={() => setChoosing(false)}
          onDone={() => {
            setDraft({ ...draft, locked: true });
            setChoosing(false);
          }}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Button look="quiet" label="Back to altar" onPress={leave} />
        <Body style={styles.name}>{crystal.stone} · {crystal.area}</Body>
      </View>
      <View style={styles.crystal}>
        <Crystal color={crystal.color} size={145} glow={0.85} light={lightOf(crystal.id)} face={crystal.pale ? colors.background : colors.text} />
        <ScreenHeading title={`${crystal.stone}, ${crystal.area}`} style={styles.hello}>How are you, really?</ScreenHeading>
      </View>
      <JournalCard crystal={crystal} onNeedPasscode={() => setChoosing(true)} />
      <View style={styles.gap} />
      <PearlCard>
        <HabitList crystal={crystal} />
      </PearlCard>
      <View style={styles.gap} />
      <PearlCard>
        <GoalOffer crystal={crystal} />
      </PearlCard>
      <View style={styles.gap} />
      <Button label="Done for now" onPress={leave} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  name: { fontSize: 13, color: colors.textMuted },
  crystal: { alignItems: 'center', marginBottom: spacing.lg },
  hello: { fontSize: 26, lineHeight: 30, textAlign: 'center' },
  gap: { height: spacing.md },
});

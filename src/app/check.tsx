// Temporary, for week 2: shows the crystals and checks that saving works. Remove in week 3.
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Crystal } from '@/components/Crystal';
import { Screen } from '@/components/Screen';
import { Body, Heading } from '@/components/Text';
import { crystals, type CrystalId } from '@/content/crystals';
import { useDatabase } from '@/db/DatabaseProvider';
import { loadFocus, saveFocus } from '@/db/focus';
import type { Db } from '@/db/schema';
import { loadSettings, saveSettings } from '@/db/settings';
import { colors, fonts, radius, spacing } from '@/theme';

type Saved = { at: string | null; focus: CrystalId[] };

const testFocus: CrystalId[] = ['bloodstone', 'amethyst', 'rose-quartz'];

async function read(db: Db): Promise<Saved> {
  return { at: (await loadSettings(db)).focusChosenOn, focus: await loadFocus(db) };
}

export default function CheckScreen() {
  const database = useDatabase();
  const db = database.status === 'ready' ? database.db : null;
  const [saved, setSaved] = useState<Saved | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const run = async (work: (db: Db) => Promise<void>) => {
    if (!db) return;
    try {
      await work(db);
      setSaved(await read(db));
      setProblem(null);
    } catch (error) {
      setProblem(String(error));
    }
  };

  useEffect(() => {
    if (db) read(db).then(setSaved, (error: unknown) => setProblem(String(error)));
  }, [db]);

  const store = (at: string | null, focus: CrystalId[]) =>
    run(async (open) => {
      await saveSettings(open, { focusChosenOn: at });
      await saveFocus(open, focus);
    });

  let message = 'Opening saved data…';
  if (problem) message = `Problem: ${problem}`;
  else if (database.status === 'unavailable') message = 'This page can’t save. Use the https link.';
  else if (saved) {
    message = saved.at
      ? `Saved ${new Date(saved.at).toLocaleString()} with ${saved.focus.length} crystals`
      : 'Nothing saved yet';
  }

  return (
    <Screen>
      <Heading style={styles.center}>Week 2 check</Heading>
      <View style={styles.stones}>
        {crystals.map((crystal, index) => (
          <View key={crystal.id} style={styles.stone}>
            <Crystal
              color={crystal.color}
              fleck={crystal.fleck}
              size={64}
              glow
              sparkles={(index % 4) as 0 | 1 | 2 | 3}
            />
            <Body style={styles.name}>{crystal.stone}</Body>
          </View>
        ))}
      </View>
      <Body role="status" style={styles.center}>
        {message}
      </Body>
      <Button label="Save a test" disabled={!db} onPress={() => store(new Date().toISOString(), testFocus)} />
      <Button label="Clear the test" disabled={!db} onPress={() => store(null, [])} />
    </Screen>
  );
}

function Button({ label, ...props }: { label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable role="button" {...props} style={[styles.button, props.disabled && { opacity: 0.5 }]}>
      <Body style={styles.buttonText}>{label}</Body>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  stones: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginVertical: spacing.lg,
  },
  stone: { width: 104, alignItems: 'center' },
  name: { fontFamily: fonts.bodyBold, fontSize: 12, lineHeight: 16 },
  button: {
    minHeight: 52,
    marginTop: spacing.md,
    borderRadius: radius.button,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontFamily: fonts.bodyBold, color: colors.textOnLight },
});

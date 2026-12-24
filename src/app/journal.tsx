import { useEffect, useEffectEvent, useState } from 'react';

import { EntryList } from '@/components/EntryList';
import { SubScreen } from '@/components/SubScreen';
import { Body } from '@/components/Text';
import type { Entry } from '@/db/journal';
import { useJournal } from '@/db/JournalProvider';
import { colors } from '@/theme';

export default function JournalScreen() {
  const { passcodeSet, loadOpen } = useJournal();
  const ready = passcodeSet !== null;
  const [entries, setEntries] = useState<readonly Entry[] | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useEffectEvent(async () => {
    try {
      setEntries(await loadOpen());
    } catch (error) {
      console.error('Could not load the journal', error);
      setFailed(true);
    }
  });
  useEffect(() => {
    if (ready) void load();
  }, [ready]);

  return (
    <SubScreen title="Your journal">
      {failed && <Body role="alert">Your entries didn’t open. Go back and try again.</Body>}
      {entries?.length === 0 && (
        <Body style={{ color: colors.textMuted }}>Nothing here yet. Open any crystal when you’d like to write.</Body>
      )}
      {entries && <EntryList entries={entries} />}
    </SubScreen>
  );
}

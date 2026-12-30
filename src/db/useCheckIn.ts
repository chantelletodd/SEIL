import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { takeCheckIn } from './checkIn';
import { useDatabase } from './DatabaseProvider';
import { useHabits } from './HabitsProvider';

/** The two-week check-in, for the altar. It goes when answered, or when the altar is left. */
export function useCheckIn() {
  const database = useDatabase();
  const db = database.status === 'ready' ? database.db : null;
  // Looks again on a new day, in case the app is left open on the altar.
  const { day } = useHabits();
  const [asking, setAsking] = useState(false);

  useFocusEffect(
    useCallback(() => {
      // Using the day here matters: the build drops anything only listed below, and never looks again.
      if (!db || !day) return;
      let active = true;
      takeCheckIn(db, new Date()).then(
        (ask) => {
          if (active && ask) setAsking(true);
        },
        (error: unknown) => console.error('Could not look for a check-in', error),
      );
      return () => {
        active = false;
      };
    }, [db, day]),
  );
  useFocusEffect(useCallback(() => () => setAsking(false), []));

  return { asking, answer: () => setAsking(false) };
}

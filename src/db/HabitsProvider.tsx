import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { habitKey, type Habit } from '@/content/habits';
import { dayNumber, startOfNextDay } from '@/state/day';

import { loadHabitsDone, saveHabitDone, undoHabitDone } from './completions';
import { useDatabase } from './DatabaseProvider';

type Habits = {
  /** Changes at 4am. */
  day: number;
  /** Whether a habit is done today, or null while that loads. */
  isDone: ((habit: Habit) => boolean) | null;
  /** False when this page can't save, so ticks only last until it closes. */
  lasting: boolean;
  /** Rejects if saving fails, and changes nothing. */
  setDone: (habit: Habit, done: boolean) => Promise<void>;
};

const HabitsContext = createContext<Habits | null>(null);

export function HabitsProvider({ children }: { children: ReactNode }) {
  const database = useDatabase();
  const db = database.status === 'ready' ? database.db : null;
  const lasting = database.status !== 'unavailable';
  const day = useDay();
  const [today, setToday] = useState<{ day: number; keys: ReadonlySet<string> } | null>(null);

  useEffect(() => {
    if (!db) return;
    let active = true;
    loadHabitsDone(db, new Date())
      .catch((error: unknown) => {
        console.error('Could not load today’s habits', error);
        return [];
      })
      .then((habits) => {
        if (active) setToday({ day, keys: new Set(habits.map(habitKey)) });
      });
    return () => {
      active = false;
    };
  }, [db, day]);

  const keys = today?.day === day ? today.keys : lasting ? null : new Set<string>();

  const setDone = async (habit: Habit, done: boolean) => {
    const now = new Date();
    if (db) await (done ? saveHabitDone : undoHabitDone)(db, habit, now);
    const savedOn = dayNumber(now);
    setToday((before) => {
      const next = new Set(before?.day === savedOn ? before.keys : []);
      if (done) next.add(habitKey(habit));
      else next.delete(habitKey(habit));
      return { day: savedOn, keys: next };
    });
  };

  const isDone = keys && ((habit: Habit) => keys.has(habitKey(habit)));

  return <HabitsContext value={{ day, isDone, lasting, setDone }}>{children}</HabitsContext>;
}

/** Today's number. Moves on at 4am, or on coming back to an app left open overnight. */
function useDay() {
  const [day, setDay] = useState(() => dayNumber(new Date()));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const check = () => {
      const now = new Date();
      setDay(dayNumber(now));
      clearTimeout(timer);
      timer = setTimeout(check, startOfNextDay(now).getTime() - now.getTime() + 50);
    };
    check();
    // Timers stop while a phone sleeps.
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => {
      clearTimeout(timer);
      listener.remove();
    };
  }, []);

  return day;
}

export function useHabits(): Habits {
  const value = useContext(HabitsContext);
  if (!value) throw new Error('useHabits needs a HabitsProvider above it');
  return value;
}

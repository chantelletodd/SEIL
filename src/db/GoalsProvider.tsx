import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import type { FeelingTime } from '@/content/feelings';

import { useDatabase } from './DatabaseProvider';
import {
  finishGoal,
  holdGoal,
  letGoalGo,
  loadFinishedToday,
  loadGoals,
  saveFeeling,
  undoFinish,
  undoLetGo,
  type FinishedGoal,
  type Goal,
} from './goals';
import { useHabits } from './HabitsProvider';
import { databaseForSaving } from './open';

type GoalWords = Pick<Goal, 'pillar' | 'text'>;

/** Every change rejects if saving fails, and changes nothing. */
type Goals = {
  /** The goals being held, oldest first, or null while they load. */
  goals: readonly Goal[] | null;
  /** False when this page can't save, so goals only last until it closes. */
  lasting: boolean;
  finishedToday: (goal: GoalWords) => boolean;
  /** Replaces the crystal's current goal, and lets `resting` go to make room. */
  hold: (goal: GoalWords, resting?: Goal) => Promise<void>;
  letGo: (goal: Goal) => Promise<void>;
  undoLetGo: (goal: Goal) => Promise<void>;
  finish: (goal: Goal) => Promise<FinishedGoal>;
  undoFinish: (goal: FinishedGoal) => Promise<void>;
  feel: (goal: FinishedGoal, time: FeelingTime, word: string | null) => Promise<void>;
};

const GoalsContext = createContext<Goals | null>(null);

const without = (goals: readonly Goal[], ...gone: (Goal | GoalWords | undefined)[]) =>
  goals.filter((goal) => !gone.some((each) => each?.pillar === goal.pillar));
const oldestFirst = (goals: readonly Goal[]) =>
  [...goals].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
const sameWords = (a: GoalWords) => (b: GoalWords) => a.pillar === b.pillar && a.text === b.text;

export function GoalsProvider({ children }: { children: ReactNode }) {
  const database = useDatabase();
  const db = database.status === 'ready' ? database.db : null;
  const lasting = database.status !== 'unavailable';
  const { day } = useHabits();
  const [held, setHeld] = useState<readonly Goal[] | null>(null);
  const [finished, setFinished] = useState<readonly GoalWords[]>([]);

  useEffect(() => {
    if (!db) return;
    let active = true;
    loadGoals(db)
      .catch((error: unknown) => {
        console.error('Could not load goals', error);
        return [];
      })
      .then((goals) => {
        if (active) setHeld(goals);
      });
    return () => {
      active = false;
    };
  }, [db]);

  useEffect(() => {
    let active = true;
    (db ? loadFinishedToday(db, new Date()) : Promise.resolve([]))
      .catch((error: unknown) => {
        console.error('Could not load today’s goals', error);
        return [];
      })
      .then((goals) => {
        if (active) setFinished(goals);
      });
    return () => {
      active = false;
    };
  }, [db, day]);

  const change = (update: (goals: readonly Goal[]) => readonly Goal[]) =>
    setHeld((goals) => oldestFirst(update(goals ?? [])));

  const value: Goals = {
    goals: held ?? (lasting ? null : []),
    lasting,
    finishedToday: (goal) => finished.some(sameWords(goal)),
    hold: async ({ pillar, text }, resting) => {
      const goal = { pillar, text, createdAt: new Date().toISOString() };
      const saveTo = await databaseForSaving();
      if (saveTo) await holdGoal(saveTo, goal, resting);
      change((goals) => [...without(goals, goal, resting), goal]);
    },
    letGo: async (goal) => {
      const saveTo = await databaseForSaving();
      if (saveTo) await letGoalGo(saveTo, goal);
      change((goals) => without(goals, goal));
    },
    undoLetGo: async (goal) => {
      const saveTo = await databaseForSaving();
      if (saveTo) await undoLetGo(saveTo, goal);
      change((goals) => [...without(goals, goal), goal]);
    },
    finish: async (goal) => {
      const done = { ...goal, doneAt: new Date().toISOString() };
      const saveTo = await databaseForSaving();
      if (saveTo) await finishGoal(saveTo, done);
      change((goals) => without(goals, goal));
      setFinished((goals) => [...goals, goal]);
      return done;
    },
    undoFinish: async (done) => {
      const saveTo = await databaseForSaving();
      if (saveTo) await undoFinish(saveTo, done);
      const { doneAt: _, ...goal } = done;
      change((goals) => [...without(goals, goal), goal]);
      setFinished((goals) => goals.filter((each) => !sameWords(goal)(each)));
    },
    feel: async (goal, time, word) => {
      const saveTo = await databaseForSaving();
      if (saveTo) await saveFeeling(saveTo, goal, time, word);
    },
  };

  return <GoalsContext value={value}>{children}</GoalsContext>;
}

export function useGoals(): Goals {
  const value = useContext(GoalsContext);
  if (!value) throw new Error('useGoals needs a GoalsProvider above it');
  return value;
}

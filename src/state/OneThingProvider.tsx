import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

import type { CrystalId } from '@/content/crystals';

export type Kind = 'habit' | 'goal';

/** Something the person has just written. It is shown first, with a short note. */
export type Added = { kind: Kind; pillar: CrystalId; text: string };

type OneThing = {
  /** Which side of the One thing switch is showing. */
  kind: Kind;
  setKind: (kind: Kind) => void;
  added: Added | null;
  /** Goes up with each addition. */
  additions: number;
  announce: (added: Added) => void;
  clearAdded: () => void;
};

const OneThingContext = createContext<OneThing | null>(null);

/** Remembers the place on One thing while other screens are open. */
export function OneThingProvider({ children }: { children: ReactNode }) {
  const [kind, setKind] = useState<Kind>('habit');
  const [added, setAdded] = useState<Added | null>(null);
  const [additions, setAdditions] = useState(0);

  const announce = (next: Added) => {
    setKind(next.kind);
    setAdded(next);
    setAdditions((count) => count + 1);
  };
  const clearAdded = useCallback(() => setAdded(null), []);

  return (
    <OneThingContext value={{ kind, setKind, added, additions, announce, clearAdded }}>{children}</OneThingContext>
  );
}

export function useOneThing(): OneThing {
  const value = useContext(OneThingContext);
  if (!value) throw new Error('useOneThing needs a OneThingProvider above it');
  return value;
}

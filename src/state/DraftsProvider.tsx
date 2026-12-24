import { createContext, useContext, useState, type ReactNode } from 'react';

import type { CrystalId } from '@/content/crystals';

export type Draft = { word: string | null; text: string; locked: boolean };

type Drafts = Partial<Record<CrystalId, Draft>>;

const empty: Draft = { word: null, text: '', locked: false };

const DraftsContext = createContext<[Drafts, (id: CrystalId, draft: Draft) => void] | null>(null);

/** Holds words people are still writing. In memory only: they go when the app closes, unless saved as an entry. */
export function DraftsProvider({ children }: { children: ReactNode }) {
  const [drafts, setDrafts] = useState<Drafts>({});
  const setDraft = (id: CrystalId, draft: Draft) => setDrafts((all) => ({ ...all, [id]: draft }));
  return <DraftsContext value={[drafts, setDraft]}>{children}</DraftsContext>;
}

export function useDraft(id: CrystalId): [Draft, (draft: Draft) => void] {
  const value = useContext(DraftsContext);
  if (!value) throw new Error('useDraft needs a DraftsProvider above it');
  const [drafts, setDraft] = value;
  return [drafts[id] ?? empty, (draft) => setDraft(id, draft)];
}

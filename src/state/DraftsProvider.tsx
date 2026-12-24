import { createContext, useContext, useState, type ReactNode } from 'react';

import type { CrystalId } from '@/content/crystals';

export type Draft = { word: string | null; text: string };

type Drafts = Partial<Record<CrystalId, Draft>>;

const empty: Draft = { word: null, text: '' };

const DraftsContext = createContext<[Drafts, (id: CrystalId, draft: Draft) => void] | null>(null);

/** Holds words people are still writing. In memory only: they go when the app closes. */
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

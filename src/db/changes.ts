// Lets the crystals' light follow what has just been saved, without every screen asking again.
const listeners = new Set<() => void>();

export function onSavedChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Call after saving or removing a habit, a finished goal or a journal entry. */
export function announceSavedChange() {
  listeners.forEach((listener) => listener());
}

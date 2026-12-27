/** Optional words after finishing a goal. */
export const feelings = {
  during: { title: 'While doing it', words: ['Determined', 'Calm', 'Nervous', 'Frustrated', 'Tired'] },
  after: { title: 'Afterwards', words: ['Proud', 'Happy', 'Relieved', 'Drained', 'Neutral'] },
} as const;

export type FeelingTime = keyof typeof feelings;

/** For example "nervous while doing it, proud afterwards", or null if nothing was chosen. */
export function feltWords(during: string | null, after: string | null): string | null {
  const parts = [during && `${during.toLowerCase()} while doing it`, after && `${after.toLowerCase()} afterwards`];
  return parts.filter(Boolean).join(', ') || null;
}

/** Optional words after finishing a goal. */
export const feelings = {
  during: { title: 'While doing it', words: ['Determined', 'Calm', 'Nervous', 'Frustrated', 'Tired'] },
  after: { title: 'Afterwards', words: ['Proud', 'Happy', 'Relieved', 'Drained', 'Neutral'] },
} as const;

export type FeelingTime = keyof typeof feelings;

import type { Light } from '@/db/progress';

const words = ['', 'glowing softly', 'sparkling', 'sparkling brightly'] as const;

/** Adds how a crystal looks to its name, for people who can't see it. Never a number. */
export const withLight = (name: string, light: Light) => (light === 0 ? name : `${name}, ${words[light]}`);

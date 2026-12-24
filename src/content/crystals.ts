// The seven stones and what each one offers. Ships with the app and matches docs/plan.md.
// Ids are saved in people's data, so never rename one.

export const crystalIds = [
  'bloodstone',
  'amethyst',
  'rose-quartz',
  'citrine',
  'aventurine',
  'carnelian',
  'clear-quartz',
] as const;

export type CrystalId = (typeof crystalIds)[number];

export type CrystalContent = {
  id: CrystalId;
  stone: string;
  area: string;
  color: string;
  fleck?: string; // small flecks inside the stone
  pale?: true; // needs a dark face to be seen
  prompt: string;
  words: readonly [string, string, string, string];
  habits: readonly [string, string, string];
  goal: string;
};

export const crystals: readonly CrystalContent[] = [
  {
    id: 'bloodstone',
    stone: 'Bloodstone',
    area: 'Physical Health',
    color: '#2F7A5A',
    fleck: '#FF6B7A',
    prompt: 'How does your body feel today?',
    words: ['Rested', 'Tense', 'Achy', 'Tired'],
    habits: ['Drink a glass of water', 'Move for 20 minutes', 'Stretch before bed'],
    goal: 'Walk three mornings this week',
  },
  {
    id: 'amethyst',
    stone: 'Amethyst',
    area: 'Mental Clarity',
    color: '#9B72CF',
    prompt: 'What is taking up space in your mind?',
    words: ['Work', 'People', 'Money', 'A worry'],
    habits: ['Write a short to-do list', 'Take a screen break', 'Read 10 pages'],
    goal: 'Keep one evening free of screens',
  },
  {
    id: 'rose-quartz',
    stone: 'Rose Quartz',
    area: 'Relationships',
    color: '#E59BB0',
    pale: true,
    prompt: 'Who would you like to feel closer to?',
    words: ['Family', 'A friend', 'Partner', 'Myself'],
    habits: ['Send a kind message', 'Listen without planning a reply', 'Thank someone'],
    goal: 'Arrange time with a friend',
  },
  {
    id: 'citrine',
    stone: 'Citrine',
    area: 'Purpose & Work',
    color: '#E5B23C',
    pale: true,
    prompt: 'What work felt meaningful recently?',
    words: ['Helping', 'Making', 'Learning', 'A win'],
    habits: ['Choose one priority', 'Focus for 25 minutes', 'Note one win'],
    goal: 'Finish the first draft of a project',
  },
  {
    id: 'aventurine',
    stone: 'Aventurine',
    area: 'Financial Wellbeing',
    color: '#8FD6A8',
    pale: true,
    prompt: 'What did you spend on that felt worth it?',
    words: ['Food', 'Home', 'Fun', 'A gift'],
    habits: ['Check your balance', 'Log today’s spending', 'Pause before buying'],
    goal: 'Set aside a little this week',
  },
  {
    id: 'carnelian',
    stone: 'Carnelian',
    area: 'Joy & Creativity',
    color: '#D96B3B',
    prompt: 'What made you smile lately?',
    words: ['People', 'Nature', 'Play', 'Music'],
    habits: ['Make something small', 'Step outside', 'Play a favourite song'],
    goal: 'Try one new thing this month',
  },
  {
    id: 'clear-quartz',
    stone: 'Clear Quartz',
    area: 'Spirit',
    color: '#CFE0EA',
    pale: true,
    prompt: 'What are you grateful for today?',
    words: ['People', 'Rest', 'Home', 'Nature'],
    habits: ['Sit in quiet', 'Name three gratitudes', 'Look at the sky'],
    goal: 'Keep a weekly reflection ritual',
  },
];

export function isCrystalId(value: string): value is CrystalId {
  return (crystalIds as readonly string[]).includes(value);
}

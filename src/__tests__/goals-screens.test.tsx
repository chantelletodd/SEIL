import { fireEvent, screen } from '@testing-library/react-native';

import type { CrystalId } from '@/content/crystals';
import { holdGoal, loadGoals } from '@/db/goals';
import { loadOwnHabits } from '@/db/ownHabits';
import { saveFocus } from '@/db/focus';
import { openApp, skipWelcome } from '@/testing/app';
import { passTime, setTime } from '@/testing/clock';
import { memoryDb } from '@/testing/memoryDb';

let mockDb: ReturnType<typeof memoryDb>['db'];
let raw: ReturnType<typeof memoryDb>['raw'];
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockDb }));

const walk = 'Walk three mornings this week';
const press = (name: string | RegExp, role: 'button' | 'radio' = 'button') => {
  passTime();
  return fireEvent.press(screen.getByRole(role, { name }));
};
const type = (words: string) => fireEvent.changeText(screen.getByPlaceholderText(/^For example/), words);
const held = async () => (await loadGoals(mockDb)).map((goal) => goal.text);
const give = async (...goals: [CrystalId, string][]) => {
  for (const [index, [pillar, text]] of goals.entries()) {
    await holdGoal(mockDb, { pillar, text, createdAt: `2027-02-0${index + 1}T09:00:00.000Z` });
  }
};
const openGoals = async () => {
  await openApp('/one-thing');
  await screen.findByText('Just one thing');
  await press('My goals', 'radio');
};

beforeEach(async () => {
  setTime(new Date(2027, 1, 8, 9));
  ({ db: mockDb, raw } = memoryDb());
  await skipWelcome(mockDb);
  await saveFocus(mockDb, ['bloodstone'], '2027-02-08T09:00:00.000Z');
});
afterEach(() => jest.useRealTimers());

describe('My goals', () => {
  it('says your hands are free, with three free spaces', async () => {
    await openGoals();
    expect(await screen.findByText('Your hands are free')).toBeVisible();
    expect(screen.getAllByText('Free space')).toHaveLength(3);
  });

  it('finishes a goal with feelings, and still has them after a restart', async () => {
    await give(['bloodstone', walk]);
    await openGoals();
    await screen.findByText(walk);
    await press('I’ve finished this');
    await screen.findByText('Goal complete');
    await press('Calm', 'radio');
    await screen.findByRole('radio', { name: 'Calm', checked: true });
    await press('Proud', 'radio');
    await press('Calm', 'radio');
    await screen.findByRole('radio', { name: 'Calm', checked: false });
    expect(screen.getByRole('radio', { name: 'Proud' })).toBeChecked();
    expect({ ...raw.prepare('SELECT felt_during, felt_after FROM completion').get() }).toEqual({
      felt_during: null,
      felt_after: 'Proud',
    });
    await press('Carry on');
    expect(screen.getByText('Your hands are free')).toBeVisible();

    await openApp('/crystal/bloodstone');
    expect(await screen.findByText('You finished this one today')).toBeVisible();
    jest.setSystemTime(new Date(2027, 1, 9, 9));
    await openApp('/crystal/bloodstone');
    expect(await screen.findByRole('button', { name: 'Take it on' })).toBeVisible();
  });

  it('undoes finishing and letting go, back to the same card', async () => {
    await give(['bloodstone', walk], ['citrine', 'Finish the draft']);
    await openGoals();
    await screen.findByText(walk);
    await press('Show me something else');
    expect(screen.getByText('Finish the draft')).toBeVisible();

    await press('I’ve finished this');
    await screen.findByText('Goal complete');
    await press('Undo');
    expect(await screen.findByText('Your Purpose & Work goal')).toBeVisible();

    await press('Let this goal go');
    expect(await screen.findByText('You’ve let this one go.')).toBeVisible();
    expect(await held()).toEqual([walk]);
    await press('Undo');
    expect(await screen.findByText('Your Purpose & Work goal')).toBeVisible();
    expect(await held()).toEqual([walk, 'Finish the draft']);

    await press(`Show goal: ${walk}`);
    expect(screen.getByText('Your Physical Health goal')).toBeVisible();
  });

  it('says so and keeps the goal if saving fails', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    await give(['bloodstone', walk]);
    await openGoals();
    await screen.findByText(walk);
    mockDb.withTransactionAsync = async () => {
      throw new Error('disk full');
    };
    await press('I’ve finished this');
    expect(await screen.findByText('That didn’t save. Please try again.')).toBeVisible();
    expect(screen.getByText(walk)).toBeVisible();
    log.mockRestore();
  });
});

describe('crystal goal', () => {
  it('takes on a goal, undoes it, and leads to My goals', async () => {
    await openApp('/crystal/bloodstone');
    await screen.findByText('Want to hold this one?');
    await press('Take it on');
    expect(await screen.findByText('Your goal')).toBeVisible();
    await press(`Undo taking on ${walk}`);
    expect(await screen.findByText('Want to hold this one?')).toBeVisible();
    expect(await held()).toEqual([]);
    await press('Take it on');
    await screen.findByText('Your goal');
    await press('See my goals');
    expect(await screen.findByText('Your Physical Health goal')).toBeVisible();
  });

  it('offers nothing more once three are held', async () => {
    await give(['citrine', 'A'], ['amethyst', 'B'], ['carnelian', 'C']);
    await openApp('/crystal/bloodstone');
    expect(await screen.findByText('That’s plenty for now')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Take it on' })).toBeNull();
  });
});

describe('writing your own', () => {
  it('adds a goal, asking which can rest when three are held', async () => {
    await give(['citrine', 'A'], ['amethyst', 'B'], ['carnelian', 'C']);
    await openGoals();
    await screen.findByText('A');
    await press('Write my own goal');
    await screen.findByText('Your own goal');
    expect(screen.getByText('This will take the place of “A”.')).toBeVisible();
    expect(screen.queryByText(/Which goal can rest/)).toBeNull();
    await press('Physical Health', 'radio');
    expect(screen.getByRole('button', { name: 'Write a few words first' })).toBeDisabled();
    await type('  Swim twice ');
    expect(screen.getByRole('button', { name: 'Choose one above' })).toBeDisabled();
    await press('B', 'radio');
    await press('Make it mine');
    expect(await screen.findByText('Added. This one is yours.')).toBeVisible();
    expect(screen.getByText('Swim twice')).toBeVisible();
    expect(await held()).toEqual(['A', 'C', 'Swim twice']);
  });

  it('replaces a habit everywhere, then brings the suggestion back, with undo', async () => {
    await openApp('/one-thing');
    await screen.findByRole('button', { name: 'I did it' });
    await press('Write my own habit');
    await screen.findByText('Your own habit');
    await type('Move for 20 minutes');
    await press('Drink a glass of water', 'radio');
    expect(screen.getByRole('button', { name: 'You already have that one' })).toBeDisabled();
    await type('Slow morning walk');
    await press('Make it mine');
    expect(await screen.findByText('Added. This one is yours.')).toBeVisible();
    expect(screen.getByText('Slow morning walk')).toBeVisible();

    await openApp('/crystal/bloodstone');
    expect(await screen.findByRole('checkbox', { name: 'Slow morning walk' })).toBeVisible();
    expect(screen.queryByText('Drink a glass of water')).toBeNull();
    await press('Write my own habit');
    await screen.findByText('Your own habit');
    await press('Slow morning walk', 'radio');
    await press('Bring back “Drink a glass of water”');
    expect(await screen.findByText('“Drink a glass of water” is back.')).toBeVisible();
    expect(await loadOwnHabits(mockDb)).toEqual([]);
    await press('Undo');
    expect(await screen.findByRole('radio', { name: 'Slow morning walk' })).toBeVisible();
    await press('Slow morning walk', 'radio');
    await press('Bring back “Drink a glass of water”');
    await screen.findByText('“Drink a glass of water” is back.');
    await press('Cancel');
    expect(await screen.findByRole('checkbox', { name: 'Drink a glass of water' })).toBeVisible();
  });
});

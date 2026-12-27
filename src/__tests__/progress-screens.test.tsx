import { fireEvent, screen } from '@testing-library/react-native';

import { saveHabitDone } from '@/db/completions';
import { loadFocus, saveFocus } from '@/db/focus';
import { saveEntry } from '@/db/journal';
import { loadSettings } from '@/db/settings';
import { restart } from '@/state/restart';
import { openApp, skipWelcome } from '@/testing/app';
import { passTime, setTime } from '@/testing/clock';
import { memoryDb } from '@/testing/memoryDb';

let mockDb: ReturnType<typeof memoryDb>['db'];
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockDb }));
jest.mock('@/state/restart', () => ({ restart: jest.fn() }));

const press = (name: string | RegExp, role: 'button' | 'link' | 'tab' = 'button') => {
  passTime();
  return fireEvent.press(screen.getByRole(role, { name }));
};
const on = (day: number) => new Date(2027, 1, day, 9);
const water = { pillar: 'bloodstone', text: 'Drink a glass of water' } as const;

beforeEach(async () => {
  setTime(on(20));
  jest.mocked(restart).mockClear();
  mockDb = memoryDb().db;
  await skipWelcome(mockDb);
});
afterEach(() => jest.useRealTimers());

describe('progress', () => {
  it('opens an area with nothing yet, kindly', async () => {
    await openApp('/progress');
    await press('Physical Health', 'link');
    expect(await screen.findByText('Nothing yet today, and that’s okay.')).toBeVisible();
    expect(screen.queryByText('Recently')).toBeNull();
    await press('All areas');
    expect(await screen.findByText('All seven are here whenever you want them.')).toBeVisible();
  });

  it('shows a habit just done, straight from its confirmation', async () => {
    await saveFocus(mockDb, ['bloodstone'], on(19).toISOString());
    await openApp('/one-thing');
    await screen.findByRole('button', { name: 'I did it' });
    await press('I did it');
    expect(await screen.findByText('Saved to your Physical Health progress.')).toBeVisible();
    await press('See it in progress');
    expect(await screen.findByText('Today')).toBeVisible();
    expect(screen.getByText('Habit')).toBeVisible();
  });

  it('shows earlier things a page at a time, and never the words of locked entries', async () => {
    for (let day = 1; day <= 19; day++) await saveHabitDone(mockDb, water, on(day));
    const base = { pillar: 'bloodstone', prompt: 'P', word: null } as const;
    await saveEntry(mockDb, { ...base, text: 'Open words', locked: false, createdAt: new Date(2027, 0, 5).toISOString() });
    await saveEntry(mockDb, { ...base, text: 'Secret words', locked: true, createdAt: on(20).toISOString() });
    await openApp('/area/bloodstone');
    expect(await screen.findByText('Locked entry')).toBeVisible();
    expect(screen.queryByText('Open words')).toBeNull();
    await press('Show earlier');
    expect(await screen.findByText('Open words')).toBeVisible();
    expect(screen.getByText('January · Journal')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Show earlier' })).toBeNull();
    expect(screen.queryByText('Secret words')).toBeNull();
  });
});

describe('check-in', () => {
  beforeEach(() => saveFocus(mockDb, ['citrine'], on(1).toISOString()));

  it('asks once, and keeping changes nothing', async () => {
    await openApp();
    expect(await screen.findByText('Still feel right?')).toBeVisible();
    await press('Keep these');
    expect(screen.queryByText('Still feel right?')).toBeNull();
    expect(await loadFocus(mockDb)).toEqual(['citrine']);
    await openApp();
    await screen.findByText('Change your focus');
    expect(screen.queryByText('Still feel right?')).toBeNull();
  });

  it('counts leaving the altar as keeping', async () => {
    await openApp();
    await screen.findByText('Still feel right?');
    await press('Progress', 'tab');
    await press('Altar', 'tab');
    expect(screen.queryByText('Still feel right?')).toBeNull();
    expect((await loadSettings(mockDb)).lastCheckinOn).not.toBeNull();
  });

  it('opens the picker for something new', async () => {
    await openApp();
    await screen.findByText('Still feel right?');
    await press('Try something new');
    expect(await screen.findByText('What would you like to care for?')).toBeVisible();
  });
});

describe('You', () => {
  it('replays the guide and explains privacy', async () => {
    await openApp('/you');
    await press('How Séil works', 'link');
    expect(await screen.findByText('No streaks. Nothing to catch up on.')).toBeVisible();
    await press('Back to You');
    await press('Privacy', 'link');
    expect(await screen.findByText('Where it stays')).toBeVisible();
  });

  it('deletes everything only after a second, separate yes', async () => {
    await saveFocus(mockDb, ['citrine'], on(19).toISOString());
    await openApp('/you');
    await press('Delete all my data', 'link');
    await screen.findByText(/^This can’t be undone/);
    await press('Delete everything');
    await press('Keep my data');
    await screen.findByRole('link', { name: 'Privacy' });
    expect(await loadFocus(mockDb)).toEqual(['citrine']);

    await press('Delete all my data', 'link');
    await screen.findByText(/^This can’t be undone/);
    await press('Delete everything');
    await fireEvent.press(screen.getByRole('button', { name: 'Yes, delete everything' })); // a double tap
    expect(restart).not.toHaveBeenCalled();
    await press('Yes, delete everything');
    expect(restart).toHaveBeenCalledTimes(1);
    expect(await loadFocus(mockDb)).toEqual([]);
    expect((await loadSettings(mockDb)).onboarded).toBe(false);
  });

  it('says so and keeps everything if deleting fails', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    await saveFocus(mockDb, ['citrine'], on(19).toISOString());
    await openApp('/delete');
    await screen.findByText(/^This can’t be undone/);
    mockDb.withTransactionAsync = async () => {
      throw new Error('disk full');
    };
    await press('Delete everything');
    await press('Yes, delete everything');
    expect(await screen.findByText(/^That didn’t work\. Nothing was deleted/)).toBeVisible();
    expect(restart).not.toHaveBeenCalled();
    expect(await loadFocus(mockDb)).toEqual(['citrine']);
    log.mockRestore();
  });
});

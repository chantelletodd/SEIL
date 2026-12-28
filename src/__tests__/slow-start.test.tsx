import { fireEvent, screen } from '@testing-library/react-native';

import { loadFocus } from '@/db/focus';
import { loadEntries } from '@/db/journal';
import { openApp, skipWelcome } from '@/testing/app';
import { memoryDb } from '@/testing/memoryDb';

// A phone can take a moment to open the database. Taps in that moment must still be saved.
let mockDb: ReturnType<typeof memoryDb>['db'];
let mockOpening: Promise<void>;
let finishOpening: () => void;
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: () => mockOpening.then(() => mockDb) }));

const press = async (name: string) => fireEvent.press(await screen.findByRole('button', { name }));

beforeEach(() => {
  mockDb = memoryDb().db;
  mockOpening = new Promise((resolve) => (finishOpening = resolve));
});

it('saves an entry written before the database opened', async () => {
  await skipWelcome(mockDb);
  await openApp('/crystal/amethyst');
  await fireEvent.changeText(await screen.findByPlaceholderText('Add a few words, if you like'), 'Early words');
  await press('Save entry');
  expect(screen.queryByText('Saved to your journal.')).toBeNull();
  finishOpening();
  expect(await screen.findByText('Saved to your journal.')).toBeVisible();
  expect(screen.queryByText('That didn’t save. Please try again.')).toBeNull();
  expect(await loadEntries(mockDb, { locked: false })).toMatchObject([{ text: 'Early words' }]);
});

it('saves crystals chosen in the welcome before the database opened', async () => {
  await openApp('/welcome');
  await press('Continue');
  await fireEvent.press(await screen.findByRole('checkbox', { name: /^Citrine/ }));
  const continued = press('Continue'); // can't finish until the database opens
  await Promise.resolve();
  finishOpening();
  await continued;
  await press('Go to my altar');
  expect(await screen.findByText('Change your focus')).toBeVisible();
  expect(await loadFocus(mockDb)).toEqual(['citrine']);
});

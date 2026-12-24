import { fireEvent, screen } from '@testing-library/react-native';

import { crystals } from '@/content/crystals';
import { saveFocus } from '@/db/focus';
import { openApp, skipWelcome } from '@/testing/app';
import { memoryDb } from '@/testing/memoryDb';

let mockDb: ReturnType<typeof memoryDb>['db'];
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockDb }));

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
const box = () => screen.getByPlaceholderText('Add a few words, if you like');

beforeEach(async () => {
  mockDb = memoryDb().db;
  await skipWelcome(mockDb);
  await saveFocus(mockDb, ['citrine'], '2027-01-25T09:00:00.000Z');
  await openApp();
  await screen.findByText('Change your focus');
});

it.each(crystals.map((c) => [c.stone, c] as const))('%s opens from the altar', async (_name, c) => {
  await press(new RegExp(`^${c.stone},`));
  expect(await screen.findByText(c.prompt)).toBeVisible();
  for (const word of c.words) expect(screen.getByRole('radio', { name: word })).toBeVisible();
  await press('Back to altar');
  expect(await screen.findByText('Change your focus')).toBeVisible();
});

it('holds one word at a time, and tapping it again clears it', async () => {
  await press(/^Citrine/);
  await fireEvent.press(await screen.findByRole('radio', { name: 'Making' }));
  await fireEvent.press(screen.getByRole('radio', { name: 'A win' }));
  expect(screen.getByRole('radio', { name: 'Making' })).not.toBeChecked();
  expect(screen.getByRole('radio', { name: 'A win' })).toBeChecked();
  await fireEvent.press(screen.getByRole('radio', { name: 'A win' }));
  expect(screen.queryByRole('radio', { checked: true })).toBeNull();
});

it('keeps unsaved words per crystal until the app closes', async () => {
  await press(/^Citrine/);
  await screen.findByText('Your journal stays on this device.');
  await fireEvent.changeText(box(), 'Finished the draft');
  await press('Done for now');
  await screen.findByText('Change your focus');

  await press(/^Amethyst/);
  await screen.findByText('What is taking up space in your mind?');
  expect(box().props.value).toBe('');
  await press('Back to altar');
  await screen.findByText('Change your focus');
  await press(/^Citrine/);
  await screen.findByText('Your journal stays on this device.');
  expect(box().props.value).toBe('Finished the draft');

  await openApp('/crystal/citrine');
  await screen.findByText('Your journal stays on this device.');
  expect(box().props.value).toBe('');
});

it('sends an unknown crystal back to the altar', async () => {
  await openApp('/crystal/ruby');
  expect(await screen.findByText('Change your focus')).toBeVisible();
});

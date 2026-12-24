import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import path from 'node:path';

import { loadFocus } from '@/db/focus';
import { memoryDb } from '@/testing/memoryDb';

const appDir = path.resolve(__dirname, '../app');

let mockDb: ReturnType<typeof memoryDb>['db'];
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockDb }));

/** Opens the app as if from closed. Saved data stays. */
async function openApp(initialUrl = '/') {
  await cleanup();
  delete (globalThis as { __seilDatabase?: unknown }).__seilDatabase;
  await renderRouter(appDir, { initialUrl });
}

const press = (role: 'button' | 'checkbox', name: string | RegExp) =>
  fireEvent.press(screen.getByRole(role, { name }));
const pick = (stone: string) => press('checkbox', new RegExp(`^${stone},`));
const picked = () =>
  screen.getAllByRole('checkbox', { checked: true }).map((row) => String(row.props['aria-label'] ?? row.props.accessibilityLabel).split(',')[0]);

async function openPicker() {
  await press('button', /focus/);
  await screen.findByText('What would you like to care for?');
}

beforeEach(async () => {
  mockDb = memoryDb().db;
  await openApp();
  await screen.findByText('Choose a focus, if you like');
});

it('starts with all seven and no shelf', () => {
  expect(screen.getByText('Bloodstone')).toBeVisible();
  expect(screen.getByText('Clear Quartz')).toBeVisible();
  expect(screen.queryByText('Also here when you want them')).toBeNull();
});

it('saves the choice on Done and still has it after a restart', async () => {
  await openPicker();
  await pick('Citrine');
  await pick('Amethyst');
  await press('button', 'Done');
  expect(await screen.findByText('Also here when you want them')).toBeVisible();
  expect(await loadFocus(mockDb)).toEqual(['citrine', 'amethyst']);

  await openApp();
  expect(await screen.findByText('Change your focus')).toBeVisible();
  await openPicker();
  expect(picked()).toEqual(['Amethyst', 'Citrine']);
});

it('stops at three and lets one be swapped', async () => {
  await openPicker();
  for (const stone of ['Bloodstone', 'Amethyst', 'Citrine', 'Carnelian']) await pick(stone);
  expect(picked()).toEqual(['Bloodstone', 'Amethyst', 'Citrine']);
  expect(screen.getByText('Three is the most. Tap one to swap it.')).toBeVisible();
  await pick('Amethyst');
  await pick('Carnelian');
  expect(picked()).toEqual(['Bloodstone', 'Citrine', 'Carnelian']);
});

it('changes nothing when leaving without Done', async () => {
  await openPicker();
  await pick('Citrine');
  await press('button', 'Back to altar');
  expect(await screen.findByText('Choose a focus, if you like')).toBeVisible();
  expect(await loadFocus(mockDb)).toEqual([]);
});

it('goes back to all seven with Keep all 7, once Done is pressed', async () => {
  await openPicker();
  await pick('Citrine');
  await press('button', 'Done');
  await screen.findByText('Change your focus');
  await openPicker();
  await press('button', 'Keep all 7');
  expect(await loadFocus(mockDb)).toEqual(['citrine']);
  await press('button', 'Done');
  expect(await screen.findByText('Choose a focus, if you like')).toBeVisible();
  expect(await loadFocus(mockDb)).toEqual([]);
});

it('says so and stays put if saving fails', async () => {
  const log = jest.spyOn(console, 'error').mockImplementation(() => {});
  await openPicker();
  await pick('Citrine');
  mockDb.withTransactionAsync = async () => {
    throw new Error('disk full');
  };
  await press('button', 'Done');
  expect(await screen.findByText(/That didn’t save/)).toBeVisible();
  expect(screen).toHavePathname('/focus');
  log.mockRestore();
});

it('opens the stones guide, which leads to the picker', async () => {
  await press('button', 'About the stones');
  expect(screen.getByText('Seven stones, seven parts of life')).toBeVisible();
  await press('button', 'Close');
  await waitFor(() => expect(screen.queryByText('Seven stones, seven parts of life')).toBeNull());
  await press('button', 'About the stones');
  await press('button', 'Change my focus');
  expect(await screen.findByText('What would you like to care for?')).toBeVisible();
});

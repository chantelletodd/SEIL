import { fireEvent, screen } from '@testing-library/react-native';

import { loadFocus } from '@/db/focus';
import { openApp } from '@/testing/app';
import { memoryDb } from '@/testing/memoryDb';

let mockDb: ReturnType<typeof memoryDb>['db'];
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockDb }));

const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }));
const first = 'No streaks. Nothing to catch up on.';
const second = 'What would you like to care for?';
const third = 'One small thing is plenty';

beforeEach(async () => {
  mockDb = memoryDb().db;
  await openApp();
  await screen.findByText(first);
});

it('leads through three cards to the altar, once', async () => {
  await press('Continue');
  expect(await screen.findByText(second)).toBeVisible();
  await fireEvent.press(screen.getByRole('checkbox', { name: /^Citrine/ }));
  await press('Continue');
  expect(await screen.findByText(third)).toBeVisible();
  expect(await loadFocus(mockDb)).toEqual(['citrine']);
  await press('Go to my altar');
  expect(await screen.findByText('Change your focus')).toBeVisible();
  expect(screen.getByText('Your crystal ↓')).toBeVisible();

  await openApp();
  expect(await screen.findByText('Change your focus')).toBeVisible();
  expect(screen.queryByText(first)).toBeNull();
  expect(screen.queryByText('Your crystal ↓')).toBeNull();
});

it.each([1, 2, 3])('can be skipped from card %i for good, without a tip', async (card) => {
  for (let i = 1; i < card; i++) await press('Continue');
  await press('Skip');
  expect(await screen.findByText('Choose a focus, if you like')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Dismiss tip' })).toBeNull();
  await openApp();
  expect(await screen.findByText('Choose a focus, if you like')).toBeVisible();
});

it('does not save crystals picked before skipping', async () => {
  await press('Continue');
  await fireEvent.press(await screen.findByRole('checkbox', { name: /^Citrine/ }));
  await press('Skip');
  await screen.findByText('Choose a focus, if you like');
  expect(await loadFocus(mockDb)).toEqual([]);
});

it.each(['Dismiss tip', /^Amethyst/])('puts the tip away with %s', async (name) => {
  await press('Continue');
  await press('Continue');
  await press('Go to my altar');
  await screen.findByText('Tap any crystal ↓');
  await press(name);
  if (name !== 'Dismiss tip') await press('Back to altar');
  expect(await screen.findByText('Choose a focus, if you like')).toBeVisible();
  expect(screen.queryByText('Tap any crystal ↓')).toBeNull();
});

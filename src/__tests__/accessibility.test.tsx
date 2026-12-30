import { fireEvent, screen } from '@testing-library/react-native';
import { Dimensions, StyleSheet } from 'react-native';

import { saveFocus } from '@/db/focus';
import { deleteEverything } from '@/db/deleteEverything';
import { saveEntry } from '@/db/journal';
import { loadSettings } from '@/db/settings';
import { openApp, skipWelcome } from '@/testing/app';
import { memoryDb } from '@/testing/memoryDb';

let mockDb: ReturnType<typeof memoryDb>['db'];
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockDb }));

const sizeOf = (words: string) => StyleSheet.flatten(screen.getByText(words).props.style);
const phone = Dimensions.get('window');
const setWidth = (width: number) => Dimensions.set({ window: { ...phone, width } });

beforeEach(async () => {
  mockDb = memoryDb().db;
  await skipWelcome(mockDb);
  setWidth(390);
});
afterEach(() => Dimensions.set({ window: phone }));

it.each([
  '/', '/one-thing', '/progress', '/you', '/crystal/amethyst', '/area/amethyst', '/journal', '/locked', '/copy', '/focus',
  '/guide', '/install', '/privacy', '/delete', '/text-size', '/write/habit?for=amethyst', '/write/goal?for=amethyst', '/welcome',
])('%s has one main heading', async (path) => {
  await openApp(path);
  const headings = await screen.findAllByRole('heading');
  expect(headings.filter((heading) => heading.props['aria-level'] === 1)).toHaveLength(1);
});

it('changes the text size everywhere, keeps it, and forgets it with everything else', async () => {
  await openApp('/you');
  await fireEvent.press(await screen.findByRole('link', { name: 'Text size' }));
  expect(await screen.findByRole('radio', { name: 'Standard' })).toBeChecked();
  const before = sizeOf('Text size').fontSize as number;
  await fireEvent.press(screen.getByRole('radio', { name: 'Larger' }));
  expect(sizeOf('Text size').fontSize).toBe(Math.round(before * 1.4));
  expect((await loadSettings(mockDb)).textSize).toBe('larger');

  await openApp('/text-size');
  expect(await screen.findByRole('radio', { name: 'Larger', checked: true })).toBeVisible();

  await deleteEverything(mockDb);
  expect((await loadSettings(mockDb)).textSize).toBe('standard');
});

it.each([390, 195])('shows every crystal and opens one when %i wide', async (width) => {
  await saveFocus(mockDb, ['bloodstone', 'citrine'], '2027-03-08T09:00:00.000Z');
  setWidth(width);
  await openApp();
  await screen.findByText('Change your focus');
  expect(screen.getByRole('button', { name: 'Bloodstone, Physical Health, in focus' })).toBeVisible();
  for (const stone of ['Amethyst', 'Rose Quartz', 'Aventurine', 'Carnelian', 'Clear Quartz']) {
    expect(screen.getByRole('button', { name: new RegExp(`^${stone},`) })).toBeVisible();
  }
  await fireEvent.press(screen.getByRole('button', { name: /^Citrine/ }));
  expect(await screen.findByText('How are you, really?')).toBeVisible();
});

it('says how a crystal looks, without a number', async () => {
  for (let index = 0; index < 8; index++) {
    await saveEntry(mockDb, { pillar: 'citrine', prompt: 'p', word: 'A win', text: '', locked: false, createdAt: `2027-03-0${index + 1}T09:00:00.000Z` });
  }
  await openApp('/progress');
  expect(await screen.findByRole('link', { name: 'Purpose & Work, sparkling' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Spirit' })).toBeVisible();
});

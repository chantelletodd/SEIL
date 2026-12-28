import { fireEvent, screen } from '@testing-library/react-native';

import { findPlace, type Place } from '@/state/installed';
import { openApp, skipWelcome } from '@/testing/app';
import { memoryDb } from '@/testing/memoryDb';

let mockDb: ReturnType<typeof memoryDb>['db'];
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockDb }));

let mockPlace: Place;
jest.mock('@/state/installed', () => ({ ...jest.requireActual('@/state/installed'), usePlace: () => mockPlace }));

const link = 'Add Seil to your home screen first';
const title = 'Add to your home screen';

beforeEach(() => {
  mockDb = memoryDb().db;
  mockPlace = 'phone-browser';
});

it('offers the steps on the first welcome card in a phone browser, and returns there', async () => {
  await openApp();
  await fireEvent.press(await screen.findByRole('button', { name: link }));
  expect(await screen.findByText('iPhone, in Safari')).toBeVisible();
  expect(screen.getByText('Android, in Chrome')).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Back to the welcome' }));
  expect(await screen.findByRole('button', { name: link })).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Continue' }));
  expect(screen.queryByRole('button', { name: link })).toBeNull();
});

it.each<Place>(['home-screen', 'elsewhere'])('leaves the link out of the welcome when opened from %s', async (place) => {
  mockPlace = place;
  await openApp();
  await screen.findByRole('button', { name: 'Continue' });
  expect(screen.queryByRole('button', { name: link })).toBeNull();
});

it('is always in You, until the app is on the home screen', async () => {
  await skipWelcome(mockDb);
  await openApp('/you');
  await fireEvent.press(await screen.findByRole('link', { name: title }));
  await fireEvent.press(await screen.findByRole('button', { name: 'Back to You' }));
  expect(await screen.findByRole('link', { name: title })).toBeVisible();

  mockPlace = 'home-screen';
  await openApp('/you');
  await screen.findByRole('link', { name: 'Privacy' });
  expect(screen.queryByRole('link', { name: title })).toBeNull();
});

it('says how the name is said', async () => {
  await skipWelcome(mockDb);
  await openApp('/guide');
  expect(await screen.findByText('Seil is said “sail”.')).toBeVisible();
});

describe('findPlace', () => {
  const browser = (matching: string[]) => {
    (globalThis as { window: { matchMedia?: unknown } }).window.matchMedia = (query: string) => ({ matches: matching.includes(query) });
  };
  afterEach(() => delete (globalThis as { window: { matchMedia?: unknown } }).window.matchMedia);

  it.each([
    [['(display-mode: standalone)', '(pointer: coarse)'], 'home-screen'],
    [['(pointer: coarse)'], 'phone-browser'],
    [[], 'elsewhere'],
  ])('reads %j as %s', (matching, place) => {
    browser(matching);
    expect(findPlace()).toBe(place);
  });
});

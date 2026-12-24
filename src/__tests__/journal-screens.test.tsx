import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import { AppState } from 'react-native';

import { loadEntries, saveEntry, type Entry } from '@/db/journal';
import { savePasscode } from '@/db/passcode';
import { giveFile } from '@/state/giveFile';
import { openApp, skipWelcome } from '@/testing/app';
import { passTime, setTime, waitForReal } from '@/testing/clock';
import { memoryDb } from '@/testing/memoryDb';

let mockDb: ReturnType<typeof memoryDb>['db'];
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockDb }));
jest.mock('@/state/giveFile', () => ({ giveFile: jest.fn(async () => 'shared') }));

const secret: Entry = {
  pillar: 'bloodstone',
  prompt: 'How does your body feel today?',
  word: null,
  text: 'Something private',
  locked: true,
  createdAt: '2027-02-10T09:00:00.000Z',
};
const press = (name: string | RegExp, role: 'button' | 'radio' | 'link' | 'switch' = 'button') => {
  passTime();
  return fireEvent.press(screen.getByRole(role, { name }));
};
const enter = async (code: string) => {
  for (const digit of code) await press(digit);
  // The pad stays full until the passcode has been checked.
  await waitForReal(() => screen.queryByLabelText('4 of 4 digits') === null);
};
const write = (words: string) => fireEvent.changeText(screen.getByPlaceholderText('Add a few words, if you like'), words);
const box = () => screen.getByPlaceholderText('Add a few words, if you like').props.value;
const texts = async (locked: boolean) => (await loadEntries(mockDb, { locked })).map((entry) => entry.text);

beforeEach(async () => {
  setTime(new Date(2027, 1, 15, 9));
  mockDb = memoryDb().db;
  await skipWelcome(mockDb);
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('writing', () => {
  beforeEach(async () => {
    await openApp('/crystal/bloodstone');
    await screen.findByText('Your journal stays on this device.');
    // The lock waits for the passcode check to load.
    await screen.findByText('Pick a tiny win');
  });

  it('saves an entry, undoes it with the words back in place, and shows it in the journal', async () => {
    expect(screen.getByRole('button', { name: 'Save entry' })).toBeDisabled();
    await press('Tense', 'radio');
    await write(' A slow start ');
    await press('Save entry');
    expect(await screen.findByText('Saved to your journal.')).toBeVisible();
    expect(box()).toBe('');
    expect(await texts(false)).toEqual(['A slow start']);

    await press('Undo saving this entry');
    await waitFor(() => expect(box()).toBe('A slow start'));
    expect(screen.getByRole('radio', { name: 'Tense' })).toBeChecked();
    expect(await texts(false)).toEqual([]);

    await press('Save entry');
    await screen.findByText('Saved to your journal.');
    await openApp('/you');
    await press('Your journal', 'link');
    expect(await screen.findByText('A slow start')).toBeVisible();
    await press(/^Delete the entry from Monday 15 February/);
    expect(await screen.findByText('Entry deleted.')).toBeVisible();
    expect(await texts(false)).toEqual([]);
    await press(/^Undo deleting/);
    expect(await screen.findByText('A slow start')).toBeVisible();
    expect(await texts(false)).toEqual(['A slow start']);
  });

  it('asks for a passcode twice before the first lock', async () => {
    await write('Mine');
    await press('Lock this entry', 'switch');
    expect(await screen.findByText('Choose four digits')).toBeVisible();
    await enter('1234');
    expect(await screen.findByText('Type them once more')).toBeVisible();
    await enter('1235');
    expect(await screen.findByText('Those didn’t match. Choose again.')).toBeVisible();
    await enter('1234');
    await screen.findByText('Type them once more');
    await enter('1234');
    expect(await screen.findByRole('switch', { name: 'Lock this entry' })).toBeChecked();
    expect(box()).toBe('Mine');
    await press('Save entry');
    expect(await screen.findByText('Tucked away, just for you.')).toBeVisible();
    expect(await texts(true)).toEqual(['Mine']);
    expect(await texts(false)).toEqual([]);
  });

  it('keeps the words if saving fails', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    mockDb.runAsync = async () => {
      throw new Error('disk full');
    };
    await write('Still here');
    await press('Save entry');
    expect(await screen.findByText('That didn’t save. Please try again.')).toBeVisible();
    expect(box()).toBe('Still here');
  });
});

describe('locked entries', () => {
  let putAway: (state: string) => void;

  beforeEach(async () => {
    await savePasscode(mockDb, '1234');
    await saveEntry(mockDb, secret);
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
      const others = putAway;
      putAway = (state) => {
        others?.(state);
        (listener as (state: string) => void)(state);
      };
      return { remove: () => {} } as ReturnType<typeof AppState.addEventListener>;
    });
    await openApp('/locked');
    await screen.findByText('Under lock');
  });

  it('opens with the passcode only, and hides when the app is put away', async () => {
    await press('Unlock with passcode');
    await enter('9999');
    expect(await screen.findByText('That isn’t it. Try again.')).toBeVisible();
    expect(screen.queryByText('Something private')).toBeNull();
    await press('1');
    await press('Delete a digit');
    await enter('1234');
    expect(await screen.findByText('Something private')).toBeVisible();

    await act(async () => putAway('background'));
    expect(screen.queryByText('Something private')).toBeNull();
    expect(screen.getByText('Under lock')).toBeVisible();
  });

  it('never shows them in the journal', async () => {
    await openApp('/journal');
    expect(await screen.findByText(/^Nothing here yet/)).toBeVisible();
    expect(screen.queryByText('Something private')).toBeNull();
  });

  it('starts again only after a clear warning', async () => {
    await press('Unlock with passcode');
    await press('I’ve forgotten it');
    expect(screen.getByText(/This can’t be undone/)).toBeVisible();
    await press('Keep my locked entries');
    expect(await texts(true)).toEqual(['Something private']);
    await press('Unlock with passcode');
    await press('I’ve forgotten it');
    await press('Delete them and start again');
    expect(await screen.findByText(/^Nothing is locked/)).toBeVisible();
    expect(await texts(true)).toEqual([]);
  });
});

describe('saving a copy', () => {
  const given = () => jest.mocked(giveFile).mock.lastCall;
  beforeEach(() => jest.mocked(giveFile).mockClear());

  it('goes straight ahead with nothing locked', async () => {
    await openApp('/copy');
    await screen.findByRole('button', { name: 'Save my copy' });
    await press('Save my copy');
    expect(await screen.findByText(/^Done\./)).toBeVisible();
    expect(given()?.[0]).toBe('Seil 2027-02-15.txt');
  });

  it('includes locked entries only with the passcode', async () => {
    await savePasscode(mockDb, '1234');
    await saveEntry(mockDb, secret);
    await openApp('/copy');
    await screen.findByText(/^You have locked entries/);
    await press('Include them');
    await enter('0000');
    expect(await screen.findByText('That isn’t it. Try again.')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Save my copy' })).toBeNull();
    await enter('1234');
    await screen.findByText('Your locked entries are included.');
    await press('Save my copy');
    expect(given()?.[1]).toContain('Something private');

    await openApp('/copy');
    await screen.findByText(/^You have locked entries/);
    await press('Leave them out');
    await screen.findByText(/^Your locked entries are left out/);
    await press('Save my copy');
    expect(given()?.[1]).not.toContain('Something private');
  });
});

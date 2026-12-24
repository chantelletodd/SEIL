import { act, fireEvent, screen } from '@testing-library/react-native';
import { AppState } from 'react-native';

import { crystals } from '@/content/crystals';
import { habitsInOrder } from '@/content/habits';
import { loadHabitsDone, saveHabitDone, undoHabitDone } from '@/db/completions';
import { saveFocus } from '@/db/focus';
import { dayNumber, startOfDay, startOfNextDay } from '@/state/day';
import { openApp, skipWelcome } from '@/testing/app';
import { memoryDb } from '@/testing/memoryDb';

let mockDb: ReturnType<typeof memoryDb>['db'];
let raw: ReturnType<typeof memoryDb>['raw'];
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockDb }));

const water = { pillar: 'bloodstone', text: 'Drink a glass of water' } as const;
const at = (day: number, hour: number, minute = 0) => new Date(2027, 1, day, hour, minute); // February 2027
const rows = () => raw.prepare('SELECT count(*) AS n FROM completion').get()?.n;

// Only the date is faked, so waiting still works.
const setTime = (now: Date) =>
  jest.useFakeTimers({
    now,
    doNotFake: [
      'hrtime', 'nextTick', 'performance', 'queueMicrotask', 'requestAnimationFrame', 'cancelAnimationFrame',
      'requestIdleCallback', 'cancelIdleCallback', 'setImmediate', 'clearImmediate', 'setInterval',
      'clearInterval', 'setTimeout', 'clearTimeout',
    ],
  });
const wait = (ms: number) => jest.setSystemTime(Date.now() + ms);

beforeEach(async () => {
  setTime(at(1, 9));
  ({ db: mockDb, raw } = memoryDb());
  await skipWelcome(mockDb);
});
afterEach(() => jest.useRealTimers());

describe('a day', () => {
  it('runs from 4am to 4am', () => {
    expect(startOfDay(at(2, 3, 59))).toEqual(at(1, 4));
    expect(startOfDay(at(2, 4))).toEqual(at(2, 4));
    expect(startOfNextDay(at(2, 1))).toEqual(at(2, 4));
    expect(dayNumber(at(2, 3, 59))).toBe(dayNumber(at(1, 9)));
    expect(dayNumber(at(2, 4))).toBe(dayNumber(at(1, 9)) + 1);
  });

  it('counts one at a time all year, clock changes included', () => {
    for (let day = 0; day < 365; day++) {
      const noon = new Date(2027, 0, 1 + day, 12);
      expect(dayNumber(startOfNextDay(noon))).toBe(dayNumber(noon) + 1);
    }
  });
});

describe('habit order', () => {
  const texts = (day: number) => habitsInOrder(['citrine', 'amethyst'], day).map(({ habit }) => habit.text);

  it('takes one from each focus crystal in turn, and starts one further along each day', () => {
    expect(texts(0)).toEqual([
      'Choose one priority', 'Write a short to-do list',
      'Focus for 25 minutes', 'Take a screen break',
      'Note one win', 'Read 10 pages',
    ]);
    expect(texts(1)[0]).toBe('Write a short to-do list');
    expect(texts(1)[5]).toBe('Choose one priority');
    expect(texts(6)).toEqual(texts(0));
  });

  it('uses all seven when there is no focus', () => {
    expect(new Set(habitsInOrder([], 3).map(({ habit }) => habit.text)).size).toBe(21);
  });
});

describe('saving habits', () => {
  it('saves once a day, and undo leaves earlier days alone', async () => {
    await saveHabitDone(mockDb, water, at(1, 9));
    await saveHabitDone(mockDb, water, at(2, 1)); // still the same day
    expect(rows()).toBe(1);
    expect(await loadHabitsDone(mockDb, at(2, 3))).toEqual([water]);
    expect(await loadHabitsDone(mockDb, at(2, 4))).toEqual([]);

    await saveHabitDone(mockDb, water, at(2, 9));
    expect(rows()).toBe(2);
    await undoHabitDone(mockDb, water, at(2, 10));
    expect(rows()).toBe(1);
    expect(await loadHabitsDone(mockDb, at(1, 12))).toEqual([water]);
  });
});

const press = (name: string | RegExp) => {
  wait(1000);
  return fireEvent.press(screen.getByRole('button', { name }));
};
const heading = () => String(screen.getByRole('heading', { name: /^(?!Just one thing)/ }).props.children);

describe('One thing', () => {
  const order = (now: Date) => habitsInOrder(['bloodstone', 'rose-quartz'], dayNumber(now)).map((h) => h.habit.text);
  let today: string[];

  beforeEach(async () => {
    await saveFocus(mockDb, ['bloodstone', 'rose-quartz'], at(1, 9).toISOString());
    today = order(at(1, 9));
    await openApp('/one-thing');
    await screen.findByText(today[0]);
  });

  it('confirms, carries on to the next, and remembers after a restart', async () => {
    await press('I did it');
    expect(await screen.findByText('Nicely done')).toBeVisible();
    expect(screen.getByText(today[0])).toBeVisible();
    expect(rows()).toBe(1);
    await press('Carry on');
    expect(heading()).toBe(today[1]);

    await openApp('/one-thing');
    expect(await screen.findByText(today[1])).toBeVisible();
    expect(screen.queryByText(today[0])).toBeNull();
  });

  it('brings the same card back on undo', async () => {
    await press('Show me something else');
    await press('I did it');
    await screen.findByText('Nicely done');
    await press('Undo');
    await screen.findByRole('button', { name: 'I did it' });
    expect(heading()).toBe(today[1]);
    expect(rows()).toBe(0);
  });

  it('ignores the second half of a double tap', async () => {
    await press('I did it');
    await screen.findByText('Nicely done');
    await fireEvent.press(screen.getByRole('button', { name: 'Carry on' }));
    expect(screen.getByText('Nicely done')).toBeVisible();
    await press('Carry on');
    await fireEvent.press(screen.getByRole('button', { name: 'I did it' }));
    expect(heading()).toBe(today[1]);
    expect(rows()).toBe(1);
  });

  it('goes round every habit without saving anything', async () => {
    for (const text of [...today.slice(1), today[0]]) {
      await press('Show me something else');
      expect(heading()).toBe(text);
    }
    expect(rows()).toBe(0);
  });

  it('ends with done for today, then starts fresh the next morning without closing', async () => {
    let wake: (state: 'active') => void = () => {};
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
      wake = listener as typeof wake;
      return { remove: () => {} } as ReturnType<typeof AppState.addEventListener>;
    });
    await openApp('/one-thing');
    await screen.findByText(today[0]);

    for (let left = today.length; left > 0; left--) {
      expect(screen.queryAllByRole('button', { name: 'Show me something else' })).toHaveLength(left > 1 ? 1 : 0);
      await press('I did it');
      await screen.findByText('Nicely done');
      await press('Carry on');
    }
    expect(screen.getByText('Done for today')).toBeVisible();
    expect(screen.queryByRole('button')).toBeNull();

    jest.setSystemTime(at(2, 7));
    await act(async () => wake('active'));
    expect(await screen.findByText(order(at(2, 7))[0])).toBeVisible();
    expect(rows()).toBe(6);
    jest.restoreAllMocks();
  });

  it('says so and keeps the card if saving fails', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockDb.runAsync = async () => {
      throw new Error('disk full');
    };
    await press('I did it');
    expect(await screen.findByText('That didn’t save. Please try again.')).toBeVisible();
    expect(heading()).toBe(today[0]);
    log.mockRestore();
  });
});

describe('crystal screen', () => {
  const box = (name: string) => screen.getByRole('checkbox', { name });
  const tap = async (name: string) => {
    wait(1000);
    await fireEvent.press(box(name));
  };

  it.each(crystals.map((c) => [c.stone, c] as const))('%s offers its three habits', async (_name, c) => {
    await openApp(`/crystal/${c.id}`);
    await screen.findByText('Pick a tiny win');
    for (const habit of c.habits) expect(box(habit)).not.toBeChecked();
  });

  it('ticks a habit, and undoes it by button or by tapping again', async () => {
    await openApp('/crystal/bloodstone');
    await screen.findByText('Pick a tiny win');
    await tap(water.text);
    expect(await screen.findByText('Nicely done. Saved for Physical Health.')).toBeVisible();
    expect(box(water.text)).toBeChecked();
    await fireEvent.press(box(water.text)); // the second half of a double tap
    expect(box(water.text)).toBeChecked();

    await press(`Undo ${water.text}`);
    expect(box(water.text)).not.toBeChecked();
    await tap(water.text);
    expect(box(water.text)).toBeChecked();
    await tap(water.text);
    expect(box(water.text)).not.toBeChecked();
    expect(rows()).toBe(0);
  });

  it('agrees with One thing', async () => {
    await saveFocus(mockDb, ['bloodstone'], at(1, 9).toISOString());
    await saveHabitDone(mockDb, water, at(1, 9));
    await openApp('/crystal/bloodstone');
    await screen.findByText('Pick a tiny win');
    expect(box(water.text)).toBeChecked();
    await tap('Move for 20 minutes');
    await press('Done for now');
    await fireEvent.press(await screen.findByRole('tab', { name: 'One thing' }));
    expect(await screen.findByText('Stretch before bed')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Show me something else' })).toBeNull();
  });
});

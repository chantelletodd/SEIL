import { fireEvent, screen } from '@testing-library/react-native';

import { openApp, skipWelcome } from '@/testing/app';
import { memoryDb } from '@/testing/memoryDb';

let mockDb: ReturnType<typeof memoryDb>['db'];
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => mockDb }));

const tab = (name: string) => screen.getByRole('tab', { name });

describe('bottom bar', () => {
  beforeEach(async () => {
    mockDb = memoryDb().db;
    await skipWelcome(mockDb);
    await openApp();
    await screen.findByText('Choose a focus, if you like');
  });

  it('opens on Altar with three tabs in order', () => {
    const labels = screen.getAllByRole('tab').map((t) => t.props['aria-label'] ?? t.props.accessibilityLabel);
    expect(labels).toEqual(['One thing', 'Altar', 'Progress']);
    expect(tab('Altar')).toBeSelected();
    expect(screen.getByText('Your altar')).toBeVisible();
  });

  it.each([
    ['One thing', 'Just one thing', '/one-thing'],
    ['Progress', 'Progress', '/progress'],
  ])('switches to %s and back', async (name, title, path) => {
    await fireEvent.press(tab(name));
    expect(screen).toHavePathname(path);
    expect(tab(name)).toBeSelected();
    expect(tab('Altar')).not.toBeSelected();
    expect(screen.getByRole('heading', { name: title })).toBeVisible();

    await fireEvent.press(tab('Altar'));
    expect(screen).toHavePathname('/');
    expect(tab('Altar')).toBeSelected();
  });
});

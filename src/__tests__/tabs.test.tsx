import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import path from 'node:path';

const appDir = path.resolve(__dirname, '../app');

// Jest has no real SQLite. db.test.ts covers the database; here it just never finishes opening.
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: () => new Promise(() => {}) }));

const tab = (name: string) => screen.getByRole('tab', { name });

describe('bottom bar', () => {
  beforeEach(async () => {
    await renderRouter(appDir, { initialUrl: '/' });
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

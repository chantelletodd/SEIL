import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, type StyleProp, type TextStyle } from 'react-native';

import { textSizes, type TextSize } from '@/content/textSizes';
import { maxContentWidth, spacing } from '@/theme';

import { useDatabase } from './DatabaseProvider';
import { databaseForSaving } from './open';
import { loadSettings, saveSettings } from './settings';

type TextSizeValue = {
  size: TextSize;
  /** How much larger than usual text is drawn. */
  scale: number;
  /** Changes at once. Rejects if saving fails, and goes back. */
  changeSize: (size: TextSize) => Promise<void>;
};

const TextSizeContext = createContext<TextSizeValue>({ size: 'standard', scale: 1, changeSize: async () => {} });

export function TextSizeProvider({ children }: { children: ReactNode }) {
  const database = useDatabase();
  const db = database.status === 'ready' ? database.db : null;
  const [size, setSize] = useState<TextSize>('standard');

  useEffect(() => {
    if (!db) return;
    let active = true;
    loadSettings(db).then(
      (settings) => {
        if (active) setSize(settings.textSize);
      },
      (error: unknown) => console.error('Could not load the text size', error),
    );
    return () => {
      active = false;
    };
  }, [db]);

  const changeSize = async (next: TextSize) => {
    const before = size;
    setSize(next);
    try {
      const saveTo = await databaseForSaving();
      if (saveTo) await saveSettings(saveTo, { textSize: next });
    } catch (error) {
      setSize(before);
      throw error;
    }
  };

  const scale = textSizes.find(({ id }) => id === size)?.scale ?? 1;
  return <TextSizeContext value={{ size, scale, changeSize }}>{children}</TextSizeContext>;
}

export function useTextSize() {
  return useContext(TextSizeContext);
}

/** Text styles at the chosen size. */
export function scaleText(style: StyleProp<TextStyle>, scale: number): StyleProp<TextStyle> {
  if (scale === 1) return style;
  const { fontSize, lineHeight } = StyleSheet.flatten(style) ?? {};
  return [
    style,
    fontSize !== undefined && { fontSize: Math.round(fontSize * scale) },
    lineHeight !== undefined && { lineHeight: Math.round(lineHeight * scale) },
  ];
}

const ROOMY_WIDTH = 280;
const never = () => () => {};

/** The width inside a screen's margins, and whether zoom or large text leaves too little of it for side-by-side layouts. */
export function useRoom() {
  const { width: window } = useWindowDimensions();
  const { scale } = useTextSize();
  // Pages are built without knowing the screen, and their first drawing has to match.
  const drawn = useSyncExternalStore(never, () => true, () => false);
  const width = Math.min(window, maxContentWidth) - spacing.lg * 2;
  return { width, cramped: drawn && width / scale < ROOMY_WIDTH };
}

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { passcodeLength } from '@/db/passcode';
import { colors, fonts, spacing } from '@/theme';

import { Body, Heading } from './Text';

type KeypadProps = {
  title: string;
  /** Said when the last try didn't work. */
  problem?: string | null;
  /** Called with all four digits. The pad then clears, ready for another go. */
  onCode: (code: string) => Promise<void> | void;
};

const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'delete'];

/** Four digits on our own buttons, so browsers never offer to save them as a password. */
export function Keypad({ title, problem, onCode }: KeypadProps) {
  const [count, setCount] = useState(0);
  // Kept outside state so quick taps are never lost.
  const code = useRef('');
  const busy = useRef(false);
  // The key just touched. It stays lit for a moment, so even a quick tap shows.
  const [lit, setLit] = useState<string | null>(null);
  const litTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(litTimer.current), []);

  const light = (key: string) => {
    setLit(key);
    clearTimeout(litTimer.current);
    litTimer.current = setTimeout(() => setLit(null), LIT_MS);
  };

  const press = async (key: string) => {
    if (busy.current) return;
    if (key === 'delete') code.current = code.current.slice(0, -1);
    else code.current += key;
    setCount(code.current.length);
    if (code.current.length < passcodeLength) return;
    busy.current = true;
    try {
      await onCode(code.current);
    } finally {
      code.current = '';
      busy.current = false;
      setCount(0);
    }
  };

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key === 'Backspace' ? 'delete' : event.key;
    if (!/^([0-9]|delete)$/.test(key)) return;
    light(key);
    void press(key);
  });
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const listener = (event: KeyboardEvent) => onKey(event);
    document.addEventListener('keydown', listener);
    return () => document.removeEventListener('keydown', listener);
  }, []);

  return (
    <View style={styles.wrap}>
      <Heading aria-level={2} style={styles.title}>{title}</Heading>
      <View role="status" aria-label={`${count} of ${passcodeLength} digits`} style={styles.dots}>
        {Array.from({ length: passcodeLength }, (_, index) => (
          <View key={index} style={[styles.dot, index < count && styles.dotOn]} />
        ))}
      </View>
      <Body role="alert" style={styles.problem}>{problem ?? ''}</Body>
      <View style={styles.keys}>
        {keys.map((key, index) =>
          key === '' ? (
            <View key={index} style={styles.space} />
          ) : (
            <Pressable
              key={index}
              role="button"
              aria-label={key === 'delete' ? 'Delete a digit' : key}
              onPressIn={() => light(key)}
              onPress={() => void press(key)}
              style={[styles.key, key === 'delete' && styles.plain, key === lit && styles.lit]}>
              <Body style={[key === 'delete' ? styles.delete : styles.digit, key === lit && styles.litText]}>{key === 'delete' ? 'Delete' : key}</Body>
            </Pressable>
          ),
        )}
      </View>
    </View>
  );
}

const KEY = 68;
const LIT_MS = 220;

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: spacing.md },
  title: { fontSize: 28, lineHeight: 34, textAlign: 'center' },
  dots: { flexDirection: 'row', gap: spacing.md },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: colors.cream },
  dotOn: { backgroundColor: colors.cream },
  problem: { minHeight: 22, textAlign: 'center' },
  keys: { width: KEY * 3 + spacing.lg * 2, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  space: { width: KEY, height: KEY },
  key: {
    width: KEY,
    height: KEY,
    borderRadius: KEY / 2,
    borderWidth: 1,
    borderColor: colors.outline,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plain: { borderColor: 'transparent', backgroundColor: 'transparent' },
  lit: { borderColor: colors.cream, backgroundColor: colors.cream },
  litText: { color: colors.background },
  digit: { fontFamily: fonts.bodySemiBold, fontSize: 24, lineHeight: 30 },
  delete: { fontSize: 14, textDecorationLine: 'underline' },
});

import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { appName } from '@/content/app';
import { scaleText, useTextSize } from '@/db/TextSizeProvider';
import { colors, fonts, spacing } from '@/theme';

import { Button } from './Button';
import { Choice } from './Choice';
import { Screen } from './Screen';
import { ScreenHeading } from './ScreenHeading';
import { Body, Heading } from './Text';

type WriteFormProps = {
  title: string;
  label: string;
  placeholder: string;
  text: string;
  onChangeText: (text: string) => void;
  /** What still needs doing before saving, or null when ready. */
  missing: string | null;
  failed: boolean;
  lasting: boolean;
  onSave: () => void;
  children: ReactNode;
};

export type WriteParams = {
  /** The crystal to start with. */
  for?: string;
  /** Set when it was opened from that crystal's own screen, to go back there. */
  from?: 'crystal';
};

/** Goes back to where writing began. Plain "back" won't do: the tabs forget which one was open. */
export function useLeave() {
  const router = useRouter();
  const { for: id, from } = useLocalSearchParams<WriteParams>();
  return () => router.dismissTo(from === 'crystal' && id ? { pathname: '/crystal/[id]', params: { id } } : '/one-thing');
}

/** The shared parts of writing your own habit or goal. */
export function WriteForm(props: WriteFormProps) {
  const leave = useLeave();
  const { scale } = useTextSize();
  return (
    <Screen>
      <View style={styles.form}>
        <Button look="quiet" label="Cancel" onPress={leave} style={styles.cancel} />
        <ScreenHeading>{props.title}</ScreenHeading>
        <View style={styles.part}>
          <Body style={styles.label}>{props.label}</Body>
          <TextInput
            aria-label={props.label}
            placeholder={props.placeholder}
            placeholderTextColor={colors.textOnLightMuted}
            maxLength={60}
            returnKeyType="done"
            value={props.text}
            onChangeText={props.onChangeText}
            style={scaleText(styles.input, scale)}
          />
        </View>
        {props.children}
        {props.failed && <Body role="alert">That didn’t save. Please try again.</Body>}
        {!props.lasting && <Body style={styles.quiet}>This page can’t save, so it goes when you close {appName}.</Body>}
        <Button label={props.missing ?? 'Make it mine'} disabled={props.missing !== null} onPress={props.onSave} />
      </View>
    </Screen>
  );
}

type ChoicesProps<T extends string> = {
  title: string;
  options: readonly { id: T; name: string }[];
  chosen: T | null;
  onChoose: (id: T) => void;
};

/** A question with one answer, each on its own row. */
export function Choices<T extends string>({ title, options, chosen, onChoose }: ChoicesProps<T>) {
  return (
    <View role="radiogroup" aria-label={title} style={styles.part}>
      <Heading aria-level={2} style={styles.label}>{title}</Heading>
      {options.map(({ id, name }) => {
        const on = id === chosen;
        return (
          <Choice
            key={id}
            role="radio"
            aria-checked={on}
            aria-label={name}
            onPress={() => onChoose(id)}
            style={[styles.choice, on && styles.choiceOn]}>
            <Body style={{ color: on ? colors.textOnLight : colors.text }}>{name}</Body>
          </Choice>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  cancel: { alignSelf: 'flex-start' },
  part: { gap: spacing.sm },
  label: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 22 },
  quiet: { color: colors.textMuted },
  input: {
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.dashed,
    backgroundColor: colors.onDark,
    color: colors.textOnLight,
    fontFamily: fonts.body,
    fontSize: 16, // iPhone Safari zooms in on anything smaller
  },
  choice: {
    minHeight: 50,
    paddingVertical: spacing.sm,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.outline,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  choiceOn: { borderColor: colors.cream, backgroundColor: colors.popup },
});

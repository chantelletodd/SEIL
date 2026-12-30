import { Pressable, StyleSheet, Text, type PressableProps, type ViewStyle } from 'react-native';

import { scaleText, useTextSize } from '@/db/TextSizeProvider';
import { colors, fonts, minTapTarget, radius, type } from '@/theme';

type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  /** primary: cream, on plum. quiet: thin outline, on plum. dashed: for adding your own, on plum. dark and outline: on cream or pearl. link: underlined text. */
  look?: 'primary' | 'quiet' | 'dashed' | 'dark' | 'outline' | 'link';
  /** Text colour for a link. */
  color?: string;
  style?: ViewStyle;
};

export function Button({ label, look = 'primary', color = colors.cream, style, ...props }: ButtonProps) {
  const textColor = { primary: colors.background, quiet: colors.text, dashed: colors.text, dark: colors.onDark, outline: colors.raised, link: color }[look];
  const { scale } = useTextSize();
  return (
    <Pressable role="button" {...props} style={[styles.base, styles[look], style]}>
      <Text style={[scaleText(look === 'link' ? styles.linkText : styles.text, scale), { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: minTapTarget,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.button,
  },
  primary: { minHeight: 52, backgroundColor: colors.cream },
  quiet: { paddingHorizontal: 16, borderWidth: 1, borderColor: colors.outline },
  dashed: { borderWidth: 1, borderStyle: 'dashed', borderColor: colors.dashed },
  dark: { minHeight: 48, backgroundColor: colors.raised },
  outline: { borderWidth: 1, borderColor: colors.raised },
  link: { alignSelf: 'center' },
  text: { ...type.body, fontFamily: fonts.bodyBold, textAlign: 'center' },
  linkText: { ...type.body, textDecorationLine: 'underline', textAlign: 'center' },
});

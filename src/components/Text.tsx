import { Text, type TextProps } from 'react-native';

import { colors, type } from '@/theme';

export function Heading({ style, ...props }: TextProps) {
  return <Text role="heading" {...props} style={[type.title, { color: colors.text }, style]} />;
}

export function Body({ style, ...props }: TextProps) {
  return <Text {...props} style={[type.body, { color: colors.text }, style]} />;
}

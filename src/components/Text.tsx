import { Text, type TextProps } from 'react-native';

import { scaleText, useTextSize } from '@/db/TextSizeProvider';
import { colors, type } from '@/theme';

/** A heading inside a screen. The screen's own title is a ScreenHeading. */
export function Heading({ style, ...props }: TextProps & { 'aria-level': 2 | 3 }) {
  const { scale } = useTextSize();
  return <Text role="heading" {...props} style={scaleText([type.title, { color: colors.text }, style], scale)} />;
}

export function Body({ style, ...props }: TextProps) {
  const { scale } = useTextSize();
  return <Text {...props} style={scaleText([type.body, { color: colors.text }, style], scale)} />;
}

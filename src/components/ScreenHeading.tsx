import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, type ComponentRef } from 'react';
import { Text, type TextStyle } from 'react-native';

import { appName } from '@/content/app';
import { scaleText, useTextSize } from '@/db/TextSizeProvider';
import { arrive } from '@/state/arriving';
import { colors, type } from '@/theme';

type ScreenHeadingProps = {
  children: string;
  /** The page's title, when the heading alone wouldn't say where you are. */
  title?: string;
  style?: TextStyle;
};

/** A screen's title. Screen readers start here when the screen opens. Use exactly one per screen. */
export function ScreenHeading({ children, title = children, style }: ScreenHeadingProps) {
  const { scale } = useTextSize();
  const heading = useRef<ComponentRef<typeof Text>>(null);
  useFocusEffect(
    useCallback(() => {
      arrive(`${title} · ${appName}`, heading.current);
    }, [title]),
  );
  return (
    <Text
      ref={heading}
      role="heading"
      aria-level={1}
      tabIndex={-1}
      style={scaleText([type.title, { color: colors.text }, style], scale)}>
      {children}
    </Text>
  );
}

import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme';

import { Button } from './Button';
import { Screen } from './Screen';
import { ScreenHeading } from './ScreenHeading';

const places = {
  you: { href: '/you', label: 'Back to You' },
  welcome: { href: '/welcome', label: 'Back to the welcome' },
} as const;

type SubScreenProps = {
  title: string;
  backTo?: keyof typeof places;
  /** Change this when the screen moves on to another step, so screen readers start again from the heading. */
  moment?: string;
  children: ReactNode;
};

/** A screen opened from You, or from the welcome, with a way back to it. */
export function SubScreen({ title, backTo = 'you', moment, children }: SubScreenProps) {
  const router = useRouter();
  const { href, label } = places[backTo];
  return (
    <Screen>
      <View style={styles.page}>
        <Button look="quiet" label="Back" aria-label={label} onPress={() => router.dismissTo(href)} style={styles.back} />
        <ScreenHeading key={moment}>{title}</ScreenHeading>
        {children}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, gap: spacing.lg },
  back: { alignSelf: 'flex-start' },
});

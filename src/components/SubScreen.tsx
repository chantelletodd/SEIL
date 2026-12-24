import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme';

import { Button } from './Button';
import { Screen } from './Screen';
import { Heading } from './Text';

/** A screen opened from You, with a way back to it. */
export function SubScreen({ title, children }: { title: string; children: ReactNode }) {
  const router = useRouter();
  return (
    <Screen>
      <View style={styles.page}>
        <Button look="quiet" label="Back" aria-label="Back to You" onPress={() => router.dismissTo('/you')} style={styles.back} />
        <Heading>{title}</Heading>
        {children}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, gap: spacing.lg },
  back: { alignSelf: 'flex-start' },
});

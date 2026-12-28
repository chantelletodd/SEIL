import { StyleSheet, View } from 'react-native';

import { Note } from '@/components/Note';
import { StoneRows } from '@/components/StoneRows';
import { SubScreen } from '@/components/SubScreen';
import { Body, Heading } from '@/components/Text';
import { appName, saidLike } from '@/content/app';
import { welcomeCards } from '@/content/welcome';
import { colors, radius, shadows, spacing } from '@/theme';

/** The welcome again, to read. Nothing here changes anything. */
export default function GuideScreen() {
  return (
    <SubScreen title={`How ${appName} works`}>
      <Body style={styles.said}>{appName} is said “{saidLike}”.</Body>
      {welcomeCards.map(({ title, body }) => (
        <Note key={title} title={title}>{body}</Note>
      ))}
      <View style={styles.stones}>
        <Heading aria-level={2} style={styles.title}>Seven stones, seven parts of life</Heading>
        <StoneRows color={colors.text} />
      </View>
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  stones: { padding: spacing.lg, gap: spacing.sm, borderRadius: radius.panel, backgroundColor: colors.surface, boxShadow: shadows.panel },
  said: { color: colors.textMuted },
  title: { fontSize: 24, lineHeight: 30 },
});

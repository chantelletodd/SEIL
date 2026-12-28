import { StyleSheet, View } from 'react-native';

import { Note } from '@/components/Note';
import { SubScreen } from '@/components/SubScreen';
import { Body, Heading } from '@/components/Text';
import { appName } from '@/content/app';
import { useWelcome } from '@/db/WelcomeProvider';
import { usePlace } from '@/state/installed';
import { colors, fonts, radius, shadows, spacing } from '@/theme';

const phones = [
  {
    name: 'iPhone, in Safari',
    steps: [
      'Tap the Share button. If you can’t see it, tap the button beside the address, then Share.',
      'Scroll down and tap Add to Home Screen.',
      'Leave Open as Web App on, then tap Add.',
    ],
  },
  {
    name: 'Android, in Chrome',
    steps: ['Tap the three dots at the top.', 'Tap Install or Add to Home screen.', 'Follow what your phone asks.'],
  },
];

export default function InstallScreen() {
  const { welcomed } = useWelcome();
  const installed = usePlace() === 'home-screen';
  return (
    <SubScreen title="Add to your home screen" backTo={welcomed === false ? 'welcome' : 'you'}>
      {installed ? (
        <Body>You’re already using {appName} from your home screen.</Body>
      ) : (
        <>
          <Body>{appName} opens like an app and works without a connection. What you save is safer there too.</Body>
          {phones.map(({ name, steps }) => (
            <View key={name} style={styles.panel}>
              <Heading aria-level={2} style={styles.name}>{name}</Heading>
              {steps.map((step, index) => (
                <View key={step} style={styles.step}>
                  <Body style={styles.number}>{index + 1}.</Body>
                  <Body style={styles.text}>{step}</Body>
                </View>
              ))}
            </View>
          ))}
          <Note title="Start from the icon">
            {`Open ${appName} from its new icon once while you’re online. Things you save in this browser may not move across, so it’s best to add it before you begin.`}
          </Note>
        </>
      )}
    </SubScreen>
  );
}

const styles = StyleSheet.create({
  panel: { padding: spacing.lg, gap: spacing.sm, borderRadius: radius.panel, backgroundColor: colors.surface, boxShadow: shadows.panel },
  name: { fontSize: 24, lineHeight: 30 },
  step: { flexDirection: 'row', gap: spacing.sm },
  number: { fontFamily: fonts.bodyBold },
  text: { flex: 1, color: colors.textMuted },
});

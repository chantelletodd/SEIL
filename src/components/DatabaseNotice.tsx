import type { ReactNode } from 'react';
import { View } from 'react-native';

import { appName } from '@/content/app';
import { useDatabase } from '@/db/DatabaseProvider';
import { colors, spacing } from '@/theme';

import { Screen } from './Screen';
import { Body } from './Text';
import { ScreenHeading } from './ScreenHeading';

const messages = {
  waiting: {
    title: `${appName} is open in another tab`,
    body: 'Close the other one and this page will carry on by itself.',
  },
  failed: {
    title: 'Your saved things didn’t open',
    body: `Close ${appName} and open it again. If you’re in a private window, try a normal one.`,
  },
};

/** Shows the app, or a calm message when saved data can't be reached. */
export function DatabaseNotice({ children }: { children: ReactNode }) {
  const { status } = useDatabase();
  const message = status === 'waiting' || status === 'failed' ? messages[status] : null;
  return (
    <>
      {/* Hidden, not removed: the router loses its place if its screens are unmounted. */}
      <View style={{ flex: 1, display: message ? 'none' : 'flex' }}>{children}</View>
      {message && <Message {...message} />}
    </>
  );
}

function Message({ title, body }: { title: string; body: string }) {
  return (
    <Screen>
      <ScreenHeading style={{ textAlign: 'center' }}>{title}</ScreenHeading>
      <Body
        role="status"
        style={{ textAlign: 'center', color: colors.textMuted, marginTop: spacing.md }}>
        {body}
      </Body>
    </Screen>
  );
}

import { Redirect } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';

import { AltarTab, SideTab, TabBar } from '@/components/TabBar';
import { OneThingIcon, ProgressIcon } from '@/components/TabIcons';
import { useWelcome } from '@/db/WelcomeProvider';

const HiddenTab = () => null;

export default function TabsLayout() {
  const { welcomed } = useWelcome();
  if (welcomed === false) return <Redirect href="/welcome" />;

  // Unseen until we know, so new people don't glimpse the altar before the welcome.
  return (
    <Tabs style={{ flex: 1, opacity: welcomed ? 1 : 0 }}>
      {/* Tall pages scroll inside their own space instead of pushing the bar off the screen. */}
      <TabSlot style={{ flex: 1, minHeight: 0 }} />
      <TabList asChild>
        <TabBar>
          <TabTrigger name="one-thing" href="/one-thing" asChild>
            <SideTab label="One thing" icon={OneThingIcon} />
          </TabTrigger>
          <TabTrigger name="altar" href="/" asChild>
            <AltarTab />
          </TabTrigger>
          <TabTrigger name="progress" href="/progress" asChild>
            <SideTab label="Progress" icon={ProgressIcon} />
          </TabTrigger>
          {/* Opened by the round button instead, but the bar has to know about it. */}
          <TabTrigger name="you" href="/you" asChild>
            <HiddenTab />
          </TabTrigger>
        </TabBar>
      </TabList>
    </Tabs>
  );
}

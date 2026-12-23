import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';

import { AltarTab, SideTab, TabBar } from '@/components/TabBar';
import { OneThingIcon, ProgressIcon } from '@/components/TabIcons';

export default function TabsLayout() {
  return (
    <Tabs style={{ flex: 1 }}>
      <TabSlot />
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
        </TabBar>
      </TabList>
    </Tabs>
  );
}

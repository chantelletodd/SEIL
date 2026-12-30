import { CormorantGaramond_600SemiBold } from '@expo-google-fonts/cormorant-garamond/600SemiBold';
import { NunitoSans_400Regular } from '@expo-google-fonts/nunito-sans/400Regular';
import { NunitoSans_600SemiBold } from '@expo-google-fonts/nunito-sans/600SemiBold';
import { NunitoSans_700Bold } from '@expo-google-fonts/nunito-sans/700Bold';
import { useFonts } from 'expo-font';
import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DatabaseNotice } from '@/components/DatabaseNotice';
import { DatabaseProvider } from '@/db/DatabaseProvider';
import { FocusProvider } from '@/db/FocusProvider';
import { GoalsProvider } from '@/db/GoalsProvider';
import { HabitsProvider } from '@/db/HabitsProvider';
import { JournalProvider } from '@/db/JournalProvider';
import { ProgressProvider } from '@/db/ProgressProvider';
import { TextSizeProvider } from '@/db/TextSizeProvider';
import { WelcomeProvider } from '@/db/WelcomeProvider';
import { DraftsProvider } from '@/state/DraftsProvider';
import { startOffline } from '@/state/offline';
import { OneThingProvider } from '@/state/OneThingProvider';

export default function RootLayout() {
  const [loaded, error] = useFonts({
    CormorantGaramond_600SemiBold,
    NunitoSans_400Regular,
    NunitoSans_600SemiBold,
    NunitoSans_700Bold,
  });

  useEffect(startOffline, []);

  // If a font fails, carry on with the system font.
  if (!loaded && !error) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <DatabaseProvider>
        <TextSizeProvider>
          <DatabaseNotice>
            <FocusProvider>
              <WelcomeProvider>
                <HabitsProvider>
                  <GoalsProvider>
                    <OneThingProvider>
                      <JournalProvider>
                        <ProgressProvider>
                          <DraftsProvider>
                            <Slot />
                          </DraftsProvider>
                        </ProgressProvider>
                      </JournalProvider>
                    </OneThingProvider>
                  </GoalsProvider>
                </HabitsProvider>
              </WelcomeProvider>
            </FocusProvider>
          </DatabaseNotice>
        </TextSizeProvider>
      </DatabaseProvider>
    </SafeAreaProvider>
  );
}

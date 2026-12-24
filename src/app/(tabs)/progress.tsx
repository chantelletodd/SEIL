import { View } from 'react-native';

import { Screen } from '@/components/Screen';
import { Heading } from '@/components/Text';
import { YouButton } from '@/components/YouButton';

export default function ProgressScreen() {
  return (
    <Screen>
      <View>
        <Heading style={{ textAlign: 'center' }}>Progress</Heading>
        <YouButton />
      </View>
    </Screen>
  );
}

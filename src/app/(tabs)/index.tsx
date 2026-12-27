import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Altar } from '@/components/Altar';
import { Button } from '@/components/Button';
import { CheckIn } from '@/components/CheckIn';
import { Screen } from '@/components/Screen';
import { StonesGuide } from '@/components/StonesGuide';
import { Body, Heading } from '@/components/Text';
import { YouButton } from '@/components/YouButton';
import { useFocus } from '@/db/FocusProvider';
import { useCheckIn } from '@/db/useCheckIn';
import { colors, fonts, minTapTarget, shadows } from '@/theme';

export default function AltarScreen() {
  const router = useRouter();
  const { focus } = useFocus();
  const checkIn = useCheckIn();
  const [guideOpen, setGuideOpen] = useState(false);

  // Nothing is drawn until the saved choice has loaded, so the wrong altar never flashes up.
  return (
    <Screen
      overlay={
        checkIn.asking && (
          <CheckIn
            onKeep={checkIn.answer}
            onChange={() => {
              checkIn.answer();
              router.push('/focus');
            }}
          />
        )
      }>
      <View>
        <Heading style={styles.title}>Your altar</Heading>
        <Pressable
          role="button"
          aria-label="About the stones"
          style={styles.guideButton}
          onPress={() => setGuideOpen(true)}>
          <Body style={styles.guideText}>?</Body>
        </Pressable>
        <YouButton />
      </View>
      {focus && (
        <>
          <Button
            look="link"
            color={colors.textMuted}
            style={styles.change}
            label={focus.length > 0 ? 'Change your focus' : 'Choose a focus, if you like'}
            onPress={() => router.push('/focus')}
          />
          <Altar focus={focus} />
          <Button style={styles.main} label="Do one small thing" onPress={() => router.navigate('/one-thing')} />
        </>
      )}
      <StonesGuide
        visible={guideOpen}
        onClose={() => setGuideOpen(false)}
        onChangeFocus={() => {
          setGuideOpen(false);
          router.push('/focus');
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { textAlign: 'center', marginHorizontal: minTapTarget, marginVertical: 5 },
  change: { marginTop: -2, marginBottom: 2 },
  main: { minHeight: 56, borderRadius: 28, marginTop: 28 },
  guideButton: {
    position: 'absolute',
    left: 0,
    top: -4,
    width: minTapTarget,
    height: minTapTarget,
    borderRadius: minTapTarget / 2,
    borderWidth: 1,
    borderColor: colors.outline,
    backgroundColor: colors.surface,
    boxShadow: shadows.panel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideText: { fontFamily: fonts.bodyBold, fontSize: 18 },
});

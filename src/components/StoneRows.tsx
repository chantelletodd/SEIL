import { StyleSheet, Text, View } from 'react-native';

import { crystals } from '@/content/crystals';
import { colors, fonts } from '@/theme';

import { Body } from './Text';

/** The seven stones and what each one stands for. */
export function StoneRows({ color }: { color: string }) {
  return crystals.map((crystal) => (
    <View key={crystal.id} style={styles.row}>
      <View style={[styles.dot, { backgroundColor: crystal.color }]} />
      <Body style={[styles.name, { color }]}>
        <Text style={styles.bold}>{crystal.stone}</Text> · {crystal.area}
      </Body>
    </View>
  ));
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 30 },
  dot: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: colors.outline },
  name: { flex: 1 },
  bold: { fontFamily: fonts.bodyBold },
});

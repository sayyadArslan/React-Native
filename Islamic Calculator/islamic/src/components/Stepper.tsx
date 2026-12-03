import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../constants/theme';

type Props = { label: string; value: number; onChange: (n: number) => void; min?: number; max?: number };

export default function Stepper({ label, value, onChange, min = 0, max = 30 }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.ctrl}>
        <Pressable style={styles.btn} onPress={() => onChange(Math.max(min, value - 1))}>
          <Text style={styles.btnText}>−</Text>
        </Pressable>
        <Text style={styles.value}>{value}</Text>
        <Pressable style={styles.btn} onPress={() => onChange(Math.min(max, value + 1))}>
          <Text style={styles.btnText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontSize: 15, fontWeight: '600', color: colors.text },
  ctrl: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  btn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center',
  },
  btnText: { fontSize: 20, fontWeight: '700', color: colors.primary },
  value: { fontSize: 17, fontWeight: '700', minWidth: 24, textAlign: 'center', color: colors.text },
});
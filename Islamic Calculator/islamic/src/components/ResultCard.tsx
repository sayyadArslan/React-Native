import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../constants/theme';

type Props = {
  rows?: { label: string; value: string }[];
  totalLabel: string;
  totalValue: string;
};

export default function ResultCard({ rows = [], totalLabel, totalValue }: Props) {
  return (
    <View style={styles.card}>
      {rows.map((r) => (
        <View key={r.label} style={styles.row}>
          <Text style={styles.rowLabel}>{r.label}</Text>
          <Text style={styles.rowValue}>{r.value}</Text>
        </View>
      ))}
      {rows.length > 0 && <View style={styles.divider} />}
      <Text style={styles.totalLabel}>{totalLabel}</Text>
      <Text style={styles.totalValue}>{totalValue}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.primary, borderRadius: radius.lg, padding: 18, gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  rowLabel: { color: '#CFEDE8', fontSize: 14 },
  rowValue: { color: '#fff', fontSize: 14, fontWeight: '600' },
  divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.25)', marginVertical: 4 },
  totalLabel: { color: '#CFEDE8', fontSize: 13, fontWeight: '600' },
  totalValue: { color: '#fff', fontSize: 28, fontWeight: '800' },
});
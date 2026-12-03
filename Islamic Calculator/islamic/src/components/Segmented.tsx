import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../constants/theme';

type Props = {
  options: { label: string; value: string }[];
  value: string;
  onChange: (v: string) => void;
};

export default function Segmented({ options, value, onChange }: Props) {
  return (
    <View style={styles.wrap}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={[styles.item, active && styles.active]}
          >
            <Text style={[styles.text, active && { color: '#fff' }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: 4,
    gap: 4,
  },
  item: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: radius.sm },
  active: { backgroundColor: colors.primary },
  text: { fontWeight: '700', color: colors.primary, fontSize: 14 },
});
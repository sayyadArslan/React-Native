import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useStore } from '../hooks/useStore';

export function Chips({ items, value, onChange }: { items: string[]; value: string; onChange: (v: string) => void }) {
  const { theme, tap } = useStore();
  return (
    <View style={s.chips}>
      {items.map((i) => (
        <Pressable key={i} onPress={() => { tap(); onChange(i); }}
          style={[s.chip, { backgroundColor: i === value ? theme.accent : theme.card }]}>
          <Text style={{ color: i === value ? theme.onAccent : theme.text, fontWeight: '600' }}>{i}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const { theme } = useStore();
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: theme.muted }}>{label}</Text>
      <TextInput value={value} keyboardType="numbers-and-punctuation" placeholder="0"
        placeholderTextColor={theme.muted}
        onChangeText={(v) => onChange(v.replace(',', '.').replace(/[^\d.-]/g, ''))}
        style={[s.input, { backgroundColor: theme.card, color: theme.text }]} />
    </View>
  );
}

const s = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20 },
  input: { fontSize: 24, padding: 14, borderRadius: 14 },
});
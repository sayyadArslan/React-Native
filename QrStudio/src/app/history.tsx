import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { describe, ResultSheet } from '../components/result-sheet';
import { useAppTheme } from '../hooks/use-app-theme';
import { clearHistory, getHistory, removeScan, Scan } from '../hooks/use-history';

export default function History() {
  const { c } = useAppTheme();
  const [list, setList] = useState<Scan[]>([]);
  const [selected, setSelected] = useState<Scan | null>(null);
  const load = useCallback(() => { getHistory().then(setList); }, []);
  useFocusEffect(load);
  const clear = () =>
    Alert.alert('Delete all history?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete all', style: 'destructive', onPress: () => clearHistory().then(load) },
    ]);
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <FlatList
        data={list}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        ListHeaderComponent={list.length ? <Text onPress={clear} style={{ color: c.danger, alignSelf: 'flex-end', padding: 6 }}>Delete all</Text> : null}
        ListEmptyComponent={<Text style={{ color: c.muted, textAlign: 'center', marginTop: 80 }}>No scans yet. Scan a code and it will show here.</Text>}
        renderItem={({ item }) => (
          <Pressable onPress={() => setSelected(item)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 16, backgroundColor: c.card, transform: [{ scale: pressed ? 0.98 : 1 }] })}>
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={{ color: c.text, fontSize: 16 }}>{item.data}</Text>
              <Text style={{ color: c.muted, marginTop: 4 }}>{describe(item)}, {new Date(item.time).toLocaleString()}</Text>
            </View>
            <Pressable hitSlop={12} accessibilityLabel="Delete scan" onPress={() => removeScan(item.id).then(load)}>
              <Ionicons name="trash-outline" size={20} color={c.danger} />
            </Pressable>
          </Pressable>
        )}
      />
      <ResultSheet scan={selected} onClose={() => setSelected(null)} />
    </View>
  );
}
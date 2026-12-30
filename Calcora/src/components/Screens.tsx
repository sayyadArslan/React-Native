import { router } from 'expo-router';
import { Alert, FlatList, Pressable, Switch, Text, View } from 'react-native';
import { Mode } from '../constants/calc';
import { useStore } from '../hooks/useStore';
import { Chips } from './ui';

function useConfirmClear() {
  const { clear } = useStore();
  return () => Alert.alert('Clear history?', 'All saved calculations will be deleted.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Clear', style: 'destructive', onPress: clear },
  ]);
}

export function History({ onReuse }: { onReuse: (result: string) => void }) {
  const { theme, history, remove, tap } = useStore();
  const confirmClear = useConfirmClear();
  return (
    <FlatList
      data={history}
      keyExtractor={(i) => i.id}
      contentContainerStyle={{ gap: 10 }}
      ListEmptyComponent={<Text style={{ color: theme.muted, textAlign: 'center', marginTop: 60 }}>No history yet. Your calculations will appear here.</Text>}
      ListHeaderComponent={history.length ? (
        <Pressable onPress={confirmClear} style={{ alignSelf: 'flex-end', padding: 8 }}>
          <Text style={{ color: theme.danger, fontWeight: '600' }}>Clear all</Text>
        </Pressable>
      ) : null}
      renderItem={({ item, index }) => (
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.card, borderRadius: 16, borderLeftWidth: 5, borderLeftColor: theme.multi[index % 5] ?? theme.accent }}>
          <Pressable style={{ flex: 1, padding: 16 }} onPress={() => { tap(); onReuse(item.result.replace('%', '')); }}>
            <Text style={{ color: theme.muted }}>{item.expr}</Text>
            <Text style={{ color: theme.text, fontSize: 26, fontWeight: '600' }}>{item.result}</Text>
          </Pressable>
          <Pressable onPress={() => remove(item.id)} style={{ padding: 18 }} accessibilityLabel="Delete">
            <Text style={{ color: theme.danger, fontSize: 18 }}>✕</Text>
          </Pressable>
        </View>
      )}
    />
  );
}

export function Settings() {
  const { theme, mode, setMode, haptics, setHaptics } = useStore();
  const confirmClear = useConfirmClear();
  const row = { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: theme.card, padding: 16, borderRadius: 16, minHeight: 64 } as const;
  const text = { color: theme.text, fontSize: 17 };
  return (
    <View style={{ gap: 12 }}>
      <Text style={text}>Theme</Text>
      <Chips items={['Colorful', 'Dark', 'Light']} value={mode[0].toUpperCase() + mode.slice(1)}
        onChange={(v) => setMode(v.toLowerCase() as Mode)} />
      <View style={row}>
        <Text style={text}>Haptic feedback</Text>
        <Switch value={haptics} onValueChange={setHaptics} trackColor={{ true: theme.accent }} />
      </View>
      <Pressable style={row} onPress={confirmClear}>
        <Text style={[text, { color: theme.danger }]}>Clear history</Text>
      </Pressable>
      <Pressable style={row} onPress={() => router.push('/privacy')}>
        <Text style={text}>Privacy policy</Text>
        <Text style={text}>›</Text>
      </Pressable>
    </View>
  );
}
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { Stack, useRouter } from 'expo-router';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { IconButton } from '../components/Controls';
import { Fonts } from '../constants/theme';
import { useCalculator } from '../hooks/useCalculator';
import { useHistory } from '../hooks/useHistory';
import { useSettings } from '../hooks/useSettings';
import { formatExpression, formatNumber } from '../utils/math';

const pad = (n: number) => String(n).padStart(2, '0');
function when(ts: number) {
  const d = new Date(ts);
  const today = new Date();
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return d.toDateString() === today.toDateString() ? `Today, ${time}` : `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}, ${time}`;
}

export default function HistoryScreen() {
  const router = useRouter();
  const { items, remove, clear } = useHistory();
  const { colors, settings } = useSettings();
  const { press } = useCalculator();
  const fmt = (n: number) => formatNumber(n, { grouping: settings.grouping, precision: settings.precision });

  const confirmClear = () =>
    Alert.alert('Clear history?', 'All saved calculations will be deleted.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clear },
    ]);

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () =>
            items.length ? <IconButton label="Clear history" icon="trash-outline" color={colors.danger} onPress={confirmClear} /> : null,
        }}
      />
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={[styles.list, !items.length && { flex: 1 }]}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.fnKey }]}>
              <Ionicons name="time-outline" size={34} color={colors.fnKeyText} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No calculations yet</Text>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>Press = on the calculator and your results will be saved here.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              press({ type: 'load', value: item.result });
              router.back();
            }}
            onLongPress={async () => {
              await Clipboard.setStringAsync(String(item.result));
              Alert.alert('Copied', fmt(item.result));
            }}
            style={({ pressed }) => [styles.card, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.8 : 1 }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.time, { color: colors.textMuted }]}>{when(item.createdAt)}</Text>
              <Text style={[styles.expr, { color: colors.textMuted }]} numberOfLines={2}>
                {formatExpression(item.expression, settings.grouping)}
              </Text>
              <Text style={[styles.result, { color: colors.text }]} numberOfLines={1} adjustsFontSizeToFit>
                = {fmt(item.result)}
              </Text>
            </View>
            <IconButton label="Delete entry" icon="close" size={20} onPress={() => remove(item.id)} />
          </Pressable>
        )}
        ListFooterComponent={
          items.length ? <Text style={[styles.hint, { color: colors.textMuted }]}>Tap to use a result · long press to copy</Text> : null
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: { padding: 16 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 18, borderWidth: 1, gap: 8 },
  time: { fontFamily: Fonts.regular, fontSize: 12, marginBottom: 4 },
  expr: { fontFamily: Fonts.regular, fontSize: 16 },
  result: { fontFamily: Fonts.semibold, fontSize: 26, marginTop: 2 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 32 },
  emptyIcon: { width: 72, height: 72, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  emptyTitle: { fontFamily: Fonts.semibold, fontSize: 18 },
  emptyText: { fontFamily: Fonts.regular, fontSize: 15, textAlign: 'center', lineHeight: 22 },
  hint: { fontFamily: Fonts.regular, fontSize: 13, textAlign: 'center', marginTop: 16 },
});
import { Ionicons } from '@expo/vector-icons';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import PrimaryButton from '../components/PrimaryButton';
import { colors, radius } from '../constants/theme';
import { useHistory } from '../hooks/useHistory';

export default function History() {
  const { items, remove, clear } = useHistory();

  const confirmClear = () =>
    Alert.alert('Delete all?', 'Saari history delete ho jayegi.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: clear },
    ]);

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 48 }}
      data={items}
      keyExtractor={(i) => i.id}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Ionicons name="time-outline" size={48} color={colors.muted} />
          <Text style={{ color: colors.muted, marginTop: 8 }}>Abhi koi saved result nahi hai.</Text>
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={styles.head}>
            <View style={{ flex: 1 }}>
              <Text style={styles.type}>{item.type}</Text>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.date}>{new Date(item.date).toLocaleString()}</Text>
            </View>
            <Pressable onPress={() => remove(item.id)} hitSlop={10}>
              <Ionicons name="trash-outline" size={22} color={colors.danger} />
            </Pressable>
          </View>
          {item.lines.map((l, idx) => (
            <Text key={idx} style={styles.line}>{l}</Text>
          ))}
        </View>
      )}
      ListFooterComponent={
        items.length > 0 ? <PrimaryButton title="Delete All History" variant="danger" onPress={confirmClear} /> : null
      }
    />
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', marginTop: 80 },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 16, gap: 6 },
  head: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6 },
  type: { color: colors.primary, fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  date: { fontSize: 12, color: colors.muted },
  line: { fontSize: 14, color: colors.text },
});
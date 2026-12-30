import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, makeCard, PRIORITY, shadow } from '../../constants/taskora';
import { Task, useTasks, useTheme } from '../../lib/store';

const VIEWS = ['Today', 'Upcoming', 'Completed', 'All'] as const;

export default function Home() {
  const { tasks, save, ready } = useTasks();
  const [view, setView] = useState<(typeof VIEWS)[number]>('Today');
  const top = useSafeAreaInsets().top;
  const C = useTheme();
  const s = styles(C);

  const end = new Date(); end.setHours(23, 59, 59, 999);
  const match = (t: Task) =>
    view === 'All' ? true :
    view === 'Completed' ? t.done :
    !t.done && (view === 'Today' ? new Date(t.due) <= end : new Date(t.due) > end);
  const list = tasks.filter(match).sort((a, b) => Number(a.done) - Number(b.done) || a.due.localeCompare(b.due));
  const pending = tasks.filter((t) => !t.done).length;

  return (
    <View style={[s.screen, { paddingTop: top + 12 }]}>
      <View style={s.header}>
        <View>
          <Text style={s.brand}>Taskora</Text>
          <Text style={s.muted}>Plan Your Day. Get Things Done.</Text>
        </View>
      </View>
      <View style={s.hero}>
        <Text style={s.heroNum}>{pending}</Text>
        <Text style={s.heroText}>{pending === 1 ? 'task' : 'tasks'} left to finish</Text>
      </View>
      <View style={s.filters}>
        {VIEWS.map((v) => (
          <Pressable key={v} onPress={() => setView(v)} style={[s.filter, view === v && { backgroundColor: C.primary }]}>
            <Text numberOfLines={1} style={[s.filterText, view === v && { color: '#fff' }]}>{v === 'All' ? 'All tasks' : v}</Text>
          </Pressable>
        ))}
      </View>
      <FlatList
        data={list}
        keyExtractor={(t) => t.id}
        contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 100 }}
        ListEmptyComponent={ready ? <Text style={s.empty}>No tasks here. Tap + to add one.</Text> : null}
        renderItem={({ item: t }) => (
          <Pressable style={s.item} onPress={() => router.push({ pathname: '/task', params: { id: t.id } })}>
            <Pressable hitSlop={12} accessibilityLabel="Toggle completed" onPress={() => save({ ...t, done: !t.done, doneAt: t.done ? undefined : new Date().toISOString() })}>
              <Ionicons name={t.done ? 'checkmark-circle' : 'ellipse-outline'} size={28} color={t.done ? C.success : C.lavender} />
            </Pressable>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={[s.title, t.done && s.done]}>{t.title}</Text>
              {!!t.description && <Text numberOfLines={1} style={s.muted}>{t.description}</Text>}
              <Text style={s.muted}>
                <Text style={{ color: PRIORITY[t.priority], fontWeight: '700' }}>{t.priority}</Text>
                {'   '}{t.label}{t.label ? '   ' : ''}{new Date(t.due).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}
              </Text>
            </View>
          </Pressable>
        )}
      />
      <Pressable style={s.fab} accessibilityLabel="Add task" onPress={() => router.push('/task')}>
        <Ionicons name="add" size={32} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = (C: Colors) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20 },
  check: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: C.lavender },
  checked: { backgroundColor: C.success, borderColor: C.success },
  fabText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  brand: { fontSize: 26, fontWeight: '800', color: C.text },
  muted: { fontSize: 13, color: C.muted },
  hero: { margin: 20, marginBottom: 16, padding: 20, borderRadius: 20, backgroundColor: C.primary, flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  heroNum: { fontSize: 40, fontWeight: '800', color: '#fff' },
  heroText: { fontSize: 16, color: '#fff' },
  filters: { flexDirection: 'row', paddingHorizontal: 20, gap: 6 },
  filter: { flexGrow: 1, paddingVertical: 9, paddingHorizontal: 8, borderRadius: 12, backgroundColor: C.card, alignItems: 'center' },
  filterText: { fontSize: 12, fontWeight: '600', color: C.text },
  item: { ...makeCard(C), flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontSize: 16, fontWeight: '600', color: C.text },
  done: { textDecorationLine: 'line-through', color: C.muted },
  empty: { textAlign: 'center', marginTop: 40, color: C.muted },
  fab: { position: 'absolute', right: 20, bottom: 20, width: 60, height: 60, borderRadius: 20, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', ...shadow },
});
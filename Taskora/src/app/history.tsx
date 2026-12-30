import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { SectionList, Text, View } from 'react-native';
import { makeCard, PRIORITY } from '../constants/taskora';
import { Task, useTasks, useTheme } from '../lib/store';

export default function History() {
  const { tasks } = useTasks();
  const C = useTheme();

  const done = tasks.filter((t) => t.done).sort((a, b) => (b.doneAt ?? '').localeCompare(a.doneAt ?? ''));
  const groups: Record<string, Task[]> = {};
  done.forEach((t) => {
    const day = t.doneAt ? new Date(t.doneAt).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : 'Earlier';
    (groups[day] ??= []).push(t);
  });
  const sections = Object.entries(groups).map(([title, data]) => ({ title, data }));

  return (
    <>
      <Stack.Screen options={{ title: 'Task history' }} />
      <SectionList
        sections={sections}
        keyExtractor={(t) => t.id}
        style={{ backgroundColor: C.bg }}
        contentContainerStyle={{ padding: 20, gap: 10, paddingBottom: 40 }}
        ListHeaderComponent={
          <View style={[makeCard(C), { flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
            <Ionicons name="trophy-outline" size={30} color={C.primary} />
            <Text style={{ fontSize: 17, fontWeight: '700', color: C.text }}>{done.length} completed {done.length === 1 ? 'task' : 'tasks'}</Text>
          </View>
        }
        ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 40, color: C.muted }}>Completed tasks will appear here.</Text>}
        renderSectionHeader={({ section }) => (
          <Text style={{ fontWeight: '700', color: C.muted, backgroundColor: C.bg, paddingVertical: 6 }}>{section.title}</Text>
        )}
        renderItem={({ item: t }) => (
          <View style={[makeCard(C), { flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
            <Ionicons name="checkmark-circle" size={26} color={C.success} />
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={{ fontSize: 16, fontWeight: '600', color: C.text }}>{t.title}</Text>
              <Text style={{ fontSize: 13, color: C.muted }}>
                <Text style={{ color: PRIORITY[t.priority], fontWeight: '700' }}>{t.priority}</Text>
                {t.label ? `   ${t.label}` : ''}
                {t.doneAt ? `   ${new Date(t.doneAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : ''}
              </Text>
            </View>
          </View>
        )}
      />
    </>
  );
}
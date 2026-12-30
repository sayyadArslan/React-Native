import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Colors, Priority, PRIORITY } from '../constants/taskora';
import { useTasks, useTheme } from '../lib/store';

export default function TaskForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { tasks, labels, save, removeWhere, addLabel } = useTasks();
  const C = useTheme();
  const s = styles(C);
  const old = tasks.find((t) => t.id === id);

  const [title, setTitle] = useState(old?.title ?? '');
  const [description, setDescription] = useState(old?.description ?? '');
  const [priority, setPriority] = useState<Priority>(old?.priority ?? 'Medium');
  const [label, setLabel] = useState(old?.label ?? 'Personal');
  const [custom, setCustom] = useState('');
  const [due, setDue] = useState(() => (old ? new Date(old.due) : new Date(Date.now() + 3600000)));
  const [picker, setPicker] = useState<'date' | 'time' | null>(null);

  const chip = (text: string, on: boolean, press: () => void, color = C.primary) => (
    <Pressable key={text} onPress={press} style={[s.chip, on && { backgroundColor: color }]}>
      <Text style={{ color: on ? '#fff' : C.text, fontWeight: '600' }}>{text}</Text>
    </Pressable>
  );

  const submit = () => {
    if (!title.trim()) return Alert.alert('Add a title', 'Write what you need to do.');
    save({
      id: old?.id ?? Date.now().toString(36), done: old?.done ?? false, doneAt: old?.doneAt,
      title: title.trim(), description: description.trim(), priority, label, due: due.toISOString(),
    });
    router.back();
  };
  const remove = () =>
    Alert.alert('Delete task?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { removeWhere((t) => t.id === id); router.back(); } },
    ]);
  const newLabel = () => {
    const name = custom.trim();
    if (!name) return;
    addLabel(name); setLabel(name); setCustom('');
  };

  return (
    <ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled">
      <TextInput style={s.input} placeholder="Task title" placeholderTextColor={C.muted} value={title} onChangeText={setTitle} />
      <TextInput style={[s.input, { minHeight: 90, textAlignVertical: 'top' }]} multiline placeholder="Description (optional)" placeholderTextColor={C.muted} value={description} onChangeText={setDescription} />

      <Text style={s.head}>Priority</Text>
      <View style={s.row}>{(Object.keys(PRIORITY) as Priority[]).map((p) => chip(p, p === priority, () => setPriority(p), PRIORITY[p]))}</View>

      <Text style={s.head}>Label</Text>
      <View style={s.row}>{labels.map((l) => chip(l, l === label, () => setLabel(l === label ? '' : l)))}</View>
      <TextInput style={s.input} placeholder="New label, then press done" placeholderTextColor={C.muted} value={custom} onChangeText={setCustom} onSubmitEditing={newLabel} returnKeyType="done" />

      <Text style={s.head}>Due date and time</Text>
      <View style={s.row}>
        {chip(due.toLocaleDateString(), false, () => setPicker('date'))}
        {chip(due.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), false, () => setPicker('time'))}
      </View>
      {picker && (
        <DateTimePicker themeVariant={C.dark ? 'dark' : 'light'} value={due} mode={picker} display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(e, d) => { if (Platform.OS !== 'ios') setPicker(null); if (e.type !== 'dismissed' && d) setDue(d); }} />
      )}

      <Pressable style={s.button} onPress={submit}><Ionicons name="checkmark" size={20} color="#fff" /><Text style={s.buttonText}>Save task</Text></Pressable>
      {old && <Pressable onPress={remove}><Text style={s.delete}>Delete task</Text></Pressable>}
    </ScrollView>
  );
}

const styles = (C: Colors) => StyleSheet.create({
  wrap: { padding: 20, gap: 12, paddingBottom: 60 },
  input: { backgroundColor: C.card, borderRadius: 16, padding: 16, fontSize: 16, color: C.text },
  head: { fontSize: 15, fontWeight: '700', color: C.text, marginTop: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, backgroundColor: C.card },
  button: { flexDirection: 'row', justifyContent: 'center', gap: 8, backgroundColor: C.primary, padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  delete: { color: C.danger, textAlign: 'center', padding: 12, fontWeight: '600' },
});
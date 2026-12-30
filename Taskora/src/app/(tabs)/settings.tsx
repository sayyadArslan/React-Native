import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Accent, ACCENTS, makeCard, Mode } from '../../constants/taskora';
import { useTasks, useTheme } from '../../lib/store';

type Icon = keyof typeof Ionicons.glyphMap;
const MODES: [Mode, Icon][] = [['System', 'phone-portrait-outline'], ['Light', 'sunny-outline'], ['Dark', 'moon-outline']];
const confirm = (title: string, action: () => void) =>
  Alert.alert(title, 'This cannot be undone.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: action }]);

export default function Settings() {
  const { labels, removeLabel, removeWhere, mode, accent, setTheme } = useTasks();
  const C = useTheme();
  const top = useSafeAreaInsets().top;
  const head = { fontSize: 15, fontWeight: '700', color: C.muted, marginTop: 8 } as const;

  const row = (icon: Icon, text: string, onPress: () => void, color = C.primary) => (
    <Pressable key={text} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 }}>
      <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: color + '22', alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={{ flex: 1, fontSize: 16, color: C.text }}>{text}</Text>
      <Ionicons name="chevron-forward" size={18} color={C.muted} />
    </Pressable>
  );

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: top + 16, gap: 12 }}>
      <Text style={{ fontSize: 28, fontWeight: '800', color: C.text }}>Settings</Text>

      <Text style={head}>Appearance</Text>
      <View style={[makeCard(C), { flexDirection: 'row', gap: 8 }]}>
        {MODES.map(([m, icon]) => (
          <Pressable key={m} onPress={() => setTheme({ mode: m })} style={{ flex: 1, alignItems: 'center', gap: 4, padding: 10, borderRadius: 12, backgroundColor: mode === m ? C.primary : C.bg }}>
            <Ionicons name={icon} size={22} color={mode === m ? '#fff' : C.text} />
            <Text style={{ color: mode === m ? '#fff' : C.text, fontWeight: '600' }}>{m}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={head}>Theme color</Text>
      <View style={[makeCard(C), { flexDirection: 'row', justifyContent: 'space-between' }]}>
        {(Object.keys(ACCENTS) as Accent[]).map((a) => (
          <Pressable key={a} accessibilityLabel={a} onPress={() => setTheme({ accent: a })} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: ACCENTS[a][0], alignItems: 'center', justifyContent: 'center' }}>
            {accent === a && <Ionicons name="checkmark" size={24} color="#fff" />}
          </Pressable>
        ))}
      </View>

      <Text style={head}>General</Text>
      <View style={makeCard(C)}>
        {row('time-outline', 'Task history', () => router.push('/history'))}
        {row('shield-checkmark-outline', 'Privacy policy', () => router.push('/privacy'))}
      </View>

      <Text style={head}>Labels (tap to delete)</Text>
      <View style={makeCard(C)}>
        {labels.map((l) => row('pricetag-outline', l, () => confirm(`Delete label "${l}"?`, () => removeLabel(l))))}
        {!labels.length && <Text style={{ color: C.muted }}>Add a label from the task screen.</Text>}
      </View>

      <Text style={head}>Your data</Text>
      <View style={makeCard(C)}>
        {row('checkmark-done-outline', 'Clear completed tasks', () => confirm('Delete completed tasks and their history?', () => removeWhere((t) => t.done)), C.warn)}
        {row('trash-outline', 'Delete all tasks', () => confirm('Delete all tasks?', () => removeWhere(() => true)), C.danger)}
      </View>
    </ScrollView>
  );
}
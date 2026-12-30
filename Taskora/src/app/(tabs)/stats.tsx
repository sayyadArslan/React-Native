import { Ionicons } from '@expo/vector-icons';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { makeCard, PRIORITY, Priority } from '../../constants/taskora';
import { useTasks, useTheme } from '../../lib/store';

export default function Stats() {
  const { tasks, labels } = useTasks();
  const C = useTheme();
  const top = useSafeAreaInsets().top;
  const done = tasks.filter((t) => t.done).length;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const R = 70, LEN = 2 * Math.PI * R;

  const week = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(); day.setDate(day.getDate() - 6 + i);
    const count = tasks.filter((t) => t.done && t.doneAt && new Date(t.doneAt).toDateString() === day.toDateString()).length;
    return { name: day.toLocaleDateString([], { weekday: 'short' }), count };
  });
  const max = Math.max(1, ...week.map((d) => d.count));
  const heading = { fontSize: 17, fontWeight: '700', color: C.text } as const;

  const bar = (name: string, total: number, finished: number, color: string) => (
    <View key={name} style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ color: C.text }}>{name}</Text>
        <Text style={{ color: C.muted }}>{finished} of {total} done</Text>
      </View>
      <View style={{ height: 10, borderRadius: 5, backgroundColor: C.bg }}>
        <View style={{ height: 10, borderRadius: 5, backgroundColor: color, width: `${total ? (finished / total) * 100 : 0}%` }} />
      </View>
    </View>
  );
  const summary = [
    ['list-outline', 'Total', tasks.length, C.primary],
    ['checkmark-circle-outline', 'Completed', done, C.success],
    ['time-outline', 'Pending', tasks.length - done, C.warn],
  ] as const;

  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: top + 16, gap: 12 }}>
      <Text style={{ fontSize: 28, fontWeight: '800', color: C.text }}>Statistics</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {summary.map(([icon, name, value, color]) => (
          <View key={name} style={[makeCard(C), { flex: 1, alignItems: 'center', gap: 4, paddingHorizontal: 6 }]}>
            <Ionicons name={icon} size={24} color={color} />
            <Text style={{ fontSize: 24, fontWeight: '800', color: C.text }}>{value}</Text>
            <Text style={{ fontSize: 12, color: C.muted }}>{name}</Text>
          </View>
        ))}
      </View>

      <View style={[makeCard(C), { alignItems: 'center', gap: 12 }]}>
        <Text style={heading}>Completion</Text>
        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={170} height={170}>
            <Circle cx={85} cy={85} r={R} stroke={C.bg} strokeWidth={18} fill="none" />
            {percent > 0 && <Circle cx={85} cy={85} r={R} stroke={C.primary} strokeWidth={18} fill="none" strokeLinecap="round"
              strokeDasharray={`${LEN} ${LEN}`} strokeDashoffset={LEN * (1 - percent / 100)} rotation={-90} origin="85, 85" />}
          </Svg>
          <Text style={{ position: 'absolute', fontSize: 34, fontWeight: '800', color: C.text }}>{percent}%</Text>
        </View>
      </View>

      <View style={[makeCard(C), { gap: 12 }]}>
        <Text style={heading}>Completed in last 7 days</Text>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 160, gap: 8 }}>
          {week.map((d) => (
            <View key={d.name} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
              <Text style={{ color: C.text, fontSize: 12 }}>{d.count}</Text>
              <View style={{ width: '100%', height: 4 + (d.count / max) * 110, borderRadius: 6, backgroundColor: d.count ? C.primary : C.bg }} />
              <Text style={{ color: C.muted, fontSize: 12 }}>{d.name}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={[makeCard(C), { gap: 12 }]}>
        <Text style={heading}>By priority</Text>
        {(Object.keys(PRIORITY) as Priority[]).map((p) => {
          const list = tasks.filter((t) => t.priority === p);
          return bar(p, list.length, list.filter((t) => t.done).length, PRIORITY[p]);
        })}
      </View>

      <View style={[makeCard(C), { gap: 12 }]}>
        <Text style={heading}>By label</Text>
        {labels.map((l) => {
          const list = tasks.filter((t) => t.label === l);
          return bar(l, list.length, list.filter((t) => t.done).length, C.primary);
        })}
      </View>
    </ScrollView>
  );
}
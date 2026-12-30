import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { FindOptions } from './CodeEditor';
import { Colors, Radius } from '@/constants/theme';

type Props = { matches: number | null; onFind: (o: FindOptions) => void; onClose: () => void };

export function FindBar({ matches, onFind, onClose }: Props) {
  const [search, setSearch] = useState('');
  const [replace, setReplace] = useState('');
  const [cs, setCs] = useState(false);
  const first = useRef(true);

  const run = (action: FindOptions['action'], over?: Partial<FindOptions>) =>
    onFind({ action, search, replace, caseSensitive: cs, ...over });

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    run('update');
  }, [search, cs]); // eslint-disable-line react-hooks/exhaustive-deps

  const Btn = ({ icon, label, onPress, active }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; active?: boolean }) => (
    <Pressable accessibilityLabel={label} onPress={onPress} style={[s.btn, active && { backgroundColor: Colors.text }]}>
      <Ionicons name={icon} size={18} color={active ? Colors.inverse : Colors.text} />
    </Pressable>
  );

  return (
    <View style={s.wrap}>
      <View style={s.row}>
        <TextInput value={search} onChangeText={setSearch} placeholder="Find" placeholderTextColor={Colors.dim} autoCapitalize="none" autoCorrect={false} style={s.input} onSubmitEditing={() => run('next')} />
        <Text style={s.count}>{search ? (matches ?? 0) : ''}</Text>
        <Pressable accessibilityLabel="Match case" onPress={() => setCs(!cs)} style={[s.btn, cs && { backgroundColor: Colors.text }]}>
          <Text style={{ color: cs ? Colors.inverse : Colors.text, fontWeight: '700' }}>Aa</Text>
        </Pressable>
        <Btn icon="chevron-up" label="Previous" onPress={() => run('prev')} />
        <Btn icon="chevron-down" label="Next" onPress={() => run('next')} />
        <Btn icon="close" label="Close find" onPress={onClose} />
      </View>
      <View style={s.row}>
        <TextInput value={replace} onChangeText={setReplace} placeholder="Replace with" placeholderTextColor={Colors.dim} autoCapitalize="none" autoCorrect={false} style={s.input} />
        <Pressable style={s.text} onPress={() => run('replace')}><Text style={s.textLabel}>Replace</Text></Pressable>
        <Pressable style={s.text} onPress={() => run('replaceAll')}><Text style={s.textLabel}>All</Text></Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border, padding: 8, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  input: { flex: 1, height: 38, borderRadius: Radius.sm, borderWidth: 1, borderColor: Colors.borderStrong, paddingHorizontal: 10, color: Colors.text, fontSize: 15 },
  count: { color: Colors.muted, fontSize: 12, minWidth: 22, textAlign: 'center' },
  btn: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.surface2 },
  text: { height: 36, paddingHorizontal: 12, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.surface2 },
  textLabel: { color: Colors.text, fontWeight: '700', fontSize: 14 },
});
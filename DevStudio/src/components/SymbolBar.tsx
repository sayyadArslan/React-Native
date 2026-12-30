import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { EditorHandle } from './CodeEditor';
import { Colors, Mono } from '@/constants/theme';

type Key = { label: string; text: string; back?: number };

const KEYS: Key[] = [
  { label: '<', text: '<' }, { label: '>', text: '>' }, { label: '/', text: '/' },
  { label: '{ }', text: '{}', back: 1 }, { label: '( )', text: '()', back: 1 }, { label: '[ ]', text: '[]', back: 1 },
  { label: '" "', text: '""', back: 1 }, { label: "' '", text: "''", back: 1 }, { label: '` `', text: '``', back: 1 },
  { label: ';', text: ';' }, { label: ':', text: ':' }, { label: '=', text: '=' }, { label: '.', text: '.' },
  { label: ',', text: ',' }, { label: '!', text: '!' }, { label: '#', text: '#' }, { label: '$', text: '$' },
  { label: '&', text: '&' }, { label: '|', text: '|' }, { label: '+', text: '+' }, { label: '-', text: '-' },
  { label: '*', text: '*' }, { label: '_', text: '_' }, { label: '=>', text: '=>' },
];

export function SymbolBar({ editor }: { editor: React.RefObject<EditorHandle | null> }) {
  const Cmd = ({ icon, name, label }: { icon: keyof typeof Ionicons.glyphMap; name: 'undo' | 'redo' | 'indent' | 'outdent'; label: string }) => (
    <Pressable accessibilityLabel={label} style={({ pressed }) => [s.key, pressed && s.pressed]} onPress={() => editor.current?.command(name)}>
      <Ionicons name={icon} size={18} color={Colors.text} />
    </Pressable>
  );

  return (
    <View style={s.bar}>
      {/* keyboardShouldPersistTaps keeps the keyboard open while tapping keys */}
      <ScrollView horizontal keyboardShouldPersistTaps="always" showsHorizontalScrollIndicator={false} contentContainerStyle={s.content}>
        <Cmd icon="arrow-undo" name="undo" label="Undo" />
        <Cmd icon="arrow-redo" name="redo" label="Redo" />
        <Cmd icon="arrow-forward" name="indent" label="Indent" />
        <Cmd icon="arrow-back" name="outdent" label="Outdent" />
        <View style={s.sep} />
        {KEYS.map((k) => (
          <Pressable key={k.label} style={({ pressed }) => [s.key, pressed && s.pressed]} onPress={() => editor.current?.insert(k.text, k.back)}>
            <Text style={s.keyText}>{k.label}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  bar: { height: 46, borderTopWidth: 1, borderTopColor: Colors.border, backgroundColor: Colors.surface },
  content: { alignItems: 'center', paddingHorizontal: 6, gap: 4 },
  key: { minWidth: 40, height: 34, paddingHorizontal: 10, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.surface2 },
  pressed: { backgroundColor: Colors.text },
  keyText: { color: Colors.text, fontSize: 16, fontFamily: Mono },
  sep: { width: 1, height: 22, backgroundColor: Colors.border, marginHorizontal: 4 },
});
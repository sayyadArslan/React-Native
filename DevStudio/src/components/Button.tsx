import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Colors, Radius } from '@/constants/theme';

type Props = { title: string; onPress: () => void; variant?: 'solid' | 'outline'; flex?: boolean };

export function Button({ title, onPress, variant = 'solid', flex }: Props) {
  const solid = variant === 'solid';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [s.btn, solid ? s.solid : s.outline, flex && { flex: 1 }, pressed && { opacity: 0.7 }]}
    >
      <Text style={[s.text, { color: solid ? Colors.inverse : Colors.text }]}>{title}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  btn: { height: 46, paddingHorizontal: 20, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  solid: { backgroundColor: Colors.text },
  outline: { borderWidth: 1, borderColor: Colors.borderStrong },
  text: { fontSize: 15, fontWeight: '700' },
});
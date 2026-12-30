import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Colors } from '@/constants/theme';

type Props = {
  name: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  label: string;
  size?: number;
  dot?: boolean;
  disabled?: boolean;
};

export function IconButton({ name, onPress, label, size = 22, dot, disabled }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [s.btn, pressed && s.pressed, disabled && s.disabled]}
    >
      <Ionicons name={name} size={size} color={Colors.text} />
      {dot ? <View style={s.dot} /> : null}
    </Pressable>
  );
}

const s = StyleSheet.create({
  btn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  pressed: { backgroundColor: Colors.surface2 },
  disabled: { opacity: 0.35 },
  dot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.text, borderWidth: 1.5, borderColor: Colors.bg },
});
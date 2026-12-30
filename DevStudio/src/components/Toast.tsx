import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/theme';

export function Toast({ message, bottom = 96 }: { message: string | null; bottom?: number }) {
  if (!message) return null;
  return (
    <View pointerEvents="none" style={[s.wrap, { bottom }]}>
      <View style={s.pill}>
        <Text style={s.text}>{message}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  pill: { backgroundColor: Colors.text, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999, maxWidth: '100%' },
  text: { color: Colors.inverse, fontSize: 14, fontWeight: '600' },
});
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { COLORS } from '@/constants/theme';

export function ScreenHeader({ title, right }: { title: string; right?: React.ReactNode }) {
  return (
    <View style={s.row}>
      <Pressable onPress={() => router.back()} style={s.back} hitSlop={10}>
        <Text style={s.backTxt}>‹</Text>
      </Pressable>
      <Text style={s.title}>{title}</Text>
      <View style={{ minWidth: 44, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 },
  back: { width: 44, height: 44, borderRadius: 12, borderWidth: 2, borderColor: COLORS.cyan, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.panel },
  backTxt: { color: COLORS.cyan, fontSize: 30, fontWeight: '900', marginTop: -4 },
  title: { color: COLORS.text, fontSize: 20, fontWeight: '900', letterSpacing: 3 },
});
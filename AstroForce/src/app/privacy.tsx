import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/components/screen-header';
import { COLORS } from '@/constants/theme';
import { PRIVACY_SECTIONS, PRIVACY_TITLE, PRIVACY_UPDATED } from '@/constants/privacy';

export default function Privacy() {
  return (
    <View style={s.root}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScreenHeader title="PRIVACY POLICY" />
        <ScrollView contentContainerStyle={{ padding: 18, gap: 14 }}>
          <Text style={s.h1}>{PRIVACY_TITLE}</Text>
          <Text style={s.date}>{PRIVACY_UPDATED}</Text>
          {PRIVACY_SECTIONS.map((x) => (
            <View key={x.h}>
              <Text style={s.h2}>{x.h}</Text>
              <Text style={s.p}>{x.p}</Text>
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  h1: { color: COLORS.text, fontSize: 24, fontWeight: '900' },
  date: { color: COLORS.dim, fontSize: 12 },
  h2: { color: COLORS.cyan, fontSize: 16, fontWeight: '800', marginBottom: 4 },
  p: { color: '#D5DEFF', fontSize: 14, lineHeight: 21 },
});
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppBar } from '@/components/AppBar';
import { Colors } from '@/constants/theme';
import { PRIVACY } from '@/constants/privacy';

export default function PrivacyScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={s.root} edges={['top', 'left', 'right', 'bottom']}>
      <AppBar title="Privacy policy" subtitle={`Last updated ${PRIVACY.updated}`} onBack={() => router.back()} />
      <ScrollView contentContainerStyle={s.content}>
        {PRIVACY.sections.map((sec) => (
          <View key={sec.title} style={{ gap: 6 }}>
            <Text style={s.h}>{sec.title}</Text>
            <Text style={s.p}>{sec.body}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: 20, gap: 22 },
  h: { color: Colors.text, fontSize: 17, fontWeight: '800' },
  p: { color: '#C8C8C8', fontSize: 15, lineHeight: 23 },
});
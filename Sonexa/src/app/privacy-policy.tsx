import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { Colors } from '@/constants/theme';
import { useColors } from '@/hooks/useColors';

const SECTIONS = [
  { h: '1. Overview', p: 'Sonexa is an offline music player. We respect your privacy. This policy explains what the app does and does not do with your data.' },
  { h: '2. Data We Collect', p: 'Sonexa does not collect, store on any server, or share any personal information. We do not use analytics, advertising, or tracking tools. There is no account or sign-up.' },
  { h: '3. Permissions We Use', p: 'Audio / Media access: required to find and play music files stored on your device. Files are read locally and never uploaded.\n\nForeground service / notifications: required so music keeps playing when the app is in the background.' },
  { h: '4. Data Stored on Your Device', p: 'Your playlists, favorites, play history and app settings (such as theme and accent color) are stored locally on your device only. Uninstalling the app removes this data.' },
  { h: '5. Third Parties', p: 'Sonexa does not share data with any third party and does not connect to the internet to function.' },
  { h: '6. Children’s Privacy', p: 'Since we collect no data, no personal information of children is collected.' },
  { h: '7. Changes to This Policy', p: 'If this policy changes, the updated version will be available inside the app.' },
  { h: '8. Contact', p: 'For any questions, contact: m.arslan1sherazi786@gmail.com' },
];

export default function PrivacyPolicy() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <ChevronLeft size={28} color={c.text} />
        </Pressable>
        <Text style={styles.title}>Privacy Policy</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
        <Text style={styles.date}>Last updated: November 2026</Text>
        {SECTIONS.map((s) => (
          <View key={s.h} style={{ marginTop: 22 }}>
            <Text style={styles.h}>{s.h}</Text>
            <Text style={styles.p}>{s.p}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingBottom: 10 },
    title: { color: c.text, fontSize: 24, fontWeight: '800' },
    date: { color: c.textDim },
    h: { color: c.text, fontSize: 17, fontWeight: '700', marginBottom: 6 },
    p: { color: c.textDim, fontSize: 15, lineHeight: 22 },
  });
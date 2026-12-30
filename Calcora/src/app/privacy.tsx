import { router } from 'expo-router';
import { Pressable, ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../hooks/useStore';

const SECTIONS = [
  ['Overview', 'Calcora is a calculator app. It does not require an account and does not ask for personal information.'],
  ['Data stored on your device', 'Your calculation history, theme and haptic settings are saved locally on your device. We do not receive or sell this data.'],
  ['Third parties', 'Calcora has no ads, analytics or tracking tools.'],
  ['Deleting your data', 'You can delete single history items or clear all history at any time. Uninstalling the app or clearing its storage removes local app data. Device backups are controlled by your phone settings.'],
  ['Changes', 'If this policy changes, the updated version will be shown here.'],
  ['Contact', 'your-email@example.com'],
];

export default function Privacy() {
  const { theme } = useStore();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18 }}>
        <Pressable onPress={() => router.back()}>
          <Text style={{ color: theme.accent, fontSize: 17 }}>‹ Back</Text>
        </Pressable>
        <Text style={{ color: theme.text, fontSize: 28, fontWeight: '800' }}>Privacy policy</Text>
        <Text style={{ color: theme.muted }}>Last updated: 27 December 2026</Text>
        {SECTIONS.map(([title, body]) => (
          <Text key={title} style={{ color: theme.muted, fontSize: 16, lineHeight: 24 }}>
            <Text style={{ color: theme.text, fontWeight: '700' }}>{title}{'\n'}</Text>
            {body}
          </Text>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
import { Ionicons } from '@expo/vector-icons';
import { ScrollView, Text, View } from 'react-native';
import { makeCard } from '../constants/taskora';
import { useTheme } from '../lib/store';

const EMAIL = 'your-email@example.com';
const SECTIONS: [keyof typeof Ionicons.glyphMap, string, string][] = [
  ['information-circle-outline', 'Scope', 'This policy explains how the Taskora mobile app handles information when you use it.'],
  ['document-text-outline', 'Information you add', 'Task titles, descriptions, priorities, labels, due dates, completion history and theme choices. You decide what to enter.'],
  ['phone-portrait-outline', 'Storage', 'This information is saved in local storage on your device. Taskora has no user accounts and no cloud database, and we do not receive your data. Device backup features are controlled by your phone settings.'],
  ['eye-off-outline', 'Collection and sharing', 'We do not collect, sell, rent or share personal information. The app has no advertising and no analytics.'],
  ['lock-closed-outline', 'Security', 'Your data is protected by your device security. Taskora does not add its own encryption, so avoid saving passwords or other sensitive details in tasks.'],
  ['trash-outline', 'Your control', 'You can edit or delete any task, clear completed history or delete all tasks. Uninstalling the app removes its local data.'],
  ['people-outline', 'Children', 'Taskora does not knowingly collect personal information from children or anyone else.'],
  ['refresh-outline', 'Changes to this policy', 'If this policy changes, the new version and date will be shown on this screen.'],
  ['mail-outline', 'Contact us', `Questions about privacy: ${EMAIL}`],
];

export default function Privacy() {
  const C = useTheme();
  return (
    <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, gap: 12, paddingBottom: 40 }}>
      <View style={{ backgroundColor: C.primary, borderRadius: 20, padding: 20, gap: 8 }}>
        <Ionicons name="shield-checkmark" size={36} color="#fff" />
        <Text style={{ fontSize: 22, fontWeight: '800', color: '#fff' }}>Your tasks stay on your device</Text>
        <Text style={{ color: '#fff' }}>Effective date: 26 December 2026</Text>
      </View>
      {SECTIONS.map(([icon, head, body]) => (
        <View key={head} style={[makeCard(C), { gap: 8 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Ionicons name={icon} size={22} color={C.primary} />
            <Text style={{ fontSize: 17, fontWeight: '700', color: C.text }}>{head}</Text>
          </View>
          <Text selectable style={{ fontSize: 15, lineHeight: 23, color: C.muted }}>{body}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
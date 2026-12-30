import { ScrollView, Text, View } from 'react-native';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';

const EFFECTIVE_DATE = 'December 30, 2026';
const CONTACT_EMAIL = 'your-email@example.com'; // apni email likhein

const sections = [
  {
    title: '1. Introduction',
    body: 'This Privacy Policy explains how NoteBook ("the App") handles your information when you use it. The App is designed so that your notes stay under your control.',
  },
  {
    title: '2. Information the App Stores',
    body: 'The App stores only what it needs to work:\n\n• Note titles and descriptions\n• Creation and update times\n• Pinned status of each note\n• Your light or dark theme preference\n\nNo account, name, phone number or email address is required.',
  },
  {
    title: '3. How Your Information Is Used',
    body: 'Your information is used only to display, search, sort, edit and pin your notes, and to remember your theme preference.',
  },
  {
    title: '4. Storage and Security',
    body: 'Your data is saved in local storage on your device. The App does not add its own encryption or password protection, so anyone with access to your unlocked device may be able to read your notes. Please use a screen lock and avoid storing passwords or banking details in notes.',
  },
  {
    title: '5. Data Sharing',
    body: 'We do not collect, sell, rent or share your notes. The App does not send your notes to our servers or to any third party.',
  },
  {
    title: '6. Analytics, Advertising and Tracking',
    body: 'The App contains no advertising, analytics or tracking tools added by us.',
  },
  {
    title: '7. Device Permissions',
    body: 'The features of the App do not require access to your camera, microphone, location or contacts.',
  },
  {
    title: '8. Platform Services and Backups',
    body: 'Your device maker, operating system or app store may collect diagnostic information or include App data in device backups. These services follow their own privacy policies and your device settings.',
  },
  {
    title: '9. Data Retention and Deletion',
    body: 'Notes remain on your device until you delete them. You can delete any note from the Note Details screen. Uninstalling the App or clearing its storage may permanently remove your notes. Copies held in device backups are managed through your device or cloud account.',
  },
  {
    title: "10. Children's Privacy",
    body: 'The App does not knowingly collect personal information from children. All notes are stored locally on the device.',
  },
  {
    title: '11. Changes to This Policy',
    body: 'We may update this policy when the App changes. The latest version will be shown on this screen with a new effective date.',
  },
  {
    title: '12. Contact Us',
    body: `If you have questions about this Privacy Policy, contact us at ${CONTACT_EMAIL}.`,
  },
];

export default function Privacy() {
  const { colors } = useApp();
  return (
    <View style={{ flex: 1 }}>
      <Header title="Privacy Policy" back />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48 }}>
        <Text style={{ color: colors.muted, marginBottom: 20 }}>Effective date: {EFFECTIVE_DATE}</Text>
        {sections.map((s) => (
          <View key={s.title} style={{ backgroundColor: colors.card, borderRadius: 14, padding: 16, marginBottom: 12 }}>
            <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700', marginBottom: 8 }}>{s.title}</Text>
            <Text style={{ color: colors.muted, fontSize: 15, lineHeight: 23 }}>{s.body}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
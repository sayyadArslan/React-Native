import { ScrollView, Text } from 'react-native';
import { useStore } from '../lib/store';

// Publish se pehle ye dono bharein
const DEVELOPER = '[Developer name]';
const EMAIL = '[support email]';

const sections = [
  ['Overview', `PDFlex is an offline PDF viewer. We do not collect, receive, sell or share your personal data or your documents.`],
  ['Files you choose', 'PDFlex opens only the PDF files you select through your device’s system file picker. It does not scan your storage or access your photos, videos, camera or contacts.\n\nWhen you select a PDF, the app saves a copy in its private storage so that you can reopen it from Recent and Favorites. Your documents are processed on your device and are not uploaded to us.'],
  ['Information stored on your device', 'The app stores the following only to provide its features:\n\n• Copies of the PDFs you have opened\n• File names and sizes\n• Favorite selections\n• The last page viewed and the time each file was last opened\n• Your light or dark theme preference\n\nWe cannot access this information.'],
  ['No accounts, advertising or tracking', 'PDFlex has no user accounts, advertisements, analytics or tracking tools.'],
  ['Sharing and backups', 'We do not share your information with third parties. Depending on your device settings, your operating system’s backup service (for example, Google backup) may include app data. That backup is governed by the provider’s own privacy policy and your settings.'],
  ['Security', 'App data is kept in private app storage, which the operating system protects from other apps. No method of storage is completely secure, so we recommend using a screen lock and keeping your device updated.'],
  ['Retention and deletion', 'Data stays on your device until you delete it. To remove a document, long-press it in the list and choose Remove. This deletes the app’s copy and its saved details, not your original file. To delete all app data, clear the app’s storage in your device settings or uninstall the app. Backup copies are managed through your backup provider.'],
  ['Children’s privacy', 'We do not knowingly collect personal information from anyone, including children.'],
  ['Changes to this policy', 'If the app’s data practices change, we will update this page and the date above before or when the change takes effect.'],
  ['Contact us', `For privacy questions or requests, contact ${DEVELOPER} at ${EMAIL}.`],
];

export default function Privacy() {
  const { colors: c } = useStore();
  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48 }}>
      <Text style={{ color: c.muted }}>Last updated: 30 December 2026</Text>
      {sections.map(([title, body]) => (
        <Text key={title} style={{ color: c.text, fontSize: 15, lineHeight: 23, marginTop: 20 }}>
          <Text style={{ fontWeight: '800' }}>{title + '\n'}</Text>
          {body}
        </Text>
      ))}
    </ScrollView>
  );
}
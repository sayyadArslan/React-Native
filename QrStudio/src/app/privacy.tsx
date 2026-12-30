import { Linking, ScrollView, Text, View } from 'react-native';
import { useAppTheme } from '../hooks/use-app-theme';

const DEVELOPER = '[YOUR NAME]';
const EMAIL = 'your-email@example.com';
const UPDATED = '29 December 2026';

const sections = [
  ["Overview", "QrStudio is a QR code and barcode scanner. This policy explains what information is handled when you use the app, why, and the choices you have."],
  ["Camera access", "The camera is used only to scan codes while the Scan screen is open. Scanning happens on your device. QrStudio does not take, save or upload photos or video. You can turn off camera access in your device settings."],
  ["Information stored on your device", "QrStudio saves your latest 100 scan results (content, code type and time) and your theme choice. A scan result can contain personal information, such as an email address, phone number or Wi-Fi password. The developer does not receive this information."],
  ["Links and clipboard", "A scanned website opens only after you confirm it, and that website has its own privacy practices. Content is copied only when you tap Copy. Other apps may be able to read your clipboard."],
  ["Data retention and deletion", "Scan history stays on your device until you delete it, newer scans replace it beyond 100 entries, or you uninstall the app. You can delete single items or all history in the History tab."],
  ["Security", "Your history is kept in the app's private storage, and ML Kit data is encrypted in transit. No method of storage or transmission is completely secure."],
  ["What we do not do", "QrStudio has no accounts and no ads, does not sell your data, and does not ask for your contacts or location."],
  ["Children", "QrStudio does not knowingly collect personal information from children."],
  ["Changes to this policy", "We may update this policy when the app changes. The new version will be published with a new date."],
];

export default function Privacy() {
  const { c } = useAppTheme();
  const card = { backgroundColor: c.card, borderRadius: 16, padding: 16, gap: 8 };
  const title = { color: c.text, fontSize: 16, fontWeight: '700' as const };
  const body = { color: c.muted, fontSize: 15, lineHeight: 23 };
  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <View style={{ gap: 4 }}>
        <Text style={[title, { fontSize: 24 }]}>QrStudio Privacy Policy</Text>
        <Text style={body}>Last updated: {UPDATED}</Text>
        <Text style={body}>Developer: {DEVELOPER}</Text>
      </View>
      {sections.map(([heading, text], i) => (
        <View key={heading} style={card}>
          <Text style={title}>{i + 1}. {heading}</Text>
          <Text selectable style={body}>{text}</Text>
        </View>
      ))}
      <View style={card}>
        <Text style={title}>Contact us</Text>
        <Text style={[body, { color: c.accent }]} onPress={() => Linking.openURL(`mailto:${EMAIL}`).catch(() => {})}>{EMAIL}</Text>
      </View>
    </ScrollView>
  );
}
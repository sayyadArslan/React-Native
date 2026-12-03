import { StyleSheet, Text } from 'react-native';
import Card from '../components/Card';
import ScreenContainer from '../components/ScreenContainer';
import { colors } from '../constants/theme';

const SECTIONS = [
  {
    h: '1. Introduction',
    p: 'Islamic Finance Toolkit ("the App") respects your privacy. This policy explains what information the App uses and how it is handled.',
  },
  {
    h: '2. Information We Collect',
    p: 'We do not collect, transmit, or sell any personal information. The App does not require an account, login, or registration.',
  },
  {
    h: '3. Data Stored on Your Device',
    p: 'Calculation results that you choose to save (Zakat, Gold & Silver, Inheritance, Fitrana, Hijri date) are stored only locally on your device. You can delete individual items or your entire history at any time from the History screen. Uninstalling the App removes all saved data.',
  },
  {
    h: '4. Internet & Third Parties',
    p: 'All calculators work offline. The App does not use analytics, advertising, or tracking services, and does not share any data with third parties.',
  },
  {
    h: '5. Permissions',
    p: 'The App does not request access to your contacts, camera, microphone, location, or storage.',
  },
  {
    h: '6. Accuracy Disclaimer',
    p: 'The calculators are provided for general guidance only. Rates, nisab values, and fitrana amounts are entered manually by you. For religious rulings, especially for inheritance and Zakat, please consult a qualified Islamic scholar.',
  },
  {
    h: "7. Children's Privacy",
    p: 'The App does not knowingly collect any information from children.',
  },
  {
    h: '8. Changes to This Policy',
    p: 'We may update this policy from time to time. Changes will appear in the App with a new "Last updated" date.',
  },
  {
    h: '9. Contact Us',
    p: 'If you have questions about this policy, contact: arslansherazi9696@gmail.com',
  },
];

export default function PrivacyPolicy() {
  return (
    <ScreenContainer>
      <Text style={styles.updated}>Last updated: December 3, 2026</Text>
      {SECTIONS.map((s) => (
        <Card key={s.h}>
          <Text style={styles.h}>{s.h}</Text>
          <Text style={styles.p}>{s.p}</Text>
        </Card>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  updated: { color: colors.muted, fontSize: 13 },
  h: { fontSize: 16, fontWeight: '700', color: colors.text },
  p: { fontSize: 14, lineHeight: 21, color: colors.muted },
});
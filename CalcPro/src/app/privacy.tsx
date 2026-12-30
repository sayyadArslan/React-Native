import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Fonts } from '../constants/theme';
import { useSettings } from '../hooks/useSettings';

const SECTIONS = [
  {
    title: 'What CalcPro stores',
    body: 'Your calculation history and your settings (theme, accent color, sound, haptics, decimal places). They are saved only on this device.',
  },
  {
    title: 'What CalcPro does not collect',
    body: 'No account, no personal information, no location, no analytics and no ads. The app works fully offline and sends nothing to any server.',
  },
  {
    title: 'Clipboard',
    body: 'CalcPro reads the clipboard only when you tap Paste, and writes to it only when you tap Copy.',
  },
  {
    title: 'Deleting your data',
    body: 'Clear your history from Settings › Clear history, or remove everything by uninstalling the app.',
  },
  {
    title: 'Contact',
    body: 'Questions about this policy: arslanidrees960@gmail.com',
  },
];

export default function PrivacyScreen() {
  const { colors } = useSettings();
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={[styles.updated, { color: colors.textMuted }]}>Last updated: December 2026</Text>
      {SECTIONS.map((s) => (
        <View key={s.title} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.text }]}>{s.title}</Text>
          <Text style={[styles.body, { color: colors.textMuted }]}>{s.body}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  updated: { fontFamily: Fonts.regular, fontSize: 13, marginLeft: 4 },
  card: { borderRadius: 18, borderWidth: 1, padding: 16, gap: 6 },
  title: { fontFamily: Fonts.semibold, fontSize: 17 },
  body: { fontFamily: Fonts.regular, fontSize: 15, lineHeight: 22 },
});
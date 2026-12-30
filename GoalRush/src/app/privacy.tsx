import { ScrollView, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { C } from '../constants/game';

const EMAIL = 'your-email@example.com'; // apni email likhein

const SECTIONS = [
  ['Information we collect', 'GoalRush does not ask you to create an account and does not collect or send personal information.'],
  ['Data stored on your device', 'Your wins and winning streaks are saved only on your device. Clearing the app data or uninstalling the app removes them.'],
  ['Ads and tracking', 'GoalRush has no ads, analytics or tracking tools.'],
  ['Device features', 'The game uses vibration for kicks and goals.'],
  ['Children', 'The app does not knowingly collect information from anyone, including children.'],
  ['Changes', 'If this policy changes, the updated version will be published with the app.'],
  ['Contact', `Questions? Email us at ${EMAIL}.`],
];

export default function Privacy() {
  return (
    <ScrollView style={{ backgroundColor: C.night }} contentContainerStyle={s.body}>
      <Pressable onPress={() => router.back()}><Text style={s.back}>Back</Text></Pressable>
      <Text style={s.title}>Privacy policy</Text>
      <Text style={s.text}>Effective date: 27 December 2026</Text>
      {SECTIONS.map(([head, body]) => (
        <Text key={head} style={s.text}><Text style={s.head}>{head}{'\n'}</Text>{body}</Text>
      ))}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  body: { padding: 32, paddingHorizontal: 64, gap: 16 },
  back: { color: C.yellow, fontSize: 16, fontWeight: '700' },
  title: { color: C.white, fontSize: 30, fontWeight: '900' },
  head: { color: C.yellow, fontWeight: '800' },
  text: { color: C.steel, fontSize: 15, lineHeight: 23 },
});
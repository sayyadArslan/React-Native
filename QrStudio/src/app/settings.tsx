import { router } from 'expo-router';
import { ScrollView, Switch, Text, View } from 'react-native';
import { useAppTheme } from '../hooks/use-app-theme';

export default function Settings() {
  const { c, isDark, setDark } = useAppTheme();
  const card = { backgroundColor: c.card, borderRadius: 16, padding: 16, gap: 8 };
  const title = { color: c.text, fontSize: 16, fontWeight: '700' as const };
  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ padding: 16, gap: 12 }}>
      <View style={[card, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
        <Text style={title}>Dark theme</Text>
        <Switch value={isDark} onValueChange={setDark} trackColor={{ true: c.accent }} />
      </View>
      <View style={card}>
        <Text style={title}>About QrStudio</Text>
        <Text style={{ color: c.muted }}>Version 1.0.0. A simple QR and barcode scanner.</Text>
      </View>
      <Text onPress={() => router.push('/privacy')} style={[card, title]}>Privacy policy</Text>
    </ScrollView>
  );
}
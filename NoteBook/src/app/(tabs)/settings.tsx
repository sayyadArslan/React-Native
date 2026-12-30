import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { Pressable, Switch, Text, View } from 'react-native';
import Header from '../../components/Header';
import { useApp } from '../../context/AppContext';

export default function Settings() {
  const { colors, isDark, toggleTheme } = useApp();
  const router = useRouter();
  const row = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 12, backgroundColor: colors.card, borderRadius: 12, padding: 16, marginBottom: 10 };
  const label = { flex: 1, color: colors.text, fontSize: 16, fontWeight: '600' as const };

  return (
    <View style={{ flex: 1 }}>
      <Header title="Settings" />
      <View style={{ padding: 16 }}>
        <View style={row}>
          <Ionicons name="moon-outline" size={22} color={colors.primary} />
          <Text style={label}>Dark mode</Text>
          <Switch value={isDark} onValueChange={toggleTheme} />
        </View>
        <Pressable style={row} onPress={() => router.push('/privacy')}>
          <Ionicons name="shield-checkmark-outline" size={22} color={colors.primary} />
          <Text style={label}>Privacy Policy</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        </Pressable>
        <View style={row}>
          <Ionicons name="information-circle-outline" size={22} color={colors.primary} />
          <Text style={label}>App Version</Text>
          <Text style={{ color: colors.muted }}>{Constants.expoConfig?.version ?? '1.0.0'}</Text>
        </View>
      </View>
    </View>
  );
}
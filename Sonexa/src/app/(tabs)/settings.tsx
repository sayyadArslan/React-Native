import { useMemo } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight, RefreshCw, ShieldCheck, Sliders } from 'lucide-react-native';
import { Screen } from '@/components/Screen';
import { useSettings } from '@/store/settingsStore';
import { useLibrary } from '@/store/libraryStore';
import { ACCENTS, Colors, ThemeMode } from '@/constants/theme';
import { useColors } from '@/hooks/useColors';

const THEMES: { key: ThemeMode; label: string }[] = [
  { key: 'amoled', label: 'AMOLED' },
  { key: 'dark', label: 'Dark' },
  { key: 'light', label: 'Light' },
];

export default function SettingsScreen() {
  const router = useRouter();
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const { accent, setAccent, theme, setTheme } = useSettings();
  const loading = useLibrary((s) => s.loading);
  const songs = useLibrary((s) => s.songs);

  const rescan = async () => {
    if (loading) return;
    await useLibrary.getState().load();
    const count = useLibrary.getState().songs.length;
    Alert.alert('Rescan complete', `${count} songs mil gaye`);
  };

  const Item = ({ icon, label, onPress, hint }: { icon: React.ReactNode; label: string; onPress?: () => void; hint?: string }) => (
    <Pressable style={styles.item} onPress={onPress}>
      {icon}
      <View style={{ flex: 1 }}>
        <Text style={styles.itemText}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <ChevronRight size={18} color={c.textDim} />
    </Pressable>
  );

  return (
    <Screen title="Settings">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
        <Text style={styles.section}>THEME</Text>
        <View style={styles.themeRow}>
          {THEMES.map((t) => {
            const active = theme === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => setTheme(t.key)}
                style={[styles.chip, active && { backgroundColor: accent, borderColor: accent }]}>
                <Text style={[styles.chipText, active && { color: '#fff' }]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.section}>ACCENT COLOR</Text>
        <View style={styles.colors}>
          {ACCENTS.map((col) => (
            <Pressable
              key={col}
              onPress={() => setAccent(col)}
              style={[styles.dot, { backgroundColor: col, borderWidth: accent === col ? 3 : 0, borderColor: c.text }]}
            />
          ))}
        </View>

        <Text style={styles.section}>LIBRARY</Text>
        <Item
          icon={<RefreshCw size={20} color={accent} />}
          label={loading ? 'Scanning...' : 'Rescan Library'}
          hint={`${songs.length} songs`}
          onPress={rescan}
        />
        <Text style={styles.section}>ABOUT</Text>
        <Item
          icon={<ShieldCheck size={20} color={accent} />}
          label="Privacy Policy"
          onPress={() => router.push('/privacy-policy')}
        />
        <Text style={styles.version}>Sonexa v1.0.0</Text>
      </ScrollView>
    </Screen>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    section: { color: c.textDim, fontSize: 12, letterSpacing: 1, marginTop: 24, marginBottom: 10 },
    themeRow: { flexDirection: 'row', gap: 10 },
    chip: {
      flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 12,
      backgroundColor: c.card, borderWidth: 1, borderColor: c.border,
    },
    chipText: { color: c.text, fontWeight: '700' },
    colors: { flexDirection: 'row', gap: 14 },
    dot: { width: 38, height: 38, borderRadius: 19 },
    item: {
      flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 16,
      backgroundColor: c.card, marginBottom: 8, borderWidth: 1, borderColor: c.border,
    },
    itemText: { color: c.text, fontSize: 16, fontWeight: '600' },
    hint: { color: c.textDim, fontSize: 12, marginTop: 2 },
    version: { color: c.textDim, textAlign: 'center', marginTop: 30 },
  });
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Disc, Home, ListMusic, Music, Settings } from 'lucide-react-native';
import { MiniPlayer } from '@/components/MiniPlayer';
import { useSettings } from '@/store/settingsStore';
import { Colors } from '@/constants/theme';
import { useColors } from '@/hooks/useColors';

const TABS = [
  { name: 'index', label: 'Home', href: '/', Icon: Home },
  { name: 'songs', label: 'Songs', href: '/songs', Icon: Music },
  { name: 'albums', label: 'Albums', href: '/albums', Icon: Disc },
  { name: 'playlists', label: 'Playlists', href: '/playlists', Icon: ListMusic },
  { name: 'settings', label: 'Settings', href: '/settings', Icon: Settings },
] as const;

function CustomTabBar({ state }: { state: any }) {
  const router = useRouter();
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const accent = useSettings((s) => s.accent);
  const insets = useSafeAreaInsets();
  const activeName = state?.routes?.[state?.index]?.name;

  return (
    <View style={{ backgroundColor: c.bg }}>
      <MiniPlayer />
      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        {TABS.map(({ name, label, href, Icon }) => {
          const focused = activeName === name;
          const color = focused ? accent : c.textDim;
          return (
            <Pressable key={name} onPress={() => router.navigate(href as any)} style={styles.tab}>
              <Icon size={22} color={color} />
              <Text style={[styles.label, { color }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <CustomTabBar state={props.state} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="songs" />
      <Tabs.Screen name="albums" />
      <Tabs.Screen name="playlists" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    bar: { flexDirection: 'row', paddingTop: 8, backgroundColor: c.bg, borderTopWidth: 1, borderTopColor: c.border },
    tab: { flex: 1, alignItems: 'center', gap: 4 },
    label: { fontSize: 11, fontWeight: '600' },
  });
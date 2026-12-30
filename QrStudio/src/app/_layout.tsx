import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useAppTheme } from '../hooks/use-app-theme';

function AppTabs() {
  const { c, isDark } = useAppTheme();
  const icon = (name: keyof typeof Ionicons.glyphMap) =>
    ({ color, size }: { color: any; size: number }) => <Ionicons name={name} color={color} size={size} />;
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Tabs screenOptions={{
        headerStyle: { backgroundColor: c.bg }, headerTintColor: c.text, headerShadowVisible: false,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.line },
        tabBarActiveTintColor: c.accent, tabBarInactiveTintColor: c.muted, animation: 'fade',
      }}>
        <Tabs.Screen name="index" options={{ title: 'QrStudio', tabBarLabel: 'Scan', tabBarIcon: icon('scan') }} />
        <Tabs.Screen name="history" options={{ title: 'History', tabBarIcon: icon('time-outline') }} />
        <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: icon('settings-outline') }} />
        <Tabs.Screen name="privacy" options={{ title: 'Privacy policy', href: null }} />
      </Tabs>
    </>
  );
}
export default function Layout() {
  return <ThemeProvider><AppTabs /></ThemeProvider>;
}
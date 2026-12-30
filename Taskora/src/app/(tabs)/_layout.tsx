import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useTheme } from '../../lib/store';

const tab = (title: string, name: keyof typeof Ionicons.glyphMap) => ({
  title,
  tabBarIcon: ({ color, size }: { color: any; size: number }) => <Ionicons name={name} color={color} size={size} />,
});

export default function TabsLayout() {
  const C = useTheme();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.primary, tabBarInactiveTintColor: C.muted, tabBarStyle: { backgroundColor: C.card, borderTopWidth: 0 } }}>
      <Tabs.Screen name="index" options={tab('Tasks', 'checkbox-outline')} />
      <Tabs.Screen name="stats" options={tab('Statistics', 'stats-chart-outline')} />
      <Tabs.Screen name="settings" options={tab('Settings', 'settings-outline')} />
    </Tabs>
  );
}
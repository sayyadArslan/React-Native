import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { ComponentProps } from 'react';
import { ColorValue } from 'react-native';
import { useStore } from '../../lib/store';

type Name = ComponentProps<typeof Ionicons>['name'];

// Selected tab par filled icon, baqi par outline
const icon = (on: Name, off: Name) =>
  ({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) =>
    <Ionicons name={focused ? on : off} color={color} size={size} />;

export default function TabsLayout() {
  const { colors: c } = useStore();
  return (
    <Tabs screenOptions={{
      headerStyle: { backgroundColor: c.bg }, headerTintColor: c.text, headerShadowVisible: false,
      headerTitleStyle: { fontWeight: '800', fontSize: 22 }, headerTitleAlign: 'left',
      sceneStyle: { backgroundColor: c.bg },
      tabBarStyle: { backgroundColor: c.bg, borderTopColor: c.card },
      tabBarActiveTintColor: c.red, tabBarInactiveTintColor: c.muted,
      tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Recent', headerTitle: 'PDFlex', tabBarIcon: icon('time', 'time-outline') }} />
      <Tabs.Screen name="favorites" options={{ title: 'Favorites', tabBarIcon: icon('star', 'star-outline') }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: icon('settings', 'settings-outline') }} />
    </Tabs>
  );
}
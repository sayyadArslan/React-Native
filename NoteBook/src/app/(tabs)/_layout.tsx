import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useApp } from '../../context/AppContext';

type Icon = keyof typeof Ionicons.glyphMap;

const tabs: { name: string; title: string; icon: Icon; active: Icon }[] = [
  { name: 'index', title: 'Home', icon: 'home-outline', active: 'home' },
  { name: 'add', title: 'Add Note', icon: 'add-circle-outline', active: 'add-circle' },
  { name: 'settings', title: 'Settings', icon: 'settings-outline', active: 'settings' },
];

export default function TabLayout() {
  const { colors } = useApp();
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.muted,
      tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
      tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      tabBarHideOnKeyboard: true,
      sceneStyle: { backgroundColor: colors.bg },
    }}>
      {tabs.map((t) => (
        <Tabs.Screen key={t.name} name={t.name} options={{
          title: t.title,
          tabBarIcon: ({ focused, color }) => <Ionicons name={focused ? t.active : t.icon} size={24} color={color} />,
        }} />
      ))}
    </Tabs>
  );
}
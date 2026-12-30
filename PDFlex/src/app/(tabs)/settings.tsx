import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { ComponentProps, ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useStore } from '../../lib/store';

type Name = ComponentProps<typeof Ionicons>['name'];
const themes = [
  { value: null, label: 'System default', icon: 'phone-portrait-outline' },
  { value: 'light', label: 'Light', icon: 'sunny-outline' },
  { value: 'dark', label: 'Dark', icon: 'moon-outline' },
] as const;

export default function Settings() {
  const { theme, setTheme, colors: c } = useStore();

  const section = (title: string, children: ReactNode) => (
    <View style={{ gap: 8 }}>
      <Text style={{ color: c.muted, fontWeight: '700', marginLeft: 4 }}>{title}</Text>
      <View style={{ backgroundColor: c.card, borderRadius: 14, overflow: 'hidden' }}>{children}</View>
    </View>
  );
  const row = (icon: Name, label: string, end: ReactNode, onPress: () => void, selected?: boolean) => (
    <Pressable key={label} onPress={onPress}
      accessibilityRole={selected === undefined ? 'button' : 'radio'}
      accessibilityState={selected === undefined ? undefined : { checked: selected }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 }}>
      <Ionicons name={icon} size={22} color={c.text} />
      <Text style={{ flex: 1, color: c.text, fontSize: 16 }}>{label}</Text>
      {end}
    </Pressable>
  );

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 24 }}>
      {section('Theme', themes.map((t) => row(
        t.icon, t.label,
        <Ionicons name={theme === t.value ? 'radio-button-on' : 'radio-button-off'} size={22}
          color={theme === t.value ? c.red : c.muted} />,
        () => setTheme(t.value), theme === t.value,
      )))}
      {section('About', row(
        'shield-checkmark-outline', 'Privacy policy',
        <Ionicons name="chevron-forward" size={20} color={c.muted} />,
        () => router.push('/privacy'),
      ))}
    </ScrollView>
  );
}
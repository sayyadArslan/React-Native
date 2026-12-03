import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../constants/theme';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="zakat" options={{ title: 'Zakat Calculator' }} />
        <Stack.Screen name="gold-silver" options={{ title: 'Gold & Silver' }} />
        <Stack.Screen name="inheritance" options={{ title: 'Inheritance Calculator' }} />
        <Stack.Screen name="fitrana" options={{ title: 'Fitrana Calculator' }} />
        <Stack.Screen name="hijri" options={{ title: 'Hijri Date' }} />
        <Stack.Screen name="history" options={{ title: 'History' }} />
        <Stack.Screen name="privacy-policy" options={{ title: 'Privacy Policy' }} />
      </Stack>
    </>
  );
}
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StoreProvider, useStore } from '../lib/store';

function Screens() {
  const { colors: c } = useStore();
  return (
    <>
      <StatusBar style={c.dark ? 'light' : 'dark'} />
      <Stack screenOptions={{
        headerStyle: { backgroundColor: c.bg }, headerTintColor: c.text,
        headerShadowVisible: false, contentStyle: { backgroundColor: c.bg },
      }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Back' }} />
        <Stack.Screen name="viewer" options={{ title: '' }} />
        <Stack.Screen name="privacy" options={{ title: 'Privacy policy' }} />
      </Stack>
    </>
  );
}

export default function Layout() {
  return <StoreProvider><Screens /></StoreProvider>;
}
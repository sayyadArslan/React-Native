import { useEffect } from 'react';
import { LogBox } from 'react-native';
LogBox.ignoreLogs(['Failed to start the expo-audio playback service', 'Failed to activate lock screen controls']);
import { PermissionsAndroid, Platform } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { initAudio } from '@/store/playerStore';
import { useLibrary } from '@/store/libraryStore';
import { useSettings } from '@/store/settingsStore';
import { SongActionsSheet } from '@/components/SongActionsSheet';
import { PALETTES } from '@/constants/theme';

export default function RootLayout() {
  const theme = useSettings((s) => s.theme);
  const c = PALETTES[theme];

  useEffect(() => {
    initAudio();
    useLibrary.getState().load();

    // Android 13+: notification controls ke liye permission
    if (Platform.OS === 'android' && Number(Platform.Version) >= 33) {
      PermissionsAndroid.request('android.permission.POST_NOTIFICATIONS' as any).catch(() => {});
    }
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={theme === 'light' ? 'dark' : 'light'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="player" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="queue" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="collection" />
        <Stack.Screen name="privacy-policy" />
      </Stack>
      <SongActionsSheet />
    </GestureHandlerRootView>
  );
}
import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  useFonts,
} from '@expo-google-fonts/outfit';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Fonts } from '../constants/theme';
import { LogBox } from 'react-native';

LogBox.ignoreLogs(["It looks like you might be using shared value's .value"]);
import { CalculatorProvider } from '../hooks/useCalculator';
import { HistoryProvider } from '../hooks/useHistory';
import { SettingsProvider, useSettings } from '../hooks/useSettings';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold });

  return (
    <SettingsProvider>
      <HistoryProvider>
        <CalculatorProvider>
          <AppStack fontsLoaded={fontsLoaded} />
        </CalculatorProvider>
      </HistoryProvider>
    </SettingsProvider>
  );
}

function AppStack({ fontsLoaded }: { fontsLoaded: boolean }) {
  const { colors, ready } = useSettings();

  useEffect(() => {
    if (fontsLoaded && ready) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded, ready]);

  if (!fontsLoaded || !ready) return null;

  return (
    <>
      <StatusBar style={colors.isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerTitleStyle: { fontFamily: Fonts.semibold, fontSize: 20 },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="history" options={{ title: 'History' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="privacy" options={{ title: 'Privacy policy' }} />
      </Stack>
    </>
  );
}
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Text, View } from 'react-native';
import { AppProvider, useApp } from '../context/AppContext';

function Screens() {
  const { colors, isDark, status } = useApp();
  if (status === 'error')
    return <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}><Text>Notes load nahi ho sake. App dobara kholein.</Text></View>;
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />
    </>
  );
}

export default function RootLayout() {
  return <AppProvider><Screens /></AppProvider>;
}
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { Palettes } from '../constants/theme';

const Ctx = createContext({ c: Palettes.light, isDark: false, setDark: (_: boolean) => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [saved, setSaved] = useState<string | null>(null);
  useEffect(() => { AsyncStorage.getItem('theme').then(setSaved).catch(() => {}); }, []);
  const isDark = saved ? saved === 'dark' : system === 'dark';
  const setDark = (v: boolean) => {
    const mode = v ? 'dark' : 'light';
    setSaved(mode);
    AsyncStorage.setItem('theme', mode).catch(() => {});
  };
  return <Ctx.Provider value={{ c: isDark ? Palettes.dark : Palettes.light, isDark, setDark }}>{children}</Ctx.Provider>;
}
export const useAppTheme = () => useContext(Ctx);
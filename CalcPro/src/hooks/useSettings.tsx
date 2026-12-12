import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { Accents, makePalette, Palette, ThemeMode } from '../constants/theme';
import type { AngleMode } from '../utils/math';

export type Settings = {
  theme: ThemeMode;
  accent: string;
  haptics: boolean;
  sound: boolean;
  grouping: boolean;
  precision: number;
  angle: AngleMode;
  scientific: boolean;
  saveHistory: boolean;
};

const DEFAULTS: Settings = {
  theme: 'system',
  accent: Accents[0].value,
  haptics: true,
  sound: false,
  grouping: true,
  precision: 8,
  angle: 'deg',
  scientific: false,
  saveHistory: true,
};

const KEY = 'calcpro.settings.v1';

type Ctx = {
  settings: Settings;
  update: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  colors: Palette;
  ready: boolean;
};

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setSettings({ ...DEFAULTS, ...JSON.parse(raw) }))
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const update = useCallback(<K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const colors = useMemo(() => {
    const mode = settings.theme === 'system' ? (system === 'dark' ? 'dark' : 'light') : settings.theme;
    return makePalette(mode, settings.accent);
  }, [settings.theme, settings.accent, system]);

  const value = useMemo(() => ({ settings, update, colors, ready }), [settings, update, colors, ready]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
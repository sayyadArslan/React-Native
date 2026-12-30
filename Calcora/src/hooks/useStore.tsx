import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Mode, themes } from '../constants/calc';

export type Item = { id: string; expr: string; result: string };
const KEY = 'calcora:v1';

function useValue() {
  const [history, setHistory] = useState<Item[]>([]);
  const [mode, setMode] = useState<Mode>('colorful');
  const [haptics, setHaptics] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const d = JSON.parse(raw);
        setHistory(d.history ?? []);
        setMode(d.mode ?? 'colorful');
        setHaptics(d.haptics ?? true);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify({ history, mode, haptics })).catch(() => {});
  }, [ready, history, mode, haptics]);

  return {
    ready, history, mode, setMode, haptics, setHaptics,
    theme: themes[mode],
    add: (expr: string, result: string) =>
      setHistory((h) => [{ id: `${Date.now()}`, expr, result }, ...h].slice(0, 100)),
    remove: (id: string) => setHistory((h) => h.filter((x) => x.id !== id)),
    clear: () => setHistory([]),
    tap: () => {
      if (haptics) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    },
  };
}

const Ctx = createContext<ReturnType<typeof useValue> | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useValue()}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx)!;
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useSyncExternalStore } from 'react';

export type Settings = {
  fontSize: number;
  tabSize: 2 | 4;
  wordWrap: boolean;
  lineNumbers: boolean;
  autoSave: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  fontSize: 14,
  tabSize: 2,
  wordWrap: false,
  lineNumbers: true,
  autoSave: true,
};

const KEY = 'devstudio.settings.v1';
let state: Settings = DEFAULT_SETTINGS;
let loaded: Promise<void> | null = null;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function loadSettings() {
  if (!loaded) {
    loaded = AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) {
          state = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
          emit();
        }
      })
      .catch(() => {});
  }
  return loaded;
}

/** Shared store: every screen sees the same settings instantly. */
export function useSettings() {
  const settings = useSyncExternalStore(subscribe, () => state);
  useEffect(() => {
    loadSettings();
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    state = { ...state, ...patch };
    emit();
    AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, []);

  return { settings, update };
}
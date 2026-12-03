import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ACCENTS, ThemeMode } from '@/constants/theme';

type S = {
  accent: string;
  theme: ThemeMode;
  setAccent: (c: string) => void;
  setTheme: (t: ThemeMode) => void;
};

export const useSettings = create<S>()(
  persist(
    (set) => ({
      accent: ACCENTS[0],
      theme: 'amoled',
      setAccent: (accent) => set({ accent }),
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'sonexa-settings', storage: createJSONStorage(() => AsyncStorage) }
  )
);
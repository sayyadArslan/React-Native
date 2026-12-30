import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { ActivityIndicator, useColorScheme, View } from 'react-native';
import { palette } from '../constants/colors';

export type Note = { id: string; title: string; description: string; createdAt: number; updatedAt: number; pinned: boolean };

function useStore() {
  const system = useColorScheme();
  const [notes, setNotes] = useState<Note[]>([]);
  const [mode, setMode] = useState<'light' | 'dark' | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    (async () => {
      try {
        const [n, m] = await Promise.all([AsyncStorage.getItem('notes'), AsyncStorage.getItem('mode')]);
        if (n) setNotes(JSON.parse(n));
        if (m === 'light' || m === 'dark') setMode(m);
        setStatus('ready');
      } catch {
        setStatus('error'); // don't overwrite data that failed to load
      }
    })();
  }, []);

  useEffect(() => {
    if (status === 'ready') AsyncStorage.setItem('notes', JSON.stringify(notes)).catch(() => {});
  }, [notes, status]);

  const isDark = (mode ?? system) === 'dark';

  return {
    notes,
    status,
    isDark,
    colors: isDark ? palette.dark : palette.light,
    toggleTheme: () => {
      const next = isDark ? 'light' : 'dark';
      setMode(next);
      AsyncStorage.setItem('mode', next).catch(() => {});
    },
    addNote: (title: string, description: string) => {
      const now = Date.now();
      const id = `${now}-${Math.random().toString(36).slice(2, 7)}`;
      setNotes((p) => [{ id, title, description, createdAt: now, updatedAt: now, pinned: false }, ...p]);
      return id;
    },
    updateNote: (id: string, title: string, description: string) =>
      setNotes((p) => p.map((n) => (n.id === id ? { ...n, title, description, updatedAt: Date.now() } : n))),
    deleteNote: (id: string) => setNotes((p) => p.filter((n) => n.id !== id)),
    togglePin: (id: string) => setNotes((p) => p.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n))),
  };
}

const Ctx = createContext<ReturnType<typeof useStore> | null>(null);
export const useApp = () => useContext(Ctx)!;
export const formatDate = (t: number) => new Date(t).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });

export function AppProvider({ children }: { children: ReactNode }) {
  const store = useStore();
  if (store.status === 'loading') return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: store.colors.bg }}><ActivityIndicator /></View>;
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}
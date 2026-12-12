import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type HistoryItem = { id: string; expression: string; result: number; createdAt: number };

const KEY = 'calcpro.history.v1';
const MAX_ITEMS = 200;

type Ctx = {
  items: HistoryItem[];
  add: (expression: string, result: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const HistoryContext = createContext<Ctx | null>(null);

export function HistoryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setItems(JSON.parse(raw)))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(items)).catch(() => {});
  }, [items, loaded]);

  const add = useCallback((expression: string, result: number) => {
    const item = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, expression, result, createdAt: Date.now() };
    setItems((prev) => [item, ...prev].slice(0, MAX_ITEMS));
  }, []);

  const remove = useCallback((id: string) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => ({ items, add, remove, clear }), [items, add, remove, clear]);
  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>;
}

export function useHistory() {
  const ctx = useContext(HistoryContext);
  if (!ctx) throw new Error('useHistory must be used inside HistoryProvider');
  return ctx;
}
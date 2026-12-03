import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

const KEY = '@islamic_toolkit_history';

export type HistoryItem = {
  id: string;
  type: string;
  title: string;
  lines: string[];
  date: string;
};

async function read(): Promise<HistoryItem[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function addHistory(item: Omit<HistoryItem, 'id' | 'date'>) {
  const list = await read();
  const entry: HistoryItem = {
    ...item,
    id: Date.now().toString(),
    date: new Date().toISOString(),
  };
  await AsyncStorage.setItem(KEY, JSON.stringify([entry, ...list]));
}

export function useHistory() {
  const [items, setItems] = useState<HistoryItem[]>([]);

  const load = useCallback(async () => setItems(await read()), []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const remove = async (id: string) => {
    const next = items.filter((i) => i.id !== id);
    setItems(next);
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
  };

  const clear = async () => {
    setItems([]);
    await AsyncStorage.removeItem(KEY);
  };

  return { items, remove, clear };
}
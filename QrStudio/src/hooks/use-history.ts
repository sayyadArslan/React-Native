import AsyncStorage from '@react-native-async-storage/async-storage';

export type Scan = { id: string; data: string; type: string; time: number };
const KEY = 'history';

export async function getHistory(): Promise<Scan[]> {
  try { return JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]'); } catch { return []; }
}
const save = (list: Scan[]) => AsyncStorage.setItem(KEY, JSON.stringify(list));

export async function addScan(data: string, type: string) {
  const item = { id: String(Date.now()), data, type, time: Date.now() };
  await save([item, ...(await getHistory())].slice(0, 100));
  return item;
}
export const removeScan = async (id: string) => save((await getHistory()).filter((s) => s.id !== id));
export const clearHistory = () => AsyncStorage.removeItem(KEY);
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Alert, useColorScheme } from 'react-native';
import { Accent, getColors, Mode, Priority } from '../constants/taskora';

export type Task = {
  id: string; title: string; description: string; priority: Priority; label: string;
  due: string; done: boolean; doneAt?: string;
};
type Data = { tasks: Task[]; labels: string[]; mode: Mode; accent: Accent };

const KEY = 'taskora-data';
const START: Data = { tasks: [], labels: ['Work', 'Personal', 'Shopping', 'Study'], mode: 'System', accent: 'Lavender' };

function useStore() {
  const [data, setData] = useState<Data>(START);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => { if (v) setData({ ...START, ...JSON.parse(v) }); setReady(true); })
      .catch(() => Alert.alert('Could not load tasks', 'Please restart the app.'));
  }, []);
  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => Alert.alert('Could not save'));
  }, [data, ready]);

  const save = (t: Task) =>
    setData((d) => ({ ...d, tasks: d.tasks.some((x) => x.id === t.id) ? d.tasks.map((x) => (x.id === t.id ? t : x)) : [t, ...d.tasks] }));
  const removeWhere = (match: (t: Task) => boolean) =>
    setData((d) => ({ ...d, tasks: d.tasks.filter((t) => !match(t)) }));
  const addLabel = (name: string) => setData((d) => (d.labels.includes(name) ? d : { ...d, labels: [...d.labels, name] }));
  const removeLabel = (name: string) =>
    setData((d) => ({ ...d, labels: d.labels.filter((l) => l !== name), tasks: d.tasks.map((t) => (t.label === name ? { ...t, label: '' } : t)) }));

  const setTheme = (t: { mode?: Mode; accent?: Accent }) => setData((d) => ({ ...d, ...t }));

  return { ...data, setTheme, ready, save, removeWhere, addLabel, removeLabel };
}

const Ctx = createContext<ReturnType<typeof useStore> | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useStore()}>{children}</Ctx.Provider>;
}
export const useTasks = () => useContext(Ctx)!;
export function useTheme() {
  const system = useColorScheme();
  const { mode, accent } = useTasks();
  return getColors(mode === 'Dark' || (mode === 'System' && system === 'dark'), accent);
}
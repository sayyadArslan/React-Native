import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';

export type Doc = { id: string; name: string; size: number; openedAt: number; favorite: boolean; page: number };
type Data = { docs: Doc[]; theme: 'light' | 'dark' | null };

const KEY = 'pdflex:v1';
const RED = '#E8050F';
const light = { dark: false, bg: '#FFFFFF', card: '#F2F2F2', text: '#000000', muted: '#666666', red: RED };
const dark = { dark: true, bg: '#000000', card: '#161616', text: '#FFFFFF', muted: '#9A9A9A', red: RED };

const folder = () => new Directory(Paths.document, 'pdfs');
export const fileFor = (id: string) => new File(folder(), `${id}.pdf`);

function useStoreValue() {
  const system = useColorScheme();
  const [data, setData] = useState<Data>({ docs: [], theme: null });
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState('');
  const fail = (e: unknown) => setStorageError(e instanceof Error ? e.message : String(e));

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((s) => { if (s) setData(JSON.parse(s)); setReady(true); })
      .catch(fail); // read fail ho to ready false rahe, purana data overwrite na ho
  }, []);
  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(data)).then(() => setStorageError('')).catch(fail);
  }, [data, ready]);

  const update = (id: string, patch: Partial<Doc>) =>
    setData((d) => ({ ...d, docs: d.docs.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));

  // User ki chuni hui PDF app ke private folder mein copy hoti hai
  async function pick(): Promise<string | null> {
    const res = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
    if (res.canceled) return null;
    const { uri, name, size = 0 } = res.assets[0];
    const old = data.docs.find((x) => x.name === name && x.size === size);
    const id = old?.id ?? String(Date.now());
    folder().create({ idempotent: true, intermediates: true });
    const source = new File(uri);
    const target = fileFor(id);
    if (!target.exists) {
      try {
        await source.copy(target);
      } catch (e) {
        if (target.exists) target.delete(); // adhoori copy na bache
        throw e;
      }
    }
    // Pehle Recent mein add karein, cleanup baad mein
    setData((d) => {
      const prev = d.docs.find((x) => x.id === id);
      const doc = { favorite: false, page: 0, ...prev, id, name, size, openedAt: Date.now() };
      return { ...d, docs: [doc, ...d.docs.filter((x) => x.id !== id)] };
    });
    try {
      source.delete(); // cache copy saaf
    } catch {
      // cache saaf na ho to bhi file khulni chahiye
    }
    return id;
  }

  function remove(id: string) {
    if (fileFor(id).exists) fileFor(id).delete();
    setData((d) => ({ ...d, docs: d.docs.filter((x) => x.id !== id) }));
  }

  const isDark = (data.theme ?? system) === 'dark';
  return {
    docs: data.docs, ready, storageError, pick, update, remove,
    theme: data.theme,
    colors: isDark ? dark : light,
    setTheme: (theme: Data['theme']) => setData((d) => ({ ...d, theme })),
  };
}

const Ctx = createContext<ReturnType<typeof useStoreValue> | null>(null);
export const useStore = () => useContext(Ctx)!;
export function StoreProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useStoreValue()}>{children}</Ctx.Provider>;
}
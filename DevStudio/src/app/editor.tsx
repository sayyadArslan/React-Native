import * as DocumentPicker from 'expo-document-picker';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, BackHandler, KeyboardAvoidingView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionSheet } from '@/components/ActionSheet';
import { AppBar } from '@/components/AppBar';
import { CodeEditor, EditorHandle } from '@/components/CodeEditor';
import { FileDrawer } from '@/components/FileDrawer';
import { FindBar } from '@/components/FindBar';
import { IconButton } from '@/components/IconButton';
import { PromptModal } from '@/components/PromptModal';
import { SymbolBar } from '@/components/SymbolBar';
import { Toast } from '@/components/Toast';
import { Colors, Mono } from '@/constants/theme';
import { useKeyboardVisible } from '@/hooks/useKeyboardVisible';
import { useSettings } from '@/hooks/useSettings';
import { useToast } from '@/hooks/useToast';
import {
  createFile, deleteFile, exportUri, importFile, isHtml, langOf, listFiles, mimeOf,
  ProjectFile, readFile, renameFile, writeFile,
} from '@/utils/storage';

type PromptState = { mode: 'new' } | { mode: 'rename'; path: string } | null;

export default function EditorScreen() {
  const { project } = useLocalSearchParams<{ project: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardVisible();
  const { settings } = useSettings();
  const toast = useToast();

  const editor = useRef<EditorHandle>(null);
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const activeRef = useRef<string | null>(null);
  const dirtyRef = useRef(false);
  const changeId = useRef(0);
  const [dirty, setDirty] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const [cursor, setCursor] = useState({ line: 1, col: 1 });
  const [drawer, setDrawer] = useState(false);
  const [findOpen, setFindOpen] = useState(false);
  const [matches, setMatches] = useState<number | null>(null);
  const [prompt, setPrompt] = useState<PromptState>(null);
  const [sheetFor, setSheetFor] = useState<string | null>(null);

  const refreshFiles = useCallback(async () => {
    const f = await listFiles(project);
    setFiles(f);
    return f;
  }, [project]);

  // ----- saving -----
  const persist = useCallback(async () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    const path = activeRef.current;
    if (!path || !dirtyRef.current || !editor.current) return;
    const id = changeId.current;
    const doc = await editor.current.getContent();
    await writeFile(project, path, doc);
    if (changeId.current === id) { dirtyRef.current = false; setDirty(false); }
  }, [project]);

  const onChange = useCallback(() => {
    changeId.current += 1;
    dirtyRef.current = true;
    setDirty(true);
    if (settings.autoSave) {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => { persist(); }, 900);
    }
  }, [settings.autoSave, persist]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => {
      if (st !== 'active' && settings.autoSave) persist();
    });
    return () => sub.remove();
  }, [persist, settings.autoSave]);

  // ----- opening files -----
  const openFile = useCallback(async (path: string) => {
    await persist();
    const content = await readFile(project, path);
    activeRef.current = path;
    dirtyRef.current = false;
    setActive(path);
    setDirty(false);
    setCursor({ line: 1, col: 1 });
    editor.current?.setContent(content, langOf(path));
  }, [project, persist]);

  useEffect(() => {
    (async () => {
      const f = await refreshFiles();
      const first = f.find((x) => x.path === 'index.html') ?? f[0];
      if (first) await openFile(first.path);
      else setDrawer(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ----- navigation -----
  const goBack = useCallback(() => {
    if (dirtyRef.current && !settings.autoSave) {
      Alert.alert('Unsaved changes', 'Save before leaving?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => router.back() },
        { text: 'Save', onPress: async () => { await persist(); router.back(); } },
      ]);
      return;
    }
    persist().finally(() => router.back());
  }, [persist, router, settings.autoSave]);

  useFocusEffect(useCallback(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (findOpen) { setFindOpen(false); return true; }
      goBack();
      return true;
    });
    return () => sub.remove();
  }, [goBack, findOpen]));

  // ----- toolbar actions -----
  const onSave = async () => {
    await persist();
    toast.show('Saved');
  };

  const onPreview = async () => {
    const entry =
      active && isHtml(active)
        ? active
        : files.find((f) => f.path === 'index.html')?.path ?? files.find((f) => isHtml(f.path))?.path;
    if (!entry) { toast.show('Add an HTML file to preview'); return; }
    await persist();
    router.push({ pathname: '/preview', params: { project, entry } });
  };

  // ----- file manager actions -----
  const submitPrompt = async (value: string) => {
    if (!prompt) return;
    try {
      if (prompt.mode === 'new') {
        const path = await createFile(project, value);
        setPrompt(null);
        setDrawer(false);
        await refreshFiles();
        await openFile(path);
      } else {
        const old = prompt.path;
        if (old === activeRef.current) await persist();
        const to = await renameFile(project, old, value);
        if (old === activeRef.current) {
          activeRef.current = to;
          setActive(to);
          editor.current?.setContent(await readFile(project, to), langOf(to));
        }
        setPrompt(null);
        await refreshFiles();
      }
    } catch (e: any) { toast.show(e.message ?? 'Something went wrong'); }
  };

  const confirmDelete = (path: string) =>
    Alert.alert('Delete file', `Delete "${path}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          await deleteFile(project, path);
          if (path === activeRef.current) {
            activeRef.current = null;
            dirtyRef.current = false;
            setActive(null);
            setDirty(false);
            editor.current?.setContent('', 'html');
          }
          const f = await refreshFiles();
          if (path === active && f[0]) openFile(f[0].path);
        },
      },
    ]);

  const exportFile = async (path: string) => {
    try {
      if (path === activeRef.current) await persist();
      if (!(await Sharing.isAvailableAsync())) { toast.show('Sharing is not available on this device'); return; }
      await Sharing.shareAsync(exportUri(project, path), { mimeType: mimeOf(path), dialogTitle: `Export ${path}` });
    } catch (e: any) { toast.show(e.message ?? 'Export failed'); }
  };

  const onImport = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({ type: '*/*', multiple: true, copyToCacheDirectory: true });
      if (res.canceled) return;
      let ok = 0;
      let skipped = 0;
      for (const a of res.assets) {
        try { await importFile(project, a.uri, a.name); ok++; } catch { skipped++; }
      }
      const f = await refreshFiles();
      if (!activeRef.current && f[0]) await openFile(f[0].path);
      toast.show(`${ok} imported${skipped ? `, ${skipped} skipped (only .html .css .js .json)` : ''}`);
    } catch (e: any) { toast.show(e.message ?? 'Import failed'); }
  };

  const sheetActions = sheetFor ? [
    { label: 'Rename', onPress: () => setPrompt({ mode: 'rename', path: sheetFor }) },
    { label: 'Export', onPress: () => exportFile(sheetFor) },
    { label: 'Delete', destructive: true, onPress: () => confirmDelete(sheetFor) },
  ] : [];

  return (
    <SafeAreaView style={s.root} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <AppBar
          title={active ?? 'No file open'}
          subtitle={`${project}${dirty ? ' · unsaved' : ''}`}
          onBack={goBack}
          onTitlePress={() => setDrawer(true)}
          right={
            <>
              <IconButton name="save-outline" label="Save" onPress={onSave} dot={dirty && !settings.autoSave} />
              <IconButton name="search" label="Find and replace" onPress={() => setFindOpen((v) => !v)} />
              <IconButton name="code-working-outline" label="Format code" onPress={() => editor.current?.format()} />
              <IconButton name="play" label="Live preview" onPress={onPreview} />
            </>
          }
        />

        {findOpen && (
          <FindBar
            matches={matches}
            onFind={(o) => editor.current?.find(o)}
            onClose={() => { setFindOpen(false); editor.current?.find({ action: 'update', search: '', replace: '', caseSensitive: false }); }}
          />
        )}

        <View style={{ flex: 1 }}>
          <CodeEditor
            ref={editor}
            settings={settings}
            onChange={onChange}
            onCursor={(line, col) => setCursor({ line, col })}
            onMatches={setMatches}
            onFormatted={() => toast.show('Formatted')}
            onError={(m) => toast.show(m)}
          />
          {!active && (
            <View style={s.placeholder}>
              <Text style={s.phTitle}>No file open</Text>
              <Text style={s.phText}>Tap the file name above to create or open a file.</Text>
            </View>
          )}
        </View>

        <SymbolBar editor={editor} />
        <View style={[s.status, { paddingBottom: keyboard ? 6 : Math.max(insets.bottom, 6) }]}>
          <Text style={s.statusText}>{active ? langOf(active).toUpperCase() : '—'}</Text>
          <Text style={s.statusText}>Ln {cursor.line}, Col {cursor.col}</Text>
          <Text style={s.statusText}>{dirty ? (settings.autoSave ? 'Saving…' : 'Unsaved') : 'Saved'}</Text>
        </View>
        <Toast message={toast.message} bottom={110} />
      </KeyboardAvoidingView>

      <FileDrawer
        visible={drawer}
        project={project}
        files={files}
        active={active}
        onClose={() => setDrawer(false)}
        onOpen={openFile}
        onNew={() => setPrompt({ mode: 'new' })}
        onImport={onImport}
        onMore={setSheetFor}
      />

      <PromptModal
        visible={!!prompt}
        title={prompt?.mode === 'rename' ? 'Rename file' : 'New file'}
        placeholder="index.html or css/style.css"
        initialValue={prompt?.mode === 'rename' ? prompt.path : ''}
        confirmLabel={prompt?.mode === 'rename' ? 'Rename' : 'Create'}
        onSubmit={submitPrompt}
        onCancel={() => setPrompt(null)}
      />
      <ActionSheet visible={!!sheetFor} title={sheetFor ?? undefined} actions={sheetActions} onClose={() => setSheetFor(null)} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  placeholder: { ...StyleSheet.absoluteFillObject, backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 6 },
  phTitle: { color: Colors.text, fontSize: 18, fontWeight: '800' },
  phText: { color: Colors.muted, textAlign: 'center' },
  status: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 14, paddingTop: 6, backgroundColor: Colors.surface, borderTopWidth: 1, borderTopColor: Colors.border },
  statusText: { color: Colors.muted, fontSize: 11, fontFamily: Mono },
});
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Linking, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { AppBar } from '@/components/AppBar';
import { IconButton } from '@/components/IconButton';
import { Colors, Mono } from '@/constants/theme';
import { buildPreviewHtml, CONSOLE_BRIDGE } from '@/utils/preview';
import { readAllText } from '@/utils/storage';

type Log = { id: number; level: string; text: string };

export default function PreviewScreen() {
  const { project, entry } = useLocalSearchParams<{ project: string; entry: string }>();
  const router = useRouter();
  const [html, setHtml] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);
  const [logs, setLogs] = useState<Log[]>([]);
  const [consoleOpen, setConsoleOpen] = useState(false);

  const load = useCallback(async () => {
    const files = await readAllText(project);
    setLogs([]);
    setHtml(buildPreviewHtml(entry, files));
    setNonce((n) => n + 1);
  }, [project, entry]);

  useEffect(() => { load(); }, [load]);

  const errors = useMemo(() => logs.filter((l) => l.level === 'error').length, [logs]);

  const onMessage = (e: WebViewMessageEvent) => {
    try {
      const m = JSON.parse(e.nativeEvent.data);
      setLogs((l) => [...l.slice(-199), { id: Date.now() + Math.random(), level: m.level, text: m.text }]);
    } catch {}
  };

  return (
    <SafeAreaView style={s.root} edges={['top', 'left', 'right', 'bottom']}>
      <AppBar
        title={entry}
        subtitle={`${project} · preview`}
        onBack={() => router.back()}
        right={
          <>
            <IconButton name="terminal-outline" label="Console" dot={errors > 0} onPress={() => setConsoleOpen((v) => !v)} />
            <IconButton name="refresh" label="Reload preview" onPress={load} />
          </>
        }
      />
      <View style={s.page}>
        {html === null ? (
          <View style={s.center}><ActivityIndicator color={Colors.text} /></View>
        ) : (
          <WebView
            key={nonce}
            source={{ html }}
            originWhitelist={['*']}
            javaScriptEnabled
            domStorageEnabled
            injectedJavaScriptBeforeContentLoaded={CONSOLE_BRIDGE}
            onMessage={onMessage}
            setSupportMultipleWindows={false}
            allowFileAccess={false}
            style={s.web}
            onShouldStartLoadWithRequest={(req) => {
              if (/^https?:\/\//i.test(req.url) && req.isTopFrame !== false) {
                Linking.openURL(req.url).catch(() => {});
                return false;
              }
              return true;
            }}
          />
        )}
      </View>

      {consoleOpen && (
        <View style={s.console}>
          <View style={s.consoleHead}>
            <Text style={s.consoleTitle}>Console</Text>
            <IconButton name="trash-outline" label="Clear console" size={18} onPress={() => setLogs([])} />
          </View>
          <FlatList
            data={logs}
            keyExtractor={(l) => String(l.id)}
            ListEmptyComponent={<Text style={s.consoleEmpty}>console.log output and errors appear here.</Text>}
            renderItem={({ item }) => (
              <Text style={[s.line, item.level === 'error' && s.err, item.level === 'warn' && s.warn]}>
                {item.level === 'error' ? '✕ ' : item.level === 'warn' ? '! ' : '› '}{item.text}
              </Text>
            )}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.bg },
  page: { flex: 1, backgroundColor: '#fff' },
  web: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.bg },
  console: { height: 190, borderTopWidth: 1, borderTopColor: Colors.borderStrong, backgroundColor: Colors.bg },
  consoleHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 14, paddingRight: 4, height: 38, borderBottomWidth: 1, borderBottomColor: Colors.border },
  consoleTitle: { color: Colors.text, fontWeight: '700' },
  consoleEmpty: { color: Colors.dim, padding: 14, fontSize: 12 },
  line: { color: Colors.text, fontFamily: Mono, fontSize: 12, paddingHorizontal: 14, paddingVertical: 4, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border },
  err: { fontWeight: '700', textDecorationLine: 'underline' },
  warn: { color: Colors.muted },
});
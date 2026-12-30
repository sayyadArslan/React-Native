import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { Colors } from '@/constants/theme';
import { EDITOR_HTML } from '@/generated/editorHtml';
import type { Lang } from '@/utils/storage';

export type EditorSettings = { fontSize: number; tabSize: number; wordWrap: boolean; lineNumbers: boolean };

export type FindOptions = {
  action: 'update' | 'next' | 'prev' | 'replace' | 'replaceAll';
  search: string;
  replace: string;
  caseSensitive: boolean;
};

export type EditorHandle = {
  getContent: () => Promise<string>;
  setContent: (doc: string, lang: Lang) => void;
  format: () => void;
  find: (opts: FindOptions) => void;
  insert: (text: string, back?: number) => void;
  command: (name: 'undo' | 'redo' | 'indent' | 'outdent' | 'focus' | 'blur') => void;
};

type Props = {
  settings: EditorSettings;
  onChange: (doc: string) => void;
  onCursor?: (line: number, col: number) => void;
  onFormatted?: () => void;
  onError?: (message: string) => void;
  onMatches?: (count: number) => void;
};

// Source object is created once so the WebView does not reload on re-render.
const SOURCE = { html: EDITOR_HTML };

export const CodeEditor = forwardRef<EditorHandle, Props>(function CodeEditor(props, ref) {
  const web = useRef<WebView>(null);
  const ready = useRef(false);
  const queue = useRef<object[]>([]);
  const cb = useRef(props);
  cb.current = props;
  const lastDoc = useRef('');
  const reqId = useRef(0);
  const pending = useRef(new Map<number, (doc: string) => void>());

  const send = useCallback((msg: object) => {
    if (!ready.current) { queue.current.push(msg); return; }
    web.current?.injectJavaScript(`window.__dsReceive(${JSON.stringify(JSON.stringify(msg))});true;`);
  }, []);

  const { fontSize, tabSize, wordWrap, lineNumbers } = props.settings;
  useEffect(() => {
    send({ type: 'settings', settings: { fontSize, tabSize, wordWrap, lineNumbers } });
  }, [fontSize, tabSize, wordWrap, lineNumbers, send]);

  useImperativeHandle(ref, () => ({
    getContent: () =>
      new Promise<string>((resolve) => {
        const id = ++reqId.current;
        pending.current.set(id, resolve);
        send({ type: 'getDoc', id });
        setTimeout(() => {
          if (pending.current.delete(id)) resolve(lastDoc.current);
        }, 1500);
      }),
    setContent: (doc, lang) => { lastDoc.current = doc; send({ type: 'setDoc', doc, lang }); },
    format: () => send({ type: 'format' }),
    find: (opts) => send({ type: 'find', ...opts }),
    insert: (text, back = 0) => send({ type: 'insert', text, back }),
    command: (name) => send({ type: 'command', name }),
  }), [send]);

  const onMessage = (e: WebViewMessageEvent) => {
    let m: any;
    try { m = JSON.parse(e.nativeEvent.data); } catch { return; }
    switch (m.type) {
      case 'ready': {
        ready.current = true;
        const q = queue.current;
        queue.current = [];
        q.forEach(send);
        break;
      }
      case 'change': lastDoc.current = m.doc; cb.current.onChange(m.doc); break;
      case 'doc': {
        lastDoc.current = m.doc;
        const done = pending.current.get(m.id);
        if (done) { pending.current.delete(m.id); done(m.doc); }
        break;
      }
      case 'cursor': cb.current.onCursor?.(m.line, m.col); break;
      case 'formatted': cb.current.onFormatted?.(); break;
      case 'error': cb.current.onError?.(m.message); break;
      case 'matches': cb.current.onMatches?.(m.count); break;
    }
  };

  return (
    <WebView
      ref={web}
      source={SOURCE}
      originWhitelist={['*']}
      onMessage={onMessage}
      javaScriptEnabled
      domStorageEnabled={false}
      allowFileAccess={false}
      setSupportMultipleWindows={false}
      keyboardDisplayRequiresUserAction={false}
      hideKeyboardAccessoryView
      textZoom={100}
      bounces={false}
      overScrollMode="never"
      style={s.web}
      containerStyle={s.web}
    />
  );
});

const s = StyleSheet.create({
  web: { flex: 1, backgroundColor: Colors.bg },
});
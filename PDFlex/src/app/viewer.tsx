import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { PdfView, type PdfViewRef } from 'react-native-better-pdf';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fileFor, useStore } from '../lib/store';

export default function Viewer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { docs, update, colors: c } = useStore();
  const doc = docs.find((d) => d.id === id);
  const pdf = useRef<PdfViewRef>(null);
  const [query, setQuery] = useState('');
  const [found, setFound] = useState('');
  const [page, setPage] = useState('');
  const [error, setError] = useState('');
  const scale = useRef(1);
  const { bottom } = useSafeAreaInsets();

  useEffect(() => { update(id, { openedAt: Date.now() }); }, [id]);
  if (!doc) return null;

  const button = (label: string, onPress: () => void, name: string) => (
    <Pressable onPress={onPress} accessibilityLabel={name} hitSlop={6} style={{ paddingHorizontal: 12, paddingVertical: 8 }}>
      <Text style={{ color: c.text, fontSize: 20, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
  const zoom = (by: number) => pdf.current?.zoomTo(Math.min(4, Math.max(1, scale.current + by)));

  return (
    <View style={{ flex: 1, paddingBottom: bottom }}>
      <Stack.Screen options={{ title: doc.name }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 }}>
        <TextInput value={query} onChangeText={setQuery} placeholder="Search in PDF" placeholderTextColor={c.muted}
          returnKeyType="search" onSubmitEditing={() => pdf.current?.search(query)}
          style={{ flex: 1, color: c.text, backgroundColor: c.card, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 }} />
        {button('‹', () => pdf.current?.searchPrevious(), 'Previous match')}
        {button('›', () => pdf.current?.searchNext(), 'Next match')}
      </View>
      {!!(error || found) && <Text style={{ color: c.muted, padding: 8 }}>{error || found}</Text>}
      <PdfView
        ref={pdf}
        style={{ flex: 1, backgroundColor: c.card }}
        source={{ uri: fileFor(id).uri }}
        initialPage={doc.page}
        colorScheme={c.dark ? 'dark' : 'light'}
        onPageChange={({ page: p, pageCount }) => { setPage(`${p + 1} / ${pageCount}`); update(id, { page: p }); }}
        onScaleChange={(e) => { scale.current = e.scale; }}
        onSearchChange={(s) => setFound(
          !s.query ? '' : !s.isSupported ? 'Is phone par search available nahi (Android version).'
          : s.matchCount ? `${(s.currentMatch ?? 0) + 1} of ${s.matchCount}`
          : s.isComplete ? 'Koi match nahi mila' : 'Searching…')}
        onError={(e) => setError(e.code === 'password-required'
          ? 'Password wali PDF abhi support nahi hai.' : 'Ye PDF open nahi ho saki.')}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 }}>
        {button('−', () => zoom(-0.5), 'Zoom out')}
        <Text style={{ color: c.muted }}>{page}</Text>
        {button('+', () => zoom(0.5), 'Zoom in')}
      </View>
    </View>
  );
}
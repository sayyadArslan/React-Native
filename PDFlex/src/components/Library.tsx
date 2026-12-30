import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, Text, View } from 'react-native';
import { Doc, useStore } from '../lib/store';

export default function Library({ favorites = false }: { favorites?: boolean }) {
  const { docs, ready, storageError, pick, update, remove, colors: c } = useStore();
  const busy = useRef(false);
  const [opening, setOpening] = useState(false);
  const list = docs.filter((d) => !favorites || d.favorite).sort((a, b) => b.openedAt - a.openedAt);

  const open = (id: string) => router.push({ pathname: '/viewer', params: { id } });
  const add = async () => {
    if (busy.current) return; // double tap par do picker na khulen
    busy.current = true;
    setOpening(true);
    try {
      const id = await pick();
      if (id) open(id);
    } catch (e) {
      Alert.alert('PDF open nahi hui', e instanceof Error ? e.message : String(e));
    } finally {
      busy.current = false;
      setOpening(false);
    }
  };
  const confirmRemove = (d: Doc) =>
    Alert.alert('Remove from PDFlex?', `${d.name}\nOriginal file delete nahi hogi.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => remove(d.id) },
    ]);

  return (
    <View style={{ flex: 1 }}>
      {!!storageError && (
        <Text style={{ color: c.red, paddingHorizontal: 16, paddingTop: 8 }}>Storage error: {storageError}</Text>
      )}
      <FlatList
        data={list}
        keyExtractor={(d) => d.id}
        contentContainerStyle={{ gap: 10, padding: 16, paddingBottom: favorites ? 16 : 96 }}
        ListEmptyComponent={ready ? (
          <View style={{ alignItems: 'center', gap: 8, marginTop: 96, paddingHorizontal: 32 }}>
            <Ionicons name={favorites ? 'star-outline' : 'document-text-outline'} size={56} color={c.muted} />
            <Text style={{ color: c.text, fontSize: 18, fontWeight: '700' }}>
              {favorites ? 'No favorites yet' : 'No recent files'}
            </Text>
            <Text style={{ color: c.muted, textAlign: 'center' }}>
              {favorites ? 'Kisi PDF par star dabayen, wo yahan aa jayegi.' : '“Open PDF” se apni pehli file kholen.'}
            </Text>
          </View>
        ) : undefined}
        renderItem={({ item }) => (
          <Pressable onPress={() => open(item.id)} onLongPress={() => confirmRemove(item)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.card, padding: 14, borderRadius: 14 }}>
            <Ionicons name="document-text" size={32} color={c.red} />
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={{ color: c.text, fontWeight: '600', fontSize: 15 }}>{item.name}</Text>
              <Text style={{ color: c.muted, fontSize: 12, marginTop: 2 }}>
                {(item.size / 1048576).toFixed(1)} MB, {new Date(item.openedAt).toLocaleDateString()}
              </Text>
            </View>
            <Pressable hitSlop={12} onPress={() => update(item.id, { favorite: !item.favorite })}
              accessibilityRole="button" accessibilityLabel={item.favorite ? 'Remove favorite' : 'Add favorite'}>
              <Ionicons name={item.favorite ? 'star' : 'star-outline'} size={24} color={item.favorite ? c.red : c.muted} />
            </Pressable>
          </Pressable>
        )}
      />
      {!favorites && (
        <Pressable onPress={add} disabled={!ready || opening} accessibilityRole="button"
          style={{ position: 'absolute', right: 16, bottom: 16, flexDirection: 'row', alignItems: 'center', gap: 8,
            backgroundColor: c.red, paddingHorizontal: 20, paddingVertical: 14, borderRadius: 28, elevation: 4, opacity: ready ? 1 : 0.5 }}>
          {opening ? <ActivityIndicator color="#FFF" /> : <Ionicons name="add" size={22} color="#FFF" />}
          <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 16 }}>{opening ? 'Opening…' : 'Open PDF'}</Text>
        </Pressable>
      )}
    </View>
  );
}
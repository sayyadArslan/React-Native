import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft, Play, Shuffle } from 'lucide-react-native';
import { byIds, useLibrary } from '@/store/libraryStore';
import { usePlayer } from '@/store/playerStore';
import { useSettings } from '@/store/settingsStore';
import { getPlaylistSongIds, removeFromPlaylist } from '@/services/db';
import { SongItem } from '@/components/SongItem';
import { Song } from '@/types';
import { Colors } from '@/constants/theme';
import { useColors } from '@/hooks/useColors';

export default function Collection() {
  const { kind, key, title } = useLocalSearchParams<{ kind: string; key?: string; title: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const accent = useSettings((s) => s.accent);
  const { songs, favorites } = useLibrary();
  const playQueue = usePlayer((s) => s.playQueue);
  const [plIds, setPlIds] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      if (kind === 'playlist' && key) getPlaylistSongIds(Number(key)).then(setPlIds);
    }, [kind, key])
  );

  const removeSong = async (songId: string) => {
    await removeFromPlaylist(Number(key), songId);
    setPlIds((ids) => ids.filter((x) => x !== songId));
    useLibrary.getState().refreshPlaylists();
  };

  let data: Song[] = [];
  if (kind === 'album') data = songs.filter((s) => s.album === key);
  else if (kind === 'favorites') data = byIds(songs, favorites);
  else if (kind === 'playlist') data = byIds(songs, plIds);

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <ChevronLeft size={28} color={c.text} />
        </Pressable>
        <Text numberOfLines={1} style={styles.title}>{title}</Text>
      </View>
      <View style={styles.actions}>
        <Pressable style={[styles.btn, { backgroundColor: accent }]} onPress={() => data.length && playQueue(data, 0)}>
          <Play size={18} color="#fff" fill="#fff" />
          <Text style={styles.btnText}>Play</Text>
        </Pressable>
        <Pressable
          style={[styles.btn, { backgroundColor: c.card, borderWidth: 1, borderColor: c.border }]}
          onPress={() => data.length && playQueue([...data].sort(() => Math.random() - 0.5), 0)}>
          <Shuffle size={18} color={c.text} />
          <Text style={[styles.btnText, { color: c.text }]}>Shuffle</Text>
        </Pressable>
      </View>
      <FlatList
        data={data}
        keyExtractor={(s) => s.id}
        renderItem={({ item, index }) => (
          <SongItem
            song={item}
            onPress={() => playQueue(data, index)}
            onRemove={kind === 'playlist' ? () => removeSong(item.id) : undefined}
          />
        )}
        ListEmptyComponent={<Text style={styles.empty}>Yahan abhi koi song nahi</Text>}
        contentContainerStyle={{ paddingBottom: 120 }}
      />
    </View>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingBottom: 12 },
    title: { flex: 1, color: c.text, fontSize: 24, fontWeight: '800' },
    actions: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, marginBottom: 10 },
    btn: { flex: 1, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 14 },
    btnText: { color: '#fff', fontWeight: '700' },
    empty: { color: c.textDim, textAlign: 'center', marginTop: 60 },
  });
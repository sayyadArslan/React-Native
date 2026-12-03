import { useMemo } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Heart, ListEnd, ListMusic, ListPlus } from 'lucide-react-native';
import { useSheet } from '@/store/sheetStore';
import { useLibrary } from '@/store/libraryStore';
import { useSettings } from '@/store/settingsStore';
import { usePlayer } from '@/store/playerStore';
import { addToPlaylist } from '@/services/db';
import { Colors } from '@/constants/theme';
import { useColors } from '@/hooks/useColors';

export function SongActionsSheet() {
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const { song, close } = useSheet();
  const { favorites, playlists, toggleFavorite, refreshPlaylists } = useLibrary();
  const accent = useSettings((s) => s.accent);
  if (!song) return null;
  const isFav = favorites.includes(song.id);

  return (
    <Modal transparent animationType="slide" visible onRequestClose={close}>
      <Pressable style={styles.backdrop} onPress={close} />
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <Text numberOfLines={1} style={styles.title}>{song.title}</Text>

        <Pressable style={styles.item} onPress={() => { usePlayer.getState().playNext(song); close(); }}>
          <ListPlus size={20} color={accent} />
          <Text style={styles.itemText}>Play Next</Text>
        </Pressable>
        <Pressable style={styles.item} onPress={() => { usePlayer.getState().addToQueue(song); close(); }}>
          <ListEnd size={20} color={accent} />
          <Text style={styles.itemText}>Add to Queue</Text>
        </Pressable>
        <Pressable style={styles.item} onPress={() => { toggleFavorite(song.id); close(); }}>
          <Heart size={20} color={accent} fill={isFav ? accent : 'transparent'} />
          <Text style={styles.itemText}>{isFav ? 'Remove from Favorites' : 'Add to Favorites'}</Text>
        </Pressable>

        <Text style={styles.section}>ADD TO PLAYLIST</Text>
        <ScrollView style={{ maxHeight: 200 }}>
          {playlists.length === 0 && <Text style={styles.empty}>Pehle Playlists tab mein playlist banao</Text>}
          {playlists.map((p) => (
            <Pressable
              key={p.id}
              style={styles.item}
              onPress={async () => { await addToPlaylist(p.id, song.id); await refreshPlaylists(); close(); }}>
              <ListMusic size={20} color={c.textDim} />
              <Text style={styles.itemText}>{p.name}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: '#000000AA' },
    sheet: { backgroundColor: c.surface, padding: 20, paddingBottom: 34, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
    handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: c.border, marginBottom: 14 },
    title: { color: c.text, fontSize: 18, fontWeight: '700', marginBottom: 6 },
    item: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13 },
    itemText: { color: c.text, fontSize: 16 },
    section: { color: c.textDim, fontSize: 12, letterSpacing: 1, marginTop: 10 },
    empty: { color: c.textDim, paddingVertical: 12 },
  });
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ArrowDownAZ, Clock, Search } from 'lucide-react-native';
import { Screen } from '@/components/Screen';
import { SONG_ITEM_HEIGHT, SongItem } from '@/components/SongItem';
import { useLibrary } from '@/store/libraryStore';
import { usePlayer } from '@/store/playerStore';
import { useSettings } from '@/store/settingsStore';
import { Colors } from '@/constants/theme';
import { useColors } from '@/hooks/useColors';

export default function Songs() {
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const { songs, permission, loading, load } = useLibrary();
  const playQueue = usePlayer((s) => s.playQueue);
  const accent = useSettings((s) => s.accent);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<'date' | 'name'>('date');

  const data = useMemo(() => {
    const t = q.trim().toLowerCase();
    const list = t ? songs.filter((s) => (s.title + s.artist + s.album).toLowerCase().includes(t)) : songs;
    return sort === 'name' ? [...list].sort((a, b) => a.title.localeCompare(b.title)) : list;
  }, [songs, q, sort]);

  if (permission === false) {
    return (
      <Screen title="Songs">
        <View style={styles.center}>
          <Text style={styles.empty}>Music files dekhne ke liye audio permission chahiye</Text>
          <Pressable style={[styles.btn, { backgroundColor: accent }]} onPress={load}>
            <Text style={{ color: '#fff', fontWeight: '700' }}>Grant Access</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      title="Songs"
      subtitle={`${data.length} tracks`}
      right={
        <Pressable onPress={() => setSort(sort === 'date' ? 'name' : 'date')} style={styles.sortBtn}>
          {sort === 'date' ? <Clock size={20} color={accent} /> : <ArrowDownAZ size={20} color={accent} />}
        </Pressable>
      }>
      <View style={styles.search}>
        <Search size={18} color={c.textDim} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search songs, artists, albums"
          placeholderTextColor={c.textDim}
          style={styles.input}
        />
      </View>
      <FlatList
        data={data}
        keyExtractor={(s) => s.id}
        refreshing={loading}
        onRefresh={load}
        getItemLayout={(_, i) => ({ length: SONG_ITEM_HEIGHT, offset: SONG_ITEM_HEIGHT * i, index: i })}
        renderItem={({ item, index }) => <SongItem song={item} onPress={() => playQueue(data, index)} />}
        ListEmptyComponent={<Text style={[styles.empty, { marginTop: 60 }]}>{loading ? 'Scanning...' : 'Koi song nahi mila'}</Text>}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </Screen>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    search: {
      flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 20, marginBottom: 8,
      paddingHorizontal: 14, height: 46, borderRadius: 14, backgroundColor: c.card,
      borderWidth: 1, borderColor: c.border,
    },
    input: { flex: 1, color: c.text, fontSize: 15 },
    sortBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center' },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30, gap: 18 },
    empty: { color: c.textDim, textAlign: 'center', fontSize: 15 },
    btn: { paddingHorizontal: 26, paddingVertical: 14, borderRadius: 14 },
  });
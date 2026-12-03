import { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';
import { ListMusic, Plus } from 'lucide-react-native';
import { Screen } from '@/components/Screen';
import { useLibrary } from '@/store/libraryStore';
import { useSettings } from '@/store/settingsStore';
import { createPlaylist, deletePlaylist } from '@/services/db';
import { Colors } from '@/constants/theme';
import { useColors } from '@/hooks/useColors';

export default function Playlists() {
  const router = useRouter();
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const accent = useSettings((s) => s.accent);
  const { playlists, refreshPlaylists } = useLibrary();
  const [name, setName] = useState('');

  const add = async () => {
    if (!name.trim()) return;
    await createPlaylist(name);
    setName('');
    refreshPlaylists();
  };

  return (
    <Screen title="Playlists" subtitle={`${playlists.length} playlists`}>
      <View style={styles.create}>
        <TextInput
          value={name}
          onChangeText={setName}
          onSubmitEditing={add}
          placeholder="New playlist name"
          placeholderTextColor={c.textDim}
          style={styles.input}
        />
        <Pressable onPress={add} style={[styles.addBtn, { backgroundColor: accent }]}>
          <Plus size={22} color="#fff" />
        </Pressable>
      </View>
      <FlatList
        data={playlists}
        keyExtractor={(p) => String(p.id)}
        itemLayoutAnimation={LinearTransition}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 10, paddingBottom: 30 }}
        ListEmptyComponent={<Text style={styles.empty}>Abhi koi playlist nahi, upar se banao</Text>}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(index * 50)}>
            <Pressable
              style={styles.row}
              onPress={() => router.push({ pathname: '/collection', params: { kind: 'playlist', key: String(item.id), title: item.name } })}
              onLongPress={() =>
                Alert.alert('Delete playlist?', item.name, [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive', onPress: async () => { await deletePlaylist(item.id); refreshPlaylists(); } },
                ])
              }>
              <View style={[styles.icon, { backgroundColor: accent + '33' }]}>
                <ListMusic size={22} color={accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.sub}>{item.count} songs</Text>
              </View>
            </Pressable>
          </Animated.View>
        )}
      />
    </Screen>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    create: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginBottom: 14 },
    input: {
      flex: 1, height: 46, borderRadius: 14, backgroundColor: c.card, color: c.text,
      paddingHorizontal: 14, borderWidth: 1, borderColor: c.border,
    },
    addBtn: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    row: {
      flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 16,
      backgroundColor: c.card, borderWidth: 1, borderColor: c.border,
    },
    icon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    name: { color: c.text, fontSize: 16, fontWeight: '700' },
    sub: { color: c.textDim, fontSize: 13, marginTop: 2 },
    empty: { color: c.textDim, textAlign: 'center', marginTop: 60 },
  });
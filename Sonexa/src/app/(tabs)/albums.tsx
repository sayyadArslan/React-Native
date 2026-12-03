import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Screen } from '@/components/Screen';
import { Artwork } from '@/components/Artwork';
import { useLibrary } from '@/store/libraryStore';
import { Colors } from '@/constants/theme';
import { useColors } from '@/hooks/useColors';

export default function Albums() {
  const router = useRouter();
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const songs = useLibrary((s) => s.songs);

  const albums = useMemo(() => {
    const map = new Map<string, number>();
    songs.forEach((s) => map.set(s.album, (map.get(s.album) ?? 0) + 1));
    return [...map.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name));
  }, [songs]);

  return (
    <Screen title="Albums" subtitle={`${albums.length} albums`}>
      <FlatList
        data={albums}
        numColumns={2}
        keyExtractor={(a) => a.name}
        columnWrapperStyle={{ gap: 14, paddingHorizontal: 20 }}
        contentContainerStyle={{ gap: 18, paddingBottom: 30 }}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(Math.min(index, 8) * 50)} style={{ flex: 1 }}>
            <Pressable
              onPress={() => router.push({ pathname: '/collection', params: { kind: 'album', key: item.name, title: item.name } })}>
              <Artwork seed={item.name} size={160} radius={20} />
              <Text numberOfLines={1} style={styles.name}>{item.name}</Text>
              <Text style={styles.sub}>{item.count} songs</Text>
            </Pressable>
          </Animated.View>
        )}
      />
    </Screen>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    name: { color: c.text, fontWeight: '700', marginTop: 8 },
    sub: { color: c.textDim, fontSize: 12, marginTop: 2 },
  });
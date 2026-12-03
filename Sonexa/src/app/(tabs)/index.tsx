import { useCallback, useMemo } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Heart } from 'lucide-react-native';
import { Screen } from '@/components/Screen';
import { Artwork } from '@/components/Artwork';
import { byIds, useLibrary } from '@/store/libraryStore';
import { usePlayer } from '@/store/playerStore';
import { useSettings } from '@/store/settingsStore';
import { Song } from '@/types';
import { Colors } from '@/constants/theme';
import { useColors } from '@/hooks/useColors';
import { greeting } from '@/utils/format';

function Row({ title, data, delay }: { title: string; data: Song[]; delay: number }) {
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const playQueue = usePlayer((s) => s.playQueue);
  if (!data.length) return null;
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(450)} style={{ marginTop: 22 }}>
      <Text style={styles.section}>{title}</Text>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={data}
        keyExtractor={(s) => s.id}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
        renderItem={({ item, index }) => (
          <Pressable style={{ width: 140 }} onPress={() => playQueue(data, index)}>
            <Artwork seed={item.album + item.title} size={140} radius={20} />
            <Text numberOfLines={1} style={styles.cardTitle}>{item.title}</Text>
            <Text numberOfLines={1} style={styles.cardSub}>{item.artist}</Text>
          </Pressable>
        )}
      />
    </Animated.View>
  );
}

export default function Home() {
  const router = useRouter();
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const accent = useSettings((s) => s.accent);
  const { songs, recent, mostPlayed, favorites, refreshStats } = useLibrary();

  useFocusEffect(useCallback(() => { refreshStats(); }, [refreshStats]));

  const recentSongs = useMemo(() => byIds(songs, recent), [songs, recent]);
  const topSongs = useMemo(() => byIds(songs, mostPlayed), [songs, mostPlayed]);
  const favSongs = useMemo(() => byIds(songs, favorites), [songs, favorites]);

  return (
    <Screen title={greeting()} subtitle={`${songs.length} songs in your library`}>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <Animated.View entering={FadeInDown.delay(80)} style={styles.quickWrap}>
          <Pressable
            style={[styles.quick, { borderColor: accent }]}
            onPress={() => router.push({ pathname: '/collection', params: { kind: 'favorites', title: 'Favorites' } })}>
            <Heart size={20} color={accent} fill={accent} />
            <Text style={styles.quickText}>Favorites ({favorites.length})</Text>
          </Pressable>
          <Pressable
            style={[styles.quick, { borderColor: c.border }]}
            onPress={() => songs.length && usePlayer.getState().playQueue([...songs].sort(() => Math.random() - 0.5), 0)}>
            <Text style={styles.quickText}>🔀 Shuffle All</Text>
          </Pressable>
        </Animated.View>

        <Row title="Recently Played" data={recentSongs} delay={160} />
        <Row title="Most Played" data={topSongs} delay={240} />
        <Row title="Your Favorites" data={favSongs.slice(0, 15)} delay={320} />
        {!recentSongs.length && songs.length > 0 && (
          <Text style={styles.hint}>Koi gaana play karo, yahan Recent aur Most Played aa jayega 🎧</Text>
        )}
      </ScrollView>
    </Screen>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    quickWrap: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, marginTop: 6 },
    quick: {
      flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
      paddingVertical: 16, borderRadius: 16, borderWidth: 1, backgroundColor: c.card,
    },
    quickText: { color: c.text, fontWeight: '700' },
    section: { color: c.text, fontSize: 20, fontWeight: '700', paddingHorizontal: 20, marginBottom: 12 },
    cardTitle: { color: c.text, fontWeight: '600', marginTop: 8 },
    cardSub: { color: c.textDim, fontSize: 12, marginTop: 2 },
    hint: { color: c.textDim, textAlign: 'center', marginTop: 40, paddingHorizontal: 30 },
  });
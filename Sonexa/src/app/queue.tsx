import { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronDown, ChevronLeft, ChevronUp, X } from 'lucide-react-native';
import { Artwork } from '@/components/Artwork';
import { usePlayer } from '@/store/playerStore';
import { useSettings } from '@/store/settingsStore';
import { Colors } from '@/constants/theme';
import { useColors } from '@/hooks/useColors';

const ROW = 64;

export default function Queue() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const accent = useSettings((s) => s.accent);
  const queue = usePlayer((s) => s.queue);
  const index = usePlayer((s) => s.index);

  return (
    <View style={[styles.root, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <ChevronLeft size={28} color={c.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Queue</Text>
          <Text style={styles.sub}>{queue.length} songs</Text>
        </View>
      </View>

      <FlatList
        data={queue}
        extraData={index}
        keyExtractor={(s, i) => `${s.id}-${i}`}
        getItemLayout={(_, i) => ({ length: ROW, offset: ROW * i, index: i })}
        initialScrollIndex={queue.length ? Math.max(0, Math.min(index, queue.length - 1)) : undefined}
        ListEmptyComponent={<Text style={styles.empty}>Queue khali hai</Text>}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        renderItem={({ item, index: i }) => {
          const isCurrent = i === index;
          return (
            <Pressable
              style={[styles.row, isCurrent && { backgroundColor: accent + '22' }]}
              onPress={() => usePlayer.getState().playAt(i)}>
              <Artwork seed={item.album + item.title} size={44} />
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={[styles.name, isCurrent && { color: accent }]}>{item.title}</Text>
                <Text numberOfLines={1} style={styles.artist}>{item.artist}</Text>
              </View>
              <Pressable hitSlop={8} disabled={i === 0} onPress={() => usePlayer.getState().moveInQueue(i, i - 1)}>
                <ChevronUp size={22} color={i === 0 ? c.border : c.textDim} />
              </Pressable>
              <Pressable hitSlop={8} disabled={i === queue.length - 1} onPress={() => usePlayer.getState().moveInQueue(i, i + 1)}>
                <ChevronDown size={22} color={i === queue.length - 1 ? c.border : c.textDim} />
              </Pressable>
              <Pressable hitSlop={8} onPress={() => usePlayer.getState().removeFromQueue(i)}>
                <X size={20} color={c.textDim} />
              </Pressable>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingBottom: 12 },
    title: { color: c.text, fontSize: 24, fontWeight: '800' },
    sub: { color: c.textDim, fontSize: 13 },
    row: { height: ROW, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20 },
    name: { color: c.text, fontSize: 15, fontWeight: '600' },
    artist: { color: c.textDim, fontSize: 12, marginTop: 2 },
    empty: { color: c.textDim, textAlign: 'center', marginTop: 60 },
  });
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { Pause, Play, SkipForward, X } from 'lucide-react-native';
import { usePlayer } from '@/store/playerStore';
import { useSettings } from '@/store/settingsStore';
import { Artwork } from './Artwork';
import { Colors } from '@/constants/theme';
import { useColors } from '@/hooks/useColors';

export function MiniPlayer() {
  const router = useRouter();
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const accent = useSettings((s) => s.accent);
  const { current, isPlaying, position, duration, toggle, next, stop } = usePlayer();
  if (!current) return null;
  const progress = duration > 0 ? Math.min(position / duration, 1) : 0;

  return (
    <Animated.View entering={SlideInDown.springify().damping(16)} exiting={SlideOutDown} style={styles.wrap}>
      <Pressable style={styles.row} onPress={() => router.push('/player')}>
        <Artwork seed={current.album + current.title} size={44} />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={styles.title}>{current.title}</Text>
          <Text numberOfLines={1} style={styles.artist}>{current.artist}</Text>
        </View>
        <Pressable hitSlop={10} onPress={toggle} style={[styles.playBtn, { backgroundColor: accent }]}>
          {isPlaying ? <Pause size={20} color="#fff" fill="#fff" /> : <Play size={20} color="#fff" fill="#fff" />}
        </Pressable>
        <Pressable hitSlop={10} onPress={next}>
          <SkipForward size={22} color={c.text} fill={c.text} />
        </Pressable>
        <Pressable hitSlop={10} onPress={stop}>
          <X size={22} color={c.textDim} />
        </Pressable>
      </Pressable>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: accent }]} />
      </View>
    </Animated.View>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    wrap: {
      marginHorizontal: 10, marginBottom: 6, backgroundColor: c.card,
      borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: c.border,
    },
    row: { flexDirection: 'row', alignItems: 'center', padding: 8, gap: 12 },
    title: { color: c.text, fontWeight: '700', fontSize: 14 },
    artist: { color: c.textDim, fontSize: 12, marginTop: 2 },
    playBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
    track: { height: 3, backgroundColor: c.border },
    fill: { height: 3 },
  });
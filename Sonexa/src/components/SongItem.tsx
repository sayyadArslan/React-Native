import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { Heart, X } from 'lucide-react-native';
import { Song } from '@/types';
import { Artwork } from './Artwork';
import { Colors } from '@/constants/theme';
import { useColors } from '@/hooks/useColors';
import { fmtTime } from '@/utils/format';
import { useSettings } from '@/store/settingsStore';
import { usePlayer } from '@/store/playerStore';
import { useLibrary } from '@/store/libraryStore';
import { useSheet } from '@/store/sheetStore';

export const SONG_ITEM_HEIGHT = 68;

export function SongItem({ song, onPress, onRemove }: { song: Song; onPress: () => void; onRemove?: () => void }) {
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const accent = useSettings((s) => s.accent);
  const isCurrent = usePlayer((s) => s.current?.id === song.id);
  const isFav = useLibrary((s) => s.favorites.includes(song.id));
  const toggleFav = useLibrary((s) => s.toggleFavorite);
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={style}>
      <Pressable
        style={styles.row}
        onPress={onPress}
        onLongPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          useSheet.getState().open(song);
        }}
        onPressIn={() => (scale.value = withSpring(0.97))}
        onPressOut={() => (scale.value = withSpring(1))}>
        <Artwork seed={song.album + song.title} size={52} />
        <View style={styles.info}>
          <Text numberOfLines={1} style={[styles.title, isCurrent && { color: accent }]}>{song.title}</Text>
          <Text numberOfLines={1} style={styles.artist}>{song.artist} • {fmtTime(song.duration)}</Text>
        </View>
        {onRemove && (
          <Pressable hitSlop={12} onPress={onRemove}>
            <X size={20} color={c.textDim} />
          </Pressable>
        )}
        <Pressable hitSlop={12} onPress={() => toggleFav(song.id)}>
          <Heart size={20} color={isFav ? accent : c.textDim} fill={isFav ? accent : 'transparent'} />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    row: { height: SONG_ITEM_HEIGHT, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, gap: 14 },
    info: { flex: 1 },
    title: { color: c.text, fontSize: 16, fontWeight: '600' },
    artist: { color: c.textDim, fontSize: 13, marginTop: 3 },
  });
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Slider from '@react-native-community/slider';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ChevronDown, Gauge, Heart, ListMusic, Moon, Pause, Play,
  Repeat, Repeat1, Shuffle, SkipBack, SkipForward, Square,
} from 'lucide-react-native';
import { Artwork } from '@/components/Artwork';
import { OptionsSheet } from '@/components/OptionsSheet';
import { usePlayer } from '@/store/playerStore';
import { useLibrary } from '@/store/libraryStore';
import { useSettings } from '@/store/settingsStore';
import { Colors } from '@/constants/theme';
import { useColors } from '@/hooks/useColors';
import { fmtTime } from '@/utils/format';

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
const SLEEP_OPTIONS = [
  { label: 'Off', value: 0 },
  { label: '5 minutes', value: 5 },
  { label: '10 minutes', value: 10 },
  { label: '15 minutes', value: 15 },
  { label: '30 minutes', value: 30 },
  { label: '45 minutes', value: 45 },
  { label: '60 minutes', value: 60 },
];

export default function Player() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const accent = useSettings((s) => s.accent);
  const {
    current, isPlaying, position, duration, shuffle, repeat, speed, sleepEndsAt,
    toggle, next, prev, seek, stop, toggleShuffle, cycleRepeat, setSpeed, setSleep,
  } = usePlayer();
  const { favorites, toggleFavorite } = useLibrary();
  const [drag, setDrag] = useState<number | null>(null);
  const [sheet, setSheet] = useState<'speed' | 'sleep' | null>(null);

  const scale = useSharedValue(0.82);
  useEffect(() => {
    scale.value = withSpring(isPlaying ? 1 : 0.82, { damping: 12 });
  }, [isPlaying, scale]);
  const artStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  useEffect(() => {
    if (!current) router.back();
  }, [current, router]);

  if (!current) return null;
  const isFav = favorites.includes(current.id);
  const sleepActive = !!sleepEndsAt;

  return (
    <View style={styles.root}>
      <LinearGradient colors={[accent + '66', c.bg]} style={StyleSheet.absoluteFill} />
      <View style={[styles.content, { paddingTop: insets.top + 10, paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.top}>
          <Pressable onPress={() => router.back()} hitSlop={14}>
            <ChevronDown size={30} color={c.text} />
          </Pressable>
          <Text style={styles.now}>NOW PLAYING</Text>
          <View style={{ width: 30 }} />
        </View>

        <Animated.View style={[styles.art, artStyle]} entering={FadeIn.duration(500)}>
          <Artwork seed={current.album + current.title} size={280} radius={28} />
        </Animated.View>

        <View style={styles.meta}>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={styles.title}>{current.title}</Text>
            <Text numberOfLines={1} style={styles.artist}>{current.artist}</Text>
          </View>
          <Pressable hitSlop={12} onPress={() => toggleFavorite(current.id)}>
            <Heart size={26} color={isFav ? accent : c.text} fill={isFav ? accent : 'transparent'} />
          </Pressable>
        </View>

        <Slider
          style={{ width: '100%', height: 40 }}
          minimumValue={0}
          maximumValue={duration || 1}
          value={drag ?? position}
          minimumTrackTintColor={accent}
          maximumTrackTintColor={c.border}
          thumbTintColor={accent}
          onValueChange={setDrag}
          onSlidingComplete={(v) => { seek(v); setDrag(null); }}
        />
        <View style={styles.times}>
          <Text style={styles.time}>{fmtTime(drag ?? position)}</Text>
          <Text style={styles.time}>{fmtTime(duration)}</Text>
        </View>

        <View style={styles.controls}>
          <Pressable onPress={toggleShuffle} hitSlop={12}>
            <Shuffle size={24} color={shuffle ? accent : c.textDim} />
          </Pressable>
          <Pressable onPress={prev} hitSlop={12}>
            <SkipBack size={34} color={c.text} fill={c.text} />
          </Pressable>
          <Pressable onPress={toggle} style={[styles.playBtn, { backgroundColor: accent }]}>
            {isPlaying ? <Pause size={34} color="#fff" fill="#fff" /> : <Play size={34} color="#fff" fill="#fff" />}
          </Pressable>
          <Pressable onPress={next} hitSlop={12}>
            <SkipForward size={34} color={c.text} fill={c.text} />
          </Pressable>
          <Pressable onPress={cycleRepeat} hitSlop={12}>
            {repeat === 'one' ? <Repeat1 size={24} color={accent} /> : <Repeat size={24} color={repeat === 'all' ? accent : c.textDim} />}
          </Pressable>
        </View>

        <View style={styles.extras}>
          <Pressable style={styles.extraBtn} onPress={() => setSheet('speed')}>
            <Gauge size={20} color={speed !== 1 ? accent : c.textDim} />
            <Text style={[styles.extraText, speed !== 1 && { color: accent }]}>{speed}x</Text>
          </Pressable>
          <Pressable style={styles.extraBtn} onPress={() => setSheet('sleep')}>
            <Moon size={20} color={sleepActive ? accent : c.textDim} />
            <Text style={[styles.extraText, sleepActive && { color: accent }]}>Sleep</Text>
          </Pressable>
          <Pressable style={styles.extraBtn} onPress={() => router.push('/queue')}>
            <ListMusic size={20} color={c.textDim} />
            <Text style={styles.extraText}>Queue</Text>
          </Pressable>
          <Pressable style={styles.extraBtn} onPress={stop}>
            <Square size={20} color={c.textDim} />
            <Text style={styles.extraText}>Stop</Text>
          </Pressable>
        </View>
      </View>

      <OptionsSheet
        visible={sheet === 'speed'}
        title="Playback Speed"
        options={SPEEDS.map((s) => ({ label: `${s}x${s === 1 ? ' (Normal)' : ''}`, value: s, active: s === speed }))}
        onSelect={setSpeed}
        onClose={() => setSheet(null)}
      />
      <OptionsSheet
        visible={sheet === 'sleep'}
        title="Sleep Timer"
        subtitle={
          sleepEndsAt
            ? `Music band hoga: ${new Date(sleepEndsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
            : 'Timer off hai'
        }
        options={SLEEP_OPTIONS}
        onSelect={(m) => setSleep(m || null)}
        onClose={() => setSheet(null)}
      />
    </View>
  );
}

const makeStyles = (c: Colors) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    content: { flex: 1, paddingHorizontal: 24 },
    top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    now: { color: c.textDim, fontSize: 12, letterSpacing: 2, fontWeight: '700' },
    art: { alignItems: 'center', marginTop: 24, marginBottom: 24 },
    meta: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    title: { color: c.text, fontSize: 24, fontWeight: '800' },
    artist: { color: c.textDim, fontSize: 16, marginTop: 4 },
    times: { flexDirection: 'row', justifyContent: 'space-between' },
    time: { color: c.textDim, fontSize: 12 },
    controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20 },
    playBtn: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center' },
    extras: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 24 },
    extraBtn: { alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6 },
    extraText: { color: c.textDim, fontSize: 12, fontWeight: '600' },
  });
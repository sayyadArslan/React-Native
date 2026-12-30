import { useCallback, useState } from 'react';
import { View, Text, Image, Pressable, StyleSheet, ScrollView, useWindowDimensions } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { C, LEVELS, Level } from '../constants/game';

export default function Home() {
  const [level, setLevel] = useState<Level>('medium');
  const [stats, setStats] = useState({ wins: 0, streak: 0, best: 0 });

  const { width, height } = useWindowDimensions();
  const wide = width > height;
  const size = Math.min(wide ? width * 0.36 : width * 0.6, height * 0.75);

  useFocusEffect(useCallback(() => {
    AsyncStorage.getItem('stats').then((v) => v && setStats(JSON.parse(v))).catch(() => {});
  }, []));

  return (
    <ScrollView style={{ backgroundColor: C.night }}
      contentContainerStyle={[s.screen, { flexDirection: wide ? 'row' : 'column' }]}>
      <Image source={require('../../assets/images/goalrush.png')} style={{ width: size, height: size, borderRadius: size * 0.17 }} />
      <View style={s.side}>
        <Text style={s.stats}>Wins {stats.wins}   Streak {stats.streak}   Best streak {stats.best}</Text>
        <View style={s.row}>
          {(Object.keys(LEVELS) as Level[]).map((k) => (
            <Pressable key={k} onPress={() => setLevel(k)} style={[s.chip, level === k && s.active]}>
              <Text style={[s.chipText, level === k && { color: C.night }]}>{LEVELS[k].label}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable style={s.play} onPress={() => router.push({ pathname: '/game', params: { level } })}>
          <Text style={s.playText}>Play match</Text>
        </Pressable>
        <Text style={s.help}>Drag to move the glowing rod. Press Kick to shoot.</Text>
        <Pressable onPress={() => router.push('/privacy')}>
          <Text style={s.link}>Privacy policy</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 28, padding: 16 },
  side: { alignItems: 'center', gap: 10 },
  stats: { color: C.white, fontSize: 15, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 10 },
  chip: { paddingVertical: 8, paddingHorizontal: 18, borderRadius: 20, borderWidth: 2, borderColor: C.yellow },
  active: { backgroundColor: C.yellow },
  chipText: { color: C.white, fontWeight: '700' },
  play: { backgroundColor: C.red, paddingVertical: 16, paddingHorizontal: 64, borderRadius: 16, borderBottomWidth: 6, borderBottomColor: '#8F1016' },
  playText: { color: C.white, fontSize: 24, fontWeight: '900', fontStyle: 'italic' },
  help: { color: C.steel },
  link: { color: C.steel, textDecorationLine: 'underline' },
});
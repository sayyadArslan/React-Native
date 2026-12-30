'use no memo';
import { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Table from '../components/Table';
import { useGameEngine } from '../hooks/useGameEngine';
import { W, H, C, Level } from '../constants/game';

async function saveResult(won: boolean) {
  try {
    const v = await AsyncStorage.getItem('stats');
    const st = v ? JSON.parse(v) : { wins: 0, streak: 0, best: 0 };
    st.wins += won ? 1 : 0;
    st.streak = won ? st.streak + 1 : 0;
    st.best = Math.max(st.best, st.streak);
    await AsyncStorage.setItem('stats', JSON.stringify(st));
  } catch {}
}

export default function Game() {
  const { level = 'medium' } = useLocalSearchParams<{ level: Level }>();
  const [paused, setPaused] = useState(false);
  const engine = useGameEngine(level, paused);
  const { width, height } = useWindowDimensions();
  const scale = Math.max(0.1, Math.min((width - 190) / (W + 52), (height - 12) / (H + 52)));
  const g = engine.world.current;
  const [you, cpu] = g.score;

  useEffect(() => { if (g.over) saveResult(you > cpu); }, [g.over]);

  const button = (text: string, onPress: () => void) => (
    <Pressable style={s.btn} onPress={onPress}><Text style={s.btnText}>{text}</Text></Pressable>
  );

  return (
    <View style={s.screen}>
      <View style={s.side}>
        {button('Pause', () => setPaused(true))}
      </View>
      <View>
        <Table engine={engine} scale={scale} />
        <View pointerEvents="none" style={s.hud}>
          <Text style={[s.score, { backgroundColor: C.red, color: C.white }]}>You {you}</Text>
          <Text style={[s.score, { backgroundColor: C.white, color: C.night }]}>{Math.ceil(g.time)}</Text>
          <Text style={[s.score, { backgroundColor: C.yellow, color: C.night }]}>{cpu} CPU</Text>
        </View>
      </View>
      <View style={s.side}>
        <View style={s.kick} onTouchStart={engine.kick}>
          <Text style={s.kickText}>Kick</Text>
        </View>
      </View>

      {g.goal >= 0 && !g.over && (
        <Text pointerEvents="none" style={s.goal}>{g.goal === 0 ? 'GOAL!' : 'CPU scores'}</Text>
      )}
      {(paused || g.over) && (
        <View style={s.overlay}>
          <View style={s.card}>
            <Text style={s.title}>{g.over ? (you > cpu ? 'You win!' : you < cpu ? 'You lost' : 'Draw') : 'Paused'}</Text>
            <Text style={s.final}>{you} : {cpu}</Text>
            {g.over
              ? button('Play again', () => { engine.restart(); setPaused(false); })
              : button('Resume', () => setPaused(false))}
            {button('Main menu', () => router.back())}
          </View>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.night, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  side: { width: 80, height: '100%', alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 24 },
  hud: { position: 'absolute', top: 2, alignSelf: 'center', flexDirection: 'row', gap: 4, opacity: 0.92 },
  score: { fontSize: 18, fontWeight: '900', paddingHorizontal: 14, paddingVertical: 3, borderRadius: 8, overflow: 'hidden' },
  kick: { width: 76, height: 76, borderRadius: 38, backgroundColor: C.red, borderWidth: 4, borderColor: C.white, alignItems: 'center', justifyContent: 'center' },
  kickText: { color: C.white, fontSize: 18, fontWeight: '900' },
  card: { backgroundColor: '#17306E', borderRadius: 24, borderWidth: 4, borderColor: C.yellow, paddingVertical: 20, paddingHorizontal: 48, alignItems: 'center', gap: 10 },
  final: { color: C.white, fontSize: 28, fontWeight: '900' },
  btn: { backgroundColor: C.white, paddingVertical: 8, paddingHorizontal: 20, borderRadius: 10 },
  btnText: { color: C.night, fontWeight: '800' },
  goal: { position: 'absolute', fontSize: 58, fontWeight: '900', fontStyle: 'italic', color: C.white, textShadowColor: '#000', textShadowRadius: 10 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(5,12,35,0.85)', alignItems: 'center', justifyContent: 'center', gap: 14 },
  title: { color: C.yellow, fontSize: 40, fontWeight: '900' },
});
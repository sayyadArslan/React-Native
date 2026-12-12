import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Starfield } from '@/components/starfield';
import { ScreenHeader } from '@/components/screen-header';
import { NeonButton } from '@/components/neon-button';
import { COLORS } from '@/constants/theme';
import { dailyMissions, todayKey } from '@/constants/missions';
import { useProgress } from '@/store/progress';

export default function Missions() {
  const { p, claimMission } = useProgress();
  const today = todayKey();
  const list = dailyMissions(today);
  const m = p.missions.date === today ? p.missions : { date: today, progress: {} as Record<string, number>, claimed: [] as string[] };

  return (
    <View style={s.root}>
      <Starfield />
      <SafeAreaView style={{ flex: 1 }}>
        <ScreenHeader title="DAILY MISSIONS" right={<Text style={s.coins}>🪙 {p.coins}</Text>} />
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
          <Text style={s.hint}>Har roz 3 nayi missions. Game khel kar progress badhao.</Text>
          {list.map((d, i) => {
            const cur = Math.min(d.target, m.progress[d.id] ?? 0);
            const done = cur >= d.target;
            const claimed = m.claimed.includes(d.id);
            return (
              <Animated.View key={d.id} entering={FadeInDown.delay(i * 90).springify()} style={[s.card, done && { borderColor: COLORS.green }]}>
                <View style={{ flex: 1 }}>
                  <Text style={s.name}>{d.label}</Text>
                  <Text style={s.desc}>{cur} / {d.target}  •  Reward 🪙 {d.reward}</Text>
                  <View style={s.track}>
                    <View style={[s.fill, { width: `${(cur / d.target) * 100}%` as `${number}%` }]} />
                  </View>
                </View>
                <NeonButton
                  small
                  label={claimed ? 'DONE' : done ? 'CLAIM' : 'LOCKED'}
                  color={done && !claimed ? COLORS.green : COLORS.dim}
                  disabled={!done || claimed}
                  onPress={() => {
                    const got = claimMission(d.id);
                    if (got) Alert.alert('Mission complete', `+${got} coins`);
                  }}
                />
              </Animated.View>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  coins: { color: COLORS.gold, fontWeight: '900', fontSize: 16 },
  hint: { color: COLORS.dim, fontSize: 12 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.panel, borderRadius: 14, padding: 14, borderWidth: 2, borderColor: '#243567' },
  name: { color: COLORS.text, fontWeight: '800', fontSize: 15 },
  desc: { color: COLORS.dim, fontSize: 12, marginTop: 2 },
  track: { height: 8, borderRadius: 4, backgroundColor: '#1B2750', marginTop: 8, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: COLORS.cyan },
});
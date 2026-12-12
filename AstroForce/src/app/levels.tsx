import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Starfield } from '@/components/starfield';
import { ScreenHeader } from '@/components/screen-header';
import { COLORS, LEVEL_COUNT } from '@/constants/theme';
import { useProgress } from '@/store/progress';

export default function Levels() {
  const { p } = useProgress();
  const { width } = useWindowDimensions();
  const cell = (width - 32) / 5;
  const data = useMemo(() => Array.from({ length: LEVEL_COUNT }, (_, i) => i + 1), []);

  return (
    <View style={s.root}>
      <Starfield />
      <SafeAreaView style={{ flex: 1 }}>
        <ScreenHeader title="SELECT MISSION" />
        <FlatList
          data={data}
          numColumns={5}
          keyExtractor={(n) => String(n)}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item: n }) => {
            const locked = n > p.unlocked;
            const st = p.stars[n] ?? 0;
            const boss = n % 5 === 0;
            return (
              <Animated.View entering={FadeIn.delay(Math.min(n, 20) * 25)} style={{ width: cell, height: cell, padding: 4 }}>
                <Pressable
                  disabled={locked}
                  onPress={() => router.push({ pathname: '/game', params: { level: String(n) } })}
                  style={[
                    s.cell,
                    { borderColor: locked ? '#2A3A66' : boss ? COLORS.red : COLORS.cyan, opacity: locked ? 0.5 : 1 },
                  ]}
                >
                  <Text style={[s.num, boss && { color: COLORS.red }]}>{locked ? '🔒' : boss ? '☠' : n}</Text>
                  {!locked && <Text style={s.stars}>{'★'.repeat(st) + '☆'.repeat(3 - st)}</Text>}
                </Pressable>
              </Animated.View>
            );
          }}
        />
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  cell: { flex: 1, backgroundColor: COLORS.panel, borderWidth: 2, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  num: { color: COLORS.text, fontSize: 20, fontWeight: '900' },
  stars: { color: COLORS.gold, fontSize: 10, marginTop: 2 },
});
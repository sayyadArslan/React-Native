import React, { useEffect } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  Easing, FadeInDown, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming,
} from 'react-native-reanimated';
import { Starfield } from '@/components/starfield';
import { NeonButton } from '@/components/neon-button';
import { ShipIcon } from '@/components/ship-icon';
import { COLORS, SHIPS } from '@/constants/theme';
import { todayKey } from '@/constants/missions';
import { useProgress } from '@/store/progress';

export default function Menu() {
  const { p, claimDaily } = useProgress();
  const ship = SHIPS[p.ship];
  const float = useSharedValue(0);
  const pulse = useSharedValue(1);
  const today = todayKey();

  useEffect(() => {
    const ease = Easing.inOut(Easing.quad);
    float.value = withRepeat(
      withSequence(withTiming(-14, { duration: 1400, easing: ease }), withTiming(0, { duration: 1400, easing: ease })),
      -1
    );
    pulse.value = withRepeat(withSequence(withTiming(1.05, { duration: 900 }), withTiming(1, { duration: 900 })), -1);
  }, [float, pulse]);

  const shipStyle = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }));
  const playStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  const onDaily = () => {
    const got = claimDaily();
    Alert.alert(got ? 'Daily Reward' : 'Already claimed', got ? `You received ${got} coins!` : 'Come back tomorrow for more.');
  };

  return (
    <View style={s.root}>
      <Starfield />
      <SafeAreaView style={s.safe}>
        <Animated.View entering={FadeInDown.springify()} style={s.top}>
          <View style={s.pill}><Text style={s.pillTxt}>🪙 {p.coins}</Text></View>
          {p.lastDaily !== today && <Text style={s.badge}>🎁 Reward ready!</Text>}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).springify()} style={s.titleBox}>
          <Text style={s.title}>ASTRO</Text>
          <Text style={[s.title, { color: COLORS.cyan }]}>FORCE</Text>
        </Animated.View>

        <Animated.View style={[s.shipBox, shipStyle]}>
          <ShipIcon size={230} body={ship.body} accent={ship.accent} />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(300).springify()} style={s.bottom}>
          <Animated.View style={playStyle}>
            <NeonButton label="START" color={COLORS.gold} onPress={() => router.push('/levels')} style={{ minWidth: 240 }} />
          </Animated.View>
          <View style={s.row}>
            <NeonButton small label="UPGRADES" onPress={() => router.push('/upgrades')} />
            <NeonButton small label="MISSIONS" color={COLORS.gold} onPress={() => router.push('/missions')} />
          </View>
          <View style={s.row}>
            <NeonButton small label="DAILY" color={COLORS.green} onPress={onDaily} />
            <NeonButton small label="PRIVACY" color={COLORS.purple} onPress={() => router.push('/privacy')} />
          </View>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  safe: { flex: 1, paddingHorizontal: 18 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8 },
  pill: { backgroundColor: COLORS.panel, borderColor: COLORS.gold, borderWidth: 2, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6 },
  pillTxt: { color: COLORS.gold, fontWeight: '900', fontSize: 18 },
  badge: { color: COLORS.green, fontWeight: '800' },
  titleBox: { alignItems: 'center', marginTop: 18 },
  title: {
    color: COLORS.text, fontSize: 52, fontWeight: '900', letterSpacing: 8, lineHeight: 56,
    textShadowColor: COLORS.cyan, textShadowRadius: 18,
  },
  shipBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bottom: { alignItems: 'center', gap: 14, paddingBottom: 18 },
  row: { flexDirection: 'row', gap: 10 },
});
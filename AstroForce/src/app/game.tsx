'use no memo';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { GameCanvas } from '@/components/game-canvas';
import { NeonButton } from '@/components/neon-button';
import { COLORS, LEVEL_COUNT, SHIPS, SPECIAL_INFO, WEAPON_INFO } from '@/constants/theme';
import { Engine } from '@/game/engine';
import { useProgress } from '@/store/progress';

export default function GameScreen() {
  const { level } = useLocalSearchParams<{ level?: string }>();
  const lvl = Math.max(1, Math.min(LEVEL_COUNT, parseInt(level ?? '1', 10) || 1));
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { p, finishRun } = useProgress();
  const ship = SHIPS[p.ship];
  const sp = SPECIAL_INFO[ship.special];

  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [, setTick] = useState(0);
  const pausedRef = useRef(false);
  pausedRef.current = paused;
  const savedRef = useRef(false);

  const eng = useMemo(
    () => new Engine(width, height, lvl, p.upgrades, ship.weapon, ship.special),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [run, lvl, width, height]
  );

  useEffect(() => {
    savedRef.current = false;
    setStatus('playing');
    setPaused(false);
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      if (last === 0) last = t;
      const dt = (t - last) / 1000;
      last = t;
      if (!pausedRef.current) {
        eng.update(dt);
        setTick((n) => (n + 1) % 1000000);
      }
      if (eng.status !== 'playing') {
        setStatus(eng.status);
        setTick((n) => (n + 1) % 1000000);
        return; // stop loop
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [eng]);

  const won = status === 'won';
  const reward = eng.coins + (won ? 20 + lvl * 5 : 0);
  const ratio = eng.hp / eng.maxHp;
  const earnedStars = won ? (ratio > 0.7 ? 3 : ratio > 0.35 ? 2 : 1) : 0;

  useEffect(() => {
    if (status === 'playing' || savedRef.current) return;
    savedRef.current = true;
    finishRun({
      level: lvl,
      stars: earnedStars,
      coins: reward,
      won,
      collected: eng.coins,
      kills: eng.kills,
      rocks: eng.rocksKilled,
      bosses: eng.bossKills,
      specials: eng.specialsUsed,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const pan = useMemo(() => {
    let sx = 0, sy = 0;
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => { sx = eng.tx; sy = eng.ty; },
      onPanResponderMove: (_, g) => eng.setTarget(sx + g.dx * 1.1, sy + g.dy * 1.1),
    });
  }, [eng]);

  const boss = eng.enemies.find((e) => e.boss);
  const ready = eng.special >= 100;
  const wInfo = WEAPON_INFO[eng.weapon];

  return (
    <View style={s.root}>
      <GameCanvas e={eng} body={ship.body} accent={ship.accent} />
      <View style={StyleSheet.absoluteFill} {...pan.panHandlers} />

      {/* HUD */}
      <View style={[s.hud, { top: insets.top + 8 }]} pointerEvents="box-none">
        <View>
          <View style={s.hpWrap}><View style={[s.hpFill, { width: 150 * (eng.hp / eng.maxHp) }]} /></View>
          <Text style={s.hudTxt}>LV {lvl}  •  ⚡{eng.power}  •  🪙 {eng.coins}  •  {eng.score}</Text>
          <Text style={[s.hudTxt, { color: wInfo.color }]}>
            {wInfo.label}{eng.weaponT > 0 ? `  ${eng.weaponT.toFixed(0)}s` : ''}
          </Text>
          <Text style={[s.hudTxt, { color: COLORS.gold }]}>
            {eng.comboT > 0 && eng.combo > 1 ? `COMBO x${eng.combo}` : ' '}
          </Text>
        </View>
        <Pressable style={s.pause} onPress={() => setPaused(true)} hitSlop={10}>
          <Text style={s.pauseTxt}>II</Text>
        </Pressable>
      </View>

      {boss && (
        <View style={[s.bossWrap, { top: insets.top + 118 }]} pointerEvents="none">
          <View style={[s.bossFill, { width: (width - 40) * Math.max(0, boss.hp / boss.maxHp) }]} />
        </View>
      )}

      {/* Special ability */}
      <Pressable
        onPress={() => eng.useSpecial()}
        style={[s.special, { bottom: insets.bottom + 20, borderColor: ready ? sp.color : '#2A3A66' }]}
      >
        <View style={[s.spFill, { width: 150 * (eng.special / 100), backgroundColor: sp.color, opacity: ready ? 0.55 : 0.25 }]} />
        <Text style={[s.spTxt, { color: ready ? '#FFFFFF' : COLORS.dim }]}>{ready ? `${sp.label} !` : sp.label}</Text>
      </Pressable>

      <Pressable
        onPress={() => eng.useBomb()}
        style={[s.bomb, { bottom: insets.bottom + 20, opacity: eng.bombs > 0 ? 1 : 0.4 }]}
      >
        <Text style={s.bombTxt}>💣 {eng.bombs}</Text>
      </Pressable>

      {paused && status === 'playing' && (
        <Animated.View entering={FadeIn} style={s.overlay}>
          <Text style={s.title}>PAUSED</Text>
          <NeonButton label="RESUME" onPress={() => setPaused(false)} />
          <NeonButton label="RESTART" color={COLORS.gold} onPress={() => setRun((r) => r + 1)} />
          <NeonButton label="QUIT" color={COLORS.red} onPress={() => router.replace('/')} />
        </Animated.View>
      )}

      {status !== 'playing' && (
        <Animated.View entering={FadeIn} style={s.overlay}>
          <Animated.View entering={ZoomIn.springify()} style={{ alignItems: 'center', gap: 14 }}>
            <Text style={[s.title, { color: won ? COLORS.green : COLORS.red }]}>
              {won ? 'MISSION COMPLETE' : 'MISSION FAILED'}
            </Text>
            {won && <Text style={s.stars}>{'★'.repeat(earnedStars) + '☆'.repeat(3 - earnedStars)}</Text>}
            <Text style={s.reward}>+{reward} 🪙   Score {eng.score}</Text>
            <Text style={s.sub}>Kills {eng.kills}  •  Asteroids {eng.rocksKilled}</Text>
            {won && lvl < LEVEL_COUNT && (
              <NeonButton
                label="NEXT LEVEL"
                color={COLORS.gold}
                onPress={() => router.replace({ pathname: '/game', params: { level: String(lvl + 1) } })}
              />
            )}
            <NeonButton label="RETRY" onPress={() => setRun((r) => r + 1)} />
            <NeonButton label="MENU" color={COLORS.purple} onPress={() => router.replace('/')} />
          </Animated.View>
        </Animated.View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  hud: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  hpWrap: { width: 150, height: 12, borderRadius: 6, backgroundColor: '#1B2750', borderWidth: 1, borderColor: COLORS.green, overflow: 'hidden' },
  hpFill: { height: '100%', backgroundColor: COLORS.green },
  hudTxt: { color: COLORS.text, fontWeight: '800', marginTop: 4, fontSize: 13 },
  pause: { width: 42, height: 42, borderRadius: 10, borderWidth: 2, borderColor: COLORS.cyan, backgroundColor: COLORS.panel, alignItems: 'center', justifyContent: 'center' },
  pauseTxt: { color: COLORS.cyan, fontWeight: '900', fontSize: 16 },
  bossWrap: { position: 'absolute', left: 20, right: 20, height: 10, borderRadius: 5, backgroundColor: '#2A103A', overflow: 'hidden' },
  bossFill: { height: '100%', backgroundColor: '#D13BFF' },
  special: { position: 'absolute', left: 20, width: 150, height: 48, borderRadius: 14, borderWidth: 2, backgroundColor: COLORS.panel, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  spFill: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  spTxt: { fontWeight: '900', fontSize: 14, letterSpacing: 1 },
  bomb: { position: 'absolute', right: 20, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 14, borderWidth: 2, borderColor: COLORS.red, backgroundColor: COLORS.panel },
  bombTxt: { color: COLORS.text, fontWeight: '900', fontSize: 18 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(3,6,20,0.88)', alignItems: 'center', justifyContent: 'center', gap: 14 },
  title: { color: COLORS.text, fontSize: 32, fontWeight: '900', letterSpacing: 3, textAlign: 'center' },
  stars: { color: COLORS.gold, fontSize: 44, letterSpacing: 6 },
  reward: { color: COLORS.gold, fontSize: 18, fontWeight: '800' },
  sub: { color: COLORS.dim, fontSize: 14, fontWeight: '700' },
});
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Starfield } from '@/components/starfield';
import { ScreenHeader } from '@/components/screen-header';
import { NeonButton } from '@/components/neon-button';
import { ShipIcon } from '@/components/ship-icon';

import { COLORS, MAX_UPGRADE, SHIPS, SPECIAL_INFO, upgradeCost, WEAPON_INFO } from '@/constants/theme';
import { UpgradeKey, useProgress } from '@/store/progress';

const ROWS: { k: UpgradeKey; label: string; desc: string }[] = [
  { k: 'damage', label: 'Weapon Damage', desc: '+40% bullet damage per level' },
  { k: 'fireRate', label: 'Fire Rate', desc: 'Shoots faster each level' },
  { k: 'health', label: 'Hull Armor', desc: '+25 max health per level' },
];

export default function Upgrades() {
  const { p, buyUpgrade, buyShip, selectShip } = useProgress();

  return (
    <View style={s.root}>
      <Starfield />
      <SafeAreaView style={{ flex: 1 }}>
        <ScreenHeader title="HANGAR" right={<Text style={s.coins}>🪙 {p.coins}</Text>} />
        <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
          <Text style={s.section}>UPGRADES</Text>
          {ROWS.map((r, i) => {
            const lvl = p.upgrades[r.k];
            const maxed = lvl >= MAX_UPGRADE;
            const cost = upgradeCost(lvl);
            return (
              <Animated.View key={r.k} entering={FadeInDown.delay(i * 80).springify()} style={s.card}>
                <View style={{ flex: 1 }}>
                  <Text style={s.name}>{r.label}</Text>
                  <Text style={s.desc}>{r.desc}</Text>
                  <View style={s.bars}>
                    {Array.from({ length: MAX_UPGRADE }, (_, n) => (
                      <View key={n} style={[s.bar, n < lvl && s.barOn]} />
                    ))}
                  </View>
                </View>
                <NeonButton
                  small
                  label={maxed ? 'MAX' : `🪙 ${cost}`}
                  color={COLORS.gold}
                  disabled={maxed || p.coins < cost}
                  onPress={() => buyUpgrade(r.k)}
                />
              </Animated.View>
            );
          })}

          <Text style={[s.section, { marginTop: 10 }]}>SHIPS</Text>
          <View style={s.grid}>
            {SHIPS.map((sh, i) => {
              const owned = p.owned.includes(i);
              const selected = p.ship === i;
              return (
                <Animated.View
                  key={sh.name}
                  entering={FadeInDown.delay(300 + i * 80).springify()}
                  style={[s.shipCard, selected && { borderColor: COLORS.green }]}
                >
                  <ShipIcon size={90} body={sh.body} accent={sh.accent} />
                  <Text style={s.name}>{sh.name}</Text>
                  <Text style={[s.desc, { color: WEAPON_INFO[sh.weapon].color }]}>{WEAPON_INFO[sh.weapon].label}</Text>
                  <Text style={[s.desc, { color: SPECIAL_INFO[sh.special].color }]}>⚡ {SPECIAL_INFO[sh.special].label}</Text>
                  {owned ? (
                    <NeonButton small label={selected ? 'EQUIPPED' : 'SELECT'} color={COLORS.green} disabled={selected} onPress={() => selectShip(i)} />
                  ) : (
                    <NeonButton small label={`🪙 ${sh.cost}`} color={COLORS.gold} disabled={p.coins < sh.cost} onPress={() => buyShip(i)} />
                  )}
                </Animated.View>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  coins: { color: COLORS.gold, fontWeight: '900', fontSize: 16 },
  section: { color: COLORS.cyan, fontWeight: '900', letterSpacing: 3, fontSize: 14 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.panel, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#243567' },
  name: { color: COLORS.text, fontWeight: '800', fontSize: 16 },
  desc: { color: COLORS.dim, fontSize: 12, marginTop: 2 },
  bars: { flexDirection: 'row', gap: 3, marginTop: 8 },
  bar: { flex: 1, height: 6, borderRadius: 3, backgroundColor: '#1B2750' },
  barOn: { backgroundColor: COLORS.cyan },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  shipCard: { width: '48%', backgroundColor: COLORS.panel, borderRadius: 14, padding: 12, alignItems: 'center', gap: 8, borderWidth: 2, borderColor: '#243567' },
});
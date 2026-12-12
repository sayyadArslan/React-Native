import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { LEVEL_COUNT, MAX_UPGRADE, SHIPS, upgradeCost } from '@/constants/theme';
import { dailyMissions, MissionType, todayKey } from '@/constants/missions';
import type { Stats } from '@/game/engine';

export type UpgradeKey = keyof Stats;

export interface MissionState {
  date: string;
  progress: Record<string, number>;
  claimed: string[];
}

export interface Progress {
  coins: number;
  unlocked: number;
  stars: Record<string, number>;
  upgrades: Stats;
  owned: number[];
  ship: number;
  lastDaily: string;
  missions: MissionState;
}

export interface RunResult {
  level: number;
  stars: number;
  coins: number; // total reward added to wallet
  won: boolean;
  collected: number; // coins picked in run (for missions)
  kills: number;
  rocks: number;
  bosses: number;
  specials: number;
}

const KEY = 'astroforce.progress.v1';
const DEFAULT: Progress = {
  coins: 0,
  unlocked: 1,
  stars: {},
  upgrades: { damage: 0, fireRate: 0, health: 0 },
  owned: [0],
  ship: 0,
  lastDaily: '',
  missions: { date: '', progress: {}, claimed: [] },
};

interface Ctx {
  p: Progress;
  finishRun: (r: RunResult) => void;
  buyUpgrade: (k: UpgradeKey) => boolean;
  buyShip: (i: number) => boolean;
  selectShip: (i: number) => void;
  claimDaily: () => number;
  claimMission: (id: string) => number;
}

const ProgressCtx = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [p, setP] = useState<Progress>(DEFAULT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setP({ ...DEFAULT, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(p)).catch(() => {});
  }, [p, ready]);

  const finishRun = useCallback<Ctx['finishRun']>((r) => {
    setP((prev) => {
      const today = todayKey();
      const m: MissionState =
        prev.missions.date === today ? prev.missions : { date: today, progress: {}, claimed: [] };
      const add: Record<MissionType, number> = {
        kills: r.kills,
        rocks: r.rocks,
        coins: r.collected,
        bosses: r.bosses,
        specials: r.specials,
        wins: r.won ? 1 : 0,
      };
      const progress = { ...m.progress };
      for (const d of dailyMissions(today)) progress[d.id] = (progress[d.id] ?? 0) + add[d.type];

      return {
        ...prev,
        coins: prev.coins + r.coins,
        unlocked: r.won ? Math.max(prev.unlocked, Math.min(LEVEL_COUNT, r.level + 1)) : prev.unlocked,
        stars: r.won
          ? { ...prev.stars, [r.level]: Math.max(prev.stars[r.level] ?? 0, r.stars) }
          : prev.stars,
        missions: { ...m, progress },
      };
    });
  }, []);

  const buyUpgrade = useCallback<Ctx['buyUpgrade']>(
    (k) => {
      const lvl = p.upgrades[k];
      const cost = upgradeCost(lvl);
      if (lvl >= MAX_UPGRADE || p.coins < cost) return false;
      setP({ ...p, coins: p.coins - cost, upgrades: { ...p.upgrades, [k]: lvl + 1 } });
      return true;
    },
    [p]
  );

  const buyShip = useCallback<Ctx['buyShip']>(
    (i) => {
      const cost = SHIPS[i].cost;
      if (p.owned.includes(i) || p.coins < cost) return false;
      setP({ ...p, coins: p.coins - cost, owned: [...p.owned, i], ship: i });
      return true;
    },
    [p]
  );

  const selectShip = useCallback((i: number) => {
    setP((prev) => (prev.owned.includes(i) ? { ...prev, ship: i } : prev));
  }, []);

  const claimDaily = useCallback(() => {
    const today = todayKey();
    if (p.lastDaily === today) return 0;
    setP({ ...p, coins: p.coins + 100, lastDaily: today });
    return 100;
  }, [p]);

  const claimMission = useCallback<Ctx['claimMission']>(
    (id) => {
      const today = todayKey();
      const def = dailyMissions(today).find((d) => d.id === id);
      if (!def) return 0;
      const m: MissionState =
        p.missions.date === today ? p.missions : { date: today, progress: {}, claimed: [] };
      if (m.claimed.includes(id) || (m.progress[id] ?? 0) < def.target) return 0;
      setP({ ...p, coins: p.coins + def.reward, missions: { ...m, claimed: [...m.claimed, id] } });
      return def.reward;
    },
    [p]
  );

  const value = useMemo(
    () => ({ p, finishRun, buyUpgrade, buyShip, selectShip, claimDaily, claimMission }),
    [p, finishRun, buyUpgrade, buyShip, selectShip, claimDaily, claimMission]
  );

  if (!ready) return null;
  return <ProgressCtx.Provider value={value}>{children}</ProgressCtx.Provider>;
}

export function useProgress() {
  const c = useContext(ProgressCtx);
  if (!c) throw new Error('useProgress must be used inside ProgressProvider');
  return c;
}
export type MissionType = 'kills' | 'rocks' | 'coins' | 'bosses' | 'specials' | 'wins';

export interface MissionDef {
  id: string;
  type: MissionType;
  label: string;
  target: number;
  reward: number;
}

export const MISSION_POOL: MissionDef[] = [
  { id: 'k50', type: 'kills', label: 'Destroy 50 enemies', target: 50, reward: 150 },
  { id: 'k120', type: 'kills', label: 'Destroy 120 enemies', target: 120, reward: 350 },
  { id: 'r15', type: 'rocks', label: 'Smash 15 asteroids', target: 15, reward: 120 },
  { id: 'r40', type: 'rocks', label: 'Smash 40 asteroids', target: 40, reward: 300 },
  { id: 'c150', type: 'coins', label: 'Collect 150 coins', target: 150, reward: 150 },
  { id: 'b1', type: 'bosses', label: 'Defeat 1 boss', target: 1, reward: 250 },
  { id: 's2', type: 'specials', label: 'Use special ability 2 times', target: 2, reward: 120 },
  { id: 's5', type: 'specials', label: 'Use special ability 5 times', target: 5, reward: 300 },
  { id: 'w3', type: 'wins', label: 'Win 3 missions', target: 3, reward: 200 },
];

export const todayKey = () => new Date().toISOString().slice(0, 10);

// Same date => same 3 missions
export function dailyMissions(date: string): MissionDef[] {
  let h = 0;
  for (let i = 0; i < date.length; i++) h = (h * 31 + date.charCodeAt(i)) >>> 0;
  const pool = [...MISSION_POOL];
  const out: MissionDef[] = [];
  while (out.length < 3) {
    h = (h * 1664525 + 1013904223) >>> 0;
    out.push(pool.splice(h % pool.length, 1)[0]);
  }
  return out;
}
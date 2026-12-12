export type WeaponType = 'blaster' | 'spread' | 'missile' | 'laser';
export type SpecialType = 'slow' | 'mega' | 'barrage' | 'overdrive';

export const COLORS = {
  bg: '#050816',
  panel: '#0E1A3A',
  panel2: '#14224D',
  cyan: '#2FE6FF',
  gold: '#FFC934',
  red: '#FF4D5E',
  green: '#3DFF9A',
  purple: '#9B5CFF',
  text: '#FFFFFF',
  dim: '#8FA3D1',
};

export const SHIPS: {
  name: string; body: string; accent: string; cost: number;
  weapon: WeaponType; special: SpecialType;
}[] = [
  { name: 'Falcon', body: '#2FE6FF', accent: '#FFFFFF', cost: 0, weapon: 'blaster', special: 'slow' },
  { name: 'Inferno', body: '#FF8A2F', accent: '#FFE08A', cost: 1500, weapon: 'spread', special: 'mega' },
  { name: 'Viper', body: '#4DFF7A', accent: '#E6FFE6', cost: 3000, weapon: 'missile', special: 'barrage' },
  { name: 'Nebula', body: '#B36BFF', accent: '#F0E0FF', cost: 5000, weapon: 'laser', special: 'overdrive' },
];

export const WEAPON_INFO: Record<WeaponType, { label: string; color: string }> = {
  blaster: { label: 'BLASTER', color: '#2FE6FF' },
  spread: { label: 'SPREAD', color: '#FF8A2F' },
  missile: { label: 'MISSILE', color: '#4DFF7A' },
  laser: { label: 'LASER', color: '#B36BFF' },
};

export const SPECIAL_INFO: Record<SpecialType, { label: string; color: string }> = {
  slow: { label: 'TIME SLOW', color: '#2FE6FF' },
  mega: { label: 'MEGA LASER', color: '#FFC934' },
  barrage: { label: 'BARRAGE', color: '#4DFF7A' },
  overdrive: { label: 'OVERDRIVE', color: '#FF4D9E' },
};

export const LEVEL_COUNT = 50;
export const MAX_UPGRADE = 10;
export const upgradeCost = (lvl: number) => 100 + lvl * 120;
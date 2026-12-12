export const Brand = {
  primary: '#1565FF',
  lightBlue: '#9CC0FF',
  navy: '#04164D',
  lightGray: '#F1F5FF',
  veryLightBlue: '#E1ECFF',
};

export const Accents = [
  { name: 'Blue', value: '#1565FF' },
  { name: 'Violet', value: '#7C4DFF' },
  { name: 'Emerald', value: '#12B886' },
  { name: 'Sunset', value: '#FF6B2C' },
  { name: 'Rose', value: '#F2436E' },
  { name: 'Cyan', value: '#00A3E0' },
] as const;

export const Fonts = {
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semibold: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
};

export type ThemeMode = 'system' | 'light' | 'dark' | 'amoled';

export type Palette = {
  isDark: boolean;
  background: string;
  card: string;
  text: string;
  textMuted: string;
  border: string;
  numKey: string;
  sciKey: string;
  fnKey: string;
  fnKeyText: string;
  accent: string;
  danger: string;
};

const BASE = {
  light: {
    isDark: false, background: '#F1F5FF', card: '#FFFFFF', text: '#04164D', textMuted: '#6B7AA6',
    border: '#E1ECFF', numKey: '#FFFFFF', sciKey: '#E7EEFF', danger: '#E5484D',
  },
  dark: {
    isDark: true, background: '#060B20', card: '#0F1633', text: '#F1F5FF', textMuted: '#8A97C2',
    border: '#1C2550', numKey: '#131B3D', sciKey: '#0D1430', danger: '#FF6369',
  },
  amoled: {
    isDark: true, background: '#000000', card: '#0C0C0F', text: '#FFFFFF', textMuted: '#8E8E99',
    border: '#1A1A20', numKey: '#121215', sciKey: '#09090B', danger: '#FF6369',
  },
};

function mix(hex: string, target: string, amount: number) {
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = rgb(hex);
  const b = rgb(target);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * amount).toString(16).padStart(2, '0')).join('');
}

export function makePalette(mode: 'light' | 'dark' | 'amoled', accent: string): Palette {
  const b = BASE[mode];
  return {
    ...b,
    accent,
    fnKey: accent + (b.isDark ? '2B' : '1A'),
    fnKeyText: b.isDark ? mix(accent, '#FFFFFF', 0.35) : accent,
  };
}
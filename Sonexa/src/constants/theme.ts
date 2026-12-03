export type ThemeMode = 'amoled' | 'dark' | 'light';

export type Colors = {
  bg: string;
  surface: string;
  card: string;
  border: string;
  text: string;
  textDim: string;
  danger: string;
};

export const PALETTES: Record<ThemeMode, Colors> = {
  amoled: {
    bg: '#000000', surface: '#0E0E12', card: '#16161D', border: '#24242E',
    text: '#FFFFFF', textDim: '#9A9AAB', danger: '#EF4444',
  },
  dark: {
    bg: '#121216', surface: '#1A1A20', card: '#22222A', border: '#2E2E38',
    text: '#FFFFFF', textDim: '#A0A0B0', danger: '#EF4444',
  },
  light: {
    bg: '#F6F6FA', surface: '#FFFFFF', card: '#FFFFFF', border: '#E4E4EC',
    text: '#111118', textDim: '#6B6B7B', danger: '#DC2626',
  },
};

export const ACCENTS = ['#8B5CF6', '#F59E0B', '#10B981', '#EF4444', '#3B82F6', '#EC4899'];
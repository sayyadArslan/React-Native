import { Platform } from 'react-native';

// Strict black & white palette. Greys are used only for hierarchy.
export const Colors = {
  bg: '#000000',
  surface: '#0C0C0C',
  surface2: '#161616',
  border: '#262626',
  borderStrong: '#4A4A4A',
  text: '#FFFFFF',
  muted: '#8C8C8C',
  dim: '#5A5A5A',
  inverse: '#000000',
} as const;

export const Mono = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
}) as string;

export const Radius = { sm: 8, md: 12, lg: 16 } as const;
import { Skia } from '@shopify/react-native-skia';

const P = (d: string) => Skia.Path.MakeFromSVGString(d)!;

// Unit-size paths (radius ≈ 1), scaled at draw time.
export const PLAYER_PATH = P(
  'M0 -1 L0.32 -0.25 L1 0.7 L0.5 0.55 L0.26 0.95 L-0.26 0.95 L-0.5 0.55 L-1 0.7 L-0.32 -0.25 Z'
);
export const PLAYER_CORE = P('M0 -0.55 L0.17 0.15 L0 0.4 L-0.17 0.15 Z');

export const ENEMY_PATHS = [
  P('M0 1 L0.9 -0.6 L0.3 -0.3 L0 -0.8 L-0.3 -0.3 L-0.9 -0.6 Z'),
  P('M0 1 L0.5 0.3 L1 0.6 L0.7 -0.8 L0 -0.4 L-0.7 -0.8 L-1 0.6 L-0.5 0.3 Z'),
  P('M-0.5 -1 L0.5 -1 L1 -0.4 L1 0.4 L0.5 1 L-0.5 1 L-1 0.4 L-1 -0.4 Z'),
  P('M0 1 L0.7 -0.7 L0 -0.3 L-0.7 -0.7 Z'),
  P('M-1 -0.3 L0 -0.9 L1 -0.3 L0.6 0.7 L0 0.4 L-0.6 0.7 Z'),
];

export const BOSS_PATH = P(
  'M0 1 L0.4 0.5 L1 0.7 L0.8 -0.2 L1 -0.8 L0.4 -0.6 L0 -1 L-0.4 -0.6 L-1 -0.8 L-0.8 -0.2 L-1 0.7 L-0.4 0.5 Z'
);

export const ROCK_PATHS = [
  P('M0.2 -1 L0.8 -0.6 L1 0.1 L0.6 0.9 L-0.2 1 L-0.9 0.5 L-1 -0.3 L-0.5 -0.9 Z'),
  P('M0 -1 L0.6 -0.7 L0.9 0.2 L0.4 0.8 L-0.5 0.95 L-1 0.2 L-0.7 -0.6 Z'),
];
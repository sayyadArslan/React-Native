export const W = 1000, H = 560;           // logical table size
export const BALL_R = 15, MAN_R = 26;
export const GOAL_TOP = 190, GOAL_BOTTOM = 370;
export const MATCH_SECONDS = 90;

export const C = {
  night: '#0B1D4D', pitch: '#1F8F3A', stripe: '#1B8034', wood: '#9A5A24',
  red: '#E5232B', yellow: '#FFD12B', white: '#FFFFFF', steel: '#D7DEE8',
};

export type Level = 'easy' | 'medium' | 'hard';
export const LEVELS: Record<Level, { speed: number; error: number; label: string }> = {
  easy: { speed: 130, error: 45, label: 'Easy' },
  medium: { speed: 210, error: 24, label: 'Medium' },
  hard: { speed: 320, error: 8, label: 'Hard' },
};

// team 0 = you (red, attacks right), team 1 = computer (yellow)
export const RODS = [
  { team: 0, men: 1 }, { team: 0, men: 2 }, { team: 1, men: 3 }, { team: 0, men: 4 },
  { team: 1, men: 4 }, { team: 0, men: 3 }, { team: 1, men: 2 }, { team: 1, men: 1 },
].map((r, i) => ({ ...r, x: 62.5 + i * 125 }));

export const manY = (men: number, i: number) => (H * (i + 1)) / (men + 1);
export const rodLimit = (men: number) => (men === 1 ? 100 : H / (men + 1) - MAN_R);
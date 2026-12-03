import { PALETTES } from '@/constants/theme';
import { useSettings } from '@/store/settingsStore';

export function useColors() {
  const theme = useSettings((s) => s.theme);
  return PALETTES[theme];
}
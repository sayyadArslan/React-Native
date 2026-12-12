import * as Haptics from 'expo-haptics';
import { useCallback } from 'react';
import { useSettings } from './useSettings';

export type FeedbackKind = 'light' | 'medium' | 'heavy';

const STYLE = {
  light: Haptics.ImpactFeedbackStyle.Light,
  medium: Haptics.ImpactFeedbackStyle.Medium,
  heavy: Haptics.ImpactFeedbackStyle.Heavy,
};

export function useFeedback() {
  const { settings } = useSettings();
  return useCallback(
    (kind: FeedbackKind = 'light') => {
      if (settings.haptics) Haptics.impactAsync(STYLE[kind]).catch(() => {});
    },
    [settings.haptics],
  );
}
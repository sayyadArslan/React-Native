export type FeedbackKind = 'light' | 'medium' | 'heavy';

// Haptics removed: no vibration, no extra permissions.
export function useFeedback() {
  return (_kind: FeedbackKind = 'light') => {};
}
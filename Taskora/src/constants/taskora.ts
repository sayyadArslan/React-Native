export const ACCENTS = {
  Lavender: ['#7961D8', '#B9B5FA'], Ocean: ['#2F7DE1', '#A9CBF5'], Emerald: ['#1F9D74', '#A5DFC9'],
  Rose: ['#D6487E', '#F5B5CD'], Orange: ['#D9731A', '#F7C99A'],
};
export type Accent = keyof typeof ACCENTS;
export type Mode = 'System' | 'Light' | 'Dark';

export function getColors(dark: boolean, accent: Accent) {
  const [primary, lavender] = ACCENTS[accent] ?? ACCENTS.Lavender;
  return {
    dark, primary, lavender, success: '#45B889', danger: '#D9536F', warn: '#C98A1B',
    bg: dark ? '#121120' : '#F5F4FC', card: dark ? '#1E1D30' : '#FFFFFF',
    text: dark ? '#F1F0FA' : '#25243A', muted: dark ? '#A3A1BC' : '#77758F',
  };
}
export type Colors = ReturnType<typeof getColors>;
export const shadow = { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 };
export const makeCard = (C: Colors) => ({ backgroundColor: C.card, borderRadius: 18, padding: 16, ...shadow });
export const PRIORITY = { High: '#D9536F', Medium: '#C98A1B', Low: '#45B889' };
export type Priority = keyof typeof PRIORITY;
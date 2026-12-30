export type Mode = 'colorful' | 'dark' | 'light';
export type Theme = {
  bg: string; card: string; op: string; text: string; muted: string;
  accent: string; onAccent: string; danger: string; multi: string[];
};
export const themes: Record<Mode, Theme> = {
  colorful: { bg: '#04060D', card: '#161A26', op: '#252B3D', text: '#FFFFFF', muted: '#8593B5', accent: '#0A84FF', onAccent: '#FFFFFF', danger: '#38D5FF', multi: [] },
  dark: { bg: '#000000', card: '#141416', op: '#232529', text: '#FFFFFF', muted: '#8E929C', accent: '#0A84FF', onAccent: '#FFFFFF', danger: '#FF6B6B', multi: [] },
  light: { bg: '#EEF3FC', card: '#FFFFFF', op: '#D8E4FA', text: '#0B1226', muted: '#56658A', accent: '#0066E6', onAccent: '#FFFFFF', danger: '#D93636', multi: [] },
};

export const format = (n: number) =>
  Number.isFinite(n) ? String(parseFloat(n.toPrecision(12))) : 'Error';

// "−" (unicode) = minus operator, "-" (keyboard) = negative number
export function evaluate(expr: string): number | null {
  const t: string[] = expr.match(/-?[\d.]+(e[+-]?\d+)?|[+−×÷]/g) ?? [];
  if (/^[+−×÷]$/.test(t[t.length - 1] ?? '')) t.pop();
  if (!t.length) return null;
  let total = 0, term = Number(t[0]), sign = 1;
  for (let i = 1; i < t.length; i += 2) {
    const op = t[i], n = Number(t[i + 1]);
    if (op === '×') term *= n;
    else if (op === '÷') term /= n;
    else {
      total += sign * term;
      sign = op === '+' ? 1 : -1;
      term = n;
    }
  }
  const result = total + sign * term;
  return Number.isFinite(result) ? result : null;
}
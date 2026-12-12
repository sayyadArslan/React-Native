import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { Fonts } from '../constants/theme';
import { FeedbackKind } from '../hooks/useFeedback';
import { useSettings } from '../hooks/useSettings';
import { KeyAction } from '../utils/calculator';

type Variant = 'num' | 'fn' | 'op' | 'equals' | 'clear' | 'sci';
export type KeyDef = { label: string; variant: Variant; action: KeyAction; haptic?: FeedbackKind; a11y?: string };

const d = (v: string): KeyDef => ({ label: v, variant: 'num', action: { type: 'digit', value: v } });
const op = (v: '+' | '−' | '×' | '÷'): KeyDef => ({ label: v, variant: 'op', action: { type: 'op', value: v } });
const sci = (label: string, action: KeyAction, a11y?: string): KeyDef => ({ label, variant: 'sci', action, a11y });

export const STANDARD: KeyDef[][] = [
  [
    { label: 'AC', variant: 'clear', action: { type: 'clear' }, haptic: 'medium', a11y: 'All clear' },
    { label: '( )', variant: 'fn', action: { type: 'paren' }, a11y: 'Brackets' },
    { label: '%', variant: 'fn', action: { type: 'postfix', value: '%' }, a11y: 'Percent' },
    op('÷'),
  ],
  [d('7'), d('8'), d('9'), op('×')],
  [d('4'), d('5'), d('6'), op('−')],
  [d('1'), d('2'), d('3'), op('+')],
  [
    { label: '+/−', variant: 'num', action: { type: 'negate' }, a11y: 'Plus minus' },
    d('0'),
    { label: '.', variant: 'num', action: { type: 'dot' }, a11y: 'Decimal' },
    { label: '=', variant: 'equals', action: { type: 'equals' }, haptic: 'medium', a11y: 'Equals' },
  ],
];

export const SCIENTIFIC: KeyDef[][] = [
  [
    sci('sin', { type: 'operand', value: 'sin(' }),
    sci('cos', { type: 'operand', value: 'cos(' }),
    sci('tan', { type: 'operand', value: 'tan(' }),
    sci('log', { type: 'operand', value: 'log(' }),
    sci('ln', { type: 'operand', value: 'ln(' }),
    sci('√', { type: 'operand', value: '√(' }, 'Square root'),
  ],
  [
    sci('x²', { type: 'postfix', value: '^2' }, 'Square'),
    sci('xʸ', { type: 'op', value: '^' }, 'Power'),
    sci('∛', { type: 'operand', value: '∛(' }, 'Cube root'),
    sci('1/x', { type: 'reciprocal' }, 'Reciprocal'),
    sci('x!', { type: 'postfix', value: '!' }, 'Factorial'),
    sci('mod', { type: 'op', value: 'mod' }, 'Modulus'),
  ],
  [
    sci('(', { type: 'operand', value: '(' }),
    sci(')', { type: 'rparen' }),
    sci('π', { type: 'operand', value: 'π' }, 'Pi'),
    sci('e', { type: 'operand', value: 'e' }, 'Euler number'),
    sci('eˣ', { type: 'operand', value: 'e^' }),
    sci('10ˣ', { type: 'operand', value: '10^' }),
  ],
];

function CalcButton({ def, onPress, compact }: { def: KeyDef; onPress: () => void; compact?: boolean }) {
  const { colors, settings } = useSettings();
  const scheme: Record<Variant, { bg: string; fg: string }> = {
    num: { bg: colors.numKey, fg: colors.text },
    fn: { bg: colors.fnKey, fg: colors.fnKeyText },
    sci: { bg: colors.sciKey, fg: colors.text },
    op: { bg: colors.accent, fg: '#FFFFFF' },
    equals: { bg: colors.accent, fg: '#FFFFFF' },
    clear: { bg: colors.danger + '1F', fg: colors.danger },
  };
  const { bg, fg } = scheme[def.variant];
  const isSci = def.variant === 'sci';
  const fontSize = isSci ? (compact ? 15 : 17) : compact ? 22 : def.label.length > 2 ? 24 : 30;

  return (
    <Pressable
      onPress={onPress}
      android_disableSound={!settings.sound}
      accessibilityRole="button"
      accessibilityLabel={def.a11y ?? def.label}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: bg,
          borderRadius: isSci || compact ? 14 : 24,
          transform: [{ scale: pressed ? 0.94 : 1 }],
          opacity: pressed ? 0.82 : 1,
        },
        def.variant === 'num' && !colors.isDark && styles.lift,
        def.variant === 'equals' && {
          shadowColor: colors.accent,
          shadowOpacity: 0.35,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 4 },
          elevation: 4,
        },
      ]}>
      <Text style={{ color: fg, fontSize, fontFamily: def.variant === 'num' ? Fonts.medium : Fonts.semibold }}>
        {def.label}
      </Text>
    </Pressable>
  );
}

export function Pad({
  rows, onKey, compact, style,
}: {
  rows: KeyDef[][]; onKey: (k: KeyDef) => void; compact?: boolean; style?: ViewStyle;
}) {
  const gap = compact ? 6 : 10;
  return (
    <View style={[{ flex: 1, gap }, style]}>
      {rows.map((row, i) => (
        <View key={i} style={{ flex: 1, flexDirection: 'row', gap }}>
          {row.map((k) => (
            <CalcButton key={k.label} def={k} compact={compact} onPress={() => onKey(k)} />
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  btn: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  lift: { shadowColor: '#04164D', shadowOpacity: 0.06, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
});
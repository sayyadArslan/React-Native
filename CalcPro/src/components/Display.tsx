import { StyleSheet, Text, View } from 'react-native';
import { Fonts } from '../constants/theme';
import { useCalculator } from '../hooks/useCalculator';
import { useSettings } from '../hooks/useSettings';
import { formatExpression, formatNumber, isPlainNumber } from '../utils/math';

export function Display({ compact }: { compact?: boolean }) {
  const { state, preview } = useCalculator();
  const { colors, settings } = useSettings();
  const fmt = (n: number) => formatNumber(n, { grouping: settings.grouping, precision: settings.precision });

  const showResult = state.evaluated && state.result !== null;
  const main = showResult ? fmt(state.result!) : formatExpression(state.expr, settings.grouping) || '0';
  const top = showResult && state.lastExpr ? `${formatExpression(state.lastExpr, settings.grouping)} =` : '';
  const sub = state.error
    ? state.error
    : !state.evaluated && preview !== null && !isPlainNumber(state.expr)
      ? `= ${fmt(preview)}`
      : '';

  return (
    <View style={styles.wrap}>
      <Text numberOfLines={2} style={[styles.top, { color: colors.textMuted, fontSize: compact ? 16 : 20 }]}>
        {top}
      </Text>
      <Text
        numberOfLines={compact ? 1 : 3}
        adjustsFontSizeToFit
        minimumFontScale={0.35}
        style={[styles.main, { color: colors.text, fontSize: compact ? 44 : 68, lineHeight: compact ? 52 : 78 }]}>
        {main}
      </Text>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[styles.sub, { color: state.error ? colors.danger : colors.textMuted, fontSize: compact ? 18 : 26 }]}>
        {sub || ' '}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'flex-end', paddingHorizontal: 8, paddingBottom: 6 },
  top: { textAlign: 'right', fontFamily: Fonts.regular },
  main: { textAlign: 'right', fontFamily: Fonts.medium, letterSpacing: -1 },
  sub: { textAlign: 'right', fontFamily: Fonts.regular },
});
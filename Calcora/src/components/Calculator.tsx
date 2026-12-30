import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { evaluate, format } from '../constants/calc';
import { useStore } from '../hooks/useStore';

const ROWS = [['C', '⌫', '÷'], ['7', '8', '9', '×'], ['4', '5', '6', '−'], ['1', '2', '3', '+'], ['0', '.', '=']];
const OPS = ['+', '−', '×', '÷'];

export default function Calculator({ expr, setExpr }: { expr: string; setExpr: (v: string) => void }) {
  const { theme, tap, add } = useStore();
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const preview = /[+−×÷]/.test(expr) ? evaluate(expr) : null;

  function press(k: string) {
    tap();
    setError('');
    const last = expr.split(/[+−×÷]/).pop() ?? '';
    if (k === '=') {
      if (!/[+−×÷]/.test(expr)) return;
      const r = evaluate(expr);
      if (r === null) return setError('Cannot calculate (check divide by 0)');
      add(expr, format(r));
      setExpr(format(r));
      return setDone(true);
    }
    setDone(false);
    if (k === 'C') return setExpr('');
    if (k === '⌫') return setExpr(done ? '' : expr.slice(0, -1));
    if (OPS.includes(k)) {
      if (!expr || expr === '-') return setExpr(k === '−' ? '-' : '');
      return setExpr((OPS.includes(expr.slice(-1)) ? expr.slice(0, -1) : expr) + k);
    }
    const base = done ? '' : expr;
    const cur = done ? '' : last;
    if (k === '.') {
      if (cur.includes('.') || cur.includes('e')) return;
      return setExpr(base + (cur === '' || cur === '-' ? '0.' : '.'));
    }
    if (cur.replace(/\D/g, '').length >= 15) return;
    setExpr((cur === '0' || cur === '-0' ? base.slice(0, -1) : base) + k);
  }

  return (
    <View style={s.wrap}>
      <View style={s.display}>
        <Text numberOfLines={1} adjustsFontSizeToFit style={[s.expr, { color: theme.text }]}>{expr || '0'}</Text>
        <Text style={[s.preview, { color: error ? theme.danger : theme.muted }]}>
          {error || (preview !== null ? `= ${format(preview)}` : ' ')}
        </Text>
      </View>
      {ROWS.map((row) => (
        <View key={row[0]} style={s.row}>
          {row.map((k) => {
            const isOp = OPS.includes(k) || k === '⌫' || k === 'C';
            const color = theme.multi[['⌫', '÷', '×', '−', '+'].indexOf(k)];
            return (
              <Pressable key={k} onPress={() => press(k)} accessibilityLabel={k}
                style={({ pressed }) => [s.key, {
                  flex: k === 'C' || k === '0' ? 2.1 : 1,
                  backgroundColor: color ?? (k === '=' ? theme.accent : isOp ? theme.op : theme.card),
                  opacity: pressed ? 0.6 : 1,
                }]}>
                <Text style={[s.keyText, { color: color || k === '=' ? theme.onAccent : k === 'C' ? theme.danger : theme.text }]}>{k}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, gap: 10 },
  display: { flex: 1, justifyContent: 'flex-end', paddingBottom: 8 },
  expr: { fontSize: 60, fontWeight: '300', textAlign: 'right' },
  preview: { fontSize: 22, textAlign: 'right' },
  row: { flexDirection: 'row', gap: 10 },
  key: { height: 68, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  keyText: { fontSize: 28, fontWeight: '500' },
});
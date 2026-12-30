import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { format } from '../constants/calc';
import { useStore } from '../hooks/useStore';
import { Chips, Field } from './ui';

function Result({ rows }: { rows: [string, string][] }) {
  const { theme, add, tap } = useStore();
  return (
    <View style={{ gap: 10 }}>
      {rows.map(([label, value]) => (
        <Pressable key={label} onPress={() => { tap(); add(label, value); }}
          style={{ backgroundColor: theme.card, padding: 16, borderRadius: 16 }}>
          <Text style={{ color: theme.muted }}>{label}</Text>
          <Text style={{ color: theme.accent, fontSize: 30, fontWeight: '700' }}>{value}</Text>
        </Pressable>
      ))}
      <Text style={{ color: theme.muted }}>Tap a result to save it in history.</Text>
    </View>
  );
}

const valid = (...v: string[]) => v.every((x) => x !== '' && Number.isFinite(Number(x)));

export function Percentage() {
  const [mode, setMode] = useState('% of amount');
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const x = Number(a), y = Number(b);
  const labels = {
    '% of amount': ['Percentage (%)', 'Amount'],
    'What %': ['Value', 'Total'],
    Change: ['Old value', 'New value'],
  }[mode]!;

  let rows: [string, string][] = [];
  if (valid(a, b)) {
    if (mode === '% of amount') {
      const p = (x / 100) * y;
      rows = [[`${a}% of ${b}`, format(p)], [`${b} increased by ${a}%`, format(y + p)], [`${b} decreased by ${a}%`, format(y - p)]];
    } else if (mode === 'What %' && y !== 0) {
      rows = [[`${a} is what % of ${b}`, `${format((x / y) * 100)}%`]];
    } else if (mode === 'Change' && x !== 0) {
      const c = ((y - x) / Math.abs(x)) * 100;
      rows = [[`${c >= 0 ? 'Increase' : 'Decrease'} from ${a} to ${b}`, `${format(Math.abs(c))}%`]];
    }
  }

  return (
    <ScrollView contentContainerStyle={{ gap: 16 }} keyboardShouldPersistTaps="handled">
      <Chips items={['% of amount', 'What %', 'Change']} value={mode} onChange={(m) => { setMode(m); setA(''); setB(''); }} />
      <Field label={labels[0]} value={a} onChange={setA} />
      <Field label={labels[1]} value={b} onChange={setB} />
      {rows.length > 0 && <Result rows={rows} />}
    </ScrollView>
  );
}

// factor = value of 1 unit in the base unit
const UNITS: Record<string, Record<string, number>> = {
  Length: { m: 1, km: 1000, cm: 0.01, inch: 0.0254, ft: 0.3048, mile: 1609.344 },
  Weight: { kg: 1, g: 0.001, lb: 0.45359237, oz: 0.028349523125 },
  Temperature: { '°C': 1, '°F': 1, K: 1 },
};

function convert(v: number, from: string, to: string, type: string) {
  if (type !== 'Temperature') return (v * UNITS[type][from]) / UNITS[type][to];
  const c = from === '°F' ? ((v - 32) * 5) / 9 : from === 'K' ? v - 273.15 : v;
  return to === '°F' ? (c * 9) / 5 + 32 : to === 'K' ? c + 273.15 : c;
}

export function Converter() {
  const [type, setType] = useState('Length');
  const [from, setFrom] = useState('m');
  const [to, setTo] = useState('km');
  const [v, setV] = useState('');
  const units = Object.keys(UNITS[type]);

  return (
    <ScrollView contentContainerStyle={{ gap: 16 }} keyboardShouldPersistTaps="handled">
      <Chips items={Object.keys(UNITS)} value={type} onChange={(t) => {
        const [f, s] = Object.keys(UNITS[t]);
        setType(t); setFrom(f); setTo(s); setV('');
      }} />
      <Field label={`From (${from})`} value={v} onChange={setV} />
      <Chips items={units} value={from} onChange={setFrom} />
      <Field label={`To (${to})`} value={valid(v) ? format(convert(Number(v), from, to, type)) : ''} onChange={() => {}} />
      <Chips items={units} value={to} onChange={setTo} />
      {valid(v) && <Result rows={[[`${v} ${from} to ${to}`, format(convert(Number(v), from, to, type))]]} />}
    </ScrollView>
  );
}
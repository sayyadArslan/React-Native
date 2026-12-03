import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Card from '../components/Card';
import InputField from '../components/InputField';
import PrimaryButton from '../components/PrimaryButton';
import ScreenContainer from '../components/ScreenContainer';
import Segmented from '../components/Segmented';
import { colors, radius } from '../constants/theme';
import { addHistory } from '../hooks/useHistory';
import { GREG_MONTHS, HIJRI_MONTHS, gregorianToHijri, hijriToGregorian } from '../utils/hijri';

export default function HijriScreen() {
  const now = new Date();
  const [mode, setMode] = useState('g2h');
  const [d, setD] = useState(String(now.getDate()));
  const [m, setM] = useState(String(now.getMonth() + 1));
  const [y, setY] = useState(String(now.getFullYear()));
  const [out, setOut] = useState<string>('');

  const switchMode = (v: string) => {
    setMode(v);
    setOut('');
    if (v === 'g2h') {
      setD(String(now.getDate())); setM(String(now.getMonth() + 1)); setY(String(now.getFullYear()));
    } else {
      const h = gregorianToHijri(now.getFullYear(), now.getMonth() + 1, now.getDate());
      setD(String(h.day)); setM(String(h.month)); setY(String(h.year));
    }
  };

  const valid = useMemo(() => {
    const dd = Number(d), mm = Number(m), yy = Number(y);
    return dd >= 1 && dd <= 31 && mm >= 1 && mm <= 12 && yy >= 1;
  }, [d, m, y]);

  const convert = () => {
    if (!valid) return setOut('Please enter a valid date.');
    const dd = Number(d), mm = Number(m), yy = Number(y);
    if (mode === 'g2h') {
      const r = gregorianToHijri(yy, mm, dd);
      setOut(`${r.day} ${HIJRI_MONTHS[r.month - 1]} ${r.year} AH`);
    } else {
      const r = hijriToGregorian(yy, mm, dd);
      setOut(`${r.day} ${GREG_MONTHS[r.month - 1]} ${r.year}`);
    }
  };

  const save = async () => {
    if (!out || out.startsWith('Please')) return;
    await addHistory({
      type: 'Hijri',
      title: mode === 'g2h' ? 'Gregorian → Hijri' : 'Hijri → Gregorian',
      lines: [`Input: ${d}/${m}/${y}`, `Result: ${out}`],
    });
    setOut(out + '  ✓ saved');
  };

  return (
    <ScreenContainer>
      <Segmented
        options={[
          { label: 'Gregorian → Hijri', value: 'g2h' },
          { label: 'Hijri → Gregorian', value: 'h2g' },
        ]}
        value={mode}
        onChange={switchMode}
      />
      <Card title={mode === 'g2h' ? 'Gregorian Date' : 'Hijri Date'}>
        <InputField label="Day" value={d} onChangeText={setD} />
        <InputField label="Month (1-12)" value={m} onChangeText={setM} />
        <InputField label="Year" value={y} onChangeText={setY} />
      </Card>
      <PrimaryButton title="Convert" onPress={convert} />
      {out ? (
        <View style={styles.result}>
          <Text style={styles.label}>Result</Text>
          <Text style={styles.value}>{out}</Text>
        </View>
      ) : null}
      {out && !out.startsWith('Please') && !out.includes('saved') ? (
        <PrimaryButton title="Save to History" variant="outline" onPress={save} />
      ) : null}
      <Text style={styles.note}>
        Yeh arithmetic (tabular) conversion hai. Chand dikhne ki wajah se asal tareekh 1 din aage peeche ho sakti hai.
      </Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  result: { backgroundColor: colors.primary, borderRadius: radius.lg, padding: 18, gap: 6 },
  label: { color: '#CFEDE8', fontSize: 13, fontWeight: '600' },
  value: { color: '#fff', fontSize: 22, fontWeight: '800' },
  note: { color: colors.muted, fontSize: 12, lineHeight: 18 },
});
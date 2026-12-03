import { useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import Card from '../components/Card';
import InputField from '../components/InputField';
import PrimaryButton from '../components/PrimaryButton';
import ScreenContainer from '../components/ScreenContainer';
import Segmented from '../components/Segmented';
import Stepper from '../components/Stepper';
import { colors } from '../constants/theme';
import { addHistory } from '../hooks/useHistory';
import { money, toNum } from '../utils/format';
import { calculateInheritance } from '../utils/inheritance';

const YES_NO = [{ label: 'Yes', value: 'yes' }, { label: 'No', value: 'no' }];

export default function Inheritance() {
  const [estate, setEstate] = useState('');
  const [spouse, setSpouse] = useState<'none' | 'husband' | 'wife'>('none');
  const [wives, setWives] = useState(1);
  const [sons, setSons] = useState(0);
  const [daughters, setDaughters] = useState(0);
  const [father, setFather] = useState('no');
  const [mother, setMother] = useState('no');

  const result = useMemo(
    () =>
      calculateInheritance({
        estate: toNum(estate),
        spouse,
        wives,
        sons,
        daughters,
        father: father === 'yes',
        mother: mother === 'yes',
      }),
    [estate, spouse, wives, sons, daughters, father, mother]
  );

  const save = async () => {
    if (!result.shares.length || toNum(estate) <= 0) return Alert.alert('Oops', 'Pehle estate aur heirs select karein.');
    await addHistory({
      type: 'Inheritance',
      title: `Inheritance of ${money(toNum(estate))}`,
      lines: result.shares.map((s) => `${s.label}${s.count > 1 ? ` (${s.count})` : ''}: ${money(s.amount)}`),
    });
    Alert.alert('Saved', 'Result history mein save ho gaya.');
  };

  return (
    <ScreenContainer>
      <Card title="Estate">
        <InputField label="Total Property / Estate" value={estate} onChangeText={setEstate} suffix="Rs" />
      </Card>

      <Card title="Spouse">
        <Segmented
          options={[
            { label: 'None', value: 'none' },
            { label: 'Husband', value: 'husband' },
            { label: 'Wife', value: 'wife' },
          ]}
          value={spouse}
          onChange={(v) => setSpouse(v as any)}
        />
        {spouse === 'wife' && <Stepper label="Number of Wives" value={wives} onChange={setWives} min={1} max={4} />}
      </Card>

      <Card title="Children">
        <Stepper label="Sons" value={sons} onChange={setSons} />
        <Stepper label="Daughters" value={daughters} onChange={setDaughters} />
      </Card>

      <Card title="Parents">
        <Text style={styles.sub}>Father alive?</Text>
        <Segmented options={YES_NO} value={father} onChange={setFather} />
        <Text style={styles.sub}>Mother alive?</Text>
        <Segmented options={YES_NO} value={mother} onChange={setMother} />
      </Card>

      {result.shares.length > 0 && (
        <View style={styles.result}>
          <Text style={styles.resTitle}>Distribution</Text>
          {result.shares.map((s) => (
            <View key={s.label} style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>
                  {s.label}
                  {s.count > 1 ? ` (${s.count})` : ''}
                </Text>
                <Text style={styles.pct}>
                  {(s.fraction * 100).toFixed(2)}%
                  {s.count > 1 ? `  •  each ${money(s.perPerson)}` : ''}
                </Text>
              </View>
              <Text style={styles.amount}>{money(s.amount)}</Text>
            </View>
          ))}
          {result.notes.map((n) => (
            <Text key={n} style={styles.note}>• {n}</Text>
          ))}
        </View>
      )}

      <Text style={styles.disclaimer}>
        Yeh sirf basic Sunni (Hanafi) calculation hai jo spouse, children aur parents cover karti hai.
        Siblings, grandparents waghera ke cases ke liye kisi qualified aalim se zaroor mashwara karein.
      </Text>
      <PrimaryButton title="Save to History" onPress={save} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sub: { fontSize: 13, fontWeight: '600', color: colors.muted },
  result: { backgroundColor: colors.primary, borderRadius: 20, padding: 18, gap: 12 },
  resTitle: { color: '#fff', fontSize: 18, fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.2)', paddingBottom: 10 },
  name: { color: '#fff', fontSize: 16, fontWeight: '700' },
  pct: { color: '#CFEDE8', fontSize: 12, marginTop: 2 },
  amount: { color: '#fff', fontSize: 16, fontWeight: '800' },
  note: { color: '#CFEDE8', fontSize: 12 },
  disclaimer: { color: colors.muted, fontSize: 12, lineHeight: 18 },
});
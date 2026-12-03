import { useState } from 'react';
import { Alert } from 'react-native';
import Card from '../components/Card';
import InputField from '../components/InputField';
import PrimaryButton from '../components/PrimaryButton';
import ResultCard from '../components/ResultCard';
import ScreenContainer from '../components/ScreenContainer';
import Segmented from '../components/Segmented';
import { addHistory } from '../hooks/useHistory';
import { fmt, money, toNum } from '../utils/format';

const TOLA = 11.664;

export default function GoldSilver() {
  const [metal, setMetal] = useState('gold');
  const [karat, setKarat] = useState('24');
  const [unit, setUnit] = useState('gram');
  const [weight, setWeight] = useState('');
  const [rate, setRate] = useState('');

  const purity = metal === 'gold' ? Number(karat) / 24 : 1;
  const w = toNum(weight);
  const grams = unit === 'tola' ? w * TOLA : w;
  const value = w * toNum(rate) * purity;
  const name = metal === 'gold' ? `Gold ${karat}K` : 'Silver';

  const save = async () => {
    await addHistory({
      type: 'Gold & Silver',
      title: `${name} Value`,
      lines: [`Weight: ${fmt(w)} ${unit}`, `Rate: ${money(toNum(rate))} / ${unit}`, `Total: ${money(value)}`],
    });
    Alert.alert('Saved', 'Result history mein save ho gaya.');
  };

  return (
    <ScreenContainer>
      <Card title="Metal">
        <Segmented
          options={[{ label: 'Gold', value: 'gold' }, { label: 'Silver', value: 'silver' }]}
          value={metal}
          onChange={setMetal}
        />
        {metal === 'gold' && (
          <Segmented
            options={['24', '22', '21', '18'].map((k) => ({ label: `${k}K`, value: k }))}
            value={karat}
            onChange={setKarat}
          />
        )}
      </Card>

      <Card title="Details">
        <Segmented
          options={[{ label: 'Gram', value: 'gram' }, { label: 'Tola', value: 'tola' }]}
          value={unit}
          onChange={setUnit}
        />
        <InputField label={`Weight (${unit})`} value={weight} onChangeText={setWeight} suffix={unit} />
        <InputField
          label={`Market Rate per ${unit}${metal === 'gold' ? ' (24K)' : ''}`}
          value={rate}
          onChangeText={setRate}
          suffix="Rs"
        />
      </Card>

      <ResultCard
        rows={[
          { label: 'Weight in grams', value: `${fmt(grams)} g` },
          { label: 'Pure content', value: `${fmt(grams * purity)} g` },
        ]}
        totalLabel={`${name} Total Value`}
        totalValue={money(value)}
      />
      <PrimaryButton title="Save to History" onPress={save} />
    </ScreenContainer>
  );
}
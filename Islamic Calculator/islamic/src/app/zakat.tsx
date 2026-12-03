import { useState } from 'react';
import { Alert, Text } from 'react-native';
import Card from '../components/Card';
import InputField from '../components/InputField';
import PrimaryButton from '../components/PrimaryButton';
import ResultCard from '../components/ResultCard';
import ScreenContainer from '../components/ScreenContainer';
import { colors } from '../constants/theme';
import { addHistory } from '../hooks/useHistory';
import { money, toNum } from '../utils/format';

export default function Zakat() {
  const [cash, setCash] = useState('');
  const [bank, setBank] = useState('');
  const [gold, setGold] = useState('');
  const [silver, setSilver] = useState('');
  const [savings, setSavings] = useState('');
  const [debts, setDebts] = useState('');
  const [nisab, setNisab] = useState('');

  const total = toNum(cash) + toNum(bank) + toNum(gold) + toNum(silver) + toNum(savings);
  const net = Math.max(total - toNum(debts), 0);
  const belowNisab = toNum(nisab) > 0 && net < toNum(nisab);
  const zakat = belowNisab ? 0 : net * 0.025;

  const save = async () => {
    await addHistory({
      type: 'Zakat',
      title: 'Zakat Calculation',
      lines: [`Total Assets: ${money(total)}`, `Debts: ${money(toNum(debts))}`, `Zakat (2.5%): ${money(zakat)}`],
    });
    Alert.alert('Saved', 'Result history mein save ho gaya.');
  };

  return (
    <ScreenContainer>
      <Card title="Your Assets">
        <InputField label="Cash in Hand" value={cash} onChangeText={setCash} suffix="Rs" />
        <InputField label="Bank Balance" value={bank} onChangeText={setBank} suffix="Rs" />
        <InputField label="Gold Value" value={gold} onChangeText={setGold} suffix="Rs" />
        <InputField label="Silver Value" value={silver} onChangeText={setSilver} suffix="Rs" />
        <InputField label="Savings / Investments" value={savings} onChangeText={setSavings} suffix="Rs" />
      </Card>

      <Card title="Optional">
        <InputField label="Debts / Liabilities" value={debts} onChangeText={setDebts} suffix="Rs" />
        <InputField label="Nisab Value (manual)" value={nisab} onChangeText={setNisab} suffix="Rs" />
        <Text style={{ color: colors.muted, fontSize: 12 }}>
          Nisab daalne par agar aap ki net wealth us se kam hui to Zakat 0 show hogi.
        </Text>
      </Card>

      <ResultCard
        rows={[
          { label: 'Total Assets', value: money(total) },
          { label: 'Net Wealth', value: money(net) },
        ]}
        totalLabel={belowNisab ? 'Below Nisab: Zakat not due' : 'Zakat Payable (2.5%)'}
        totalValue={money(zakat)}
      />
      <PrimaryButton title="Save to History" onPress={save} />
    </ScreenContainer>
  );
}
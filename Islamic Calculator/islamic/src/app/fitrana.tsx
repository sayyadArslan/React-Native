import { useState } from 'react';
import { Alert } from 'react-native';
import Card from '../components/Card';
import InputField from '../components/InputField';
import PrimaryButton from '../components/PrimaryButton';
import ResultCard from '../components/ResultCard';
import ScreenContainer from '../components/ScreenContainer';
import { addHistory } from '../hooks/useHistory';
import { money, toNum } from '../utils/format';

export default function Fitrana() {
  const [members, setMembers] = useState('');
  const [perPerson, setPerPerson] = useState('');

  const total = toNum(members) * toNum(perPerson);

  const save = async () => {
    await addHistory({
      type: 'Fitrana',
      title: 'Fitrana Calculation',
      lines: [`Members: ${toNum(members)}`, `Per Person: ${money(toNum(perPerson))}`, `Total: ${money(total)}`],
    });
    Alert.alert('Saved', 'Result history mein save ho gaya.');
  };

  return (
    <ScreenContainer>
      <Card title="Family">
        <InputField label="Family Members" value={members} onChangeText={setMembers} suffix="persons" />
        <InputField label="Per Person Amount (as announced)" value={perPerson} onChangeText={setPerPerson} suffix="Rs" />
      </Card>
      <ResultCard totalLabel="Total Fitrana" totalValue={money(total)} />
      <PrimaryButton title="Save to History" onPress={save} />
    </ScreenContainer>
  );
}
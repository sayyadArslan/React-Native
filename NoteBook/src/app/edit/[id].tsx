import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import Header from '../../components/Header';
import NoteForm from '../../components/NoteForm';
import { useApp } from '../../context/AppContext';

export default function EditNote() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const note = useApp().notes.find((n) => n.id === id);
  return (
    <View style={{ flex: 1 }}>
      <Header title="Edit Note" back />
      {note && <NoteForm note={note} />}
    </View>
  );
}
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import Header from '../../components/Header';
import NoteForm from '../../components/NoteForm';

export default function AddNote() {
  const [focused, setFocused] = useState(false);

  // Har dafa tab kholne par khali form
  useFocusEffect(useCallback(() => {
    setFocused(true);
    return () => setFocused(false);
  }, []));

  return (
    <View style={{ flex: 1 }}>
      <Header title="Add Note" />
      {focused && <NoteForm />}
    </View>
  );
}
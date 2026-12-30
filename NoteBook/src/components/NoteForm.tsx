import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, Text, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatDate, Note, useApp } from '../context/AppContext';

export default function NoteForm({ note }: { note?: Note }) {
  const { colors, addNote, updateNote } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const id = useRef(note?.id);
  const [created] = useState(note?.createdAt ?? Date.now());
  const [title, setTitle] = useState(note?.title ?? '');
  const [description, setDescription] = useState(note?.description ?? '');

  const save = (t: string, d: string) => {
    setTitle(t);
    setDescription(d);
    if (id.current) updateNote(id.current, t, d);
    else if (t.trim() || d.trim()) id.current = addNote(t, d);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, padding: 16, paddingBottom: note ? insets.bottom + 16 : 16 }}>
      <Text style={{ color: colors.muted, marginBottom: 8 }}>{formatDate(created)}, auto save on</Text>
      <TextInput value={title} onChangeText={(t) => save(t, description)} placeholder="Note title" placeholderTextColor={colors.muted}
        style={{ color: colors.text, fontSize: 22, fontWeight: '700', paddingVertical: 10, borderBottomWidth: 2, borderColor: colors.accent }} />
      <TextInput value={description} onChangeText={(d) => save(title, d)} placeholder="Note description" placeholderTextColor={colors.muted} multiline
        style={{ flex: 1, color: colors.text, fontSize: 16, lineHeight: 24, textAlignVertical: 'top', paddingVertical: 14 }} />
      <Pressable onPress={() => (note ? router.back() : router.navigate('/'))}
        style={{ backgroundColor: colors.primary, borderRadius: 12, padding: 16, alignItems: 'center' }}>
        <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Save note</Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
}
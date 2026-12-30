import { useState } from 'react';
import { SectionList, Text, TextInput, View } from 'react-native';
import Header from '../../components/Header';
import NoteCard from '../../components/NoteCard';
import { useApp } from '../../context/AppContext';

export default function Home() {
  const { notes, colors } = useApp();
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const found = notes
    .filter((n) => `${n.title}\n${n.description}`.toLowerCase().includes(q))
    .sort((a, b) => b.updatedAt - a.updatedAt);
  const sections = [
    { title: 'Pinned notes', data: found.filter((n) => n.pinned) },
    { title: 'All notes', data: found.filter((n) => !n.pinned) },
  ].filter((s) => s.data.length);

  return (
    <View style={{ flex: 1 }}>
      <Header title="NoteBook" />
      <View style={{ padding: 16, paddingBottom: 4 }}>
        <TextInput value={query} onChangeText={setQuery} placeholder="Search title or description" placeholderTextColor={colors.muted}
          style={{ backgroundColor: colors.card, color: colors.text, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 12 }} />
        <Text style={{ color: colors.muted, marginTop: 10 }}>{q ? `${found.length} results` : `${notes.length} notes`}</Text>
      </View>
      <SectionList
        sections={sections}
        keyExtractor={(n) => n.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16 }}
        renderSectionHeader={({ section }) => <Text style={{ color: colors.text, fontWeight: '700', marginVertical: 8 }}>{section.title}</Text>}
        renderItem={({ item }) => <NoteCard note={item} />}
        ListEmptyComponent={<Text style={{ color: colors.muted, textAlign: 'center', marginTop: 60 }}>{q ? 'No matching notes' : 'Add Note tab se pehla note likhein'}</Text>}
      />
    </View>
  );
}
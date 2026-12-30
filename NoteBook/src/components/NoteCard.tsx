import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { formatDate, Note, useApp } from '../context/AppContext';

export default function NoteCard({ note }: { note: Note }) {
  const { colors, togglePin } = useApp();
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/note/[id]', params: { id: note.id } })}
      style={{ backgroundColor: colors.card, borderRadius: 14, padding: 16, marginBottom: 10, borderLeftWidth: 5, borderLeftColor: note.pinned ? colors.accent : colors.primary }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Text numberOfLines={1} style={{ flex: 1, color: colors.text, fontSize: 17, fontWeight: '700' }}>{note.title || 'Untitled'}</Text>
        <Pressable hitSlop={12} onPress={() => togglePin(note.id)} accessibilityLabel={note.pinned ? 'Unpin note' : 'Pin note'}>
          <Ionicons name={note.pinned ? 'bookmark' : 'bookmark-outline'} size={20} color={note.pinned ? colors.accent : colors.muted} />
        </Pressable>
      </View>
      {!!note.description && <Text numberOfLines={2} style={{ color: colors.muted, marginTop: 4 }}>{note.description}</Text>}
      <Text style={{ color: colors.muted, fontSize: 12, marginTop: 10 }}>{formatDate(note.createdAt)}</Text>
    </Pressable>
  );
}
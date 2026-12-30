import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatDate, useApp } from '../../context/AppContext';
import Header from '../../components/Header';
export default function NoteDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { notes, colors, deleteNote, togglePin } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const note = notes.find((n) => n.id === id);
  if (!note) return null;

  const remove = () =>
    Alert.alert('Delete note?', 'Ye note hamesha ke liye delete ho jayega.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { router.back(); deleteNote(note.id); } },
    ]);

  const action = (icon: keyof typeof Ionicons.glyphMap, label: string, color: string, onPress: () => void) => (
    <Pressable onPress={onPress} style={{ flex: 1, alignItems: 'center', padding: 12 }}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={{ color, marginTop: 4 }}>{label}</Text>
    </Pressable>
  );

  return (

    <View style={{ flex: 1 }}>
    <Header title="Note Details" back />
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text selectable style={{ color: colors.text, fontSize: 26, fontWeight: '800' }}>{note.title || 'Untitled'}</Text>
        <Text style={{ color: colors.muted, marginVertical: 10 }}>Created {formatDate(note.createdAt)}</Text>
        <Text selectable style={{ color: colors.text, fontSize: 17, lineHeight: 26 }}>{note.description}</Text>
      </ScrollView>
      <View style={{ flexDirection: 'row', backgroundColor: colors.card, paddingBottom: insets.bottom }}>
        {action('create-outline', 'Edit', colors.primary, () => router.push({ pathname: '/edit/[id]', params: { id: note.id } }))}
        {action(note.pinned ? 'bookmark' : 'bookmark-outline', note.pinned ? 'Unpin' : 'Pin', colors.text, () => togglePin(note.id))}
        {action('trash-outline', 'Delete', colors.danger, remove)}
      </View>
    </View>
  );
}
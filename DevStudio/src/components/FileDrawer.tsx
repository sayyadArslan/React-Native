import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconButton } from './IconButton';
import { Colors } from '@/constants/theme';
import { bytes } from '@/utils/format';
import type { ProjectFile } from '@/utils/storage';

type Props = {
  visible: boolean;
  project: string;
  files: ProjectFile[];
  active: string | null;
  onClose: () => void;
  onOpen: (path: string) => void;
  onNew: () => void;
  onImport: () => void;
  onMore: (path: string) => void;
};

export function FileDrawer({ visible, project, files, active, onClose, onOpen, onNew, onImport, onMore }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={s.root}>
        <SafeAreaView style={s.panel} edges={['top', 'bottom', 'left']}>
          <View style={s.head}>
            <View style={{ flex: 1 }}>
              <Text style={s.title} numberOfLines={1}>{project}</Text>
              <Text style={s.sub}>{files.length} {files.length === 1 ? 'file' : 'files'}</Text>
            </View>
            <IconButton name="add" label="New file" onPress={onNew} />
            <IconButton name="download-outline" label="Import files" onPress={onImport} />
          </View>
          <FlatList
            data={files}
            keyExtractor={(f) => f.path}
            ListEmptyComponent={<Text style={s.empty}>No files yet. Tap + to create one.</Text>}
            renderItem={({ item }) => {
              const isActive = item.path === active;
              const slash = item.path.lastIndexOf('/');
              return (
                <Pressable
                  onPress={() => { onClose(); onOpen(item.path); }}
                  onLongPress={() => onMore(item.path)}
                  style={({ pressed }) => [s.row, isActive && s.rowActive, pressed && { opacity: 0.7 }]}
                >
                  <Ionicons name="document-text-outline" size={18} color={isActive ? Colors.inverse : Colors.text} />
                  <View style={{ flex: 1 }}>
                    <Text style={[s.name, isActive && { color: Colors.inverse }]} numberOfLines={1}>
                      {slash >= 0 ? item.path.slice(slash + 1) : item.path}
                    </Text>
                    <Text style={[s.meta, isActive && { color: '#444' }]} numberOfLines={1}>
                      {slash >= 0 ? `${item.path.slice(0, slash)}/ · ` : ''}{bytes(item.size)}
                    </Text>
                  </View>
                  <Pressable hitSlop={10} onPress={() => onMore(item.path)} accessibilityLabel={`Actions for ${item.path}`}>
                    <Ionicons name="ellipsis-horizontal" size={18} color={isActive ? Colors.inverse : Colors.muted} />
                  </Pressable>
                </Pressable>
              );
            }}
          />
          <Text style={s.hint}>Tip: name a file css/main.css to create a folder.</Text>
        </SafeAreaView>
        <Pressable style={s.scrim} onPress={onClose} accessibilityLabel="Close file list" />
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row' },
  panel: { width: '82%', maxWidth: 360, backgroundColor: Colors.bg, borderRightWidth: 1, borderRightColor: Colors.borderStrong },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)' },
  head: { flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 6, height: 64, borderBottomWidth: 1, borderBottomColor: Colors.border },
  title: { color: Colors.text, fontSize: 18, fontWeight: '800' },
  sub: { color: Colors.muted, fontSize: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, marginHorizontal: 8, marginTop: 4, borderRadius: 10 },
  rowActive: { backgroundColor: Colors.text },
  name: { color: Colors.text, fontSize: 15, fontWeight: '600' },
  meta: { color: Colors.muted, fontSize: 12, marginTop: 1 },
  empty: { color: Colors.muted, padding: 24, textAlign: 'center' },
  hint: { color: Colors.dim, fontSize: 12, padding: 16 },
});
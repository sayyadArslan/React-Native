import React from 'react';
import { Modal, Pressable, StyleSheet, Text } from 'react-native';
import { Colors, Radius } from '@/constants/theme';

export type SheetAction = { label: string; onPress: () => void; destructive?: boolean };

type Props = { visible: boolean; title?: string; actions: SheetAction[]; onClose: () => void };

export function ActionSheet({ visible, title, actions, onClose }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={s.backdrop} onPress={onClose}>
        <Pressable style={s.sheet} onPress={() => {}}>
          {title ? <Text style={s.title} numberOfLines={1}>{title}</Text> : null}
          {actions.map((a) => (
            <Pressable
              key={a.label}
              style={({ pressed }) => [s.item, pressed && { backgroundColor: Colors.surface2 }]}
              onPress={() => { onClose(); setTimeout(a.onPress, 120); }}
            >
              <Text style={[s.itemText, a.destructive && s.destructive]}>{a.label}</Text>
            </Pressable>
          ))}
          <Pressable style={[s.item, s.cancel]} onPress={onClose}>
            <Text style={[s.itemText, { color: Colors.muted }]}>Cancel</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: Colors.surface, borderTopLeftRadius: Radius.lg, borderTopRightRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, paddingBottom: 24, paddingTop: 8 },
  title: { color: Colors.muted, fontSize: 13, paddingHorizontal: 20, paddingVertical: 12 },
  item: { paddingHorizontal: 20, paddingVertical: 16 },
  itemText: { color: Colors.text, fontSize: 16, fontWeight: '600' },
  destructive: { textDecorationLine: 'underline' },
  cancel: { borderTopWidth: 1, borderTopColor: Colors.border, marginTop: 4 },
});
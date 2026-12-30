import React, { ReactNode, useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button } from './Button';
import { Colors, Radius } from '@/constants/theme';

type Props = {
  visible: boolean;
  title: string;
  placeholder?: string;
  initialValue?: string;
  confirmLabel: string;
  children?: ReactNode;
  onSubmit: (value: string) => void;
  onCancel: () => void;
};

export function PromptModal({ visible, title, placeholder, initialValue = '', confirmLabel, children, onSubmit, onCancel }: Props) {
  const [value, setValue] = useState(initialValue);
  useEffect(() => { if (visible) setValue(initialValue); }, [visible, initialValue]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <KeyboardAvoidingView style={s.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
        <View style={s.card}>
          <Text style={s.title}>{title}</Text>
          <TextInput
            value={value}
            onChangeText={setValue}
            placeholder={placeholder}
            placeholderTextColor={Colors.dim}
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            selectTextOnFocus
            onSubmitEditing={() => onSubmit(value)}
            style={s.input}
          />
          {children}
          <View style={s.row}>
            <Button title="Cancel" variant="outline" flex onPress={onCancel} />
            <Button title={confirmLabel} flex onPress={() => onSubmit(value)} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', padding: 24 },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, padding: 20, gap: 16 },
  title: { color: Colors.text, fontSize: 18, fontWeight: '700' },
  input: { height: 48, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.borderStrong, paddingHorizontal: 14, color: Colors.text, fontSize: 16 },
  row: { flexDirection: 'row', gap: 10 },
});